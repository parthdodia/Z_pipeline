"""Small WebP copies of pictures for Studio's grids (ui/server/smallPictures.mjs).

small_pictures.py <width> <picture> <target.webp> [<width> <picture> <target.webp> ...]
Only reads the pictures. A picture that can't be read is skipped (Studio then shows the full one).
"""
import os
import sys

from PIL import Image

args = sys.argv[1:]
for width, src, target in zip(args[0::3], args[1::3], args[2::3]):
    part = f"{target}.part"
    try:
        with Image.open(src) as im:
            im.draft("RGB", (int(width), int(width)))  # JPEG only: decodes at a smaller size
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGBA" if "transparency" in im.info or "A" in im.mode else "RGB")
            if im.width > int(width):
                im = im.resize((int(width), max(1, round(im.height * int(width) / im.width))), Image.LANCZOS, reducing_gap=2.0)
            im.save(part, "WEBP", quality=84, method=2)
        os.replace(part, target)
    except Exception as e:  # noqa: BLE001
        print(f"{src}: {e}", file=sys.stderr)
        if os.path.exists(part):
            os.remove(part)
