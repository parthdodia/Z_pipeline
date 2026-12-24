"""Stall check (owner, 2026-12-24; docs/prd-takes-first-joins.md part D): does the picture stand still at a join?

Usage: .venv/Scripts/python.exe -I scripts/video/check_stalls.py <slug> [video.mp4]

check_cuts.py finds pops (a sudden jump). This finds the opposite: a stretch where the picture nearly stops. Inside a
continuous camera move a quiet stretch reads as calm; at a seam between two separately made clips it reads as a stop
(a clip settling on its end frame, then the next one starting from rest). Measured on the posted finals, 2026-12-24:
gandhari-curse 9% near-still and none at a join; abhimanyu-chakravyuha 17%, one right after every transition landing.

The motion at a frame is the mean absolute difference between it and the frame before (48x84 thumbnails), smoothed
over SMOOTH_SEC. A frame is near-still below STILL_FRAC of the video's median motion (never below STILL_FLOOR). A
stall is a near-still run of at least STALL_SEC that reaches a join or starts within JOIN_AFTER after it (a quiet stretch that ends before the join is the take's own calm):
where a take starts on a new clip file, where a quick transition starts and where it lands, and the loop.

check_cuts.py calls stalls() with the frames it has already decoded and writes the result into
out/<slug>-preview-cuts.json ("stalls", "stallsOk"); run alone, this prints the same and writes nothing.
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SMOOTH_SEC = 0.33
STILL_FRAC = 0.35
STILL_FLOOR = 0.001
STALL_SEC = 0.6
JOIN_BEFORE, JOIN_AFTER = 0.0, 1.0


def join_times(sb: dict) -> list:
    """Every seam between separately made clips, from the voiced storyboard: take starts, transition starts and
    landings, and the loop (the video's end)."""
    out, t, prev = [], 0.0, None
    scenes = sb["scenes"]
    tr = {x.get("after"): float(x.get("sec") or 0) for x in sb.get("transitions") or [] if x.get("after") != scenes[-1]["id"]}
    for s in scenes:
        src = (s.get("visual") or {}).get("src")
        if prev is not None and src != prev:
            out.append({"t": round(t, 3), "what": f"take {Path(src or '').stem} starts"})
        prev = src
        t += float(s.get("durationSec") or 0)
        if s["id"] in tr:
            out.append({"t": round(t - tr[s["id"]], 3), "what": f"the transition after {s['id']} starts"})
            out.append({"t": round(t, 3), "what": f"the transition after {s['id']} lands"})
    out.append({"t": round(t, 3), "what": "the loop"})
    # a transition's landing and the next take's start are the same moment: keep one
    seen, uniq = set(), []
    for j in sorted(out, key=lambda j: j["t"]):
        key = round(j["t"], 1)
        if key in seen:
            continue
        seen.add(key)
        uniq.append(j)
    return uniq


def stalls(frames: list, times: list, fps: float, joins: list) -> dict:
    """frames: thumbnails (float arrays, same size), times: their seconds. Returns {median, threshold, stillShare,
    stalls: [{t, sec, motion, join}]} with only the near-still runs at a join."""
    n = len(frames)
    if n < 3:
        return {"median": 0.0, "threshold": 0.0, "stillShare": 0.0, "stalls": []}
    m = np.array([0.0] + [float(np.abs(frames[i] - frames[i - 1]).mean()) for i in range(1, n)])
    k = max(1, round(SMOOTH_SEC * fps))
    ms = np.convolve(m, np.ones(k) / k, mode="same")
    med = float(np.median(ms))
    thr = max(STILL_FRAC * med, STILL_FLOOR)
    still = ms < thr
    runs, start = [], None
    for i, st in enumerate(still):
        if st and start is None:
            start = i
        if (not st or i == n - 1) and start is not None:
            end = i if not st else i + 1
            runs.append((start, end))
            start = None
    total_still = sum((e - s) / fps for s, e in runs if (e - s) / fps >= 0.4)
    out = []
    for s, e in runs:
        t0, t1 = times[s], times[min(n - 1, e - 1)] + 1 / fps
        if t1 - t0 < STALL_SEC:
            continue
        near = [j for j in joins if t0 <= j["t"] + JOIN_AFTER and t1 >= j["t"] - JOIN_BEFORE]
        if not near:
            continue
        j = min(near, key=lambda j: abs(j["t"] - t0))
        out.append({"t": round(t0, 2), "sec": round(t1 - t0, 2), "motion": round(float(ms[s:e].mean()), 4), "join": j})
    return {"median": round(med, 4), "threshold": round(thr, 4), "stillShare": round(total_still / max(1e-6, times[-1]), 3), "stalls": out}


def main():
    import av
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    slug = args[0]
    video = ROOT / (args[1] if len(args) > 1 else f"out/{slug}-preview.mp4")
    sbp = ROOT / "storyboards" / f"{slug}.voiced.storyboard.json"
    if not video.exists() or not sbp.exists():
        print(f"missing {video if not video.exists() else sbp}")
        sys.exit(2)
    sb = json.loads(sbp.read_text(encoding="utf-8"))
    frames, times = [], []
    with av.open(str(video)) as c:
        s = c.streams.video[0]
        fps = float(s.average_rate or 30)
        for f in c.decode(s):
            frames.append(np.asarray(f.to_image().resize((48, 84)), dtype=np.float32) / 255.0)
            times.append(float(f.pts * s.time_base))
    r = stalls(frames, times, fps, join_times(sb))
    print(f"near-still {100 * r['stillShare']:.0f}% of the video (median motion {r['median']}, threshold {r['threshold']})")
    for x in r["stalls"]:
        print(f"STALL {x['t']:.2f} s for {x['sec']:.2f} s at {x['join']['what']} ({x['join']['t']:.2f} s)")
    print("no stall at a join" if not r["stalls"] else f"{len(r['stalls'])} stall(s) at a join")


if __name__ == "__main__":
    main()
