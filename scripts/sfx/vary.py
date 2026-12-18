"""Does a video repeat its sounds? (owner, 2026-12-15: "the sfx sound repetitive"; librosa)

    .venv/Scripts/python.exe -I scripts/sfx/vary.py fall-of-dwarka          # the voiced storyboard (else the plan)
    .venv/Scripts/python.exe -I scripts/sfx/vary.py storyboards/x.storyboard.json

The library has variants of most sounds (wind, wind-2, wind-3...: other recordings of the same thing, one `family` in
the catalog, each with its `character`), so a video can give each scene the recording that fits it. This reports
where it does not:
- a bed recording heard without a break for longer than its loop (the loop repeats: the ear catches it);
- a one-shot recording heard more than once in the video;
- a bed recording that comes back in a later run (milder: a warning).
For each, it lists the family's unused recordings with their character words, the closest in timbre to the one
before first (librosa MFCCs: the change stays smooth). Claude picks among them by what the scene shows; Studio's
renderer crossfades a bed into the next recording of its family at a scene change.
Exit 1 when something repeats (not for warnings), so Fill can check its cues.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
from measure import similar  # noqa: E402

LIB = ROOT / "renderer" / "public" / "sfx"


def storyboard(arg: str) -> dict:
    p = Path(arg)
    if not p.suffix:
        v = ROOT / "storyboards" / f"{arg}.voiced.storyboard.json"
        p = v if v.exists() else ROOT / "storyboards" / f"{arg}.storyboard.json"
    elif not p.is_absolute():
        p = ROOT / p
    if not p.exists():
        sys.exit(f"No storyboard {p}")
    return json.loads(p.read_text(encoding="utf-8"))


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sb = storyboard(sys.argv[1])
    cat = json.loads((LIB / "catalog.json").read_text(encoding="utf-8"))["sounds"]
    fam = lambda sid: cat.get(sid, {}).get("family", sid)
    members: dict[str, list[str]] = {}
    for sid, e in cat.items():
        members.setdefault(e.get("family", sid), []).append(sid)

    # what plays where: (scene index, start s, end s, sound, word)
    t, rows = 0.0, []
    for i, s in enumerate(sb["scenes"]):
        d = float(s.get("durationSec") or 0)
        if not s.get("clip"):
            for c in (s.get("visual") or {}).get("sfx", []):
                rows.append((i, t, t + d, c["sound"], c.get("word")))
        t += d
    used = {r[3] for r in rows}
    problems, warnings = [], []

    def suggest(sid: str) -> str:
        others = [o for o in members.get(fam(sid), []) if o not in used]
        if not others:
            return "no unused recording of it in the library"
        ranked = sorted(others, key=lambda o: -similar(LIB / f"{sid}.wav", LIB / f"{o}.wav"))
        return "try " + "; ".join(f"{o} ({', '.join(cat[o]['character']['words'])})" for o in ranked)

    # beds: runs of consecutive scenes with the same recording
    beds = [r for r in rows if cat.get(r[3], {}).get("loop")]
    runs: dict[str, list[list]] = {}
    for i, a, b, sid, _ in beds:
        rs = runs.setdefault(sid, [])
        if rs and rs[-1][1] == i - 1:
            rs[-1][1], rs[-1][3] = i, b
        else:
            rs.append([i, i, a, b])
    for sid, rs in runs.items():
        loop = float(cat[sid]["seconds"])
        for first, last, a, b in rs:
            if b - a > loop + 0.5:
                problems.append(f"{sid}: {b - a:.0f} s without a break (scenes {first + 1}-{last + 1}), its loop is {loop:.0f} s, "
                                f"so it repeats. Give some of those scenes another recording: {suggest(sid)}")
        if len(rs) > 1:
            warnings.append(f"{sid} comes back in scenes {', '.join(str(r[0] + 1) for r in rs[1:])} (first in scene {rs[0][0] + 1}): {suggest(sid)}")

    # one-shots: the same recording twice
    shots: dict[str, list] = {}
    for i, a, _b, sid, word in rows:
        if not cat.get(sid, {}).get("loop"):
            shots.setdefault(sid, []).append(f"scene {i + 1}" + (f" on '{word}'" if word else ""))
    for sid, where in shots.items():
        if len(where) > 1:
            problems.append(f"{sid} is heard {len(where)} times ({'; '.join(where)}): {suggest(sid)}")

    slug = sb.get("meta", {}).get("slug", sys.argv[1])
    if not rows:
        print(f"{slug}: no sound effects")
        return
    print(f"{slug}: {len(rows)} cues, {len(used)} recordings, {len({fam(s) for s in used})} kinds of sound")
    for p in problems:
        print("REPEATS  " + p)
    for w in warnings:
        print("warning  " + w)
    if not problems and not warnings:
        print("no recording repeats")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
