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
upper half). The 16:9 one shows the whole painting on the right with the text on the left.
One standard text size on every thumbnail (owner, 2026-12-11: some came out much larger than others,
because the text used to grow or shrink to fill the space): the big word, the other lines and the name
line each have one fixed size. At most one big line and three lines in all. A line too long for its
standard size is refused (shorten it or split it with "|"); it is never shrunk.
Style: each niche's config.json `thumbnail.style` (owner, 2026-12-11), read through the kit folder's
video.json (its "niche"), or --style:
  cinzel-gold  (the default) Cinzel (renderer/public/fonts/cinzel), the channel's caption font; white-to-
               yellow big word, gold lines; 16:9 text on a blurred copy of the painting.
  griffy-fire  Griffy (renderer/public/fonts/griffy, SIL OFL) for folklore niches (slavic); the big word in
               a fire gradient (yellow, orange, red) with a warm glow, cream lines, a dark outline and drop
               shadow; 16:9 text on a dark warm panel that fades into the painting on the right.
Series mark (optional, unused: the owner chose caption-only thumbnails, 2026-12-14): config `thumbnail.mark` {"text", "edge"}
or --mark / --mark-edge: a small fixed line in wide-spaced steel capitals (Cinzel) just above the caption, the
same on every thumbnail of the series. edge "green" adds a faint cold-green glow. --no-mark leaves it out.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "renderer" / "public" / "fonts" / "cinzel" / "Cinzel.ttf"
GRIFFY = ROOT / "renderer" / "public" / "fonts" / "griffy" / "Griffy-Regular.ttf"
# high contrast at grid size: cream/white to yellow letters, thick near-black outline, no glow
GOLD = ((255, 250, 225), (255, 216, 120))
FIRE = ((255, 255, 255), (255, 205, 60))
WHITE = ((255, 255, 255), (230, 220, 200))
EMBER = ((255, 236, 150), (255, 150, 30), (200, 50, 10))   # griffy-fire big word, top to bottom
CREAM = ((250, 236, 205), (250, 236, 205))
STEEL = ((236, 240, 245), (150, 158, 170), (252, 253, 255), (105, 112, 124))   # the series mark, chrome bands
MARK_SIZE = {"v": 54, "w": 34}
MARK_GLOW = {"green": ((70, 210, 120), 0.35, 1.1)}

# The standard sizes per style (owner, 2026-12-11): (big word, other lines, name line) in px, and the outline
# as a share of the size (None: the cinzel ratios). Text too long for them is refused, never shrunk.
STYLES = {
    # cinzel-gold: big word up to about 8 letters, other lines up to about 13
    "cinzel-gold": dict(font=FONT, v=(150, 96, 80), w=(116, 74, 62), big=FIRE, normal=GOLD, glow=None,
                        spacing=(0.01, 0.04), stroke_px=None, layout="blur"),
    # griffy-fire: Griffy is wide, so the big word holds about 6 letters (FACE, SKULL, BABY), other lines about 13
    "griffy-fire": dict(font=GRIFFY, v=(260, 106, 88), w=(200, 76, 66), big=EMBER, normal=CREAM,
                        glow=((255, 120, 20), 0.1, 1.4), spacing=(0.0, 0.0), stroke_px=(8, 6), layout="panel"),
}


def font(size: int, weight: int = 900, path: Path = FONT) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(path), size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


