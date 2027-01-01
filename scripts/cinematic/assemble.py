"""Assemble a cinematic reel from its shot sheet (docs/prd-cinematic-niche.md sections C, G and J4).

  python scripts/cinematic/assemble.py <slug> --niche cinematic --animatic     panels (or plain text) cut to the music
  python scripts/cinematic/assemble.py <slug> --niche cinematic --preview      the clips, both frames
  python scripts/cinematic/assemble.py <slug> --niche cinematic --final        the approved cut into FinalCut/

Reads ideas/<niche>/<slug>.shots.json, art/videos/<slug>/cut.json (which music edit, where each clip starts, the
frame) and the clips. Animatic and preview replace their own older file in out/; a final never overwrites anything.
Pictures are cut on whole frames of the beat, so a cut can't drift from the music.
"""
import argparse
import json
import os
import re
import sys
import time
from collections import deque
from concurrent.futures import ThreadPoolExecutor

import av
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media import ROOT, SR, add, db, fade, load_audio, lufs, read_json  # noqa: E402

W, H, K = 1080, 1920, 1.0  # the animatic works at half size (K = 0.5)
BG, GOLD, TEXT = (11, 8, 5), (217, 168, 90), (245, 230, 200)
TARGET_LUFS = -14.0
LEVEL = {"main": -19.0, "soft": -29.0}  # loudest 0.2 s of a sound effect, dB


def die(msg):
    sys.exit(f"ERROR {msg}")


def p_(*a):
    return os.path.join(ROOT, *a)


def rel(f):
    return os.path.relpath(f, ROOT).replace("\\", "/")


FONT = p_("renderer", "public", "fonts", "cinzel", "Cinzel.ttf")
YATRA = p_("renderer", "public", "fonts", "yatra-one", "YatraOne-Regular.ttf")  # the big answer of a chant


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([900])
    except OSError:
        pass
    return f


def wrap(draw, text, size, width, most=3):
    """Lines and font for a text, as large as fits."""
    while True:
        f, lines, cur = font(size), [], ""
        for w in text.split():
            t = f"{cur} {w}".strip()
            if draw.textlength(t, font=f) <= width or not cur:
                cur = t
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
        if (len(lines) <= most and all(draw.textlength(x, font=f) <= width for x in lines)) or size <= 30 * K:
            return lines, f
        size -= 4


def lettering(text, y, size=96, colour=TEXT, width=930, most=3):
    """A full-frame transparent layer with the text centred on y, on a soft shadow (numbers for a 1080x1920 frame)."""
    y, size, width = y * K, int(size * K), width * K
    im = Image.new("RGBA", (W, H))
    g = ImageDraw.Draw(im)
    lines, f = wrap(g, text, size, width, most)
    step = int(f.size * 1.18)
    top = y - step * (len(lines) - 1) / 2
    for i, x in enumerate(lines):
        g.text((W / 2, top + i * step), x, font=f, anchor="mm", fill=colour + (255,))
    sh = Image.new("RGBA", (W, H))
    sh.putalpha(im.getchannel("A").filter(ImageFilter.MaxFilter(9 if K == 1 else 5)).filter(ImageFilter.GaussianBlur(10 * K)).point(lambda q: min(255, int(q * 1.6))))
    return Image.alpha_composite(sh, im)


def over(a, layer, k=1.0):
    """Blend a premade RGBA layer (as arrays) on a frame."""
    rgb, al, (y0, y1) = layer
    q = al[y0:y1] * k
    a[y0:y1] = (a[y0:y1] * (1 - q) + rgb[y0:y1] * q).astype(np.uint8)


def prepare(im):
    x = np.asarray(im)
    al = x[..., 3:4].astype(np.float32) / 255
    rows = np.flatnonzero(al.max((1, 2)) > 0)
    return x[..., :3].astype(np.float32), al, (int(rows[0]), int(rows[-1]) + 1) if len(rows) else (0, 0)


def rgb(h):
    return tuple(int(h.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))


def plain(t):
    return re.findall(r"[a-z0-9]+", t.lower())


