"""Since 2026-12-21 (owner) this makes NO sounds: every sound in the library is our own ElevenLabs generation
(sfx-sources/library-plan.json, scripts/sfx/fetch_generated.py and build_library.py; sfx-sources/adopted.json), and
running this only rewrites renderer/public/sfx/catalog.json from adopted.json. The synthesizers below are kept for the
record; they no longer run. The original description follows.

The sound-effects library (owner, 2026-12-09): ambience beds and one-shot sounds for the actions and movements in
the pictures (rain, wind, fire, a river, a pitcher filling, a bow drawn and released, thunder...). Every sound is
synthesized here in code (noise shaping, resonators, plucked strings, bubbles), so the library is our own work, like
the tabla hits in make_fusion.py: no recordings, no downloads, no credits.

    .venv/Scripts/python.exe scripts/sfx/make_sfx.py            # make the sounds that are missing
    .venv/Scripts/python.exe scripts/sfx/make_sfx.py --list     # list the library
    .venv/Scripts/python.exe scripts/sfx/make_sfx.py --force rain fire   # remake these (the old file goes to archive/sfx-old/)

Writes renderer/public/sfx/<id>.wav (48 kHz mono, 16-bit) and renderer/public/sfx/catalog.json (id -> file, loop,
seconds, what it is, when to use it, licence). Beds (loop: true) loop seamlessly: everything in them is built
circularly over the loop's length. Beds are levelled to the same loudness (about -22 dBFS RMS) and one-shots to a
-3 dBFS peak. Each catalog entry also carries measure.py's numbers (librosa, owner 2026-12-15): `loudness` (LUFS),
`gain` (the renderer's correction so sounds of a kind are equally loud to the ear) and, for one-shots, `hit` (seconds
before the sound is really heard; the renderer starts it that much earlier), so the volumes and timing in a
storyboard's cues mean the same thing for every sound. Deterministic (fixed seeds).
Storyboards use them as `sfx` cues on painting and clip scenes (schema/storyboard.schema.json); the renderer mixes
them under the voice (renderer/src/sfx.tsx).
"""
from __future__ import annotations

import argparse
import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "renderer" / "public" / "sfx"
SR = 48000
LICENSE = "Own work: synthesized in code by scripts/sfx/make_sfx.py (no recordings or samples)."
# Recorded sounds that replaced code-made ones (owner, 2026-12-14; scripts/sfx/adopt.py): never remade here
ADOPTED = ROOT / "sfx-sources" / "adopted.json"


def adopted() -> dict:
    return json.loads(ADOPTED.read_text(encoding="utf-8")).get("sounds", {}) if ADOPTED.exists() else {}


# ---------------------------------------------------------------- helpers

def secs(n: int) -> np.ndarray:
    return np.arange(n) / SR


def freqs(n: int) -> np.ndarray:
    return np.fft.rfftfreq(n, 1 / SR)


def hp(f, fc, order=2):
    return 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))


def lp(f, fc, order=2):
    return 1 / np.sqrt(1 + (f / fc) ** (2 * order))


def bp(f, lo, hi, order=2):
    return hp(f, lo, order) * lp(f, hi, order)


def peak(f, fc, width_oct=0.5, gain_db=6.0):
    return 10 ** (gain_db * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / fc) / width_oct) ** 2) / 20)


def band(f, fc, width_oct):
    """A clean band around fc (a gaussian in octaves, nothing outside it)."""
    return np.exp(-0.5 * (np.log2(np.maximum(f, 1) / fc) / width_oct) ** 2)


def filt(x: np.ndarray, gain_fn, circular: bool) -> np.ndarray:
    """Filter by a magnitude response in the frequency domain. circular=True for loops (wraps seamlessly);
    otherwise padded so nothing wraps around."""
    n = len(x)
    pad = 0 if circular else SR
    y = np.pad(x, (0, pad))
    out = np.fft.irfft(np.fft.rfft(y) * gain_fn(freqs(len(y))), len(y))
    return out[:n]


def noise(rng, n, gain_fn=None):
    """White noise shaped by gain_fn(f), circular over n samples (so a loop of it is seamless)."""
    x = rng.standard_normal(n)
    if gain_fn is None:
        return x
    y = np.fft.irfft(np.fft.rfft(x) * gain_fn(freqs(n)), n)
    return y / (np.std(y) + 1e-12)


def pink(f):
    return 1 / np.sqrt(np.maximum(f, 20))


def brown(f):
    return 1 / np.maximum(f, 20)


def lfo(rng, n, max_cycles=6, smooth=1.5):
    """A smooth random curve in [-1, 1] that repeats exactly over n samples (integer cycles)."""
    t = np.arange(n) / n
    y = np.zeros(n)
    for k in range(1, max_cycles + 1):
        y += rng.uniform(0.5, 1.0) / k ** smooth * np.sin(2 * np.pi * k * t + rng.uniform(0, 2 * np.pi))
    return y / (np.max(np.abs(y)) + 1e-12)


def add(buf: np.ndarray, ev: np.ndarray, at: int, wrap: bool) -> None:
    """Add an event at sample `at`; on a loop it wraps around the end, on a one-shot it is cut."""
    n = len(buf)
    if wrap:
        idx = (at + np.arange(len(ev))) % n
        np.add.at(buf, idx, ev)
    else:
        end = min(n, at + len(ev))
        if at < n:
            buf[at:end] += ev[: end - at]


def env_ad(n, attack, decay):
    t = secs(n)
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay)


def damped(freq, dur, decay, rng=None, chirp=0.0, phase=0.0):
    """A decaying sine; chirp > 0 raises the pitch over time (bubbles, drops)."""
    n = int(dur * SR)
    t = secs(n)
    f = freq * (1 + chirp * t)
    ph = 2 * np.pi * np.cumsum(f) / SR + phase
    return np.sin(ph) * np.exp(-t / decay)