class Line:
    """One line of thumbnail text: size, letter spacing, colours, and its measured ink box.
    colours: gradient stops from top to bottom; glow: (colour, blur as a share of the size, strength)."""

    def __init__(self, text: str, size: int, colours, spacing: float, stroke: float, glow=None, weight=900,
                 path: Path = FONT, is_name: bool = False):
        self.text, self.colours, self.glow, self.weight, self.path = text, colours, glow, weight, path
        self.base, self.k_spacing, self.k_stroke, self.is_name = size, spacing, stroke, is_name
        self.scale(1.0)

    def scale(self, k: float) -> None:
        self.size = max(10, int(self.base * k))
        self.f = font(self.size, self.weight, self.path)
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
            colour, blur, strength = self.glow
            g = render(self.stroke + 6).filter(ImageFilter.GaussianBlur(self.size * blur))
            canvas.paste(Image.new("RGB", (W, H), colour), (0, 0), g.point(lambda v: min(255, int(v * strength))))
        outline = render(self.stroke)
        shadow = outline.filter(ImageFilter.GaussianBlur(max(4, self.size * 0.05)))
        canvas.paste(Image.new("RGB", (W, H), (0, 0, 0)), (int(self.size * 0.03), int(self.size * 0.05)), shadow.point(lambda v: int(v * 0.8)))
        canvas.paste(Image.new("RGB", (W, H), (20, 10, 4)), (0, 0), outline)
        fill = render(0)
        box = fill.getbbox()
        if box:
            grad = Image.new("RGB", (W, H))
            gd = ImageDraw.Draw(grad)
            stops = self.colours
            n = len(stops) - 1
            for yy in range(box[1], box[3]):
                k = (yy - box[1]) / max(1, box[3] - box[1] - 1) * n
                j = min(n - 1, int(k))
                a, b, t = stops[j], stops[j + 1], k - j
                gd.line([(0, yy), (W, yy)], fill=tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)))
            canvas.paste(grad, (0, 0), fill)


def build_lines(spec: str, name: str | None, style: dict, which: str) -> list[Line]:
    big, normal, label = style[which]
    sp_big, sp_normal = style["spacing"]
    px = style["stroke_px"][0 if which == "v" else 1] if style["stroke_px"] else None
    k = (lambda size, ratio: px / size if px else ratio)
    path = style["font"]
    lines = []
    for part in [p.strip() for p in spec.split("|") if p.strip()]:
        if part.startswith("*") and part.endswith("*"):
            lines.append(Line(part.strip("*").upper(), big, style["big"], sp_big, k(big, 0.09), style["glow"], path=path))
        else:
            lines.append(Line(part.upper(), normal, style["normal"], sp_normal, k(normal, 0.10), path=path))
    if name:
        # a real line, readable in the grid (a small letter-spaced label was ~9 px there)
        lines.append(Line(name.upper(), label, WHITE, 0.12 if path == FONT else 0.04, k(label, 0.10), path=path, is_name=True))
    return lines


def mark_line(style: dict, which: str) -> Line | None:
    """The series mark (owner, 2026-12-14) as a line: steel capitals, wide letter spacing, a thin dark outline."""
    m = style.get("mark")
    if not m or not m[0]:
        return None
    return Line(m[0].upper(), MARK_SIZE[which], STEEL, 0.22, 0.07, MARK_GLOW.get(m[1] or ""), path=FONT)


def with_mark(lines: list[Line], gaps: list[float], h: float, style: dict, which: str):
    """Put the mark above the block: returns (lines, gaps, height)."""
    ml = mark_line(style, which)
    if not ml:
        return lines, gaps, h
    ml.scale(1.0)
    gap = 0.55 * ml.size
    return [ml] + lines, [0.0, gap] + gaps[1:], h + ml.height + gap


def layout(lines: list[Line], max_w: float, max_h: float) -> tuple[float, list[float]]:
    """The block at the standard sizes (never scaled); return its height and each line's gap above it.
    Refuses text that does not fit at those sizes, so every thumbnail's text is the same size."""
    for ln in lines:
        ln.scale(1.0)
    # tight between the headline lines; a little more air above the name line
    gaps = [0.0] + [(0.2 if ln.is_name else 0.06) * ln.size for ln in lines[1:]]
    h = sum(ln.height for ln in lines) + sum(gaps)
    for ln in lines:
        if ln.width > max_w:
            raise SystemExit(f'"{ln.text}" is too long for the standard text size ({ln.width:.0f} px, room for {max_w:.0f}): '
                             'shorten it or split it into two lines with "|"')
    if h > max_h:
        raise SystemExit(f"the text block is too tall ({h:.0f} px, room for {max_h:.0f}): use fewer lines")
    return h, gaps


