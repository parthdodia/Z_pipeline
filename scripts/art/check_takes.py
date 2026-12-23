"""Take checks (owner, 2026-12-21; docs/seamless-joins.md): is every camera-led take fit to join, the moment it is fetched?

Usage: .venv/Scripts/python.exe -I scripts/art/check_takes.py <slug> [--quiet]

Reads art/videos/<slug>/prompts/takes.json (the take list: name, paintings, lands, references) and, for each take, its
newest clip in art/videos/<slug>/clips/ (<name>.mp4 or <name>-vN.mp4; old/ is left out). Four checks per take:

  opening   its first second shows its first painting's pose (the frame closest to the painting, within 1 s)
  landing   its last 4 s reach what the next take opens on: the next take's opening frames when that take exists
            (the loop take: take 1's), else the landing painting; the best frame must come within LAND_OK
  bridge    between its last painting and the landing there is a frame that differs from both sides (the bridge
            fills the frame): at least BRIDGE_MIN, as scripts/art/match_takes.py needs it
  brightness the landing frame and the next opening differ in mean brightness by at most LUMA_WARN (a warning only:
            the renderer matches the brightness during the fade, `tone`)

Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): a take followed by a transition is cut before
its bridge, so its landing and bridge are only noted (warnings). Each transition in prompts/transitions.json (name,
after, panel, endFrame) is checked too: its first second against its panel (opening) and its last second against its
end frame, the next take's first frame (landing). Results under "transitions".

A take fails on opening, landing or bridge. When the landing fails because the NEXT take opens off its painting, only
the next take is failed (its opening), never both. Writes art/videos/<slug>/clips/take-check.json and prints one line
per take. Exit code 0 always (the result is the file); 2 when there is nothing to check.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import av
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import match_takes as M  # noqa: E402  (frames' thumbnail size, subject area and score)

ROOT = Path(__file__).resolve().parents[2]
# limits (mean squared difference of 48x84 thumbnails, the worse of whole frame and subject area); calibrated
# 2026-12-21 on gandhari-curse: openings on the painting's pose 0.001-0.005, openings off it (bowed head, wider
# framing) 0.032-0.040; landings that arrive 0.0002-0.003, the take that never landed 0.039-0.046
OPEN_OK = 0.022
LAND_OK = 0.016
BRIDGE_MIN = M.BRIDGE_MIN
LUMA_WARN = 0.10
TAIL_SEC = 4.0
HEAD_SEC = 1.0


def thumbs(im: Image.Image):
    im = im.convert("RGB")
    w, h = im.size
    box = (int(w * M.SUBJECT[0]), int(h * M.SUBJECT[1]), int(w * M.SUBJECT[2]), int(h * M.SUBJECT[3]))
    return (np.asarray(im.resize((M.W, M.H)), dtype=np.float32) / 255.0,
            np.asarray(im.crop(box).resize((M.SW, M.SH)), dtype=np.float32) / 255.0)


def clip_frames(path: Path, t0: float, t1: float):
    out = []
    with av.open(str(path)) as c:
        s = c.streams.video[0]
        c.seek(int(max(0.0, t0 - 0.5) / s.time_base), stream=s)
        for f in c.decode(s):
            t = float(f.pts * s.time_base)
            if t < t0 - 1e-3:
                continue
            if t > t1:
                break
            a, b = thumbs(f.to_image())
            out.append((t, a, b))
    return out


def duration(path: Path) -> float:
    with av.open(str(path)) as c:
        s = c.streams.video[0]
        if s.duration:
            return float(s.duration * s.time_base)
        return float(c.duration / 1_000_000)


def picture(path: Path):
    a, b = thumbs(Image.open(path))
    return (0.0, a, b)


def luma(fr) -> float:
    a = fr[1]
    return float((0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]).mean())


def newest_clip(clips: Path, name: str):
    c = [p for p in clips.glob(f"{name}*.mp4") if p.stem == name or (p.stem.startswith(name + "-v") and p.stem[len(name) + 2:].isdigit())]
    return max(c, key=lambda p: p.stat().st_mtime) if c else None


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    slug = args[0]
    quiet = "--quiet" in sys.argv
    base = ROOT / "art" / "videos" / slug
    tf = base / "prompts" / "takes.json"
    if not tf.exists():
        print(f"no {tf.relative_to(ROOT)}: nothing to check")
        sys.exit(2)
    takes = json.loads(tf.read_text(encoding="utf-8")).get("takes") or []
    clips = base / "clips"
    found = []
    for t in takes:
        p = newest_clip(clips, t["name"])
        found.append(p)
    if not any(found):
        print("no take clips yet: nothing to check")
        sys.exit(2)
    n = len(takes)
    # takes followed by a quick transition: the plan ids of the scenes a transition follows
    sbp = ROOT / "storyboards" / f"{slug}.storyboard.json"
    sbd = json.loads(sbp.read_text(encoding="utf-8")) if sbp.exists() else {}
    after_ids = {t.get("after") for t in sbd.get("transitions") or []}
    quick_plans = {((s.get("visual") or {}).get("plan") or {}).get("id") for s in sbd.get("scenes") or [] if s.get("id") in after_ids}
    heads, tails, opens = {}, {}, {}
    for k, (t, p) in enumerate(zip(takes, found)):
        if not p:
            continue
        d = duration(p)
        heads[k] = clip_frames(p, 0.0, HEAD_SEC)
        tails[k] = clip_frames(p, max(0.0, d - TAIL_SEC), d)
        first = base / f"scene-{t['paintings'][0]}.png"
        if first.exists() and heads[k]:
            pic = picture(first)
            opens[k] = min(M.score(a, pic) for a in heads[k])
    out = []
    for k, (t, p) in enumerate(zip(takes, found)):
        r = {"name": t["name"], "file": p.relative_to(ROOT).as_posix() if p else None, "problems": [], "warnings": []}
        if not p:
            r.update(ok=None, problems=["no clip yet"])
            out.append(r)
            continue
        loop = k == n - 1 and n > 1
        nxt = 0 if loop else k + 1
        r["opening"] = {"score": round(opens.get(k, -1), 4), "ok": opens.get(k, 1) <= OPEN_OK}
        if k in opens and opens[k] > OPEN_OK:
            r["problems"].append(f"opening: the first second does not show painting {t['paintings'][0]}'s pose (difference {opens[k]:.3f}, limit {OPEN_OK})")
        # the landing: against the next take's real opening when it is there, else the landing painting
        target, what = None, None
        # part L (owner, 2026-12-22): a chain clip names its exact end frame (the next painting or a transition's panel)
        endf = ROOT / t["endFrame"] if t.get("endFrame") else None
        if endf and endf.exists() and not loop and not (nxt in heads and heads[nxt] and nxt != k and not t.get("intoTransition")):
            target, what = [picture(endf)], f"its end frame {endf.name}"
        elif nxt in heads and heads[nxt] and nxt != k:
            target, what = heads[nxt], f"take {takes[nxt]['name']}'s opening"
        elif not loop and t.get("lands") and (base / f"scene-{t['lands']}.png").exists():
            target, what = [picture(base / f"scene-{t['lands']}.png")], f"painting {t['lands']}"
        if target and tails[k]:
            pairs = [(M.score(a, b), a, b) for a in tails[k] for b in target]
            best, fa, fb = min(pairs, key=lambda x: x[0])
            r["landing"] = {"score": round(best, 4), "at": round(fa[0], 2), "against": what, "ok": best <= LAND_OK}
            if best > LAND_OK:
                # blame the next take when it is the one that opens off its painting
                if nxt in opens and opens[nxt] > OPEN_OK and what.startswith("take"):
                    r["landing"]["ok"] = True
                    r["warnings"].append(f"landing: does not meet {what} because that take opens off its painting (fix that take)")
                else:
                    r["problems"].append(f"landing: never reaches {what} in its last {TAIL_SEC:.0f} s (best difference {best:.3f} at {fa[0]:.1f} s, limit {LAND_OK})")
            # the bridge: before the landing frame, a frame far from both its own last painting and the landing
            before = tails[k][0]
            win = [a for a in tails[k] if a[0] < fa[0]]
            peak = max((min(M.score(a, before), M.score(a, fb)) for a in win), default=0.0)
            r["bridge"] = {"score": round(peak, 4), "ok": peak >= BRIDGE_MIN}
            if peak < BRIDGE_MIN:
                r["warnings"].append(f"bridge: no frame clearly fills the frame before the landing (peak {peak:.3f}); the join falls back to a matched cut")
            dl = abs(luma(fa) - luma(fb))
            r["brightness"] = {"step": round(dl, 3), "ok": dl <= LUMA_WARN}
            if dl > LUMA_WARN:
                r["warnings"].append(f"brightness: the landing is {'darker' if luma(fa) < luma(fb) else 'brighter'} than {what} by {dl:.2f} (the fade matches it)")
        if not loop and t["paintings"][-1] in quick_plans and not t.get("intoTransition"):
            # cut before its bridge into a quick transition: its landing does not show
            r["warnings"] += [f"{x} (not shown: a quick transition follows)" for x in r["problems"] if x.startswith(("landing", "bridge"))]
            r["problems"] = [x for x in r["problems"] if not x.startswith(("landing", "bridge"))]
            r["quickAfter"] = True
        r["ok"] = not r["problems"]
        out.append(r)
        if not quiet:
            mark = "OK  " if r["ok"] else "FAIL"
            print(f"{mark} {t['name']} ({Path(r['file']).name}): opening {r['opening']['score']}"
                  + (f", landing {r['landing']['score']} at {r['landing']['at']} s vs {r['landing']['against']}" if "landing" in r else "")
                  + (f", bridge {r['bridge']['score']}" if "bridge" in r else "")
                  + (f", brightness step {r['brightness']['step']}" if "brightness" in r else ""))
            for x in r["problems"]:
                print(f"     problem: {x}")
            for x in r["warnings"]:
                print(f"     warning: {x}")
    # quick transitions: opening on the panel, landing on the next take's first frame
    tro = []
    trf = base / "prompts" / "transitions.json"
    for t in (json.loads(trf.read_text(encoding="utf-8")).get("transitions") or []) if trf.exists() else []:
        p = newest_clip(clips, t["name"])
        r = {"name": t["name"], "after": t.get("after"), "file": p.relative_to(ROOT).as_posix() if p else None, "problems": [], "warnings": []}
        if not p:
            r.update(ok=None, problems=["no clip yet"])
            tro.append(r)
            continue
        d = duration(p)
        head, tail = clip_frames(p, 0.0, HEAD_SEC), clip_frames(p, max(0.0, d - 1.0), d)
        for key, img, frs, lim in (("opening", t.get("panel"), head, OPEN_OK), ("landing", t.get("endFrame"), tail, LAND_OK)):
            if not img or not (ROOT / img).exists() or not frs:
                r["warnings"].append(f"{key}: nothing to compare ({img or 'no image'})")
                continue
            pic = picture(ROOT / img)
            best = min(M.score(a, pic) for a in frs)
            r[key] = {"score": round(best, 4), "ok": best <= lim}
            if best > lim:
                r["problems"].append(f"{key}: {'the first second does not show its panel' if key == 'opening' else 'the last second does not reach the next take' + chr(39) + 's first frame'} (difference {best:.3f}, limit {lim})")
        r["ok"] = not r["problems"]
        tro.append(r)
        if not quiet:
            print(f"{'OK  ' if r['ok'] else 'FAIL'} {t['name']} ({Path(r['file']).name}): "
                  + ", ".join(f"{k} {r[k]['score']}" for k in ("opening", "landing") if k in r))
            for x in r["problems"]:
                print(f"     problem: {x}")
            for x in r["warnings"]:
                print(f"     warning: {x}")
    doc = {"checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "slug": slug,
           "limits": {"opening": OPEN_OK, "landing": LAND_OK, "bridge": BRIDGE_MIN, "brightness": LUMA_WARN},
           "ok": all(r.get("ok") for r in out + tro if r.get("ok") is not None), "takes": out, "transitions": tro}
    (clips / "take-check.json").write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    print(f"{'all takes pass' if doc['ok'] else 'some takes fail'}: {(clips / 'take-check.json').relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()
