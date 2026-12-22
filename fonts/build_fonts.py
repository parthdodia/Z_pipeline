"""LoreScroll display fonts for the thumbnails, drawn from scratch in code (owner, 2026-12-17).

    .venv/Scripts/python.exe fonts/build_fonts.py            # all styles -> fonts/out/LoreScroll-<Style>.ttf
    .venv/Scripts/python.exe fonts/build_fonts.py rune epic  # only these

Every letter is a skeleton (centre lines, `skeletons()`); a style draws that skeleton with its own pen (a
convex nib swept along each line) and adds its own details: wedge serifs, flared feet, a headline bar,
cracks. Capitals only (lowercase maps to them), digits and the punctuation the thumbnails use. The fonts are
ours (no licence to track). Styles:
  rune    Norse: an angled chisel pen, curves cut into facets, mid bars slanted like carving
  epic    Indian: a headline bar joining the letters (after the Devanagari shirorekha), flared feet
  carved  Egyptian/Greek: thick verticals, thin horizontals, sharp wedge serifs, condensed
  runedoom  Rune with Doom's cracks and chips (Ragnarok, the Norse end of the world)
  doom    any mythology's end of the world: heavy square pen, cracks and chips cut out
Round 2 (owner, 2026-12-17): a carved groove down Carved's thick strokes, Epic's heavier bar and its line-end
tails (U+E000 opens a line, U+E001 closes it), Rune Doom, and spacing: tighter sides on open letters (the
thumbnails draw one letter at a time, so kerning pairs don't apply there; a kern table is included anyway).
"""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

import shapely
from shapely.geometry import LineString, MultiPoint, Polygon, box
from shapely.ops import substring
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = Path(__file__).resolve().parent
CAP = 700


# ---------- skeleton helpers ----------
def arc(cx, cy, rx, ry, a0, a1, step):
    """Points along an ellipse from angle a0 to a1 (degrees), at most `step` degrees apart."""
    n = max(1, math.ceil(abs(a1 - a0) / step))
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def bez(p0, p1, p2, step):
    n = max(2, round(90 / step))
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / n for i in range(n + 1))]


