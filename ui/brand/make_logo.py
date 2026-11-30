"""LoreScroll Studios logo: PNG and ICO renders of the two SVGs in ui/public/brand/.

logo.svg is the full mark (gold frame, metallic letters, depth; used at 64 px and up); logo-small.svg
is the simplified one for 16-48 px (browser tab). The SVGs are the source: edit them, then run
  .venv/Scripts/python.exe ui/brand/make_logo.py
It renders with the project's own headless Chrome (Remotion's, in renderer/node_modules/.remotion),
then scales with Pillow. Writes ui/public/brand/logo-<size>.png, logo.ico and ui/public/favicon.ico.
"""
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
BRAND = ROOT / "ui" / "public" / "brand"
CHROME = ROOT / "renderer/node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe"


def shot(svg: Path, px: int, tmp: Path) -> Image.Image:
    page = tmp / f"{svg.stem}-{px}.html"
    page.write_text(f'<html><body style="margin:0;background:transparent">'
                    f'<img src="{svg.as_uri()}" style="display:block;width:{px}px;height:{px}px"></body></html>',
                    encoding="utf-8")
    out = tmp / f"{svg.stem}-{px}.png"
    subprocess.run([str(CHROME), "--headless", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--default-background-color=00000000", f"--window-size={px},{px}",
                    f"--screenshot={out}", page.as_uri()], check=True, capture_output=True, timeout=60)
    return Image.open(out).convert("RGBA").crop((0, 0, px, px))


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        full = shot(BRAND / "logo.svg", 2048, tmp)
        small = shot(BRAND / "logo-small.svg", 512, tmp)
    for s in (1024, 512, 192, 64):
        full.resize((s, s), Image.LANCZOS).save(BRAND / f"logo-{s}.png")
    for s in (48, 32, 16):
        small.resize((s, s), Image.LANCZOS).save(BRAND / f"logo-{s}.png")
    frames = {s: (small if s <= 48 else full).resize((s, s), Image.LANCZOS) for s in (16, 24, 32, 48, 64, 128, 256)}
    for dest in (BRAND / "logo.ico", ROOT / "ui" / "public" / "favicon.ico"):
        frames[256].save(dest, sizes=[(s, s) for s in frames], append_images=[frames[s] for s in frames if s != 256])
    print("wrote", ", ".join(sorted(p.name for p in BRAND.iterdir())), "+ ui/public/favicon.ico")
