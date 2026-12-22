"""Make an approved batch of ElevenLabs sound effects into library candidates (owner, 2026-12-20: our own generated
sounds go into the library once the owner has approved them by ear).

    .venv/Scripts/python.exe -I scripts/sfx/prep_generated.py sfx-sources/generated/2026-12-20-gandhari
    .venv/Scripts/python.exe -I scripts/sfx/prep_generated.py <batch> --approve-all "keep all the generated sounds"

A batch folder holds the generated files and a manifest.json (one entry per take: id, kind, prompt, generationId,
plan, approved). Only takes with `approved: true` are prepared; --approve-all records the owner's approval (with
the owner's words and the date) on every take still undecided, and is only run on the owner's instruction.
Each take is cut and levelled exactly like a recording (prep_candidates.py: beds the steadiest stretch made a
seamless loop, one-shots the strongest event; high-passed at 28 Hz, 48 kHz mono 16-bit) and written to
sfx-sources/candidates/<id>/gen-<file>.wav + .json, whose `source` carries the prompt, generation id, model and plan
and `licence: "generated"`. Then adopt each with scripts/sfx/adopt.py (the first take of an id under its id, the
next as <id>-2 --like <id>, a variant). Nothing here touches the library itself.
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
from prep_candidates import CAND, FFMPEG, ROOT, SR, decode, hp, level, make_bed, make_shot  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("batch", help="sfx-sources/generated/<date>-<name>")
    ap.add_argument("--approve-all", metavar="OWNER_WORDS", help="record the owner's approval on every undecided take")
    ap.add_argument("--force", action="store_true", help="prepare again (candidates only; the library is untouched)")
    a = ap.parse_args()
    batch = Path(a.batch)
    if not batch.is_absolute():
        batch = ROOT / batch
    man_path = batch / "manifest.json"
    man = json.loads(man_path.read_text(encoding="utf-8"))
    if not FFMPEG.exists():
        sys.exit(f"ffmpeg not found at {FFMPEG}")
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    if a.approve_all:
        for s in man["sounds"]:
            if s.get("approved") is None:
                s.update(approved=True, approvedAt=now, approvedBy="owner", ownerSaid=a.approve_all)
        man_path.write_text(json.dumps(man, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for s in man["sounds"]:
        if s.get("approved") is not True:
            print(f"skip {s['file']} (not approved)")
            continue
        out = CAND / s["id"] / f"gen-{Path(s['file']).stem}.wav"
        info = out.with_suffix(".json")
        if out.exists() and info.exists() and not a.force:
            print(f"have {out.relative_to(ROOT)}")
            continue
        x = hp(decode(batch / s["file"]))
        dur = len(x) / SR
        if s["kind"] == "bed":
            y, _, note = make_bed(x, max(3.0, dur - 2.0))  # the whole take but the crossfade and a margin
        else:
            y, _, note = make_shot(x, dur)
        y = level(y, s["kind"] == "bed")
        out.parent.mkdir(parents=True, exist_ok=True)
        sf.write(str(out), y.astype(np.float32), SR, subtype="PCM_16")
        model = man.get("model", "")
        rec = {"target": s["id"], "kind": s["kind"], "candidate": str(out.relative_to(ROOT)).replace("\\", "/"),
               "seconds": round(len(y) / SR, 2), "cut": note,
               "source": {"source": "elevenlabs", "title": s["prompt"], "page": str((batch / s["file"]).relative_to(ROOT)).replace("\\", "/"),
                          "licence": "generated", "licenceName": "Own generated sound",
                          "author": f"ElevenLabs Sound Effects ({model}), {man.get('plan', '')} plan",
                          "generationId": s.get("generationId"), "flowId": man.get("flowId"), "model": model,
                          "plan": man.get("plan"), "prompt": s["prompt"], "date": s.get("date"),
                          "approvedBy": s.get("approvedBy"), "approvedAt": s.get("approvedAt"), "ownerSaid": s.get("ownerSaid")}}
        info.write_text(json.dumps(rec, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"made {out.relative_to(ROOT)} ({note})")


if __name__ == "__main__":
    main()
