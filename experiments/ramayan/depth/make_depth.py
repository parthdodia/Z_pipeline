"""Depth map for one view of a character sheet (Ramayan experiment, not part of the pipeline).

    .venv/Scripts/python.exe experiments/ramayan/depth/make_depth.py <sheet.png> <out.png> [--col 0 --cols 4]

Model: Depth Anything V2 Small (Apache-2.0), ONNX, in models/depth-anything-v2-small/.
Output: 8-bit greyscale PNG the size of the cropped view; white = near, black = far.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
MODEL = ROOT / "models" / "depth-anything-v2-small" / "onnx" / "model.onnx"
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
LONG_SIDE = 882  # model input, multiple of 14


def snap14(v: float) -> int:
    return max(14, int(round(v / 14)) * 14)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet")
    ap.add_argument("out")
    ap.add_argument("--col", type=int, default=0)
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--blur", type=float, default=1.5)
    a = ap.parse_args()

    sheet = Image.open(a.sheet).convert("RGB")
    cw = sheet.width // a.cols
    view = sheet.crop((a.col * cw, 0, (a.col + 1) * cw, sheet.height))

    scale = LONG_SIDE / max(view.size)
    iw, ih = snap14(view.width * scale), snap14(view.height * scale)
    x = np.asarray(view.resize((iw, ih), Image.BICUBIC), dtype=np.float32) / 255.0
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)

    sess = ort.InferenceSession(str(MODEL), providers=["CPUExecutionProvider"])
    depth = sess.run(None, {sess.get_inputs()[0].name: x})[0].squeeze()  # relative inverse depth

    lo, hi = np.percentile(depth, 1), np.percentile(depth, 99.5)
    d = np.clip((depth - lo) / (hi - lo), 0, 1)
    img = Image.fromarray((d * 255).astype(np.uint8), "L").resize(view.size, Image.BICUBIC)
    if a.blur > 0:
        img = img.filter(ImageFilter.GaussianBlur(a.blur))
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    img.save(a.out)
    print(f"view {a.col}: {view.size[0]}x{view.size[1]}, model input {iw}x{ih} -> {a.out}")


if __name__ == "__main__":
    main()
