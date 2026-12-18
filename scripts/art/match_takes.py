"""Continuous takes (owner, 2026-12-17): find where each camera-led take should cut into the next.

Usage: .venv/Scripts/python.exe scripts/art/match_takes.py storyboards/<slug>.storyboard.json [--write]

A camera-led take plays straight through its scenes and cuts into the next take at the frame where the two
match: take k lands on take k+1's first painting, so somewhere in take k's last seconds there is a frame that
looks like take k+1's opening. This compares take k's ending (the last 4 s, after its middle seam) with take k+1's
opening, frame by frame, and picks the closest pair. The last take is matched with the first (the loop).

Pose match (owner, 2026-12-17, markandeya-pralaya take 4 -> 5): a whole-frame comparison misses a head that is bowed
in one take and raised in the next (the face is a small part of the frame, the water and sky match anyway). So each
pair is scored twice, on the whole frame and on the subject area (the middle of the frame, upper half: where the
figure's head and shoulders sit in a portrait composition), and the worse of the two counts. The next take is
searched up to 4 s in, because its model may open on another pose and reach the landing pose a few seconds later.

Superimposed at the bridge (owner, 2026-12-17: "much cleaner"): a take is not played through its landing (that
showed the next painting twice: once as take k lands, again as take k+1 opens). It is cut at its bridge's peak, the
frame the bridge fills: of the frames far from both the painting before the bridge and the landing (at least half
the largest such difference), the one with the least fine detail (the white of a flash, a robe across the lens), and the next take fades in over `--blend` seconds (default 0.5; the incoming take's first scene gets
`blend`) while take k keeps playing under it (renderer TakeTrack). A take with no clear bridge (its peak differs from
both sides by less than BRIDGE_MIN), or one whose peak would play its scene outside 0.6-1.5x, keeps the matched cut.
At the loop (the last take back to take 1) the video ends on the bridge's peak and replays from frame 0.

Fade before the peak (owner, 2026-12-17, sekhmet-destruction take 2 -> 3): the fade must be over when the outgoing take
reaches its peak, or the bridge clears under the fade into the outgoing take's own (differently framed) landing while
the next take fades in on top: two framings of one painting at once. So a join between takes is cut `blend` seconds
of outgoing playback before the peak (the outgoing take plays on under the fade and reaches the peak as the fade ends).
At the loop the video ends on the peak and take 1's opening frame fades in over its last `blend` seconds (take 1's
first scene gets `blend` too; renderer TakeTrack), so the last frame is the first and the replay is seamless.

Speeds: a cut moves both neighbouring scenes' playback speed (scene time / narration time). Pairs that would play a
scene outside 0.6-1.5x (validate-storyboard refuses those) are never chosen; among equally good pairs the one with
both speeds inside 0.75-1.35x wins, then the earliest. Durations come from the .voiced storyboard when it exists
(measured), else from the plan.

Prints, per take boundary, the cut time in take k (its last scene's `seam`) and the start time in take k+1 (its
first scene's `from`), the match score and each scene's playback speed. --write puts them into the storyboard
and its .voiced copy (visual fields only: the last scene's seam, the first scene's from; a take's later scene gets
from = the scene before's seam, and `to` is removed). The middle seam (where a take turns into its second
painting) is left as it is.
"""
import json
import sys
from pathlib import Path

import av
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "renderer" / "public"
W, H = 48, 84
# the subject area, as fractions of the frame (x0, y0, x1, y1), and its thumbnail size
SUBJECT = (0.2, 0.05, 0.8, 0.5)
SW, SH = 60, 70
HEAD_MAX = 4.0        # how far into the next take to look for its landing pose
BRIDGE_MIN = 0.02     # a bridge peak must differ from both sides by at least this
BLEND = 0.5           # default superimpose, seconds
HARD = (0.6, 1.5)     # validate-storyboard refuses a continuous-take scene outside this speed
SOFT = (0.75, 1.35)   # and warns outside this
# above this mean squared difference two frames do not match (the renderer blends such a cut: TakeTrack POOR_CUT)
POOR = 0.02


