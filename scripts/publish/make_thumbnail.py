"""Thumbnails for a final video: one vertical (Shorts / Instagram cover) and one 16:9.

    .venv/Scripts/python.exe scripts/publish/make_thumbnail.py <painting.png> <out-folder>
        --lines "THE GODS|*TWISTED*|HIS WISH" [--name KUMBHAKARNA]

--lines   the thumbnail text, one "|" per line; wrap ONE line in *stars* to make it the big
          word. Keep it to 2-4 words that are true to the video.
--name    optional line under the text (usually the main character), only when the name is not
          already in the text.

Writes <out-folder>/thumbnail-vertical-1080x1920.jpg and thumbnail-16x9-1280x720.jpg (JPEG,
well under YouTube's 2 MB limit). An existing thumbnail is moved to <out-folder>/old/ first.
The vertical one is made to be read in the phone grids (owner, 2026-11-27): the text sits between
about 55% and 79% of the height, above the apps' views label and YouTube's crop of the bottom ~5%,
large, white-to-yellow with a thick dark outline on a soft dark band (keep faces in the painting's
upper half). The 16:9 one shows the whole painting on the right with the text on the left. Text is
sized to fit, so it never runs off the edge.
Font: Cinzel (renderer/public/fonts/cinzel), the channel's caption font.
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "renderer" / "public" / "fonts" / "cinzel" / "Cinzel.ttf"
# high contrast at grid size: cream/white to yellow letters, thick near-black outline, no glow
GOLD = ((255, 250, 225), (255, 216, 120))
FIRE = ((255, 255, 255), (255, 205, 60))
WHITE = ((255, 255, 255), (230, 220, 200))


def font(size: int, weight: int = 900) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT), size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


class Line:
    """One line of thumbnail text: size, letter spacing, colours, and its measured ink box."""

    def __init__(self, text: str, size: int, colours, spacing: float, stroke: int, glow=None, weight=900):
        self.text, self.colours, self.glow, self.weight = text, colours, glow, weight
        self.base, self.k_spacing, self.k_stroke = size, spacing, stroke
        self.scale(1.0)

    def scale(self, k: float) -> None:
        self.size = max(10, int(self.base * k))
        self.f = font(self.size, self.weight)
        self.spacing = self.k_spacing * self.size
        self.stroke = max(2, int(self.k_stroke * self.size))
        widths = [self.f.getlength(c) for c in self.text]
        self.width = sum(widths) + self.spacing * (len(self.text) - 1) + 2 * self.stroke
        top, bottom = self.f.getbbox("HXÁ")[1], self.f.getbbox("HX")[3]
        self.ink_top, self.height = top, bottom - top + 2 * self.stroke

    def draw(self, canvas: Image.Image, cx: float, y_top: float) -> None:
        W, H = canvas.size
        y = y_top - self.ink_top + self.stroke
        x = cx - (self.width - 2 * self.stroke) / 2

        def render(sw: int) -> Image.Image:
            m = Image.new("L", (W, H), 0)
            d = ImageDraw.Draw(m)
            px = x
            for c in self.text:
                d.text((px, y), c, font=self.f, fill=255, stroke_width=sw, stroke_fill=255)
                px += self.f.getlength(c) + self.spacing
            return m

        if self.glow:
            g = render(self.stroke + 6).filter(ImageFilter.GaussianBlur(self.size * 0.15))
            canvas.paste(Image.new("RGB", (W, H), self.glow), (0, 0), g.point(lambda v: int(v * 0.85)))
        outline = render(self.stroke)
        shadow = outline.filter(ImageFilter.GaussianBlur(max(4, self.size * 0.05)))
        canvas.paste(Image.new("RGB", (W, H), (0, 0, 0)), (int(self.size * 0.03), int(self.size * 0.05)), shadow.point(lambda v: int(v * 0.8)))
        canvas.paste(Image.new("RGB", (W, H), (20, 10, 4)), (0, 0), outline)
        fill = render(0)
        box = fill.getbbox()
        if box:
            grad = Image.new("RGB", (W, H))
            gd = ImageDraw.Draw(grad)
            top, bot = self.colours
            for yy in range(box[1], box[3]):
                k = (yy - box[1]) / max(1, box[3] - box[1] - 1)
                gd.line([(0, yy), (W, yy)], fill=tuple(int(top[i] + (bot[i] - top[i]) * k) for i in range(3)))
            canvas.paste(grad, (0, 0), fill)


def build_lines(spec: str, name: str | None, big: int, normal: int, label: int) -> list[Line]:
    lines = []
    for part in [p.strip() for p in spec.split("|") if p.strip()]:
        if part.startswith("*") and part.endswith("*"):
            lines.append(Line(part.strip("*").upper(), big, FIRE, 0.01, 0.09))
        else:
            lines.append(Line(part.upper(), normal, GOLD, 0.04, 0.10))
    if name:
        # a real line, readable in the grid (a small letter-spaced label was ~9 px there)
        lines.append(Line(name.upper(), label, WHITE, 0.12, 0.10))
    return lines


def layout(lines: list[Line], max_w: float, max_h: float) -> tuple[float, list[float]]:
    """Shrink the block until it fits; return its height and each line's gap above it."""
    for k in [x / 100 for x in range(100, 30, -3)]:
        for ln in lines:
            ln.scale(k)
        # tight between the headline lines; a little more air above the name line
        gaps = [0.0] + [(0.2 if ln.colours is WHITE else 0.06) * ln.size for ln in lines[1:]]
        h = sum(ln.height for ln in lines) + sum(gaps)
        if max(ln.width for ln in lines) <= max_w and h <= max_h:
            return h, gaps
    return h, gaps


