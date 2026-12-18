"""Measure a library sound so every cue means the same thing (owner, 2026-12-15; librosa).

    .venv/Scripts/python.exe -I scripts/sfx/measure.py            # table of every sound in renderer/public/sfx/
    .venv/Scripts/python.exe -I scripts/sfx/measure.py war-horn   # only these

Two numbers per sound, written into the catalog by make_sfx.py (which adopt.py runs after every adoption):
- hit (one-shots only): seconds from the file's start until the sound is really heard: the first onset (librosa,
  backtracked to where it begins) that comes within 20 dB of the sound's loudest moment. A recording often has
  room noise or a soft lead-in before its event; the renderer starts the file this much earlier, so the event
  lands on its cue's word or `at` instead of late.
- gain: how much to raise or lower the sound so it is as loud to the ear as the others of its kind. Loudness is
  measured like a broadcast loudness meter (LUFS, ITU-R BS.1770 K-weighting, which hears low rumbles fairly);
  a bed's is its average over the loop, a one-shot's is its loudest 0.4 s (a short sound is heard by its peak
  moment, not its average). Files stay levelled by peak (one-shots)
  and RMS (beds) as before; the gain is applied by the renderer, so nothing is rewritten here.
- character (owner, 2026-12-15: variants of one sound, so a video does not repeat itself): what the recording is like,
  for choosing the variant that fits a scene: `brightness` (median spectral centroid, Hz: low = dark, muffled,
  distant; high = hissing, close, harsh), `motion` (how much the level swings, dB: low = steady, high = gusty, surging,
  in bursts), `low` (share of the energy under 150 Hz: deep, booming), and `words` that say the same in plain terms.
  `similar(a, b)` compares two sounds by their timbre (MFCC means), so a scene can change to a different recording
  of the same thing that still matches the one before it.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / "renderer" / "public" / "sfx"

HOP = 256          # 5.3 ms at 48 kHz
N_FFT = 2048
WINDOW = 0.4       # seconds: one-shot loudness window (like a loudness meter's momentary reading)
HIT_RANGE = 20.0   # dB below the loudest moment that still counts as the sound
# Targets (LUFS): about the middle of the library when these were set (2026-12-15), so the overall mix
# stays where the owner's previews put it; quieter sounds come up, louder ones go down.
TARGET = {"bed": -22.5, "shot": -16.5}
GAIN_MIN, GAIN_MAX = 0.35, 2.0   # about -9 dB to +6 dB: a correction, never a remix


def _load(path: Path) -> tuple[np.ndarray, int]:
    y, sr = sf.read(str(path), dtype="float32", always_2d=True)
    return y.mean(axis=1), sr


def _k_weighted(y: np.ndarray, sr: int) -> np.ndarray:
    """The signal through the ITU-R BS.1770 K-weighting (the filter loudness meters in LUFS use), at 48 kHz."""
    from scipy.signal import lfilter
    if sr != 48000:
        import librosa
        y = librosa.resample(y, orig_sr=sr, target_sr=48000)
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585], y)
    return lfilter([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621], y)


def hit_seconds(y: np.ndarray, sr: int) -> float:
    import librosa
    rms = librosa.feature.rms(y=y, frame_length=N_FFT, hop_length=HOP, center=True)[0]
    db = librosa.amplitude_to_db(rms, ref=np.max)          # 0 dB = the loudest frame
    loud = db >= -HIT_RANGE
    if not loud.any():
        return 0.0
    first_loud = int(np.argmax(loud))
    onsets = librosa.onset.onset_detect(y=y, sr=sr, hop_length=HOP, backtrack=True, units="frames")
    # the latest onset at or before the sound first gets loud: where that rise begins
    before = [int(o) for o in onsets if o <= first_loud]
    frame = before[-1] if before else first_loud
    # an onset far ahead of the loud part belongs to something else (a lead-in): then use the loud part itself
    if (first_loud - frame) * HOP / sr > 0.25:
        frame = first_loud
    return max(0.0, round(float(librosa.frames_to_time(frame, sr=sr, hop_length=HOP)), 3))


def loudness_db(y: np.ndarray, sr: int, loop: bool) -> float:
    """LUFS-style loudness: a bed over its whole loop, a one-shot over its loudest 0.4 s."""
    k = _k_weighted(y, sr) ** 2
    if loop:
        ms = float(k.mean())
    else:
        n = int(WINDOW * 48000)
        c = np.concatenate([[0.0], np.cumsum(k)])
        ms = float(((c[n:] - c[:-n]) / n).max()) if len(k) >= n else float(k.mean())
    return round(-0.691 + 10 * np.log10(ms + 1e-12), 1)


def character(y: np.ndarray, sr: int, loop: bool = True) -> dict:
    import librosa
    S = np.abs(librosa.stft(y, n_fft=N_FFT, hop_length=HOP))
    cent = librosa.feature.spectral_centroid(S=S, sr=sr)[0]
    rms = librosa.feature.rms(S=S, frame_length=N_FFT)[0]
    loud = rms > rms.max() * 10 ** (-40 / 20)           # ignore silence
    bright = float(np.median(cent[loud])) if loud.any() else 0.0
    # level swing over half-second blocks: steady hiss vs gusts and surges
    blk = max(1, int(0.5 * sr / HOP))
    blocks = [rms[i:i + blk].mean() for i in range(0, len(rms) - blk + 1, blk)] or [rms.mean()]
    motion = float(np.std(20 * np.log10(np.asarray(blocks) + 1e-9)))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=N_FFT)
    power = (S ** 2).sum(axis=1)
    low = float(power[freqs < 150].sum() / (power.sum() + 1e-12))
    # thresholds from the library and its candidates (2026-12-15): centroids 70-12,000 Hz, bed swings 0.3-6 dB
    words = ["dark" if bright < 1500 else "bright" if bright > 4500 else "mid"]
    if loop:  # a one-shot's swing is only its decay
        words.append("steady" if motion < 1.0 else "surging" if motion > 3.0 else "shifting")
    if low > 0.8:
        words.append("deep")
    return {"brightness": int(round(bright)), "motion": round(motion, 1), "low": round(low, 2), "words": words}


def timbre(path: Path) -> np.ndarray:
    import librosa
    y, sr = _load(path)
    return librosa.feature.mfcc(y=y, sr=sr, n_mfcc=20, hop_length=HOP * 2).mean(axis=1)[1:]  # without overall level


def similar(a: Path, b: Path) -> float:
    """0..1: how alike two recordings sound (cosine of their mean MFCCs, the overall level left out)."""
    x, y = timbre(a), timbre(b)
    return round(float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-12) + 1) / 2, 3)


def measure(path: Path, loop: bool) -> dict:
    y, sr = _load(path)
    loud = loudness_db(y, sr, loop)
    gain = float(np.clip(10 ** ((TARGET["bed" if loop else "shot"] - loud) / 20), GAIN_MIN, GAIN_MAX))
    out = {"loudness": loud, "gain": round(gain, 3)}
    if not loop:
        out["hit"] = hit_seconds(y, sr)
    out["character"] = character(y, sr, loop)
    return out


def main() -> None:
    import json
    cat = json.loads((LIB / "catalog.json").read_text(encoding="utf-8"))["sounds"]
    ids = sys.argv[1:] or list(cat)
    bad = [i for i in ids if i not in cat]
    if bad:
        sys.exit(f"Not in the catalog: {', '.join(bad)}")
    print(f"{'sound':16}{'kind':6}{'secs':>7}{'loud dB':>9}{'gain':>7}{'hit s':>7}  {'character':26}made")
    for sid in ids:
        e = cat[sid]
        m = measure(LIB / f"{sid}.wav", e["loop"])
        print(f"{sid:16}{'bed' if e['loop'] else 'shot':6}{e['seconds']:7.2f}{m['loudness']:9.1f}{m['gain']:7.2f}"
              f"{m.get('hit', 0):7.3f}  {', '.join(m['character']['words']):26}{'recorded' if e.get('recorded') else 'code'}")


if __name__ == "__main__":
    main()
