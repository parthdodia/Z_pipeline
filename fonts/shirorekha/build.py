"""Shirorekha Display: lowercase Latin drawn as Devanagari, built from scratch in code (2026-12-23).

    .venv/Scripts/python.exe fonts/shirorekha/build.py                # every style -> fonts/shirorekha/out/
    .venv/Scripts/python.exe fonts/shirorekha/build.py reed mandir    # only these

Four styles on the same skeletons (STYLES): display (oval pen, round bar), reed (angled chisel pen, a
brush-stroke bar), mandir (heavy, wide, the bars join into one line; for small sizes), flourish (fine pen, big
double curls, a slight hand wobble, tall ascenders).

Same method as fonts/build_fonts.py: every glyph is a skeleton (centre lines) swept by a pen. Here the pen is
an oval nib (thick downstrokes, thin curves, round ends, no corners), every letter hangs from its own headline bar
(the shirorekha) at x-height, and stroke ends curl (`curl()`). Ascenders rise above the bar with a curled top,
descenders drop below the baseline in a curl. Capitals map to the same glyphs, so the bar line never breaks.
No existing font is copied or downloaded; the face is ours.
"""
from __future__ import annotations

import math
from pathlib import Path

import shapely
from shapely.geometry import LineString, MultiPoint, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = Path(__file__).resolve().parent
T = 560          # centre line of the headline bar (x-height)

# per style: pen (oval or chisel nib, size, angle), bar (thickness, gap to the advance edge, shape), curls
# (radius factor, extra turn), wobble (hand-drawn drift, units), xs (skeleton width factor), ascender height
STYLES = {
    "display": dict(family="Shirorekha Display", nib=("oval", 100, 36, -14), bar=84, gap=8, bar_shape="round",
                    sb=38, curl_k=1.0, curl_turn=0, wobble=0, xs=1.0, asc=830),
    "reed": dict(family="Shirorekha Reed", nib=("chisel", 118, 20, 32), bar=70, gap=6, bar_shape="brush",
                 sb=36, curl_k=1.0, curl_turn=0, wobble=0, xs=1.0, asc=850),
    "mandir": dict(family="Shirorekha Mandir", nib=("oval", 146, 78, -8), bar=112, gap=-6, bar_shape="round",
                   sb=30, curl_k=0.95, curl_turn=-20, wobble=0, xs=1.28, asc=830),
    "flourish": dict(family="Shirorekha Flourish", nib=("oval", 80, 24, -22), bar=60, gap=0, bar_shape="round",
                     sb=40, curl_k=1.5, curl_turn=150, wobble=8, xs=1.0, asc=890),
}
ST = STYLES["display"]
BAR, ASC, GAP, SB = ST["bar"], ST["asc"], ST["gap"], ST["sb"]


