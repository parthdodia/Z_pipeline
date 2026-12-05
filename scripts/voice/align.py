"""Word timings for captions.

The script is the source of truth for WHAT was said. Whisper (or an estimate) only
supplies WHEN. Where Whisper heard something different from the script, we keep the
script's word, borrow the timing, and flag it for review.
"""
from __future__ import annotations

import difflib
import re
from dataclasses import dataclass

import numpy as np

_KEEP = re.compile(r"[^\w'%$&+\-.]", re.UNICODE)


@dataclass
class Word:
    text: str           # what the caption shows
    norm: str           # lowercase, punctuation stripped, for matching
    pause_after: bool   # sentence/clause punctuation follows this word
    start: float | None = None
    end: float | None = None


MINOR = "(minor) "


# "'s" here is "is"/"has"/"us", not a possessive: keep it, so a dropped word is still caught.
_CONTRACTIONS = frozenset(
    "it's he's she's that's there's here's what's who's where's how's when's why's let's".split()
)


def normalize(token: str) -> str:
    t = token.lower().replace("’", "'")
    core = re.sub(r"\W+$", "", t)
    if core not in _CONTRACTIONS:
        t = re.sub(r"'s?(?=\W*$)", "", t)  # possessives: Zeus's, Zeus' and Zeus match
    return re.sub(r"[^\w%$&+]", "", t, flags=re.UNICODE)


# Pairs that look alike but mean the opposite: never "minor".
_OPPOSITES = {frozenset(p) for p in [
    ("never", "ever"), ("not", "no"), ("not", "now"), ("no", "now"), ("nor", "or"), ("neither", "either"),
    ("none", "one"), ("nothing", "something"), ("nobody", "somebody"), ("nowhere", "somewhere"),
    ("cannot", "can"), ("always", "away"), ("all", "fall"),
]}
_NEG_PREFIXES = ("un", "in", "im", "il", "ir", "dis", "non", "mis")


def _flips_meaning(a: str, b: str) -> bool:
    """can/can't, could/couldn't, able/unable, never/ever ... (normalised, so "can't" is "cant")."""
    if frozenset((a, b)) in _OPPOSITES:
        return True
    short, long_ = sorted((a, b), key=len)
    if long_ in (short + "nt", short + "not") or (short.endswith("n") and long_ == short + "t"):
        # could/couldnt, was/wasnt, can/cannot, can/cant
        return True
    if long_.endswith("nt") and long_[:-2] in (short, short + "o", short + "n"):  # will/wont, do/dont
        return True
    return any(long_ == p + short for p in _NEG_PREFIXES)  # able/unable, like/dislike


def _close(said: "Word", got: str) -> bool:
    """A small difference that is almost always Whisper mishearing (price/prize, opened/open).
    Never for a capitalised script word (names and sentence starts stay real checks), and never
    for a pair that flips the meaning (never/ever, can/can't)."""
    if not said.text[:1].islower() or not got:
        return False
    a, b = said.norm, got
    if a == b or _flips_meaning(a, b):
        return False
    if len(a) >= 3 and len(b) >= 3 and (a.startswith(b) or b.startswith(a)) and abs(len(a) - len(b)) <= 2:
        return True
    # one or two letters changed in a word of the same length: price/prize, boon/moon
    return len(a) == len(b) and difflib.SequenceMatcher(None, a, b).ratio() >= 0.75


# Numbers: the voice reads "3" as "three" and "7th" as "seventh", and Whisper writes either form. The same number
# in digits and in words is not a difference to review (owner, 2026-11-30: those notes hid the real ones).
_ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
         "seventeen eighteen nineteen").split()
_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
_ORD = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth",
        "twelve": "twelfth"}


