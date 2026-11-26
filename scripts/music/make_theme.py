"""Background tune in the style of a mythology, made in code (no samples, no licence needed).

    .venv/Scripts/python.exe scripts/music/make_theme.py <out.wav> --style greek
        [--sa 146.83] [--seed 7] [--seconds 60]

Styles (instruments and scales that suggest each tradition; an evocation, not a reconstruction):
    hindu     tanpura drone, bansuri flute in a raga scale (Bhairav, Yaman or Kafi), temple bells
    greek     plucked lyre arpeggios, aulos reed phrases, low drone; Dorian, Phrygian or Mixolydian
    norse     bowed drone (tagelharpa-like), frame-drum heartbeat, horn calls, wind; Aeolian or minor pentatonic
    egyptian  oud ostinato, breathy ney flute, soft frame drum (doum-tek); Hijaz or Phrygian
    japanese  koto plucks, shakuhachi flute with bends, singing bowl; In or Hirajoshi
    celtic    harp arpeggios, low whistle, drone, soft bodhran; Dorian or Mixolydian

--seed picks the scale, the patterns and the melody, so every seed is a different tune.
--sa is the tonic in Hz (default: one of the style's usual keys, picked by the seed).

The file loops seamlessly (everything that runs past the end wraps to the start; sustained tones
have a whole number of cycles in the loop; the reverb is circular), so the renderer can loop it
under a video of any length. Melodies play in alternate phrases and the whole mix is low-passed
near 3 kHz, leaving room for the voice. Output: 48 kHz, 16-bit stereo WAV, peak about -3 dBFS.
Volume under the voice is set elsewhere (niche config music.volume or the storyboard).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_ambience import tanpura_string, bell  # noqa: E402  (the lore default's sounds)

SR = 48000

SCALES = {
    "bhairav": [0, 1, 4, 5, 7, 8, 11], "yaman": [0, 2, 4, 6, 7, 9, 11], "kafi": [0, 2, 3, 5, 7, 9, 10],
    "dorian": [0, 2, 3, 5, 7, 9, 10], "phrygian": [0, 1, 3, 5, 7, 8, 10], "mixolydian": [0, 2, 4, 5, 7, 9, 10],
    "aeolian": [0, 2, 3, 5, 7, 8, 10], "minor-pent": [0, 3, 5, 7, 10], "hijaz": [0, 1, 4, 5, 7, 8, 10],
    "in": [0, 1, 5, 7, 8], "hirajoshi": [0, 2, 3, 7, 8],
}
STYLES = {
    "hindu": {"scales": ["bhairav", "yaman", "kafi"], "keys": [138.59, 146.83, 130.81], "bpm": 60},
    "greek": {"scales": ["dorian", "phrygian", "mixolydian"], "keys": [146.83, 164.81, 110.0], "bpm": 66},
    "norse": {"scales": ["aeolian", "minor-pent"], "keys": [110.0, 123.47, 98.0], "bpm": 56},
    "egyptian": {"scales": ["hijaz", "phrygian"], "keys": [146.83, 164.81, 130.81], "bpm": 72},
    "japanese": {"scales": ["in", "hirajoshi"], "keys": [146.83, 164.81, 110.0], "bpm": 54},
    "celtic": {"scales": ["dorian", "mixolydian"], "keys": [146.83, 98.0, 164.81], "bpm": 70},
}


# ---------- helpers ----------
def tvec(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def add(L: np.ndarray, R: np.ndarray, sig: np.ndarray, start_sec: float, pan: float = 0.0, gain: float = 1.0) -> None:
    """Mix a mono signal in at start_sec, panned (-1 left .. 1 right), wrapping past the loop end."""
    n = len(L)
    idx = (int(start_sec * SR) + np.arange(len(sig))) % n
    np.add.at(L, idx, sig * gain * (1 - pan) / 2)
    np.add.at(R, idx, sig * gain * (1 + pan) / 2)


def loop_freq(f: float, seconds: float) -> float:
    """Nudge a sustained tone to a whole number of cycles per loop, so the loop has no click."""
    return max(1, round(f * seconds)) / seconds


def fft_filter(x: np.ndarray, lo: float | None = None, hi: float | None = None) -> np.ndarray:
    """Circular band filter (keeps loops seamless). Gentle 2nd-order-like slopes."""
    F = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-6)) ** 4)
    return np.fft.irfft(F * g, len(x))


def env(t: np.ndarray, attack: float, release: float, dur: float) -> np.ndarray:
    e = np.minimum(1, t / max(attack, 1e-4))
    rel_start = max(dur - release, attack)
    return e * np.clip(1 - (t - rel_start) / max(release, 1e-4), 0, 1)


# ---------- instruments ----------
def pluck(f0: float, dur: float, rng, bright: float = 0.5, decay: float = 1.2, inharm: float = 0.0002) -> np.ndarray:
    """Plucked string (lyre, harp, oud, koto): additive partials, higher ones dying faster."""
    t = tvec(dur)
    out = np.zeros_like(t)
    for n in range(1, int(min(28, 4500 / f0)) + 1):
        f = f0 * n * np.sqrt(1 + inharm * n * n)
        amp = 1 / n ** (1.7 - bright)
        out += amp * np.exp(-t * decay * (1 + 0.3 * (n - 1) * (1.3 - bright))) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28))
    click = rng.normal(0, 1, len(t)) * np.exp(-t * 90) * 0.04
    return (out + click) * np.minimum(1, t / 0.003)


def flute(f0: float, dur: float, rng, breath: float = 0.15, vib: float = 5.0, bend: float = 0.0) -> np.ndarray:
    """Breathy flute (bansuri, ney, shakuhachi, whistle): soft harmonics, delayed vibrato, breath noise."""
    t = tvec(dur)
    vib_depth = 0.007 * np.minimum(1, t / 0.5)
    f = f0 * (1 + vib_depth * np.sin(2 * np.pi * vib * t)) * (1 - bend * np.exp(-t * 9))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph)
    noise = fft_filter(rng.normal(0, 1, len(t)), lo=f0 * 1.5, hi=f0 * 2.6) * breath * 0.9
    return (tone + noise) * env(t, 0.12, 0.35, dur)


def reed(f0: float, dur: float, rng) -> np.ndarray:
    """Double reed (aulos): nasal, odd harmonics stronger, slight vibrato."""
    t = tvec(dur)
    f = f0 * (1 + 0.005 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.4))
    ph = 2 * np.pi * np.cumsum(f) / SR
    out = sum((1.0 if n % 2 else 0.35) / n ** 0.9 * np.sin(n * ph) for n in range(1, 12) if f0 * n < 4500)
    return out * env(t, 0.06, 0.25, dur) * 0.5


def bowed(f0: float, dur: float, rng) -> np.ndarray:
    """Bowed drone string (tagelharpa-like): saw-ish partials, two detuned voices, slow swell."""
    t = tvec(dur)
    out = np.zeros_like(t)
    for det in (-0.12, 0.12):
        for n in range(1, int(min(18, 3500 / f0)) + 1):
            out += (1 / n) * np.sin(2 * np.pi * (f0 + det) * n * t + rng.uniform(0, 6.28))
    trem = 1 + 0.08 * np.sin(2 * np.pi * 0.7 * t)
    return out * trem * env(t, 1.2, 1.5, dur) * 0.35


def horn(f0: float, dur: float, rng) -> np.ndarray:
    """Low horn call: partials brighten as the note swells."""
    t = tvec(dur)
    e = env(t, 0.35, 0.8, dur)
    out = sum(np.sin(2 * np.pi * f0 * n * t) / n ** (2.6 - 1.2 * e) for n in range(1, 10))
    return out * e * 0.5


def drum(dur: float, rng, f0: float = 62.0, tight: float = 1.0) -> np.ndarray:
    """Soft frame drum: a falling-pitch body plus a short muffled slap."""
    t = tvec(dur)
    f = f0 * (1 + 1.4 * np.exp(-t * 30))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7 * tight)
    slap = fft_filter(rng.normal(0, 1, len(t)), lo=150, hi=1800) * np.exp(-t * 45 * tight) * 0.6
    return (body + slap) * np.minimum(1, t / 0.002)


def bowl(f0: float, dur: float) -> np.ndarray:
    """Singing bowl: slow inharmonic partials with gentle beating."""
    t = tvec(dur)
    parts = [(1.0, 1.0, 0.25), (2.71, 0.5, 0.4), (5.15, 0.22, 0.7), (8.0, 0.1, 1.1)]
    out = sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f0 * r * t) * (1 + 0.15 * np.sin(2 * np.pi * 1.3 * r * t)) for r, a, d in parts)
    return out * np.minimum(1, t / 0.01)


def pad_tone(f: float, seconds: float, n: int, gains=((1, 1.0), (2, 0.25), (3, 0.1))) -> np.ndarray:
    """Sustained soft tone for the whole loop, breathing slowly; loop-exact frequencies."""
    t = np.arange(n) / SR
    out = sum(g * np.sin(2 * np.pi * loop_freq(f * h, seconds) * t) for h, g in gains)
    return out * (0.65 + 0.35 * np.sin(2 * np.pi * t / (seconds / 3)))


# ---------- composition ----------
def pitch(sa: float, scale: list[int], deg: int) -> float:
    octave, i = divmod(deg, len(scale))
    return sa * 2 ** ((scale[i] + 12 * octave) / 12)


def melody(rng, scale_len: int, beats: int, start_beat: int, phrase_beats: int = 16) -> list[tuple[float, int, float]]:
    """Phrases that wander around the scale and come home; every other phrase is left empty."""
    notes = []
    b = start_beat
    while b < beats:
        end = min(b + phrase_beats, beats)
        deg = int(rng.choice([0, 2, 4]))
        pos = b + int(rng.integers(0, 2))
        while pos < end - 2:
            dur = float(rng.choice([1, 1, 2, 2, 3, 0.5]))
            if rng.random() < 0.18:  # a breath
                pos += dur
                continue
            notes.append((pos, deg, dur))
            pos += dur
            step = int(rng.choice([-2, -1, -1, 0, 1, 1, 2]))
            deg = int(np.clip(deg + step, -2, scale_len + 3))
        home = 0 if rng.random() < 0.6 else (4 if scale_len > 5 else 3)
        notes.append((max(pos, end - 3), home, 3.0))
        b += 2 * phrase_beats
    return notes


def compose(style: str, sa: float, seed: int, seconds: float):
    rng = np.random.default_rng(seed)
    cfg = STYLES[style]
    scale_name = cfg["scales"][int(rng.integers(0, len(cfg["scales"])))]
    scale = SCALES[scale_name]
    bpm = cfg["bpm"] * float(rng.uniform(0.95, 1.05))
    beat = 60 / bpm
    beats = int(seconds / beat)
    beat = seconds / beats  # whole beats per loop
    n = int(seconds * SR)
    L, R = np.zeros(n), np.zeros(n)
    P = lambda deg, octv=0: pitch(sa * 2 ** octv, scale, deg)  # noqa: E731
    mel = melody(rng, len(scale), beats, start_beat=int(rng.choice([0, 16])))

    if style == "hindu":
        strings = [(sa * 0.75, -0.35, 1.0), (sa, 0.15, 0.8), (sa * 1.0015, 0.3, 0.8), (sa / 2, -0.1, 1.1)]
        for c in range(int(round(seconds / 5))):
            for k, (f, pan, g) in enumerate(strings):
                add(L, R, tanpura_string(f, 6.5, rng) * g, c * 5 + k * 1.15, pan, 0.55)
        for (b, d, du) in mel:
            add(L, R, flute(P(d, 1), du * beat + 0.4, rng, breath=0.2, vib=4.8), b * beat, 0.15, 0.32)
        for k in range(3):
            add(L, R, bell(sa * 3 * (1.0 if k % 2 == 0 else 1.5), 6.0), (k + 0.5) * seconds / 3 + rng.uniform(-2, 2), rng.uniform(-0.4, 0.4), 0.12)

    elif style == "greek":
        drone = pad_tone(sa / 2, seconds, n) + 0.6 * pad_tone(sa * 0.75, seconds, n)
        L += drone * 0.10; R += drone * 0.10
        pattern = [[0, 2, 4, 7], [0, 4, 2, 4], [0, 2, 4, 2]][int(rng.integers(0, 3))]
        rest = [0, 3, 4] if len(scale) > 5 else [0, 2, 3]
        rng.shuffle(rest)
        chords = [0, *rest]
        for bar in range(beats // 4):
            root = chords[bar % len(chords)]
            for k, d in enumerate(pattern):
                add(L, R, pluck(P(root + d), 2.8, rng, bright=0.6, decay=1.1), (bar * 4 + k) * beat, -0.3 + 0.2 * k, 0.32)
        for (b, d, du) in mel:
            add(L, R, reed(P(d, 1), du * beat + 0.2, rng), b * beat, 0.25, 0.22)

    elif style == "norse":
        d1 = bowed(loop_freq(sa / 2, seconds), seconds, rng)
        d2 = bowed(loop_freq(sa * 0.75, seconds), seconds, rng)
        L += (d1 * 0.9 + d2 * 0.4) * 0.30; R += (d1 * 0.7 + d2 * 0.6) * 0.30
        wind = fft_filter(rng.normal(0, 1, n), lo=180, hi=900)
        wind *= 0.5 + 0.5 * np.sin(2 * np.pi * np.arange(n) / SR / (seconds / 2))
        L += wind * 0.05; R += np.roll(wind, SR // 3) * 0.05
        for bar in range(beats // 4):
            if bar % 2 == 0:
                add(L, R, drum(1.5, rng, 58), bar * 4 * beat, -0.1, 0.4)
                add(L, R, drum(1.2, rng, 58, 1.3), (bar * 4 + 0.6) * beat, 0.1, 0.25)
        for k in range(2):
            at = (k + 0.25) * seconds / 2 + rng.uniform(-1, 1)
            add(L, R, horn(sa / 2, 3.2, rng), at, -0.2, 0.25)
            add(L, R, horn(sa * 0.75, 3.6, rng), at + 2.0, 0.2, 0.22)
        for (b, d, du) in mel[: max(2, len(mel) // 2)]:
            add(L, R, flute(P(d), du * beat + 0.5, rng, breath=0.3, vib=4.0), b * beat, 0.2, 0.18)

    elif style == "egyptian":
        drone = pad_tone(sa / 2, seconds, n, ((1, 1.0), (2, 0.4), (3, 0.2)))
        L += drone * 0.10; R += drone * 0.10
        figure = [[0, 0, 1, 0, 3, 1], [0, 1, 2, 1, 0, -1], [0, 4, 3, 1, 0, 1]][int(rng.integers(0, 3))]
        for bar in range(beats // 4):
            for k, d in enumerate(figure):
                if rng.random() < 0.85:
                    add(L, R, pluck(P(d, -1) * 2, 2.2, rng, bright=0.42, decay=1.7, inharm=0.0004), (bar * 4 + k * 0.66) * beat, -0.25, 0.3)
            add(L, R, drum(1.0, rng, 70), bar * 4 * beat, 0, 0.3)  # doum
            add(L, R, drum(0.4, rng, 180, 2.5), (bar * 4 + 1.5) * beat, 0.2, 0.12)  # tek
            add(L, R, drum(0.4, rng, 180, 2.5), (bar * 4 + 2.5) * beat, -0.2, 0.10)
        for (b, d, du) in mel:
            add(L, R, flute(P(d, 1), du * beat + 0.5, rng, breath=0.38, vib=5.2), b * beat, 0.2, 0.26)

    elif style == "japanese":
        for bar in range(beats // 4):
            if rng.random() < 0.9:
                start = int(rng.integers(0, 3))
                for k in range(int(rng.integers(3, 6))):
                    add(L, R, pluck(P(start + k * 2 - 2), 3.0, rng, bright=0.7, decay=1.3, inharm=0.0006), (bar * 4 + k * 0.5) * beat, -0.3 + 0.15 * k, 0.3)
        for (b, d, du) in mel:
            add(L, R, flute(P(d, 1), du * beat + 0.6, rng, breath=0.42, vib=3.5, bend=0.03), b * beat, 0.2, 0.26)
        for k in range(2):
            add(L, R, bowl(sa * 2, 9.0), (k + 0.4) * seconds / 2, rng.uniform(-0.3, 0.3), 0.18)
        drone = pad_tone(sa / 2, seconds, n) + 0.5 * pad_tone(sa * 0.75, seconds, n)
        L += drone * 0.10; R += drone * 0.10

    elif style == "celtic":
        drone = pad_tone(sa / 2, seconds, n) + 0.7 * pad_tone(sa * 0.75, seconds, n)
        L += drone * 0.09; R += drone * 0.09
        chords = [0, 4, 5, 3] if rng.random() < 0.5 else [0, 3, 4, 0]
        for bar in range(beats // 4):
            root = chords[bar % 4]
            for k, d in enumerate([0, 2, 4, 7, 4, 2, 4, 2]):
                add(L, R, pluck(P(root + d), 2.4, rng, bright=0.55, decay=1.0), (bar * 4 + k * 0.5) * beat, -0.35 + 0.1 * k, 0.24)
            add(L, R, drum(0.9, rng, 80, 1.2), bar * 4 * beat, 0, 0.18)
            add(L, R, drum(0.5, rng, 80, 2.0), (bar * 4 + 2) * beat, 0, 0.12)
        for (b, d, du) in mel:
            add(L, R, flute(P(d, 1), du * beat + 0.4, rng, breath=0.18, vib=5.5), b * beat, 0.2, 0.28)

    return L, R, scale_name, bpm


def reverb(L: np.ndarray, R: np.ndarray, seconds_tail: float = 2.6, wet: float = 0.28, seed: int = 0):
    """Circular convolution with decaying noise: a soft hall, seamless across the loop."""
    rng = np.random.default_rng(seed + 99)
    n = len(L)
    t = np.arange(int(seconds_tail * SR)) / SR
    out = []
    for ch in (L, R):
        ir = np.zeros(n)
        tail = rng.normal(0, 1, len(t)) * np.exp(-t * 6.9 / seconds_tail)
        ir[: len(t)] = fft_filter(np.pad(tail, (0, n - len(t))), hi=4000)[: len(t)]
        ir /= np.sqrt(np.sum(ir ** 2)) or 1
        wetsig = np.fft.irfft(np.fft.rfft(ch) * np.fft.rfft(ir), n)
        out.append(ch * (1 - wet) + wetsig * wet * 1.4)
    return out[0], out[1]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out")
    ap.add_argument("--style", required=True, choices=sorted(STYLES))
    ap.add_argument("--sa", type=float, default=None, help="tonic in Hz (default: one of the style's keys)")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--seconds", type=float, default=60.0)
    a = ap.parse_args()
    out = Path(a.out)
    if out.exists():
        raise SystemExit(f"{out} already exists (never overwrite; use another --seed or name)")
    keys = STYLES[a.style]["keys"]
    sa = a.sa if a.sa else keys[a.seed % len(keys)]
    L, R, scale_name, bpm = compose(a.style, sa, a.seed, a.seconds)
    L, R = reverb(L, R, seed=a.seed)
    L, R = fft_filter(L, lo=40, hi=3200), fft_filter(R, lo=40, hi=3200)
    stereo = np.stack([L, R], axis=1)
    stereo *= 0.708 / (np.abs(stereo).max() or 1)  # about -3 dBFS
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, stereo.astype(np.float32), SR, subtype="PCM_16")
    print(f"{out.as_posix()}: {a.style}, {scale_name} scale, tonic {sa:g} Hz, {bpm:.0f} bpm, {a.seconds:g}s loop, seed {a.seed}, 48 kHz stereo")


if __name__ == "__main__":
    main()
