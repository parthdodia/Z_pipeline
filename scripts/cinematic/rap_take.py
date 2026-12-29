"""Turn a rap take into the finished track of a reel, and the shot sheet into its timing (docs/prd-cinematic-niche.md L).

  .venv/Scripts/python.exe scripts/cinematic/rap_take.py <shot sheet> <music folder> rap-N            build rap-N.wav
  ... rap-N --ending rap-N-ending.mp3    join a separate ending, for a take that skipped its last lines
  ... rap-N --retime                     only the shot times, after the shots changed (the track stays as it is)

The take is rap-N.mp3. The words are timed on the takes themselves, before any cut. Then: four beats of build-up in
front, long gaps without rap shortened by whole bars, anything after the last line cut, a final hit. Every shot starts
on the beat nearest to its line, and most of each clip is played (up to maxSpeed). Writes rap-N.wav and rap-N.json
("words", "timeline", "missing"). No credits.

A style with "timing": "beat-grid" (chant, PRD L20) is not listened to: base.en only knows English. Its captions sit on the
beat, one line every four beats, so nothing here knows whether a line is really rapped; the owner listens.
  ... rap-N --shift 4    such a take whose first line comes 4 beats late (kept in rap-N.json)
"""
import argparse
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media import ROOT, SR, db, fade, load_audio, lufs, read_json  # noqa: E402
from rap_words import listen  # noqa: E402

OPENERS = 4      # beats of build-up
KEEP_GAP = 1.0   # a gap between two lines keeps at least this much, seconds
CLIP = 5.0       # length of a clip
LATE = 0.04      # full_grid hears a hit this much early (measured on a click track)
SFX = os.path.join(ROOT, "renderer", "public", "sfx")


def die(m):
    sys.exit(f"ERROR {m}")


def low(x):
    return sosfiltfilt(butter(4, 150, "low", fs=SR, output="sos"), x.mean(1))


def beat_grid(x, bpm, spread=6):
    """(measured tempo, time of the first beat): where the low drums hit."""
    y = np.abs(low(x))
    n = len(y) // 480
    v = y[:n * 480].reshape(n, 480).mean(1)
    on = np.maximum(0, np.diff(np.log(v + 1e-3), prepend=0))
    best = (-1, bpm, 0.0)
    for b in np.arange(bpm - spread, bpm + spread + 0.01, 0.25):
        p = 6000 / b
        for ph in np.arange(0, p, 1):
            i = np.round(np.arange(ph, n - 1, p)).astype(int)
            best = max(best, (float(on[i].mean()), float(b), ph / 100))
    return best[1], best[2]


def full_grid(x, bpm, spread=6):
    """beat_grid for an instrumental, on every frequency: heavy off-beat war drums fool the low-drum measurement."""
    hop, size = SR // 100, 2048
    fr = np.lib.stride_tricks.sliding_window_view(x.mean(1), size)[::hop]
    sp = np.log1p(100 * np.abs(np.fft.rfft(fr * np.hanning(size), axis=1)))
    on = np.maximum(0, np.diff(sp, axis=0)).sum(1)
    best = (-1, bpm, 0.0)
    for b in np.arange(bpm - spread, bpm + spread + 0.01, 0.25):
        p = 6000 / b
        for ph in np.arange(0, p, 1):
            i = np.round(np.arange(ph, len(on) - 1, p)).astype(int)
            best = max(best, (float(on[i].mean()), float(b), ph / 100))
    p = 60 / best[1]
    ph = (best[2] + LATE) % p                            # a hit shows up before its frame starts
    return best[1], 0.0 if p - ph < 0.02 else ph


def sec(x, a, b):
    return x[max(0, int(round(a * SR))):max(0, int(round(b * SR)))]


def spans(words):
    """{line: [start, end]}"""
    out = {}
    for w in words:
        out.setdefault(w["line"], [w["start"], w["end"]])[1] = w["end"]
    return out