def skeletons(q):
    """char -> (strokes, dots). Coordinates: baseline 0, cap height 700; q = the largest curve step in degrees."""
    S = {}
    S["A"] = [[(0, 0), (280, 700), (560, 0)], [(92, 230), (468, 230)]], []
    S["B"] = [[(0, 0), (0, 700)],
              [(0, 700), (270, 700)] + arc(270, 540, 170, 160, 90, -90, q) + [(0, 380)],
              [(0, 380), (300, 380)] + arc(300, 190, 190, 190, 90, -90, q) + [(0, 0)]], []
    S["C"] = [arc(300, 350, 300, 350, 50, 310, q)], []
    S["D"] = [[(0, 0), (0, 700), (200, 700)] + arc(200, 350, 300, 350, 90, -90, q) + [(0, 0)]], []
    S["E"] = [[(440, 700), (0, 700), (0, 0), (460, 0)], [(0, 360), (370, 360)]], []
    S["F"] = [[(440, 700), (0, 700), (0, 0)], [(0, 360), (370, 360)]], []
    S["G"] = [arc(300, 350, 300, 350, 50, 360, q), [(350, 340), (600, 340)]], []
    S["H"] = [[(0, 0), (0, 700)], [(500, 0), (500, 700)], [(0, 360), (500, 360)]], []
    S["I"] = [[(0, 0), (0, 700)]], []
    S["J"] = [[(330, 700), (330, 200)] + arc(165, 200, 165, 200, 0, -170, q)], []
    S["K"] = [[(0, 0), (0, 700)], [(470, 700), (0, 250)], [(170, 413), (490, 0)]], []
    S["L"] = [[(0, 700), (0, 0), (430, 0)]], []
    S["M"] = [[(0, 0), (0, 700), (310, 80), (620, 700), (620, 0)]], []
    S["N"] = [[(0, 0), (0, 700), (520, 0), (520, 700)]], []
    S["O"] = [arc(330, 350, 330, 350, 0, 360, q)], []
    S["P"] = [[(0, 0), (0, 700), (270, 700)] + arc(270, 525, 180, 175, 90, -90, q) + [(0, 350)]], []
    S["Q"] = [arc(330, 350, 330, 350, 0, 360, q), [(380, 170), (650, -100)]], []
    S["R"] = [[(0, 0), (0, 700), (270, 700)] + arc(270, 525, 180, 175, 90, -90, q) + [(0, 350)],
              [(240, 350), (500, 0)]], []
    S["S"] = [arc(260, 525, 240, 175, 15, 270, q) + arc(260, 175, 260, 175, 90, -165, q)[1:]], []
    S["T"] = [[(0, 700), (540, 700)], [(270, 700), (270, 0)]], []
    S["U"] = [[(0, 700), (0, 230)] + arc(260, 230, 260, 230, 180, 360, q) + [(520, 700)]], []
    S["V"] = [[(0, 700), (280, 0), (560, 700)]], []
    S["W"] = [[(0, 700), (190, 0), (390, 620), (590, 0), (780, 700)]], []
    S["X"] = [[(0, 700), (520, 0)], [(520, 700), (0, 0)]], []
    S["Y"] = [[(0, 700), (270, 340), (540, 700)], [(270, 340), (270, 0)]], []
    S["Z"] = [[(20, 700), (500, 700), (0, 0), (520, 0)]], []
    S["0"] = [arc(260, 350, 260, 350, 0, 360, q)], []
    S["1"] = [[(40, 540), (230, 700), (230, 0)]], []
    S["2"] = [arc(250, 490, 240, 210, 165, -35, q) + [(0, 0), (510, 0)]], []
    S["3"] = [arc(250, 525, 230, 175, 160, -90, q) + arc(250, 175, 265, 175, 90, -160, q)[1:]], []
    S["4"] = [[(390, 0), (390, 700), (0, 210), (530, 210)]], []
    S["5"] = [[(460, 700), (70, 700), (45, 400)] + arc(255, 215, 255, 215, 110, -160, q)], []
    S["6"] = [arc(260, 220, 260, 220, 0, 360, q), bez((0, 230), (20, 640), (430, 700), q)], []
    S["7"] = [[(0, 700), (500, 700), (170, 0)]], []
    S["8"] = [arc(260, 530, 215, 170, 0, 360, q), arc(260, 180, 260, 180, 0, 360, q)], []
    S["9"] = [arc(260, 480, 260, 220, 0, 360, q), bez((520, 470), (500, 60), (90, 0), q)], []
    S["."] = [], [(0, 0)]
    S[","] = [[(30, 60), (0, -120)]], []
    S["!"] = [[(0, 700), (0, 240)]], [(0, 0)]
    S["?"] = [arc(220, 520, 220, 180, 165, -90, q) + [(220, 230)]], [(220, 0)]
    S["'"] = [[(0, 700), (0, 500)]], []
    S["-"] = [[(0, 300), (250, 300)]], []
    S[":"] = [], [(0, 0), (0, 420)]
    return S


NAMES = {".": "period", ",": "comma", "!": "exclam", "?": "question", "'": "quotesingle", "-": "hyphen",
         ":": "colon", "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six",
         "7": "seven", "8": "eight", "9": "nine"}


# optical spacing (units off each side, left/right): applies everywhere, even letter-by-letter drawing
ADJ = {"A": (-34, -34), "V": (-34, -34), "W": (-26, -26), "Y": (-34, -34), "T": (-38, -38), "L": (0, -60),
       "J": (-26, 0), "7": (0, -34), "X": (-16, -16), "K": (0, -22), "P": (0, -14), "F": (0, -20),
       "1": (-20, 0), "4": (-10, 0)}
KERN = {("A", "V"): -60, ("A", "W"): -40, ("A", "T"): -60, ("A", "Y"): -60, ("L", "T"): -80, ("L", "V"): -60,
        ("L", "Y"): -70, ("L", "W"): -40, ("T", "A"): -60, ("V", "A"): -60, ("W", "A"): -40, ("Y", "A"): -60,
        ("P", "A"): -40, ("F", "A"): -40, ("T", "O"): -20, ("O", "T"): -20, ("R", "T"): -20, ("R", "V"): -24}


def rect_nib(w, h, angle):
    a = math.radians(angle)
    c, s = math.cos(a), math.sin(a)
    return [(x * c - y * s, x * s + y * c) for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]


