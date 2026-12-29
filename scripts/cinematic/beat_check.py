"""Check the instrumental a rap will be made on, before the rap is paid for (docs/prd-cinematic-niche.md L17).

  .venv/Scripts/python.exe scripts/cinematic/beat_check.py <shot sheet> <beat-N.mp3>

It must keep the niche's tempo, start at once, and never drop out while there are lines to rap (two seconds each).
Prints OK, or stops with ERROR. No credits.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media import ROOT, SR, db, load_audio, read_json  # noqa: E402
from rap_take import full_grid, sec  # noqa: E402

sheet, f = read_json(sys.argv[1]), sys.argv[2]
want = read_json(os.path.join(ROOT, "niches", sheet["niche"], "config.json"))["format"]["cinematic"]["bpm"]
x = load_audio(f)
need = 2 * len(sheet["lyrics"]) - 2     # the last line may run over the closing hit
bpm, _ = full_grid(x, want)
bad = []
if abs(bpm - want) > 0.6:
    bad.append(f"it runs at {bpm:g} beats a minute, not {want}")
if len(x) / SR < need:
    bad.append(f"it is {len(x) / SR:.1f} s long; the lyrics need {need} s")
level = [float(db(sec(x, t, t + 2))) for t in range(0, min(need, int(len(x) / SR)) - 1, 2)]
low = [2 * i for i, v in enumerate(level) if v < np.median(level) - 9]
if low:
    bad.append("it drops out at " + ", ".join(f"{t} s" for t in low))
if bad:
    sys.exit("ERROR " + "; ".join(bad))
print(f"OK    {os.path.splitext(os.path.basename(f))[0]}: {len(x) / SR:.1f} s, {bpm:g} bpm, steady for the {len(sheet['lyrics'])} lines")
