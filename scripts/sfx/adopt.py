"""Put a recorded candidate into the sound-effects library (owner, 2026-12-14: real recordings under an open licence
replace the sounds made in code; Claude picks, the owner tweaks after the preview).

    .venv/Scripts/python.exe -I scripts/sfx/adopt.py wind-howl 505999          # by Freesound id
    .venv/Scripts/python.exe -I scripts/sfx/adopt.py wind sfx-sources/candidates/wind/4-Howling_wind.wav
    .venv/Scripts/python.exe -I scripts/sfx/adopt.py --list

The candidate (already cut and levelled by prep_candidates.py) is copied to renderer/public/sfx/<id>.wav under the
same id, so storyboard cues keep working; the file it replaces is moved to archive/sfx-old/ (never overwritten).
Its source, author and licence go into sfx-sources/adopted.json, which make_sfx.py reads when it writes the
catalog: an adopted sound is never remade in code and its catalog entry carries the recording's licence. A new id
(not in make_sfx.py's list) needs --kind bed|shot and --what "...", or --like <id> to take them from another sound:
Studio's Sounds panel adopts another recording for one video that way (war-horn-2 --like war-horn), so the other
videos keep theirs. The catalog is rewritten at the end (make_sfx.py).

Generated sounds (owner, 2026-12-20): an ElevenLabs take prepared by prep_generated.py (licence "generated") is
accepted only when its candidate records the owner's approval (approvedBy: owner); its prompt, generation id, model
and plan go into the registry with it.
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

import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
CAND = ROOT / "sfx-sources" / "candidates"
LIB = ROOT / "renderer" / "public" / "sfx"
REG = ROOT / "sfx-sources" / "adopted.json"
OK_LICENCES = ("cc0", "pd")


def sfx_family(sid: str) -> str:
    """The sound a variant belongs to (wind-3 -> wind; Studio's sfxBase does the same)."""
    return re.sub(r"-\d+$", "", sid)


def load() -> dict:
    return json.loads(REG.read_text(encoding="utf-8")) if REG.exists() else {
        "note": "Recorded sounds in the library (scripts/sfx/adopt.py). make_sfx.py never remakes these; the catalog "
                "takes their licence from here.", "sounds": {}}


def find(target: str, ref: str) -> Path:
    p = Path(ref)
    if not p.is_absolute():
        p = ROOT / p
    if p.suffix == ".wav" and p.exists():
        return p
    if re.fullmatch(r"\d+", ref):
        hits = sorted((CAND / target).glob(f"*-freesound-{ref}-*.wav"))
        if hits:
            return hits[0]
    sys.exit(f"No candidate for {target} matching {ref} in {CAND / target} (run prep_candidates.py first)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?")
    ap.add_argument("ref", nargs="?", help="a Freesound id or a candidate .wav path")
    ap.add_argument("--kind", choices=["bed", "shot"])
    ap.add_argument("--what")
    ap.add_argument("--like", help="take the kind, what, use and tags from this sound (a per-video variant)")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--no-catalog", action="store_true", help="skip rewriting the catalog (adopting many; run make_sfx.py after)")
    a = ap.parse_args()
    reg = load()
    if a.list:
        for sid, e in reg["sounds"].items():
            print(f"{sid:14} {e['source'].get('licenceName', '?'):10} {e['source'].get('title', '')}  ({e['source'].get('page', '')})")
        return
    if not (a.id and a.ref):
        ap.error("give a sound id and a candidate")
    cand = find(a.id, a.ref)
    info = json.loads(cand.with_suffix(".json").read_text(encoding="utf-8"))
    src = info["source"]
    generated = src.get("licence") == "generated"
    if generated and src.get("approvedBy") != "owner":
        sys.exit(f"Refused: {cand.name} is a generated sound the owner has not approved by ear (manifest approved: true).")
    if not generated and src.get("licence") not in OK_LICENCES:
        sys.exit(f"Refused: {cand.name} is licensed {src.get('licenceName')!r}; only CC0 or public domain go into the library.")
    cat_path = LIB / "catalog.json"
    sounds = json.loads(cat_path.read_text(encoding="utf-8"))["sounds"] if cat_path.exists() else {}
    old = sounds.get(a.id)
    like = sounds.get(a.like) if a.like else None
    if a.like and not like:
        sys.exit(f"--like {a.like}: no such sound in the library")
    if a.like and old:
        sys.exit(f"{a.id} is already in the library; --like is for a new id")
    old = old or like
    kind = a.kind or ("bed" if (old or {}).get("loop") else "shot" if old else None)
    if not kind:
        sys.exit(f"{a.id} is a new sound: give --kind bed|shot and --what \"...\"")
    if info["kind"] != kind:
        sys.exit(f"{cand.name} was cut as a {info['kind']}, but {a.id} is a {kind}")
    dest = LIB / f"{a.id}.wav"
    if dest.exists():
        arch = ROOT / "archive" / "sfx-old"
        arch.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        shutil.move(str(dest), str(arch / f"{a.id}-{stamp}.wav"))
    shutil.copy2(cand, dest)
    base_what = (old or {}).get('what', a.id).split(' (recorded')[0].split(' (generated')[0]
    what = a.what or (f"{base_what} (generated)" if generated else f"{base_what} (recorded: {src.get('title', '').split(': ', 1)[-1]})")
    reg["sounds"][a.id] = {
        "loop": kind == "bed", "what": what, "use": (old or {}).get("use", ""), "tags": (old or {}).get("tags", []),
        **({"like": sfx_family(a.like)} if a.like else {}),
        "candidate": info["candidate"], "cut": info["cut"], "adoptedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": {k: src.get(k) for k in ("source", "title", "page", "url", "quality", "licence", "licenceName", "licenceUrl", "pdTemplates", "author", "sha256")},
        **({"generated": {k: src.get(k) for k in ("generationId", "flowId", "model", "plan", "prompt", "date", "approvedBy", "approvedAt", "ownerSaid")}}
           if generated else {}),
    }
    REG.write_text(json.dumps(reg, indent=2) + "\n", encoding="utf-8")
    print(f"adopted {a.id} <- {cand.relative_to(ROOT)} ({src.get('licenceName')}, by {src.get('author')}); {sf.info(str(dest)).duration:.1f} s")
    if a.no_catalog:
        return
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / "sfx" / "make_sfx.py")], capture_output=True, text=True)
    print(r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr.strip()[-300:])
    if r.returncode:
        sys.exit("catalog not rewritten (make_sfx.py failed)")


if __name__ == "__main__":
    main()