# ---------- styles ----------
STYLES = {
    "rune": dict(family="LoreScroll Rune", q=45, nib=rect_nib(172, 44, 28), xs=0.94, sb=45,
                 slant_bars=0.16, dot="diamond"),
    "epic": dict(family="LoreScroll Epic", q=6, nib=rect_nib(150, 48, 40), xs=0.97, sb=40,
                 bar=104, open_top="UVWYXJK", tails=True, feet=dict(S=72, t=16, H=80), dot="diamond"),
    "carved": dict(family="LoreScroll Carved", q=5, nib=rect_nib(138, 52, 12), xs=0.82, sb=38,
                   serif=dict(S=92, t=28, H=90), dot="square",
                   groove=dict(w=18, trim=95, min_frac=0.8)),
    "runedoom": dict(family="LoreScroll Rune Doom", q=45, nib=rect_nib(172, 44, 28), xs=0.94, sb=45,
                     slant_bars=0.16, dot="diamond", cracks=2, chips=3),
    "doom": dict(family="LoreScroll Doom", q=6, nib=rect_nib(150, 132, 0), xs=1.06, sb=42,
                 cracks=2, chips=4, dot="square"),
}


def extent(nib, d):
    return max(v[0] * d[0] + v[1] * d[1] for v in nib)


def wedge(p, d, nib, S, t, H, flare=False):
    """A serif at stroke end p, its base across the stroke's outer edge (d: outward unit direction)."""
    n = (-d[1], d[0])
    e = extent(nib, d)
    sw = max(extent(nib, n), 20)
    bx, by = p[0] + d[0] * e, p[1] + d[1] * e

    def at(along, across):  # along: distance back into the stroke, across: offset sideways
        return (bx - d[0] * along + n[0] * across, by - d[1] * along + n[1] * across)

    side = [(t, S), (t + H * 0.12, sw + (S - sw) * 0.45), (t + H * 0.45, sw + (S - sw) * 0.12), (t + H, sw)]
    if flare:  # a flared foot: no flat slab, the stroke widens smoothly into the base
        side = [(0, S), (H * 0.25, sw + (S - sw) * 0.4), (H * 0.6, sw + (S - sw) * 0.1), (H, sw)]
    pts = [at(0, -S), at(0, S)] + [at(a, c) for a, c in side] + [at(a, -c) for a, c in reversed(side)]
    return Polygon(pts).buffer(0)


def dot_shape(x, y, size, kind):
    r = size / 2
    if kind == "diamond":
        return Polygon([(x, y - r * 1.15), (x + r * 1.15, y), (x, y + r * 1.15), (x - r * 1.15, y)])
    return box(x - r, y - r, x + r, y + r)


def crack(rng, geom, length):
    """A jagged crack from a random point on the outline, walking inward and tapering to nothing."""
    ext = max(geom.geoms, key=lambda g: g.area).exterior if geom.geom_type == "MultiPolygon" else geom.exterior
    p = ext.interpolate(rng.random() * ext.length)
    c = geom.centroid
    ang = math.atan2(c.y - p.y, c.x - p.x) + rng.uniform(-0.7, 0.7)
    pts = [(p.x - 30 * math.cos(ang), p.y - 30 * math.sin(ang)), (p.x, p.y)]
    for _ in range(rng.randint(4, 6)):
        ang += rng.uniform(-0.7, 0.7)
        step = length * rng.uniform(0.7, 1.3)
        pts.append((pts[-1][0] + step * math.cos(ang), pts[-1][1] + step * math.sin(ang)))
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        w = 34 * (1 - i / (len(pts) - 1)) + 4
        left.append((x - dy / L * w / 2, y + dx / L * w / 2))
        right.append((x + dy / L * w / 2, y - dx / L * w / 2))
    return Polygon(left + right[::-1]).buffer(0)


def chip(rng, geom):
    ext = max(geom.geoms, key=lambda g: g.area).exterior if geom.geom_type == "MultiPolygon" else geom.exterior
    s = rng.random() * ext.length
    a, b = ext.interpolate(s - 42), ext.interpolate(s + 42)
    m = ext.interpolate(s)
    c = geom.centroid
    dx, dy = c.x - m.x, c.y - m.y
    L = math.hypot(dx, dy) or 1
    k = rng.uniform(40, 62)
    tip = (m.x + dx / L * k, m.y + dy / L * k)
    o = (m.x - dx / L * 20, m.y - dy / L * 20)
    return Polygon([(a.x - dx / L * 20, a.y - dy / L * 20), tip, (b.x - dx / L * 20, b.y - dy / L * 20), o]).buffer(0)


