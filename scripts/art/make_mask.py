"""Motion masks for painting scenes (the "painting" visual's ripple).

    .venv/Scripts/python.exe scripts/art/make_mask.py renderer/public/assets/<slug>/<name>.png [--spec <file>]

A mask says which parts of a painting move: white = full ripple, black = still. It is drawn
from a small JSON spec of shapes (default: art/videos/<slug>/<name>.mask.json):

    {
      "size": [640, 1138],          # coordinate space of the shapes (default [1, 1] = fractions)
      "feather": 14,                # soft edge, in painting pixels
      "regions": [
        {"name": "storm clouds", "amount": 1, "polygon": [[0, 0], [640, 0], ...],
         "keep": {"cool": true, "far": 0.3}},
        {"name": "Zeus's head", "subtract": true, "ellipse": [380, 140, 150, 140]}
      ]
    }

Regions apply in order. An added region raises the mask to its `amount` inside its shape; a
`subtract` region clears the mask inside its shape. `keep` narrows a region to some pixels:
`cool` = bluish pixels only (leaves skin, fire and gold still), `far` = pixels whose depth
(<name>.depth.png, white = near) is at most this value (leaves foreground figures still).

Writes <name>.mask.png next to the painting (8-bit greyscale, same size) and a preview
(<spec name>-preview.jpg next to the spec: moving parts tinted) to check the shapes.
Never touches the painting or its depth map.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]


def smoothstep(e0: float, e1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def shape_mask(region: dict, w: int, h: int, sx: float, sy: float, feather: float) -> np.ndarray:
    img = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(img)
    if "polygon" in region:
        d.polygon([(x * sx, y * sy) for x, y in region["polygon"]], fill=255)
    elif "ellipse" in region:
        cx, cy, rx, ry = region["ellipse"]
        d.ellipse([(cx - rx) * sx, (cy - ry) * sy, (cx + rx) * sx, (cy + ry) * sy], fill=255)
    else:
        raise SystemExit(f"region {region.get('name', '?')!r} needs a polygon or an ellipse")
    if feather > 0:
        img = img.filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(img, dtype=np.float32) / 255.0


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("painting", type=Path)
    ap.add_argument("--spec", type=Path, help="mask spec (default art/videos/<slug>/<name>.mask.json)")
    a = ap.parse_args()

    painting = a.painting.resolve()
    spec_path = (a.spec or ROOT / "art" / "videos" / painting.parent.name / f"{painting.stem}.mask.json").resolve()
    if not spec_path.exists():
        raise SystemExit(f"No mask spec: {spec_path}")
    spec = json.loads(spec_path.read_text(encoding="utf-8"))

    img = Image.open(painting).convert("RGB")
    w, h = img.size
    rgb = np.asarray(img, dtype=np.float32) / 255.0
    depth_path = painting.with_name(f"{painting.stem}.depth.png")
    depth = None
    if depth_path.exists():
        depth = np.asarray(Image.open(depth_path).convert("L").resize((w, h)), dtype=np.float32) / 255.0

    cw, ch = spec.get("size", [1, 1])
    sx, sy = w / cw, h / ch
    feather = float(spec.get("feather", 12))

    mask = np.zeros((h, w), dtype=np.float32)
    for r in spec["regions"]:
        m = shape_mask(r, w, h, sx, sy, feather)
        if r.get("subtract"):
            mask *= 1 - m
            continue
        keep = r.get("keep", {})
        if keep.get("cool"):
            m = m * smoothstep(-0.02, 0.08, rgb[..., 2] - rgb[..., 0])
        if "far" in keep:
            if depth is None:
                raise SystemExit(f"region {r.get('name', '?')!r} uses keep.far but {depth_path.name} is missing")
            f = float(keep["far"])
            m = m * (1 - smoothstep(f - 0.06, f + 0.06, depth))
        mask = np.maximum(mask, m * float(r.get("amount", 1)))

    out = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8), "L")
    out = out.filter(ImageFilter.GaussianBlur(feather / 3))
    out_path = painting.with_name(f"{painting.stem}.mask.png")
    out.save(out_path)

    # preview: painting dimmed, moving parts tinted cyan by amount
    m = np.asarray(out, dtype=np.float32)[..., None] / 255.0
    tint = np.array([0.2, 0.9, 1.0], dtype=np.float32)
    prev = rgb * (0.45 + 0.55 * m) * (1 - 0.45 * m) + tint * 0.45 * m
    p = Image.fromarray((np.clip(prev, 0, 1) * 255).astype(np.uint8))
    p.thumbnail((720, 1280))
    prev_path = spec_path.with_name(f"{spec_path.stem}-preview.jpg")
    p.save(prev_path, quality=88)
    print(f"Wrote {out_path}\nPreview {prev_path}")


if __name__ == "__main__":
    main()
