"""Local image edits in code (no OpenArt credits): remove or cover something in a painting or sheet by
filling it from its own surroundings, clone a patch, tile a texture, or adjust colour in one area.
Used by Studio's "Edit in code (free)" runs and by Claude in chat. Never overwrites a file.

    .venv/Scripts/python.exe ui/tools/local_edit.py grid <image> <out.jpg> <x0> <y0> <x1> <y1> [zoom] [step]
        A zoomed crop of <image> with a labelled pixel grid (full-image coordinates), to find exact
        outlines. <out.jpg> goes in an edits/ folder under art/. Default zoom 3, step 20 px.

    .venv/Scripts/python.exe ui/tools/local_edit.py apply <spec.json> [--draft]
        Apply the edit described in <spec.json> (kept in an edits/ folder under art/, as the record).
        --draft writes a trial <spec>-draft.png beside the spec instead (overwritten on each try):
        check it, fix the spec, and apply without --draft once it is right.
        {
          "src": "art/videos/<slug>/scene-3-scorn.png",
          "out": "art/videos/<slug>/scene-3-scorn-v2.png",     (same folder, next -vN, must not exist)
          "ops": [ ...one or more operations, applied in order... ]
        }
        Writes <out> and <spec>-preview.jpg (before | after, cropped to the changed area).

Areas: every op names its area with "polygon": [[x, y], ...] (full-image pixels) or "box": [x0, y0, x1, y1],
or a list of several in "areas": [{"polygon": ...}, {"box": ...}]. "grow": N widens it by N px (default 2,
covers anti-aliased edges); "keep": [area, ...] takes pixels back out of it, each optionally only where the
original is "darker_than": L or "lighter_than": L (luminance 0-255; e.g. keep a neighbour's moustache curl).
"feather": N softens the blend at the edge (default 1).

Operations ("op"):
  fill    Paint the area over with the background around it: a smooth fill matched to the "known" pixels
          (areas of clean background to match; default: a 12 px ring around the area), plus optional
          "texture": {"box": [x0, y0, x1, y1], "strength": 0.9, "sigma": 6} (the fine detail of a clean
          patch of the same kind of background, e.g. clouds). For sky, haze, smoke, plain walls.
  tile    Rebuild a textured surface (stone, bricks, cloth) by repeating a clean strip of it:
          "from_box": [x0, y0, x1, y1] (the strip), "axis": "x" (repeat sideways, default) or "y",
          "shift": N (move each repeat along the other axis to hide the pattern, default 97),
          "crossfade": N px between repeats (default 4).
  clone   Copy pixels from elsewhere in the image: source = target moved by "dx", "dy"; optional
          "flip": "x" or "y" (mirror the copied patch).
  adjust  Colour change inside the area: "brightness", "contrast", "saturation" (1 = unchanged),
          "hue" (degrees), "tint": [r, g, b] with "tint_amount" 0-1. Use "feather" 4+ for a soft edge.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ART = (ROOT / "art").resolve()


def die(msg: str) -> None:
    print(f"local_edit: {msg}", file=sys.stderr)
    sys.exit(1)


def rel_path(p: str) -> Path:
    q = Path(p)
    return (q if q.is_absolute() else ROOT / q).resolve()


def under_art(p: Path) -> bool:
    try:
        p.relative_to(ART)
        return True
    except ValueError:
        return False


def in_edits(p: Path) -> bool:
    return under_art(p) and "edits" in p.relative_to(ART).parts[:-1]


# ---------- areas ----------
def area_mask(spec: dict, shape: tuple[int, int]) -> np.ndarray:
    H, W = shape
    parts = spec.get("areas") or [spec]
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    found = False
    for a in parts:
        if "polygon" in a:
            pts = [tuple(map(float, xy)) for xy in a["polygon"]]
            if len(pts) < 3:
                die("a polygon needs at least 3 points")
            d.polygon(pts, fill=255)
            found = True
        if "box" in a:
            x0, y0, x1, y1 = map(float, a["box"])
            d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=255)
            found = True
    if not found:
        die('an area needs "polygon", "box" or "areas"')
    return np.asarray(m) > 0


def grow(mask: np.ndarray, n: int) -> np.ndarray:
    m = mask.copy()
    for _ in range(max(0, int(n))):
        g = m.copy()
        g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
        m = g
    return m


def op_area(op: dict, img: np.ndarray) -> np.ndarray:
    m = grow(area_mask(op, img.shape[:2]), op.get("grow", 2))
    lum = img.mean(2)
    for k in op.get("keep", []):
        km = area_mask(k, img.shape[:2])
        if "darker_than" in k:
            km &= lum < float(k["darker_than"])
        if "lighter_than" in k:
            km &= lum > float(k["lighter_than"])
        m &= ~km
    if not m.any():
        die("an operation's area is empty (check the coordinates)")
    return m


# ---------- filters ----------
def box_blur(a: np.ndarray, r: int) -> np.ndarray:
    """Box blur with edge clamping, radius r, along both axes (a: HxW or HxWxC float)."""
    if r < 1:
        return a
    out = a
    for axis in (0, 1):
        pad = [(0, 0)] * out.ndim
        pad[axis] = (r + 1, r)
        p = np.pad(out, pad, mode="edge")
        c = np.cumsum(p, axis=axis)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        out = (hi - lo) / (2 * r + 1)
    return out


def blur(a: np.ndarray, sigma: float) -> np.ndarray:
    r = max(1, int(round(sigma * 0.9)))
    return box_blur(box_blur(box_blur(a, r), r), r)


def window_of(mask: np.ndarray, margin: int) -> tuple[slice, slice]:
    ys, xs = np.nonzero(mask)
    H, W = mask.shape
    return (slice(max(0, ys.min() - margin), min(H, ys.max() + margin + 1)),
            slice(max(0, xs.min() - margin), min(W, xs.max() + margin + 1)))


def membrane(img: np.ndarray, known: np.ndarray, unknown: np.ndarray, iters: int = 3000) -> np.ndarray:
    """Smooth fill of `unknown` from `known` pixels (Laplace solve), on a window around them."""
    win = window_of(unknown | known, 4)
    f = img[win].copy()
    k = known[win].astype(np.float32)
    u = unknown[win]
    if not k.any():
        die("no known background pixels near the area (give \"known\" areas)")
    # start from a normalised blur of the known pixels, wide enough to reach every unknown pixel
    for s in (8, 24, 64, 160):
        nc = blur(f * k[..., None], s) / (blur(k, s)[..., None] + 1e-6)
        if (blur(k, s)[u] > 1e-4).all():
            break
    # every pixel in the window that is not known background is solved (not only the area), so a
    # neighbouring figure's edge never acts as a boundary colour; only the area is written back
    free = k == 0
    f[free] = nc[free]
    for _ in range(iters):
        avg = (np.roll(f, 1, 0) + np.roll(f, -1, 0) + np.roll(f, 1, 1) + np.roll(f, -1, 1)) / 4
        f[free] = avg[free]
    out = img.copy()
    out[win] = np.where(u[..., None], f, img[win])
    return out


def tiled(patch: np.ndarray, shape: tuple[int, int]) -> np.ndarray:
    """Mirror-tile a patch to cover HxW."""
    H, W = shape
    ry = int(np.ceil(H / patch.shape[0])) + 1
    rx = int(np.ceil(W / patch.shape[1])) + 1
    row = np.concatenate([patch if i % 2 == 0 else patch[:, ::-1] for i in range(rx)], 1)
    full = np.concatenate([row if i % 2 == 0 else row[::-1] for i in range(ry)], 0)
    return full[:H, :W]


def crop_box(img: np.ndarray, box) -> np.ndarray:
    x0, y0, x1, y1 = map(int, box)
    H, W = img.shape[:2]
    x0, x1 = max(0, x0), min(W, x1)
    y0, y1 = max(0, y0), min(H, y1)
    if x1 - x0 < 4 or y1 - y0 < 4:
        die(f"box {box} is too small or outside the image")
    return img[y0:y1, x0:x1]


# ---------- operations ----------
def op_fill(op: dict, img: np.ndarray, m: np.ndarray) -> np.ndarray:
    if op.get("known"):
        known = np.zeros_like(m)
        for k in op["known"]:
            known |= area_mask(k, m.shape)
        known &= ~m
    else:
        known = grow(m, 12) & ~m
    res = membrane(img, known, m)
    tx = op.get("texture")
    if tx:
        donor = crop_box(img, tx["box"])
        hp = donor - blur(donor, float(tx.get("sigma", 6)))
        win = window_of(m, 0)
        h, w = win[0].stop - win[0].start, win[1].stop - win[1].start
        res[win] = res[win] + tiled(hp, (h, w)) * float(tx.get("strength", 0.9)) * m[win][..., None]
    return res


def op_tile(op: dict, img: np.ndarray, m: np.ndarray) -> np.ndarray:
    strip = crop_box(img, op["from_box"])
    axis = op.get("axis", "x")
    if axis == "y":
        strip = strip.transpose(1, 0, 2)
        src_img, mm = img.transpose(1, 0, 2), m.T
    else:
        src_img, mm = img, m
    sh, sw = strip.shape[:2]
    ov = int(op.get("crossfade", 4))
    step = max(1, sw - ov)
    shift = int(op.get("shift", 97))
    H, W = mm.shape
    ys, xs = np.mgrid[0:H, 0:W]
    out = src_img.copy()
    win = window_of(mm, 0)
    Y, X = ys[win], xs[win]
    acc = None
    for k in range(int(np.ceil(W / step)) + 1):
        sx = np.clip((X - win[1].start) - step * k, 0, sw - 1)
        sy = (Y - win[0].start + shift * k) % sh
        t = strip[sy, sx]
        if acc is None:
            acc = t
        else:
            start = step * k
            wgt = np.clip(((X - win[1].start) - start) / max(1, ov), 0, 1)[..., None]
            acc = acc * (1 - wgt) + t * wgt
    out[win] = np.where(mm[win][..., None], acc, out[win])
    return out.transpose(1, 0, 2) if axis == "y" else out


def op_clone(op: dict, img: np.ndarray, m: np.ndarray) -> np.ndarray:
    dx, dy = int(op.get("dx", 0)), int(op.get("dy", 0))
    H, W = m.shape
    ys, xs = np.nonzero(m)
    sy, sx = ys + dy, xs + dx
    flip = op.get("flip")
    if flip == "x":
        sx = (xs.min() + xs.max()) - xs + dx
    elif flip == "y":
        sy = (ys.min() + ys.max()) - ys + dy
    if sy.min() < 0 or sx.min() < 0 or sy.max() >= H or sx.max() >= W:
        die("clone source falls outside the image (check dx, dy)")
    out = img.copy()
    out[ys, xs] = img[sy, sx]
    return out


def op_adjust(op: dict, img: np.ndarray, m: np.ndarray) -> np.ndarray:
    a = img / 255.0
    if "brightness" in op:
        a = a * float(op["brightness"])
    if "contrast" in op:
        mean = a[m].mean(0)
        a = (a - mean) * float(op["contrast"]) + mean
    if "saturation" in op or "hue" in op:
        a = np.clip(a, 0, 1)
        if "hue" in op:
            # rotate hue around the grey axis (keeps luminance roughly)
            th = np.radians(float(op["hue"]))
            c, s = np.cos(th), np.sin(th)
            k = np.ones(3) / np.sqrt(3)
            K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
            R = np.eye(3) * c + s * K + (1 - c) * np.outer(k, k)
            a = np.clip(a @ R.T, 0, 1)
        if "saturation" in op:
            grey = (a * np.array([0.299, 0.587, 0.114])).sum(-1, keepdims=True)
            a = grey + (a - grey) * float(op["saturation"])
    if "tint" in op:
        t = np.array(op["tint"], dtype=np.float32) / 255.0
        a = a * (1 - float(op.get("tint_amount", 0.2))) + t * float(op.get("tint_amount", 0.2))
    return np.clip(a, 0, 1) * 255.0


OPS = {"fill": op_fill, "tile": op_tile, "clone": op_clone, "adjust": op_adjust}


# ---------- commands ----------
def cmd_grid(args: list[str]) -> None:
    if len(args) < 6:
        die("usage: grid <image> <out.jpg> <x0> <y0> <x1> <y1> [zoom] [step]")
    src, out = rel_path(args[0]), rel_path(args[1])
    if not under_art(src) or not src.is_file():
        die("the image must be a file under art/")
    if not in_edits(out) or out.suffix.lower() not in (".jpg", ".jpeg", ".png"):
        die("the grid image goes in an edits/ folder under art/ (.jpg or .png)")
    x0, y0, x1, y1 = map(int, args[2:6])
    zoom = int(args[6]) if len(args) > 6 else 3
    step = int(args[7]) if len(args) > 7 else 20
    im = Image.open(src).convert("RGB")
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(im.width, x1), min(im.height, y1)
    if x1 - x0 < 8 or y1 - y0 < 8:
        die("box too small or outside the image")
    if (x1 - x0) * zoom > 2400 or (y1 - y0) * zoom > 2400:
        die("crop x zoom is over 2400 px; use a smaller box or zoom")
    c = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * zoom, (y1 - y0) * zoom), Image.NEAREST)
    d = ImageDraw.Draw(c)
    for x in range((x0 // step + 1) * step, x1, step):
        X = (x - x0) * zoom
        d.line([(X, 0), (X, c.height)], fill=(0, 255, 255) if x % 100 == 0 else (0, 130, 130), width=1)
        if x % (step * 2) == 0:
            d.text((X + 2, 2), str(x), fill=(255, 255, 255))
    for y in range((y0 // step + 1) * step, y1, step):
        Y = (y - y0) * zoom
        d.line([(0, Y), (c.width, Y)], fill=(0, 255, 255) if y % 100 == 0 else (0, 130, 130), width=1)
        if y % (step * 2) == 0:
            d.text((2, Y + 2), str(y), fill=(255, 255, 255))
    out.parent.mkdir(parents=True, exist_ok=True)
    c.save(out, quality=90)
    print(f"OK grid {out.relative_to(ROOT).as_posix()} (image {im.width}x{im.height}, crop {x0},{y0}-{x1},{y1}, zoom {zoom})")


def cmd_apply(args: list[str]) -> None:
    draft = "--draft" in args
    args = [a for a in args if a != "--draft"]
    if len(args) != 1:
        die("usage: apply <spec.json> [--draft]")
    sp = rel_path(args[0])
    if not in_edits(sp) or sp.suffix != ".json" or not sp.is_file():
        die("the spec must be a .json file in an edits/ folder under art/")
    spec = json.loads(sp.read_text(encoding="utf-8"))
    src, out = rel_path(spec.get("src", "")), rel_path(spec.get("out", ""))
    if not under_art(src) or not src.is_file():
        die("src must be an image file under art/")
    if out.parent != src.parent:
        die("out must be in the same folder as src")
    if out.suffix.lower() != ".png" or not re.search(r"-v\d+\.png$", out.name, re.I):
        die("out must be a .png named with the next -vN (e.g. scene-3-scorn-v2.png)")
    if out.exists() or (out.parent / "old" / out.name).exists():
        die(f"{out.name} already exists (here or in old/): pick the next -vN; never overwrite")
    if draft:
        # a trial: written next to the spec (edits/), may be overwritten; the real -vN is not touched
        out = sp.with_name(sp.stem + "-draft.png")
    ops = spec.get("ops")
    if not isinstance(ops, list) or not ops:
        die('spec needs "ops": a list of operations')
    im = Image.open(src).convert("RGB")
    orig = np.asarray(im).astype(np.float32)
    cur = orig.copy()
    changed = np.zeros(orig.shape[:2], bool)
    for i, op in enumerate(ops, 1):
        kind = op.get("op")
        if kind not in OPS:
            die(f"op {i}: unknown op {kind!r} (fill, tile, clone, adjust)")
        m = op_area(op, cur)
        res = OPS[kind](op, cur, m)
        feather = float(op.get("feather", 1))
        alpha = blur(m.astype(np.float32), feather) if feather > 0 else m.astype(np.float32)
        alpha = np.maximum(alpha, 0)[..., None]
        cur = cur * (1 - alpha) + res * alpha
        changed |= grow(m, int(feather) + 1)
        print(f"op {i} {kind}: {int(m.sum())} px")
    result = Image.fromarray(np.clip(cur, 0, 255).astype(np.uint8))
    result.save(out)
    # before | after preview of the changed area (with a margin), at most 1800 px wide
    ys, xs = np.nonzero(changed)
    pad = 60
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad), min(im.height, ys.max() + pad))
    a, b = im.crop(box), result.crop(box)
    pv = Image.new("RGB", (a.width * 2 + 12, a.height), (40, 40, 40))
    pv.paste(a, (0, 0)); pv.paste(b, (a.width + 12, 0))
    if pv.width > 1800:
        pv = pv.resize((1800, int(pv.height * 1800 / pv.width)), Image.LANCZOS)
    prev = sp.with_name(sp.stem + "-preview.jpg")
    pv.save(prev, quality=88)
    print(f"OK wrote {out.relative_to(ROOT).as_posix()} and {prev.relative_to(ROOT).as_posix()} (before | after)")


def main() -> None:
    if len(sys.argv) < 2 or sys.argv[1] not in ("grid", "apply"):
        print(__doc__)
        sys.exit(2)
    {"grid": cmd_grid, "apply": cmd_apply}[sys.argv[1]](sys.argv[2:])


if __name__ == "__main__":
    main()
