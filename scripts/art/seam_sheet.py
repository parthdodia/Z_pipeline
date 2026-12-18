"""Seam sheets for a one-take video (owner, 2026-12-14).

A one-take clip goes from its painting to the next one (endSrc). Its seam is the moment, in seconds into the
clip, where its own subject has gone and the next painting's subject has arrived. The renderer
(renderer/src/clips/OneTake.tsx) puts each seam on the first frame of the next scene's narration, so the
picture changes with the words.

This makes one contact sheet per clip: its frames from 1.5 s to the end, every 0.2 s, each labelled with its
time, and the next painting at the end for comparison. Pick the middle of the turn: the flash, blur, sweep or
cut where the old subject has just gone and the next one is coming in (before it, this scene's subject; just
after it, NEXT's). Not the last frame: the clip settles on the next painting for a second or more after the turn.
The Ragnarok clips (5 s each) turned between 3.1 and 3.9 s: hook 3.25, fetters 3.5, jaws 3.4, surt 3.25 (the
flash), vigrid 3.9, thor 3.1, vidar 3.2, fire 3.1, green 3.35.

Camera-led takes (owner, 2026-12-16): one 15 s file covers two scenes. The sheet shows the whole take with a NEXT
tile per part: NEXT 1 is the take's second painting (the first part's seam: the middle of the morph into it,
about 6-8 s in), NEXT 2 the painting it lands on (the second part's seam, about 13-14 s).

Usage (from the project root):
  .venv/Scripts/python.exe scripts/art/seam_sheet.py storyboards/<slug>.storyboard.json
Writes art/videos/<slug>/clips/seams/<clip>-seams.jpg (never overwrites a sheet: adds -2, -3 ...) and prints
each clip's sheet path and the current seam.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FFMPEG = ROOT / "renderer/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
PUB = ROOT / "renderer/public"
STEP, START = 0.2, 1.5
TW, TH, COLS = 180, 320, 8


def font(size):
    for f in ("arialbd.ttf", "arial.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def frames(clip: Path, tmp: Path):
    r = subprocess.run([str(FFMPEG), "-v", "error", "-i", str(clip), "-vsync", "0", str(tmp / "%04d.png")],
                       capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"ffmpeg could not read {clip}: {r.stderr.strip().splitlines()[-1:]}")
    return sorted(tmp.glob("*.png"))


def free(path: Path) -> Path:
    n, p = 1, path
    while p.exists():
        n += 1
        p = path.with_name(f"{path.stem}-{n}{path.suffix}")
    return p


def sheet(clip: Path, ends: list, out: Path, fps: float = 24.0):
    """ends: the paintings the clip turns into, in order (one for a clip, one per part for a take)."""
    with tempfile.TemporaryDirectory() as td:
        fs = frames(clip, Path(td))
        n = len(fs)
        times, t = [], START
        while t < n / fps:
            times.append(t)
            t = round(t + STEP, 3)
        tiles = []
        for t in times:
            i = min(n - 1, int(t * fps))
            tiles.append((f"{t:.1f}s", Image.open(fs[i]).convert("RGB").resize((TW, TH))))
        for k, end_png in enumerate(ends):
            if end_png and end_png.exists():
                label = "NEXT" if len(ends) == 1 else f"NEXT {k + 1}"
                tiles.append((label, Image.open(end_png).convert("RGB").resize((TW, TH))))
    rows = (len(tiles) + COLS - 1) // COLS
    img = Image.new("RGB", (COLS * TW, rows * (TH + 28) + 40), (16, 16, 20))
    d = ImageDraw.Draw(img)
    what = "the turn into NEXT (seam)" if len(ends) == 1 else "each turn: into NEXT 1, NEXT 2 ... (one seam per part)"
    d.text((8, 8), f"{clip.name}: pick the middle of {what}", font=font(20), fill=(240, 220, 150))
    for k, (label, tile) in enumerate(tiles):
        x, y = (k % COLS) * TW, 40 + (k // COLS) * (TH + 28)
        img.paste(tile, (x, y))
        d.text((x + 6, y + TH + 3), label, font=font(20), fill=(255, 200, 80) if label.startswith("NEXT") else (230, 230, 230))
    out.parent.mkdir(parents=True, exist_ok=True)
    out = free(out)
    img.save(out, quality=88)
    return out


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sb_path = Path(sys.argv[1])
    sb = json.loads(sb_path.read_text(encoding="utf8"))
    slug = sb["meta"]["slug"]
    # a camera-led take (owner, 2026-12-16) is one file shared by two scenes (its parts, `from`): one sheet, a
    # NEXT tile per part, one seam per part
    parts = {}
    for s in sb["scenes"]:
        v = s.get("visual") or {}
        if v.get("type") != "clip" or not v.get("src"):
            continue
        parts.setdefault(v["src"], []).append((s["id"], v))
    for src, ps in parts.items():
        clip = PUB / src
        ends = [PUB / v["endSrc"] if v.get("endSrc") else None for _, v in ps]
        out = sheet(clip, ends, ROOT / "art/videos" / slug / "clips/seams" / f"{clip.stem}-seams.jpg")
        for k, (sid, v) in enumerate(ps):
            nxt = "NEXT" if len(ps) == 1 else f"NEXT {k + 1}"
            print(f"{sid}: {out.relative_to(ROOT).as_posix()}  ({nxt}; from {v.get('from', 0)}; seam now: {v.get('seam', 'none')})")


if __name__ == "__main__":
    main()
