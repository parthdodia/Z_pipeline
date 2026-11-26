"""Download the Kokoro voice model into models/. Run once.

    python scripts/voice/setup_models.py            # full quality (~310 MB)
    python scripts/voice/setup_models.py --small    # int8 version (~88 MB), slightly lower quality

Whisper models download themselves the first time make_voice.py runs (from Hugging Face).
"""
import argparse
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / "models"
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"


def fetch(name: str) -> None:
    dest = MODELS / name
    if dest.exists() and dest.stat().st_size > 1_000_000:
        print(f"already have {name}")
        return
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"downloading {name} ...")

    def progress(blocks, block_size, total):
        if total > 0:
            pct = min(100, blocks * block_size * 100 // total)
            sys.stdout.write(f"\r  {pct}%")
            sys.stdout.flush()

    urllib.request.urlretrieve(BASE + name, tmp, progress)
    tmp.rename(dest)
    print(f"\r  saved models/{name}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--small", action="store_true", help="use the int8 model (smaller, slightly lower quality)")
    args = ap.parse_args()
    MODELS.mkdir(exist_ok=True)
    fetch("kokoro-v1.0.int8.onnx" if args.small else "kokoro-v1.0.onnx")
    fetch("voices-v1.0.bin")
    print("done")


if __name__ == "__main__":
    main()
