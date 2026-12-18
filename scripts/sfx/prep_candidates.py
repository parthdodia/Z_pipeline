"""Make the downloaded Commons recordings (sfx-sources/incoming/, from fetch_commons.mjs) into candidate library
sounds, and a page to compare them by ear with the sounds made in code (owner, 2026-12-10).

    .venv/Scripts/python.exe -I scripts/sfx/prep_candidates.py          # every download not prepared yet
    .venv/Scripts/python.exe -I scripts/sfx/prep_candidates.py --force  # prepare all again

Beds (loops): the steadiest stretch of the recording (no gaps, no sudden loud events, away from the ends) is cut to
the library's loop length and made seamless with an equal-power crossfade of its tail into its head. One-shots:
the strongest event (the biggest rise in level), from just before it until it has died away. Both are high-passed at
28 Hz and levelled like the library (beds about -22 dBFS RMS, one-shots -3 dBFS peak), 48 kHz mono 16-bit.
Writes sfx-sources/candidates/<target>/<n>-<name>.wav + .json (source, licence, what was cut) and
sfx-sources/compare.html (open it in a browser). Nothing here goes into the library: a candidate is adopted only
after the owner picks it. Downloads are decoded with Remotion's ffmpeg (paths passed as arguments).
"""
from __future__ import annotations

import argparse
import html
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "sfx-sources"
INC = SRC / "incoming"
CAND = SRC / "candidates"
LIB = ROOT / "renderer" / "public" / "sfx"
FFMPEG = ROOT / "renderer" / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
SR = 48000

# target -> (kind, loop seconds or longest one-shot, library sound it would replace or None for a new one)
TARGETS = {
    "rain": ("bed", 12, "rain"), "thunder": ("shot", 8, "thunder"), "river": ("bed", 12, "river"),
    "fire": ("bed", 12, "fire"), "wind": ("bed", 14, "wind"), "night": ("bed", 12, "night"),
    "birds": ("bed", 14, "birds"), "waves": ("bed", 12, "waves"), "gallop": ("bed", 9, "gallop"),
    "footsteps": ("bed", 6.6, "footsteps"), "bell": ("shot", 8, "bell"), "splash": ("shot", 2.5, "splash"),
    "water-pour": ("shot", 4, "pitcher-fill"), "door-creak": ("shot", 3, "door-creak"),
    "sword-clash": ("shot", 2.5, "sword-clash"), "crowd": ("bed", 12, None), "crow": ("shot", 3, None),
    "conch": ("shot", 6, None), "elephant": ("shot", 4, None),
    # Fimbulwinter (owner, 2026-12-14: real recordings only)
    "wind-howl": ("bed", 14, "wind-howl"), "fire-small": ("bed", 12, "fire-small"), "rumble": ("bed", 12, "rumble"),
    "boom": ("shot", 3, "boom"), "rockslide": ("shot", 6, "rockslide"), "chain-snap": ("shot", 2.5, "chain-snap"),
    "war-horn": ("shot", 6, "war-horn"), "whoosh": ("shot", 1.5, "whoosh"),
    "wolf-growl": ("shot", 4, None),
}
FRAME = 0.05  # seconds per level frame


