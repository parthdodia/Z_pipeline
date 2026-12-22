"""Put the ElevenLabs library batch into the sound-effects library (owner, 2026-12-21: every sound, code-made and
recorded alike, is replaced by our own ElevenLabs generations, 4 versions a sound, from sfx-sources/library-plan.json;
the owner approved them in advance and judges them in the previews).

    .venv/Scripts/python.exe -I scripts/sfx/build_library.py            # prepare, adopt, rewrite the catalog
    .venv/Scripts/python.exe -I scripts/sfx/build_library.py --dry-run  # say what it would do

Steps: (1) fetch_generated.py manifest + prep_generated.py cut and level every take into sfx-sources/candidates/;
(2) the takes of each sound become <id>, <id>-2, <id>-3, <id>-4 in renderer/public/sfx/ (the file they replace goes to
archive/sfx-old/, never overwritten) and their records go into sfx-sources/adopted.json (copied to archive/sfx-old/
first); (3) old ids outside that scheme that storyboards still name (birds-5, fire-5...) keep working as copies of a
new take of their family; (4) make_sfx.py rewrites the catalog (with measure.py's loudness, gain and hit).
Running it again only adopts takes that are not in yet.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PY = sys.executable
PLAN = ROOT / "sfx-sources" / "library-plan.json"
BATCH = ROOT / "sfx-sources" / "generated" / "2026-12-21-library"
CAND = ROOT / "sfx-sources" / "candidates"
LIB = ROOT / "renderer" / "public" / "sfx"
REG = ROOT / "sfx-sources" / "adopted.json"
ARCH = ROOT / "archive" / "sfx-old"
TAIL = re.compile(r", (seamless continuous ambience that can loop|one clear sound, clean start), no music$")


def run(*args: str) -> None:
    r = subprocess.run([PY, "-I", *args], cwd=ROOT, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip().splitlines()
    print("\n".join(out[-3:]))
    if r.returncode:
        sys.exit(f"failed: {' '.join(args)}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    plan = json.loads(PLAN.read_text(encoding="utf-8"))["sounds"]
    recs = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((BATCH / "takes").glob("*.json"))]
    by_id: dict[str, list[dict]] = {}
    for r in recs:
        by_id.setdefault(r["id"], []).append(r)
    if not a.dry_run:
        # an older batch's candidate under the same name (gen-wailing-1.wav, 2026-12-20) is renamed, never overwritten
        for r in recs:
            c = CAND / r["id"] / f"gen-{Path(r['file']).stem}.json"
            if c.exists() and json.loads(c.read_text(encoding="utf-8"))["source"].get("generationId") != r["generationId"]:
                for ext in (".json", ".wav"):
                    c.with_suffix(ext).rename(c.with_name(f"gen-prev-{Path(r['file']).stem}{ext}"))
        run("scripts/sfx/fetch_generated.py", "manifest")
        run("scripts/sfx/prep_generated.py", str(BATCH.relative_to(ROOT)))
    cat = json.loads((LIB / "catalog.json").read_text(encoding="utf-8"))["sounds"]
    reg = json.loads(REG.read_text(encoding="utf-8"))
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    if not a.dry_run:
        ARCH.mkdir(parents=True, exist_ok=True)
        shutil.copy2(REG, ARCH / f"adopted-{stamp}.json")
    adopted, skipped, missing = 0, 0, []
    first_take: dict[str, Path] = {}
    for s in plan:
        sid = s["id"]
        takes = [CAND / sid / f"gen-{Path(r['file']).stem}.wav" for r in sorted(by_id.get(sid, []), key=lambda r: r["file"])]
        takes = [t for t in takes if t.exists()]
        if not takes:
            missing.append(sid)
            continue
        old = cat.get(sid, {})
        what = TAIL.sub("", s["prompt"])
        tags = sorted({s["category"].lower(), *old.get("tags", [])})
        for k, cand in enumerate(takes):
            lid = sid if k == 0 else f"{sid}-{k + 1}"
            if k == 0:
                first_take[sid] = cand
            info = json.loads(cand.with_suffix(".json").read_text(encoding="utf-8"))
            src = info["source"]
            have = reg["sounds"].get(lid, {}).get("generated", {}).get("generationId")
            if have == src.get("generationId") and (LIB / f"{lid}.wav").exists():
                skipped += 1
                continue
            if a.dry_run:
                print(f"would adopt {lid} <- {cand.name}{' (replaces ' + cat[lid]['license'][:40] + '...)' if lid in cat else ''}")
                adopted += 1
                continue
            dest = LIB / f"{lid}.wav"
            if dest.exists():
                shutil.move(str(dest), str(ARCH / f"{lid}-{stamp}.wav"))
            shutil.copy2(cand, dest)
            reg["sounds"][lid] = {
                "loop": s["loop"], "what": f"{what} (generated)", "use": old.get("use", ""), "tags": tags,
                **({"like": sid} if k else {}),
                "candidate": info["candidate"], "cut": info["cut"], "adoptedAt": now,
                "source": {key: src.get(key) for key in ("source", "title", "page", "url", "quality", "licence",
                                                         "licenceName", "licenceUrl", "pdTemplates", "author", "sha256")},
                "generated": {key: src.get(key) for key in ("generationId", "flowId", "model", "plan", "prompt", "date",
                                                            "approvedBy", "approvedAt", "ownerSaid")},
            }
            adopted += 1
    # old ids outside <id>, <id>-2..4 that storyboards may still name: a copy of a new take of the family
    extra = [i for i in cat if re.fullmatch(r".+-([5-9]|\d\d)", i)]
    for lid in extra:
        fam = cat[lid].get("family") or re.sub(r"-\d+$", "", lid)
        src_take = first_take.get(fam)
        if not src_take or reg["sounds"].get(lid, {}).get("aliasOf"):
            continue
        n = int(lid.rsplit("-", 1)[1])
        takes = [CAND / fam / f"gen-{Path(r['file']).stem}.wav" for r in sorted(by_id.get(fam, []), key=lambda r: r["file"])]
        cand = takes[(n - 1) % len(takes)]
        alias = fam if (n - 1) % len(takes) == 0 else f"{fam}-{(n - 1) % len(takes) + 1}"
        if a.dry_run:
            print(f"would make {lid} a copy of {alias}")
            continue
        dest = LIB / f"{lid}.wav"
        if dest.exists():
            shutil.move(str(dest), str(ARCH / f"{lid}-{stamp}.wav"))
        shutil.copy2(cand, dest)
        base = reg["sounds"][alias]
        reg["sounds"][lid] = {**base, "like": fam, "aliasOf": alias, "adoptedAt": now,
                              "what": f"Same sound as {alias}; kept only for older storyboards that name {lid} (do not pick)"}
    if not a.dry_run:
        reg["note"] = ("The sound library's sources (scripts/sfx/adopt.py, build_library.py). Since 2026-12-21 every sound "
                       "is our own ElevenLabs generation (sfx-sources/library-plan.json); make_sfx.py makes no sounds and "
                       "only writes the catalog from here.")
        REG.write_text(json.dumps(reg, indent=2) + "\n", encoding="utf-8")
    print(f"{adopted} adopted, {skipped} already in, {len(missing)} sounds without takes"
          + (f": {', '.join(missing)}" if missing else ""))
    if not a.dry_run and adopted:
        run("scripts/sfx/make_sfx.py")


if __name__ == "__main__":
    main()
