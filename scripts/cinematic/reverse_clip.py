"""Play a clip backwards (docs/prd-cinematic-niche.md L12): an arrow that seems to fly back flies forward.

  .venv/Scripts/python.exe scripts/cinematic/reverse_clip.py <clips folder> c7

Reads the newest version (c7.mp4, c7-v2.mp4, ...) and writes the next one, with its frame sheet. Never overwrites; doing
it twice gives the first direction back. No credits.
"""
import os
import re
import sys

import av
from PIL import Image


def main():
    folder, name = sys.argv[1], sys.argv[2]
    if not re.fullmatch(r"c\d+", name) or not os.path.isdir(folder):
        sys.exit("ERROR usage: reverse_clip.py <clips folder> c7")
    have = {int(m[1] or 1): f for f in os.listdir(folder) if (m := re.fullmatch(rf"{name}(?:-v(\d+))?\.mp4", f))}
    if not have:
        sys.exit(f"ERROR no clip {name}")
    new = f"{name}-v{max(have) + 1}"
    out, sheet = os.path.join(folder, f"{new}.mp4"), os.path.join(folder, f"{new}-frames.jpg")
    with av.open(os.path.join(folder, have[max(have)])) as c:
        s = c.streams.video[0]
        rate, size = s.average_rate, (s.width, s.height)
        frames = [f.to_ndarray(format="yuv420p") for f in c.decode(s)]
    frames.reverse()
    tmp = out + ".part"
    try:
        with av.open(tmp, "w", format="mp4", options={"movflags": "+faststart"}) as o:
            v = o.add_stream("libx264", rate=rate, options={"crf": "14", "preset": "medium", "g": "1"})
            v.width, v.height, v.pix_fmt = *size, "yuv420p"
            for f in frames:
                o.mux(v.encode(av.VideoFrame.from_ndarray(f, format="yuv420p")))
            o.mux(v.encode())
        os.replace(tmp, out)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    w, h = 216, round(216 * size[1] / size[0])
    im = Image.new("RGB", (5 * w, h))
    for i in range(5):
        f = av.VideoFrame.from_ndarray(frames[round(i * (len(frames) - 1) / 4)], format="yuv420p")
        im.paste(f.to_image().resize((w, h)), (i * w, 0))
    im.save(sheet, quality=88)
    print(f"OK    {new}.mp4: {have[max(have)]} played backwards ({len(frames)} frames)")


main()
