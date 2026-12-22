"""A plain specimen of every LoreScroll font: fonts/proofs/specimen.png."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent
fonts = sorted((HERE / "out").glob("LoreScroll-*.ttf"))
rows = ["ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "0123456789 .,!?'-:", "THE SEA TOOK THE CITY", "WAVY LATTA AT FALL"]
H = 130
img = Image.new("RGB", (1900, len(fonts) * (len(rows) * H + 70) + 20), (22, 18, 16))
d = ImageDraw.Draw(img)
y = 10
for f in fonts:
    d.text((20, y), f.stem, fill=(200, 160, 90), font=ImageFont.truetype("arial.ttf", 30))
    y += 50
    ft = ImageFont.truetype(str(f), 140)
    for r in rows:
        if "Epic" in f.stem and r[0] in "TW":
            r = "\ue000" + r + "\ue001"
        d.text((20, y), r, fill=(245, 238, 225), font=ft)
        y += H
    y += 20
img.save(HERE / "proofs" / "specimen.png")
print(img.size)