_BANKS: dict = {}


def click(rng, dur, lo, hi, decay):
    """A short noise burst in a band: a slice of pre-filtered noise (one filter per band, not per click)."""
    n = max(8, int(dur * SR))
    key = (lo, hi)
    if key not in _BANKS:
        _BANKS[key] = noise(np.random.default_rng(lo * 7919 + hi), 4 * SR, lambda f: bp(f, lo, hi))
    bank = _BANKS[key]
    at = int(rng.integers(0, len(bank) - n))
    return bank[at:at + n] * np.exp(-secs(n) / decay)


def thump(f0, f1, dur, decay):
    n = int(dur * SR)
    t = secs(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, decay)


def stick_slip(rng, dur, rate_curve, resonances, jitter=0.25, q_decay=0.004):
    """Creaks: an irregular impulse train (rate_curve(t) per second) through wooden resonances."""
    n = int(dur * SR)
    imp = np.zeros(n)
    t = 0.0
    while t < dur:
        r = max(5.0, rate_curve(t))
        i = int(t * SR)
        if i < n:
            imp[i] += rng.uniform(0.5, 1.0)
        t += (1 / r) * rng.uniform(1 - jitter, 1 + jitter)
    out = np.zeros(n)
    for fc, g in resonances:
        k = damped(fc, 0.05, q_decay)
        out += g * np.convolve(imp, k)[:n]
    return out


def ks_string(freq, dur, decay=0.996, rng=None, bright=0.5):
    """Karplus-Strong plucked string."""
    n = int(dur * SR)
    period = int(SR / freq)
    buf = rng.uniform(-1, 1, period)
    out = np.zeros(n)
    for i in range(n):
        j = i % period
        out[i] = buf[j]
        nxt = buf[(j + 1) % period]
        buf[j] = decay * (bright * buf[j] + (1 - bright) * nxt) if bright < 1 else decay * buf[j]
    return out


def mix(*xs):
    """Sum arrays of different lengths (padded to the longest)."""
    n = max(len(x) for x in xs)
    return sum(np.pad(x, (0, n - len(x))) for x in xs)


def fade(x, a=0.005, b=0.05):
    n = len(x)
    na, nb = int(a * SR), int(b * SR)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def poisson_times(rng, dur, rate):
    t, out = 0.0, []
    while True:
        t += rng.exponential(1 / rate)
        if t >= dur:
            return out
        out.append(t)


# ---------------------------------------------------------------- the sounds (each returns a mono float array)

def s_rain(rng, n, light=False):
    hiss = noise(rng, n, lambda f: bp(f, 500 if light else 300, 9000) * pink(f) * peak(f, 3500, 1.2, 4))
    hiss *= 0.25 if light else 0.6
    buf = hiss * (1 + 0.15 * lfo(rng, n, 4))
    # many small ticks on leaves and ground, and some larger drops ('plip')
    for t in poisson_times(rng, n / SR, 90 if light else 400):
        add(buf, click(rng, 0.004, 2000, 9000, 0.0008) * rng.uniform(0.05, 0.4), int(t * SR), True)
    for t in poisson_times(rng, n / SR, 10 if light else 6):
        d = damped(rng.uniform(1800, 4200), 0.05, rng.uniform(0.006, 0.014), chirp=rng.uniform(2, 6))
        add(buf, d * rng.uniform(0.2, 0.6 if light else 0.35), int(t * SR), True)
    if not light:
        buf += 0.35 * noise(rng, n, lambda f: lp(f, 250) * brown(f))  # heavy rain's low body
    return buf


def s_wind(rng, n, howl=False):
    centers = [180, 300, 480, 750, 1150] if not howl else [320, 420, 560, 740]
    gust = 0.55 + 0.45 * lfo(rng, n, 5, 1.2)
    buf = np.zeros(n)
    for i, c in enumerate(centers):
        width = 0.35 if not howl else 0.12
        layer = noise(rng, n, lambda f, c=c, w=width: band(f, c, w))
        # each band breathes on its own curve, so the wind's pitch wanders with the gusts
        amp = np.clip(gust * (0.6 + 0.4 * lfo(rng, n, 7, 1.0)) * (0.9 ** i), 0, None)
        buf += layer * amp
    buf += 0.25 * noise(rng, n, lambda f: lp(f, 200) * brown(f)) * gust
    return buf


def s_fire(rng, n, small=False):
    body = noise(rng, n, lambda f: lp(f, 500 if not small else 300) * brown(f) * hp(f, 40))
    buf = body * (0.5 if not small else 0.18) * (1 + 0.3 * lfo(rng, n, 9, 0.8))
    buf += (0.12 if not small else 0.05) * noise(rng, n, lambda f: bp(f, 800, 3000) * pink(f)) * (1 + 0.5 * lfo(rng, n, 11, 0.7))
    # crackles: many tiny clicks with a power-law size; a few bigger pops
    for t in poisson_times(rng, n / SR, 30 if not small else 8):
        a = min(1.0, rng.pareto(2.5) * 0.15)
        add(buf, click(rng, 0.006, 1500, 9000, 0.0012) * a, int(t * SR), True)
    for t in poisson_times(rng, n / SR, 1.2 if not small else 0.4):
        pop = mix(click(rng, 0.04, 300, 3000, 0.006), 0.5 * damped(rng.uniform(600, 1100), 0.04, 0.008))
        add(buf, pop * rng.uniform(0.3, 0.7), int(t * SR), True)
    return buf


def s_river(rng, n):
    buf = 0.7 * noise(rng, n, lambda f: lp(f, 1200) * pink(f) * hp(f, 50)) * (1 + 0.2 * lfo(rng, n, 6))
    buf += 0.2 * noise(rng, n, lambda f: bp(f, 2000, 7000) * pink(f))
    for t in poisson_times(rng, n / SR, 45):  # bubbles and gurgles
        b = damped(rng.uniform(250, 1400), 0.08, rng.uniform(0.008, 0.03), chirp=rng.uniform(1, 5))
        add(buf, b * rng.uniform(0.03, 0.18), int(t * SR), True)
    return buf