def build_glyph(ch, strokes, dots, st):
    nib = st["nib"]
    inset = extent(nib, (0, 1))
    k = (CAP - 2 * inset) / CAP

    def mp(pt):
        return (pt[0] * st["xs"], inset + pt[1] * k)

    strokes = [list(s) for s in strokes]
    if st.get("slant_bars"):  # rune: mid-height bars rise to the right, as if carved across the grain
        for s in strokes:
            for i in (0, -1):
                j = 1 if i == 0 else -2
                (x0, y0), (x1, y1) = s[i], s[j]
                if abs(y1 - y0) < 1 and 40 < y0 < 660 and abs(x1 - x0) > 1:
                    if s[i][0] > s[j][0]:
                        s[i] = (s[i][0], s[i][1] + st["slant_bars"] * abs(x1 - x0))
    if st.get("open_top"):  # epic: open tops stop short of the headline bar, so U and V stay open
        if ch in st["open_top"]:
            strokes = [[(x, 585 if y >= 699 else y) for x, y in s] for s in strokes]

    parts = []
    for s in strokes:
        pts = [mp(p) for p in s]
        for a, b in zip(pts, pts[1:]):
            parts.append(MultiPoint([(a[0] + vx, a[1] + vy) for vx, vy in nib] +
                                    [(b[0] + vx, b[1] + vy) for vx, vy in nib]).convex_hull)
        for end, prev in ((pts[0], pts[1]), (pts[-1], pts[-2])):
            if math.dist(pts[0], pts[-1]) < 1:  # a closed loop has no ends
                break
            dx, dy = end[0] - prev[0], end[1] - prev[1]
            L = math.hypot(dx, dy) or 1
            d = (dx / L, dy / L)
            steep = abs(dy) > 0.5 * abs(dx)
            at_base, at_cap = end[1] < inset + 2, end[1] > CAP - inset - 2
            if st.get("serif"):
                if steep and (at_base or at_cap):
                    d = (0.0, -1.0) if at_base else (0.0, 1.0)
                    parts.append(wedge(end, d, nib, **st["serif"]))
                elif not steep:
                    parts.append(wedge(end, d, nib, S=st["serif"]["S"] * 0.75, t=st["serif"]["t"], H=st["serif"]["H"] * 0.8))
            if st.get("feet") and steep and at_base:
                parts.append(wedge(end, (0.0, -1.0), nib, flare=True, **st["feet"]))
    dsize = 2 * inset if st["dot"] == "square" else 2 * inset * 1.1
    dsize = max(dsize, 0.75 * extent(nib, (1, 0)) * 2)
    for x, y in dots:
        px, py = mp((x, y))
        parts.append(dot_shape(px, dsize / 2 if y == 0 else py, dsize, st["dot"]))

    g = unary_union(parts).buffer(0)
    if st.get("groove"):  # carved: a V-cut down the middle of every thick stroke, stopping short of its ends
        gv = st["groove"]
        full = max(extent(nib, (-d[1], d[0])) for d in ((1, 0), (0, 1), (0.7071, 0.7071), (0.7071, -0.7071)))
        cuts = []
        for s in strokes:
            pts = [mp(p) for p in s]
            open_ends = [] if math.dist(pts[0], pts[-1]) < 1 else [pts[0], pts[-1]]
            run = []
            for a, b in zip(pts, pts[1:]):
                L = math.dist(a, b) or 1
                if extent(nib, (-(b[1] - a[1]) / L, (b[0] - a[0]) / L)) >= gv["min_frac"] * full:
                    run = run + [b] if run else [a, b]
                else:
                    if len(run) > 1:
                        cuts.append((run, open_ends))
                    run = []
            if len(run) > 1:
                cuts.append((run, open_ends))
        lines = []
        for run, open_ends in cuts:
            ls = LineString(run)
            # a free stroke end keeps a full solid tip (the serif sits there); a join keeps a shorter one
            t0 = gv["trim"] if any(math.dist(run[0], e) < 1 for e in open_ends) else gv["trim"] * 0.6
            t1 = gv["trim"] if any(math.dist(run[-1], e) < 1 for e in open_ends) else gv["trim"] * 0.6
            if ls.length > t0 + t1 + 40:
                lines.append(substring(ls, t0, ls.length - t1).buffer(gv["w"] / 2, cap_style="flat", join_style="mitre"))
        if lines:
            g = g.difference(unary_union(lines)).buffer(0)
    if st.get("cracks") and ch.isalnum():  # punctuation is too small to crack
        rng = random.Random(ord(ch) * 7919 + 13)
        for _ in range(st["cracks"]):
            g = g.difference(crack(rng, g, 52))
        for _ in range(st["chips"]):
            g = g.difference(chip(rng, g))
        g = g.buffer(0)
        if g.geom_type == "MultiPolygon":  # drop crumbs
            big = max(g.geoms, key=lambda p: p.area)
            g = unary_union([p for p in g.geoms if p.area > 2500 or p is big])
    minx, _, maxx, _ = g.bounds
    la, ra = ADJ.get(ch, (0, 0))
    g = shapely.affinity.translate(g, st["sb"] + la - minx, 0)
    adv = int(round(maxx - minx + 2 * st["sb"] + la + ra))
    if st.get("bar"):
        g = unary_union([g, box(-4, CAP - st["bar"], adv + 4, CAP)])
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