# ---------- skeleton helpers ----------
def arc(cx, cy, rx, ry, a0, a1, step=5):
    n = max(2, math.ceil(abs(a1 - a0) / step))
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def cub(p0, p1, p2, p3, n=28):
    out = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        out.append((u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
                    u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
    return out


def curl(pts, turn=1, r=84, sweep=215, shrink=0.55, at="end"):
    """Add a curled terminal: a spiral that keeps the stroke's direction and turns left (turn=1) or right (-1)."""
    if at == "start":
        return curl(pts[::-1], turn, r, sweep, shrink)[::-1]
    r, sweep = r * ST["curl_k"], sweep + ST["curl_turn"]
    (x0, y0), (x1, y1) = pts[-2][:2], pts[-1][:2]
    L = math.hypot(x1 - x0, y1 - y0) or 1
    dx, dy = (x1 - x0) / L, (y1 - y0) / L
    cx, cy = x1 - turn * dy * r, y1 + turn * dx * r
    a0 = math.degrees(math.atan2(y1 - cy, x1 - cx))
    n = max(6, round(sweep / 6))
    sp = []
    for i in range(1, n + 1):
        t = i / n
        a = math.radians(a0 + turn * sweep * t)
        rr = r * (1 - (1 - shrink) * t)
        sp.append((cx + rr * math.cos(a), cy + rr * math.sin(a), 1 - 0.58 * t))  # the pen lifts: the curl tapers
    return list(pts) + sp


def line(*pts):
    return list(pts)


def looped_stem(x, bottom=0, turn=1):
    """A stem rising above the bar with a curled top (turn 1 curls over to the left, -1 to the right)."""
    return curl([(x, bottom), (x, ASC - 90)], turn, r=86, sweep=300, shrink=0.5)


def glyphs():
    """char -> dict(strokes=[...], dots=[(x, y, r)], bar=bool)."""
    G = {}

    def g(ch, strokes, dots=(), bar=True):
        G[ch] = dict(strokes=strokes, dots=list(dots), bar=bar)

    tick = lambda x: [(x, 668), (x, 772)]  # the i/j mark: a short vertical tick above the bar

    g("a", [curl([(340, T), (340, 110)], 1),
            [(340, 330)] + arc(186, 182, 156, 152, 78, 332) + [(340, 105)]])
    g("b", [looped_stem(70),
            arc(238, 205, 178, 205, 150, -150)])
    g("c", [curl(arc(226, 262, 196, 254, 58, 318), 1)])
    g("d", [looped_stem(352, turn=-1),
            arc(186, 205, 176, 205, 30, 330)])
    g("e", [curl([(36, 282)] + arc(214, 282, 178, 240, 0, 318), 1)])
    g("f", [curl(curl([(160, 70), (160, ASC - 100)], -1, r=80, sweep=230, shrink=0.5), 1, r=60, at="start")])
    g("g", [arc(196, 335, 152, 172, 0, 360),
            curl([(348, T), (348, -130)], -1, r=88, sweep=230, shrink=0.55)])
    g("h", [looped_stem(70),
            curl([(70, 330)] + arc(222, 300, 152, 142, 168, 0) + [(374, 110)], 1)])
    g("i", [curl([(96, T), (96, 110)], 1), tick(96)])
    g("j", [curl([(236, T), (236, -110)], -1, r=86, sweep=230, shrink=0.55), tick(236)])
    g("k", [looped_stem(70),
            cub((70, 250), (210, 290), (330, 420), (372, T)),
            curl(cub((150, 290), (240, 230), (320, 160), (372, 82)), 1)],
      dots=[])
    g("l", [curl(curl([(110, 110), (110, ASC - 90)], 1, r=86, sweep=300, shrink=0.5), 1, r=80, at="start")])
    g("m", [[(64, T), (64, 0)],
            [(64, 330)] + arc(158, 296, 94, 136, 164, 0) + [(252, 0)],
            curl([(252, 330)] + arc(346, 296, 94, 136, 164, 0) + [(440, 110)], 1)])
    g("n", [[(64, T), (64, 0)],
            curl([(64, 330)] + arc(214, 300, 150, 142, 166, 0) + [(364, 110)], 1)])
    g("o", [arc(214, 262, 190, 252, 0, 360)])
    g("p", [curl([(70, T), (70, -150)], -1, r=64, sweep=230),
            arc(238, 295, 172, 222, 150, -150)])
    g("q", [arc(184, 295, 172, 222, 30, 330),
            curl([(350, T), (350, -150)], 1, r=64, sweep=230)])
    g("r", [curl([(70, T), (70, 110)], 1),
            curl(cub((70, 290), (110, 395), (250, 410), (286, 320)), -1, r=56, sweep=250)])
    g("s", [curl(arc(202, 392, 150, 116, 22, 270) + arc(202, 141, 168, 134, 90, -168)[1:], 1, r=70, sweep=230)])
    g("t", [curl([(140, 690), (140, 110)], 1)])
    g("u", [[(60, T), (60, 210)] + arc(202, 210, 142, 168, 180, 360),
            curl([(344, T), (344, 110)], 1)])
    g("v", [cub((48, T), (60, 270), (150, 70), (212, 40)),
            cub((212, 40), (300, 90), (382, 300), (384, T)),
            arc(212, 104, 46, 58, 0, 360)])
    g("w", [[(58, T), (58, 190)] + arc(154, 190, 96, 152, 180, 360) + [(250, T)],
            [(250, 190)] + arc(346, 190, 96, 152, 180, 360) + [(442, T)]])
    g("x", [curl(cub((60, T), (230, 420), (190, 170), (360, 80)), 1, r=70),
            curl(cub((372, T), (200, 420), (240, 170), (72, 80)), -1, r=70)])
    g("y", [[(60, T), (60, 210)] + arc(202, 210, 142, 168, 180, 360),
            curl([(344, T), (344, -130)], -1, r=88, sweep=230, shrink=0.55)])
    g("z", [curl(cub((384, T), (260, 390), (150, 200), (46, 34)) + [(330, 34)], 1, r=70)])

    # digits: Devanagari-flavoured, hanging from the bar like the letters
    g("0", [arc(196, 262, 150, 250, 0, 360)])
    g("1", [curl([(236, T), (236, 110)], 1),
            curl(cub((236, 470), (180, 470), (130, 440), (110, 400)), 1, r=44, sweep=200)])
    g("2", [curl(arc(214, 372, 158, 132, 182, -38) + cub((338, 290), (250, 190), (100, 110), (46, 34))
                 + [(380, 34)], 1, r=70),
            arc(92, 390, 46, 42, 0, 360)])
    g("3", [curl(arc(196, 404, 140, 108, 170, -90) + arc(196, 150, 172, 146, 90, -168)[1:], 1, r=66, sweep=230),
            arc(150, 300, 44, 36, 0, 360)])
    g("4", [[(334, T), (334, 0)], cub((334, T - 30), (220, 400), (90, 260), (46, 170)) + [(430, 170)]])
    g("5", [[(84, T), (72, 320)], curl(arc(212, 184, 166, 168, 128, -150), 1, r=66)])
    g("6", [cub((350, T), (160, 500), (46, 340), (46, 190)) + arc(212, 180, 166, 170, 180, 520)])
    g("7", [cub((400, T), (300, 310), (180, 190), (156, 0)), arc(262, 302, 54, 50, 0, 360)])
    g("8", [arc(210, 400, 128, 110, 0, 360), arc(210, 152, 160, 142, 0, 360)])
    g("9", [arc(196, 372, 148, 140, 0, 360), curl([(344, T), (344, 110)], -1, r=70, sweep=230)])

    # punctuation
    g(".", [], dots=[(50, 46, 46)], bar=False)
    g(",", [cub((60, 70), (64, 20), (50, -50), (10, -110))], dots=[(56, 52, 44)], bar=False)
    g(":", [], dots=[(50, 46, 46), (50, 380, 46)], bar=False)
    g(";", [cub((60, 70), (64, 20), (50, -50), (10, -110))], dots=[(56, 52, 44), (56, 380, 46)], bar=False)
    g("'", [cub((60, 800), (62, 740), (54, 690), (36, 640))], bar=False)
    g("-", [[(30, 262), (250, 262)]], bar=False)
    g("\u2014", [[(30, 262), (720, 262)]], bar=False)
    g("!", [[(80, 790), (80, 200)]], dots=[(80, 46, 46)])
    g("?", [curl(arc(196, 404, 140, 108, 168, -90) + [(196, 210)], 1, r=66, at="start")],
      dots=[(196, 46, 46)])
    g("&", [curl(cub((430, 20), (220, 230), (70, 400), (170, 480)) + cub((170, 480), (270, 540), (340, 420), (220, 330))
                 + cub((220, 330), (60, 220), (20, 60), (170, 30)) + cub((170, 30), (300, 10), (390, 140), (420, 230)),
                 1, r=66)])
    g("@", [arc(250, 268, 100, 120, 0, 360),
            [(350, 390), (350, 170)] + cub((350, 170), (360, 104), (442, 104), (470, 196))
            + arc(262, 280, 216, 286, -21, 320)[1:]], bar=False)
    g("$", [curl(arc(202, 392, 150, 116, 22, 270) + arc(202, 141, 168, 134, 90, -168)[1:], 1, r=70, sweep=230),
            [(206, 700), (206, -110)]])
    g("#", [cub((150, T), (154, 350), (136, 150), (120, -50)), cub((316, T), (320, 350), (302, 150), (286, -50)),
            [(24, 214), (424, 226)]])
    g("%", [arc(112, 410, 70, 82, 0, 360), arc(340, 128, 70, 82, 0, 360), cub((400, T), (300, 380), (160, 160), (50, 0))])
    return G


NAMES = {".": "period", ",": "comma", ":": "colon", ";": "semicolon", "'": "quotesingle", "-": "hyphen",
         "\u2014": "emdash", "!": "exclam", "?": "question", "&": "ampersand", "@": "at", "$": "dollar",
         "#": "numbersign", "%": "percent", "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
         "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine"}

# kerning: bodies only (the bars may overlap a little, which is invisible in one flat colour)
KERN = {("t", "h"): -10, ("h", "e"): -10, ("h", "a"): -10, ("m", "a"): -10, ("r", "a"): -40, ("t", "a"): -30,
        ("v", "a"): -20, ("y", "a"): -14, ("r", "e"): -30, ("r", "o"): -30, ("t", "e"): -24, ("t", "o"): -24,
        ("f", "a"): -24, ("f", "o"): -24}


def nib():
    kind, w, h, angle = ST["nib"]
    a = math.radians(angle)
    c, s = math.cos(a), math.sin(a)
    if kind == "chisel":  # a reed pen: a flat edge with slightly rounded corners
        base = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
        return [(x * c - y * s, x * s + y * c) for x, y in Polygon(base).buffer(4, quad_segs=3).exterior.coords[:-1]]
    pts = []
    for i in range(24):
        t = 2 * math.pi * i / 24
        x, y = w / 2 * math.cos(t), h / 2 * math.sin(t)
        pts.append((x * c - y * s, x * s + y * c))
    return pts


NIB = nib()


def place(p):
    """A skeleton point -> drawn position: the style's width factor and its hand wobble (same for every glyph)."""
    x, y = p[0] * ST["xs"], p[1]
    w = ST["wobble"]
    if w:
        x += w * math.sin(0.021 * p[1] + 0.013 * p[0] + 1.7)
        y += w * math.sin(0.017 * p[0] - 0.011 * p[1] + 0.4)
    return (x, y) + tuple(p[2:])


def sweep(pts):
    """The oval nib swept along the points; a third value on a point scales the nib there (tapered curls)."""
    parts = []
    k = lambda p: p[2] if len(p) > 2 else 1.0
    pts = [place(p) for p in pts]
    for a, b in zip(pts, pts[1:]):
        parts.append(MultiPoint([(a[0] + vx * k(a), a[1] + vy * k(a)) for vx, vy in NIB] +
                                [(b[0] + vx * k(b), b[1] + vy * k(b)) for vx, vy in NIB]).convex_hull)
    return unary_union(parts)


def build_glyph(spec):
    parts = [sweep(s) for s in spec["strokes"] if len(s) > 1]
    parts += [Point(*place((x, y))).buffer(r * (1.35 if ST["nib"][2] > 60 else 1), quad_segs=12)
              for x, y, r in spec["dots"]]
    g = unary_union(parts).buffer(0)
    minx, _, maxx, _ = g.bounds
    g = shapely.affinity.translate(g, SB - minx, 0)
    adv = int(round(maxx - minx + 2 * SB))
    if spec["bar"]:
        h = BAR / 2
        if ST["bar_shape"] == "brush":  # a reed stroke: a pointed entry, a full body, an angled exit
            x0, x1 = GAP, adv - GAP
            bar = Polygon([(x0, T - h * 0.15), (x0 + 60, T + h), (x1 - 14, T + h), (x1, T + h * 0.3),
                           (x1 - 34, T - h), (x0 + 60, T - h * 0.9)])
        else:
            bar = LineString([(GAP + h, T), (adv - GAP - h, T)]).buffer(h, quad_segs=12, cap_style="round")
        g = unary_union([g, bar])
    g = g.simplify(0.6).buffer(0)
    g = shapely.set_precision(g, 1.0)
    return g, adv


def draw(g):
    pen = TTGlyphPen(None)
    polys = list(g.geoms) if g.geom_type == "MultiPolygon" else [g] if not g.is_empty else []
    for p in polys:
        p = orient(p, sign=-1.0)  # TrueType: outer contours clockwise, holes counter-clockwise
        for ring in [p.exterior, *p.interiors]:
            pts = [(int(x), int(y)) for x, y in ring.coords[:-1]]
            if len(pts) < 3:
                continue
            pen.moveTo(pts[0])
            for pt in pts[1:]:
                pen.lineTo(pt)
            pen.closePath()
    return pen.glyph()


def use(name):
    """Make `name` the current style (the skeletons and pen read these at call time)."""
    global ST, BAR, ASC, GAP, SB, NIB
    ST = STYLES[name]
    BAR, ASC, GAP, SB = ST["bar"], ST["asc"], ST["gap"], ST["sb"]
    NIB = nib()


def build(name):
    use(name)
    FAMILY = ST["family"]
    ps = FAMILY.replace(" ", "") + "-Regular"
    order, cmap, gl, metrics = [".notdef", "space"], {32: "space", 0xA0: "space"}, {}, {}
    nd = TTGlyphPen(None)
    for r, cw in (((50, 0, 450, 700), True), ((100, 50, 400, 650), False)):
        x0, y0, x1, y1 = r
        pts = [(x0, y0), (x0, y1), (x1, y1), (x1, y0)] if cw else [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        nd.moveTo(pts[0]); [nd.lineTo(p) for p in pts[1:]]; nd.closePath()
    gl[".notdef"], metrics[".notdef"] = nd.glyph(), (500, 50)
    gl["space"], metrics["space"] = TTGlyphPen(None).glyph(), (240, 0)
    for ch, spec in glyphs().items():
        name = NAMES.get(ch, ch)
        g, adv = build_glyph(spec)
        gl[name] = draw(g)
        metrics[name] = (adv, int(g.bounds[0]) if not g.is_empty else 0)
        order.append(name)
        cmap[ord(ch)] = name
        if ch.isalpha():  # capitals use the same forms, so caps lock keeps the bar line whole
            cmap[ord(ch.upper())] = name
    cmap[0x2019] = "quotesingle"
    cmap[0x2013] = "hyphen"
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(gl)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=900, descent=-300)
    fb.setupNameTable({"familyName": FAMILY, "styleName": "Regular", "uniqueFontIdentifier": f"{FAMILY} Regular",
                       "fullName": f"{FAMILY} Regular", "psName": ps,
                       "version": "Version 0.1", "copyright": "Made for The Lore Scroll, 2026; drawn from scratch in code"})
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-300, sTypoLineGap=0, usWinAscent=950, usWinDescent=320,
                sCapHeight=T + BAR // 2, sxHeight=T + BAR // 2, achVendID="LSCR")
    fb.setupPost()
    pairs = [f"pos {NAMES.get(a, a)} {NAMES.get(b, b)} {v};" for (a, b), v in KERN.items()]
    fb.addOpenTypeFeatures("feature kern {\n" + "\n".join(pairs) + "\n} kern;\n")
    out = HERE / "out" / f"{ps}.ttf"
    out.parent.mkdir(exist_ok=True)
    fb.save(str(out))
    print(f"{out.relative_to(HERE.parent.parent)}: {len(order)} glyphs")
    return out


if __name__ == "__main__":
    import sys
    for n in sys.argv[1:] or STYLES:
        build(n)