def s_waves(rng, n):
    buf = np.zeros(n)
    t = secs(n)
    starts = [0.0, 0.45]  # two waves per loop, of different lengths
    for k, s in enumerate(starts):
        L = n / SR
        ph = ((t / L - s) % 1.0)
        span = 0.55 if k == 0 else 0.5
        x = ph / span  # 0..about 2 over the loop; the retreat has died away long before it wraps
        # rise, break, long hissing retreat
        env = np.where(x < 0.35, (x / 0.35) ** 2, np.exp(-(x - 0.35) / 0.22))
        crash = noise(rng, n, lambda f: bp(f, 150, 6000) * pink(f))
        retreat = noise(rng, n, lambda f: bp(f, 1500, 9000) * pink(f))
        buf += env * (0.8 * crash + 0.35 * retreat * np.clip((x - 0.35) * 3, 0, 1))
    buf += 0.25 * noise(rng, n, lambda f: lp(f, 300) * brown(f))
    return buf


def s_crickets(rng, n, level=1.0):
    buf = np.zeros(n)
    L = n / SR
    for freq, period, pulses, amp in [(4300, 0.6, 3, 1.0), (4750, 0.75, 4, 0.6), (3900, 1.0, 2, 0.4)]:
        count = int(round(L / period))
        per = L / count
        off = rng.uniform(0, per)
        for k in range(count):
            for p in range(pulses):
                tt = off + k * per + p * 0.033 + rng.uniform(-0.003, 0.003)
                tone = damped(freq * rng.uniform(0.995, 1.005), 0.03, 0.009)
                tone *= np.sin(np.pi * np.linspace(0, 1, len(tone))) ** 0.5
                add(buf, tone * amp * rng.uniform(0.7, 1.0), int(tt * SR), True)
    buf = filt(buf, lambda f: lp(f, 7000) * hp(f, 2000), circular=True)
    buf += 0.06 * noise(rng, n, lambda f: lp(f, 400) * brown(f))  # the night air under them
    return buf * level


