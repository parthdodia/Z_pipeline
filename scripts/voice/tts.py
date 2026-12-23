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


FFMPEG_CANDIDATES = [ROOT / "renderer" / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"]


def _ffmpeg() -> str:
    import shutil

    for p in FFMPEG_CANDIDATES:
        if p.exists():
            return str(p)
    found = shutil.which("ffmpeg")
    if not found:
        raise SystemExit("ffmpeg not found (looked in the renderer's Remotion folder and on PATH).")
    return found


def _norm_words(text: str) -> list[str]:
    import re

    return [w for w in (re.sub(r"[^a-z0-9]", "", t.lower()) for t in text.split()) if w]


class TakeEngine:
    """A narration recorded elsewhere in one take (ElevenLabs through its MCP, owner 2026-12-20;
    docs/prd-elevenlabs.md), cut into the storyboard's scenes by its word timings.

    audio.tts: {"engine": "elevenlabs-take", "voice": "<ElevenLabs voice id>", "take": "<path to the take's .json>",
                "speed": 1.1, ...}
    The take .json (written when the take is made) holds "audio" (file name beside it), "text" (the narration, one
    paragraph per scene, blank lines between), "words" ([{text, start, end}], whitespace tokens of "text") and how
    it was made (voice, model, generation id, credits). speed != 1 time-stretches the whole take once (ffmpeg atempo,
    pitch kept). Scenes are matched to paragraphs word for word: a script change needs a new take.
    """

    name = "elevenlabs-take"
    plain_text = True   # respellings cannot be applied to a finished recording: make_voice passes the plain text
    contiguous = True   # scenes are cut edge to edge in the take's own pauses: make_voice adds no air of its own

    def __init__(self, cfg: dict) -> None:
        import json

        take = cfg.get("take")
        if not take:
            raise SystemExit('engine "elevenlabs-take" needs audio.tts.take (the take\'s .json, relative to the project)')
        meta_path = (ROOT / take).resolve()
        if not meta_path.exists():
            raise SystemExit(f"take not found: {take}")
        self.meta = json.loads(meta_path.read_text(encoding="utf-8"))
        audio_path = meta_path.parent / self.meta["audio"]
        speed = float(cfg.get("speed") or 1.0)
        self.audio, self.sr = self._load(audio_path, speed)
        words = self.meta["words"]
        paras = [p for p in (q.strip() for q in self.meta["text"].replace("\r\n", "\n").split("\n\n")) if p]
        counts = [len(p.split()) for p in paras]
        if sum(counts) != len(words):
            raise SystemExit(f"take {take}: {len(words)} timed words but the text has {sum(counts)}; remake the take's .json")
        self.paras: list[tuple[list[str], float, float]] = []
        i = 0
        for p, n in zip(paras, counts):
            seg = words[i : i + n]
            self.paras.append((_norm_words(p), seg[0]["start"] / speed, seg[-1]["end"] / speed))
            i += n
        # the take's word timings can run late by up to half a second (owner, 2026-12-22: a word was cut in two at a
        # pause in ashvatthama-gem); cut each scene break in the real silence between the paragraphs instead
        self.breaks = [self._silence_near(self.paras[k][2], self.paras[k + 1][1]) for k in range(len(self.paras) - 1)]

    def _silence_near(self, end: float, start: float):
        """The real pause between two paragraphs: the longest stretch under -45 dB (at least 0.1 s) within 0.8 s of the
        stored break; None when there is none (the stored timings are used then)."""
        fr = max(1, round(0.01 * self.sr))
        lo, hi = max(0.0, min(end, start) - 0.8), min(len(self.audio) / self.sr, max(end, start) + 0.8)
        seg = self.audio[round(lo * self.sr) : round(hi * self.sr)]
        n = len(seg) // fr
        if n == 0:
            return None
        lv = 20 * np.log10(np.sqrt((seg[: n * fr].reshape(n, fr) ** 2).mean(axis=1)) + 1e-9)
        best, i = None, 0
        while i < n:
            if lv[i] < -45:
                j = i
                while j < n and lv[j] < -45:
                    j += 1
                a, b = lo + i * fr / self.sr, lo + j * fr / self.sr
                if b - a >= 0.1 and (best is None or b - a > best[1] - best[0]):
                    best = (a, b)
                i = j
            else:
                i += 1
        return best

    def _load(self, path: Path, speed: float) -> tuple[np.ndarray, int]:
        import subprocess
        import tempfile

        import soundfile as sf

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "take.wav"
            # atempo takes 0.5-2.0 per stage; our speeds are near 1
            cmd = [_ffmpeg(), "-v", "error", "-y", "-i", str(path), "-ac", "1"]
            if abs(speed - 1.0) > 1e-6:
                cmd += ["-filter:a", f"atempo={speed:.4f}"]
            subprocess.run(cmd + [str(out)], check=True)
            audio, sr = sf.read(out, dtype="float32")
        return np.asarray(audio, dtype=np.float32), int(sr)

    def voices(self) -> list[str]:
        return [self.meta.get("voice_id", "")]

    def synthesize(self, text: str, voice: str, speed: float, lang: str, phonemes: bool = False) -> tuple[np.ndarray, int]:
        want = _norm_words(text)
        for k, (words, start, end) in enumerate(self.paras):
            if words == want:
                # a little air on both sides, never into the neighbouring paragraph's words
                prev_end = self.paras[k - 1][2] if k else 0.0
                next_start = self.paras[k + 1][1] if k + 1 < len(self.paras) else len(self.audio) / self.sr
                a = max(prev_end + (start - prev_end) / 2, start - 0.08, 0.0)
                b = min(end + (next_start - end) / 2, end + 0.3)
                # in the middle of the real silence, so the scenes join with exactly the narrator's own pause
                # (make_voice adds no lead-in or tail of its own for a contiguous take)
                gb = self.breaks[k - 1] if k else None
                ga = self.breaks[k] if k + 1 < len(self.paras) else None
                if gb:
                    a = (gb[0] + gb[1]) / 2
                if ga:
                    b = (ga[0] + ga[1]) / 2
                clip = self.audio[round(a * self.sr) : round(b * self.sr)].copy()
                # 10 ms fades: no click where the take is cut
                f = min(len(clip) // 2, round(0.01 * self.sr))
                if f:
                    ramp = np.linspace(0.0, 1.0, f, dtype=np.float32)
                    clip[:f] *= ramp
                    clip[-f:] *= ramp[::-1]
                return clip, self.sr
        raise SystemExit(f'This narration is not in the take (the script changed? make a new take): "{text[:80]}"')


ENGINES = {"kokoro": KokoroEngine, "elevenlabs-take": TakeEngine}


def get_engine(name: str, cfg: dict | None = None):
    if name not in ENGINES:
        raise SystemExit(f'Unknown TTS engine "{name}". Available: {", ".join(ENGINES)}')
    return ENGINES[name](cfg or {}) if name == "elevenlabs-take" else ENGINES[name]()