def check_spec(spec: str) -> None:
    parts = [p.strip() for p in spec.split("|") if p.strip()]
    big = [p for p in parts if p.startswith("*") and p.endswith("*")]
    if not parts or len(parts) > 3:
        raise SystemExit(f"--lines has {len(parts)} line(s); use 1 to 3")
    if len(big) > 1:
        raise SystemExit("--lines marks more than one big line; wrap only ONE line in *stars*")


def draw_block(canvas: Image.Image, lines: list[Line], cx: float, top: float, gaps: list[float]) -> None:
    y = top
    for ln, gap in zip(lines, gaps):
        y += gap
        ln.draw(canvas, cx, y)
        y += ln.height


def vertical(src: Image.Image, spec: str, name: str | None, out: Path, style: dict) -> None:
    W, H = 1080, 1920
    img = src.resize((W, H), Image.LANCZOS) if abs(src.width / src.height - W / H) < 0.01 else cover(src, W, H)
    # the standard sizes of the style (owner, 2026-12-11), never scaled
    lines = build_lines(spec, name, style, "v")
    h, gaps = layout(lines, W * 0.94, H * 0.34)
    lines, gaps, h = with_mark(lines, gaps, h, style, "v")
    # the block ends at 79% of the height: clear of the views label (bottom-left in both apps) and
    # YouTube's channel grid, which crops about 5% off the bottom of a Short
    bottom = H * 0.79
    top = bottom - h
    if style["layout"] == "panel":
        # griffy-fire: the painting darkens smoothly from just above the text to the bottom edge
        shade = Image.new("L", (1, H))
        t0 = max(0.3, top / H - 0.08)
        for y in range(H):
            t = y / (H - 1)
            shade.putpixel((0, y), int(170 * max(0, min(1, (t - t0) / 0.14))) if t < 0.86 else int(170 + 40 * (t - 0.86) / 0.14))
        img.paste(Image.new("RGB", (W, H), (12, 6, 4)), (0, 0), shade.resize((W, H)))
    else:
        band = Image.new("L", (W, H), 0)
        ImageDraw.Draw(band).rectangle([0, int(top - 60), W, int(bottom + 60)], fill=170)
        band = band.filter(ImageFilter.GaussianBlur(90))
        img.paste(Image.new("RGB", (W, H), (6, 4, 3)), (0, 0), band)
    draw_block(img, lines, W / 2, top, gaps)
    keep_old(out / "thumbnail-vertical-1080x1920.jpg")
    img.save(out / "thumbnail-vertical-1080x1920.jpg", quality=90)


def wide(src: Image.Image, spec: str, name: str | None, out: Path, style: dict) -> None:
    W, H = 1280, 720
    if style["layout"] == "panel":
        return wide_panel(src, spec, name, out, style)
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
    # the standard sizes for 16:9, in the same proportion as the vertical ones
    lines = build_lines(spec, name, style, "w")
    h, gaps = layout(lines, x0 - 80, H * 0.8)
    lines, gaps, h = with_mark(lines, gaps, h, style, "w")
    draw_block(bg, lines, x0 / 2, (H - h) / 2, gaps)
    keep_old(out / "thumbnail-16x9-1280x720.jpg")
    bg.save(out / "thumbnail-16x9-1280x720.jpg", quality=90)