def bird_call(rng):
    """One short call: a few fast up- or down-sweeping notes."""
    notes = rng.integers(2, 7)
    base = rng.uniform(2400, 4200)
    out = []
    for k in range(notes):
        d = rng.uniform(0.04, 0.11)
        m = int(d * SR)
        t = secs(m)
        sweep = rng.choice([-1, 1]) * rng.uniform(0.15, 0.5)
        f = base * (1 + sweep * t / d) * rng.uniform(0.93, 1.07)
        f = f * (1 + 0.03 * np.sin(2 * np.pi * rng.uniform(30, 70) * t))  # warble
        ph = 2 * np.pi * np.cumsum(f) / SR
        tone = (np.sin(ph) + 0.2 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** 1.5
        out.append(tone)
        out.append(np.zeros(int(rng.uniform(0.02, 0.07) * SR)))
    return np.concatenate(out)


def s_birds(rng, n):
    buf = 0.05 * noise(rng, n, lambda f: bp(f, 100, 2000) * pink(f)) * (1 + 0.3 * lfo(rng, n, 3))
    for t in poisson_times(rng, n / SR, 1.4):
        dist = rng.uniform(0.15, 1.0)
        call = bird_call(rng) * dist
        if dist < 0.5:
            call = filt(call, lambda f: lp(f, 3500), circular=False)
        add(buf, call * 0.5, int(t * SR), True)
    return buf


def s_room_night(rng, n):
    buf = 0.25 * noise(rng, n, lambda f: lp(f, 300) * brown(f) * hp(f, 30))
    far = s_crickets(np.random.default_rng(rng.integers(1 << 30)), n, 0.25)
    buf += filt(far, lambda f: lp(f, 2500, 1), circular=True) * 3
    return buf


def s_rumble(rng, n):
    buf = noise(rng, n, lambda f: lp(f, 120, 3) * brown(f) * hp(f, 25))
    return buf * (0.7 + 0.3 * lfo(rng, n, 3))


def s_heartbeat(rng, n, bpm=60):
    buf = np.zeros(n)
    L = n / SR
    beats = int(round(L * bpm / 60))
    per = L / beats
    for k in range(beats):
        t0 = k * per
        add(buf, thump(70, 45, 0.25, 0.07), int(t0 * SR), True)
        add(buf, 0.65 * thump(80, 52, 0.25, 0.06), int((t0 + 0.28) * SR), True)
    return filt(buf, lambda f: lp(f, 180, 2), circular=True)


def hoof(rng, mud=True):
    h = mix(0.8 * thump(130, 70, 0.08, 0.025), click(rng, 0.05, 250, 2500 if mud else 5000, 0.008) * 0.6)
    return h


def s_gallop(rng, n, soft=1.0):
    buf = np.zeros(n)
    L = n / SR
    strides = int(round(L / 0.45))
    per = L / strides
    for k in range(strides):
        for off, a in [(0.0, 0.8), (0.075, 0.7), (0.15, 1.0), (0.235, 0.9)]:
            t = k * per + off + rng.uniform(-0.008, 0.008)
            add(buf, hoof(rng) * a * rng.uniform(0.8, 1.0) * soft, int(t * SR), True)
    return buf


def s_chariot(rng, n):
    buf = 0.6 * s_gallop(rng, n, 0.8)
    t = secs(n)
    L = n / SR
    wheel = np.round(3.0 * L) / L  # wheel turns per second, a whole number per loop
    rumble = noise(rng, n, lambda f: lp(f, 300) * brown(f) * hp(f, 35))
    buf += 0.9 * rumble * (0.75 + 0.25 * np.sin(2 * np.pi * wheel * t))
    for tt in poisson_times(rng, L, 7):  # the wooden car rattling and creaking
        add(buf, click(rng, 0.02, 700, 2600, 0.004) * rng.uniform(0.2, 0.5), int(tt * SR), True)
    for tt in poisson_times(rng, L, 0.6):
        cr = stick_slip(rng, 0.25, lambda x: 60, [(520, 1.0), (1100, 0.5)])
        add(buf, cr * 0.25, int(tt * SR), True)
    return buf


def s_footsteps(rng, n):
    buf = np.zeros(n)
    L = n / SR
    steps = int(round(L / 0.55))
    per = L / steps
    for k in range(steps):
        t = k * per + rng.uniform(-0.015, 0.015)
        a = 1.0 if k % 2 == 0 else 0.85
        step = 0.6 * thump(110, 70, 0.07, 0.02)
        grit = np.zeros(int(0.09 * SR))
        for g in poisson_times(rng, 0.08, 400):
            add(grit, click(rng, 0.003, 700, 3500, 0.0008) * rng.uniform(0.1, 0.3), int(g * SR), False)
        add(buf, step * a, int(t * SR), True)
        add(buf, grit * a, int((t + 0.01) * SR), True)
    return buf


# one-shots

def s_bow_draw(rng):
    dur = 1.4
    cr = stick_slip(rng, dur, lambda t: 35 + 55 * t / dur, [(680, 1.0), (1450, 0.6), (2300, 0.3)], jitter=0.35)
    n = len(cr)
    cr *= np.clip(secs(n) / 0.2, 0, 1) * (0.4 + 0.6 * secs(n) / dur)
    hiss = noise(rng, n, lambda f: bp(f, 1500, 6000)) * 0.05 * secs(n) / dur
    return fade(cr + hiss, 0.01, 0.08)


def whoosh(rng, dur=0.45, lo=900, hi=4000):
    n = int(dur * SR)
    out = np.zeros(n)
    t = secs(n)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    for k, c in enumerate(np.geomspace(hi, lo, 5)):  # falling centre (it passes and recedes)
        w = np.exp(-0.5 * ((t / dur - k / 4) / 0.18) ** 2)
        out += w * noise(rng, n, lambda f, c=c: band(f, c, 0.45))
    return out * env


def s_arrow_release(rng):
    string = ks_string(98, 0.7, 0.993, rng, 0.45)
    string = filt(string * env_ad(len(string), 0.001, 0.18), lambda f: lp(f, 2500, 2), circular=False)
    knock = mix(0.7 * thump(160, 90, 0.08, 0.02), 0.3 * click(rng, 0.02, 800, 4000, 0.003))
    out = np.zeros(int(1.2 * SR))
    add(out, string, 0, False)
    add(out, knock, 0, False)
    add(out, 0.55 * whoosh(rng, 0.45), int(0.02 * SR), False)
    return fade(out, 0.0, 0.1)


def s_arrow_whoosh(rng):
    return fade(whoosh(rng, 0.6, 700, 5000), 0.0, 0.05)


def s_arrow_hit(rng):
    out = np.zeros(int(0.7 * SR))
    add(out, thump(110, 60, 0.2, 0.05), 0, False)
    add(out, 0.6 * click(rng, 0.05, 200, 1500, 0.01), 0, False)
    shaft = damped(185, 0.4, 0.09) * (1 + 0.5 * np.sin(2 * np.pi * 28 * secs(int(0.4 * SR))))  # the shaft quivering
    add(out, 0.25 * shaft, int(0.01 * SR), False)
    return fade(out, 0.0, 0.1)


def s_thunder(rng):
    dur = 6.5
    n = int(dur * SR)
    out = np.zeros(n)
    for t in poisson_times(rng, 0.5, 90):  # the crack: a dense burst of crackles
        add(out, click(rng, 0.01, 600, 8000, 0.002) * rng.uniform(0.3, 1.0) * np.exp(-t / 0.25), int(t * SR), False)
    roll = noise(rng, n, lambda f: lp(f, 220, 2) * brown(f) * hp(f, 25))
    t = secs(n)
    swells = np.zeros(n)
    for c, a in [(0.3, 1.0), (1.3, 0.8), (2.4, 0.6), (3.6, 0.35)]:
        swells += a * np.exp(-0.5 * ((t - c) / 0.5) ** 2)
    roll *= (swells + 0.4 * np.exp(-t / 2.0)) * np.clip(t / 0.08, 0, 1)
    out = 0.55 * out / (np.max(np.abs(out)) + 1e-9) + roll / (np.max(np.abs(roll)) + 1e-9)
    return fade(out, 0.0, 0.8)


def s_boom(rng):
    n = int(3.0 * SR)
    t = secs(n)
    f = 30 + 30 * np.exp(-t / 0.15)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.7)
    body = noise(rng, n, lambda f: lp(f, 160, 2) * brown(f)) * env_ad(n, 0.003, 0.5)
    return fade(sub + 0.5 * body / (np.max(np.abs(body)) + 1e-9) + 0.3 * np.pad(click(rng, 0.03, 300, 4000, 0.005), (0, n))[:n], 0, 0.5)


def metal(rng, f0, dur, decays=(1.2, 0.9, 0.6, 0.4, 0.25)):
    ratios = [1.0, 2.76, 5.40, 8.93, 13.34]
    n = int(dur * SR)
    out = np.zeros(n)
    for r, d in zip(ratios, decays):
        for det in (1.0, 1.004):
            out += damped(f0 * r * det, dur, d, phase=rng.uniform(0, 6.28)) / r ** 0.4
    return out


