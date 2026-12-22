"""Colour palettes for the LoreScroll fonts (owner, 2026-12-17), tried on real thumbnails.
    .venv/Scripts/python.exe fonts/palettes.py [--chosen]  ->  fonts/proofs/palettes/<font>-<palette>/ and palettes-<font>.jpg

A palette: big (the big word's gradient, top to bottom), normal (the other lines), glow (colour, blur, strength),
outline (the dark edge), shade (the vertical's darkening), panel and pglow (the 16:9 panel and the glow on it).
make_thumbnail.py fixes outline, shade, panel and pglow to warm browns; for these proofs they are swapped in
through a stand-in for its Image module. Wired in for real, they become style settings."""
import sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "publish"))
sys.path.insert(0, str(ROOT / "fonts"))
import make_thumbnail as mt
from proof import tails, style_for

F = ROOT / "fonts" / "out"
WARM = dict(outline=(20, 10, 4), shade=(12, 6, 4), panel=(22, 12, 8), pglow=(120, 50, 15))
def P(big, normal, glow, **k):
    return dict(big=big, normal=normal, glow=glow, **{**WARM, **k})
def flat(c):
    return (c, c)

PALETTES = {
    "rune": {
        "frost": P(((255, 255, 255), (205, 232, 255), (120, 175, 235)), flat((236, 242, 250)), ((80, 150, 255), 0.1, 1.3),
                   outline=(6, 12, 24), shade=(4, 8, 16), panel=(10, 14, 24), pglow=(30, 70, 140)),
        "aurora": P(((240, 255, 250), (140, 240, 200), (40, 170, 150)), flat((225, 245, 240)), ((40, 220, 160), 0.1, 1.3),
                    outline=(4, 16, 16), shade=(3, 10, 12), panel=(8, 16, 18), pglow=(20, 100, 90)),
        "iron-blood": P(((250, 250, 252), (190, 196, 206), (110, 118, 132)), flat((236, 238, 242)), ((200, 25, 20), 0.1, 1.4),
                        outline=(14, 4, 4), shade=(10, 4, 4), panel=(18, 8, 8), pglow=(110, 20, 15)),
    },
    "runedoom": {
        "ember": P(mt.EMBER, flat((236, 242, 250)), ((255, 110, 20), 0.1, 1.4)),
        "molten": P(((255, 255, 220), (255, 175, 40), (210, 40, 10), (120, 10, 10)), flat((255, 232, 205)),
                    ((255, 60, 10), 0.11, 1.5), outline=(18, 4, 2), shade=(12, 3, 2), panel=(22, 6, 4), pglow=(140, 30, 10)),
        "ash-fire": P(((245, 242, 238), (182, 174, 166), (96, 90, 86)), ((255, 196, 120), (255, 150, 60)),
                      ((255, 100, 20), 0.1, 1.4), outline=(12, 6, 4)),
    },
    "epic": {
        "saffron": P(((255, 246, 205), (255, 200, 70), (225, 115, 20)), ((255, 236, 190), (255, 225, 150)), ((255, 160, 30), 0.1, 1.3)),
        "royal": P(((255, 248, 215), (250, 205, 90), (210, 150, 40)), flat((255, 236, 205)), ((200, 20, 70), 0.1, 1.4),
                   outline=(30, 2, 10), shade=(16, 3, 8), panel=(26, 6, 12), pglow=(120, 15, 45)),
        "peacock": P(((255, 250, 225), (120, 225, 215), (15, 120, 150)), ((255, 226, 140), (245, 200, 90)), ((20, 170, 190), 0.1, 1.3),
                     outline=(2, 14, 22), shade=(2, 10, 16), panel=(6, 16, 24), pglow=(10, 80, 100)),
    },
    "carved": {
        "lapis-gold": P(((255, 250, 215), (245, 205, 95), (200, 140, 40)), ((215, 228, 255), (175, 198, 250)), ((40, 90, 230), 0.1, 1.3),
                        outline=(4, 8, 26), shade=(3, 6, 18), panel=(8, 12, 28), pglow=(25, 50, 140)),
        "silver-gold-blue": P(((255, 255, 255), (222, 228, 238), (150, 160, 178)), ((255, 228, 150), (235, 190, 85)),
                              ((40, 90, 230), 0.1, 1.3), outline=(4, 8, 26), shade=(3, 6, 18), panel=(8, 12, 28), pglow=(25, 50, 140)),
        "gold-silver-blue": P(((255, 250, 215), (245, 205, 95), (200, 140, 40)), ((245, 247, 250), (200, 206, 216)),
                              ((40, 90, 230), 0.1, 1.3), outline=(4, 8, 26), shade=(3, 6, 18), panel=(8, 12, 28), pglow=(25, 50, 140)),
        "marble-bronze": P(((255, 255, 255), (230, 228, 222), (175, 170, 160)), ((238, 196, 136), (205, 145, 80)), ((210, 130, 50), 0.09, 1.1),
                           outline=(16, 10, 6)),
    },
    "doom": {
        "ember": P(mt.EMBER, mt.CREAM, ((255, 110, 20), 0.1, 1.4)),
        "blood": P(((255, 238, 228), (232, 62, 50), (120, 0, 10)), flat((245, 232, 225)), ((200, 0, 20), 0.1, 1.4),
                   outline=(16, 2, 2), shade=(10, 2, 2), panel=(20, 5, 5), pglow=(110, 5, 10)),
    },
}
# The owner's choice (2026-12-17): two palettes on every font.
CHOSEN = {
    "gold-silver": PALETTES["carved"]["gold-silver-blue"],
    "silver-bronze": PALETTES["carved"]["marble-bronze"],
}
CASES = {
    "rune": [("art/videos/fimbulwinter/scene-1-hook-winter.png", "THE WORLD|ENDS IN|*SNOW*")],
    "runedoom": [("art/videos/ragnarok/scene-4-surt.png", "THE GODS|*FALL*")],
    "epic": [("art/videos/fall-of-dwarka/scene-9-flood.png", "THE SEA|TOOK THE|*CITY*")],
    "carved": [("art/videos/sekhmet-destruction/scene-1-hook-eye.png", "THE EYE|OF|*RA*"),
               ("art/videos/arachne/scene-1-hook-loom-v2.png", "THE|*WEAVER*")],
    "doom": [("art/videos/ragnarok/scene-4-surt.png", "THE GODS|*FALL*")],
}


