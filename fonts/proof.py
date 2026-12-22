"""Thumbnail proofs: each LoreScroll font (and Griffy, for comparison) on real paintings, drawn by
scripts/publish/make_thumbnail.py's own layout code with a custom style. -> fonts/proofs/<case>/<font>/"""
import sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "publish"))
import make_thumbnail as mt

OUT = ROOT / "fonts" / "proofs"
F = ROOT / "fonts" / "out"
FONTS = {
    "griffy": dict(font=mt.GRIFFY, big=mt.EMBER, normal=mt.CREAM, glow=((255, 120, 20), 0.1, 1.4)),
    "rune": dict(font=F / "LoreScroll-Rune.ttf", big=((255, 255, 255), (205, 232, 255), (120, 175, 235)),
                 normal=((236, 242, 250), (236, 242, 250)), glow=((80, 150, 255), 0.1, 1.3)),
    "epic": dict(font=F / "LoreScroll-Epic.ttf", big=((255, 246, 205), (255, 200, 70), (225, 115, 20)),
                 normal=((255, 236, 190), (255, 225, 150)), glow=((255, 160, 30), 0.1, 1.3)),
    "carved": dict(font=F / "LoreScroll-Carved.ttf", big=((255, 252, 225), (240, 205, 120), (185, 135, 55)),
                   normal=((250, 238, 210), (250, 238, 210)), glow=((255, 190, 90), 0.08, 1.0)),
    "runedoom": dict(font=F / "LoreScroll-Rune-Doom.ttf", big=mt.EMBER, normal=((236, 242, 250), (236, 242, 250)),
                     glow=((255, 110, 20), 0.1, 1.4)),
    "doom": dict(font=F / "LoreScroll-Doom.ttf", big=mt.EMBER, normal=mt.CREAM, glow=((255, 110, 20), 0.1, 1.4)),
}
CASES = {
    "fimbulwinter": ("art/videos/fimbulwinter/scene-1-hook-winter.png", "THE WORLD|ENDS IN|*SNOW*"),
    "dwarka": ("art/videos/fall-of-dwarka/scene-9-flood.png", "THE SEA|TOOK THE|*CITY*"),
    "sekhmet": ("art/videos/sekhmet-destruction/scene-1-hook-eye.png", "THE EYE|OF|*RA*"),
    "ragnarok": ("art/videos/ragnarok/scene-4-surt.png", "THE GODS|*FALL*"),
}

def tails(spec):  # epic: the bar's ends around every line
    return "|".join(("*\ue000" + p.strip("*") + "\ue001*") if p.startswith("*") else "\ue000" + p + "\ue001"
                    for p in spec.split("|"))


def style_for(name, spec, src):
    base = FONTS[name]
    v, w = [260, 106, 88], [200, 76, 66]
    if name == "griffy":
        return {**mt.STYLES["griffy-fire"], "mark": None}
    while True:  # largest standard-like size that fits (the real styles fix one size per font)
        st = dict(font=base["font"], v=tuple(v), w=tuple(w), big=base["big"], normal=base["normal"], glow=base["glow"],
                  spacing=(0.0, 0.0), stroke_px=(8, 6), layout="panel", mark=None)
        try:
            mt.layout(mt.build_lines(spec, None, st, "v"), 1080 * 0.94, 1920 * 0.34)
            mt.layout(mt.build_lines(spec, None, st, "w"), 650, 720 * 0.86)
            return st
        except (SystemExit, ValueError, Exception):
            v = [int(x * 0.94) for x in v]; w = [int(x * 0.94) for x in w]

def main():
  for case, (painting, spec) in CASES.items():
      src = Image.open(ROOT / painting).convert("RGB")
      vs, ws = [], []
      for name in FONTS:
          out = OUT / case / name
          out.mkdir(parents=True, exist_ok=True)
          sp = tails(spec) if name == "epic" else spec
          st = style_for(name, sp, src)
          mt.vertical(src, sp, None, out, st)
          mt.wide(src, sp, None, out, st)
          vs.append(Image.open(out / "thumbnail-vertical-1080x1920.jpg").resize((432, 768)))
          ws.append(Image.open(out / "thumbnail-16x9-1280x720.jpg").resize((640, 360)))
          print(case, name, st["v"])
      sheet = Image.new("RGB", (432 * len(vs) + 10 * (len(vs) - 1), 768), (0, 0, 0))
      for i, im in enumerate(vs):
          sheet.paste(im, (i * 442, 0))
      sheet.save(OUT / f"compare-{case}-vertical.jpg", quality=88)
      sheet = Image.new("RGB", (640 * 3 + 20, 360 * 2 + 10), (0, 0, 0))
      for i, im in enumerate(ws):
          sheet.paste(im, ((i % 3) * 650, (i // 3) * 370))
      sheet.save(OUT / f"compare-{case}-wide.jpg", quality=88)


if __name__ == "__main__":
    main()
