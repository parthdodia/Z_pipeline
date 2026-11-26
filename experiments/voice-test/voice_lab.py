"""Voice lab for the lore channel (experiment, not part of the pipeline).

    .venv/Scripts/python.exe experiments/voice-test/voice_lab.py

1. Measures the channel narrator (pitch, bass share) from the extracted audio.
2. Speaks one storytelling passage with deep Kokoro voices, two blends, and "deepened" versions
   (pitch lowered about 1.5 semitones with the tempo kept, plus a gentle low-shelf warmth boost).
3. Measures every sample the same way and prints a table. Samples go to experiments/voice-test/samples/.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "voice"))
from tts import get_engine  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE / "samples"
TEXT = ("Fenrir was born to Loki, and a prophecy followed him from the moment he opened his eyes. "
        "The gods did not wait for him to become a threat. They feared what he might become. "
        "So they chose to bind him.")
SPEED = 0.9


def f0_stats(x: np.ndarray, sr: int, fmin: float = 55, fmax: float = 260) -> tuple[float, float, float]:
    """Median and 10th/90th percentile pitch (Hz) over clearly voiced frames (autocorrelation)."""
    win, hop = int(0.045 * sr), int(0.01 * sr)
    lo, hi = int(sr / fmax), int(sr / fmin)
    rms_all = np.sqrt(np.mean(x ** 2)) + 1e-9
    f0s = []
    for i in range(0, len(x) - win, hop):
        f = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(f ** 2)) < 0.5 * rms_all:
            continue
        ac = np.correlate(f, f, "full")[win - 1:]
        if ac[0] <= 0:
            continue
        ac = ac / ac[0]
        seg = ac[lo:hi]
        k = int(np.argmax(seg))
        if seg[k] > 0.55:
            f0s.append(sr / (lo + k))
    if not f0s:
        return float("nan"), float("nan"), float("nan")
    a = np.array(f0s)
    return float(np.median(a)), float(np.percentile(a, 10)), float(np.percentile(a, 90))


def bass_share(x: np.ndarray, sr: int) -> float:
    """Share of energy at 80-300 Hz within 80-5000 Hz, in percent."""
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    fr = np.fft.rfftfreq(len(x), 1 / sr)
    low = spec[(fr >= 80) & (fr < 300)].sum()
    allb = spec[(fr >= 80) & (fr < 5000)].sum()
    return float(100 * low / allb)


def low_shelf(x: np.ndarray, sr: int, f0: float = 170.0, gain_db: float = 3.5) -> np.ndarray:
    """RBJ low-shelf biquad."""
    A = 10 ** (gain_db / 40)
    w = 2 * np.pi * f0 / sr
    cw, sw = np.cos(w), np.sin(w)
    alpha = sw / 2 * np.sqrt(2)
    b0 = A * ((A + 1) - (A - 1) * cw + 2 * np.sqrt(A) * alpha)
    b1 = 2 * A * ((A - 1) - (A + 1) * cw)
    b2 = A * ((A + 1) - (A - 1) * cw - 2 * np.sqrt(A) * alpha)
    a0 = (A + 1) + (A - 1) * cw + 2 * np.sqrt(A) * alpha
    a1 = -2 * ((A - 1) + (A + 1) * cw)
    a2 = (A + 1) + (A - 1) * cw - 2 * np.sqrt(A) * alpha
    b = np.array([b0, b1, b2]) / a0
    a = np.array([1, a1 / a0, a2 / a0])
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for n, xn in enumerate(x):
        yn = b[0] * xn + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2
        y[n] = yn
        x2, x1, y2, y1 = x1, xn, y1, yn
    return y


def deepen(k, text: str, voice, lang: str, semitones: float = 1.5) -> tuple[np.ndarray, int]:
    """Lower pitch by `semitones` but keep the final tempo: speak faster, then resample slower."""
    f = 2 ** (semitones / 12)
    audio, sr = k.create(text, voice=voice, speed=SPEED * f, lang=lang)
    n = int(len(audio) * f)
    deep = np.interp(np.linspace(0, len(audio) - 1, n), np.arange(len(audio)), audio).astype(np.float32)
    return low_shelf(deep, sr), sr


def norm(x: np.ndarray) -> np.ndarray:
    return (x * (0.89 / (np.abs(x).max() or 1))).astype(np.float32)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    # 1. the channel narrator (music is mixed in, so these numbers are rough)
    for name, path, (t0, t1) in [("CHANNEL fenrir", HERE / "channel-fenrir.wav", (9.6, 21.5)),
                                 ("CHANNEL medusa", HERE / "channel-medusa.wav", (0.2, 12.0))]:
        x, sr = sf.read(path)
        clip = x[int(t0 * sr):int(t1 * sr)]
        sf.write(OUT / f"00-{name.split()[1]}-channel-clip.wav", norm(clip), sr)
        rows.append((name, *f0_stats(clip, sr), bass_share(clip, sr)))

    k = get_engine("kokoro")._k
    style = k.get_voice_style
    plain = ["am_michael", "am_onyx", "am_fenrir", "am_adam", "am_echo", "bm_george", "bm_lewis", "bm_fable", "bm_daniel"]
    jobs: list[tuple[str, object, str, bool]] = [(v, v, "en-gb" if v.startswith("b") else "en-us", False) for v in plain]
    jobs += [
        ("blend-onyx-george", 0.5 * style("am_onyx") + 0.5 * style("bm_george"), "en-gb", False),
        ("blend-onyx-fenrir", 0.6 * style("am_onyx") + 0.4 * style("am_fenrir"), "en-us", False),
        ("deep-am_onyx", "am_onyx", "en-us", True),
        ("deep-bm_george", "bm_george", "en-gb", True),
        ("deep-blend-onyx-george", 0.5 * style("am_onyx") + 0.5 * style("bm_george"), "en-gb", True),
    ]
    for i, (name, voice, lang, deep) in enumerate(jobs, 1):
        if deep:
            audio, sr = deepen(k, TEXT, voice, lang)
        else:
            audio, sr = k.create(TEXT, voice=voice, speed=SPEED, lang=lang)
        audio = norm(np.asarray(audio, dtype=np.float32))
        sf.write(OUT / f"{i:02d}-{name}.wav", audio, sr)
        rows.append((name, *f0_stats(audio, sr), bass_share(audio, sr)))

    print(f"{'voice':28s} {'pitch Hz (median)':>17s} {'10-90%':>12s} {'bass %':>7s}")
    for name, med, p10, p90, bs in rows:
        print(f"{name:28s} {med:17.0f} {p10:5.0f}-{p90:<6.0f} {bs:7.1f}")


if __name__ == "__main__":
    main()