class Swap:
    """Stands in for PIL.Image inside make_thumbnail: new() with one of its fixed warm colours gets the palette's."""
    def __init__(self, pal):
        self.map = {WARM[k]: pal[k] for k in WARM}
    def new(self, mode, size, color=0):
        return Image.new(mode, size, self.map.get(color, color) if isinstance(color, tuple) else color)
    def __getattr__(self, k):
        return getattr(Image, k)


OUT = ROOT / "fonts" / "proofs" / "palettes"
SETS = {f: CHOSEN for f in PALETTES} if "--chosen" in sys.argv else PALETTES
for fname, pals in SETS.items():
    tiles, wides = [], []
    for painting, spec in CASES[fname]:
        src = Image.open(ROOT / painting).convert("RGB")
        sp = tails(spec) if fname == "epic" else spec
        for pname, pal in pals.items():
            st = style_for(fname, sp, src)
            st.update(big=pal["big"], normal=pal["normal"], glow=pal["glow"])
            out = OUT / f"{fname}-{pname}" / Path(painting).parent.name
            out.mkdir(parents=True, exist_ok=True)
            mt.Image = Swap(pal)
            try:
                mt.vertical(src, sp, None, out, st)
                mt.wide(src, sp, None, out, st)
            finally:
                mt.Image = Image
            tiles.append(Image.open(out / "thumbnail-vertical-1080x1920.jpg").resize((432, 768)))
            wides.append(Image.open(out / "thumbnail-16x9-1280x720.jpg").resize((640, 360)))
    n = len(tiles)
    sheet = Image.new("RGB", (max(442 * n - 10, 650 * min(n, 4) - 10), 768 + 10 + 360 * ((n + 3) // 4) + 10 * ((n + 3) // 4)), (0, 0, 0))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 442, 0))
    for i, w in enumerate(wides):
        sheet.paste(w, ((i % 4) * 650, 778 + (i // 4) * 370))
    sheet.save(ROOT / "fonts" / "proofs" / (f"chosen-{fname}.jpg" if SETS is not PALETTES else f"palettes-{fname}.jpg"), quality=88)
    print(fname, list(pals))
