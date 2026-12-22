"""Download ElevenLabs sound-effect takes into a batch folder and record each one (owner, 2026-12-21: the whole sound
library is made with ElevenLabs from sfx-sources/library-plan.json, 4 versions a sound; the owner trusts the
generations and judges them in the previews, so takes are recorded as approved with the owner's words).

    .venv/Scripts/python.exe -I scripts/sfx/fetch_generated.py prompt <id>
        prints the plan's prompt, seconds and loop for one sound (send exactly these to ElevenLabs)
    .venv/Scripts/python.exe -I scripts/sfx/fetch_generated.py fetch <id> <n> <generationId> <flowId> <credits> <url>
        downloads take n (1-4) to sfx-sources/generated/2026-12-21-library/<id>-<n>.mp3 and writes takes/<id>-<n>.json
    .venv/Scripts/python.exe -I scripts/sfx/fetch_generated.py manifest
        merges takes/*.json into manifest.json (the form prep_generated.py reads)
    .venv/Scripts/python.exe -I scripts/sfx/fetch_generated.py status
        lists the plan's sounds that still lack takes

Never overwrites a take. Downloads only from ElevenLabs' own hosts.
"""
from __future__ import annotations

import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
PLAN = ROOT / "sfx-sources" / "library-plan.json"
BATCH = ROOT / "sfx-sources" / "generated" / "2026-12-21-library"
TAKES = BATCH / "takes"
HOSTS = ("elevenlabsusercontent.com", "storage.googleapis.com")
OWNER_SAID = ("I trust your generations. They have been good till now. You just create them and store it according "
              "to the schema. I'll listen to these sounds directly in the previews. If i feel the sounds are not good, "
              "I'll let you know (owner, 2026-12-21)")


def plan() -> dict:
    return {s["id"]: s for s in json.loads(PLAN.read_text(encoding="utf-8"))["sounds"]}


def main() -> None:
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    P = plan()
    if a[0] == "prompt":
        s = P[a[1]]
        print(json.dumps({"prompt": s["prompt"], "duration_seconds": s["seconds"], "loop": s["loop"]}))
    elif a[0] == "fetch":
        sid, n, gid, flow, credits, url = a[1], int(a[2]), a[3], a[4], float(a[5]), a[6]
        s = P[sid]
        if urlparse(url).hostname not in HOSTS:
            sys.exit(f"refused: {urlparse(url).hostname} is not an ElevenLabs host")
        if not 1 <= n <= 4:
            sys.exit("n must be 1-4")
        BATCH.mkdir(parents=True, exist_ok=True)
        TAKES.mkdir(exist_ok=True)
        out = BATCH / f"{sid}-{n}.mp3"
        rec = TAKES / f"{sid}-{n}.json"
        if out.exists() or rec.exists():
            sys.exit(f"have {out.name} already (never overwritten)")
        with urllib.request.urlopen(url, timeout=120) as r:
            data = r.read()
        if len(data) < 2000:
            sys.exit(f"download too small ({len(data)} bytes)")
        out.write_bytes(data)
        now = datetime.now(timezone.utc).isoformat(timespec="seconds")
        rec.write_text(json.dumps({
            "file": out.name, "id": sid, "kind": s["kind"], "loop": s["loop"], "durationSec": s["seconds"],
            "category": s["category"], "prompt": s["prompt"], "generationId": gid, "flowId": flow,
            "credits": credits, "date": now[:10], "approved": True, "approvedAt": now, "approvedBy": "owner",
            "ownerSaid": OWNER_SAID}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"saved {out.name} ({len(data)//1024} KB)")
    elif a[0] == "manifest":
        recs = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(TAKES.glob("*.json"))]
        man = {"about": "ElevenLabs Sound Effects v3 library takes (owner, 2026-12-21), made from "
                        "sfx-sources/library-plan.json; 4 versions a sound; approved in advance by the owner.",
               "flowId": None, "plan": "Creator", "model": "eleven_text_to_sound_v3", "sounds": recs}
        (BATCH / "manifest.json").write_text(json.dumps(man, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"{len(recs)} takes, {sum(r['credits'] for r in recs):.0f} credits")
    elif a[0] == "status":
        have = {}
        for p in TAKES.glob("*.json"):
            sid = p.stem.rsplit("-", 1)[0]
            have[sid] = have.get(sid, 0) + 1
        missing = [(i, have.get(i, 0)) for i in P if have.get(i, 0) < 4]
        print(f"{len(P) - len(missing)}/{len(P)} sounds complete")
        for i, k in missing:
            print(f"  {i}: {k}/4")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
