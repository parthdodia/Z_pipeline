"""Lay an ElevenLabs music take on a shot sheet's timeline (docs/prd-cinematic-niche.md section F).

  python scripts/cinematic/edit_music.py <shots.json> <take.mp3> <edit.wav>

Measures the take (tempo, loudness per beat) and lays ONE unbroken stretch of it on the reel, at the start beat where its
own shape best fits the parts (hook, build, drop, turn, breath, build2, climax). The music is never cut up, reordered or
repeated (owner, 2026-12-27: the earlier edits jumped and repeated). Writes <edit.wav> plus <edit.json> (tempo, pieces,
where the take's own drop falls, whether it has a real drop and breath). It never raises the volume to fake a drop.
Never overwrites.
"""
import argparse
import json
import os
import sys

import librosa
import numpy as np
import soundfile as sf
from scipy.ndimage import map_coordinates

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media import PARTS, ROOT, SR, db, fade, load_audio, read_json  # noqa: E402

# the loudness shape wanted from each part, dB under the take's loud passages, from its first beat to its last
SHAPE = {"hook": (-14, -14), "build": (-14, -5), "drop": (0, 0), "turn": (-1, -1), "breath": (-22, -22), "build2": (-12, -3), "climax": (0, -14)}
HITS = {"hook", "drop", "climax"}  # parts that start on a hit


