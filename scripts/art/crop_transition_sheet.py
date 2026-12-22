"""Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): crop a transition sheet into its panels.

Usage: .venv/Scripts/python.exe -I scripts/art/crop_transition_sheet.py <sheet.png> <out-prefix> [--cols 3 --rows 2]

The sheet is one picture of 3 x 2 panels (each a 9:16 frame) separated by thin dark gutters. This finds the gutters
(runs of dark columns and rows nearest to where an even grid puts them; an even split when none is found), trims each
panel's dark edge, centre-crops it to exactly 9:16 and saves <out-prefix>-1.png ... -6.png (left to right, top to
bottom). Never overwrites. Prints one line per panel with its size.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

DARK = 28          # a gutter pixel is darker than this (0-255 luminance)
GUTTER_FILL = 0.85  # share of a column or row that must be dark to count as gutter


def runs(mask):
    """[start, end) runs of True in a 1-D boolean array."""
    out, start = [], None
    for i, m in enumerate(list(mask) + [False]):
        if m and start is None:
            start = i
        elif not m and start is not None:
            out.append((start, i))
            start = None
    return out


def cuts(dark_share, n, size):
    """The n-1 gutter positions (start, end) nearest to an even split; an even split's line where none is found."""
    found = runs(dark_share >= GUTTER_FILL)
    out = []
    for k in range(1, n):
        want = size * k / n
        near = [r for r in found if abs((r[0] + r[1]) / 2 - want) < size / (n * 4)]
        if near:
            out.append(min(near, key=lambda r: abs((r[0] + r[1]) / 2 - want)))
        else:
            out.append((round(want), round(want)))
    return out


def trim_dark(a):
    """Bounds of the panel without its dark edge (rows and columns that are mostly dark)."""
    lum = a.mean(axis=2)
    rows = (lum < DARK).mean(axis=1) < GUTTER_FILL
    cols = (lum < DARK).mean(axis=0) < GUTTER_FILL
    ys, xs = np.where(rows)[0], np.where(cols)[0]
    if not len(ys) or not len(xs):
        return 0, 0, a.shape[1], a.shape[0]
    return int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(ys[-1]) + 1


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        sys.exit(__doc__)
    cols = int(sys.argv[sys.argv.index("--cols") + 1]) if "--cols" in sys.argv else 3
    rows = int(sys.argv[sys.argv.index("--rows") + 1]) if "--rows" in sys.argv else 2
    sheet, prefix = Path(args[0]), args[1]
    im = Image.open(sheet).convert("RGB")
    a = np.asarray(im)
    lum = a.mean(axis=2)
    h, w = lum.shape
    col_dark = (lum < DARK).mean(axis=0)
    row_dark = (lum < DARK).mean(axis=1)
    cx = [(0, 0)] + cuts(col_dark, cols, w) + [(w, w)]
    cy = [(0, 0)] + cuts(row_dark, rows, h) + [(h, h)]
    outs = [Path(f"{prefix}-{i + 1}.png") for i in range(cols * rows)]
    clash = [o for o in outs if o.exists()]
    if clash:
        sys.exit(f"ERROR {clash[0]} already exists (never overwritten): crop into a new prefix")
    i = 0
    for r in range(rows):
        for c in range(cols):
            x0, x1 = cx[c][1], cx[c + 1][0]
            y0, y1 = cy[r][1], cy[r + 1][0]
            panel = a[y0:y1, x0:x1]
            tx0, ty0, tx1, ty1 = trim_dark(panel)
            panel = panel[ty0:ty1, tx0:tx1]
            ph, pw = panel.shape[:2]
            # centre-crop to exactly 9:16
            if pw * 16 > ph * 9:
                nw = ph * 9 // 16
                panel = panel[:, (pw - nw) // 2:(pw - nw) // 2 + nw]
            else:
                nh = pw * 16 // 9
                panel = panel[(ph - nh) // 2:(ph - nh) // 2 + nh, :]
            Image.fromarray(panel).save(outs[i])
            print(f"panel {i + 1}: {outs[i].as_posix()} {panel.shape[1]}x{panel.shape[0]}")
            i += 1


if __name__ == "__main__":
    main()
