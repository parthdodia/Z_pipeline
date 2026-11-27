"""Mock YouTube banner (2560x1440) from the channel's published paintings, plus how each device crops it."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ROOT = Path(r"c:\projects\Z_pipeline")
sys.path.insert(0, str(ROOT / "scripts" / "publish"))
import make_thumbnail as mt  # noqa: E402
out = Path(sys.argv[1])
W, H = 2560, 1440
panels = ["kumbhakarna-loyalty/scene-1-hook-throne-v2.png", "pandora/scene-5-jar.png", "sleipnir/scene-1-hook-sleipnir.png",
          "arachne/scene-6-tear-v2.png", "sleipnir/scene-6-giant-thor.png", "pandora/scene-7-will-of-zeus.png"]
pw = W // len(panels)
img = Image.new("RGB", (W, H), (14, 10, 24))
for i, p in enumerate(panels):
    src = Image.open(ROOT / "art/videos" / p).convert("RGB")
    k = pw / src.width
    s = src.resize((pw, int(src.height * k)), Image.LANCZOS)
    y = max(0, int(s.height * 0.30 - H * 0.5 + 0))  # keep the upper-middle (faces) in the 1440 frame
    y = min(y, s.height - H) if s.height > H else 0
    tile = s.crop((0, y, pw, y + H)) if s.height >= H else mt.cover(src, pw, H)
    img.paste(tile, (i * pw, 0))
# soften the seams, then darken toward the centre band where the title sits
seams = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(seams)
for i in range(1, len(panels)):
    sd.rectangle([i * pw - 14, 0, i * pw + 14, H], fill=255)
img = Image.composite(img.filter(ImageFilter.GaussianBlur(14)), img, seams.filter(ImageFilter.GaussianBlur(10)))
img = Image.blend(img, Image.new("RGB", (W, H), (14, 10, 24)), 0.25)
band = Image.new("L", (W, H), 0)
ImageDraw.Draw(band).rectangle([0, 560, W, 880], fill=200)
img.paste(Image.new("RGB", (W, H), (10, 7, 18)), (0, 0), band.filter(ImageFilter.GaussianBlur(70)))
title = mt.Line("THE LORE SCROLL", 150, mt.FIRE, 0.06, 0.07)
tag = mt.Line("EVERY MYTH HIDES A REASON", 62, mt.GOLD, 0.16, 0.09)
h, gaps = mt.layout([title, tag], 1400, 380)
gaps[1] = 30
mt.draw_block(img, [title, tag], W / 2, 720 - (title.height + tag.height + 30) / 2, gaps)
img.save(out / "banner-mock-2560x1440.jpg", quality=90)
# device views: TV = whole; desktop = full width x 423 centre; mobile/safe = 1546 x 423 centre
def crop(w, h):
    x, y = (W - w) // 2, (H - h) // 2
    return img.crop((x, y, x + w, y + h))
sheet = Image.new("RGB", (1300, 1080), (20, 20, 20)); d = ImageDraw.Draw(sheet); f = ImageFont.truetype("arial.ttf", 20)
d.text((10, 8), "TV (whole image)", font=f, fill=(230, 230, 230)); sheet.paste(img.resize((1280, 720)), (10, 34))
d.text((10, 768), "Desktop (full width, centre 423 px)", font=f, fill=(230, 230, 230)); sheet.paste(crop(2560, 423).resize((1280, 211)), (10, 794))
d.text((10, 1012), "Phone shows the centre 1546 x 423:", font=f, fill=(230, 230, 230))
sheet.save(out / "banner-devices.png")
crop(1546, 423).save(out / "banner-mobile-view.png")
