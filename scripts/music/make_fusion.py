"""A mood-following Indian classical fusion score for one video (owner, 2026-11-30): sitar and tabla lead,
a continuous piano, a synth pad and a tanpura-like drone underneath. Each storyboard scene has a mood and the
music changes with it on the scene cuts:

    tension   slow bending sitar notes, a low piano ostinato, bayan (bass drum) pulses, the synth swelling
    action    vigorous: fast tabla (16ths, tirakita rolls, a tihai landing on the next cut), sitar jhala and taans
    sorrow    classical sitar alap: slow phrases with meend (glides) and andolan, sparse piano, no tabla
    gravity   low sitar phrases, deep bayan strokes with pitch glides, low piano octaves, the drone forward
    calm      gentle piano arpeggio, the drone, an occasional sitar phrase
    resolve   the piano motif returns, a soft keherwa, the sitar phrase lands on Sa; a final tihai

    .venv/Scripts/python.exe scripts/music/make_fusion.py <out.wav> --storyboard <storyboard.json>
        --moods <moods.json> [--raga shivaranjani] [--key C#] [--bpm 80] [--seed 1] [--keep-midi]

moods.json: {"moods": {"<scene id>": "<mood>", ...}, "hits": ["<scene id>", ...]} (a deep hit at those scenes'
start; a riser leads into a hit that opens an action scene). Scenes without a mood keep the one before. The
piece lasts the video plus a few seconds; use the voiced storyboard once the voice has run (exact timings).

Sitar, piano, synth pad and drone are General MIDI instruments of the GeneralUser GS soundfont (licensed for
commercial music) played by FluidSynth, as in make_score.py; the tabla strokes (dayan na/tin/te, bayan ge with
its pitch glide, ka) and the hits are synthesized here in code. The composition is ours. Ragas: those of the
Ramayan series in make_score.py (never Bhairav, owner 2026-11-28). Never overwrites a file.
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_score import KEYS, MODES, SF2, SR, Song, fft_eq, fluidsynth  # noqa: E402

RAGAS = ["shivaranjani", "yaman", "bhupali", "desh", "hamsadhwani"]
MOODS = {"calm": 0.3, "sorrow": 0.35, "resolve": 0.45, "tension": 0.6, "gravity": 0.6, "action": 1.0}
CH = {"sitar": 0, "jhala": 1, "piano": 2, "pad": 3, "swell": 4, "tanpura": 5, "pianoL": 6}


class FSong(Song):
    def bend(self, ch: int, beat: float, semis: float, rng: float = 2.0) -> None:
        v = int(round(8192 + max(-1.0, min(1.0, semis / rng)) * 8191))
        v = max(0, min(16383, v))
        self._add(ch, beat, 1, bytes([0xE0 | ch, v & 0x7F, (v >> 7) & 0x7F]))


class Raga:
    def __init__(self, name: str, tonic: int):
        self.steps, self.tonic = MODES[name], tonic
        self.n = len(self.steps)

    def p(self, idx: int, octave: int = 0) -> int:
        o, d = divmod(idx, self.n)
        return self.tonic + 12 * (o + octave) + self.steps[d]


# ---------- the score (MIDI) ----------
def sitar_note(song: FSong, ch: int, pitch: int, b: float, dur: float, vel: int, glide_from: int | None, bpm: float,
               andolan: bool = False) -> None:
    """A plucked sitar note; meend: it glides in from glide_from (within 2 semitones) or from a semitone below."""
    if glide_from is not None and 0 < abs(glide_from - pitch) <= 2:
        start = float(glide_from - pitch)
    elif glide_from is not None and np.random.random() < 0.35:
        start = -1.0
    else:
        start = 0.0
    song.bend(ch, b - 0.01, start)
    song.note(ch, pitch, b, dur, vel)
    if start:
        steps = 6
        for i in range(1, steps + 1):  # the glide, over about a third of a beat
            song.bend(ch, b + 0.35 * i / steps, start * (1 - i / steps))
    if andolan and dur > 1.5:  # a slow, small oscillation on a held note
        per_beat = 2.2 * 60 / bpm
        k, t = 0, b + 0.6
        while t < b + dur - 0.2:
            song.bend(ch, t, 0.22 * math.sin(2 * math.pi * per_beat * (t - b - 0.6)))
            t += 0.08
            k += 1
        song.bend(ch, b + dur - 0.1, 0.0)


PH_SORROW = [[0, 1, 2, 1, 0, -1, 0], [2, 3, 2, 1, 0], [-1, 0, 1, 2, 3, 2, 1, 0], [3, 4, 5, 4, 3, 2, 1, 2],
             [2, 1, 0, -1, -2, -1, 0], [0, 2, 3, 4, 3, 2]]
PH_RESOLVE = [[3, 4, 5, 4, 3, 2, 1, 0], [2, 3, 2, 1, 0]]
MOTIF = [2, 1, 0, -1]  # the piano's recurring figure (descending), heard in tension, calm and resolve


def write_alap(song, rg, rng, b0, b1, bpm, octave=0, vel=78, phrases=PH_SORROW, last_long=True):
    b, prev = b0 + 0.25, None
    while b < b1 - 1.5:
        ph = phrases[int(rng.integers(len(phrases)))]
        for k, idx in enumerate(ph):
            last = k == len(ph) - 1
            d = float(rng.uniform(2.5, 3.5)) if (last and last_long) else float(rng.choice([0.75, 1.0, 1.0, 1.5]))
            if b + d > b1 - 0.25:
                d = max(0.5, b1 - 0.25 - b)
            pitch = rg.p(idx, octave)
            sitar_note(song, CH["sitar"], pitch, b, d * 0.98, vel + int(rng.integers(-6, 7)), prev, bpm, andolan=last)
            prev, b = pitch, b + d
            if b >= b1 - 0.5:
                break
        b += float(rng.choice([0.5, 1.0, 1.5]))
        prev = None


def write_segment(song, rg, rng, mood, b0, b1, bpm, inten, nxt):
    bars = max(1, int((b1 - b0) // 4))
    # ---- the synth pad (always) and the swell (tension, action, gravity)
    voicing = {"sorrow": [0, 2, 3], "calm": [0, 3, 5], "tension": [0, 3, 6], "action": [0, 3, 5], "gravity": [-5, -2, 0],
               "resolve": [0, 3, 4]}[mood]
    for idx in voicing:
        song.note(CH["pad"], rg.p(idx, -1), b0, b1 - b0 + 0.05, 58)
    song.cc(CH["pad"], b0, 11, 45 + 60 * inten)
    if mood in ("tension", "action", "gravity"):
        for idx in (0, 3):
            song.note(CH["swell"], rg.p(idx, -2), b0, b1 - b0 + 0.05, 60)
        song.ramp(CH["swell"], b0, b1, 25, 25 + 95 * inten)
    # ---- tanpura-like drone: P S' S' S, one pluck a beat (not under action, where the jhala rings)
    if mood != "action":
        cycle = [rg.p(3, -1), rg.p(0), rg.p(0), rg.p(0, -1)]
        b, k = b0, 0
        while b < b1 - 0.01:
            song.note(CH["tanpura"], cycle[k % 4], b, 1.9, 36 + int(rng.integers(0, 6)))
            b, k = b + 1.0, k + 1
    # ---- piano (continuous)
    b = b0
    if mood == "sorrow":
        while b < b1 - 0.01:
            song.note(CH["pianoL"], rg.p(0, -2), b, 3.8, 46)
            for j, idx in enumerate([0, 2, 3]):
                if b + 1 + j < b1:
                    song.note(CH["piano"], rg.p(idx, -1), b + 1 + j, 1.6, 38 + int(rng.integers(0, 6)))
            b += 4
    elif mood == "calm":
        pat = [0, 3, 5, 2]
        while b < b1 - 0.01:
            song.note(CH["piano"], rg.p(pat[int((b - b0) * 2) % 4], -1), b, 0.9, 42)
            b += 0.5
    elif mood == "tension":
        k = 0
        while b < b1 - 0.01:
            frac = (b - b0) / max(1e-6, b1 - b0)
            song.note(CH["piano"], rg.p(MOTIF[k % 4], -1), b, 0.45, int(48 + 34 * frac))
            if k % 8 == 0:
                song.note(CH["pianoL"], rg.p(0, -2), b, 3.8, int(52 + 30 * frac))
            b, k = b + 0.5, k + 1
    elif mood == "action":
        k = 0
        while b < b1 - 0.01:
            acc = 22 if k % 4 == 0 else 0
            song.note(CH["pianoL"], rg.p(0, -2), b, 0.22, 78 + acc)
            song.note(CH["pianoL"], rg.p(0, -1), b, 0.22, 66 + acc)
            if k % 8 == 0:
                for idx in (0, 3, 5):
                    song.note(CH["piano"], rg.p(idx, -1), b, 1.8, 84)
            b, k = b + 0.5, k + 1
    elif mood == "gravity":
        line = [0, -1, -2, 0]
        k = 0
        while b < b1 - 0.01:
            song.note(CH["pianoL"], rg.p(line[k % 4], -2), b, 3.9, 74)
            song.note(CH["pianoL"], rg.p(line[k % 4], -1), b, 3.9, 60)
            b, k = b + 4, k + 1
    elif mood == "resolve":
        k = 0
        while b < b1 - 0.01:
            song.note(CH["piano"], rg.p(MOTIF[k % 4]), b, 0.9, 50 - (6 if k % 4 else 0))
            if k % 8 == 0:
                song.note(CH["pianoL"], rg.p(0, -2), b, 3.9, 50)
            b, k = b + 0.5, k + 1
    # ---- sitar
    if mood == "sorrow":
        write_alap(song, rg, rng, b0, b1, bpm, octave=0, vel=80)
    elif mood == "calm":
        write_alap(song, rg, rng, b0 + 1, b1, bpm, octave=0, vel=66, phrases=PH_SORROW[:2])
    elif mood == "gravity":
        write_alap(song, rg, rng, b0, b1, bpm, octave=-1, vel=86, phrases=PH_SORROW)
    elif mood == "resolve":
        write_alap(song, rg, rng, b0 + 0.5, b1, bpm, octave=0, vel=74, phrases=PH_RESOLVE)
    elif mood == "tension":
        rise = [0, 2, 1, 3, 2, 4, 3, 5]
        prev = None
        for bar in range(bars):
            bb = b0 + 4 * bar
            pitch = rg.p(rise[bar % len(rise)])
            sitar_note(song, CH["sitar"], pitch, bb + 0.25, 2.6, 78 + 3 * bar, prev, bpm, andolan=True)
            song.note(CH["jhala"], rg.p(5), bb + 3.0, 0.4, 48 + 4 * bar)
            prev = pitch
    elif mood == "action":
        k, melody = 0, [0, 1, 2, 3, 4, 3, 2, 1]
        b = b0
        while b < b1 - 0.01:  # jhala: a melody stroke and three chikari strokes on each beat
            frac = (b - b0) / max(1e-6, b1 - b0)
            m = rg.p(melody[(k // 1) % len(melody)])
            song.note(CH["jhala"], m, b, 0.24, int(98 + 18 * frac))
            for j, cp in enumerate((rg.p(5), rg.p(3), rg.p(5))):
                song.note(CH["jhala"], cp, b + 0.25 * (j + 1), 0.22, int(70 + 25 * frac) + (6 if j == 1 else 0))
            b, k = b + 1, k + 1
        for bar in range(0, bars, 2):  # a fast taan every two bars: up two octaves and back, in 16ths
            tb = b0 + 4 * bar + 2
            run = list(range(0, 2 * rg.n + 1)) + list(range(2 * rg.n - 1, -1, -1))
            for j, idx in enumerate(run[:16]):
                if tb + 0.25 * j < b1 - 0.1:
                    song.note(CH["sitar"], rg.p(idx), tb + 0.25 * j, 0.24, 104 + (8 if j % 4 == 0 else 0))


# ---------- tabla and hits (synthesized) ----------
def _t(d):
    return np.arange(int(d * SR)) / SR


def _click(amp, d=0.004):
    t = _t(0.03)
    n = np.random.standard_normal(len(t)) * np.exp(-t / d)
    return amp * np.diff(n, prepend=0)


def _modes(f, amps, decays, dur, glide=None):
    t = _t(dur)
    out = np.zeros_like(t)
    for k, (a, d) in enumerate(zip(amps, decays)):
        fk = f * (k + 1)
        inst = fk * (glide(t) if glide else 1.0)
        ph = 2 * np.pi * np.cumsum(inst * np.ones_like(t)) / SR
        out += a * np.exp(-t / d) * np.sin(ph)
    return out


def _lp_noise(dur, d, smooth=40):
    t = _t(dur)
    n = np.random.standard_normal(len(t))
    k = np.ones(smooth) / smooth
    return np.convolve(n, k, mode="same") * np.exp(-t / d)


def _mix(a, b):
    n = max(len(a), len(b))
    return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))


SAMPLES = Path(__file__).resolve().parents[2] / "models" / "samples" / "tabla-deolekar" / "wav"
TABLA_CREDIT = ('Tabla samples: "Tabla strokes dataset" by Subodh Deolekar (Zenodo, DOI 10.5281/zenodo.4327350), '
                "CC BY 4.0.")
# bol -> (sample labels in the dataset, gain); labels mapped by measuring them (bass share, pitch, decay):
# Ge/Ka bayan; Dh/Da = dha (Na + Ge); Di = dhi; Na bright ring; N long ring; Tin; T/Ta/Ti/Tr dry dayan
SAMPLE_MAP = {
    "dha": (["Dh", "Da"], 1.0), "dhin": (["Di"], .8), "dhi": (["Di"], .7), "ge": (["Ge"], .95), "ge_lo": (["Ge"], .9),
    "ka": (["Ka"], .7), "na": (["Na", "N"], .72), "tin": (["Tin"], .65), "te": (["T", "Ta"], .55), "ti": (["Ti", "Tr"], .5),
}


class SampledTabla:
    """Real tabla: the CC BY "Tabla strokes dataset" (tuned to C#), one random take of 50 per hit, at 48 kHz."""

    def __init__(self, folder: Path, rng: np.random.Generator):
        self.rng, self.takes = rng, {}
        for bol, (labels, gain) in SAMPLE_MAP.items():
            arrs = []
            for lab in labels:
                for p in sorted(folder.glob(f"{lab}_Test*.wav")):
                    x, sr = sf.read(str(p), dtype="float64", always_2d=True)
                    if x.shape[1] == 1:
                        x = np.repeat(x, 2, axis=1)
                    a = np.abs(x).max(axis=1)
                    if not len(a) or a.max() <= 0:
                        continue
                    i0 = max(0, int(np.argmax(a > a.max() * .08)) - int(.002 * sr))  # trim the lead-in silence
                    x = x[i0:]
                    rate = 0.9 if bol == "ge_lo" else 1.0  # a lower, longer bayan for the deep strokes
                    n_out = int(len(x) * SR / sr / rate)
                    src = np.linspace(0, len(x) - 1, n_out)
                    y = np.stack([np.interp(src, np.arange(len(x)), x[:, c]) for c in range(2)], axis=1)
                    fade = min(len(y), int(.01 * SR))
                    y[-fade:] *= np.linspace(1, 0, fade)[:, None]
                    arrs.append(gain * y / np.abs(y).max())
            if arrs:
                self.takes[bol] = arrs
        missing = set(SAMPLE_MAP) - set(self.takes)
        if missing:
            raise SystemExit(f"tabla samples missing for {', '.join(sorted(missing))} in {folder}")

    def render(self, events, seconds) -> np.ndarray:
        out = np.zeros((int(seconds * SR) + SR * 2, 2))
        for t, stroke, vel in events:
            stroke = {"ta": "na"}.get(stroke, stroke)
            takes = self.takes[stroke]
            y = takes[int(self.rng.integers(len(takes)))]
            i = int(max(0, t + self.rng.uniform(-.005, .005)) * SR)
            j = min(len(out), i + len(y))
            out[i:j] += vel * y[: j - i]
        return out[: int(seconds * SR)]


class Tabla:
    """Strokes as mono arrays: dayan (right, tuned to Sa) and bayan (left, low, with a pitch glide)."""

    def __init__(self, sa_hz: float):
        f = sa_hz
        dayan = {
            "na": _mix(_modes(f, [1, .55, .4, .25, .15], [.32, .2, .14, .1, .07], .6), _click(.25)),
            "tin": _mix(_modes(f, [1, .3, .15], [.55, .28, .14], .8), _click(.08)),
            "te": _mix(_modes(f, [.55, .4, .3], [.045, .035, .025], .12), _click(.35)),
        }
        bayan = {
            "ge": _mix(_modes(92, [1, .35, .1], [.55, .32, .18], 1.0, glide=lambda t: 1 + .16 * (1 - np.exp(-t / .09))),
                       .35 * _lp_noise(.08, .02)),
            "ge_lo": _modes(80, [1, .3], [.7, .35], 1.2, glide=lambda t: 1 - .1 * (1 - np.exp(-t / .25))),
            "ka": _mix(.6 * _lp_noise(.07, .015, smooth=8), _modes(150, [.5], [.03], .08)),
        }
        self.s = {
            "na": (dayan["na"], None), "tin": (dayan["tin"], None), "te": (dayan["te"], None), "ti": (dayan["te"] * .8, None),
            "ge": (None, bayan["ge"]), "ge_lo": (None, bayan["ge_lo"]), "ka": (None, bayan["ka"]),
            "dha": (dayan["na"], bayan["ge"]), "dhin": (dayan["tin"], bayan["ge"]), "dhi": (dayan["tin"] * .8, bayan["ge"] * .8),
        }

    def render(self, events, seconds) -> np.ndarray:
        out = np.zeros((int(seconds * SR) + SR * 2, 2))
        for t, stroke, vel in events:
            r, l = self.s[stroke]
            i = int(max(0, t + np.random.uniform(-.006, .006)) * SR)
            for arr, (gl, gr) in ((r, (.38, .62)), (l, (.62, .38))):
                if arr is None:
                    continue
                j = min(len(out), i + len(arr))
                out[i:j, 0] += gl * vel * arr[: j - i]
                out[i:j, 1] += gr * vel * arr[: j - i]
        # a small room
        ir_t = _t(.9)
        ir = np.random.standard_normal(len(ir_t)) * np.exp(-ir_t / .28) * .02
        for c in range(2):
            wet = np.fft.irfft(np.fft.rfft(out[:, c], len(out) + len(ir)) * np.fft.rfft(ir, len(out) + len(ir)))[: len(out)]
            out[:, c] += .18 * wet / (np.abs(wet).max() or 1) * (np.abs(out[:, c]).max() or 1)
        return out[: int(seconds * SR)]


def tabla_events(mood, s0, s1, beat, inten, rng, is_last):
    """(seconds, stroke, velocity) for one mood segment, on a grid of `beat` seconds."""
    ev = []
    n16 = int(round((s1 - s0) / (beat / 4)))
    at = lambda k: s0 + k * beat / 4  # noqa: E731
    if mood == "action":
        grooves = [["dha", "te", "te", "ka"], ["ta", "ka", "dhi", "na"], ["dha", "ti", "dha", "ge"], ["na", "ka", "dhin", "na"]]
        grooves = [[x if x != "ta" else "na" for x in g] for g in grooves]
        end_tihai = n16 - 11
        for k in range(n16):
            if k >= end_tihai:
                break
            bar16 = k % 16
            g = grooves[(k // 4) % len(grooves)]
            stroke = g[k % 4]
            vel = .75 + .25 * (k / max(1, n16)) + (.12 if bar16 == 0 else 0)
            if (k // 16) % 2 == 1 and bar16 >= 12:  # a tirakita roll into each second bar line
                for j, st in enumerate(["ti", "te", "ka", "na"]):
                    ev.append((at(k) + j * beat / 16, st, .7 + .05 * j))
                continue
            ev.append((at(k), stroke, min(1.1, vel)))
        for rep in range(3):  # tihai: dha ti dha, three times, the last dha on the next cut
            for j, st in enumerate(["dha", "ti", "dha"]):
                ev.append((at(end_tihai + 4 * rep + j), st, 1.05 if j != 1 else .7))
    elif mood == "tension":
        # a slow, quiet theka that grows: bayan on 1 and 3, dayan strokes between (the tabla is present, not loud)
        for k in range(0, n16, 2):
            frac = k / max(1, n16)
            pos = (k // 2) % 8
            if pos == 0:
                ev.append((at(k), "ge", .5 + .4 * frac))
            elif pos == 4:
                ev.append((at(k), "ge_lo", .45 + .4 * frac))
            elif pos in (3, 7):
                ev.append((at(k), "na", .28 + .35 * frac))
            elif pos in (2, 6) and frac > .35:
                ev.append((at(k), "ti", .2 + .3 * frac))
        if n16 > 16:  # a building roll in the last beat
            for j in range(8):
                ev.append((at(n16 - 4) + j * beat / 8, "te" if j % 2 else "ka", .35 + .07 * j))
    elif mood == "gravity":
        for k in range(0, n16, 16):
            ev.append((at(k), "dha", .9))
            if k + 8 < n16:
                ev.append((at(k + 8), "ge_lo", .85))
            if k + 12 < n16 and rng.random() < .5:
                ev.append((at(k + 12), "ka", .5))
    elif mood == "resolve":
        theka = ["dha", "ge", "na", "ti", "na", "ka", "dhi", "na"]  # keherwa, in eighths
        for k in range(0, n16, 2):
            ev.append((at(k), theka[(k // 2) % 8], .42 + (.12 if (k // 2) % 8 == 0 else 0)))
        if is_last:
            pass
    elif mood in ("sorrow", "calm"):
        if n16 > 8:
            ev.append((at(0), "ge_lo", .3))
    return ev


def boom(sec):
    t = _t(sec)
    f = 38 + 22 * np.exp(-t / .12)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .9)
    return body + .5 * _lp_noise(sec, .12, smooth=60)[: len(t)]


def riser(sec):
    t = _t(sec)
    n = np.random.standard_normal(len(t))
    out, acc = np.zeros_like(n), 0.0
    for i in range(len(n)):  # a one-pole low-pass that opens as it rises
        a = .02 + .5 * (t[i] / sec) ** 2
        acc += a * (n[i] - acc)
        out[i] = acc
    return out * (t / sec) ** 2.2


# ---------- timeline ----------
def scenes_of(path: Path):
    sb = json.loads(path.read_text(encoding="utf-8"))
    t, out = 0.0, []
    for s in sb.get("scenes", []):
        d = float(s.get("durationSec", 0))
        out.append((s["id"], t, t + d))
        t += d
    return out, t


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out")
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--moods", required=True)
    ap.add_argument("--raga", default="shivaranjani", choices=RAGAS)
    ap.add_argument("--key", default="C#", choices=sorted(KEYS))
    ap.add_argument("--bpm", type=float, default=80)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--tail", type=float, default=5.0)
    ap.add_argument("--tabla", default="samples", choices=["samples", "synth"],
                    help="real tabla recordings (models/samples/tabla-deolekar, CC BY 4.0, credit needed) or the synthesized strokes")
    ap.add_argument("--keep-midi", action="store_true")
    a = ap.parse_args()
    out = Path(a.out)
    if out.exists():
        raise SystemExit(f"{out} already exists (never overwrite; use another --seed or name)")
    if not SF2.exists():
        raise SystemExit(f"soundfont missing: {SF2}")
    scenes, video = scenes_of(Path(a.storyboard))
    md = json.loads(Path(a.moods).read_text(encoding="utf-8"))
    moods, hits = md.get("moods", {}), set(md.get("hits", []))
    bad = {m for m in moods.values() if m not in MOODS}
    if bad:
        raise SystemExit(f"unknown mood(s) {', '.join(sorted(bad))}; moods: {', '.join(MOODS)}")
    unknown = [s for s in list(moods) + list(hits) if s not in {x[0] for x in scenes}]
    if unknown:
        raise SystemExit(f"no such scene(s) in {a.storyboard}: {', '.join(unknown)}")
    np.random.seed(a.seed)
    rng = np.random.default_rng(a.seed)
    bpm, beat = a.bpm, 60 / a.bpm
    seconds = round(video + a.tail, 2)
    to_b = lambda s: round(s / beat * 4) / 4  # noqa: E731  (16th grid)

    # merge scenes into mood segments
    segs, cur = [], "calm"
    for sid, s0, s1 in scenes:
        cur = moods.get(sid, cur)
        if segs and segs[-1][0] == cur:
            segs[-1][2] = s1
        else:
            segs.append([cur, s0, s1])
    segs[-1][2] = seconds - 1.0  # the last mood carries into the tail

    song = FSong(bpm)
    song.program(CH["sitar"], 104, pan=70, reverb=70, volume=110)
    song.program(CH["jhala"], 104, pan=60, reverb=55, volume=96)
    song.program(CH["piano"], 0, pan=48, reverb=80, volume=88)
    song.program(CH["pianoL"], 0, pan=52, reverb=80, volume=92)
    song.program(CH["pad"], 89, pan=40, reverb=110, volume=74)
    song.program(CH["swell"], 95, pan=88, reverb=110, volume=82)
    song.program(CH["tanpura"], 104, pan=30, reverb=90, volume=70)
    rg = Raga(a.raga, KEYS[a.key] + 12)  # Sa for the sitar around C#4

    tab_ev = []
    for i, (mood, s0, s1) in enumerate(segs):
        nxt = segs[i + 1][0] if i + 1 < len(segs) else None
        b0, b1 = to_b(s0), to_b(s1)
        write_segment(song, rg, rng, mood, b0, b1, bpm, MOODS[mood], nxt)
        tab_ev += tabla_events(mood, b0 * beat, b1 * beat, beat, MOODS[mood], rng, i == len(segs) - 1)
    # the ending: Sa rings in sitar, pad and drone; a last dha
    fin = to_b(seconds - 1.0)
    song.note(CH["sitar"], rg.p(0), fin, 3.5, 86)
    song.note(CH["pianoL"], rg.p(0, -2), fin, 3.5, 60)
    for idx in (0, 3, 5):
        song.note(CH["pad"], rg.p(idx, -1), fin, 3.5, 52)
    tab_ev.append((fin * beat, "dha", 1.0))

    # render the instruments
    with tempfile.TemporaryDirectory() as td:
        mid, raw = Path(td) / "score.mid", Path(td) / "raw.wav"
        song.write(mid, fin + 6)
        cmd = [str(fluidsynth()), "-ni", "-q", "-F", str(raw), "-r", str(SR), "-g", "0.45",
               "-o", "synth.reverb.active=1", "-o", "synth.reverb.room-size=0.7", "-o", "synth.reverb.damp=0.35",
               "-o", "synth.reverb.width=0.9", "-o", "synth.reverb.level=0.6", "-o", "synth.chorus.active=0", str(SF2), str(mid)]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0 or not raw.exists():
            raise SystemExit(f"FluidSynth failed ({r.returncode}): {r.stderr.strip() or r.stdout.strip()}")
        inst, sr = sf.read(str(raw), dtype="float32", always_2d=True)
        if a.keep_midi:
            out.with_suffix(".mid").parent.mkdir(parents=True, exist_ok=True)
            out.with_suffix(".mid").write_bytes(mid.read_bytes())
    n = int(seconds * SR)
    inst = inst[:n] if len(inst) >= n else np.pad(inst, ((0, n - len(inst)), (0, 0)))
    inst = inst.astype(np.float64) / (np.abs(inst).max() or 1) * .6

    sa_hz = 440 * 2 ** ((rg.p(0) - 69) / 12)
    use_samples = a.tabla == "samples"
    if use_samples and not SAMPLES.is_dir():
        raise SystemExit(f"--tabla samples: {SAMPLES} not found (models/samples/tabla-deolekar/LICENSE.md says where they come from)")
    if use_samples and a.key != "C#":
        print(f"note: the tabla samples are tuned to C#; with --key {a.key} the tabla's Sa will not match the raga's Sa")
    tabla = (SampledTabla(SAMPLES, rng) if use_samples else Tabla(sa_hz)).render(tab_ev, seconds)
    tabla = tabla / (np.abs(tabla).max() or 1) * (.8 if use_samples else .55)

    fx = np.zeros((n, 2))
    hit_at = []
    for sid, s0, s1 in scenes:
        if sid not in hits:
            continue
        i = int(s0 * SR)
        bm = boom(2.2) * .7
        j = min(n, i + len(bm))
        fx[i:j] += bm[: j - i, None]
        if moods.get(sid) == "action" and s0 > 1.6:
            rs = riser(1.5) * .25
            k = int((s0 - 1.5) * SR)
            fx[k:k + len(rs)] += rs[:, None]
        hit_at.append(round(s0, 2))

    mix = inst + tabla + fx
    # gentle level shaping: a slow gain (about 2:1 around the piece's average) so the quiet sorrow passages stay
    # audible under the voice and the action does not jump out; the moods keep their contrast (about half of it)
    def moving_avg(x, w):  # a centred running mean (cumulative sums: fast on long signals)
        c = np.concatenate([[0.0], np.cumsum(x)])
        i = np.arange(len(x))
        lo, hi = np.clip(i - w // 2, 0, len(x)), np.clip(i + w // 2 + 1, 0, len(x))
        return (c[hi] - c[lo]) / np.maximum(1, hi - lo)
    env_p = moving_avg(np.mean(mix ** 2, axis=1), int(1.5 * SR))
    ref = float(np.mean(env_p)) or 1e-9
    gain = np.clip((ref / np.maximum(env_p, 1e-12)) ** 0.25, 0.6, 2.2)
    gain = moving_avg(gain, int(0.8 * SR))
    mix = mix * gain[:, None]
    L, R = fft_eq(mix[:, 0]), fft_eq(mix[:, 1])
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.25) * np.minimum(1, (seconds - t) / 3.0)
    stereo = np.stack([L * env, R * env], axis=1)
    stereo *= 0.708 / (np.abs(stereo).max() or 1)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, stereo.astype(np.float32), SR, subtype="PCM_16")

    rms = lambda x: 20 * math.log10(max(1e-9, float(np.sqrt(np.mean(x ** 2)))))  # noqa: E731
    seg_info = [{"mood": m, "from": round(s0, 1), "to": round(s1, 1),
                 "rms_dbfs": round(rms(stereo[int(s0 * SR):int(s1 * SR)]), 1)} for (m, s0, s1) in segs]
    side = {"file": out.name, "style": "fusion", "raga": a.raga, "key": a.key, "bpm": bpm, "seed": a.seed, "seconds": seconds,
            "storyboard": a.storyboard, "moods": a.moods, "segments": seg_info, "hits": hit_at,
            "rms_dbfs": round(rms(stereo), 1), "tabla": a.tabla,
            "license": ("Composed in code by scripts/music/make_fusion.py (ours); sitar, piano, synth pad and drone played with "
                        "the GeneralUser GS v2.0.3 soundfont by S. Christian Collins, licensed for commercial music "
                        "(models/soundfonts/GeneralUser-GS-LICENSE.txt), rendered with FluidSynth 2.6.2 (LGPL); "
                        + (f"{TABLA_CREDIT} " if use_samples else "tabla synthesized in code; ") + "hits synthesized in code."),
            # CC BY needs this line in the video's descriptions (/publish copies it)
            "credit": TABLA_CREDIT if use_samples else None}
    out.with_suffix(".json").write_text(json.dumps(side, indent=2) + "\n", encoding="utf-8")
    print(f"{out.as_posix()}: fusion, {a.raga} in {a.key}, {bpm:g} bpm, {seconds:g}s, seed {a.seed}; level {side['rms_dbfs']} dBFS RMS")
    for s in seg_info:
        print(f"  {s['from']:>5}-{s['to']:<5}s  {s['mood']:<8} {s['rms_dbfs']} dBFS")


if __name__ == "__main__":
    main()
