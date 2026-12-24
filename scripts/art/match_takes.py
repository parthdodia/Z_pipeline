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

Hard cuts (owner, 2026-12-19; docs/prd-mahabharata-niche.md section B): where a take's last scene's plan transition is
"cut" (only in niches with format.hardCuts; never the loop), there is no landing to match and no bridge. Take k ends
on its own painting: at its file's end when it never reaches the next painting (a take prompted for a hard cut), else
just before it starts to leave its own picture (an older take that morphs). Take k+1 starts at 0 on its own painting,
and its first scene gets `cut: true` and no `blend` (renderer TakeTrack: no fade).

Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): where the storyboard's `transitions` list a
transition after take k's last scene, a short clip plays over the pause after that scene and lands on take k+1's first
frame. Take k ends on its own picture, as at a hard cut, but where its narration ends (the pause is not its time), and
take k+1 starts at 0 with no `from`, `blend`, `cut` or `tone` (the renderer starts it without a fade after a
transition). The transition's end frame is that first frame (studio-tool first-frame), so it must stay at 0.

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
BLEND_MAX = 1.0       # the longest fade: for joins whose frames differ (docs/seamless-joins.md, owner 2026-12-21)
TONE_MIN = 0.05       # a brightness ratio this close to 1 needs no tone
TONE_LIM = (0.6, 1.6)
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


def luma(a):
    """Mean brightness of a thumbnail frame (0-1)."""
    x = a[1]
    return float((0.299 * x[..., 0] + 0.587 * x[..., 1] + 0.114 * x[..., 2]).mean())


def join_blend(base, ref, land, floor=0.0):
    """The fade for one join (owner, 2026-12-21): the base fade where the two frames match, longer (up to BLEND_MAX)
    as their picture or brightness differ, and never shorter than a per-join floor (joins-overrides.json)."""
    if base <= 0:
        return base
    sev = max((score(ref, land) - 0.01) / 0.04, (abs(luma(ref) - luma(land)) - 0.05) / 0.10, 0.0)
    return round(max(floor, min(BLEND_MAX, base + min(1.0, sev) * (BLEND_MAX - base))), 2)


def join_tone(out_frame, in_frame):
    """The incoming take's brightness at the start of its fade, as a factor (it eases to 1): the outgoing frame's
    brightness over the incoming one's, so a dark landing does not pop into a bright opening. None when close to 1."""
    li = luma(in_frame)
    if li <= 0.01:
        return None
    r = luma(out_frame) / li
    if abs(r - 1) < TONE_MIN:
        return None
    return round(min(TONE_LIM[1], max(TONE_LIM[0], r)), 3)


REST_THR = 4.5e-5   # a held frame changes 1-3e-5 a frame (grain); slow drift 5e-5 and up


