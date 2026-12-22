"""Turn a generated music take (ElevenLabs Music, owner 2026-12-20; docs/prd-elevenlabs.md) into a video's looped score.

    .venv/Scripts/python.exe scripts/music/eleven_loop.py <take.mp3> <out.wav> --storyboard storyboards/<slug>.voiced.storyboard.json
        [--seconds 55.73] [--xfade 2.0] [--start auto|<sec>] [--meta <take.json>]

The take must run a few seconds past the video. The output is exactly the video's length: its first --xfade seconds
are an equal-power crossfade from the take's music just past that length into the take's own opening, so the last
frame flows straight into the first when the video loops (pipeline v3.1 audio.musicLoop). Then the same mastering as
make_score.py: a -4 dB dip around 1.5-4 kHz for the voice, a high-pass and a soft top roll-off (applied circularly, so
the loop point stays clean), peak about -3 dBFS, 48 kHz 16-bit stereo. A sidecar <out>.json records the take, the
settings and the licence line (--meta: the take's own .json with prompt, generation ids and plan, copied in).
Prints a seam report: the level of the last and first second (a big step means a bad loop: try --xfade or another take).
Never overwrites a file.
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "voice"))
sys.path.insert(0, str(ROOT / "scripts" / "music"))
from tts import _ffmpeg  # noqa: E402
from make_score import SR, fft_eq  # noqa: E402


def decode(path: Path) -> np.ndarray:
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "take.wav"
        subprocess.run([_ffmpeg(), "-v", "error", "-y", "-i", str(path), "-ac", "2", "-ar", str(SR), str(out)], check=True)
        audio, _ = sf.read(out, dtype="float64", always_2d=True)
    return audio


def db(x: np.ndarray) -> float:
    return round(20 * math.log10(max(float(np.sqrt(np.mean(x ** 2))), 1e-9)), 1)


def best_start(x: np.ndarray, n: int, xf: int) -> int:
    """The window of the take that makes the best loop: no near-silent stretch inside (a 1 s block more than 15 dB
    under the window's level costs a lot), and the music the crossfade joins (just past the window's end, and its
    opening) at the same level and with the same spectrum. Searched in 0.1 s steps."""
    m = x.mean(axis=1)
    blk = SR // 2
    rms = np.array([20 * math.log10(max(float(np.sqrt(np.mean(m[i : i + blk] ** 2))), 1e-9)) for i in range(0, len(m) - blk, blk)])

    def spec(seg: np.ndarray) -> np.ndarray:
        f = np.abs(np.fft.rfft(seg * np.hanning(len(seg))))
        bands = np.array_split(f, 24)
        v = np.log10(np.array([b.mean() for b in bands]) + 1e-9)
        return v - v.mean()

    best, best_score = 0, float("inf")
    for s in range(0, len(m) - n - xf + 1, SR // 10):
        win = rms[s // blk : (s + n) // blk]
        level = float(np.median(win))
        holes = float(np.sum(np.maximum(0, (level - 15) - win)))
        a, b = m[s : s + xf], m[s + n : s + n + xf]
        step = abs(db(a) - db(b))
        tone = float(np.mean(np.abs(spec(a) - spec(b))))
        score = holes + 2 * step + 10 * tone
        if score < best_score:
            best, best_score = s, score
    print(f"Best window starts at {best / SR:.1f}s (score {best_score:.1f})")
    return best


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("take")
    ap.add_argument("out")
    ap.add_argument("--storyboard")
    ap.add_argument("--seconds", type=float)
    ap.add_argument("--xfade", type=float, default=2.0)
    ap.add_argument("--start", help="where the loop starts in the take, in seconds, or \"auto\" (the best window)")
    ap.add_argument("--meta")
    a = ap.parse_args()

    out = Path(a.out)
    if out.exists():
        raise SystemExit(f"{out} exists; never overwritten")
    seconds = a.seconds
    if seconds is None:
        if not a.storyboard:
            ap.error("--seconds or --storyboard needed")
        sb = json.loads(Path(a.storyboard).read_text(encoding="utf-8"))
        seconds = round(sum(s["durationSec"] for s in sb["scenes"]), 3)

    x = decode(Path(a.take))
    n, xf = round(seconds * SR), round(a.xfade * SR)
    if len(x) < n + xf:
        raise SystemExit(f"take is {len(x) / SR:.2f}s; needs at least {seconds + a.xfade:.2f}s (video + crossfade)")

    s = 0
    if a.start == "auto":
        s = best_start(x, n, xf)
    elif a.start:
        s = round(float(a.start) * SR)
    if s + n + xf > len(x):
        raise SystemExit(f"start {s / SR:.2f}s leaves too little take for {seconds:.2f}s + the crossfade")
    x = x[s:]
    y = x[:n].copy()
    t = np.linspace(0, 1, xf, endpoint=False)[:, None]
    y[:xf] = x[:xf] * np.sin(t * np.pi / 2) + x[n : n + xf] * np.cos(t * np.pi / 2)

    stereo = np.stack([fft_eq(y[:, 0]), fft_eq(y[:, 1])], axis=1)
    stereo *= 0.708 / (np.abs(stereo).max() or 1)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, stereo.astype(np.float32), SR, subtype="PCM_16")

    one = SR
    seam = {"lastSecondDb": db(stereo[-one:]), "firstSecondDb": db(stereo[:one]), "overallDb": db(stereo)}
    side = {
        "file": out.name,
        "engine": "elevenlabs-music",
        "seconds": seconds,
        "loop": True,
        "xfadeSec": a.xfade,
        "startSec": round(s / SR, 2),
        "take": str(Path(a.take).resolve().relative_to(ROOT)).replace("\\", "/") if Path(a.take).resolve().is_relative_to(ROOT) else a.take,
        "seam": seam,
        "mastering": "make_score.py fft_eq (35 Hz high-pass, -4 dB at 1.5-4 kHz, roll-off above 9 kHz), peak -3 dBFS",
    }
    if a.meta:
        m = json.loads(Path(a.meta).read_text(encoding="utf-8"))
        side["made"] = m
        side["license"] = m.get("license", "")
    out.with_suffix(".json").write_text(json.dumps(side, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {out} ({seconds:.2f}s, loop crossfade {a.xfade}s)")
    print(f"Seam: last second {seam['lastSecondDb']} dB, first second {seam['firstSecondDb']} dB, whole {seam['overallDb']} dB")


if __name__ == "__main__":
    main()
