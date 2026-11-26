"""Text-to-speech engines. Every engine returns (mono float32 samples, sample_rate).

To add a paid service later, write another class with the same synthesize() signature
and register it in ENGINES. Nothing else in the pipeline needs to change.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / "models"


class KokoroEngine:
    name = "kokoro"

    def __init__(self) -> None:
        from kokoro_onnx import Kokoro

        model = MODELS / "kokoro-v1.0.onnx"
        if not model.exists():
            model = MODELS / "kokoro-v1.0.int8.onnx"
        voices = MODELS / "voices-v1.0.bin"
        if not model.exists() or not voices.exists():
            raise SystemExit("Kokoro model missing. Run: python scripts/voice/setup_models.py")
        self._k = Kokoro(str(model), str(voices))

    def voices(self) -> list[str]:
        return sorted(self._k.get_voices())

    def synthesize(self, text: str, voice: str, speed: float, lang: str, phonemes: bool = False) -> tuple[np.ndarray, int]:
        """text is plain text, or a phoneme string when phonemes=True (see lexicon.apply_phonemes)."""
        if voice not in self._k.get_voices():
            raise SystemExit(f'Unknown Kokoro voice "{voice}". Run make_voice.py --list-voices to see options.')
        samples, sr = self._k.create(text, voice=voice, speed=speed, lang=lang, is_phonemes=phonemes)
        return np.asarray(samples, dtype=np.float32), sr

    def phonemize(self, text: str, lang: str) -> str:
        """The same text-to-phoneme step Kokoro uses for plain text."""
        if not hasattr(self, "_tok"):
            from kokoro_onnx.tokenizer import Tokenizer

            self._tok = Tokenizer()
        return self._tok.phonemize(text, lang)


ENGINES = {"kokoro": KokoroEngine}


def get_engine(name: str):
    if name not in ENGINES:
        raise SystemExit(f'Unknown TTS engine "{name}". Available: {", ".join(ENGINES)}')
    return ENGINES[name]()