def clang(rng, dur, lo, hi, modes, dmin, dmax, tilt=0.0):
    """A struck metal object as real ones sound (owner, 2026-12-14: metal() rang like bells and chimes): many
    inharmonic modes spread at random over lo..hi, each dying fast, so there is no clear pitch; tilt > 0 favours
    the low modes."""
    n = int(dur * SR)
    t = secs(n)
    out = np.zeros(n)
    for f in np.exp(rng.uniform(np.log(lo), np.log(hi), modes)):
        a = rng.uniform(0.3, 1.0) * (lo / f) ** tilt
        out += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / rng.uniform(dmin, dmax))
    return out / (np.max(np.abs(out)) + 1e-12)


def s_sword_clash(rng):
    """Two blades struck edge to edge (remade 2026-12-14; the old one rang like a bell): a hard bright crack, a short
    dense ring with no clear pitch, and the edges grinding apart."""
    n = int(0.9 * SR)
    t = secs(n)
    out = np.zeros(n)
    add(out, 1.0 * click(rng, 0.025, 1500, 14000, 0.004), 0, False)  # the edges meeting
    add(out, 0.55 * clang(rng, 0.8, 1800, 9500, 60, 0.03, 0.22), 0, False)
    add(out, 0.35 * clang(rng, 0.5, 700, 2500, 25, 0.02, 0.09), 0, False)  # the heavier body of the blades
    add(out, 0.25 * thump(220, 120, 0.12, 0.03), 0, False)
    scrape = noise(rng, n, lambda f: bp(f, 2500, 11000) * peak(f, 5500, 0.6, 6))
    grain = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 70 * t + 4 * np.sin(2 * np.pi * 5 * t)))
    scrape *= grain * np.clip((t - 0.02) / 0.03, 0, 1) * np.exp(-np.maximum(t - 0.05, 0) / 0.12)
    out += 0.3 * scrape
    return fade(out, 0.0, 0.15)


def s_sword_draw(rng):
    dur = 1.1
    n = int(dur * SR)
    t = secs(n)
    scrape = noise(rng, n, lambda f: bp(f, 2500, 9000) * peak(f, 5000, 0.5, 8))
    grain = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 45 * t + 3 * np.sin(2 * np.pi * 3 * t)))
    scrape *= grain * np.clip(t / 0.75, 0, 1) ** 1.5 * (t < 0.8)
    ring = np.zeros(n)
    add(ring, metal(rng, 1250, 0.6, (0.35, 0.25, 0.15, 0.1, 0.08)), int(0.78 * SR), False)
    return fade(0.5 * scrape + 0.35 * ring, 0.01, 0.1)


def s_pitcher_fill(rng):
    """A clay pitcher pushed under the water and filling: glug-glug bubbles whose pitch rises as it fills
    ('I heard a pitcher slowly fill', Valmiki 2.63.4)."""
    dur = 3.6
    n = int(dur * SR)
    out = np.zeros(n)
    t = 0.05
    while t < dur - 0.3:
        frac = t / dur
        f0 = 260 + 420 * frac ** 1.2  # the air space shrinks: the note climbs
        glug = rng.integers(2, 5)
        for k in range(glug):
            b = damped(f0 * rng.uniform(0.92, 1.08), 0.12, rng.uniform(0.025, 0.05), chirp=rng.uniform(1.5, 3.5))
            add(out, b * rng.uniform(0.5, 1.0), int((t + k * rng.uniform(0.035, 0.06)) * SR), False)
        t += rng.uniform(0.16, 0.3)
    pour = noise(rng, n, lambda f: bp(f, 300, 2500) * pink(f)) * 0.08 * np.clip(secs(n) / 0.2, 0, 1)
    out += pour
    out[: int(0.05 * SR)] += 0.4 * click(rng, 0.05, 200, 3000, 0.01)[: int(0.05 * SR)]  # the dip into the water
    return fade(out, 0.002, 0.3)


def s_splash(rng):
    n = int(1.6 * SR)
    out = noise(rng, n, lambda f: bp(f, 200, 7000) * pink(f)) * env_ad(n, 0.004, 0.12)
    out += 0.25 * noise(rng, n, lambda f: bp(f, 1500, 6000) * pink(f)) * env_ad(n, 0.02, 0.45)
    for t in poisson_times(rng, 1.0, 14):
        add(out, damped(rng.uniform(400, 1500), 0.06, 0.015, chirp=3) * 0.3 * np.exp(-t / 0.5), int((0.05 + t) * SR), False)
    return fade(out, 0, 0.2)


def s_bell(rng):
    dur = 7.0
    n = int(dur * SR)
    f0 = 330
    out = np.zeros(n)
    for r, a, d in [(0.5, 0.6, 4.5), (1.0, 1.0, 3.5), (1.19, 0.5, 2.5), (1.5, 0.4, 2.0), (2.0, 0.45, 1.6),
                    (2.51, 0.25, 1.1), (3.0, 0.2, 0.8), (4.2, 0.12, 0.5)]:
        for det in (1.0, 1.0025):  # a slow beating, as in a real bell
            out += a * damped(f0 * r * det, dur, d, phase=rng.uniform(0, 6.28))
    add(out, click(rng, 0.02, 800, 6000, 0.003) * 0.8, 0, False)
    return fade(out, 0.0, 1.0)


def s_door_creak(rng):
    dur = 2.0
    cr = stick_slip(rng, dur, lambda t: 22 + 40 * np.sin(np.pi * t / dur), [(420, 1.0), (930, 0.7), (1750, 0.35)], jitter=0.3)
    cr *= np.sin(np.pi * np.clip(secs(len(cr)) / dur, 0, 1)) ** 0.6
    return fade(cr, 0.02, 0.1)


def s_whoosh(rng):
    return fade(whoosh(rng, 1.0, 300, 2500), 0.0, 0.05)


def s_shimmer(rng):
    dur = 3.0
    n = int(dur * SR)
    out = np.zeros(n)
    for t in poisson_times(rng, 2.2, 22):
        f = rng.choice([2093, 2349, 2637, 3136, 3520, 4186]) * rng.uniform(0.998, 1.002)
        add(out, damped(f, 0.8, rng.uniform(0.15, 0.4)) * rng.uniform(0.2, 0.6) * np.sin(np.pi * t / 2.2), int(t * SR), False)
    out += 0.08 * noise(rng, n, lambda f: bp(f, 5000, 12000)) * np.sin(np.pi * np.clip(secs(n) / dur, 0, 1))
    return fade(out, 0.05, 0.5)