def draw_block(canvas: Image.Image, lines: list[Line], cx: float, top: float, gaps: list[float]) -> None:
    y = top
    for ln, gap in zip(lines, gaps):
        y += gap
        ln.draw(canvas, cx, y)
        y += ln.height


def vertical(src: Image.Image, spec: str, name: str | None, out: Path) -> None:
    W, H = 1080, 1920
    img = src.resize((W, H), Image.LANCZOS) if abs(src.width / src.height - W / H) < 0.01 else cover(src, W, H)
    lines = build_lines(spec, name, 230, 150, 112)
    h, gaps = layout(lines, W * 0.94, H * 0.30)
    # the block ends at 79% of the height: clear of the views label (bottom-left in both apps) and
    # YouTube's channel grid, which crops about 5% off the bottom of a Short
    bottom = H * 0.79
    top = bottom - h
    band = Image.new("L", (W, H), 0)
    ImageDraw.Draw(band).rectangle([0, int(top - 60), W, int(bottom + 60)], fill=170)
    band = band.filter(ImageFilter.GaussianBlur(90))
    img.paste(Image.new("RGB", (W, H), (6, 4, 3)), (0, 0), band)
    draw_block(img, lines, W / 2, top, gaps)
    keep_old(out / "thumbnail-vertical-1080x1920.jpg")
    img.save(out / "thumbnail-vertical-1080x1920.jpg", quality=90)


def wide(src: Image.Image, spec: str, name: str | None, out: Path) -> None:
    W, H = 1280, 720
    bg = cover(src.crop((0, int(src.height * 0.1), src.width, int(src.height * 0.1) + int(src.width * H / W))), W, H)
    bg = Image.blend(bg.filter(ImageFilter.GaussianBlur(18)), Image.new("RGB", (W, H), (10, 6, 4)), 0.55)
    fw = int(src.width * H / src.height)
    fg = src.resize((fw, H), Image.LANCZOS)
    x0 = W - fw
    edge = Image.new("L", (fw, H), 255)
    ed = ImageDraw.Draw(edge)
    for x in range(60):
        ed.line([(x, 0), (x, H)], fill=int(255 * x / 60))
    bg.paste(fg, (x0, 0), edge)
    lines = build_lines(spec, name, 138, 84, 62)
    h, gaps = layout(lines, x0 - 80, H * 0.8)
    draw_block(bg, lines, x0 / 2, (H - h) / 2, gaps)
    keep_old(out / "thumbnail-16x9-1280x720.jpg")
    bg.save(out / "thumbnail-16x9-1280x720.jpg", quality=90)


def keep_old(p: Path) -> None:
    """Move an existing thumbnail to <folder>/old/<name>-<timestamp>.jpg (never overwrite one)."""
    if not p.exists():
        return
    from datetime import datetime
    old = p.parent / "old"
    old.mkdir(exist_ok=True)
    stamp = datetime.fromtimestamp(p.stat().st_mtime).strftime("%Y%m%d-%H%M%S")
    dest = old / f"{p.stem}-{stamp}{p.suffix}"
    n = 2
    while dest.exists():
        dest = old / f"{p.stem}-{stamp}-{n}{p.suffix}"
        n += 1
    p.rename(dest)


def cover(img: Image.Image, W: int, H: int) -> Image.Image:
    k = max(W / img.width, H / img.height)
    r = img.resize((int(img.width * k + 0.5), int(img.height * k + 0.5)), Image.LANCZOS)
    x, y = (r.width - W) // 2, (r.height - H) // 2
    return r.crop((x, y, x + W, y + H))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("painting")
    ap.add_argument("out")
    ap.add_argument("--lines", required=True, help='e.g. "THE GODS|*TWISTED*|HIS WISH"')
    ap.add_argument("--name", default=None)
    a = ap.parse_args()
    src = Image.open(a.painting).convert("RGB")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    vertical(src, a.lines, a.name, out)
    wide(src, a.lines, a.name, out)
    for p in sorted(out.glob("thumbnail-*.jpg")):
        print(f"{p}: {Image.open(p).size[0]}x{Image.open(p).size[1]}, {p.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
