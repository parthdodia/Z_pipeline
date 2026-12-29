"""Kit card: one reference image per character per scene: the character sheet plus only the wardrobe
items that scene needs, so a painting still passes a single reference per character.

    .venv/Scripts/python.exe ui/tools/kit_card.py <out.png> <character-sheet.png> <item> [<item> ...] [--character <name>]

An item is an image path under art/, a wardrobe-library item "<mythology>/<id>" exactly as the plan's wear names it
(art/wardrobes/<mythology>/catalog.json; a pair adds both pieces), or, with --character, one of that character's own
wardrobe items by id (art/characters/<name>/wardrobe/wardrobe.json).

Layout: the character sheet across the top, the items in a row (or two) below it, each alone in its
own space on the sheet's parchment colour, with clear gaps and no text. 2048 px wide. Items are in
the order given (left to right, then the next row), so a prompt can name them by place. The output
must be a .png inside an art/**/kits/ folder and must not exist yet.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "art"
WIDTH = 2048
GAP = 48


def inside(base: Path, p: Path) -> bool:
    try:
        p.resolve().relative_to(base.resolve())
        return True
    except ValueError:
        return False


def resolve(p: str) -> Path:
    return (ROOT / p).resolve() if not Path(p).is_absolute() else Path(p).resolve()


LIBREF = re.compile(r"^[a-z]+/[a-z0-9]+(-[a-z0-9]+)*$")


def item_paths(item: str, character: str | None) -> list[str]:
    """One plan item -> its image path(s): a path, a library ref (a pair gives two) or the character's own item id."""
    if (ROOT / item).is_file() or Path(item).is_file():
        return [item]
    if LIBREF.match(item):
        m, iid = item.split("/")
        cat = ART / "wardrobes" / m / "catalog.json"
        entry = json.loads(cat.read_text(encoding="utf-8")).get("items", {}).get(iid) if cat.is_file() else None
        if not entry:
            sys.exit(f"ERROR {item}: not in the wardrobe library (art/wardrobes/{m}/catalog.json)")
        return [f"art/wardrobes/{m}/{f}" for f in entry["files"]]
    if character and re.match(r"^[a-z0-9]+(-[a-z0-9]+)*$", item):
        folder = re.sub(r"[^a-z0-9]+", "-", character.lower().strip()).strip("-")
        wdir = ART / "characters" / folder / "wardrobe"
        meta = json.loads((wdir / "wardrobe.json").read_text(encoding="utf-8")) if (wdir / "wardrobe.json").is_file() else {}
        f = (meta.get("items", {}).get(item) or {}).get("file") or f"items/{item}.png"
        if (wdir / f).is_file():
            return [(wdir / f).relative_to(ROOT).as_posix()]
        sys.exit(f"ERROR {item}: not in {folder}'s wardrobe (art/characters/{folder}/wardrobe/)")
    sys.exit(f"ERROR {item}: not an image path, a library item (<mythology>/<id>) or, with --character, a wardrobe item id")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out")
    ap.add_argument("sheet")
    ap.add_argument("items", nargs="+")
    ap.add_argument("--character", help="the figure whose own wardrobe bare item ids come from")
    a = ap.parse_args()
    a.items = [p for it in a.items for p in item_paths(it, a.character)]
    out = resolve(a.out)
    if out.suffix.lower() != ".png" or not inside(ART, out) or out.parent.name != "kits":
        sys.exit("ERROR output must be a .png in an art/**/kits/ folder")
    if out.exists():
        sys.exit(f"ERROR {out.relative_to(ROOT).as_posix()} already exists (never overwrite; use a new name)")
    paths = [resolve(p) for p in [a.sheet, *a.items]]
    for p, given in zip(paths, [a.sheet, *a.items]):
        if not inside(ART, p) or not p.is_file():
            sys.exit(f"ERROR {given}: not an image inside art/")
    if len(a.items) > 8:
        sys.exit("ERROR at most 8 items on one kit card")

    sheet = Image.open(paths[0]).convert("RGB")
    # parchment colour from the sheet's corners, so the card reads as one plain reference
    arr = np.asarray(sheet)
    corners = np.concatenate([arr[:20, :20].reshape(-1, 3), arr[:20, -20:].reshape(-1, 3), arr[-20:, :20].reshape(-1, 3), arr[-20:, -20:].reshape(-1, 3)])
    bg = tuple(int(v) for v in np.median(corners, axis=0))

    sheet_h = round(WIDTH * sheet.height / sheet.width)
    sheet = sheet.resize((WIDTH, sheet_h), Image.LANCZOS)
    items = [Image.open(p).convert("RGBA") for p in paths[1:]]
    per_row = len(items) if len(items) <= 4 else -(-len(items) // 2)
    rows = -(-len(items) // per_row)
    cell_w = (WIDTH - GAP * (per_row + 1)) // per_row
    cell_h = 820 if rows == 1 else 620
    card = Image.new("RGB", (WIDTH, sheet_h + rows * (cell_h + GAP) + GAP), bg)
    card.paste(sheet, (0, 0))
    for i, it in enumerate(items):
        t = it.copy()
        t.thumbnail((cell_w, cell_h), Image.LANCZOS)
        r, c = divmod(i, per_row)
        x = GAP + c * (cell_w + GAP) + (cell_w - t.width) // 2
        y = sheet_h + GAP + r * (cell_h + GAP) + (cell_h - t.height) // 2
        card.paste(t, (x, y), t)
    out.parent.mkdir(parents=True, exist_ok=True)
    card.save(out, "PNG", optimize=True)
    print(f"OK wrote {out.relative_to(ROOT).as_posix()} ({card.width}x{card.height}, {len(items)} items)")


if __name__ == "__main__":
    main()
