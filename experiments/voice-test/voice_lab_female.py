"""Female counterparts of the two voices the owner liked (experiment, not part of the pipeline).

    .venv/Scripts/python.exe experiments/voice-test/voice_lab_female.py

Liked: 01 am_michael (plain, natural American) and 14 deep-blend-onyx-george (American + British
blend, lowered about 1.5 semitones, warmth boost). This makes the same two kinds of voice in female:
plain voices, then US + British blends, plain and lowered. Same Fenrir passage, 0.9x speed.
Samples go to experiments/voice-test/samples-female/.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf

from voice_lab import SPEED, TEXT, bass_share, deepen, f0_stats, get_engine, norm

OUT = Path(__file__).resolve().parent / "samples-female"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    k = get_engine("kokoro")._k
    st = k.get_voice_style
    us = lambda v: (v, v, "en-us", False)  # noqa: E731
    gb = lambda v: (v, v, "en-gb", False)  # noqa: E731
    jobs = [
        # like 01: plain, natural voices
        us("af_heart"), us("af_bella"), us("af_nicole"), us("af_kore"), us("af_sarah"), us("af_aoede"),
        gb("bf_emma"), gb("bf_isabella"), gb("bf_alice"),
        # like 14: US + British blend, plain and lowered with warmth
        ("blend-kore-emma", 0.5 * st("af_kore") + 0.5 * st("bf_emma"), "en-gb", False),
        ("deep-blend-kore-emma", 0.5 * st("af_kore") + 0.5 * st("bf_emma"), "en-gb", True),
        ("deep-blend-heart-isabella", 0.5 * st("af_heart") + 0.5 * st("bf_isabella"), "en-gb", True),
        ("deep-blend-nicole-emma", 0.5 * st("af_nicole") + 0.5 * st("bf_emma"), "en-gb", True),
        ("deep-bf_emma", "bf_emma", "en-gb", True),
    ]
    rows = []
    for i, (name, voice, lang, deep) in enumerate(jobs, 1):
        audio, sr = deepen(k, TEXT, voice, lang) if deep else k.create(TEXT, voice=voice, speed=SPEED, lang=lang)
        audio = norm(np.asarray(audio, dtype=np.float32))
        sf.write(OUT / f"{i:02d}-{name}.wav", audio, sr)
        rows.append((name, *f0_stats(audio, sr, fmin=90, fmax=420), bass_share(audio, sr), len(audio) / sr))
    print(f"{'voice':28s} {'pitch Hz':>9s} {'10-90%':>12s} {'bass %':>7s} {'secs':>5s}")
    for name, med, p10, p90, bs, secs in rows:
        print(f"{name:28s} {med:9.0f} {p10:5.0f}-{p90:<6.0f} {bs:7.1f} {secs:5.1f}")


if __name__ == "__main__":
    main()