def big_text(text, look, y=1440, width=1000):
    """The crowd's answer of a chant (PRD L20): one line of Yatra One as wide as the frame allows, centred on y."""
    im, size = Image.new("RGBA", (W, H)), int(260 * K)
    g = ImageDraw.Draw(im)
    while True:
        f, edge = ImageFont.truetype(YATRA, size), max(1, size // 18)
        if g.textlength(text, font=f) + 2 * edge <= width * K or size <= 40 * K:
            break
        size -= 2
    g.text((W / 2, y * K), text, font=f, anchor="mm", fill=rgb(look.get("colour") or "#ffffff") + (255,), stroke_width=edge, stroke_fill=rgb(look.get("outline") or "#0a0603") + (255,))
    sh = Image.new("RGBA", (W, H))
    sh.putalpha(im.getchannel("A").filter(ImageFilter.GaussianBlur(14 * K)))
    return Image.alpha_composite(sh, im)


class Captions:
    """The words of a rap at the bottom, the one being rapped highlighted: the look and timing rules of the narration
    captions (renderer/src/Captions.tsx), in the niche's own colours and outline (format.cinematic.rap.text). Groups of at
    most four words never mix two lines of the lyrics."""
    MOST, HOLD = 4, 0.5

    def __init__(self, words, theme, text=None, hide=()):
        """`hide`: words shown as big text instead. text["size"]: the largest size, 80 unless the rap's style says so."""
        self.words, text, self.hide = words, text or {}, frozenset(hide)
        self.size = text.get("size") or 80
        self.colour = rgb(text.get("colour") or theme["text"])
        self.hot = rgb(text.get("highlight") or theme.get("captionHighlight") or theme["accent"])
        self.line = {"stroke_width": round(text["outlinePx"] * K * self.size / 80), "stroke_fill": rgb(text["outline"]) + (255,)} if text.get("outline") and text.get("outlinePx") else {}
        self.group, self.cache = [None] * len(words), {}
        for line in dict.fromkeys(w["line"] for w in words):
            ix = [i for i, w in enumerate(words) if w["line"] == line and i not in self.hide]
            n = -(-len(ix) // self.MOST)  # shared out evenly, so no word is left alone at the end of a line
            at = [round(k * len(ix) / n) for k in range(n + 1)] if ix else []
            for a, b in zip(at, at[1:]):
                for i in ix[a:b]:
                    self.group[i] = tuple(ix[a:b])

    def active(self, t):
        last = None
        for i, w in enumerate(self.words):
            if w["start"] > t:
                break
            last = i
        return None if last is None or last in self.hide or t - self.words[last]["end"] > self.HOLD else last

    def layer(self, i, bottom):
        """(rgb, alpha, first row) of the strip with word i highlighted; its last line ends at `bottom` (1080x1920)."""
        if (i, bottom) not in self.cache:
            texts = [self.words[j]["text"].upper().replace('"', "\u201c", 1) if self.words[j]["text"].startswith('"')
                     else self.words[j]["text"].upper().replace('"', "\u201d") for j in self.group[i]]
            h, wide, size = int(330 * K), 864 * K, int(self.size * K)
            im = Image.new("RGBA", (W, h))
            g = ImageDraw.Draw(im)
            while True:
                f, gap, rows = font(size), 18 * K, [[]]
                ws = [g.textlength(x, font=f) for x in texts]
                for j, w in enumerate(ws):
                    if rows[-1] and sum(ws[q] + gap for q in rows[-1]) + w > wide:
                        rows.append([])
                    rows[-1].append(j)
                if (max(ws) <= wide and len(rows) <= 2) or size <= 40 * K:
                    break
                size -= 2
            step = int(size * 1.3)
            for r, row in enumerate(rows):
                x = 518 * K - (sum(ws[j] for j in row) + gap * (len(row) - 1)) / 2
                y = h - 40 * K - step * (len(rows) - r - 0.5)
                for j in row:
                    g.text((x, y), texts[j], font=f, anchor="lm", fill=(self.hot if self.group[i][j] == i else self.colour) + (255,), **self.line)
                    x += ws[j] + gap
            sh = Image.new("RGBA", (W, h))
            a = im.getchannel("A").filter(ImageFilter.MaxFilter(9 if K == 1 else 5)).filter(ImageFilter.GaussianBlur(10 * K))
            sh.putalpha(a.point(lambda q: min(255, int(q * 1.6))))
            x = np.asarray(Image.alpha_composite(sh, im)).astype(np.float32)
            self.cache[(i, bottom)] = x[..., :3], x[..., 3:] / 255, int((bottom + 40) * K) - h
        return self.cache[(i, bottom)]

    def draw(self, a, t, bottom):
        i = self.active(t)
        if i is not None:
            c, al, y = self.layer(i, bottom)
            a[y:y + len(c)] = (a[y:y + len(c)] * (1 - al) + c * al).astype(np.uint8)


def clip_file(slug, cid):
    """The newest version of a clip: C1.mp4, C1-v2.mp4, ..."""
    d = p_("art", "videos", slug, "clips")
    fs = [f for f in (os.listdir(d) if os.path.isdir(d) else []) if re.fullmatch(rf"{cid}(-v\d+)?\.mp4", f, re.I)]
    return os.path.join(d, max(fs, key=lambda f: int((re.search(r"-v(\d+)", f) or [0, 1])[1]))) if fs else None


def panel_file(slug, cid):
    d = p_("art", "videos", slug, "panels")
    fs = [f for f in (os.listdir(d) if os.path.isdir(d) else []) if re.fullmatch(rf"{cid}(-v\d+)?\.png", f, re.I)]
    return os.path.join(d, max(fs, key=lambda f: int((re.search(r"-v(\d+)", f) or [0, 1])[1]))) if fs else None


def clip_seconds(path):
    with av.open(path) as c:
        return float(c.duration / av.time_base)


class Reel:
    def __init__(self, a):
        self.a, self.slug, self.niche = a, a.slug, a.niche
        self.doc = read_json(p_("ideas", a.niche, f"{a.slug}.shots.json"))
        cfg = read_json(p_("niches", a.niche, "config.json"))
        self.C, self.theme = cfg["format"]["cinematic"], cfg["theme"]
        self.fps = self.C["fps"]
        cut = p_("art", "videos", a.slug, "cut.json")
        self.cut = read_json(cut) if os.path.exists(cut) else {}
        self.shots = self.doc["shots"]
        self.total = self.shots[-1].get("to")  # a rap sheet has no times: its rap brings them
        self.breath = next((p for p in self.doc.get("parts") or [] if p["id"] == "breath"), {"from": 0, "to": 0})
        self.animatic = a.animatic
        self.clips = {c["id"]: c for c in self.doc["clips"]}
        self.cards = {}
        for c in self.doc.get("cards") or []:
            self.cards[c["shot"]] = f"\u201c{c['text']}\u201d" if c.get("quote") else c["text"]
        self.rap = self.rap_timeline()
        self.captions, self.big = None, []
        if self.rap:  # a rap has its own shot times and clip speeds, and its words as captions instead of text cards
            self.shots, self.total = self.rap["shots"], self.rap["seconds"]
            self.cards = {}
            self.caption(self.rap["words"])
        if self.total is None:
            die("make the rap and pick it first: it sets the shot times")
        self.music_total = self.total
        self.prologue = self.read_prologue()
        if self.prologue:
            self.put_prologue_first()
        self.keep_paintings()
        self.starts = self.clip_starts()

    def rap_timeline(self):
        """The timeline of the rap in use (art/videos/<slug>/music/rap-N.json), or None for an instrumental edit."""
        m = re.fullmatch(r"(rap-\d+)\.wav", self.a.music or self.cut.get("music") or "")
        if not m:
            return None
        doc = read_json(p_("art", "videos", self.slug, "music", f"{m[1]}.json"))
        t = doc.get("timeline")
        if not t:
            die(f"{m[1]} has no scene timing")
        if not doc.get("words"):
            die(f"{m[1]} has no word times; run scripts/cinematic/rap_words.py {self.slug} {m[1]}")
        for s in t["shots"]:
            if s["clip"] not in self.clips:
                die(f"{m[1]} uses clip {s['clip']}, which the shot sheet no longer has")
        return {**t, "words": doc["words"], "style": doc.get("style")}

    def caption(self, words):
        """The captions of these words, and the answers of a chant that stand big instead (a shot's fx.text)."""
        styles = p_("niches", self.niche, "rap-styles.json")
        style = (read_json(styles)["styles"].get(self.rap["style"]) or {}) if os.path.exists(styles) else {}
        look = {**((self.C.get("rap") or {}).get("text") or {})}
        if style.get("captionSize"):
            look["size"] = style["captionSize"]
        self.big, hide = [], set()
        for s in self.shots:
            want = (s.get("fx") or {}).get("text")
            if not want:
                continue
            ix = [i for i, w in enumerate(words) if s["from"] - 0.05 <= w["start"] < s["to"] - 0.05][:len(plain(want))]
            if [x for i in ix for x in plain(words[i]["text"])] != plain(want):
                print(f"WARN  shot {s['n']}: \"{want}\" is not said there, so it is not shown big")
                continue
            hide.update(ix)
            self.big.append((words[ix[0]]["start"], words[ix[-1]]["end"], prepare(big_text(want, look))))
        self.captions = Captions(words, self.theme, look, hide)

    def read_prologue(self):
        """The recorded prologue of a rap reel (scripts/cinematic/prologue.py): the owner's pick, else the newest one
        that says the sheet's words. None when the sheet has no prologue."""
        want = str((self.doc.get("prologue") or {}).get("text") or "").strip()
        if not self.rap or not want:
            return None
        d = p_("art", "videos", self.slug, "voice")
        have = {}
        for f in os.listdir(d) if os.path.isdir(d) else []:
            m = re.fullmatch(r"prologue-(\d+)\.json", f)
            if m and os.path.exists(os.path.join(d, f"prologue-{m[1]}.wav")):
                x = read_json(os.path.join(d, f))
                if x.get("text") == want and x.get("words") and x.get("seconds"):
                    have[int(m[1])] = {**x, "file": os.path.join(d, f"prologue-{m[1]}.wav")}
        if not have:
            if self.animatic:
                print("WARN  the prologue is not recorded yet: shown without it")
                return None
            die("record the prologue first (Music and boards card)")
        m = re.fullmatch(r"prologue-(\d+)\.wav", self.cut.get("prologue") or "")
        return have.get(int(m[1])) if m and int(m[1]) in have else have[max(have)]

    def put_prologue_first(self):
        """The prologue's picture (a slow push into its clip's panel) and words; everything of the rap moves back."""
        p, by = self.prologue, self.prologue["seconds"]
        cid = self.doc["prologue"]["clip"]
        if not self.animatic and not panel_file(self.slug, cid):
            die(f"no panel {cid} for the prologue")
        first = {"n": "prologue", "from": 0.0, "to": by, "clip": cid, "cut": "hard", "still": True, "see": p["text"]}
        self.shots = [first] + [{**s, "from": s["from"] + by, "to": s["to"] + by} for s in self.shots]
        self.total += by
        self.caption(p["words"] + [{**w, "start": w["start"] + by, "end": w["end"] + by} for w in self.rap["words"]])

    def keep_paintings(self):
        """Clips the owner keeps as their painting (cut.json "stills", PRD L21): the camera pushes in, 8% a second."""
        keep = {c for c in self.cut.get("stills") or [] if c in self.clips}
        if self.animatic or not keep:
            return
        gone = sorted(c for c in keep if not panel_file(self.slug, c))
        if gone:
            die(f"no painting for {', '.join(gone)} (art/videos/{self.slug}/panels/)")
        self.shots = [{**s, "still": True, "push": 0.08 * (s["to"] - s["from"])} if s["clip"] in keep and not s.get("still") else s for s in self.shots]

    def clip_starts(self):
        """Where each shot starts in its clip: the owner's pick, else the clip's moving middle, shot after shot."""
        out, picks = {}, self.cut.get("starts") or {}
        missing = []
        for cid in self.clips:
            used = [s for s in self.shots if s["clip"] == cid and not s.get("still")]
            if self.animatic or not used:
                continue
            f = clip_file(self.slug, cid)
            if not f:
                missing.append(cid)
                continue
            dur = clip_seconds(f)
            if self.rap:
                out.update({s["n"]: (f, s["src"][0], dur) for s in used})
                continue
            need = sum(s["to"] - s["from"] for s in used)
            t = min(1.0, max(0.0, dur - need - 0.1))
            for s in used:
                n = s["to"] - s["from"]
                t0 = picks.get(str(s["n"]))
                t0 = t if t0 is None else float(t0)
                out[s["n"]] = (f, max(0.0, min(t0, max(0.0, dur - n - 0.05))), dur)
                t += n
        if missing:
            die(f"no clip yet for {', '.join(missing)} (art/videos/{self.slug}/clips/)")
        return out

    # ---------- pictures ----------
    def base(self, s, k):
        """The shot's k frames before transitions, as 1080x1920 arrays."""
        hold = int((s.get("fx") or {}).get("freezeFrames") or 0)  # a chant's answer: the picture freezes, zooms in, plays on
        punch = 0.08 if s.get("punch") and not hold else 0.0
        push = s.get("push", 0.16) if s.get("still") else 0.05 if self.animatic else 0.0  # a painted panel is pushed into, slowly
        if self.animatic or s.get("still"):
            f = panel_file(self.slug, s["clip"])
            if f:
                im = Image.open(f).convert("RGB")
                src = lambda i: im
            else:
                im = self.placeholder(s)
                src = lambda i: im
                punch = 0
        else:
            path, t0, dur = self.starts[s["n"]]
            n = s["src"][1] - s["src"][0] if "src" in s else s["to"] - s["from"]  # seconds of the clip it plays
            frames, times = [], []
            with av.open(path) as c:
                st = c.streams.video[0]
                st.thread_type = "AUTO"
                if t0 > 0.5:
                    c.seek(int((t0 - 0.3) * av.time_base))
                for fr in c.decode(st):
                    if fr.time > t0 + n + 0.06:
                        break
                    if fr.time >= t0 - 0.06:
                        frames.append(fr.to_image())
                        times.append(fr.time)
            if not frames:
                die(f"{rel(path)} has no pictures at {t0:.1f} s")
            times = np.array(times)

            def when(i):
                u = i / max(1, k)
                if s.get("ramp"):  # half speed, then a rush over the last third
                    u = u * 0.5 if u < 2 / 3 else 1 / 3 + (u - 2 / 3) * 2
                return t0 + n * u
            src = lambda i: frames[int(np.argmin(np.abs(times - when(i))))]
        for i in range(k):
            im = src(max(0, i - hold + 1) if hold else i)
            w, h = im.size
            z = 1 + punch * max(0, 1 - i / 7) + push * i / k + (0.12 * min(1, i / hold) if hold else 0)
            bw = min(w, h * W / H) / z
            bh = bw * H / W
            cx, cy = w / 2, h / 2
            if punch:
                j = 0.012 * w * max(0, 1 - i / 7)
                cx, cy = cx + j * np.sin(i * 2.4), cy + j * np.cos(i * 3.1)
            x0, y0 = min(max(cx - bw / 2, 0), w - bw), min(max(cy - bh / 2, 0), h - bh)
            yield np.array(im.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh)))

    def placeholder(self, s):
        """No panel yet: the shot in words, so the rhythm can be judged for free."""
        im = Image.new("RGBA", (W, H), (28, 20, 13, 255))
        im = Image.alpha_composite(im, lettering(f"SHOT {s['n']}", 760, 60, GOLD))
        return Image.alpha_composite(im, lettering(s["see"], 1080, 50, TEXT, 880, 9)).convert("RGB")

    def shot(self, i):
        """One finished 9:16 shot (list of frames), cards left out."""
        s = self.shots[i]
        k = round((s["to"] - s["from"]) * self.fps)
        o = list(self.base(s, k))
        prev = self.shots[i - 1]["cut"] if i else None
        cut = s["cut"]
        if cut == "whip":
            o[-5:] = [self.smear(f, (j + 1) / 5, s.get("dir", "right")) for j, f in enumerate(o[-5:])]
        if prev == "whip":
            d = self.shots[i - 1].get("dir", "right")
            o[:5] = [self.smear(f, 1 - j / 5, d, True) for j, f in enumerate(o[:5])]
        if cut == "black":  # the last half second goes dark, with the silence before the drop
            n = round(0.5 * self.fps)
            for j in range(n):
                o[-n + j] = (o[-n + j] * max(0.0, 1 - (j + 1) / 5)).astype(np.uint8)
        if cut == "bloom":
            for j in range(6):
                o[-6 + j] = self.white(o[-6 + j], (j + 1) / 6)
        if prev == "bloom":
            for j in range(8):
                o[j] = self.white(o[j], 1 - (j + 1) / 9)
        if prev == "flash":
            for j, q in enumerate((0.95, 0.6, 0.25)):
                o[j] = self.white(o[j], q)
        return o

    @staticmethod
    def white(f, q):
        return (f + (255.0 - f) * q).astype(np.uint8)

    @staticmethod
    def smear(f, q, d, arriving=False):
        """Sideways blur and slide, stronger as q goes to 1."""
        w = max(3, int(300 * K * q))
        small = np.asarray(Image.fromarray(f).resize((W // 4, H // 4), Image.BILINEAR)).astype(np.float32)
        r = max(1, w // 8)
        pad = np.pad(small, ((0, 0), (r, r + 1), (0, 0)), "edge")
        cs = np.cumsum(pad, 1)
        bl = (cs[:, 2 * r + 1:] - cs[:, :-2 * r - 1])[:, :W // 4] / (2 * r + 1)
        shift = int(90 * K * q * q) * (1 if d == "right" else -1) * (1 if arriving else -1)
        ix = np.abs(np.arange(W // 4) - shift)  # slide, mirrored at the edge so no seam shows
        bl = bl[:, np.where(ix >= W // 4, 2 * (W // 4) - 2 - ix, ix)]
        return np.asarray(Image.fromarray(bl.clip(0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR))

    def frames(self):
        """(frame, shot index, frame in shot) in order; a wipe blends four frames into the next shot."""
        with ThreadPoolExecutor(4) as pool:
            q, i = deque(), 0
            tail = None
            while i < len(self.shots) or q:
                while i < len(self.shots) and len(q) < 4:
                    q.append((i, pool.submit(self.shot, i)))
                    i += 1
                j, fut = q.popleft()
                o = fut.result()
                if tail is not None:
                    for n in range(4):
                        k = (n + 1) / 5
                        o[n] = (tail * (1 - k) + o[n] * k).astype(np.uint8)
                tail = o[-1].astype(np.float32) if self.shots[j]["cut"] == "wipe" else None
                for n, f in enumerate(o):
                    yield f, j, n

    # ---------- sound ----------
    def music(self):
        """The music edit in use: the owner's pick, else the first edit; the animatic may be told which one."""
        d = p_("art", "videos", self.slug, "music")
        pick = self.a.music or self.cut.get("music")
        have = sorted(f for f in (os.listdir(d) if os.path.isdir(d) else []) if re.fullmatch(r"(edit|rap)-\d+\.wav", f))
        if pick and pick in have:
            return os.path.join(d, pick)
        if pick:
            die(f"no music edit {pick}")
        if self.animatic:
            return os.path.join(d, have[0]) if have else None
        die("pick the music first (gate 2)")

    def sound(self):
        n = int(round(self.total * SR))
        mix = np.zeros((n, 2))
        m = self.music()
        if m:
            x = load_audio(m)
            if abs(len(x) / SR - self.music_total) > 0.05:
                die(f"{rel(m)} is {len(x) / SR:.1f} s and the reel {self.music_total} s; edit the music again")
            if self.prologue:  # the build-up runs, held down, under the last words of the prologue
                p = self.prologue
                x = x * 10 ** ((TARGET_LUFS - lufs(x)) / 20)
                a, b = max(0.0, p["voiceEnd"] - p["seconds"]), 0.25
                low = 10 ** (-8 / 20)
                t = np.arange(len(x)) / SR
                x = x * np.interp(t, [a, a + b], [low, 1.0])[:, None]
                add(mix, load_audio(p["file"]), 0)
                add(mix, x, p["seconds"])
            else:
                add(mix, x, 0)
        if not self.animatic:
            cat = read_json(p_("renderer", "public", "sfx", "catalog.json"))["sounds"]
            for s in self.shots:
                length = s["to"] - s["from"]
                for c in s.get("sfx") or []:
                    if self.prologue and s["from"] + c["at"] < self.prologue["voiceEnd"]:
                        continue  # the prologue is still speaking
                    e = cat[c["id"]]
                    x = load_audio(p_("renderer", "public", e["file"]))
                    room = length - c["at"]
                    if e.get("loop"):
                        x = fade(x[:int(room * SR)].copy(), 0.1, 0.25)
                    else:
                        x = fade(x[:int((room + 1.0) * SR)].copy(), 0, 0.15)
                    w = int(0.2 * SR)
                    peak = max(db(x[i:i + w]) for i in range(0, max(1, len(x) - w // 2), w // 2))
                    x *= 10 ** ((LEVEL[c["level"]] - peak) / 20)
                    add(mix, x, s["from"] + c["at"] - (e.get("hit") or 0))
        if not np.abs(mix).max() > 0:
            return mix, None, m
        gain = TARGET_LUFS - lufs(mix)
        for _ in range(3):  # the limiter takes a little loudness away; put it back
            y = mix * 10 ** (gain / 20)
            knee = 0.7
            a = np.abs(y)
            y = np.where(a > knee, np.sign(y) * (knee + (0.89 - knee) * np.tanh((a - knee) / (0.89 - knee))), y)
            off = TARGET_LUFS - lufs(y)
            if abs(off) < 0.3:
                break
            gain += min(3.0, off)
        return y, lufs(y), m

    # ---------- output ----------
    def render(self, outs):
        """outs: {frame kind: path}. Writes each kind in one pass over the shots."""
        mix, loud, music = self.sound()
        crf, preset = ("26", "ultrafast") if self.animatic else ("20", "veryfast") if self.a.preview else ("15", "medium")
        enc = {}
        for kind, path in outs.items():
            size = (W, H)
            o = av.open(path, "w", format="mp4", options={"movflags": "+faststart"})
            v = o.add_stream("libx264", rate=self.fps, options={"crf": crf, "preset": preset})
            v.width, v.height, v.pix_fmt = *size, "yuv420p"
            au = o.add_stream("aac", rate=SR, layout="stereo")
            au.bit_rate = 256000
            enc[kind] = (o, v, au)
        full = {n: prepare(lettering(t, 285)) for n, t in self.cards.items()}
        square = {n: prepare(lettering(t, 1660, 76)) for n, t in self.cards.items()}
        title = prepare(lettering(self.doc["title"].upper(), 250, 74, GOLD)) if "square-framed" in outs else None
        count, total = 0, round(self.total * self.fps)
        black, still, prev, run = [], [], None, 0
        bs, be = self.breath["from"], self.breath["to"]
        dark = [(s["to"] - 0.5, s["to"]) for s in self.shots if s["cut"] == "black"]
        for f, j, n in self.frames():
            s, t = self.shots[j], count / self.fps
            small = f[::int(24 * K), ::int(24 * K)].mean(2)
            if small.max() < 14 and not any(a - 0.01 <= t < b for a, b in dark):
                black.append(t)
            run = run + 1 if prev is not None and np.abs(small - prev).mean() < 0.25 else 0
            if not self.animatic and run > self.fps * 0.5 and not (bs <= t < be) and not any(a <= t < b + 0.1 for a, b in dark):
                still.append(t)
            prev = small
            k = min(1.0, (n + 1) / 3) if j else 1.0
            for kind, (o, v, au) in enc.items():
                if kind == "square-framed":
                    g = np.empty_like(f)
                    g[:] = BG
                    g[420:1500] = f[420:1500]
                    over(g, title)
                    if s["n"] in square:
                        over(g, square[s["n"]], k)
                    if self.captions:
                        self.captions.draw(g, t, 1740)
                else:
                    g = f
                    if s["n"] in full:
                        g = f.copy()
                        over(g, full[s["n"]], k)
                    if self.captions:
                        g = g.copy()
                        self.captions.draw(g, t, 1500)
                    for a, b, layer in self.big:
                        if a <= t + 0.5 / self.fps < b:
                            over(g, layer)
                o.mux(v.encode(av.VideoFrame.from_ndarray(np.ascontiguousarray(g), format="rgb24")))
            count += 1
            if count % self.fps == 0:
                print(f"frames {count}/{total}", flush=True)
        for o, v, au in enc.values():
            o.mux(v.encode())
            for i in range(0, len(mix), 1024):
                fr = av.AudioFrame.from_ndarray(np.ascontiguousarray(mix[i:i + 1024].T.astype(np.float32)), format="fltp", layout="stereo")
                fr.sample_rate, fr.pts = SR, i
                o.mux(au.encode(fr))
            o.mux(au.encode())
            o.close()
        problems = []
        if count != total:
            problems.append(f"{count} frames; {total} expected")
        if black:
            problems.append(f"black pictures at {black[0]:.1f} s ({len(black)} frames)")
        if still:
            problems.append(f"a still stretch at {still[0]:.1f} s")
        if loud is not None and abs(loud - TARGET_LUFS) > 1.5:
            problems.append(f"loudness is {loud:.1f} LUFS; {TARGET_LUFS:.0f} wanted")
        return {"frames": count, "seconds": count / self.fps, "lufs": None if loud is None else round(loud, 1), "music": music and rel(music), "problems": problems}


def final_folder(slug, title, niche):
    """The video's FinalCut folder (scripts/render.mjs videoFolder): its own, or the next channel number."""
    root = p_("FinalCut")
    high = 0
    for d in sorted(os.listdir(root)):
        m = re.match(r"(\d+)-", d)
        if not m or not os.path.isdir(os.path.join(root, d)):
            continue
        high = max(high, int(m[1]))
        j = os.path.join(root, d, "video.json")
        if os.path.exists(j) and read_json(j).get("slug") == slug:
            return os.path.join(root, d)
    d = os.path.join(root, f"{high + 1:02d}-{slug}")
    os.makedirs(d)
    with open(os.path.join(d, "video.json"), "w", encoding="utf8") as f:
        json.dump({"number": high + 1, "slug": slug, "title": title, "niche": niche}, f, indent=2, ensure_ascii=False)
        f.write("\n")
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug"); ap.add_argument("--niche", required=True)
    g = ap.add_mutually_exclusive_group(required=True)
    for m in ("animatic", "preview", "final"):
        g.add_argument(f"--{m}", action="store_true")
    ap.add_argument("--frame", choices=["full", "square-framed"], help="render only this frame")
    ap.add_argument("--music", help="an edit or a rap in art/videos/<slug>/music/ (animatic)")
    ap.add_argument("--out", help="write here instead (tests)")
    a = ap.parse_args()
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.slug) or not re.fullmatch(r"[a-z0-9_-]+", a.niche):
        die("bad slug or niche")
    if a.animatic:
        global W, H, K
        W, H, K = 540, 960, 0.5
    t = time.time()
    r = Reel(a)
    frame = a.frame or r.cut.get("frame") or r.C["frame"]
    out = os.path.abspath(a.out) if a.out else p_("out")
    os.makedirs(out, exist_ok=True)
    if a.animatic:
        m = re.search(r"(?:edit-)?((?:rap-)?\d+)\.wav", a.music or "")
        files = {"full": os.path.join(out, f"{a.slug}-animatic{'-' + m[1] if m else ''}.mp4")}
    elif a.preview:
        # one frame only (owner, 2026-12-28: full screen; the framed square is still there with --frame)
        files = {frame: os.path.join(out, f"{a.slug}-preview{'-square' if a.frame == 'square-framed' else ''}.mp4")}
    else:
        d = out if a.out else final_folder(a.slug, r.doc["title"], a.niche)
        used = [int(m[1]) for x in {d, p_("out")} if os.path.isdir(x) for f in os.listdir(x) if (m := re.fullmatch(rf"{re.escape(a.slug)}-v(\d+)\.mp4", f))]
        files = {frame: os.path.join(d, f"{a.slug}-v{max(used, default=0) + 1}.mp4")}
    tmp = {k: os.path.join(os.path.dirname(f), f".{os.path.basename(f)[:-4]}.part") for k, f in files.items()}
    try:
        info = r.render(tmp)
        for k, f in files.items():
            if a.final and os.path.exists(f):
                die(f"{rel(f)} already exists (never overwritten)")
            os.replace(tmp[k], f)
    finally:
        for f in tmp.values():
            if os.path.exists(f):
                os.remove(f)
    for x in info["problems"]:
        print("WARN ", x)
    print(f"Duration: {info['seconds']:.2f} s; {len(r.shots)} shots; loudness {info['lufs']} LUFS; {time.time() - t:.0f} s to make")
    for f in files.values():
        print(f"Done: {rel(f)}")


main()
