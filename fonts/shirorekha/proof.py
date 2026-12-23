"""Proofs for the Shirorekha styles -> fonts/shirorekha/proofs/

    .venv/Scripts/python.exe fonts/shirorekha/proof.py

sheet-<style>.png   a-z, 0-9, symbols and three set words, flat gold #E8B64C on #0B0805
compare.png         every style setting the same words, one under another
legibility-320.png  "mahabharata" 320 px wide over a busy painting crop, every style, plain and outlined
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = HERE / "proofs"
GOLD, INK, OUTLINE, LABEL = (0xE8, 0xB6, 0x4C), (0x0B, 0x08, 0x05), (0x1A, 0x10, 0x08), (150, 120, 70)
PAINTING = ROOT / "art" / "videos" / "ashvatthama-gem" / "scene-2-raid.png"
ORDER = ["Display", "Reed", "Mandir", "Flourish"]
FONTS = [HERE / "out" / f"Shirorekha{n}-Regular.ttf" for n in ORDER]
label_font = ImageFont.truetype("arial.ttf", 30)


def sheet(font, name):
    rows = [("abcdefghi", 150), ("jklmnopqr", 150), ("stuvwxyz", 150), ("0123456789", 150),
            ("& @ $ ! # % ? . , : ; ' - \u2014", 130), ("mahabharata", 230), ("gandhari", 230),
            ("the lore scroll", 190), ("The Lore Scroll - caps use the same forms", 70)]
    W, pad = 2400, 60
    heights = [int(s * 1.5) for _, s in rows]
    img = Image.new("RGB", (W, sum(heights) + 2 * pad + 60), INK)
    d = ImageDraw.Draw(img)
    d.text((pad, 20), f"Shirorekha {name}  v0.1", fill=LABEL, font=label_font)
    y = pad + 30
    for (text, size), h in zip(rows, heights):
        d.text((pad, y + int(size * 0.3)), text, fill=GOLD, font=ImageFont.truetype(str(font), size))
        y += h
    img.save(OUT / f"sheet-{name.lower()}.png")


def compare():
    H, pad = 330, 50
    img = Image.new("RGB", (2400, len(FONTS) * H + 2 * pad), INK)
    d = ImageDraw.Draw(img)
    y = pad
    for f, name in zip(FONTS, ORDER):
        d.text((pad, y), name, fill=LABEL, font=label_font)
        d.text((pad, y + 70), "mahabharata  gandhari  the lore scroll", fill=GOLD,
               font=ImageFont.truetype(str(f), 105))
        y += H
    img.save(OUT / "compare.png")


def fit(font, text, width):
    for size in range(200, 9, -1):
        f = ImageFont.truetype(str(font), size)
        l, t, r, b = f.getbbox(text)
        if r - l <= width:
            return f, (l, t, r, b)


def legibility():
    src = Image.open(PAINTING).convert("RGB")
    w, h = src.size
    crop = src.crop((0, int(h * 0.35), w, int(h * 0.35) + int(w * 0.5))).resize((320, 160), Image.LANCZOS)
    out = Image.new("RGB", (2 * 320 + 10, len(FONTS) * 170), INK)
    for row, font in enumerate(FONTS):
        for col, outline in enumerate((0, 2)):
            p = crop.copy()
            d = ImageDraw.Draw(p)
            f, (l, t, r, b) = fit(font, "mahabharata", 296)
            d.text(((320 - (r - l)) // 2 - l, (160 - (b - t)) // 2 - t), "mahabharata", font=f, fill=GOLD,
                   stroke_width=outline, stroke_fill=OUTLINE)
            out.paste(p, (col * 330, row * 170))
    out.save(OUT / "legibility-320.png")
    out.resize((out.width * 2, out.height * 2), Image.NEAREST).save(OUT / "legibility-320-x2.png")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for f, n in zip(FONTS, ORDER):
        sheet(f, n)
    compare()
    legibility()
    print("proofs written:", ", ".join(p.name for p in sorted(OUT.glob("*.png"))))
