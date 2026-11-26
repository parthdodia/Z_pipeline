"""Measure joint points on cut-out parts and write a debug overlay (Ramayan experiment).

    .venv/Scripts/python.exe experiments/ramayan/rig/rig_points.py <parts_dir>

For every part-XX.png: size, and the centre of the top cap and the bottom cap
(centroid of the opaque pixels in the top / bottom band). Writes points.json and debug.png.
Hand-placed points (torso neck, shoulder, hip) go in rig.ts, using debug.png to check.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

BAND = 0.09


def caps(a: np.ndarray) -> tuple[list[float], list[float]]:
    ys, xs = np.nonzero(a > 128)
    y0, y1 = ys.min(), ys.max()
    h = y1 - y0
    top = (ys <= y0 + h * BAND)
    bot = (ys >= y1 - h * BAND)
    return [float(xs[top].mean()), float(ys[top].mean())], [float(xs[bot].mean()), float(ys[bot].mean())]


def main() -> None:
    d = Path(sys.argv[1])
    out: dict[str, dict] = {}
    tiles = []
    for p in sorted(d.glob("part-*.png")):
        im = Image.open(p)
        a = np.asarray(im)[..., 3]
        top, bot = caps(a)
        out[p.name] = {"w": im.width, "h": im.height, "top": [round(v) for v in top], "bottom": [round(v) for v in bot]}
        t = im.copy()
        dr = ImageDraw.Draw(t)
        for (x, y), c in ((top, (255, 0, 0, 255)), (bot, (0, 200, 0, 255))):
            dr.ellipse((x - 7, y - 7, x + 7, y + 7), fill=c)
        # 50 px grid ticks to read coordinates by eye
        for gy in range(0, im.height, 50):
            dr.line((0, gy, 12, gy), fill=(0, 0, 0, 255), width=1)
            dr.text((14, gy - 5), str(gy), fill=(0, 0, 0, 255))
        for gx in range(0, im.width, 50):
            dr.line((gx, 0, gx, 12), fill=(0, 0, 0, 255), width=1)
        tiles.append((p.name, t))
    (d / "points.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")

    W = sum(t.width for _, t in tiles) + 20 * len(tiles)
    H = max(t.height for _, t in tiles) + 30
    sheet = Image.new("RGBA", (W, H), (235, 228, 214, 255))
    x = 0
    dr = ImageDraw.Draw(sheet)
    for name, t in tiles:
        sheet.alpha_composite(t, (x, 30))
        dr.text((x + 4, 8), name.replace("part-", "").replace(".png", ""), fill=(200, 0, 0, 255))
        x += t.width + 20
    sheet.save(d / "debug.png")
    for k, v in out.items():
        print(k, v)


if __name__ == "__main__":
    main()