def build(name):
    st = STYLES[name]
    sk = skeletons(st["q"])
    order, cmap, glyphs, metrics = [".notdef", "space"], {32: "space"}, {}, {}
    nd = TTGlyphPen(None)
    for r in ((50, 0, 450, 700), (100, 50, 400, 650)):
        x0, y0, x1, y1 = r
        pts = [(x0, y0), (x0, y1), (x1, y1), (x1, y0)] if r[0] == 50 else [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        nd.moveTo(pts[0]); [nd.lineTo(p) for p in pts[1:]]; nd.closePath()
    glyphs[".notdef"], metrics[".notdef"] = nd.glyph(), (500, 50)
    glyphs["space"], metrics["space"] = TTGlyphPen(None).glyph(), (260, 0)
    for ch, (strokes, dots) in sk.items():
        gname = NAMES.get(ch, ch)
        g, adv = build_glyph(ch, strokes, dots, st)
        glyphs[gname] = draw(g)
        metrics[gname] = (adv, int(g.bounds[0]) if not g.is_empty else 0)
        order.append(gname)
        cmap[ord(ch)] = gname
        if ch.isalpha():
            cmap[ord(ch.lower())] = gname
        if ch == "'":
            cmap[0x2019] = gname
    if st.get("tails"):  # epic: the bar's ends, a pointed tip with a small drop, to open (E000) and close (E001) a line
        b, top = st["bar"], CAP
        tip = Polygon([(0, top - b * 0.55), (150, top), (210, top), (210, top - b), (150, top - b),
                       (120, top - b - 70), (95, top - b - 70), (110, top - b)])
        for code, gname, geom in ((0xE000, "barstart", tip),
                                  (0xE001, "barend", shapely.affinity.scale(tip, -1, 1, origin=(105, 0)))):
            gb = geom.bounds
            geom = shapely.set_precision(shapely.affinity.translate(geom, -gb[0] + (20 if code == 0xE000 else -4), 0), 1.0)
            glyphs[gname] = draw(geom)
            metrics[gname] = (int(geom.bounds[2]) + (0 if code == 0xE000 else 20), int(geom.bounds[0]))
            order.append(gname)
            cmap[code] = gname
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=880, descent=-220)
    fam = st["family"]
    fb.setupNameTable({"familyName": fam, "styleName": "Regular", "uniqueFontIdentifier": f"{fam} Regular",
                       "fullName": f"{fam} Regular", "psName": fam.replace(" ", "") + "-Regular",
                       "version": "Version 0.1", "copyright": "Made for the LoreScroll channel, 2026"})
    fb.setupOS2(sTypoAscender=880, sTypoDescender=-220, sTypoLineGap=0, usWinAscent=950, usWinDescent=300,
                sCapHeight=CAP, sxHeight=CAP, achVendID="LSCR")
    fb.setupPost()
    pairs = [f"pos {NAMES.get(a, a)} {NAMES.get(b, b)} {v};" for (a, b), v in KERN.items()]
    fb.addOpenTypeFeatures("feature kern {\n" + "\n".join(pairs) + "\n} kern;\n")
    out = HERE / "out" / f"{fam.replace(' ', '-')}.ttf"
    out.parent.mkdir(exist_ok=True)
    fb.save(str(out))
    print(f"{out.relative_to(HERE.parent)}: {len(order)} glyphs")
    return out


if __name__ == "__main__":
    for n in sys.argv[1:] or STYLES:
        build(n)