def rest_point(src: str, clip_sec: float, look: float = 2.5):
    """Where a clip comes to rest on its end frame (Vivix eases to a stop and sits there): the time of the first frame
    of the still run at its end, or None when it moves to the last frame (or holds less than 0.15 s)."""
    tail = frames(src, max(0.0, clip_sec - look), clip_sec)
    d_t = [score(tail[i], tail[i - 1]) for i in range(1, len(tail))]
    if not d_t:
        return None
    i = len(d_t) - 1
    while i >= 0 and d_t[i] < REST_THR:
        i -= 1
    rest = tail[i + 1][0] if i >= 0 else tail[0][0]
    return rest if clip_sec - rest > 0.15 else None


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
    # part L (owner, 2026-12-22): a clip chain has one clip per painting, so a take may cover a single scene
    chain = bool(sb.get("clipChain"))
    if not chain and not any(len(g["idx"]) > 1 for g in G):
        sys.exit("no take spans two scenes: this is not a camera-led take video")
    # per-join floors for the fade, keyed by the incoming take's first scene id (Studio raises one after the preview
    # check finds a pop there; docs/seamless-joins.md)
    slug = path.name.split(".")[0]
    ov_file = ROOT / "art" / "videos" / slug / "joins-overrides.json"
    overrides = json.loads(ov_file.read_text(encoding="utf-8")) if ov_file.exists() else {}
    # quick transitions: the scene they follow, and the pause they add to it (not the take's time)
    trans = {t["after"]: float(t.get("sec") or 0) for t in sb.get("transitions") or [] if t.get("after")}
    for k_id, sec in trans.items():
        if dur.get(k_id):
            dur[k_id] = max(0.1, dur[k_id] - sec)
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
        quick = gi < len(G) - 1 and L["id"] in trans
        if gi < len(G) - 1 and (quick or (L["visual"].get("plan") or {}).get("transition") == "cut"):
            if chain and quick:
                # part L: the clip was made to land exactly on the transition's sheet panel (its end frame), and the
                # transition opens on that panel: play the clip to its end
                ti, how = clip_sec - 0.05, "plays to its end, landing on the transition's panel"
                # Vivix eases to a stop on its end frame and sits there (0.5-0.9 s): cut where the movement stops, so
                # the move runs straight into the transition (owner, 2026-12-22: it looked stuck for a moment)
                d_t = [score(tail[i], tail[i - 1]) for i in range(1, len(tail))]
                if d_t:
                    thr = 4.5e-5   # a held frame changes 1-3e-5 a frame (grain); slow drift 5e-5 and up
                    i = len(d_t) - 1
                    while i >= 0 and d_t[i] < thr:
                        i -= 1
                    rest = tail[i + 1][0] if i >= 0 else tail[0][0]
                    if clip_sec - rest > 0.15:
                        ti = rest + 1 / 30
                        how = f"cut as it lands on the transition's panel ({clip_sec - rest:.2f}s of still landing left out)"
                        lo = a_l + HARD[0] * d_l if d_l else 0.0
                        if ti < lo:
                            ti, how = min(lo, clip_sec - 0.05), how + " (moved later to keep the scene at 0.6x or more)"
                # Vivix makes 5 s at least: a short painting before a transition may play up to 2x (the transition is 2x)
                hi = a_l + 2.0 * d_l if d_l else clip_sec
                if ti > hi:
                    ti, how = hi, how + " (cut earlier: the scene would play over 2x; it misses the panel, so check the join)"
                cut[gi] = (round(ti, 3), 0.0, 0.0, how, "transition", 0.0, None)
                print(f"{Path(g['src']).stem} -> {Path(h['src']).stem}: {how}, cut at {ti:.3f}s, next starts at 0.000s")
                continue
            # a hard cut: end on this take's own painting, start the next on its own (no landing, no bridge, no fade)
            before = tail[0]
            near_next = [min(score(a, b) for b in head) for a in tail]
            d_end = near_next[-1]
            if d_end >= score(tail[-1], before):
                ti, how = clip_sec - 0.05, "hard cut at the take's end (it stays on its own painting)"
            else:
                # it morphs into the next painting: find where it starts to look more like the next take's opening than
                # its own picture, then walk back through the burst of fast change (the bridge) to the last calm frame
                idx = next((i for i, a in enumerate(tail) if near_next[i] < score(a, before)), len(tail) - 1)
                lag = 6
                st = [0.0] * lag + [score(tail[i], tail[i - lag]) for i in range(lag, len(tail))]
                thr = max(0.01, 1.5 * float(np.median(st[lag:]))) if len(st) > lag else 0.01
                i = idx
                while i > lag and max(st[max(lag, i - 8):i]) > thr:
                    i -= 1
                ti, how = tail[max(0, i - lag)][0], "hard cut before the take morphs into the next painting"
            lo, hi = a_l + HARD[0] * d_l if d_l else 0.0, a_l + HARD[1] * d_l if d_l else clip_sec
            if ti > hi:
                ti, how = hi, how + " (moved earlier: the scene would play over 1.5x)"
            elif ti < lo:
                ti, how = min(lo, clip_sec - 0.05), how + " (moved later to keep the scene at 0.6x or more: check the frames)"
            if quick:
                how = how.replace("hard cut", "cut into the quick transition")
            cut[gi] = (round(ti, 3), 0.0, d_end, how, "transition" if quick else True, 0.0, None)
            r_in = speeds(ti, 0.0)[1]
            flag = "" if HARD[0] <= r_in <= HARD[1] else f"  <- the next take's first scene plays at {r_in:.2f}x, outside 0.6-1.5x"
            print(f"{Path(g['src']).stem} -> {Path(h['src']).stem}: {how}, cut at {ti:.3f}s, next starts at 0.000s{flag}")
            continue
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
        # the fade and the tone come from where take k really lands (its frame closest to take k+1's opening) against
        # that opening: the same picture in two takes, differing only by drift and grade (never the bridge itself)
        floor = float((overrides.get(F["id"]) or {}).get("blend") or 0.0)
        bp = min(ok, key=lambda p: p[0])
        fa = min(tail, key=lambda a: abs(a[0] - bp[1]))
        fb = min(head, key=lambda b: abs(b[0] - bp[2]))
        jb = join_blend(blend, fa, fb, floor)
        if peak is not None:
            pb = min(score(peak, before), score(peak, land))
            # a join between takes: cut so the outgoing take reaches the peak as the fade ends (it keeps playing under
            # the fade at about its scene's speed); the loop ends on the peak itself (the fade sits before the end)
            r_out = speeds(peak[0], tj)[0]
            early = 0.0 if gi == len(G) - 1 or jb <= 0 else jb * r_out
            pt = max(win[0][0], peak[0] - early)
            if pb >= BRIDGE_MIN and inside(speeds(pt, tj), HARD):
                ti, how = pt, f"bridge peak at {peak[0]:.3f}s (it differs {pb:.3f} from both sides){f', cut {early:.2f}s before it for the fade' if early else ''}"
            elif pb >= BRIDGE_MIN:
                how = "matched cut (the bridge peak would play a scene outside 0.6-1.5x)"
            else:
                how = "matched cut (no clear bridge)"
        tone = join_tone(fa, fb)
        cut[gi] = (round(ti, 3), round(tj, 3), d, how, False, jb, tone)
        note = "" if d <= POOR else "  <- a poor landing match: a redo candidate"
        print(f"{Path(g['src']).stem} -> {Path(h['src']).stem}: cut at {ti:.3f}s ({how}), next starts at {tj:.3f}s (landing difference {d:.4f}), fade {jb:.2f}s" + (f", tone {tone}" if tone else "") + note)
    # the parts, as the renderer plays them
    V = [dict(s["visual"]) for s in sc]
    for gi, g in enumerate(G):
        ti = cut[gi][0]
        tj = cut[(gi - 1) % len(G)][1]
        for n, k in enumerate(g["idx"]):
            V[k].pop("to", None)
            V[k].pop("blend", None)
            V[k].pop("cut", None)
            V[k].pop("tone", None)
            if n == 0 and cut[(gi - 1) % len(G)][4] == "transition":
                # after a quick transition: no fade, from the take's own first frame (the transition lands on it)
                V[k].pop("from", None)
            elif n == 0 and cut[(gi - 1) % len(G)][4]:
                # after a hard cut: no fade, from the take's own first frame
                V[k]["cut"] = True
                V[k].pop("from", None)
            elif n == 0:
                # take 1's blend is the loop's: it fades in over the end of the video
                jb, tone = cut[(gi - 1) % len(G)][5], cut[(gi - 1) % len(G)][6]
                if jb > 0:
                    V[k]["blend"] = jb
                if tone:
                    V[k]["tone"] = tone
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
    # joins in motion (owner, 2026-12-24; docs/prd-takes-first-joins.md part C3): a transition clip is played only to
    # where it comes to rest on its end frame, so its settled tail never shows (the renderer reads `until`)
    until = {}
    for t in sb.get("transitions") or []:
        src, cs = t.get("src"), float(t.get("clipSec") or 0)
        if not src or cs <= 0 or not (PUB / src).exists():
            continue
        rp = rest_point(src, cs)
        # never trim below 60 % of the clip: a transition that settles that early is a remake candidate, not a trim
        if rp is not None and rp >= 0.6 * cs:
            until[t["after"]] = round(rp + 1 / 30, 3)
            print(f"  transition after {t['after']:<10} comes to rest at {rp:.2f}s of {cs:.2f}s: played to {until[t['after']]:.2f}s ({cs - rp:.2f}s of still landing left out)")
        elif rp is not None:
            print(f"  transition after {t['after']:<10} comes to rest at {rp:.2f}s of {cs:.2f}s, too early to trim: check the clip")
    if write:
        for p in (path, path.with_name(path.name.replace(".storyboard.json", ".voiced.storyboard.json"))):
            if not p.exists():
                continue
            doc = json.loads(p.read_text(encoding="utf-8"))
            for k, s in enumerate(doc["scenes"]):
                v = s["visual"]
                for key in ("from", "to", "blend", "cut", "tone"):
                    v.pop(key, None)
                for key in ("from", "blend", "cut", "tone"):
                    if key in V[k]:
                        v[key] = V[k][key]
                v["seam"] = V[k]["seam"]
            for t in doc.get("transitions") or []:
                t.pop("until", None)
                if t.get("after") in until and t.get("src"):
                    t["until"] = until[t["after"]]
            p.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"wrote {p.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
