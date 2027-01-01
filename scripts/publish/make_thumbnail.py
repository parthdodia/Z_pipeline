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
video.json (its "niche"), or --style; without either, yatra in silver-bronze (the default since 2026-12-24,
owner; cinzel-gold before):
  cinzel-gold  Cinzel (renderer/public/fonts/cinzel), the channel's caption font; white-to-
               yellow big word, gold lines; 16:9 text on a blurred copy of the painting.
  griffy-fire  Griffy (renderer/public/fonts/griffy, SIL OFL) for folklore niches (slavic); the big word in
               a fire gradient (yellow, orange, red) with a warm glow, cream lines, a dark outline and drop
               shadow; 16:9 text on a dark warm panel that fades into the painting on the right.
  LoreScroll fonts (owner, 2026-12-17): our own fonts, drawn in code (fonts/build_fonts.py, files in
  renderer/public/fonts/lorescroll), one per mythology: rune (Norse), rune-doom (Norse end of the world),
  epic (Indian: a headline bar joining the letters, its line ends added here), carved (Egyptian, Greek),
  doom (the rest). A niche picks the font by the video's mythology with config `thumbnail.byMythology`
  ({"norse": "rune-doom", ..., "*": "doom"}); the mythology comes from --mythology, else the kit folder's
  video.json "mythology", else the storyboard's score (assets/<slug>/music-<mythology>-...).
  yatra        (owner, 2026-12-23) Yatra One (Google Fonts, SIL OFL; renderer/public/fonts/yatra-one): a bold brush
               sans that reads fastest in the phone grid; any mythology. Same sizes and panel layout as epic.
  The palette for the LoreScroll fonts and yatra: --palette, else config `thumbnail.palette`, else silver-bronze
  (the default since 2026-12-23, owner; gold-silver before):
    silver-bronze  silver (marble) big word, bronze-gold lines, warm glow, warm brown outline and panel
    gold-silver    gold big word, silver lines, blue glow, navy outline, shading and 16:9 panel
    cream-gold     flat gold big word, flat cream lines, dark outline, no glow or shadow (The Epic Paradox, 2027-01-01)
  Their 16:9 is the panel layout. Sizes are fixed per font (about 6 letters in the big word, 13 per line).
Place and size (owner, 2026-12-18, set by dragging in Studio's thumbnail editor): --v-place / --w-place "x,y,size"
put the text block's centre at x, y (shares of the picture) at size times the standard (0.4-2.0), for the vertical
and the 16:9 thumbnail; the vertical's dark band follows the text. Without them the standard place and size are
used. --preview <folder> writes Studio's previews there (the two thumbnails, the same pictures without the text, the
text alone and layout.json) and leaves the kit folder untouched.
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
YATRA = ROOT / "renderer" / "public" / "fonts" / "yatra-one" / "YatraOne-Regular.ttf"
DEFAULT_PALETTE = "silver-bronze"   # owner, 2026-12-23 (gold-silver before)
DEFAULT_STYLE = "yatra"             # owner, 2026-12-24 (cinzel-gold before)
# high contrast at grid size: cream/white to yellow letters, thick near-black outline, no glow
GOLD = ((255, 250, 225), (255, 216, 120))
FIRE = ((255, 255, 255), (255, 205, 60))
WHITE = ((255, 255, 255), (230, 220, 200))
EMBER = ((255, 236, 150), (255, 150, 30), (200, 50, 10))   # griffy-fire big word, top to bottom
CREAM = ((250, 236, 205), (250, 236, 205))
STEEL = ((236, 240, 245), (150, 158, 170), (252, 253, 255), (105, 112, 124))   # the series mark, chrome bands
MARK_SIZE = {"v": 54, "w": 34}
# the lowest the vertical thumbnail's text may reach, as a share of the height: above the views label (bottom-left in
# both apps) and the ~5% YouTube's channel grid crops off a Short's bottom (owner, 2026-11-27; a limit for the
# Studio editor too, owner 2026-12-18)
SAFE_BOTTOM = 0.79
MARK_GLOW = {"green": ((70, 210, 120), 0.35, 1.1)}

