"""Cut a wardrobe sheet (items on a plain parchment background, no person) into one PNG per item.

    .venv/Scripts/python.exe ui/tools/cut_wardrobe.py <wardrobe.png> <out-dir> [--min-area 0.0008] [--gap 18]

Finds the separate shapes on the flat background, crops each with a margin and makes the background
transparent. Writes <out-dir>/item-01.png ... (ordered in rows, top to bottom, left to right) and
<out-dir>/items-contact.jpg (numbered tiles) for naming them. Both paths must be inside art/; nothing
is overwritten (an existing item-NN.png stops the run). Items that touch on the sheet come out as one
cutout; re-make or edit the sheet with wider gaps if that happens.
"""
from __future__ import annotations

import argparse
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "art"


def inside(base: Path, p: Path) -> bool:
    try:
        p.resolve().relative_to(base.resolve())
        return True
    except ValueError:
        return False


def resolve(p: str) -> Path:
    return (ROOT / p).resolve() if not Path(p).is_absolute() else Path(p).resolve()


def foreground(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Mask of pixels that differ from the background (estimated from the border), and that colour."""
    border = np.concatenate([rgb[:12].reshape(-1, 3), rgb[-12:].reshape(-1, 3), rgb[:, :12].reshape(-1, 3), rgb[:, -12:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    diff = np.sqrt(((rgb.astype(np.float32) - bg) ** 2).sum(axis=2))
    # threshold above the parchment's own texture: the border's spread plus a margin
    bdiff = np.sqrt(((border.astype(np.float32) - bg) ** 2).sum(axis=1))
    thr = max(22.0, float(np.percentile(bdiff, 99)) + 10.0)
    return diff > thr, bg


def components(mask: np.ndarray) -> list[tuple[int, int, int, int, int]]:
    """Connected shapes in a (small) mask: (y0, x0, y1, x1, area), 8-connected."""
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    out = []
    ys, xs = np.nonzero(mask)
    for sy, sx in zip(ys, xs):
        if seen[sy, sx]:
            continue
        q = deque([(sy, sx)])
        seen[sy, sx] = True
        y0 = y1 = sy
        x0 = x1 = sx
        area = 0
        while q:
            y, x = q.popleft()
            area += 1
            y0, y1, x0, x1 = min(y0, y), max(y1, y), min(x0, x), max(x1, x)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        q.append((ny, nx))
        out.append((y0, x0, y1 + 1, x1 + 1, area))
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sheet")
    ap.add_argument("out_dir")
    ap.add_argument("--min-area", type=float, default=0.0008, help="smallest item, as a share of the sheet's area")
    ap.add_argument("--gap", type=int, default=18, help="pixels (at full size) that join parts of one item")
    a = ap.parse_args()
    sheet, out = resolve(a.sheet), resolve(a.out_dir)
    if not inside(ART, sheet) or not sheet.is_file():
        sys.exit(f"ERROR {a.sheet}: not an image inside art/")
    if not inside(ART, out):
        sys.exit("ERROR the output folder must be inside art/")
    if out.exists() and any(out.glob("item-*.png")):
        sys.exit(f"ERROR {out.relative_to(ROOT).as_posix()} already has item-*.png files (never overwrite; use a new folder)")

    im = Image.open(sheet).convert("RGB")
    W, H = im.size
    print(f"SHEET {W}x{H}")
    rgb = np.asarray(im.filter(ImageFilter.GaussianBlur(2)))
    mask, bg = foreground(rgb)
    # work on a small copy: join nearby parts (dilate by about `gap`), then label
    scale = max(1, round(max(W, H) / 1000))
    small = Image.fromarray((mask * 255).astype(np.uint8)).resize((W // scale, H // scale), Image.BILINEAR)
    k = max(3, (a.gap // scale) | 1)
    small = small.filter(ImageFilter.MaxFilter(k))
    smask = np.asarray(small) > 40
    comps = [c for c in components(smask) if c[4] * scale * scale >= a.min_area * W * H]
    if not comps:
        sys.exit("ERROR no items found (is the background plain?)")
    # reading order: rows (by vertical centre, grouped within a third of the median height), then left to right
    med_h = float(np.median([c[2] - c[0] for c in comps])) * scale
    comps.sort(key=lambda c: (c[0] + c[2]) / 2)
    rows: list[list] = []
    for c in comps:
        cy = (c[0] + c[2]) / 2 * scale
        if rows and abs(cy - rows[-1][0]) < med_h / 3:
            rows[-1][1].append(c)
        else:
            rows.append([cy, [c]])
    ordered = [c for _, r in rows for c in sorted(r, key=lambda c: c[1])]

    out.mkdir(parents=True, exist_ok=True)
    alpha_full = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    tiles = []
    pad = max(12, a.gap)
    for n, (y0, x0, y1, x1, _) in enumerate(ordered, 1):
        box = (max(0, x0 * scale - pad), max(0, y0 * scale - pad), min(W, x1 * scale + pad), min(H, y1 * scale + pad))
        crop = im.crop(box).convert("RGBA")
        crop.putalpha(alpha_full.crop(box))
        p = out / f"item-{n:02d}.png"
        crop.save(p)
        tiles.append((n, crop))
        print(f"OK item-{n:02d}.png  {box[2] - box[0]}x{box[3] - box[1]} at ({box[0]}, {box[1]})")

    # numbered contact sheet on the parchment colour, for naming the items
    cols = min(6, len(tiles))
    tw, th = 360, 420
    rows_n = -(-len(tiles) // cols)
    sheet_im = Image.new("RGB", (cols * tw, rows_n * (th + 40)), tuple(int(v) for v in bg))
    d = ImageDraw.Draw(sheet_im)
    for i, (n, crop) in enumerate(tiles):
        t = crop.copy()
        t.thumbnail((tw - 20, th - 20))
        x, y = (i % cols) * tw, (i // cols) * (th + 40)
        sheet_im.paste(t, (x + (tw - t.width) // 2, y + 10), t)
        d.text((x + 12, y + th + 8), f"item-{n:02d}", fill=(40, 30, 20))
    cp = out / "items-contact.jpg"
    if not cp.exists():
        sheet_im.save(cp, "JPEG", quality=85)
        print(f"OK wrote {cp.relative_to(ROOT).as_posix()}")
    print(f"{len(tiles)} items")


if __name__ == "__main__":
    main()
