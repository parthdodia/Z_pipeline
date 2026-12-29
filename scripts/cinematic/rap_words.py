"""Time each word of a rap for the captions at the bottom of the reel (owner, 2026-12-28; docs/prd-cinematic-niche.md).

  .venv/Scripts/python.exe scripts/cinematic/rap_words.py <slug> rap-N

Whisper hears when words are rapped; the words shown always come from the lyrics file named in rap-N.json. Writes
"words" [{text, start, end, line}] into rap-N.json. A lyric line that is not rapped gets no captions and is reported.
"""
import argparse
import difflib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media import ROOT, SR, load_audio, read_json  # noqa: E402

os.environ["HF_HOME"] = os.path.join(ROOT, ".cache", "huggingface")
GAP = 0.55  # cost of a lyric word not heard, or a heard word not in the lyrics


def plain(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def hear(path, names="A rap about Karna, Arjuna and Krishna: chariots, arrows, the wheel, the sun."):
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    x = resample_poly(load_audio(path).mean(1), 1, SR // 16000).astype("float32")
    m = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4)
    segs, _ = m.transcribe(x, word_timestamps=True, beam_size=5, condition_on_previous_text=False,
                           initial_prompt=names)
    return [(float(w.start), float(w.end), w.word.strip()) for s in segs for w in s.words
            if plain(w.word) and w.end - w.start > 0.02]  # words without length are the recogniser stuck in a loop


def align(want, heard):
    """For each lyric word the index of the heard word at its place, or None."""
    n, m = len(want), len(heard)
    cost = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        for j in range(m + 1):
            if i and j:
                sim = difflib.SequenceMatcher(None, want[i - 1], heard[j - 1]).ratio()
                cost[i][j] = min(cost[i - 1][j - 1] + 1 - sim, cost[i - 1][j] + GAP, cost[i][j - 1] + GAP)
            else:
                cost[i][j] = (i + j) * GAP
    out, i, j = [None] * n, n, m
    while i and j:
        sim = difflib.SequenceMatcher(None, want[i - 1], heard[j - 1]).ratio()
        if abs(cost[i][j] - (cost[i - 1][j - 1] + 1 - sim)) < 1e-9:
            out[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif abs(cost[i][j] - (cost[i - 1][j] + GAP)) < 1e-9:
            i -= 1
        else:
            j -= 1
    return out


def listen(path, lines, names):
    """(heard, words, missing) of a take. A line that seems missing is listened for once more, without the names."""
    best = None
    for prompt in (names, "A rap song."):
        heard = hear(path, prompt)
        words, missing = time_words(lines, heard)
        if best is None or len(missing) < len(best[2]):
            best = (heard, words, missing)
        if not missing:
            break
    return best


def time_words(lines, heard):
    flat = [(k, w) for k, line in enumerate(lines) for w in line.split()]
    hit = align([plain(w) for _, w in flat], [plain(h[2]) for h in heard])
    words, missing = [], []
    for k, line in enumerate(lines):
        ix = [i for i, (q, _) in enumerate(flat) if q == k]
        got = [i for i in ix if hit[i] is not None]
        # heard for real: half the words sound like the lyrics, over a believable length of time
        real = [i for i in got if difflib.SequenceMatcher(None, plain(flat[i][1]), plain(heard[hit[i]][2])).ratio() >= 0.5]
        if len(real) < len(ix) / 2 or heard[hit[real[-1]]][1] - heard[hit[real[0]]][0] < 0.08 * len(ix):
            missing.append((k + 1, line))
            continue
        t = {i: [heard[hit[i]][0], heard[hit[i]][1]] for i in got}
        for i in ix:  # a word Whisper missed shares the time between its neighbours
            if i in t:
                continue
            a = max((g for g in got if g < i), default=None)
            b = min((g for g in got if g > i), default=None)
            lo = t[a][1] if a is not None else t[b][0] - 0.2 * (b - ix[0])
            hi = t[b][0] if b is not None else t[a][1] + 0.2 * (ix[-1] - a)
            first, last = (a + 1 if a is not None else ix[0]), (b - 1 if b is not None else ix[-1])
            step = max(0.0, hi - lo) / (last - first + 1)
            t[i] = [lo + step * (i - first), lo + step * (i - first + 1)]
        for i in ix:
            words.append({"text": flat[i][1], "start": max(0.0, t[i][0]), "end": t[i][1], "line": k + 1})
    for a, b in zip(words, words[1:]):  # in order; the highlight moves straight to the next word of a line
        b["start"] = max(b["start"], a["start"] + 0.06)
        a["end"] = b["start"] if a["line"] == b["line"] else min(max(a["end"], a["start"] + 0.06), b["start"])
    for w in words:
        w["start"], w["end"] = round(w["start"], 2), round(w["end"], 2)
    return words, missing


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug"); ap.add_argument("rap")
    a = ap.parse_args()
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.slug) or not re.fullmatch(r"rap-\d+", a.rap):
        sys.exit("ERROR bad slug or rap")
    d = os.path.join(ROOT, "art", "videos", a.slug, "music")
    f = os.path.join(d, f"{a.rap}.json")
    doc = read_json(f)
    wav = os.path.join(d, f"{a.rap}.wav")
    with open(os.path.join(ROOT, doc["lyrics"]), encoding="utf8") as g:
        lines = [x.strip() for x in g if x.strip()]
    words, missing = time_words(lines, hear(wav if os.path.exists(wav) else os.path.join(d, doc["audio"])))
    doc["words"] = words
    with open(f + ".part", "w", encoding="utf8") as g:
        json.dump(doc, g, indent=2, ensure_ascii=False)
        g.write("\n")
    os.replace(f + ".part", f)
    for k, line in missing:
        print(f"WARN  line {k} is not heard, so it gets no captions: {line}")
    print(f"Done: {len(words)} words, {words[0]['start']}-{words[-1]['end']} s")


if __name__ == "__main__":
    main()
