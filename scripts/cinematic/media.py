"""Shared media helpers of the cinematic niche: audio in and out, loudness (docs/prd-cinematic-niche.md)."""
import json
import os

import av
import numpy as np
import soundfile as sf
from scipy.signal import lfilter, resample_poly

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SR = 48000
PARTS = ["hook", "build", "drop", "turn", "breath", "build2", "climax"]


def read_json(path):
    with open(path, encoding="utf8") as f:
        return json.load(f)


def load_audio(path):
    """Any audio file as float stereo at 48 kHz, shape (samples, 2)."""
    if path.lower().endswith(".wav"):
        x, r = sf.read(path, always_2d=True)
        x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
        return x if r == SR else resample_poly(x, SR, r, axis=0)
    with av.open(path) as c:
        rs = av.AudioResampler("fltp", "stereo", SR)
        parts = [g.to_ndarray() for f in c.decode(audio=0) for g in rs.resample(f)]
        parts += [g.to_ndarray() for g in rs.resample(None)]
    return np.concatenate(parts, 1).T.astype(np.float64)


def db(x):
    return float(20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-9)) if len(x) else -180.0


def lufs(x):
    """Integrated loudness (ITU-R BS.1770, K-weighting at 48 kHz, gated)."""
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    y = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
    n, h = int(0.4 * SR), int(0.1 * SR)
    p = np.array([np.sum(np.mean(y[i:i + n] ** 2, axis=0)) for i in range(0, max(1, len(y) - n + 1), h)])
    level = lambda q: -0.691 + 10 * np.log10(np.mean(q) + 1e-12)
    p = p[-0.691 + 10 * np.log10(p + 1e-12) > -70]
    if not len(p):
        return -70.0
    g = p[-0.691 + 10 * np.log10(p + 1e-12) > level(p) - 10]
    return float(level(g if len(g) else p))


def fade(x, fin=0.0, fout=0.0):
    a, b = min(int(fin * SR), len(x)), min(int(fout * SR), len(x))
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def add(mix, x, at):
    i = int(round(at * SR))
    if i < 0:
        x, i = x[-i:], 0
    x = x[:max(0, len(mix) - i)]
    mix[i:i + len(x)] += x
