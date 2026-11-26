"""Cut a parts sheet (plain parchment background) into one transparent PNG per piece.

    .venv/Scripts/python.exe experiments/ramayan/rig/cut_parts.py <sheet.png> <out_dir> [--grid COLSxROWS]

Default: every connected piece becomes its own file, numbered left-to-right, top-to-bottom,
plus `contact.png` (numbered overview) and `parts.json` (bounding boxes in sheet pixels).
--grid 5x2: split into equal cells instead (for expression sheets), keyed the same way.
Ramayan experiment only, not part of the pipeline.
"""
from __future__ import annotations

import argparse
import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BG_TOL = 30        # colour distance that still counts as background
SOFT = 40          # edge softening range
MIN_AREA = 1500    # ignore specks (sheet pixels)
DOWN = 2           # labelling runs on a 1/2-size mask


def alpha_mask(rgb: np.ndarray) -> np.ndarray:
    border = np.concatenate([rgb[:4].reshape(-1, 3), rgb[-4:].reshape(-1, 3), rgb[:, :4].reshape(-1, 3), rgb[:, -4:].reshape(-1, 3)])
    bg = border.mean(0)
    d = np.sqrt(((rgb.astype(np.float32) - bg) ** 2).sum(-1))
    a = np.clip((d - BG_TOL * 0.5) / SOFT, 0, 1)
    return a


def label(mask: np.ndarray) -> tuple[np.ndarray, int]:
    h, w = mask.shape
    lab = np.zeros((h, w), np.int32)
    n = 0
    for y0 in range(h):
        for x0 in range(w):
            if not mask[y0, x0] or lab[y0, x0]:
                continue
            n += 1
            lab[y0, x0] = n
            q = deque([(y0, x0)])
            while q:
                y, x = q.popleft()
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < h and 0 <= xx < w and mask[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = n
                            q.append((yy, xx))
    return lab, n


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet")
    ap.add_argument("out")
    ap.add_argument("--grid")
    a = ap.parse_args()

    img = Image.open(a.sheet).convert("RGB")
    rgb = np.asarray(img)
    alpha = alpha_mask(rgb)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    rgba = np.dstack([rgb, (alpha * 255).astype(np.uint8)])
    H, W = alpha.shape

    boxes: list[tuple[int, int, int, int]] = []
    pieces: list[np.ndarray] = []
    if a.grid:
        cols, rows = (int(v) for v in a.grid.lower().split("x"))
        cw, ch = W // cols, H // rows
        for r in range(rows):
            for c in range(cols):
                boxes.append((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
                pieces.append(rgba[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw])
    else:
        small = np.asarray(Image.fromarray((alpha > 0.5).astype(np.uint8) * 255).resize((W // DOWN, H // DOWN), Image.BOX)) > 200
        # no dilation: joint caps sit only a few pixels apart
        lab, n = label(small)
        found = []
        for i in range(1, n + 1):
            ys, xs = np.nonzero(lab == i)
            if len(ys) * DOWN * DOWN < MIN_AREA:
                continue
            x0, y0 = max(0, xs.min() * DOWN - 6), max(0, ys.min() * DOWN - 6)
            x1, y1 = min(W, (xs.max() + 1) * DOWN + 6), min(H, (ys.max() + 1) * DOWN + 6)
            region = np.kron(lab == i, np.ones((DOWN, DOWN), bool))[:H, :W]
            region = np.asarray(Image.fromarray(region.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
            piece = rgba.copy()
            piece[..., 3] = np.where(region, piece[..., 3], 0)
            found.append(((x0, y0, x1, y1), piece[y0:y1, x0:x1]))
        # reading order: columns of pieces left to right, top to bottom inside a column band
        found.sort(key=lambda f: (round(((f[0][0] + f[0][2]) / 2) / 160), f[0][1]))
        boxes = [f[0] for f in found]
        pieces = [f[1] for f in found]

    meta = []
    for i, (box, p) in enumerate(zip(boxes, pieces), 1):
        name = f"part-{i:02d}.png"
        Image.fromarray(p, "RGBA").save(out / name)
        meta.append({"file": name, "box": list(map(int, box))})
    (out / "parts.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")

    contact = img.copy()
    dr = ImageDraw.Draw(contact)
    for i, (x0, y0, x1, y1) in enumerate(boxes, 1):
        dr.rectangle((x0, y0, x1, y1), outline=(220, 30, 30), width=3)
        dr.rectangle((x0, y0, x0 + 46, y0 + 30), fill=(220, 30, 30))
        dr.text((x0 + 8, y0 + 6), f"{i:02d}", fill=(255, 255, 255))
    contact.save(out / "contact.png")
    print(f"{len(boxes)} pieces -> {out}")


if __name__ == "__main__":
    main()