def _num_words(n: int) -> str:
    """0-9999 as words run together, without "and": 21 -> twentyone, 105 -> onehundredfive."""
    if n < 20:
        return _ONES[n]
    if n < 100:
        return _TENS[n // 10] + ("" if n % 10 == 0 else _ONES[n % 10])
    if n < 1000:
        return _ONES[n // 100] + "hundred" + ("" if n % 100 == 0 else _num_words(n % 100))
    return _num_words(n // 1000) + "thousand" + ("" if n % 1000 == 0 else _num_words(n % 1000))


def _ordinal(words: str) -> str:
    for w, o in _ORD.items():
        if words.endswith(w):
            return words[: -len(w)] + o
    return words[:-1] + "ieth" if words.endswith("y") else words + "th"


def _spoken(norm: str) -> str:
    """A normalised token as it is spoken: digits and ordinals (7th) become words; anything else stays."""
    if re.fullmatch(r"\d{1,4}", norm):
        return _num_words(int(norm))
    m = re.fullmatch(r"(\d{1,4})(st|nd|rd|th)", norm)
    return _ordinal(_num_words(int(m.group(1)))) if m else norm


def _same_number(said: list[str], heard: list[str]) -> bool:
    """True when the only difference is a number written in digits on one side and in words on the other
    ("3"/"three", "7th"/"seventh", "twenty-one"/"21")."""
    if not any(re.search(r"\d", t) for t in said + heard):
        return False
    a = "".join(_spoken(t) for t in said).replace("and", "")
    b = "".join(_spoken(t) for t in heard).replace("and", "")
    return a == b


def script_words(narration: str) -> list[Word]:
    words = []
    for raw in narration.split():
        display = _KEEP.sub("", raw).strip(".-")  # drop trailing periods/dashes, keep 3.5 / co-op / 20%
        norm = normalize(raw)
        if not norm:
            continue
        words.append(Word(text=display or raw, norm=norm, pause_after=bool(re.search(r"[,.;:!?]$", raw))))
    return words


def speech_bounds(samples: np.ndarray, sr: int, threshold_db: float = -40.0) -> tuple[float, float]:
    """First and last moment the clip is louder than threshold_db relative to its peak."""
    hop = max(1, int(sr * 0.01))
    if len(samples) < hop:
        return 0.0, len(samples) / sr
    frames = samples[: len(samples) // hop * hop].reshape(-1, hop)
    rms = np.sqrt(np.mean(frames.astype(np.float64) ** 2, axis=1)) + 1e-12
    db = 20 * np.log10(rms / rms.max())
    loud = np.flatnonzero(db > threshold_db)
    if loud.size == 0:
        return 0.0, len(samples) / sr
    return loud[0] * hop / sr, (loud[-1] + 1) * hop / sr


def _weight(w: Word) -> float:
    return len(w.norm) + 1.5 + (3.0 if w.pause_after else 0.0)


def _spread(words: list[Word], start: float, end: float) -> None:
    """Give words times across [start, end] in proportion to their length."""
    if not words:
        return
    end = max(end, start + 0.05 * len(words))
    weights = [_weight(w) for w in words]
    total = sum(weights)
    t = start
    for w, wt in zip(words, weights):
        span = (end - start) * wt / total
        w.start = t
        # pause weight is silence after the word, so the word itself ends earlier
        w.end = t + span * ((len(w.norm) + 1.5) / wt)
        t += span


def estimate(words: list[Word], speech_start: float, speech_end: float) -> list[str]:
    _spread(words, speech_start, speech_end)
    return []


def reconcile(
    words: list[Word],
    heard: list[tuple[str, float, float]],
    speech_start: float,
    speech_end: float,
    trusted: frozenset[str] = frozenset(),
) -> list[str]:
    """Copy Whisper's timings onto the script's words. Returns review notes.

    `trusted` holds normalised words spoken with an approved respelling: Whisper is expected
    to hear them differently, so they are timed but not flagged."""
    notes: list[str] = []
    s_norm = [w.norm for w in words]
    h_norm = [normalize(h[0]) for h in heard]
    sm = difflib.SequenceMatcher(None, s_norm, h_norm, autojunk=False)

    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                words[i1 + k].start, words[i1 + k].end = heard[j1 + k][1], heard[j1 + k][2]
        elif op == "replace":
            said = " ".join(w.text for w in words[i1:i2])
            got = " ".join(h[0].strip() for h in heard[j1:j2])
            if _same_number([w.norm for w in words[i1:i2]], h_norm[j1:j2]):
                pass  # the same number in digits and in words: timed, not a note
            elif not all(w.norm in trusted for w in words[i1:i2]):
                minor = i2 - i1 == j2 - j1 and all(_close(words[i1 + k], h_norm[j1 + k]) for k in range(i2 - i1))
                notes.append(f'{MINOR if minor else ""}script "{said}" but heard "{got}"')
            _spread(words[i1:i2], heard[j1][1], heard[j2 - 1][2])
        elif op == "delete":
            if not all(w.norm in trusted for w in words[i1:i2]):
                notes.append(f'not heard: "{" ".join(w.text for w in words[i1:i2])}"')
        elif op == "insert":
            if i1 > 0 and words[i1 - 1].norm in trusted:
                continue  # a respelled word heard as several pieces
            if i1 < len(words) and words[i1].norm in trusted:
                continue
            notes.append(f'extra sound heard: "{" ".join(h[0].strip() for h in heard[j1:j2])}"')

    # Fill words Whisper never heard, between their neighbours.
    i = 0
    while i < len(words):
        if words[i].start is not None:
            i += 1
            continue
        j = i
        while j < len(words) and words[j].start is None:
            j += 1
        left = words[i - 1].end if i > 0 else speech_start
        right = words[j].start if j < len(words) else speech_end
        _spread(words[i:j], left, max(right, left + 0.05))
        i = j

    # Keep timings ordered and non-overlapping.
    prev_end = 0.0
    for w in words:
        w.start = max(w.start, prev_end)
        w.end = max(w.end, w.start + 0.05)
        prev_end = w.end
    return notes


def whisper_heard(model, wav_path: str, lang: str) -> list[tuple[str, float, float]]:
    segments, _ = model.transcribe(
        wav_path,
        language=lang.split("-")[0],
        word_timestamps=True,
        vad_filter=False,
        condition_on_previous_text=False,
    )
    heard = []
    for seg in segments:
        for w in seg.words or []:
            if normalize(w.word):
                heard.append((w.word, float(w.start), float(w.end)))
    return heard