def hall(rng, x, tail=2.5, wet=0.35, bright=2500):
    """A big, dark space around a one-shot: convolved with a decaying noise tail (synthetic, no impulse recordings)."""
    m = int(tail * SR)
    ir = noise(rng, m, lambda f: lp(f, bright, 1)) * np.exp(-secs(m) / (tail / 6.9))
    ir[: int(0.02 * SR)] = 0  # a short gap before the reflections
    n = len(x) + m
    rev = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    rev *= np.max(np.abs(x)) / (np.max(np.abs(rev)) + 1e-12)
    return np.pad(x, (0, m)) * (1 - wet) + wet * rev


def s_war_horn(rng):
    """A great war horn blown once (owner, 2026-12-14; Heimdall's Gjallarhorn): a low brassy note that scoops up to
    pitch, swells and grows brighter as it gets louder, with breath and a slow waver, then rings out in a hall."""
    dur = 3.6
    n = int(dur * SR)
    t = secs(n)
    f0 = 73.4  # D2
    env = np.clip(t / 0.35, 0, 1) ** 1.5 * (1 + 0.15 * np.sin(np.pi * np.clip((t - 0.3) / 2.4, 0, 1)))
    env *= np.where(t < 2.9, 1.0, np.exp(-(t - 2.9) / 0.18))
    pitch = f0 * (1 - 0.06 * np.exp(-t / 0.12)) * (1 + 0.004 * np.sin(2 * np.pi * 4.6 * t) * np.clip((t - 0.6) / 0.8, 0, 1))
    ph = 2 * np.pi * np.cumsum(pitch) / SR
    out = np.zeros(n)
    for k in range(1, 28):  # brass: the higher harmonics rise with loudness
        if f0 * k > 6000:
            break
        a = env ** (1 + 0.35 * (k - 1)) / k ** 1.1
        out += a * np.sin(k * ph + rng.uniform(0, 6.28))
    out = np.tanh(1.3 * out / (np.max(np.abs(out)) + 1e-12))
    out = filt(out, lambda f: lp(f, 1600, 2) * peak(f, 450, 0.7, 4), circular=False)  # a big bore: dark and full
    low = 0.45 * env * np.sin(0.5 * ph)  # a sub-octave for the horn's size
    breath = 0.03 * noise(rng, n, lambda f: bp(f, 300, 1800)) * env
    x = fade(out + low + breath, 0.0, 0.05)
    return fade(hall(rng, x, tail=2.8, wet=0.4, bright=1800), 0.0, 0.6)


def s_chain_snap(rng):
    """An iron chain pulled taut until it snaps (remade 2026-12-14; the first rang like a wind chime): the links grind
    under strain, a hard crack with a heavy clank, then thick links clattering down onto rock, dull and short."""
    dur = 2.2
    n = int(dur * SR)
    t = secs(n)
    out = np.zeros(n)
    snap_s = 0.5
    snap_at = int(snap_s * SR)
    for tt in poisson_times(rng, snap_s, 70):  # links grinding against each other as it strains
        g = 0.06 + 0.2 * (tt / snap_s) ** 2
        add(out, g * clang(rng, 0.03, 500, 3500, 12, 0.003, 0.012), int(tt * SR), False)
    grind = noise(rng, n, lambda f: bp(f, 400, 3000)) * np.clip(t / snap_s, 0, 1) ** 2 * (t < snap_s)
    out += 0.08 * grind
    add(out, 1.0 * click(rng, 0.03, 400, 9000, 0.006), snap_at, False)  # the link bursting
    add(out, 0.8 * clang(rng, 0.25, 350, 4000, 40, 0.015, 0.07, tilt=0.5), snap_at, False)
    add(out, 0.9 * thump(140, 55, 0.35, 0.08), snap_at, False)
    for tt in poisson_times(rng, 1.4, 55):  # the broken ends whipping and landing: thick links, quick dull clanks
        if rng.uniform() > np.exp(-tt / 0.6):
            continue
        g = rng.uniform(0.2, 0.6)
        hit = mix(clang(rng, 0.06, 450, 3800, 14, 0.004, 0.02, tilt=0.4), 0.5 * click(rng, 0.012, 300, 5000, 0.003))
        add(out, g * hit, snap_at + int((0.04 + tt) * SR), False)
    out = filt(out, lambda f: lp(f, 8000, 2) * hp(f, 60, 2), circular=False)
    return fade(out, 0.0, 0.25)


def s_rockslide(rng):
    """A mountainside cracking and toppling (owner, 2026-12-14): a deep crack, a boom, then rocks and boulders
    tumbling in a cascade over a grinding rumble that dies away."""
    dur = 6.0
    n = int(dur * SR)
    t = secs(n)
    out = np.zeros(n)
    add(out, 0.8 * click(rng, 0.08, 300, 5000, 0.02), 0, False)  # the crack
    add(out, s_boom(rng) * 0.9, int(0.05 * SR), False)
    grind = noise(rng, n, lambda f: lp(f, 300, 2) * brown(f) * hp(f, 25))
    grind *= np.clip(t / 0.4, 0, 1) * np.exp(-np.maximum(t - 1.2, 0) / 1.5)
    out += 0.7 * grind / (np.max(np.abs(grind)) + 1e-12)
    for tt in poisson_times(rng, 4.8, 40):  # rocks tumbling: dense at first, thinning out
        if rng.uniform() > np.exp(-tt / 1.6):
            continue
        size = rng.uniform()
        hit = thump(rng.uniform(90, 220) * (1.5 - size), 50, 0.25, 0.04 + 0.08 * size) * (0.3 + 0.7 * size)
        hit = mix(hit, 0.6 * click(rng, 0.05, 250, 3500, 0.015))
        add(out, rng.uniform(0.25, 0.7) * hit, int((0.15 + tt) * SR), False)
    out = filt(out, lambda f: lp(f, 2500, 2), circular=False)
    return fade(out, 0.0, 0.8)