def frames(src: str, t0: float, t1: float):
    """(time, thumbnail) for every frame of the file between t0 and t1 seconds."""
    out = []
    with av.open(str(PUB / src)) as c:
        s = c.streams.video[0]
        c.seek(int(max(0.0, t0 - 0.5) / s.time_base), stream=s)
        for f in c.decode(s):
            t = float(f.pts * s.time_base)
            if t < t0 - 1e-3:
                continue
            if t > t1:
                break
            im = f.to_image()
            w, h = im.size
            box = (int(w * SUBJECT[0]), int(h * SUBJECT[1]), int(w * SUBJECT[2]), int(h * SUBJECT[3]))
            out.append((t, np.asarray(im.resize((W, H)), dtype=np.float32) / 255.0,
                        np.asarray(im.crop(box).resize((SW, SH)), dtype=np.float32) / 255.0))
    return out


def detail(a):
    """How much fine detail a frame has (mean brightness gradient): low where a bridge fills the frame."""
    g = a[1].mean(axis=2)
    return float(np.abs(np.diff(g, axis=0)).mean() + np.abs(np.diff(g, axis=1)).mean())


def score(a, b):
    """The worse of the whole-frame and the subject-area mean squared difference."""
    return max(float(np.mean((a[1] - b[1]) ** 2)), float(np.mean((a[2] - b[2]) ** 2)))


