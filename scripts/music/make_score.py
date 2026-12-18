"""A video's score, composed in code and played by real instrument samples (FluidSynth + a soundfont).

    .venv/Scripts/python.exe scripts/music/make_score.py <out.wav> --style norse
        [--storyboard storyboards/<slug>.storyboard.json] [--climax <scene-id>] [--climax-scenes 2]
        [--seconds 60] [--seed 7] [--key D] [--bpm 72] [--mode yaman] [--keep-midi]

What it writes: one through-composed piece (not a loop) with a theme and its variations, chords,
a bass and drone, an ostinato, percussion and, at the climax, brass and choir, in six sections that
follow the story: intro (the hook, sparse) -> A (the setup, the theme) -> B (rising, the ostinato
enters) -> climax (full) -> resolve (the theme again, softly) -> coda (the verdict, quiet). With
--storyboard the piece is as long as the video plus a few seconds and the sections change on scene
cuts; --climax names the scene where the climax starts and --climax-scenes how many scenes it lasts.
Without them the climax sits at about two thirds.

Styles (instruments and modes that suggest each tradition; an evocation, not a reconstruction):
    norse     fiddle theme (cello in the intro), choir and slow strings, contrabass drone, pizzicato
              ostinato, taiko heartbeat and timpani, French horn at the climax; Aeolian or Dorian
    greek     oboe (aulos) theme, pan flute, harp (lyre) arpeggios, strings, frame drums; Dorian,
              Phrygian or Mixolydian
    hindu     flute (bansuri) theme, sitar drone plucks and fills, slow strings, hand drums; Kafi,
              Yaman or Bhairav
    ramayan   the Ramayan series: sitar intro, bansuri theme, santoor ostinato, slow strings and soft
              choir, hand drums, horn at the climax; Yaman, Bhupali, Desh, Shivaranjani or Hamsadhwani
    egyptian  shanai (mizmar) theme, nylon guitar (oud) ostinato, strings, doum-tek drums; Hijaz
              or Phrygian
    japanese  shakuhachi theme, koto arpeggios, soft strings, taiko and wood block; In or Hirajoshi
    celtic    whistle and fiddle theme, harp, strings, bodhran; Dorian or Mixolydian
    slavic    dark folk (owner, 2026-12-10: the forest beings are mysterious, not cheerful): harp (gusli)
              intro, breathy pan-flute theme, slow strings, low wordless choir, contrabass drone,
              creeping pizzicato, a low taiko heartbeat and timpani at the climax, no horn; Aeolian,
              Phrygian or harmonic minor, 56-64 bpm

--seed picks the mode, key, theme, rhythms and chords, so every seed is a different piece.
The score is written as MIDI and played by tools/fluidsynth (v2.6.2, LGPL) through
models/soundfonts/GeneralUser-GS.sf2 (GeneralUser GS v2.0.3 by S. Christian Collins; its licence
allows commercial music, see GeneralUser-GS-LICENSE.txt there). The composition is ours. A sidecar
<out>.json records the settings and the licence line for the storyboard's music notes.

Output: 48 kHz, 16-bit stereo WAV, peak about -3 dBFS, with a gentle dip around 1.5-4 kHz to leave
room for the voice. Never overwrites a file.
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

ROOT = Path(__file__).resolve().parents[2]
SF2 = ROOT / "models" / "soundfonts" / "GeneralUser-GS.sf2"
SR = 48000
TPQ = 480

MODES = {
    "aeolian": [0, 2, 3, 5, 7, 8, 10], "dorian": [0, 2, 3, 5, 7, 9, 10], "phrygian": [0, 1, 3, 5, 7, 8, 10],
    "mixolydian": [0, 2, 4, 5, 7, 9, 10], "kafi": [0, 2, 3, 5, 7, 9, 10], "yaman": [0, 2, 4, 6, 7, 9, 11],
    "bhairav": [0, 1, 4, 5, 7, 8, 11], "hijaz": [0, 1, 4, 5, 7, 8, 10],
    # ragas for the Ramayan series (owner, 2026-11-28: no Bhairav), as their swaras on the tonic Sa
    "bhupali": [0, 2, 4, 7, 9], "desh": [0, 2, 4, 5, 7, 9, 10], "shivaranjani": [0, 2, 3, 7, 9],
    "hamsadhwani": [0, 2, 4, 7, 11], "charukeshi": [0, 2, 4, 5, 7, 8, 10],
    "in": [0, 1, 5, 7, 8], "hirajoshi": [0, 2, 3, 7, 8],
    # harmonic minor: the raised seventh gives the eerie, old-world pull of East European folk minor
    "harmonic": [0, 2, 3, 5, 7, 8, 11],
}
MAJORISH = {"mixolydian", "yaman", "bhairav", "bhupali", "desh", "hamsadhwani", "charukeshi"}
KEYS = {"C": 48, "C#": 49, "D": 50, "D#": 51, "E": 52, "F": 53, "F#": 54, "G": 55, "G#": 56, "A": 45, "A#": 46, "B": 47}

# General MIDI programs (0-based) as GeneralUser GS maps them. "perc" entries: (where, note, steps, velocity)
# where "ch9" is the drum kit and "taiko"/"timp" are pitched channels; steps are 16ths in a 4/4 bar,
# one list per level: 0 intro, 1 A, 2 B, 3 climax, 4 coda.
STYLES = {
    "norse": {
        "modes": ["aeolian", "dorian"], "keys": ["D", "E", "C"], "bpm": (66, 74),
        "lead": 110, "intro_lead": 42, "pad": 52, "pad2": 49, "drone": 43, "ost": 45, "brass": 60,
        "perc": {
            "taiko": [[(0, 70)], [(0, 92), (3, 60)], [(0, 100), (3, 70), (8, 90), (11, 62)],
                      [(0, 118), (3, 86), (6, 70), (8, 112), (11, 84), (12, 70), (14, 76)], [(0, 64)]],
            "timp": [[], [], [(0, 70)], [(0, 104), (8, 96)], []],
            "ch9": [[], [], [(12, 40, 52), (14, 41, 58)], [(4, 41, 70), (12, 41, 80), (14, 43, 84)], []],
        },
    },
    "greek": {
        "modes": ["dorian", "phrygian", "mixolydian"], "keys": ["D", "E", "A"], "bpm": (78, 88),
        "lead": 68, "intro_lead": 75, "pad": 48, "pad2": 52, "drone": 43, "ost": 46, "brass": 61,
        "perc": {
            "taiko": [[], [], [], [], []],
            "timp": [[], [], [(0, 72)], [(0, 104), (8, 92)], []],
            "ch9": [[(0, 64, 50)], [(0, 64, 74), (6, 63, 52), (8, 64, 66), (12, 63, 56)],
                    [(0, 64, 84), (4, 63, 60), (6, 63, 58), (8, 64, 78), (12, 63, 64), (14, 54, 50)],
                    [(0, 64, 104), (2, 54, 60), (4, 63, 78), (6, 63, 70), (8, 64, 98), (10, 54, 64), (12, 63, 82), (14, 63, 76)],
                    [(0, 64, 50)]],
        },
    },
    "hindu": {
        "modes": ["kafi", "yaman", "bhairav"], "keys": ["C#", "D", "C"], "bpm": (70, 80),
        "lead": 73, "intro_lead": 73, "pad": 49, "pad2": 52, "drone": 104, "ost": 104, "brass": None,
        "perc": {
            "taiko": [[], [], [], [], []],
            "timp": [[], [], [], [(0, 84)], []],
            "ch9": [[(0, 81, 46)], [(0, 64, 72), (3, 62, 50), (6, 60, 56), (8, 64, 66), (10, 61, 52), (14, 60, 50)],
                    [(0, 64, 84), (2, 62, 56), (3, 62, 50), (6, 60, 64), (8, 64, 78), (10, 61, 60), (12, 62, 54), (14, 60, 62)],
                    [(0, 64, 104), (1, 62, 60), (3, 62, 70), (4, 60, 70), (6, 60, 76), (8, 64, 98), (9, 61, 66), (10, 61, 72), (12, 62, 72), (14, 60, 80), (15, 60, 70)],
                    [(0, 81, 44)]],
        },
    },
    # The Ramayan series tune (owner, 2026-11-28): sitar intro, bansuri theme, santoor (dulcimer) ostinato,
    # slow strings and a soft choir, tabla-like hand drums, a horn at the climax; ragas Yaman (serene,
    # devotional), Bhupali (auspicious), Desh (warm longing), Shivaranjani (pathos), Hamsadhwani (bright)
    "ramayan": {
        "modes": ["yaman", "bhupali", "desh", "shivaranjani", "hamsadhwani"], "keys": ["D", "E", "C#"], "bpm": (64, 74),
        "lead": 73, "intro_lead": 104, "pad": 49, "pad2": 52, "drone": 104, "ost": 15, "brass": 60,
        "perc": {
            "taiko": [[], [], [], [], []],
            "timp": [[], [], [], [(0, 88), (8, 76)], []],
            "ch9": [[(0, 81, 40)], [(0, 64, 70), (4, 63, 48), (6, 62, 52), (8, 64, 64), (12, 62, 50)],
                    [(0, 64, 82), (3, 62, 54), (4, 63, 58), (6, 62, 60), (8, 64, 76), (11, 62, 56), (12, 63, 60), (14, 62, 58)],
                    [(0, 64, 100), (2, 62, 62), (3, 62, 66), (4, 63, 72), (6, 62, 74), (8, 64, 96), (10, 62, 68), (11, 63, 66), (12, 62, 76), (14, 63, 78)],
                    [(0, 81, 40)]],
        },
    },
    "egyptian": {
        "modes": ["hijaz", "phrygian"], "keys": ["D", "E", "C"], "bpm": (74, 84),
        "lead": 111, "intro_lead": 68, "pad": 48, "pad2": 52, "drone": 43, "ost": 24, "brass": 60,
        "perc": {
            "taiko": [[], [], [], [], []],
            "timp": [[], [], [], [(0, 100), (8, 90)], []],
            "ch9": [[(0, 64, 56)], [(0, 64, 84), (4, 63, 60), (6, 63, 52), (8, 64, 74), (12, 63, 60)],
                    [(0, 64, 92), (3, 63, 60), (4, 63, 66), (6, 64, 80), (8, 64, 84), (12, 63, 66), (14, 54, 56)],
                    [(0, 64, 110), (2, 54, 66), (3, 63, 76), (4, 63, 80), (6, 64, 96), (8, 64, 104), (10, 54, 70), (12, 63, 82), (14, 63, 80)],
                    [(0, 64, 52)]],
        },
    },
    "japanese": {
        "modes": ["in", "hirajoshi"], "keys": ["D", "E", "A"], "bpm": (60, 68),
        "lead": 77, "intro_lead": 77, "pad": 49, "pad2": 89, "drone": 43, "ost": 107, "brass": None,
        "perc": {
            "taiko": [[(0, 66)], [(0, 88), (8, 60)], [(0, 100), (6, 70), (8, 92), (14, 66)],
                      [(0, 120), (3, 84), (4, 90), (8, 116), (10, 80), (12, 96), (14, 100), (15, 90)], [(0, 60)]],
            "timp": [[], [], [], [], []],
            "ch9": [[], [(4, 76, 46), (12, 76, 42)], [(4, 76, 56), (10, 77, 48), (12, 76, 56)], [(2, 76, 64), (6, 77, 60), (10, 76, 64)], []],
        },
    },
    # dark Slavic folk (owner, 2026-12-10): mysterious, never bright; no brass call, so nothing heroic
    "slavic": {
        "modes": ["aeolian", "phrygian", "harmonic"], "keys": ["D", "C", "E"], "bpm": (56, 64),
        "lead": 75, "intro_lead": 46, "pad": 49, "pad2": 53, "drone": 43, "ost": 45, "brass": None,
        "perc": {
            "taiko": [[], [(0, 58)], [(0, 72), (8, 58)], [(0, 96), (3, 66), (8, 88), (11, 62)], []],
            "timp": [[], [], [], [(0, 92), (8, 80)], []],
            "ch9": [[], [], [], [], []],
        },
    },
    "celtic": {
        "modes": ["dorian", "mixolydian"], "keys": ["D", "G", "A"], "bpm": (84, 96),
        "lead": 78, "intro_lead": 46, "pad": 48, "pad2": 52, "drone": 43, "ost": 46, "brass": 60,
        "perc": {
            "taiko": [[], [], [], [], []],
            "timp": [[], [], [], [(0, 90)], []],
            "ch9": [[(0, 41, 50)], [(0, 41, 78), (6, 43, 50), (8, 41, 66), (12, 43, 54)],
                    [(0, 41, 88), (2, 43, 52), (6, 43, 60), (8, 41, 80), (10, 43, 56), (12, 43, 62), (14, 43, 58)],
                    [(0, 41, 108), (2, 43, 66), (4, 43, 70), (6, 43, 72), (8, 41, 102), (10, 43, 70), (12, 41, 86), (14, 43, 80)],
                    [(0, 41, 46)]],
        },
    },
}

# melody rhythms, two bars each (beats); by density
RHY_SLOW = [[2, 2, 4], [3, 1, 4], [4, 2, 2], [2, 1, 1, 4]]
RHY_MID = [[1, 0.5, 0.5, 1, 1, 2, 2], [1.5, 0.5, 1, 1, 1, 1, 2], [0.5, 0.5, 1, 2, 1, 1, 2], [2, 1, 1, 1.5, 0.5, 2], [1, 1, 1, 1, 3, 1]]
RHY_FAST = [[0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 2], [0.75, 0.25, 1, 1, 1, 0.75, 0.25, 1, 2], [1, 0.5, 0.5, 1, 1, 0.5, 0.5, 1, 2]]


# ---------- MIDI file ----------
def vlq(n: int) -> bytes:
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    return bytes(reversed(out))


class Song:
    """Events in beats; written as a format-1 MIDI file, one track per channel."""

    def __init__(self, bpm: float):
        self.bpm = bpm
        self.ev: dict[int, list[tuple[int, int, bytes]]] = {}

    def _add(self, ch: int, beat: float, order: int, data: bytes) -> None:
        self.ev.setdefault(ch, []).append((max(0, int(round(beat * TPQ))), order, data))

    def program(self, ch: int, prog: int, pan: int = 64, reverb: int = 70, volume: int = 100) -> None:
        self._add(ch, 0, 0, bytes([0xC0 | ch, prog]))
        for ctl, val in ((7, volume), (10, pan), (91, reverb), (93, 0), (11, 100)):
            self._add(ch, 0, 0, bytes([0xB0 | ch, ctl, val]))

    def cc(self, ch: int, beat: float, ctl: int, val: int) -> None:
        self._add(ch, beat, 1, bytes([0xB0 | ch, ctl, max(0, min(127, int(val)))]))

    def ramp(self, ch: int, b0: float, b1: float, v0: float, v1: float, ctl: int = 11) -> None:
        steps = max(1, int((b1 - b0) * 2))
        for i in range(steps + 1):
            self.cc(ch, b0 + (b1 - b0) * i / steps, ctl, v0 + (v1 - v0) * i / steps)

    def note(self, ch: int, pitch: int, beat: float, dur: float, vel: int) -> None:
        if not 0 <= pitch <= 127 or dur <= 0:
            return
        v = max(1, min(127, int(vel)))
        self._add(ch, beat, 2, bytes([0x90 | ch, pitch, v]))
        self._add(ch, beat + dur, 0, bytes([0x80 | ch, pitch, 0]))  # offs sort before ons at the same tick

    def write(self, path: Path, end_beat: float) -> None:
        tracks = []
        tempo = int(60_000_000 / self.bpm)
        t0 = b"\x00\xFF\x51\x03" + tempo.to_bytes(3, "big") + b"\x00\xFF\x58\x04\x04\x02\x18\x08"
        t0 += vlq(int(end_beat * TPQ)) + b"\xFF\x2F\x00"
        tracks.append(t0)
        for ch in sorted(self.ev):
            evs = sorted(self.ev[ch], key=lambda e: (e[0], e[1]))
            body, last = b"", 0
            for tick, _, data in evs:
                body += vlq(tick - last) + data
                last = tick
            body += vlq(max(0, int(end_beat * TPQ) - last)) + b"\xFF\x2F\x00"
            tracks.append(body)
        out = b"MThd" + (6).to_bytes(4, "big") + (1).to_bytes(2, "big") + len(tracks).to_bytes(2, "big") + TPQ.to_bytes(2, "big")
        for t in tracks:
            out += b"MTrk" + len(t).to_bytes(4, "big") + t
        path.write_bytes(out)


# ---------- harmony and melody ----------
class Scale:
    def __init__(self, mode: str, tonic: int):
        self.mode, self.steps, self.tonic = mode, MODES[mode], tonic
        self.n = len(self.steps)

    def pitch(self, idx: int, octave: int = 0) -> int:
        o, d = divmod(idx, self.n)
        return self.tonic + 12 * (o + octave) + self.steps[d]

    def chord(self, deg: int) -> list[int]:
        """Scale indexes of a chord on a degree: a triad in seven-note modes, root-fifth-octave otherwise."""
        if self.n == 7:
            return [deg, deg + 2, deg + 4]
        fifth = min(range(deg, deg + self.n), key=lambda i: abs(self.pitch(i) - self.pitch(deg) - 7))
        return [deg, fifth, deg + self.n]


def progressions(sc: Scale) -> list[list[int]]:
    if sc.n != 7:
        return [[0, 3, 2, 0], [0, 2, 3, 4], [0, 4, 3, 0], [0, 1, 0, 3]]
    if sc.mode in MAJORISH:
        return [[0, 6, 3, 0], [0, 3, 4, 0], [0, 4, 3, 0], [0, 6, 0, 3]]
    base = [[0, 5, 6, 0], [0, 3, 6, 0], [0, 5, 3, 4], [0, 6, 5, 6], [0, 2, 3, 4]]
    if sc.mode in ("phrygian", "hijaz"):
        base.append([0, 1, 0, 6])
    return base


def nearest_chord_idx(idx: int, chord: list[int], n: int) -> int:
    best, bd = idx, 99
    for c in chord:
        for o in range(-3, 4):
            cand = c % n + o * n
            if abs(cand - idx) < bd:
                best, bd = cand, abs(cand - idx)
    return best


def make_theme(rng: np.random.Generator, sc: Scale, chords: list[int], rhythm: list[float]) -> list[tuple[float, float, int]]:
    """Two bars: (beat, duration, scale index; index n is the tonic an octave up). An arch: it rises from
    near the upper tonic to a peak in the middle and falls back, mostly by step, never repeating a
    note more than once in a row, above the chords. Strong beats land on chord tones."""
    n = sc.n
    lo, hi = n - 1, 2 * n + 2
    start = n + int(rng.integers(0, 3))
    peak = start + int(rng.integers(3, 6))
    end = start + int(rng.integers(-1, 2))
    peak_at = rng.uniform(2.5, 5.0)
    notes, b, prev, same = [], 0.0, None, 0
    for d in rhythm:
        # where the arch says this note should be
        if b <= peak_at:
            target = start + (peak - start) * (b / peak_at)
        else:
            target = peak + (end - peak) * ((b - peak_at) / max(0.5, 8 - peak_at))
        idx = int(round(target + rng.choice([-1, 0, 0, 1])))
        if prev is not None and abs(idx - prev) > 3:  # keep leaps to a fourth or so
            idx = prev + (3 if idx > prev else -3)
        if b % 2 == 0:
            idx = nearest_chord_idx(idx, sc.chord(chords[int(b // 4) % len(chords)]), n)
        if idx == prev:
            same += 1
            if same > 1:
                idx += 1 if target >= idx else -1
                same = 0
        else:
            same = 0
        idx = max(lo, min(hi, idx))
        notes.append((b, d, idx))
        prev, b = idx, b + d
    return notes


def fit_to_chords(motif, sc: Scale, chords: list[int], shift: int = 0) -> list[tuple[float, float, int]]:
    out = []
    for (b, d, idx) in motif:
        i = idx + shift
        if b % 2 == 0:
            i = nearest_chord_idx(i, sc.chord(chords[int(b // 4) % len(chords)]), sc.n)
        out.append((b, d, i))
    return out


def cadence(rng, sc: Scale, last_idx: int, final: bool) -> list[tuple[float, float, int]]:
    """A closing bar that steps to the tonic (full) or the fifth (half cadence)."""
    n = sc.n
    target = n if final else (n + 4 if n == 7 else n + 2)
    a = last_idx + (1 if last_idx < target else -1)
    pattern = [(0, 1.0, a), (1, 1.0, (a + target) // 2), (2, 2.0, target)] if rng.random() < 0.6 else [(0, 2.0, a), (2, 2.0, target)]
    return pattern


# ---------- the score ----------
def plan_sections(total_beats: float, bar: float, cuts: list[float], climax_at: float | None, climax_end: float | None):
    """Six sections (name, start, end, level), boundaries on bar lines near scene cuts: intro, A, B,
    climax, resolve (the theme again, softly, after the climax) and coda (the quiet ending)."""
    def snap(beat: float) -> float:
        if cuts:
            beat = min(cuts, key=lambda c: abs(c - beat)) if min(abs(c - beat) for c in cuts) < 3 * bar else beat
        return max(bar, round(beat / bar) * bar)
    T = total_beats
    c0 = snap(climax_at) if climax_at is not None else snap(0.62 * T)
    c1 = snap(climax_end) if climax_end is not None else snap(c0 + 0.2 * T)
    c1 = max(c0 + 3 * bar, min(c1, T - 6 * bar))
    i1 = snap(0.12 * T)
    b0 = max(i1 + 4 * bar, snap(c0 - 0.28 * T))
    b0 = min(b0, c0 - 2 * bar)
    i1 = min(i1, b0 - 2 * bar)
    end = math.ceil(T / bar) * bar
    r1 = max(c1 + 3 * bar, snap(0.8 * T))
    r1 = min(r1, end - 3 * bar)
    return [("intro", 0.0, i1, 0), ("A", i1, b0, 1), ("B", b0, c0, 2), ("climax", c0, c1, 3),
            ("resolve", c1, r1, 1), ("coda", r1, end, 4)]


def compose(style: str, seed: int, seconds: float, key: str | None, bpm_in: float | None, cuts_sec: list[float], climax_sec, climax_end_sec, mode_in: str | None = None, loop: bool = False):
    st = STYLES[style]
    rng = np.random.default_rng(seed)
    mode = st["modes"][int(rng.integers(len(st["modes"])))]
    mode = mode_in or mode  # a chosen raga or mode (--mode); the seed still draws the rest
    key = key or st["keys"][int(rng.integers(len(st["keys"])))]
    bpm = bpm_in or float(rng.integers(st["bpm"][0], st["bpm"][1] + 1))
    if loop:
        # a loop (pipeline v3.1, owner 2026-12-16): a whole number of bars fills the video exactly, so the score ends
        # on a bar line at the video's last frame and starts again on the beat (the tempo moves by a few percent)
        bars_total = max(8, round(seconds * bpm / 60 / 4))
        bpm = bars_total * 4 * 60 / seconds
    sc = Scale(mode, KEYS[key])
    bpb = 4.0
    total_beats = seconds * bpm / 60
    to_beat = lambda s: s * bpm / 60  # noqa: E731
    sections = plan_sections(total_beats, bpb, [to_beat(c) for c in cuts_sec],
                             to_beat(climax_sec) if climax_sec is not None else None,
                             to_beat(climax_end_sec) if climax_end_sec is not None else None)
    end_beat = sections[-1][2]

    song = Song(bpm)
    CH = {"lead": 0, "intro_lead": 1, "pad": 2, "pad2": 3, "drone": 4, "ost": 5, "brass": 6, "taiko": 7, "timp": 8, "drums": 9, "bass": 10}
    song.program(CH["lead"], st["lead"], pan=70, reverb=80, volume=104)
    song.program(CH["intro_lead"], st["intro_lead"], pan=58, reverb=85, volume=100)
    song.program(CH["pad"], st["pad"], pan=44, reverb=100, volume=78)
    song.program(CH["pad2"], st["pad2"], pan=84, reverb=100, volume=74)
    song.program(CH["drone"], st["drone"], pan=64, reverb=70, volume=86)
    song.program(CH["ost"], st["ost"], pan=36, reverb=70, volume=84)
    song.program(CH["bass"], 43 if st["drone"] != 43 else 42, pan=60, reverb=60, volume=82)
    if st["brass"] is not None:
        song.program(CH["brass"], st["brass"], pan=90, reverb=95, volume=92)
    song.program(CH["taiko"], 116, pan=64, reverb=90, volume=110)
    song.program(CH["timp"], 47, pan=70, reverb=95, volume=100)
    for ctl, val in ((7, 100), (91, 75)):
        song.cc(9, 0, ctl, val)

    lead_base = sc.tonic + 12
    progs = progressions(sc)
    theme_chords = progs[int(rng.integers(len(progs)))]
    theme = make_theme(rng, sc, theme_chords[:2], RHY_MID[int(rng.integers(len(RHY_MID)))])
    slow = [(b * 2, d * 2, i) for (b, d, i) in theme if b < 4]          # augmentation: the first bar, twice as slow
    prev_voicing: list[int] | None = None
    vel_of = {0: 58, 1: 72, 2: 84, 3: 104, 4: 60}

    for (name, s0, s1, lvl) in sections:
        if s1 <= s0:
            continue
        bars = int(round((s1 - s0) / bpb))
        prog = theme_chords if name in ("A", "coda", "intro", "resolve") else progs[int(rng.integers(len(progs)))]
        if name == "climax":
            prog = theme_chords
        # expression shape per section
        lead_ch = CH["intro_lead"] if name in ("intro",) else CH["lead"]
        if name == "B":
            for ch in (CH["pad"], CH["pad2"], CH["ost"], CH["drone"]):
                song.ramp(ch, s0, s1, 72, 112)
        elif name == "climax":
            for ch in (CH["pad"], CH["pad2"], CH["ost"], CH["drone"], CH["lead"], CH["brass"]):
                song.cc(ch, s0, 11, 124)
        elif name == "coda" and not loop:   # a loop keeps the opening's level to the end (no dying away)
            for ch in (CH["pad"], CH["pad2"], CH["drone"], CH["lead"], CH["intro_lead"]):
                song.ramp(ch, s0, s1, 104, 46)
        elif name == "resolve":
            for ch in (CH["pad"], CH["pad2"], CH["drone"], CH["lead"], CH["ost"]):
                song.ramp(ch, s0, s0 + 2 * bpb, 118, 84)
        else:
            for ch in (CH["pad"], CH["pad2"], CH["drone"], CH["lead"], CH["intro_lead"], CH["ost"]):
                song.cc(ch, s0, 11, 92 if lvl else 82)

        for bar in range(bars):
            b = s0 + bar * bpb
            deg = prog[bar % len(prog)]
            last_bar = bar == bars - 1
            if loop and name == "coda" and last_bar:
                deg = theme_chords[0]   # the loop: the last bar is the opening chord, so the replay continues it
            chord = sc.chord(deg)
            v = vel_of[lvl] - (8 if name == "resolve" else 0)

            # chords: voice-led, in the tonic octave; the pad answers in the choir/strings
            pitches = sorted(sc.pitch(i) for i in chord)
            cands = []
            for inv in range(3):
                vo = sorted(p + 12 * (1 if k < inv else 0) for k, p in enumerate(pitches))
                cands.append(vo)
            voicing = min(cands, key=lambda vo: sum(abs(a - b2) for a, b2 in zip(vo, prev_voicing)) if prev_voicing else abs(vo[0] - sc.tonic - 3))
            prev_voicing = voicing
            if lvl >= 1 or bar % 2 == 0:
                dur = bpb if lvl else 2 * bpb
                for p in voicing:
                    song.note(CH["pad"], p, b, dur - 0.05, v - 10)
                if lvl >= 2 or name == "A":
                    for p in voicing:
                        song.note(CH["pad2"], p, b, dur - 0.05, v - 14)  # unison with the pad, under the lead
            # bass and drone: the chord root in the bass, a tonic-fifth drone under everything
            root = sc.pitch(deg) - 12
            while root > sc.tonic - 5:
                root -= 12
            if lvl in (1, 2, 3):
                song.note(CH["bass"], root, b, bpb * (0.5 if lvl == 3 else 1) - 0.05, v - 6)
                if lvl == 3:
                    song.note(CH["bass"], root, b + 2, 2 - 0.05, v - 12)
            if bar % 4 == 0:
                dl = min(4, bars - bar) * bpb
                song.note(CH["drone"], sc.tonic - 12, b, dl - 0.05, v - 14)
                song.note(CH["drone"], sc.tonic - 5, b, dl - 0.05, v - 24)

            # ostinato from B on: eighth notes on chord tones
            if lvl in (2, 3):
                pat = [0, 2, 1, 2, 0, 2, 1, 2] if lvl == 2 else [0, 1, 2, 1, 0, 2, 1, 2]
                tones = [sc.pitch(i) for i in chord]  # the octave below the lead, so the theme stays clear
                for k, t in enumerate(pat):
                    song.note(CH["ost"], tones[t] + (12 if lvl == 3 and k % 4 == 3 else 0), b + k * 0.5, 0.42, v - 12 + (8 if k % 4 == 0 else 0))

            # brass at the climax: a call at the start, then held chord roots and fifths that swell
            if lvl == 3 and st["brass"] is not None:
                song.note(CH["brass"], sc.pitch(deg) , b, bpb - 0.1, v - 4)
                song.note(CH["brass"], sc.pitch(chord[1 if sc.n != 7 else 2]), b, bpb - 0.1, v - 10)
                song.ramp(CH["brass"], b, b + bpb, 90, 124)

            # percussion
            for where, levels in st["perc"].items():
                hits = levels[lvl]
                if not hits or (lvl in (0, 4) and bar % 2):
                    continue
                for h in hits:
                    if where == "ch9":
                        step, note, vel = h
                        song.note(9, note, b + step / 4, 0.25, vel)
                    else:
                        step, vel = h
                        p = (sc.tonic - 12 if where == "timp" else sc.tonic - 24) + (7 if where == "timp" and step >= 8 else 0)
                        song.note(CH[where], p, b + step / 4, 1.5, vel)
            if lvl == 3 and bar % 4 == 3:  # a drum fill into each new phrase
                for k in range(8):
                    song.note(CH["taiko"], sc.tonic - 24 + (k % 2) * 5, b + 2 + k * 0.25, 0.3, 70 + k * 6)

        # melody: phrases of four bars, theme then answer
        mel_vel = vel_of[lvl] + (6 if lvl == 3 else 0) - (8 if name == "resolve" else 0)
        for ph in range(0, bars, 4):
            pb = s0 + ph * bpb
            pch = [prog[(ph + k) % len(prog)] for k in range(4)]
            final = ph + 4 >= bars
            if name == "intro":
                if ph % 8 == 0:
                    for (bt, d, i) in fit_to_chords(slow, sc, pch[:2]):
                        song.note(lead_ch, sc.pitch(i) - 12 + 12, pb + bt, d - 0.05, mel_vel)
                continue
            if name == "coda":
                src = slow if ph % 8 == 0 else [x for x in theme if x[0] < 4]
                lead = CH["lead"] if ph % 8 == 0 else CH["intro_lead"]
                for (bt, d, i) in fit_to_chords(src, sc, pch[:2]):
                    if pb + bt < s1:
                        song.note(lead, sc.pitch(i), pb + bt, d - 0.05, mel_vel - (0 if ph % 8 == 0 else 6))
                continue
            shift = 0 if (ph // 4) % 2 == 0 else (2 if sc.n == 7 else 1)
            octave = 12 if lvl == 3 else 0
            first = fit_to_chords(theme if lvl < 3 else theme, sc, pch[:2], shift)
            if ph + 2 > bars:
                continue
            for (bt, d, i) in first:
                if pb + bt < s1:
                    song.note(lead_ch, sc.pitch(i) + octave, pb + bt, d * 0.95, mel_vel + (8 if bt % 4 == 0 else 0))
            if ph + 4 > bars:
                continue
            # answer: the theme's first bar again, then a cadence bar
            ans = [(bt + 8, d, i) for (bt, d, i) in fit_to_chords([x for x in theme if x[0] < 4], sc, pch[2:3], shift)]
            last_idx = ans[-1][2] if ans else sc.n
            cad = [(bt + 12, d, i) for (bt, d, i) in cadence(rng, sc, last_idx, final or (ph // 4) % 2 == 1)]
            for (bt, d, i) in ans + cad:
                song.note(lead_ch, sc.pitch(i) + octave, pb + bt, d * 0.95, mel_vel - 4 + (6 if bt % 4 == 0 else 0))
            if lvl == 3 and st["brass"] is not None:  # the brass doubles the theme an octave below the lead
                for (bt, d, i) in first:
                    song.note(CH["brass"], sc.pitch(i) - 12 + octave, pb + bt, d * 0.95, mel_vel - 16)

    if loop:   # no ringing last chord: the score is cut on the bar line and plays again from the top
        return song, end_beat, dict(mode=mode, key=key, bpm=round(bpm, 3), loop=True, sections=[(n, round(a * 60 / bpm, 1), round(b * 60 / bpm, 1)) for (n, a, b, _) in sections])
    # the last chord rings: tonic in drone, bass and pad, a final drum
    fin = end_beat
    for p in sorted(sc.pitch(i) for i in sc.chord(0)):
        song.note(CH["pad"], p, fin, 6, 56)
    song.note(CH["drone"], sc.tonic - 12, fin, 6, 60)
    song.note(CH["lead"], lead_base, fin, 5, 58)
    if st["perc"]["taiko"][3]:
        song.note(CH["taiko"], sc.tonic - 24, fin, 2, 84)
    return song, fin + 8, dict(mode=mode, key=key, bpm=bpm, sections=[(n, round(a * 60 / bpm, 1), round(b * 60 / bpm, 1)) for (n, a, b, _) in sections])


# ---------- rendering ----------
def fluidsynth() -> Path:
    found = sorted((ROOT / "tools" / "fluidsynth").glob("v*/**/bin/fluidsynth.exe"))
    if not found:
        raise SystemExit("FluidSynth not found under tools/fluidsynth/ (see docs: unpack fluidsynth-v2.6.2-win10-x64-cpp11.zip there)")
    return found[-1]


def fft_eq(x: np.ndarray) -> np.ndarray:
    """High-pass at 35 Hz, a -4 dB dip around 1.5-4 kHz (the voice's presence) and a soft roll-off above 9 kHz."""
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    g *= 1 / np.sqrt(1 + (35 / np.maximum(f, 1e-3)) ** 8)
    dip = np.exp(-0.5 * (np.log2(np.maximum(f, 1) / 2500) / 0.7) ** 2)
    g *= 10 ** (-4 * dip / 20)
    g *= 1 / np.sqrt(1 + (f / 9000) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * g, n)


def render(song: Song, end_beat: float, seconds: float, out: Path, keep_midi: bool, loop: bool = False) -> dict:
    with tempfile.TemporaryDirectory() as td:
        mid = Path(td) / "score.mid"
        raw = Path(td) / "raw.wav"
        song.write(mid, end_beat)
        cmd = [str(fluidsynth()), "-ni", "-q", "-F", str(raw), "-r", str(SR), "-g", "0.45",
               "-o", "synth.reverb.active=1", "-o", "synth.reverb.room-size=0.72", "-o", "synth.reverb.damp=0.35",
               "-o", "synth.reverb.width=0.9", "-o", "synth.reverb.level=0.7", "-o", "synth.chorus.active=0",
               str(SF2), str(mid)]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0 or not raw.exists():
            raise SystemExit(f"FluidSynth failed ({r.returncode}): {r.stderr.strip() or r.stdout.strip()}")
        audio, sr = sf.read(str(raw), dtype="float32", always_2d=True)
        out.parent.mkdir(parents=True, exist_ok=True)
        if keep_midi:
            (out.with_suffix(".mid")).write_bytes(mid.read_bytes())
    if sr != SR:
        raise SystemExit(f"unexpected sample rate {sr}")
    n = int(seconds * SR)
    audio = audio[:n] if len(audio) >= n else np.pad(audio, ((0, n - len(audio)), (0, 0)))
    L, R = fft_eq(audio[:, 0].astype(np.float64)), fft_eq(audio[:, 1].astype(np.float64))
    t = np.arange(n) / SR
    # a loop starts and ends at full level, with only 30 ms declicks, so the replay is seamless
    fin, fout = (0.03, 0.03) if loop else (0.8, 3.0)
    env = np.minimum(1, t / fin) * np.minimum(1, (seconds - t) / fout)
    stereo = np.stack([L * env, R * env], axis=1)
    peak = np.abs(stereo).max() or 1
    stereo *= 0.708 / peak
    rms = float(np.sqrt(np.mean(stereo ** 2)))
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, stereo.astype(np.float32), SR, subtype="PCM_16")
    return {"rms_dbfs": round(20 * math.log10(max(rms, 1e-9)), 1), "silent_seconds": round(float(np.sum(np.abs(stereo).max(axis=1) < 1e-3)) / SR, 1)}