LORE = ROOT / "renderer" / "public" / "fonts" / "lorescroll"
WARM = dict(outline=(20, 10, 4), shade=(12, 6, 4), panel=(22, 12, 8), pglow=(120, 50, 15))
# the owner's two palettes for the LoreScroll fonts (2026-12-17)
PALETTES = {
    "gold-silver": dict(big=((255, 250, 215), (245, 205, 95), (200, 140, 40)), normal=((245, 247, 250), (200, 206, 216)),
                        glow=((40, 90, 230), 0.1, 1.3), outline=(4, 8, 26), shade=(3, 6, 18), panel=(8, 12, 28),
                        pglow=(25, 50, 140)),
    "silver-bronze": dict(big=((255, 255, 255), (230, 228, 222), (175, 170, 160)), normal=((238, 196, 136), (205, 145, 80)),
                          glow=((210, 130, 50), 0.09, 1.1), **WARM),
    # The Epic Paradox (owner, 2027-01-01): the screen hook's flat colours (renderer/src/lettering.ts), no glow or shadow
    "cream-gold": dict(big=((232, 182, 76), (232, 182, 76)), normal=((243, 229, 195), (243, 229, 195)), glow=None,
                       outline=(20, 10, 4), shade=(12, 6, 4), panel=(22, 12, 8), pglow=(22, 12, 8), flat=True),
}
# LoreScroll fonts: file, (big, other lines, name) vertical and 16:9, extra settings
LORE_FONTS = {
    "rune": ("LoreScroll-Rune.ttf", (205, 100, 84), (132, 68, 58), {}),
    "rune-doom": ("LoreScroll-Rune-Doom.ttf", (205, 100, 84), (132, 68, 58), {}),
    "epic": ("LoreScroll-Epic.ttf", (190, 98, 82), (122, 64, 54), {"tails": True}),
    "carved": ("LoreScroll-Carved.ttf", (230, 106, 88), (146, 72, 60), {}),
    "doom": ("LoreScroll-Doom.ttf", (195, 96, 80), (124, 64, 54), {}),
}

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
for _n, (_f, _v, _w, _x) in LORE_FONTS.items():
    STYLES[_n] = dict(font=LORE / _f, v=_v, w=_w, spacing=(0.0, 0.0), stroke_px=(8, 6), layout="panel", lore=True,
                      **PALETTES[DEFAULT_PALETTE], **_x)
# Yatra One (owner, 2026-12-23): epic's sizes and panel layout, coloured by the palette like the LoreScroll fonts
STYLES["yatra"] = dict(font=YATRA, v=(190, 98, 82), w=(122, 64, 54), spacing=(0.0, 0.0), stroke_px=(8, 6),
                       layout="panel", lore=True, **PALETTES[DEFAULT_PALETTE])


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
                 path: Path = FONT, is_name: bool = False, outline=WARM["outline"]):
        self.text, self.colours, self.glow, self.weight, self.path = text, colours, glow, weight, path
        self.outline = outline
        self.flat = False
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
        shadow = outline.filter(ImageFilter.GaussianBlur(max(4, self.size * 0.05))) if not self.flat else None
        if shadow:
            canvas.paste(Image.new("RGB", (W, H), (0, 0, 0)), (int(self.size * 0.03), int(self.size * 0.05)), shadow.point(lambda v: int(v * 0.8)))
        canvas.paste(Image.new("RGB", (W, H), self.outline), (0, 0), outline)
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
    ol = style.get("outline", WARM["outline"])
    # epic: the headline bar's ends (the font's U+E000 and U+E001) open and close every line
    t = (lambda x: "\ue000" + x + "\ue001") if style.get("tails") else (lambda x: x)
    lines = []
    for part in [p.strip() for p in spec.split("|") if p.strip()]:
        if part.startswith("*") and part.endswith("*"):
            lines.append(Line(t(part.strip("*").upper()), big, style["big"], sp_big, k(big, 0.09), style["glow"], path=path, outline=ol))
        else:
            lines.append(Line(t(part.upper()), normal, style["normal"], sp_normal, k(normal, 0.10), path=path, outline=ol))
    if name:
        # a real line, readable in the grid (a small letter-spaced label was ~9 px there)
        lines.append(Line(t(name.upper()), label, style["normal"] if style.get("lore") else WHITE,
                          0.12 if path == FONT else 0.04, k(label, 0.10), path=path, is_name=True, outline=ol))
    for ln in lines:
        ln.flat = bool(style.get("flat"))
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