def wide_panel(src: Image.Image, spec: str, name: str | None, out: Path, style: dict) -> None:
    """16:9 for griffy-fire: the text on a dark warm panel on the left, the painting on the right, its upper
    part (faces) in view, fading into the panel; a soft ember glow behind the text."""
    W, H = 1280, 720
    PW, X0 = 740, 540
    bg = Image.new("RGB", (W, H), (22, 12, 8))
    k = max(PW / src.width, H / src.height)
    r = src.resize((int(src.width * k + 0.5), int(src.height * k + 0.5)), Image.LANCZOS)
    cx, cy = (r.width - PW) // 2, int((r.height - H) * 0.12)
    bg.paste(r.crop((cx, cy, cx + PW, cy + H)), (X0, 0))
    fade = Image.new("L", (W, H), 0)
    fd = ImageDraw.Draw(fade)
    for x in range(W):
        t = ((x - 560) / 260) ** 0.8 if x > 560 else 0
        fd.line([(x, 0), (x, H)], fill=int(255 * (1 - min(1, t))))
    bg.paste(Image.new("RGB", (W, H), (22, 12, 8)), (0, 0), fade)
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((40, 120, 640, 600), fill=70)
    bg.paste(Image.new("RGB", (W, H), (120, 50, 15)), (0, 0), glow.filter(ImageFilter.GaussianBlur(120)))
    lines = build_lines(spec, name, style, "w")
    h, gaps = layout(lines, 650, H * 0.86)
    lines, gaps, h = with_mark(lines, gaps, h, style, "w")
    draw_block(bg, lines, 345, (H - h) / 2, gaps)
    keep_old(out / "thumbnail-16x9-1280x720.jpg")
    bg.save(out / "thumbnail-16x9-1280x720.jpg", quality=90)


def pick_mark(out: Path, text: str | None, edge: str | None, off: bool):
    """--mark/--mark-edge, else the niche config's thumbnail.mark; None with --no-mark."""
    if off:
        return None
    try:
        niche = json.loads((out / "video.json").read_text(encoding="utf-8")).get("niche")
        m = json.loads((ROOT / "niches" / niche / "config.json").read_text(encoding="utf-8")).get("thumbnail", {}).get("mark") or {}
    except Exception:
        m = {}
    text = text or m.get("text")
    edge = edge or m.get("edge")
    return (text, None if edge == "none" else edge) if text else None


def pick_style(out: Path, asked: str | None) -> str:
    """--style, else the niche config's thumbnail.style (niche from the kit folder's video.json), else cinzel-gold."""
    if asked:
        return asked
    vj = out / "video.json"
    try:
        niche = json.loads(vj.read_text(encoding="utf-8")).get("niche")
        cfg = json.loads((ROOT / "niches" / niche / "config.json").read_text(encoding="utf-8"))
        return cfg.get("thumbnail", {}).get("style", "cinzel-gold")
    except Exception:
        return "cinzel-gold"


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
    ap.add_argument("--style", choices=sorted(STYLES), default=None,
                    help="override the niche config's thumbnail.style")
    ap.add_argument("--mark", default=None, help="series mark text (default: config thumbnail.mark.text)")
    ap.add_argument("--mark-edge", choices=["none", "green"], default=None)
    ap.add_argument("--no-mark", action="store_true")
    a = ap.parse_args()
    check_spec(a.lines)
    src = Image.open(a.painting).convert("RGB")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    style_name = pick_style(out, a.style)
    style = {**STYLES[style_name], "mark": pick_mark(out, a.mark, a.mark_edge, a.no_mark)}
    # measure both sizes before moving any old thumbnail, so refused text leaves the folder untouched
    layout(build_lines(a.lines, a.name, style, "v"), 1080 * 0.94, 1920 * 0.34)
    wide_room = 650 if style["layout"] == "panel" else 1280 - int(src.width * 720 / src.height) - 80
    layout(build_lines(a.lines, a.name, style, "w"), wide_room, 720 * (0.86 if style["layout"] == "panel" else 0.8))
    print(f"style: {style_name}")
    vertical(src, a.lines, a.name, out, style)
    wide(src, a.lines, a.name, out, style)
    for p in sorted(out.glob("thumbnail-*.jpg")):
        print(f"{p}: {Image.open(p).size[0]}x{Image.open(p).size[1]}, {p.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
