"""The spoken prologue of a rap reel (owner, 2026-12-28; docs/prd-cinematic-niche.md L15): edit a recorded take.

  .venv/Scripts/python.exe scripts/cinematic/prologue.py <shot sheet> <voice folder> prologue-N [--meta JSON]

Reads prologue-N.mp3 (the voice reading the sheet's prologue.text). Long pauses are shortened, every word is timed for
the captions, and a drone, distant drums and a rising swell from our own library go under it. The rap starts on the
beat while the last words are spoken: its four beats of build-up run under them. Writes prologue-N.wav (voice and
sounds, from the first frame) and prologue-N.json: "seconds" (when the rap starts), "voiceEnd", "words". No credits.
"""
import argparse
import json
import os
import re
import sys
import tempfile

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media import ROOT, SR, add, db, fade, load_audio, lufs, read_json  # noqa: E402
from rap_words import listen  # noqa: E402

LEAD = 0.4        # the drone alone, before the first word
PAUSE = 38        # the longest pause kept inside the voice, in hundredths of a second
BED = "tension-drone-2"
DRUMS = ("drum-hit-2", "drum-hit-3")
SWELL = "reverse-swell"
SFX = os.path.join(ROOT, "renderer", "public", "sfx")


def die(m):
    sys.exit(f"ERROR {m}")


def sentences(text):
    """An ellipsis is a pause inside a sentence, not its end."""
    return [s for s in re.split(r"(?<=[.!?])(?<!\.\.)\s+", text.strip()) if s]


def tighten(x):
    """The voice without silence at its ends and with long pauses shortened."""
    h = SR // 100
    e = np.array([db(x[i:i + h]) for i in range(0, len(x), h)])
    on = e > e.max() - 38
    q = np.flatnonzero(on)
    a, b = max(0, q[0] - 4), min(len(on), q[-1] + 12)
    runs, i = [], a
    while i < b:
        j = i
        while j < b and on[j] == on[i]:
            j += 1
        n = j - i
        keep = [(i, j)] if on[i] or n <= PAUSE else [(i, i + PAUSE // 2), (j - (PAUSE - PAUSE // 2), j)]
        for s, t in keep:
            if runs and runs[-1][1] == s:
                runs[-1][1] = t
            else:
                runs.append([s, t])
        i = j
    return np.concatenate([fade(x[s * h:t * h].copy(), 0.004, 0.004) for s, t in runs])


def to(x, level):
    return x * 10 ** ((level - lufs(x)) / 20)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet"); ap.add_argument("voice"); ap.add_argument("name"); ap.add_argument("--meta", default="{}")
    a = ap.parse_args()
    if not re.fullmatch(r"prologue-\d+", a.name):
        die("bad prologue name")
    sheet = read_json(a.sheet)
    text = str((sheet.get("prologue") or {}).get("text") or "").strip()
    if not text:
        die("this shot sheet has no prologue")
    C = read_json(os.path.join(ROOT, "niches", sheet["niche"], "config.json"))["format"]["cinematic"]
    beat = 60 / C["bpm"]
    voice = to(tighten(load_audio(os.path.join(a.voice, f"{a.name}.mp3"))), -15)
    lines, warn = sentences(text), []
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "voice.wav")
        sf.write(f, voice, SR)
        _, words, missing = listen(f, lines, text)
    if missing:
        warn.append("not heard clearly: " + "; ".join(x for _, x in missing))
    if not words:
        die("the prologue's words were not heard in this take")
    for w in words:  # before line 1 of the lyrics: -2, -1 for two sentences
        w["line"] -= len(lines) + 1
        w["start"], w["end"] = round(float(w["start"]) + LEAD, 2), round(float(w["end"]) + LEAD, 2)
    end = LEAD + len(voice) / SR
    start = max(beat, float(np.ceil((end - C["rap"]["prologue"]["overlapSec"]) / beat - 1e-6) * beat))
    out = np.zeros((int(round((max(end, start) + 0.6) * SR)), 2))
    sound = lambda n: load_audio(os.path.join(SFX, f"{n}.wav"))
    bed = sound(BED)
    while len(bed) < (start + 0.4) * SR:
        bed = np.concatenate([bed, bed])
    add(out, fade(to(bed[:int((start + 0.4) * SR)].copy(), -31), 0.5, 0.4), 0)
    far = butter(2, 350, "low", fs=SR, output="sos")
    at = [0.05]
    gaps = [(q["start"] - p["end"], p["end"] + 0.04) for p, q in zip(words, words[1:]) if q["line"] != p["line"]]
    if gaps and gaps[0][0] > 0.2:                        # the second drum falls in the pause after the first sentence
        at.append(gaps[0][1])
    for n, t in zip(DRUMS, at):
        add(out, to(sosfiltfilt(far, sound(n), axis=0), -23), t)
    add(out, voice, LEAD)
    add(out, to(sound(SWELL), -24), start - 1.0)
    k = np.abs(out)
    out = np.where(k > 0.7, np.sign(out) * (0.7 + 0.19 * np.tanh((k - 0.7) / 0.19)), out)
    fade(out, 0, 0.3)
    sf.write(os.path.join(a.voice, f"{a.name}.wav"), out, SR)
    f = os.path.join(a.voice, f"{a.name}.json")
    doc = read_json(f) if os.path.exists(f) else {}
    doc.update(json.loads(a.meta))
    doc.update(audio=f"{a.name}.mp3", edit=f"{a.name}.wav", text=text, seconds=round(start, 3), voiceEnd=round(end, 2), words=words,
               sounds=[BED, *DRUMS[:len(at)], SWELL], warnings=warn)
    with open(f + ".part", "w", encoding="utf8") as g:
        json.dump(doc, g, indent=2, ensure_ascii=False)
        g.write("\n")
    os.replace(f + ".part", f)
    for w in warn:
        print("WARN ", w)
    print(f"OK    {a.name}: the voice ends at {end:.1f} s, the rap starts at {start:g} s")


if __name__ == "__main__":
    main()
