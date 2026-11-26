"""Reads the Hanuman voiceover and writes audio-data.json for the 2D short.

Everything the animation is timed to comes from the audio file itself:
  - words + timings: faster-whisper (word timestamps) on voice.wav
  - envelope: per-frame loudness (RMS, 30 fps, normalised 0..1)
  - pauses: silent stretches >= 0.35 s, used to place beat changes

Run from the project root:  .venv/Scripts/python.exe renderer/src/shorts/hanuman2d/analyze_audio.py
"""
import json, os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
os.environ.setdefault("HF_HOME", str(ROOT / ".cache" / "huggingface"))  # keep models in the project
sys.stdout.reconfigure(encoding="utf-8")

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

WAV = ROOT / "renderer/public/assets/hanuman-devotion/voice.wav"
OUT = Path(__file__).with_name("audio-data.json")
FPS = 30

audio, sr = sf.read(WAV, dtype="float32")
if audio.ndim > 1:
    audio = audio.mean(axis=1)
duration = len(audio) / sr

# Per-frame RMS envelope, smoothed and normalised.
hop = sr // FPS
frames = int(np.ceil(len(audio) / hop))
rms = np.array([np.sqrt(np.mean(audio[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(frames)])
db = 20 * np.log10(rms)
env = np.clip((db + 50) / 40, 0, 1)            # -50 dB -> 0, -10 dB -> 1
env = np.convolve(env, np.ones(3) / 3, mode="same")

# Pauses: runs of quiet frames.
quiet = db < -42
pauses, start = [], None
for i, q in enumerate(list(quiet) + [False]):
    if q and start is None:
        start = i
    elif not q and start is not None:
        if (i - start) / FPS >= 0.35:
            pauses.append({"start": round(start / FPS, 3), "end": round(i / FPS, 3)})
        start = None

model = WhisperModel("base.en", device="cpu", compute_type="int8")
segments, _ = model.transcribe(str(WAV), word_timestamps=True, language="en", beam_size=5)
words = []
for seg in segments:
    for w in seg.words:
        words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})

OUT.write_text(json.dumps({
    "source": "renderer/public/assets/hanuman-devotion/voice.wav",
    "durationSec": round(duration, 3), "fps": FPS,
    "words": words, "pauses": pauses,
    "envelope": [round(float(x), 3) for x in env],
}, indent=None))
print(f"duration {duration:.2f}s, {len(words)} words, {len(pauses)} pauses")
print(" ".join(w["text"] for w in words))
for p in pauses:
    print("pause", p)
