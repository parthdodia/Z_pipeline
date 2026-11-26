"""Speak one line in several voices so you can compare them.

    python scripts/voice/sample_voices.py "Your line here" af_heart am_michael bf_emma

Files are written to out/voice-samples/<voice>.wav
"""
import sys
from pathlib import Path

import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tts import get_engine  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    text, voices = sys.argv[1], sys.argv[2:]
    out = ROOT / "out" / "voice-samples"
    out.mkdir(parents=True, exist_ok=True)
    engine = get_engine("kokoro")
    for v in voices:
        lang = "en-gb" if v.startswith("b") else "en-us"
        audio, sr = engine.synthesize(text, v, 1.0, lang)
        sf.write(out / f"{v}.wav", audio, sr)
        print(f"out/voice-samples/{v}.wav")


if __name__ == "__main__":
    main()