def join_ending(x, words, missing, e, ewords, phase, ephase, beat):
    """The take up to its first missing line, then the ending from that line. Works on the takes as they came."""
    first = min(missing)
    s, es = spans(words), spans(ewords)
    if first not in es or first - 1 not in s:
        die(f"the ending does not rap line {first}; it can't be joined")
    on = lambda t, ph: ph + round((t - ph) / beat) * beat
    a = on(s[first - 1][0], phase) + 4 * beat            # where line `first` belongs in the take
    a = max(a, on(s[first - 1][1] + 0.1, phase))
    b = on(es[first][0], ephase)
    if b > es[first][0] - 0.02:
        lead = 0.06                                      # a short crossfade before the beat
    else:
        lead = 0.03
    ref = [t for t in (sec(x, a - 4, a), sec(e, b, b + 4)) if len(t) > SR]
    gain = 10 ** ((lufs(ref[0]) - lufs(ref[1])) / 20) if len(ref) == 2 else 1.0
    head = sec(x, 0, a).copy()
    tail = sec(e, max(0, b - lead), len(e) / SR).copy() * gain
    n = int(round((b - max(0, b - lead)) * SR))
    if n:
        r = np.linspace(0, 1, n)[:, None]
        head[-n:] = head[-n:] * (1 - r) + tail[:n] * r
    keep = [w for w in words if w["line"] < first]
    moved = [{**w, "start": w["start"] + a - b, "end": w["end"] + a - b} for w in ewords if w["line"] >= first]
    return np.concatenate([head, tail[n:]]), keep + moved, {"at": round(a, 2), "from": round(b, 2), "gainDb": round(20 * float(np.log10(gain)), 1)}


def grid_words(lyrics, bpm, phase, seconds):
    """(words, missing) from the beat alone: line k starts 4 beats after line k-1 and its words share the time by their
    syllables. In a chorus line the crowd's answer takes beats 3 and 4. The text is the approved lyric as written."""
    beat, words, missing = 60 / bpm, [], []
    for k, l in enumerate(lyrics):
        t = phase + 4 * k * beat
        if t + 3 * beat > seconds:
            missing.append((k + 1, l["text"]))
            continue
        call, q, answer = l["text"].partition("?")
        if l["section"] == "chorus" and answer.strip():
            parts = [((call + q).split(), t, 1.9 * beat), (answer.split(), t + 2 * beat, 1.8 * beat)]
        else:
            parts = [(l["text"].split(), t, 3.8 * beat)]
        for ws, a, d in parts:
            size = [max(1, len(re.findall(r"[aeiou]+", w.lower()))) for w in ws]
            for w, n in zip(ws, size):
                step = d * n / sum(size)
                words.append({"text": w, "start": round(a, 2), "end": round(a + step, 2), "line": k + 1})
                a += step
    return words, missing


