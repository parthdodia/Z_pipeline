"""Keep a video's looping music exactly as long as the video (owner, 2026-12-22: Ashvatthama's ending note did not
meet its opening note after the video went from 59.4 s to 56.4 s while its music loop stayed cut for 59.4 s).

    .venv/Scripts/python.exe -I scripts/music/fit_loop.py <slug>

Reads storyboards/<slug>.voiced.storyboard.json. When its music is a loop (audio.musicLoop, or a *-loop.wav with a
sidecar .json) whose length differs from the video's by more than 0.05 s, it makes the same music again at the
video's length and puts it in both storyboards (only audio.music changes: the same tune, the right length; the level
and everything else stay):
  - an ElevenLabs loop (sidecar engine "elevenlabs-music"): scripts/music/eleven_loop.py from the same take, the best
    window for the new length (--start auto), as music-eleven-takeN-<S>s-loop.wav;
  - a score loop (make_score.py; sidecar style + seed): make_score.py --loop with the same style, seed, mode and key,
    as music-<style>-score-s<seed>-<S>s-loop.wav.
A file of that name that already fits is reused; one that does not fit is never overwritten (the run fails and says
so). Anything else (a series tune, a track without a sidecar) is left alone with a note. Studio runs this after every
voice run; the storyboard check refuses a loop that does not fit.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "renderer" / "public"
TOL = 0.05


def seconds_of(wav: Path) -> float:
    return sf.info(str(wav)).duration


def write_json(path: Path, data: dict) -> None:
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    tmp.replace(path)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    slug = sys.argv[1]
    voiced = ROOT / "storyboards" / f"{slug}.voiced.storyboard.json"
    plain = ROOT / "storyboards" / f"{slug}.storyboard.json"
    if not voiced.exists():
        sys.exit(f"no voiced storyboard for {slug}: run voice first")
    sb = json.loads(voiced.read_text(encoding="utf-8"))
    total = round(sum(float(s["durationSec"]) for s in sb["scenes"]), 3)
    music = (sb.get("audio") or {}).get("music")
    if not music:
        print("no music: nothing to fit")
        return
    wav = PUB / music
    side_path = wav.with_suffix(".json")
    side = json.loads(side_path.read_text(encoding="utf-8")) if side_path.exists() else {}
    is_loop = bool(sb["audio"].get("musicLoop")) or bool(side.get("loop")) or wav.stem.endswith("-loop")
    if not is_loop:
        print(f"{music} is not a loop: left as it is")
        return
    if not wav.exists():
        sys.exit(f"{music} is missing")
    have = seconds_of(wav)
    if abs(have - total) <= TOL:
        print(f"fits: {music} is {have:.2f}s, the video {total:.2f}s")
        return

    py = str(ROOT / ".venv" / "Scripts" / "python.exe")
    S = round(total)
    folder = wav.parent
    if side.get("engine") == "elevenlabs-music":
        take = side.get("take")
        if not take or not (ROOT / take).exists():
            sys.exit(f"{music} does not fit ({have:.2f}s, video {total:.2f}s) and its take {take} is missing")
        prefix = wav.name.split("-loop")[0].rsplit("-", 1)[0]  # music-eleven-takeN
        out = folder / f"{prefix}-{S}s-loop.wav"
        argv = [py, "-I", str(ROOT / "scripts" / "music" / "eleven_loop.py"), take, str(out), "--seconds", str(total),
                "--start", "auto"]
        meta = Path(take).with_suffix(".json")
        if (ROOT / meta).exists():
            argv += ["--meta", str(meta)]
    elif side.get("style") and side.get("seed") is not None:
        out = folder / f"music-{side['style']}-score-s{side['seed']}-{S}s-loop.wav"
        argv = [py, "-I", str(ROOT / "scripts" / "music" / "make_score.py"), str(out), "--style", side["style"],
                "--seed", str(side["seed"]), "--storyboard", str(voiced.relative_to(ROOT)), "--loop"]
        if side.get("mode"):
            argv += ["--mode", side["mode"]]
        if side.get("key"):
            argv += ["--key", side["key"]]
    else:
        sys.exit(f"{music} does not fit ({have:.2f}s, video {total:.2f}s) and Studio cannot remake it by itself "
                 "(no ElevenLabs take or score seed in its sidecar): pick or make music on the Music card")

    if out.exists():
        if abs(seconds_of(out) - total) > TOL:
            sys.exit(f"{out.relative_to(ROOT)} exists at {seconds_of(out):.2f}s, not {total:.2f}s; never overwritten: "
                     "move it aside or make the music again on the Music card")
        print(f"reusing {out.relative_to(ROOT)} (already {total:.2f}s)")
    else:
        r = subprocess.run(argv, cwd=ROOT, capture_output=True, text=True, timeout=600)
        sys.stdout.write(r.stdout)
        if r.returncode != 0:
            sys.exit(f"remaking the loop failed: {(r.stderr or '').strip()[-400:]}")
        if abs(seconds_of(out) - total) > TOL:
            sys.exit(f"the new loop is {seconds_of(out):.2f}s, not {total:.2f}s")

    rel = out.relative_to(PUB).as_posix()
    for p in (plain, voiced):
        if not p.exists():
            continue
        d = json.loads(p.read_text(encoding="utf-8"))
        d.setdefault("audio", {})
        d["audio"]["music"] = rel
        d["audio"]["musicLoop"] = True
        write_json(p, d)
    print(f"FITTED {music} ({have:.2f}s) -> {rel} ({total:.2f}s) in both storyboards")


if __name__ == "__main__":
    main()