def layout(lines: list[Line], max_w: float, max_h: float, k: float = 1.0) -> tuple[float, list[float]]:
    """The block at the standard sizes (never scaled unless the owner sizes it in Studio: k, owner 2026-12-18);
    return its height and each line's gap above it. Refuses text that does not fit, never shrinks it."""
    for ln in lines:
        ln.scale(k)
    # tight between the headline lines; a little more air above the name line
    gaps = [0.0] + [(0.2 if ln.is_name else 0.06) * ln.size for ln in lines[1:]]
    h = sum(ln.height for ln in lines) + sum(gaps)
    for ln in lines:
        if ln.width > max_w:
            raise SystemExit(f'"{ln.text.strip(chr(0xE000) + chr(0xE001))}" is too long for the standard text size ({ln.width:.0f} px, room for {max_w:.0f}): '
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


def parse_place(s: str | None, flag: str):
    """--v-place / --w-place "x,y,size" (owner, 2026-12-18, set in Studio): the text block's centre as a share of
    the width and height, and its size against the standard (0.4-2.0). None keeps the standard place and size."""
    if not s:
        return None
    try:
        x, y, k = (float(v) for v in s.split(","))
    except ValueError:
        raise SystemExit(f'{flag} wants "x,y,size", e.g. "0.5,0.7,1.0"')
    if not (0 <= x <= 1 and 0 <= y <= 1 and 0.4 <= k <= 2.0):
        raise SystemExit(f"{flag}: x and y from 0 to 1, size from 0.4 to 2.0")
    return x, y, k


def vertical_img(src: Image.Image, spec: str, name: str | None, style: dict, place=None):
    """(the thumbnail, the same picture before the text was drawn, the text's place as x, y, size)."""
    W, H = 1080, 1920
    img = src.resize((W, H), Image.LANCZOS) if abs(src.width / src.height - W / H) < 0.01 else cover(src, W, H)
    # the standard sizes of the style (owner, 2026-12-11), never scaled unless the owner sized it
    lines = build_lines(spec, name, style, "v")
    cx = W / 2
    if place:
        h, gaps = layout(lines, W * 0.98, H * SAFE_BOTTOM, place[2])
        lines, gaps, h = with_mark(lines, gaps, h, style, "v")
        cx = place[0] * W
        # never below the safe line (owner, 2026-12-18): a lower block is moved up to it
        top = max(0.0, min(place[1] * H - h / 2, H * SAFE_BOTTOM - h))
        bottom = top + h
    else:
        h, gaps = layout(lines, W * 0.94, H * 0.34)
        lines, gaps, h = with_mark(lines, gaps, h, style, "v")
        # the block ends at 79% of the height: clear of the views label (bottom-left in both apps) and
        # YouTube's channel grid, which crops about 5% off the bottom of a Short
        bottom = H * SAFE_BOTTOM
        top = bottom - h
    if style["layout"] == "panel":
        # griffy-fire: the painting darkens smoothly from just above the text to the bottom edge
        shade = Image.new("L", (1, H))
        t0 = max(0.3, top / H - 0.08)
        for y in range(H):
            t = y / (H - 1)
            shade.putpixel((0, y), int(170 * max(0, min(1, (t - t0) / 0.14))) if t < 0.86 else int(170 + 40 * (t - 0.86) / 0.14))
        img.paste(Image.new("RGB", (W, H), style.get("shade", WARM["shade"])), (0, 0), shade.resize((W, H)))
    else:
        band = Image.new("L", (W, H), 0)
        ImageDraw.Draw(band).rectangle([0, int(top - 60), W, int(bottom + 60)], fill=170)
        band = band.filter(ImageFilter.GaussianBlur(90))
        img.paste(Image.new("RGB", (W, H), (6, 4, 3)), (0, 0), band)
    bg = img.copy()
    draw_block(img, lines, cx, top, gaps)
    return img, bg, (cx / W, (top + h / 2) / H, place[2] if place else 1.0)


def vertical(src: Image.Image, spec: str, name: str | None, out: Path, style: dict, place=None) -> None:
    img = vertical_img(src, spec, name, style, place)[0]
    keep_old(out / "thumbnail-vertical-1080x1920.jpg")
    img.save(out / "thumbnail-vertical-1080x1920.jpg", quality=90)


def wide(src: Image.Image, spec: str, name: str | None, out: Path, style: dict, place=None) -> None:
    img = wide_img(src, spec, name, style, place)[0]
    keep_old(out / "thumbnail-16x9-1280x720.jpg")
    img.save(out / "thumbnail-16x9-1280x720.jpg", quality=90)


def wide_img(src: Image.Image, spec: str, name: str | None, style: dict, place=None):
    W, H = 1280, 720
    if style["layout"] == "panel":
        return wide_panel(src, spec, name, style, place)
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
    return place_wide(bg, lines, style, place, x0 - 80, H * 0.8, x0 / 2)


def place_wide(bg: Image.Image, lines, style: dict, place, room_w: float, room_h: float, cx: float):
    """Draw the 16:9 text block at its standard place (centred on cx, middle of the height) or the owner's."""
    W, H = bg.size
    if place:
        h, gaps = layout(lines, W * 0.98, H * 0.95, place[2])
        lines, gaps, h = with_mark(lines, gaps, h, style, "w")
        cx, top = place[0] * W, place[1] * H - h / 2
    else:
        h, gaps = layout(lines, room_w, room_h)
        lines, gaps, h = with_mark(lines, gaps, h, style, "w")
        top = (H - h) / 2
    clean = bg.copy()
    draw_block(bg, lines, cx, top, gaps)
    return bg, clean, (cx / W, (top + h / 2) / H, place[2] if place else 1.0)


def wide_panel(src: Image.Image, spec: str, name: str | None, style: dict, place=None):
    """16:9 for griffy-fire: the text on a dark warm panel on the left, the painting on the right, its upper
    part (faces) in view, fading into the panel; a soft ember glow behind the text."""
    W, H = 1280, 720
    PW, X0 = 740, 540
    panel = style.get("panel", WARM["panel"])
    bg = Image.new("RGB", (W, H), panel)
    k = max(PW / src.width, H / src.height)
    r = src.resize((int(src.width * k + 0.5), int(src.height * k + 0.5)), Image.LANCZOS)
    cx, cy = (r.width - PW) // 2, int((r.height - H) * 0.12)
    bg.paste(r.crop((cx, cy, cx + PW, cy + H)), (X0, 0))
    fade = Image.new("L", (W, H), 0)
    fd = ImageDraw.Draw(fade)
    for x in range(W):
        t = ((x - 560) / 260) ** 0.8 if x > 560 else 0
        fd.line([(x, 0), (x, H)], fill=int(255 * (1 - min(1, t))))
    bg.paste(Image.new("RGB", (W, H), panel), (0, 0), fade)
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((40, 120, 640, 600), fill=70)
    bg.paste(Image.new("RGB", (W, H), style.get("pglow", WARM["pglow"])), (0, 0), glow.filter(ImageFilter.GaussianBlur(120)))
    lines = build_lines(spec, name, style, "w")
    return place_wide(bg, lines, style, place, 650, H * 0.86, 345)


def text_layer(spec: str, name: str | None, style: dict, which: str):
    """The text block alone at the standard size on a transparent picture, centred, for Studio's live editor
    (owner, 2026-12-18): it drags and sizes this while the exact preview is made."""
    import numpy as np
    lines = build_lines(spec, name, style, which)
    h, gaps = layout(lines, 10 ** 6, 10 ** 6)
    lines, gaps, h = with_mark(lines, gaps, h, style, which)
    pad = int(0.45 * max(ln.size for ln in lines))
    w = int(max(ln.width for ln in lines)) + 2 * pad
    canvas = Image.new("RGBA", (w, int(h) + 2 * pad), (0, 0, 0, 0))
    draw_block(canvas, lines, w / 2, pad, gaps)
    # paste() mixes colours with the transparent black: undo that, so the edges are not darkened
    a = np.asarray(canvas).astype(np.float32)
    alpha = a[..., 3:4] / 255.0
    a[..., :3] = np.where(alpha > 0, a[..., :3] / np.maximum(alpha, 1e-6), 0)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA"), (w - 2 * pad, h)


def write_preview(src: Image.Image, a, style: dict, dest: Path, places) -> None:
    """--preview: the two thumbnails as they would be made, their pictures without the text, the text alone and
    layout.json, all in dest; the kit folder is not touched."""
    dest.mkdir(parents=True, exist_ok=True)
    info = {}
    for which, fn in (("v", vertical_img), ("w", wide_img)):
        img, bg, place = fn(src, a.lines, a.name, style, places[which])
        default = fn(src, a.lines, a.name, style, None)[2]
        img.save(dest / f"{which}.jpg", quality=85)
        bg.save(dest / f"{which}-bg.jpg", quality=85)
        layer, block = text_layer(a.lines, a.name, style, which)
        layer.save(dest / f"{which}-text.png")
        info[which] = {"size": list(img.size), "place": [round(v, 4) for v in place], "default": [round(v, 4) for v in default],
                       "text": list(layer.size), "block": [round(block[0], 1), round(block[1], 1)],
                       "safeBottom": SAFE_BOTTOM if which == "v" else None}
    (dest / "layout.json").write_text(json.dumps(info), encoding="utf-8")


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


def mythology_of(out: Path, asked: str | None) -> str | None:
    """--mythology, else video.json "mythology", else the storyboard's score name (music-<mythology>-...)."""
    if asked:
        return asked.lower()
    try:
        vj = json.loads((out / "video.json").read_text(encoding="utf-8"))
    except Exception:
        return None
    if vj.get("mythology"):
        return str(vj["mythology"]).lower()
    import re
    for name in (f"{vj.get('slug')}.voiced.storyboard.json", f"{vj.get('slug')}.storyboard.json"):
        try:
            music = json.loads((ROOT / "storyboards" / name).read_text(encoding="utf-8")).get("audio", {}).get("music") or ""
        except Exception:
            continue
        m = re.search(r"music-([a-z]+)-", music)
        if m:
            return m.group(1)
    return None


def pick_style(out: Path, asked: str | None, mythology: str | None = None) -> str:
    """--style, else the niche config's thumbnail.byMythology for the video's mythology (its "*" for any other),
    else its thumbnail.style (niche from the kit folder's video.json), else DEFAULT_STYLE (yatra)."""
    if asked:
        return asked
    try:
        niche = json.loads((out / "video.json").read_text(encoding="utf-8")).get("niche")
        th = json.loads((ROOT / "niches" / niche / "config.json").read_text(encoding="utf-8")).get("thumbnail", {})
    except Exception:
        return DEFAULT_STYLE
    by = th.get("byMythology") or {}
    if by and (mythology in by or "*" in by):
        return by.get(mythology, by.get("*"))
    return th.get("style", DEFAULT_STYLE)


def pick_palette(out: Path, asked: str | None) -> str:
    """--palette, else the niche config's thumbnail.palette, else DEFAULT_PALETTE (silver-bronze)."""
    if asked:
        return asked
    try:
        niche = json.loads((out / "video.json").read_text(encoding="utf-8")).get("niche")
        return json.loads((ROOT / "niches" / niche / "config.json").read_text(encoding="utf-8")).get("thumbnail", {}).get("palette", DEFAULT_PALETTE)
    except Exception:
        return DEFAULT_PALETTE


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
    ap.add_argument("--palette", choices=sorted(PALETTES), default=None,
                    help="LoreScroll fonts' colours (default: config thumbnail.palette, else silver-bronze)")
    ap.add_argument("--mythology", default=None,
                    help="the video's mythology, for config thumbnail.byMythology (default: from its storyboard's score)")
    ap.add_argument("--mark", default=None, help="series mark text (default: config thumbnail.mark.text)")
    ap.add_argument("--mark-edge", choices=["none", "green"], default=None)
    ap.add_argument("--no-mark", action="store_true")
    ap.add_argument("--v-place", default=None, help='vertical text "x,y,size" (centre as shares of the picture; size 0.4-2.0)')
    ap.add_argument("--w-place", default=None, help='16:9 text "x,y,size"')
    ap.add_argument("--preview", default=None, help="folder for Studio's live editor: previews only, the kit folder is not touched")
    a = ap.parse_args()
    check_spec(a.lines)
    places = {"v": parse_place(a.v_place, "--v-place"), "w": parse_place(a.w_place, "--w-place")}
    src = Image.open(a.painting).convert("RGB")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    myth = mythology_of(out, a.mythology)
    style_name = pick_style(out, a.style, myth)
    if style_name not in STYLES:
        raise SystemExit(f"thumbnail style {style_name!r} (niche config) is not one of: {', '.join(sorted(STYLES))}")
    style = {**STYLES[style_name], "mark": pick_mark(out, a.mark, a.mark_edge, a.no_mark)}
    palette = None
    if style.get("lore"):
        palette = pick_palette(out, a.palette)
        style.update(PALETTES[palette])
    if a.preview:
        write_preview(src, a, style, Path(a.preview), places)
        print(f"style: {style_name}" + (f", palette {palette}" if palette else ""))
        return
    # measure both sizes before moving any old thumbnail, so refused text leaves the folder untouched
    if places["v"]:
        layout(build_lines(a.lines, a.name, style, "v"), 1080 * 0.98, 1920 * 0.9, places["v"][2])
    else:
        layout(build_lines(a.lines, a.name, style, "v"), 1080 * 0.94, 1920 * 0.34)
    wide_room = 650 if style["layout"] == "panel" else 1280 - int(src.width * 720 / src.height) - 80
    if places["w"]:
        layout(build_lines(a.lines, a.name, style, "w"), 1280 * 0.98, 720 * 0.95, places["w"][2])
    else:
        layout(build_lines(a.lines, a.name, style, "w"), wide_room, 720 * (0.86 if style["layout"] == "panel" else 0.8))
    print(f"style: {style_name}" + (f", palette {palette}" if palette else "") + (f" (mythology: {myth})" if myth else ""))
    vertical(src, a.lines, a.name, out, style, places["v"])
    wide(src, a.lines, a.name, out, style, places["w"])
    for p in sorted(out.glob("thumbnail-*.jpg")):
        print(f"{p}: {Image.open(p).size[0]}x{Image.open(p).size[1]}, {p.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