def decode(path: Path) -> np.ndarray:
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "a.wav"
        r = subprocess.run([str(FFMPEG), "-v", "error", "-y", "-i", str(path), "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(out)],
                           capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError(r.stderr.strip()[:300])
        x, _ = sf.read(str(out), dtype="float64")
    return x


def hp(x: np.ndarray, fc=28.0) -> np.ndarray:
    n = len(x)
    f = np.fft.rfftfreq(n + SR, 1 / SR)
    g = 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(np.fft.rfft(np.pad(x, (0, SR))) * g, n + SR)[:n]


def env_db(x: np.ndarray) -> np.ndarray:
    m = int(FRAME * SR)
    k = len(x) // m
    fr = x[: k * m].reshape(k, m)
    return 20 * np.log10(np.sqrt(np.mean(fr ** 2, axis=1)) + 1e-9)


def make_bed(x: np.ndarray, loop: float) -> tuple[np.ndarray, float, str]:
    xf = 1.5
    need = loop + xf
    if len(x) / SR < need + 0.5:
        # too short to cut: loop what there is (shorter loop)
        loop = max(3.0, len(x) / SR - xf - 0.2)
        need = loop + xf
        note = f"recording is short: {loop:.1f} s loop"
    else:
        note = ""
    e = env_db(x)
    win = int(need / FRAME)
    edge = int(min(1.0, (len(e) - win) * FRAME / 2) / FRAME) if len(e) > win else 0
    best, best_i = None, edge
    med = np.median(e)
    for i in range(edge, max(edge + 1, len(e) - win - edge), 2):
        w = e[i:i + win]
        if w.min() < med - 25:  # a gap or near-silence inside: skip
            continue
        score = np.std(w) + 0.5 * max(0, w.max() - np.percentile(w, 90))  # steady, no sudden loud event
        if best is None or score < best:
            best, best_i = score, i
    s = int(best_i * FRAME * SR)
    seg = x[s:s + int(need * SR)]
    L, X = int(loop * SR), int(xf * SR)
    out = seg[:L].copy()
    t = np.linspace(0, np.pi / 2, X)
    out[:X] = seg[:X] * np.sin(t) + seg[L:L + X] * np.cos(t)  # tail fades into the head: seamless
    return out, s / SR, (note + f"; loop of {loop:.1f} s from {s / SR:.1f} s").lstrip("; ")


def make_shot(x: np.ndarray, longest: float) -> tuple[np.ndarray, float, str]:
    e = env_db(x)
    rise = np.diff(e, prepend=e[0])
    # the strongest event: the biggest rise among frames that end up loud
    loud = e > np.percentile(e, 80)
    cand = np.where(loud)[0]
    i = int(cand[np.argmax(rise[cand])]) if len(cand) else int(np.argmax(e))
    start = max(0, i - int(0.08 / FRAME))
    pk = e[i:i + int(1.0 / FRAME)].max() if i < len(e) else e.max()
    end = min(len(e), start + int(longest / FRAME))
    quiet = 0
    for j in range(i + int(0.15 / FRAME), end):
        quiet = quiet + 1 if e[j] < pk - 40 else 0
        if quiet >= int(0.3 / FRAME):
            end = j
            break
    s, t = int(start * FRAME * SR), int(end * FRAME * SR)
    out = x[s:t].copy()
    fi, fo = int(0.005 * SR), int(min(0.4, len(out) / SR / 4) * SR)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)
    return out, s / SR, f"event at {s / SR:.1f} s, {len(out) / SR:.1f} s long"


def level(x: np.ndarray, bed: bool) -> np.ndarray:
    if bed:
        x = x * (10 ** (-22 / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-12))
        if np.max(np.abs(x)) > 0.89:
            x = np.tanh(x / 0.89) * 0.89
        return x
    return x * (10 ** (-3 / 20) / (np.max(np.abs(x)) + 1e-12))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    if not FFMPEG.exists():
        sys.exit(f"ffmpeg not found at {FFMPEG} (it comes with the renderer's node_modules)")
    rows: dict[str, list[dict]] = {}
    for tdir in sorted(p for p in INC.glob("*") if p.is_dir()):
        target = tdir.name
        if target not in TARGETS:
            continue
        kind, length, _ = TARGETS[target]
        for n, meta_path in enumerate(sorted(tdir.glob("*.json")), 1):
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            src = tdir / meta["file"]
            stem = Path(meta["file"]).stem[:40]
            out = CAND / target / f"{n}-{stem}.wav"
            info = out.with_suffix(".json")
            if out.exists() and info.exists() and not a.force:
                rows.setdefault(target, []).append(json.loads(info.read_text(encoding="utf-8")))
                continue
            try:
                x = hp(decode(src))
                y, at, note = make_bed(x, length) if kind == "bed" else make_shot(x, length)
                y = level(y, kind == "bed")
            except Exception as e:  # noqa: BLE001 (a bad download must not stop the rest)
                print(f"SKIP {target}/{meta['file']}: {e}")
                continue
            out.parent.mkdir(parents=True, exist_ok=True)
            sf.write(str(out), y.astype(np.float32), SR, subtype="PCM_16")
            rec = {"target": target, "kind": kind, "candidate": str(out.relative_to(ROOT)).replace("\\", "/"),
                   "seconds": round(len(y) / SR, 2), "cut": note, "source": meta}
            info.write_text(json.dumps(rec, indent=2) + "\n", encoding="utf-8")
            rows.setdefault(target, []).append(rec)
            print(f"made {out.relative_to(ROOT)} ({note})")
    write_page(rows)


def write_page(rows: dict[str, list[dict]]) -> None:
    def audio(rel: str) -> str:
        return f'<audio controls preload="none" src="{html.escape(rel)}"></audio>'

    parts = ["<!DOCTYPE html><html><head><meta charset='utf-8'><title>Sound effects: recorded candidates</title>",
             "<style>body{font:14px system-ui;margin:24px;max-width:1100px;background:#14110f;color:#e8e0d4}"
             "h2{margin-top:28px;color:#d9b45a}table{border-collapse:collapse;width:100%}td{padding:6px 8px;border-top:1px solid #333;vertical-align:top}"
             "a{color:#9cc3ff}.m{color:#9a9184;font-size:12px}.lic{font-weight:600}</style></head><body>",
             "<h1>Sound effects: recorded candidates (Wikimedia Commons, CC0 / public domain only)</h1>",
             "<p>Each row: the sound as it would go into the library (cut and levelled), next to the one made in code. Play them at the same "
             "volume and tell Claude which to keep. Nothing is in the library until you pick it. Check the licence link of any you pick.</p>"]
    for target in TARGETS:
        if target not in rows:
            continue
        kind, _, lib_id = TARGETS[target]
        parts.append(f"<h2>{html.escape(target)} <span class='m'>({'loop' if kind == 'bed' else 'one-shot'})</span></h2><table>")
        if lib_id and (LIB / f"{lib_id}.wav").exists():
            parts.append(f"<tr><td><b>now (made in code)</b><div class='m'>{lib_id}</div></td><td>{audio(f'../renderer/public/sfx/{lib_id}.wav')}</td><td></td></tr>")
        elif not lib_id:
            parts.append("<tr><td colspan=3 class='m'>New sound: nothing in the library yet.</td></tr>")
        for i, r in enumerate(rows[target], 1):
            m = r["source"]
            pd = f" ({', '.join(t for t in m.get('pdTemplates', []) if t not in ('PD-Layout',))})" if m.get("pdTemplates") else ""
            rel = "../" + r["candidate"]
            orig = f"incoming/{target}/{m['file']}"
            parts.append(
                f"<tr><td><b>{target} {i}</b><div class='m'>{html.escape(r['cut'])}</div></td><td>{audio(rel)}"
                f"<div class='m'>whole recording: {audio(orig)}</div></td>"
                f"<td><a href='{html.escape(m['page'])}'>{html.escape(m['title'].replace('File:', ''))}</a>"
                f"<div><span class='lic'>{html.escape(m['licenceName'])}</span>{html.escape(pd)}</div>"
                f"<div class='m'>by {html.escape(m.get('author') or 'unknown')}; {html.escape((m.get('description') or '')[:160])}</div></td></tr>")
        parts.append("</table>")
    parts.append("</body></html>")
    (SRC / "compare.html").write_text("\n".join(parts), encoding="utf-8")
    print(f"page: {SRC / 'compare.html'}")


if __name__ == "__main__":
    main()