def groups(scenes):
    """Runs of consecutive scenes on the same clip file: the takes, in order."""
    out = []
    for k, s in enumerate(scenes):
        v = s.get("visual") or {}
        if out and out[-1]["src"] == v.get("src"):
            out[-1]["idx"].append(k)
        else:
            out.append({"src": v.get("src"), "idx": [k]})
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    write = "--write" in sys.argv
    blend = BLEND
    for a in sys.argv[1:]:
        if a.startswith("--blend="):
            blend = float(a.split("=", 1)[1])
    if not args:
        sys.exit(__doc__)
    path = ROOT / args[0] if not Path(args[0]).is_absolute() else Path(args[0])
    sb = json.loads(path.read_text(encoding="utf-8"))
    sc = sb["scenes"]
    voiced = path.with_name(path.name.replace(".storyboard.json", ".voiced.storyboard.json"))
    if ".voiced." not in path.name and voiced.exists():
        vs = json.loads(voiced.read_text(encoding="utf-8"))["scenes"]
        dur = {s["id"]: s.get("durationSec") for s in vs}
    else:
        dur = {s["id"]: s.get("durationSec") for s in sc}
    if any((s.get("visual") or {}).get("type") != "clip" for s in sc):
        sys.exit("every scene must be a clip (a filled camera-led take video)")
    G = groups(sc)
    if not any(len(g["idx"]) > 1 for g in G):
        sys.exit("no take spans two scenes: this is not a camera-led take video")
    cut = {}
    for gi, g in enumerate(G):
        h = G[(gi + 1) % len(G)]
        L = sc[g["idx"][-1]]
        last = L["visual"]
        clip_sec = last.get("clipSec") or 5.0
        mid = sc[g["idx"][-2]]["visual"]["seam"] if len(g["idx"]) > 1 else 0.0
        # where the take's last scene starts, and where the next take's first scene ends (its middle seam; a take
        # of one scene: its current seam)
        a_l = mid if len(g["idx"]) > 1 else (last.get("from") or 0.0)
        F = sc[h["idx"][0]]
        e_f = F["visual"].get("seam") or (F["visual"].get("clipSec") or 5.0)
        d_l, d_f = dur.get(L["id"]), dur.get(F["id"])

        def speeds(ti, tj):
            return ((ti - a_l) / d_l if d_l else 1.0, (e_f - tj) / d_f if d_f else 1.0)

        def inside(r, lim):
            return lim[0] <= r[0] <= lim[1] and lim[0] <= r[1] <= lim[1]

        tail = frames(g["src"], max(mid + 0.5, clip_sec - 4.0), clip_sec)
        head = frames(h["src"], 0.0, min(HEAD_MAX, e_f - 0.5))
        pairs = [(score(a, b), a[0], b[0]) for a in tail for b in head]
        ok = [p for p in pairs if inside(speeds(p[1], p[2]), HARD)] or pairs
        low = min(p[0] for p in ok)
        # near-best pairs: the take has landed once its frames match about as well as they ever do; prefer comfortable
        # speeds, then the earliest (no footage lingering on a painting that is already the next take's)
        good = [p for p in ok if p[0] <= low * 1.3 + 0.0015]
        d, ti, tj = min(good, key=lambda p: (not inside(speeds(p[1], p[2]), SOFT), round(p[1], 3), p[2]))
        if low > POOR:
            # no frame of take k really looks like take k+1's opening (it never quite landed): play it to its end and
            # start the next from its first frame; the renderer blends a poor cut over a few frames
            d, ti, tj = low, round(clip_sec - 0.05, 3), 0.0
        # the bridge's peak: before ti, the frame least like both the painting before the bridge and the landing
        land = min(head, key=lambda b: abs(b[0] - tj))
        before = tail[0]
        win = [a for a in tail if tail[0][0] + 0.5 <= a[0] <= ti]
        # far from both sides (the bridge, not the camera drifting), then the one with the least detail: the frame
        # the bridge fills (the white of the flash, the robe across the lens)
        bs = {a[0]: min(score(a, before), score(a, land)) for a in win}
        top = max(bs.values(), default=0.0)
        peak = min((a for a in win if bs[a[0]] >= top * 0.5), key=detail, default=None)
        how = "matched cut"
        if peak is not None:
            pb = min(score(peak, before), score(peak, land))
            # a join between takes: cut so the outgoing take reaches the peak as the fade ends (it keeps playing under
            # the fade at about its scene's speed); the loop ends on the peak itself (the fade sits before the end)
            r_out = speeds(peak[0], tj)[0]
            early = 0.0 if gi == len(G) - 1 or blend <= 0 else blend * r_out
            pt = max(win[0][0], peak[0] - early)
            if pb >= BRIDGE_MIN and inside(speeds(pt, tj), HARD):
                ti, how = pt, f"bridge peak at {peak[0]:.3f}s (it differs {pb:.3f} from both sides){f', cut {early:.2f}s before it for the fade' if early else ''}"
            elif pb >= BRIDGE_MIN:
                how = "matched cut (the bridge peak would play a scene outside 0.6-1.5x)"
            else:
                how = "matched cut (no clear bridge)"
        cut[gi] = (round(ti, 3), round(tj, 3), d, how)
        note = "" if d <= POOR else "  <- a poor landing match: a redo candidate"
        print(f"{Path(g['src']).stem} -> {Path(h['src']).stem}: cut at {ti:.3f}s ({how}), next starts at {tj:.3f}s (landing difference {d:.4f}){note}")
    # the parts, as the renderer plays them
    V = [dict(s["visual"]) for s in sc]
    for gi, g in enumerate(G):
        ti = cut[gi][0]
        tj = cut[(gi - 1) % len(G)][1]
        for n, k in enumerate(g["idx"]):
            V[k].pop("to", None)
            V[k].pop("blend", None)
            if n == 0:
                # take 1's blend is the loop's: it fades in over the end of the video
                if blend > 0:
                    V[k]["blend"] = blend
                if tj > 0:
                    V[k]["from"] = tj
                else:
                    V[k].pop("from", None)
            else:
                V[k]["from"] = V[g["idx"][n - 1]]["seam"]
            if n == len(g["idx"]) - 1:
                V[k]["seam"] = ti
    for k, s in enumerate(sc):
        a = V[k].get("from", 0.0)
        b = V[k]["seam"]
        r = (b - a) / dur[s["id"]] if dur.get(s["id"]) else None
        flag = "" if r is None or SOFT[0] <= r <= SOFT[1] else f"  <- outside {SOFT[0]}-{SOFT[1]}x"
        print(f"  scene {s['id']:<10} {a:6.2f}-{b:6.2f}s of {Path(V[k]['src']).stem}" + (f"  at {r:.2f}x{flag}" if r else ""))
    if write:
        for p in (path, path.with_name(path.name.replace(".storyboard.json", ".voiced.storyboard.json"))):
            if not p.exists():
                continue
            doc = json.loads(p.read_text(encoding="utf-8"))
            for k, s in enumerate(doc["scenes"]):
                v = s["visual"]
                for key in ("from", "to", "blend"):
                    v.pop(key, None)
                for key in ("from", "blend"):
                    if key in V[k]:
                        v[key] = V[k][key]
                v["seam"] = V[k]["seam"]
            p.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"wrote {p.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
