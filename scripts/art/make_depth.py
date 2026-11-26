"""Depth maps for painting scenes (the "painting" visual's parallax).

    .venv/Scripts/python.exe scripts/art/make_depth.py renderer/public/assets/<slug>/*.png

Writes <name>.depth.png next to each image (8-bit greyscale, same size; white = near, black = far).
Skips files that already end in .depth.png. Re-running overwrites the depth maps only.

Model: Depth Anything V2 Small (Apache-2.0), ONNX, in models/depth-anything-v2-small/. Runs on CPU.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "models" / "depth-anything-v2-small" / "onnx" / "model.onnx"
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
LONG_SIDE = 1022  # model input, multiple of 14


def snap14(v: float) -> int:
    return max(14, int(round(v / 14)) * 14)


def depth_map(sess: ort.InferenceSession, img: Image.Image, blur: float) -> Image.Image:
    scale = LONG_SIDE / max(img.size)
    iw, ih = snap14(img.width * scale), snap14(img.height * scale)
    x = np.asarray(img.resize((iw, ih), Image.BICUBIC), dtype=np.float32) / 255.0
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)
    depth = sess.run(None, {sess.get_inputs()[0].name: x})[0].squeeze()  # relative inverse depth
    lo, hi = np.percentile(depth, 1), np.percentile(depth, 99.5)
    d = np.clip((depth - lo) / (hi - lo), 0, 1)
    out = Image.fromarray((d * 255).astype(np.uint8), "L").resize(img.size, Image.BICUBIC)
    # a soft map moves edges smoothly instead of tearing them
    return out.filter(ImageFilter.GaussianBlur(blur)) if blur > 0 else out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("images", nargs="+")
    ap.add_argument("--blur", type=float, default=4.0, help="Gaussian blur radius in pixels (default 4)")
    a = ap.parse_args()

    if not MODEL.exists():
        raise SystemExit(f"Depth model not found: {MODEL}")
    sess = ort.InferenceSession(str(MODEL), providers=["CPUExecutionProvider"])
    for p in map(Path, a.images):
        if p.name.endswith(".depth.png"):
            continue
        img = Image.open(p).convert("RGB")
        out = p.with_name(f"{p.stem}.depth.png")
        depth_map(sess, img, a.blur).save(out)
        print(f"{p.name}: {img.width}x{img.height} -> {out.name}")


if __name__ == "__main__":
    main()
