"""Contact sheet or preview JPG for art made from Pipeline Studio (headless Claude runs).

    .venv/Scripts/python.exe ui/tools/contact_sheet.py <out.jpg> <image> [<image> ...] [--width 2400]

One image: a resized preview (e.g. a character sheet's -preview.jpg). Several: a grid with each
file name under its tile. The output must be a .jpg inside art/ and must not exist yet.
"""
from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "art"


def inside(base: Path, p: Path) -> bool:
    try:
        p.resolve().relative_to(base.resolve())
        return True
    except ValueError:
        return False


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out")
    ap.add_argument("images", nargs="+")
    ap.add_argument("--width", type=int, default=2400)
    a = ap.parse_args()
    out = (ROOT / a.out).resolve() if not Path(a.out).is_absolute() else Path(a.out).resolve()
    if out.suffix.lower() not in (".jpg", ".jpeg") or not inside(ART, out):
        sys.exit("ERROR output must be a .jpg inside art/")
    if out.exists():
        sys.exit(f"ERROR {out.relative_to(ROOT)} already exists (never overwrite; use a new name)")
    paths = []
    for i in a.images:
        p = (ROOT / i).resolve() if not Path(i).is_absolute() else Path(i).resolve()
        if not inside(ART, p) or not p.is_file():
            sys.exit(f"ERROR {i}: not an image inside art/")
        paths.append(p)
    width = max(400, min(a.width, 4000))
    if len(paths) == 1:
        im = Image.open(paths[0]).convert("RGB")
        im.thumbnail((width, width * 4))
        im.save(out, "JPEG", quality=85)
    else:
        cols = min(len(paths), 4 if len(paths) > 4 else len(paths))
        rows = math.ceil(len(paths) / cols)
        tile_w = width // cols
        ims = [Image.open(p).convert("RGB") for p in paths]
        tile_h = max(int(tile_w * im.height / im.width) for im in ims)
        label = 34
        sheet = Image.new("RGB", (tile_w * cols, (tile_h + label) * rows), (18, 19, 22))
        d = ImageDraw.Draw(sheet)
        for k, (im, p) in enumerate(zip(ims, paths)):
            im.thumbnail((tile_w - 8, tile_h - 8))
            x, y = (k % cols) * tile_w, (k // cols) * (tile_h + label)
            sheet.paste(im, (x + (tile_w - im.width) // 2, y + 4))
            d.text((x + 8, y + tile_h + 8), p.name, fill=(230, 230, 230))
        sheet.save(out, "JPEG", quality=82)
    print(f"OK wrote {out.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()
