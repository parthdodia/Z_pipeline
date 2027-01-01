"""Compare two renders of the same video, frame by frame (picture only).

    .venv/Scripts/python.exe experiments/hindu-epics-baseline/compare_renders.py <before.mp4> <after.mp4> [--offset N]

--offset N: the second file starts at frame N of the first. Prints the largest mean difference of any frame (0-255) and
the worst block of 30 x 30 px, so a small moved label is not averaged away. Judge it against a control: the same code
rendered twice (README.md has its numbers).
"""
import sys
from itertools import islice, zip_longest
import av
import numpy as np

a, b = sys.argv[1:3]
off = int(sys.argv[4]) if "--offset" in sys.argv else 0
def frames(p):
    with av.open(p) as c:
        for f in c.decode(video=0):
            yield f.to_ndarray(format="gray").astype(np.int16)
A, B = islice(frames(a), off, None), frames(b)
n = worst = worst_at = block = block_at = 0
for i, (x, y) in enumerate(zip(A, B) if off else zip_longest(A, B)):
    if x is None or y is None or x.shape != y.shape:
        print(f"DIFFERENT: length or size differs at frame {i}"); sys.exit(1)
    d = np.abs(x - y)
    h, w = (s // 30 * 30 for s in d.shape)
    m, k = d.mean(), d[:h, :w].reshape(h // 30, 30, w // 30, 30).mean((1, 3)).max()
    if m > worst: worst, worst_at = m, i
    if k > block: block, block_at = k, i
    n += 1
print(f"{n} frames; largest frame difference {worst:.3f} (frame {worst_at}); worst block {block:.3f} (frame {block_at})")
