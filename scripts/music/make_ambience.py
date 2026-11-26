"""Background ambience made in code: a tanpura drone, a soft low pad and an occasional temple bell.

    .venv/Scripts/python.exe scripts/music/make_ambience.py niches/lore/music/lore-ambience.wav
        [--seconds 60] [--sa 130.81] [--bells 3] [--seed 7]

Everything is synthesized here, so the track is our own: no licence, no attribution, no
copyright claims. The file loops seamlessly (every sound that runs past the end wraps round to
the start), so the renderer can loop it under a video of any length.

Tanpura: four strings plucked in turn, Pa (fifth below) - Sa - Sa - low Sa, every 5 seconds;
additive synthesis with a slow "bloom" of upper harmonics (the jawari buzz) and long decays.
Pad: a quiet sustained Sa and Pa with slow movement. Bells: a few soft, inharmonic strikes.
Output: 48 kHz, 16-bit stereo WAV, peak about -3 dBFS. Volume under the voice is set in the
niche config (music.volume), not here.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def tanpura_string(f0: float, dur: float, rng: np.random.Generator) -> np.ndarray:
    """One plucked tanpura string, additive, with the jawari bloom on the upper harmonics."""
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    for n in range(1, 25):
        f = f0 * n * (1 + 0.0004 * n * n * 0.01)  # a hint of inharmonicity
        if f > 4000:
            break
        base = 1.0 / n**1.1
        decay = np.exp(-t * (0.35 + 0.05 * n))
        # upper harmonics swell a little after the pluck, then fade: the "buzz"
        peak = 0.25 + 0.06 * n
        bloom = 1 + (1.6 if n >= 4 else 0.3) * (t / peak) * np.exp(1 - t / peak)
        shimmer = 1 + 0.15 * np.sin(2 * np.pi * (0.4 + 0.07 * n) * t + rng.uniform(0, 6.28))
        out += base * decay * bloom * shimmer * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28))
    attack = np.minimum(1, t / 0.012)
    return out * attack


def bell(f0: float, dur: float) -> np.ndarray:
    """A soft temple-bell strike: inharmonic partials with long, staggered decays."""
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 0.6), (2.76, 0.45, 0.9), (5.40, 0.25, 1.4), (8.93, 0.12, 2.2)]
    out = sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f0 * r * t) for r, a, d in parts)
    return out * np.minimum(1, t / 0.004)


def add_wrapped(buf: np.ndarray, sig: np.ndarray, start: int) -> None:
    """Add sig into buf from start, wrapping past the end so the loop has no seam."""
    n = len(buf)
    idx = (start + np.arange(len(sig))) % n
    np.add.at(buf, idx, sig)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=60.0, help="loop length (a multiple of 5 s keeps the pluck cycle even)")
    ap.add_argument("--sa", type=float, default=130.81, help="tonic in Hz (default C3)")
    ap.add_argument("--bells", type=int, default=3, help="soft bell strikes per loop (0 = none)")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()

    rng = np.random.default_rng(a.seed)
    n = int(a.seconds * SR)
    left, right = np.zeros(n), np.zeros(n)
    sa = a.sa

    # tanpura: Pa (fifth below Sa), Sa, Sa, low Sa; one cycle every 5 s
    strings = [(sa * 0.75, -0.35, 1.0), (sa, 0.15, 0.8), (sa * 1.0015, 0.3, 0.8), (sa / 2, -0.1, 1.1)]
    cycle, gap = 5.0, 1.15
    for c in range(int(round(a.seconds / cycle))):
        for k, (f, pan, gain) in enumerate(strings):
            start = int((c * cycle + k * gap + rng.uniform(-0.03, 0.03)) * SR)
            s = tanpura_string(f, 6.5, rng) * gain * rng.uniform(0.9, 1.0)
            add_wrapped(left, s * (1 - pan) / 2, start)
            add_wrapped(right, s * (1 + pan) / 2, start)

    # pad: quiet sustained Sa and Pa, slowly breathing (LFO periods divide the loop length)
    t = np.arange(n) / SR
    breathe = 0.6 + 0.4 * np.sin(2 * np.pi * t / (a.seconds / 3))
    pad = sum(g * np.sin(2 * np.pi * f * t) for f, g in [(sa / 2, 0.5), (sa * 0.75, 0.25), (sa, 0.2)])
    pad *= 0.18 * breathe
    left += pad * (0.95 + 0.05 * np.sin(2 * np.pi * t / (a.seconds / 2)))
    right += pad * (0.95 - 0.05 * np.sin(2 * np.pi * t / (a.seconds / 2)))

    # bells: a few soft strikes, an octave and a fifth above Sa, spread through the loop
    for b in range(a.bells):
        start = int(((b + 0.5) * a.seconds / max(1, a.bells) + rng.uniform(-2, 2)) * SR)
        s = bell(sa * 3 * (1.0 if b % 2 == 0 else 1.5), 6.0) * 0.22
        pan = rng.uniform(-0.4, 0.4)
        add_wrapped(left, s * (1 - pan) / 2, start)
        add_wrapped(right, s * (1 + pan) / 2, start)

    # gentle low-pass, done in the frequency domain: circular, so the loop stays seamless,
    # and it keeps the music out of the voice's clarity range (above ~3 kHz)
    freqs = np.fft.rfftfreq(n, 1 / SR)
    rolloff = 1 / np.sqrt(1 + (freqs / 3000) ** 4)
    for ch in (left, right):
        ch[:] = np.fft.irfft(np.fft.rfft(ch) * rolloff, n)

    stereo = np.stack([left, right], axis=1)
    stereo *= 0.708 / (np.abs(stereo).max() or 1)  # about -3 dBFS
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    sf.write(a.out, stereo.astype(np.float32), SR, subtype="PCM_16")
    print(f"{a.out}: {a.seconds:g}s loop, Sa {sa:g} Hz, {a.bells} bells, 48 kHz stereo")


if __name__ == "__main__":
    main()