# ---------------------------------------------------------------- the library

# id: (maker, loop seconds or None for a one-shot, what it is, when to use it, tags)
LIB = {
    # beds (loop over a scene or a run of scenes)
    "rain": (lambda r, n: s_rain(r, n), 12, "Steady rain: hiss, ticks on leaves and ground, drops", "rain falling in the picture", ["weather", "night"]),
    "rain-light": (lambda r, n: s_rain(r, n, True), 12, "Light rain and dripping", "rain easing, dripping reeds or eaves", ["weather"]),
    "wind": (lambda r, n: s_wind(r, n), 14, "Wind in gusts, rising and falling", "outdoors, cloth or grass moving, open land", ["weather"]),
    "wind-howl": (lambda r, n: s_wind(r, n, True), 14, "Howling, whistling wind", "storms, mountains, a cold or eerie night", ["weather", "eerie"]),
    "fire": (lambda r, n: s_fire(r, n), 12, "A fire burning: low roar, crackles, pops", "a hearth, a campfire, a burning hut, torches", ["fire"]),
    "fire-small": (lambda r, n: s_fire(r, n, True), 12, "A small flame: soft hiss and rare crackles", "an oil lamp, a candle, embers", ["fire", "interior"]),
    "river": (lambda r, n: s_river(r, n), 12, "Flowing river with gurgles", "a river or stream in the picture", ["water"]),
    "waves": (lambda r, n: s_waves(r, n), 12, "Sea waves breaking and retreating", "a sea shore", ["water"]),
    "night": (lambda r, n: s_crickets(r, n), 12, "Night insects (crickets) and still air", "outdoors at night, no rain", ["night"]),
    "birds": (lambda r, n: s_birds(r, n), 14, "Birdsong, near and far", "dawn or day outdoors, a forest or garden", ["day"]),
    "room-night": (lambda r, n: s_room_night(r, n), 12, "A quiet room at night, faint insects outside", "interiors at night (a bedchamber, a hut)", ["interior", "night"]),
    "rumble": (lambda r, n: s_rumble(r, n), 12, "Low earth rumble, a drone of dread", "an earthquake, a looming god, dread", ["eerie"]),
    "heartbeat": (lambda r, n: s_heartbeat(r, n), 6, "A slow heartbeat, 60 a minute", "fear, a death bed, a held breath (end it to show a death)", ["body"]),
    "gallop": (lambda r, n: s_gallop(r, n), 9, "A horse galloping on soft wet ground", "a rider or horses at speed", ["movement"]),
    "chariot": (lambda r, n: s_chariot(r, n), 9, "A chariot at speed: hooves, wheel rumble, wooden rattle", "a chariot driven fast", ["movement"]),
    "footsteps": (lambda r, n: s_footsteps(r, n), 6.6, "Footsteps walking on earth", "a figure walking", ["movement"]),
    # one-shots (at a moment in a scene)
    "bow-draw": (lambda r, n: s_bow_draw(r), None, "A bow drawn back: the wood creaks", "a bow being drawn (put it before the release)", ["weapon"]),
    "arrow-release": (lambda r, n: s_arrow_release(r), None, "Bowstring twang and the arrow's whoosh", "an arrow loosed", ["weapon"]),
    "arrow-whoosh": (lambda r, n: s_arrow_whoosh(r), None, "An arrow flying past", "an arrow in flight", ["weapon"]),
    "arrow-hit": (lambda r, n: s_arrow_hit(r), None, "An arrow striking home: thud and quivering shaft", "an arrow hitting (only where the story has it)", ["weapon"]),
    "sword-clash": (lambda r, n: s_sword_clash(r), None, "Blades clashing", "a sword or metal weapon striking metal", ["weapon"]),
    "sword-draw": (lambda r, n: s_sword_draw(r), None, "A blade drawn from its sheath", "a sword drawn", ["weapon"]),
    "thunder": (lambda r, n: s_thunder(r), None, "A thunder crack and rolling rumble", "lightning in the picture, a god's anger", ["weather"]),
    "boom": (lambda r, n: s_boom(r), None, "A deep impact boom", "a huge fall, a blow that shakes the earth, a reveal", ["impact"]),
    "pitcher-fill": (lambda r, n: s_pitcher_fill(r), None, "A clay pitcher filling under water: rising glugs", "a jar, pitcher or pot being filled at water", ["water"]),
    "splash": (lambda r, n: s_splash(r), None, "A splash into water", "something or someone entering water", ["water"]),
    "bell": (lambda r, n: s_bell(r), None, "A temple bell struck once", "a temple, a ritual, a solemn moment", ["ritual"]),
    "door-creak": (lambda r, n: s_door_creak(r), None, "A wooden door creaking open", "a door or gate opening", ["interior"]),
    "whoosh": (lambda r, n: s_whoosh(r), None, "A soft passing whoosh", "a fast movement past the camera, a leap", ["movement"]),
    "shimmer": (lambda r, n: s_shimmer(r), None, "A magical shimmer of high bells", "magic, a divine appearance, an enchantment", ["magic"]),
    "war-horn": (lambda r, n: s_war_horn(r), None, "A great war horn blown once, ringing out", "a horn blown in the picture (Heimdall's Gjallarhorn, a call to battle)", ["ritual", "weapon"]),
    "chain-snap": (lambda r, n: s_chain_snap(r), None, "An iron chain strained until it snaps, links rattling down", "a chain, fetter or bond breaking", ["impact", "metal"]),
    "rockslide": (lambda r, n: s_rockslide(r), None, "A mountainside cracking and toppling: crack, boom, rocks tumbling", "mountains toppling, a cliff or wall collapsing, an avalanche of rock", ["impact"]),
}


