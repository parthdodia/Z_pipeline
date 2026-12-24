"""Preview check (owner, 2026-12-21; docs/seamless-joins.md): does the rendered video change abruptly anywhere?

Usage: .venv/Scripts/python.exe -I scripts/video/check_cuts.py <slug> [video.mp4]

Reads the rendered preview (out/<slug>-preview.mp4 by default) and its voiced storyboard. Every frame is shrunk to a
48x84 thumbnail. The change at a frame is the mean absolute difference between it and the frame WINDOW_SEC later (a
short fade spreads a jump over a few frames, so single frame steps miss it). A pop is a change that is both large (at
least POP_MIN) and sudden: at least POP_RATIO times the largest change in the calm stretches CTX_NEAR-CTX_FAR seconds
before and after it. A planned bridge (a flash swelling, a robe across the lens) or a camera move changes the picture
steadily over half a second or more, so its surroundings change too; a pop stands alone. Neighbouring pop frames are
one pop (the largest is kept). Each pop is tied to the nearest take join (where a take's first scene
starts, the loop at the end) when it is within JOIN_NEAR seconds, else reported as inside a take.

Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md) are cut in on purpose: a change within JOIN_NEAR
of a transition's start is listed as "planned" and does not count; its landing on the next take is checked as a join.

Writes out/<slug>-preview-cuts.json ({checkedAt, video, ok, pops: [{t, change, ratio, join?: {scene, take, from}}]})
and prints one line per pop.
Also the stall check (scripts/video/check_stalls.py, PRD takes-first part D): "stalls" (near-still runs of 0.6 s or
more at a join), "stallsOk", "stillShare". Stalls are reported, never fixed by themselves, and do not change "ok".
Exit code 0 always (the result is the file); 2 when the video or storyboard is missing.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import av
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_stalls import join_times, stalls  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
W, H = 48, 84
# calibrated 2026-12-21 on gandhari-curse's preview with 4-frame joins: the pop at 26.6 s (a dark take landing, a
# bright take opening) and the bridge peaks and caption changes around it
# the 4-frame joins popped at 26.6 s (change 0.118, 7.9x its surroundings) and at the loop (0.155, 4.1x); the largest
# ordinary change (camera and captions) was 2.4x
WINDOW_SEC = 0.13
POP_MIN = 0.06
POP_RATIO = 3.0
CTX_NEAR, CTX_FAR = 0.27, 0.6
JOIN_NEAR = 0.6


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    slug = args[0]
    video = ROOT / (args[1] if len(args) > 1 else f"out/{slug}-preview.mp4")
    sbp = ROOT / "storyboards" / f"{slug}.voiced.storyboard.json"
    if not video.exists() or not sbp.exists():
        print(f"missing {video.relative_to(ROOT) if not video.exists() else sbp.relative_to(ROOT)}")
        sys.exit(2)
    sb = json.loads(sbp.read_text(encoding="utf-8"))
    # the joins: where a scene starts on a different clip file from the one before (a take's first scene), and the end
    joins, t, prev = [], 0.0, None
    total = sum(float(s.get("durationSec") or 0) for s in sb["scenes"])
    for s in sb["scenes"]:
        src = (s.get("visual") or {}).get("src")
        if prev is not None and src != prev:
            joins.append({"t": round(t, 3), "scene": s["id"], "take": Path(src or "").stem, "from": Path(prev or "").stem})
        prev = src
        t += float(s.get("durationSec") or 0)
    # quick transitions: the planned cut in (the start of the pause after their scene)
    planned, t2 = [], 0.0
    tr = {x.get("after"): float(x.get("sec") or 0) for x in sb.get("transitions") or []}
    for s in sb["scenes"]:
        t2 += float(s.get("durationSec") or 0)
        if s["id"] in tr:
            planned.append({"t": round(t2 - tr[s["id"]], 3), "after": s["id"]})
            joins.append({"t": round(t2, 3), "scene": s["id"], "take": "the next take", "from": f"transition-{s['id']}"})
    first = sb["scenes"][0]
    joins.append({"t": round(total, 3), "scene": first["id"], "take": Path((first.get("visual") or {}).get("src") or "").stem,
                  "from": Path(prev or "").stem, "loop": True})
    frames, times = [], []
    with av.open(str(video)) as c:
        s = c.streams.video[0]
        fps = float(s.average_rate or 30)
        for f in c.decode(s):
            frames.append(np.asarray(f.to_image().resize((W, H)), dtype=np.float32) / 255.0)
            times.append(float(f.pts * s.time_base))
    n = len(frames)
    k = max(1, round(WINDOW_SEC * fps))
    d = np.array([float(np.abs(frames[min(n - 1, i + k)] - frames[i]).mean()) for i in range(n)])
    a0, a1 = round(CTX_NEAR * fps), round(CTX_FAR * fps)
    found = []
    for i, x in enumerate(d):
        if x < POP_MIN:
            continue
        before, after = d[max(0, i - a1):max(0, i - a0)], d[min(n, i + k + a0):min(n, i + k + a1)]
        ref = max(float(before.max()) if before.size else 0.0, float(after.max()) if after.size else 0.0)
        ratio = x / max(ref, 1e-4)
        if ratio >= POP_RATIO:
            found.append((i, float(x), ratio))
    # one pop per burst of neighbouring frames: the largest
    pops, group = [], []
    for item in found + [None]:
        if item is not None and (not group or item[0] - group[-1][0] <= k):
            group.append(item)
            continue
        if group:
            i, x, ratio = max(group, key=lambda g: g[1])
            tm = times[min(n - 1, i + k // 2)]
            p = {"t": round(tm, 2), "change": round(x, 3), "ratio": round(ratio, 1)}
            near = min(joins, key=lambda j: abs(j["t"] - tm))
            if abs(near["t"] - tm) <= JOIN_NEAR:
                p["join"] = near
            cut_in = min(planned, key=lambda j: abs(j["t"] - tm), default=None)
            if cut_in and abs(cut_in["t"] - tm) <= JOIN_NEAR:
                p["planned"] = f"the cut into the quick transition after {cut_in['after']}"
            pops.append(p)
        group = [item] if item is not None else []
    doc = {"checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "video": video.relative_to(ROOT).as_posix(),
           "videoMtime": video.stat().st_mtime, "limits": {"change": POP_MIN, "ratio": POP_RATIO},
           "ok": not [p for p in pops if not p.get("planned")], "pops": [p for p in pops if not p.get("planned")],
           "plannedCuts": [p for p in pops if p.get("planned")], "joins": joins}
    st =stalls(frames, times, fps, join_times(sb))
    doc.update({"stalls": st["stalls"], "stallsOk": not st["stalls"], "stillShare": st["stillShare"]})
    out = ROOT / "out" / f"{slug}-preview-cuts.json"
    out.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    for p in pops:
        if p.get("planned"):
            print(f"cut  {p['t']:.2f} s: {p['planned']} (planned)")
            continue
        j = p.get("join")
        where = f"at the join into {j['take']} (scene {j['scene']})" if j else "inside a take"
        print(f"POP  {p['t']:.2f} s: change {p['change']} ({p['ratio']}x its neighbours) {where}")
    for x in st["stalls"]:
        print(f"STALL {x['t']:.2f} s for {x['sec']:.2f} s at {x['join']['what']}")
    real = [p for p in pops if not p.get("planned")]
    print(f"{'smooth: no abrupt changes' if not real else f'{len(real)} abrupt change(s)'}: {out.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()