def build(x, words, heard, bpm, phase, style, tail=1.5):
    """The finished track: (audio, words, seconds, notes)."""
    beat = 60 / bpm
    on = lambda t, f=np.ceil: phase + f((t - phase) / beat - 1e-6) * beat
    s = spans(words)
    lines = sorted(s)
    t0, t1 = s[lines[0]][0], s[lines[-1]][1]
    level = np.median([db(sec(x, t, t + 0.4)) for t in np.arange(t0, t1 - 1, 1.0)])
    lows = low(x)[:, None]
    lowlevel = np.median([db(sec(lows, t, t + 0.4)) for t in np.arange(t0, t1 - 1, 1.0)])

    # where the build-up ends: the first beat with drums at the first word (a word may come just before it)
    p0 = max(phase, on(t0 + 0.05, np.floor))
    a0 = p0
    for _ in range(2):
        if db(sec(lows, p0, p0 + 0.4)) > lowlevel - 10:
            break
        p0 += beat
        a0 = max(0.0, t0 - 0.06)

    # long gaps between two lines lose whole bars
    bar, cuts = 4 * beat, []
    for a, b in zip(lines, lines[1:]):
        gap = s[b][0] - s[a][1]
        n = int((gap - KEEP_GAP) // bar)
        if n > 0:
            c = on(s[a][1] + 0.15)
            cuts.append((c, c + n * bar))

    # the end: the take's own if it closes soon after the last word, else cut there and end on a hit
    after = [h for h in heard if h[0] > t1 + 0.12]
    left = len(x) / SR - t1
    own_end = not after and 0.6 <= left <= 3.5
    stop = len(x) / SR if own_end else min(t1 + 0.22, after[0][0] - 0.04 if after else 1e9, len(x) / SR)

    lead = OPENERS * beat
    place = lambda t: lead + (t - p0) - sum(min(t, d) - c for c, d in cuts if t > c)
    end = float(np.ceil(place(stop) / beat - 1e-6) * beat)
    hit = None if own_end else end
    total = round(end if own_end else end + tail, 2)
    out = np.zeros((int(round(total * SR)), 2))
    X = int(0.012 * SR)
    edges = [a0, *[t for c in cuts for t in c], stop]
    for i in range(0, len(edges), 2):
        a, b = edges[i], edges[i + 1]
        pre = 0 if i == 0 else 0.012
        y = sec(x, a - pre, b + (0.0 if i + 2 >= len(edges) else 0.0)).copy()
        if i:
            y[:X] *= np.linspace(0, 1, X)[:, None]
        y = fade(y, 0.0, 0.012 if i + 2 < len(edges) else 0.4 if own_end else 0.09)
        k = int(round(place(a + 1e-9) * SR)) - int(round(pre * SR))
        if k < 0:
            y, k = y[-k:], 0
        y = y[:len(out) - k]
        out[k:k + len(y)] += y

    # the build-up: four beats of the take's own drums without a voice, rising; else rising hits from the library
    spoken = sorted((h[0], h[1]) for h in heard)
    quiet = [(spoken[-1][1] + 0.2 if spoken else 0, len(x) / SR - 0.3)] + [(a[1] + 0.1, b[0] - 0.1) for a, b in zip(spoken, spoken[1:])]
    free = [on(a) for a, b in quiet if on(a) + lead <= b]
    free = [t for t in free if db(sec(x, t, t + lead)) > level - 6]
    free.sort(key=lambda t: not any(abs(t - c) < 0.05 for c, _ in cuts))  # first the bar that was cut out
    n = int(round(lead * SR))
    drums = load_audio(os.path.join(SFX, "war-drums-4.wav"))
    q = int(2.6 * SR)
    peak = q + int(np.argmax(np.abs(drums[q:q + SR // 2]).mean(1)))
    boom = drums[peak - int(0.01 * SR):peak + int(1.4 * SR)].copy()
    boom /= np.abs(boom).max()
    if free:
        out[:n] += fade((sec(x, free[0], free[0] + lead)[:n] * np.linspace(0.45, 1, n)[:, None]), 0.004, 0.012)
    else:
        for i, g in enumerate((0.4, 0.5, 0.62, 0.8)):
            y = fade(boom[:int(beat * 1.1 * SR)].copy(), 0.004, 0.2) * g
            k = int(i * beat * SR)
            out[k:k + len(y)] += y
    if style.get("lead"):
        c = load_audio(os.path.join(SFX, f"{style['lead']}.wav"))[:int((lead + 0.1) * SR)].copy()
        c = fade(c * 0.32 / np.abs(c).max(), 0.01, 0.7)
        out[:len(c)] += c
    if hit is not None:
        y = fade(boom.copy(), 0.004, 0.9) * 0.85
        k = max(0, int((hit - 0.01) * SR))
        y = y[:len(out) - k]
        out[k:k + len(y)] += y
        fade(out, 0, 0.3)
    a = np.abs(out)
    out = np.where(a > 0.95, np.sign(out) * (0.95 + 0.04 * np.tanh((a - 0.95) / 0.04)), out)
    moved = [{**w, "start": round(max(0.0, place(w["start"])), 2), "end": round(min(total, place(w["end"])), 2)} for w in words]
    notes = {"leadIn": {"beats": OPENERS, "from": f"the take's own drums at {free[0]:.2f} s" if free else "rising hits of the library sound war-drums-4"},
             "cutOut": [[round(c, 2), round(d, 2)] for c, d in cuts],
             "ending": "the take's own" if own_end else f"cut at {stop:.2f} s of the take, then a hit of the library sound war-drums-4"}
    return out, moved, total, notes


def cuts_on_words(line, words, n):
    """Where the 2nd ... nth shot of a chant's line starts: a chorus cuts on the crowd's answer, a verse on its commas.
    None when the line gives no such place (then the beats are shared out, as in every other rap)."""
    ends = "?" if line["section"] == "chorus" else ","
    at = [b["start"] for a, b in zip(words, words[1:]) if a["text"].endswith(ends)]
    return at[:n - 1] if n > 1 and len(at) >= n - 1 else None


def timeline(sheet, words, total, bpm, top, fps=30):
    """Shot times from the words, and the stretch of each clip a shot plays."""
    beat, warn = 60 / bpm, []
    lines = sorted({w["line"] for w in words})
    first = spans(words)
    at = {}
    for i, k in enumerate(lines):  # on the beat of its first word (which often comes just before it); in a long gap, earlier
        t = round((first[k][0] + 0.15) / beat)
        if i:
            t = max(at[lines[i - 1]] + 1, min(t, int(np.ceil(first[lines[i - 1]][1] / beat)) + 1))
        at[k] = t if i else OPENERS
    last = int(round(total / beat))
    shots = [{**s, "a": i, "b": i + 1} for i, s in enumerate([s for s in sheet["shots"] if s["line"] == 0][:OPENERS])]
    for i, k in enumerate(lines):
        a, b = at[k], at[lines[i + 1]] if i + 1 < len(lines) else last
        own = [s for s in sheet["shots"] if s["line"] == k]
        if b - a < len(own):
            warn.append(f"line {k} has {b - a} beats for {len(own)} shots; the last {len(own) - max(0, b - a)} left out")
            own = own[:max(0, b - a)]
        on = cuts_on_words(sheet["lyrics"][k - 1], [w for w in words if w["line"] == k], len(own)) if sheet.get("style") == "chant" else None
        if on:  # whole frames, so the picture can't drift from the sound
            edge = [a, *[round(t * fps) / fps / beat for t in on], b]
            if all((q - p) * beat >= 0.2 for p, q in zip(edge, edge[1:])):
                shots += [{**s, "a": p, "b": q} for s, p, q in zip(own, edge, edge[1:])]
                continue
            warn.append(f"line {k} is too quick to cut on its words; its shots sit on the beat")
        n, r = divmod(b - a, max(1, len(own)))
        for j, s in enumerate(own):
            size = n + (1 if j >= len(own) - r else 0)
            shots.append({**s, "a": a, "b": a + size})
            a += size
    out = []
    for i, s in enumerate(shots):
        q = {"n": i + 1, "sheet": s["n"], "from": round(s["a"] * beat, 3), "to": round(s["b"] * beat, 3) if i + 1 < len(shots) else total, "clip": s["clip"], "src": None, "cut": s["cut"]}
        q.update({k: s[k] for k in ("dir", "punch", "ramp", "fx") if k in s})
        if s.get("sfx"):
            q["sfx"] = [{**x, "at": round(min(x["at"], max(0, q["to"] - q["from"] - 0.1)), 2)} for x in s["sfx"]]
        out.append((s["line"], q))
    for clip in {q["clip"] for _, q in out}:
        used = [q for k, q in out if q["clip"] == clip and k]
        need = sum(q["to"] - q["from"] for q in used)
        if used:
            speed = min(top, (CLIP - 0.1) / need)          # most of the clip, never faster than `top`
            t = max(0.05, (CLIP - need * speed) / 2)
            for q in used:
                d = (q["to"] - q["from"]) * speed
                q["src"] = [round(t, 2), round(t + d, 2)]
                t += d
        for k, q in out:
            if q["clip"] == clip and not k:                 # the build-up: a glimpse of the middle, fast
                q["src"] = [2.2, 2.2 + 2 * round(q["to"] - q["from"], 3)]
    return {"seconds": total, "shots": [q for _, q in out]}, warn


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet"); ap.add_argument("music"); ap.add_argument("rap")
    ap.add_argument("--ending"); ap.add_argument("--retime", action="store_true"); ap.add_argument("--shift", type=int); ap.add_argument("--meta", default="{}")
    a = ap.parse_args()
    if not re.fullmatch(r"rap-\d+", a.rap):
        die("bad rap name")
    sheet = read_json(a.sheet)
    if sheet.get("track") != "rap":
        die("this shot sheet is not for a rap")
    niche = os.path.join(ROOT, "niches", sheet["niche"])
    C = read_json(os.path.join(niche, "config.json"))["format"]["cinematic"]
    f = os.path.join(a.music, f"{a.rap}.json")
    doc = read_json(f) if os.path.exists(f) else {}
    doc.update(json.loads(a.meta))
    text = [x["text"] for x in sheet["lyrics"]]
    warn = []
    if a.retime:
        if not doc.get("words"):
            die(f"{a.rap} has no word times")
    else:
        styles = read_json(os.path.join(niche, "rap-styles.json"))
        style = styles["styles"].get(doc.get("style") or styles["default"]) or die("no such rap style")
        names = f"A rap, {sheet['title']}: " + ", ".join(sorted({w for t in text for w in re.findall(r"(?<=[a-z,] )[A-Z][a-z]{3,}", t)})) + "."
        x = load_audio(os.path.join(a.music, f"{a.rap}.mp3"))
        grid = style.get("timing") == "beat-grid"
        if grid and a.ending:
            die("a chant has no separate ending: make another take")
        if a.shift is not None and not grid:
            die("--shift is only for a style timed on the beat grid")
        if not grid:
            heard, words, missing = listen(os.path.join(a.music, f"{a.rap}.mp3"), text, names)
            if not words:
                die("no line of the lyrics was heard in this take")
        if doc.get("beat"):  # made on a beat: its drums give the grid (a rap over them can fool the measurement)
            y = load_audio(os.path.join(a.music, doc["beat"]))
            bpm, phase = full_grid(y, C["bpm"])
            took = full_grid(x, C["bpm"])[0]
            if abs(took - bpm) > 0.6:
                warn.append(f"the take runs at {took:g} beats a minute, its beat at {bpm:g}: listen whether it kept the beat")
        else:
            bpm, phase = beat_grid(x, C["bpm"])
        if abs(bpm - C["bpm"]) > 0.6:
            warn.append(f"the take runs at {bpm:g} beats a minute, not {C['bpm']}")
        if grid:
            if a.shift is not None:
                doc["shift"] = a.shift
            words, missing = grid_words(sheet["lyrics"], bpm, phase + doc.get("shift", 0) * 60 / bpm, len(x) / SR)
            if not words:
                die("the take is too short for one line")
            # what comes after the last line is unknown: count it as voice, so it is cut and never used as build-up
            stop = words[-1]["end"] + 0.27
            heard = [(w["start"], w["end"], w["text"]) for w in words] + ([(stop, len(x) / SR, "")] if stop < len(x) / SR else [])
            doc["captionTiming"] = "beat-grid"  # "timing" is Studio's hash of the shots
            warn.append("timed on the beat, not heard: listen that every line is there, in order and on time")
        gone = [k for k, _ in missing]
        joined = doc.get("joined")
        ending = a.ending or (joined or {}).get("audio")
        if ending:
            if not gone or gone != list(range(gone[0], len(text) + 1)):
                die("an ending can only be joined when the take skips its last lines")
            e = load_audio(os.path.join(a.music, ending))
            k0 = max(1, gone[0] - 2)                         # an ending raps two lines before the missing ones as well
            eh, ew, em = listen(os.path.join(a.music, ending), text[k0 - 1:], names)
            ew = [{**w, "line": w["line"] + k0 - 1} for w in ew]
            _, ephase = beat_grid(e, bpm, 0)  # too short to measure a tempo; it was asked for at the same one
            x, words, how = join_ending(x, words, gone, e, ew, phase, ephase, 60 / bpm)
            heard = [h for h in heard if h[1] <= how["at"]] + [(h[0] + how["at"] - how["from"], h[1] + how["at"] - how["from"], h[2]) for h in eh if h[0] >= how["from"] - 0.3]
            doc["joined"] = {"audio": ending, **how}
            gone = [k0 - 1 + k for k, _ in em if k0 - 1 + k >= gone[0]]
        y, words, total, notes = build(x, words, heard, bpm, phase, style, 2.0 if grid else 1.5)
        for w in words:
            w["start"], w["end"] = float(w["start"]), float(w["end"])
        sf.write(os.path.join(a.music, f"{a.rap}.wav"), y, SR)
        doc.update(notes)
        doc.update(edit=f"{a.rap}.wav", seconds=total, bpm=bpm, words=words, missing=gone)
        if gone:
            warn.append("not rapped: " + "; ".join(f"line {k} \"{text[k - 1]}\"" for k in gone))
        lo, hi = C["rap"]["lengthSec"]
        if not gone and not lo <= total <= hi:
            warn.append(f"the reel is {total} s; {lo}-{hi} s is the target")
    doc["timeline"], more = timeline(sheet, doc["words"], doc["seconds"], doc["bpm"], C["rap"]["maxSpeed"], C["fps"])
    warn += more
    part = [x["section"] for x in sheet["lyrics"]]
    # a chant drops where its chorus comes back after the first verse
    mark = "drop" if "drop" in part else "chorus"
    drops = [w["start"] for w in doc["words"] if part[w["line"] - 1] == mark and (mark == "drop" or "verse1" in part[:w["line"] - 1])]
    doc["drop"] = round(drops[0], 2) if drops else None
    doc["warnings"] = warn
    with open(f + ".part", "w", encoding="utf8") as g:
        json.dump(doc, g, indent=2, ensure_ascii=False)
        g.write("\n")
    os.replace(f + ".part", f)
    for w in warn:
        print("WARN ", w)
    print(f"OK    {a.rap}: {doc['seconds']} s, {len(text) - len(doc['missing'])} of {len(text)} lines, {len(doc['timeline']['shots'])} shots")


if __name__ == "__main__":
    main()