def level(x: np.ndarray, loop: bool) -> np.ndarray:
    x = filt(x, lambda f: hp(f, 28, 2), circular=loop)
    if loop:
        x = x * (10 ** (-22 / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-12))
        pk = np.max(np.abs(x))
        if pk > 0.89:  # soft limit the rare peaks rather than lowering the whole bed
            x = np.tanh(x / 0.89) * 0.89
    else:
        x = x * (10 ** (-3 / 20) / (np.max(np.abs(x)) + 1e-12))
    return x


def make(sid: str) -> dict:
    maker, loop_sec, what, use, tags = LIB[sid]
    seed = int.from_bytes(sid.encode(), "little") % (2 ** 32)
    rng = np.random.default_rng(seed)
    n = int(loop_sec * SR) if loop_sec else 0
    x = np.asarray(maker(rng, n), dtype=np.float64)
    if loop_sec:
        x = x[:n]
    x = level(x, bool(loop_sec))
    path = OUT / f"{sid}.wav"
    sf.write(str(path), x.astype(np.float32), SR, subtype="PCM_16")
    return entry(sid, path)


def entry(sid: str, path: Path) -> dict:
    if str(Path(__file__).parent) not in sys.path:  # python -I leaves the script's folder off the path
        sys.path.insert(0, str(Path(__file__).parent))
    from measure import measure  # librosa (owner, 2026-12-15): hit and gain, so every cue lands and sounds alike
    info = sf.info(str(path))
    rec = adopted().get(sid)
    if rec:
        s = rec["source"]
        return {"file": f"sfx/{sid}.wav", "loop": rec["loop"], "seconds": round(info.frames / info.samplerate, 3),
                "family": rec.get("like") or sid, **measure(path, rec["loop"]),
                "what": rec["what"], "use": rec.get("use", ""), "tags": rec.get("tags", []),
                "license": (f"Own generated sound: {s.get('author')}, generation {rec['generated'].get('generationId')}, approved by the owner {str(rec['generated'].get('approvedAt') or '')[:10]}"
                            if s.get("licence") == "generated" else
                            f"{s.get('licenceName')} ({s.get('licenceUrl') or 'public domain'}): recording by {s.get('author')}, {s.get('page')}"),
                "recorded": True, **({"generated": True} if s.get("licence") == "generated" else {})}
    _, loop_sec, what, use, tags = LIB[sid]
    return {"file": f"sfx/{sid}.wav", "loop": bool(loop_sec), "seconds": round(info.frames / info.samplerate, 3),
            "family": sid, **measure(path, bool(loop_sec)),
            "what": what, "use": use, "tags": tags, "license": LICENSE}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="*", help="only these sounds (default: all)")
    ap.add_argument("--force", action="store_true", help="remake the named sounds (the old file is moved to archive/sfx-old/)")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    if a.list:  # the whole catalog, one line per sound (family) with each version's character (owner, 2026-12-21)
        cat = json.loads((OUT / "catalog.json").read_text(encoding="utf-8"))["sounds"]
        fams: dict[str, list] = {}
        for sid, e in cat.items():
            if "do not pick" in e.get("what", ""):
                continue
            fams.setdefault(e.get("family") or sid, []).append((sid, e))
        for fam, vs in sorted(fams.items(), key=lambda kv: ((kv[1][0][1].get("tags") or ["~"])[0], kv[0])):
            e0 = dict(vs)[fam] if fam in dict(vs) else vs[0][1]
            kind = f"bed {e0.get('seconds', 0):.0f}s" if e0.get("loop") else "one-shot"
            ver = "; ".join(f"{sid} {'/'.join((e.get('character') or {}).get('words', [])) or '-'}" for sid, e in vs)
            what = e0.get("what", "").replace(" (generated)", "")
            use = f" | {e0['use']}" if e0.get("use") else ""
            print(f"{fam:18} {kind:9} {what}{use}  [{ver}]")
        return
    rec = adopted()
    bad = [i for i in a.ids if i not in LIB and i not in rec]
    if bad:
        sys.exit(f"Unknown sound(s): {', '.join(bad)}. --list shows the library.")
    if a.force and not a.ids:
        sys.exit("--force needs the ids to remake.")
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    if a.force and [i for i in a.ids if i in rec]:
        sys.exit(f"Refused: {', '.join(i for i in a.ids if i in rec)} is a recording (sfx-sources/adopted.json); sounds are no longer made in code.")
    for sid in a.ids or LIB:
        if sid in rec:
            continue
        print(f"skip {sid}: sounds are no longer made in code (owner, 2026-12-21); make it with ElevenLabs")
        continue
        path = OUT / f"{sid}.wav"
        if path.exists():
            if not a.force:
                continue
            old = ROOT / "archive" / "sfx-old"  # outside renderer/public, which Remotion copies on every render
            old.mkdir(parents=True, exist_ok=True)
            stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
            shutil.move(str(path), str(old / f"{sid}-{stamp}.wav"))
        make(sid)
        made.append(sid)
        print(f"made {sid}")
    catalog = {
        "note": "Sound-effects library for storyboard sfx cues (owner, 2026-12-09). Written by scripts/sfx/make_sfx.py; "
                "do not edit by hand. loop: true = a bed that loops under a scene; false = a one-shot at a moment.",
        "sounds": {sid: entry(sid, OUT / f"{sid}.wav") for sid in [*LIB, *(i for i in rec if i not in LIB)] if (OUT / f"{sid}.wav").exists()},
    }
    (OUT / "catalog.json").write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    print(f"{len(made)} made, {len(catalog['sounds'])} in renderer/public/sfx/catalog.json")


if __name__ == "__main__":
    main()