def measure(x, bpm):
    mono = librosa.resample(x.mean(1), orig_sr=SR, target_sr=22050)
    env = librosa.onset.onset_strength(y=mono, sr=22050)
    tempo, frames = librosa.beat.beat_track(onset_envelope=env, sr=22050, start_bpm=bpm, tightness=400)
    t = librosa.frames_to_time(frames, sr=22050)
    if len(t) < 16:
        return None, None
    k = np.arange(len(t))
    period, first = np.polyfit(k, t, 1)
    for m in (0.5, 2.0):  # a beat tracker that counted every second beat, or two per beat
        if abs(period * m - 60 / bpm) < abs(period - 60 / bpm):
            period *= m
    # the tracker's beats can drift and sit off the drum hits: search tempo and phase together for the grid that lands on
    # the most rises in sound (2 ms steps)
    hop = 44
    step = hop / 22050
    p2 = np.r_[0, np.cumsum(np.mean(mono[:len(mono) // hop * hop].reshape(-1, hop) ** 2, 1))]
    w = 10  # 20 ms after a moment against the 20 ms before it, so a drum's own wobble doesn't count as a hit
    i = np.arange(len(p2) - 1)
    after = np.sqrt((p2[np.minimum(i + w, len(p2) - 1)] - p2[i]) / w)
    before = np.sqrt((p2[i] - p2[np.maximum(i - w, 0)]) / w)
    rise = np.maximum(0, after - before)
    count = int(len(mono) / 22050 / period) - 2
    beats = np.arange(count)
    best = (-1.0, period, 0.0)
    for q in period * np.linspace(0.99, 1.01, 81):
        phases = np.arange(0, q, step)
        at = ((phases[:, None] + beats * q) / step).astype(int)
        score = rise[np.clip(at, 0, len(rise) - 1)].sum(1)
        i = int(np.argmax(score))
        if score[i] > best[0]:
            best = (float(score[i]), float(q), float(phases[i]))
    return best[1], max(0.0, best[2] - 0.004)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("shots"); ap.add_argument("take"); ap.add_argument("out")
    a = ap.parse_args()
    meta_out = os.path.splitext(a.out)[0] + ".json"
    for f in (a.out, meta_out):
        if os.path.exists(f):
            sys.exit(f"ERROR {f} already exists (never overwritten)")
    doc = read_json(a.shots)
    bpm, beat = doc["bpm"], 60 / doc["bpm"]
    parts = doc["parts"]
    if [p["id"] for p in parts] != PARTS:
        sys.exit("ERROR the shot sheet's parts are not in order; run check-shots")
    warn = []

    x = load_audio(a.take)
    x, cutaway = librosa.effects.trim(x.T, top_db=50)
    x = x.T.copy()
    period, first = measure(x, bpm)
    if not period:
        sys.exit("ERROR no steady beat found in this take")
    found = 60 / period
    if abs(found / bpm - 1) > 0.04:
        sys.exit(f"ERROR the take runs at {found:.1f} beats a minute; the reel needs {bpm} (make another take)")
    ratio = beat / period  # a tiny change of speed locks the take to the grid (a few cents of pitch)
    if abs(ratio - 1) > 0.0005:
        pos = np.arange(int(len(x) * ratio)) / ratio
        x = np.stack([map_coordinates(x[:, ch], [pos], order=3, mode="nearest") for ch in (0, 1)], 1)
    first = max(0.0, first * ratio)
    n = int((len(x) / SR - first) / beat)
    seg = lambda i: x[int((first + i * beat) * SR):int((first + (i + 1) * beat) * SR)]
    level = np.array([db(seg(i)) for i in range(n)])
    loud = np.percentile(level, 85)
    rel = np.clip(level - loud, -40, 6)
    # how hard each beat hits: its first 0.12 s against the 0.12 s before it
    s_at = lambda i: int((first + i * beat) * SR)
    w = int(0.12 * SR)
    attack = np.array([np.clip(max(db(x[s_at(i):s_at(i) + w]) - loud, -30) - max(db(x[max(0, s_at(i) - w):s_at(i)]) - loud, -30), 0, 12) if i else 12 for i in range(n)])

    # one start beat for the whole reel; up to 4 beats of silence may follow a take that rings out early
    lens = [int(round((p["to"] - p["from"]) / beat)) for p in parts]
    whole = sum(lens)
    if n + 4 < whole:
        sys.exit(f"ERROR the take is too short ({n * beat:.1f} s of music for a {whole * beat:.0f} s reel)")
    if n < whole:
        rel, attack = np.r_[rel, np.full(whole - n, -40.0)], np.r_[attack, np.zeros(whole - n)]
        n = whole

    def cost(pid, b, k):
        lo, hi = SHAPE[pid]
        want = np.linspace(lo, hi, k)
        if pid == "hook":
            want = np.r_[0, np.full(k - 1, -16)]
        if pid == "climax":
            want = np.r_[np.linspace(0, -2, max(1, k // 2)), np.linspace(-6, -24, k - max(1, k // 2))]
        d = rel[b:b + k] - want
        if pid in ("hook", "breath"):  # quieter than asked is fine here
            d = np.r_[d[0], np.maximum(0, d[1:])] if pid == "hook" else np.maximum(0, d)
        c = float(np.mean(np.abs(d)))
        if pid in HITS:
            c -= 0.25 * float(attack[b])
        return c

    at_part = np.r_[0, np.cumsum(lens)[:-1]]
    fit = [sum(cost(p["id"], b + o, k) * k for p, o, k in zip(parts, at_part, lens)) / whole for b in range(n - whole + 1)]
    begin = int(np.argmin(fit))
    # a take with a real drop of its own (6 dB or more, 4 s against 4 s): that drop goes exactly on the drop shot
    w4 = int(round(4 / beat))
    power = 10 ** (rel / 10)
    step = np.array([10 * np.log10(power[i:i + w4].mean() / power[i - w4:i].mean()) if w4 <= i <= n - w4 else -99 for i in range(n)])
    to_drop = int(at_part[PARTS.index("drop")])
    can = [b for b in range(n - whole + 1) if step[b + to_drop] >= 6 and step[b + to_drop] == step[max(0, b + to_drop - w4):b + to_drop + w4 + 1].max()]
    if can:
        begin = max(can, key=lambda b: step[b + to_drop])
    starts = [begin + int(o) for o in at_part]

    total = parts[-1]["to"]
    out = np.zeros((int(round(total * SR)), 2))
    i0 = int((first + begin * beat) * SR)
    y = x[i0:i0 + len(out)]
    out[:len(y)] = y
    pieces = [{"part": p["id"], "at": p["from"], "to": p["to"], "takeFrom": round(float((first + b * beat) / ratio + cutaway[0] / SR), 3), "levelDb": round(float(np.mean(rel[b:b + k])), 1), "continues": j > 0}
              for j, (p, k, b) in enumerate(zip(parts, lens, starts))]
    # where the music's own drop falls: the beat with the biggest step up from the 4 s before it to the 4 s after it
    step = step[begin:begin + whole]
    own = int(np.argmax(step))
    drop = next(p for p in parts if p["id"] == "drop")
    breath = next(p for p in parts if p["id"] == "breath")
    loud_end = db(out[-SR:]) > db(out) - 8  # the reel ends before the take does: fade it, never a hard stop
    fade(out, 0.002, 1.5 if loud_end else 0.25)

    at = lambda f, t: db(out[int(f * SR):int(t * SR)])
    d_level = at(drop["from"], drop["to"])
    jump = d_level - at(max(0, drop["from"] - 4.5), drop["from"] - beat)
    quiet = d_level - at(breath["from"], breath["to"])
    clear_drop, clear_breath = jump >= 3, quiet >= 9
    if not clear_drop:
        warn.append(f"no clear drop: it is only {jump:.1f} dB louder than the build before it (3 needed)")
    if not clear_breath:
        warn.append(f"no clear breath: it is only {quiet:.1f} dB quieter than the drop (9 needed)")
    if abs(own * beat - drop["from"]) > beat:
        warn.append(f"the music's own drop comes at {own * beat:.1f} s, not at {drop['from']} s as the shot sheet has it")
    peak = float(np.abs(out).max())
    if peak > 0.95:
        out *= 0.95 / peak
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sf.write(a.out, out, SR, subtype="PCM_16")
    rel_path = lambda f: os.path.relpath(os.path.abspath(f), ROOT).replace("\\", "/")
    meta = {"take": rel_path(a.take), "edit": os.path.basename(a.out), "seconds": total, "bpm": bpm, "takeBpm": round(float(found), 2), "speed": round(float(1 / ratio), 5),
            "parts": [{"id": p["id"], "from": p["from"], "to": p["to"]} for p in parts], "drop": drop["from"], "breath": breath["from"], "climax": parts[-1]["from"],
            "dropJumpDb": round(jump, 1), "breathDb": round(-quiet, 1), "clearDrop": bool(clear_drop), "clearBreath": bool(clear_breath), "ownDrop": round(own * beat, 2), "ownDropDb": round(float(step[own]), 1), "whole": True, "pieces": pieces, "warnings": warn}
    with open(meta_out, "w", encoding="utf8") as f:
        json.dump(meta, f, indent=2)
        f.write("\n")
    for w in warn:
        print("WARN ", w)
    print(f"OK  {os.path.basename(a.out)}: {total} s, take at {found:.1f} bpm, drop {jump:+.1f} dB, breath {-quiet:+.1f} dB")
    print(f"Done: {rel_path(a.out)}")


main()