def storyboard_times(path: Path, climax: str | None, span: int = 2):
    sb = json.loads(path.read_text(encoding="utf-8"))
    t, cuts, starts = 0.0, [], {}
    for s in sb.get("scenes", []):
        starts[s["id"]] = t
        cuts.append(t)
        t += float(s.get("durationSec", 0))
    c0 = c1 = None
    if climax:
        if climax not in starts:
            raise SystemExit(f"--climax: no scene '{climax}' in {path.name} (scenes: {', '.join(starts)})")
        ids = list(starts)
        i = ids.index(climax)
        c0 = starts[climax]
        c1 = starts[ids[i + span]] if i + span < len(ids) else t
    return t, cuts, c0, c1


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out")
    ap.add_argument("--style", required=True, choices=sorted(STYLES))
    ap.add_argument("--storyboard", default=None, help="fit the length and the section changes to this storyboard")
    ap.add_argument("--climax", default=None, help="scene id where the climax starts (needs --storyboard)")
    ap.add_argument("--climax-scenes", type=int, default=2, help="how many scenes the climax lasts (default 2)")
    ap.add_argument("--seconds", type=float, default=None, help="length without a storyboard (default 60)")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--key", default=None, choices=sorted(KEYS))
    ap.add_argument("--bpm", type=float, default=None)
    ap.add_argument("--mode", default=None, choices=sorted(MODES), help="a raga or mode instead of the one the seed picks")
    ap.add_argument("--keep-midi", action="store_true", help="also save the score as <out>.mid")
    ap.add_argument("--loop", action="store_true", help="pipeline v3.1: exactly --seconds long (or the storyboard's length), ending on "
                    "the opening chord at full level with no fade, so the video's replay is seamless")
    a = ap.parse_args()
    # a mode must belong to the style (ramayan: never Bhairav, owner 2026-11-28)
    if a.mode and a.mode not in STYLES[a.style]["modes"]:
        raise SystemExit(f"--mode {a.mode} is not one of the {a.style} style's modes: {', '.join(STYLES[a.style]['modes'])}")
    out = Path(a.out)
    if out.exists():
        raise SystemExit(f"{out} already exists (never overwrite; use another --seed or name)")
    if not SF2.exists():
        raise SystemExit(f"soundfont missing: {SF2}")
    cuts, c0, c1 = [], None, None
    if a.storyboard:
        video, cuts, c0, c1 = storyboard_times(Path(a.storyboard), a.climax, a.climax_scenes)
        seconds = a.seconds or (round(video, 2) if a.loop else round(video + 6, 1))
    elif a.climax:
        raise SystemExit("--climax needs --storyboard")
    else:
        seconds = a.seconds or 60.0
    song, end_beat, info = compose(a.style, a.seed, seconds, a.key, a.bpm, cuts, c0, c1, a.mode, loop=a.loop)
    stats = render(song, end_beat, seconds, out, a.keep_midi, loop=a.loop)
    licence = ("Composed in code by scripts/music/make_score.py (ours); played with the GeneralUser GS v2.0.3 soundfont "
               "by S. Christian Collins, licensed for commercial music (models/soundfonts/GeneralUser-GS-LICENSE.txt), "
               "rendered with FluidSynth 2.6.2 (LGPL).")
    side = {"file": out.name, "style": a.style, "seed": a.seed, "seconds": seconds, **info,
            "storyboard": a.storyboard, "climax": a.climax, "climax_scenes": a.climax_scenes, **stats, "license": licence}
    out.with_suffix(".json").write_text(json.dumps(side, indent=2) + "\n", encoding="utf-8")
    secs = ", ".join(f"{n} {s0:g}-{s1:g}s" for (n, s0, s1) in info["sections"])
    print(f"{out.as_posix()}: {a.style}, {info['mode']} in {info['key']}, {info['bpm']:g} bpm, {seconds:g}s, seed {a.seed}; "
          f"sections: {secs}; level {stats['rms_dbfs']} dBFS RMS")


if __name__ == "__main__":
    main()
