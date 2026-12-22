"""Pronunciation dictionary for one niche: niches/<niche>/pronunciations.json

    {
      "words": {
        "Ravana": { "say": "Raa-one-naa", "status": "approved" },
        "Indrasana": { "say": "In-dra-sun", "status": "testing" }
      }
    }

The script and captions keep the real spelling. Only the text sent to the voice is changed,
and only for entries marked "approved". Manage entries with pronounce.py.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STATUSES = ("testing", "approved", "as-written")
CHECKED = ("approved", "as-written")   # the owner has listened and decided


def path_for(niche: str) -> Path:
    return ROOT / "niches" / niche / "pronunciations.json"


def load(niche: str | None) -> dict[str, dict]:
    """All entries for the niche ({} if there is no file)."""
    if not niche:
        return {}
    p = path_for(niche)
    if not p.exists():
        return {}
    data = json.loads(p.read_text(encoding="utf-8"))
    words = data.get("words", {})
    for word, e in words.items():
        ok = isinstance(e, dict) and e.get("status") in STATUSES and (e.get("say") or e.get("status") == "as-written")
        if not ok:
            raise SystemExit(f'{p}: entry "{word}" needs a "status" of {", ".join(STATUSES)} and a "say" (unless as-written)')
    return words


def niches() -> list[str]:
    """Every niche folder (not _template)."""
    return sorted(d.name for d in (ROOT / "niches").iterdir() if d.is_dir() and not d.name.startswith("_"))


def load_shared(niche: str | None) -> dict[str, dict]:
    """The niche's own entries plus every other niche's checked ones (owner, 2026-12-19: pronunciations are shared by
    all niches, so a name checked anywhere is never checked again). The niche's own entry always wins. Among other
    niches an approved respelling beats "as written", then the first niche in alphabetical order. A borrowed entry
    carries "from": <niche>. Only reading: save() writes the niche's own file, never the borrowed entries."""
    own = load(niche)
    out = dict(own)
    have = {k.lower() for k in own}
    picked: dict[str, tuple[str, str, dict]] = {}
    for other in niches():
        if other == niche:
            continue
        try:
            words = load(other)
        except SystemExit:
            continue
        for k, e in words.items():
            if e.get("status") not in CHECKED or k.lower() in have:
                continue
            cur = picked.get(k.lower())
            if cur is None or (cur[2]["status"] != "approved" and e["status"] == "approved"):
                picked[k.lower()] = (k, other, e)
    for k, other, e in picked.values():
        out[k] = {**e, "from": other}
    return out


def names_in(text: str) -> list[str]:
    """Proper names in narration: capitalised words inside a sentence, plus any word that is
    capitalised everywhere it appears (catches names that open sentences). Possessives dropped."""
    found: list[str] = []
    mid: set[str] = set()
    starts: list[str] = []
    lower_seen = {m.group(0).lower() for m in re.finditer(r"\b[a-z][\w'-]*", text)}
    for sent in re.split(r"(?<=[.!?])\s+", text):
        toks = [re.sub(r"['’]s$", "", t) for t in re.findall(r"[A-Za-z][\w'’-]*", sent)]
        for i, t in enumerate(toks):
            if not t[0].isupper() or t == "I":
                continue
            (mid.add(t) if i > 0 else starts.append(t))
            if i > 0 and t not in found:
                found.append(t)
    for t in starts:   # sentence-opening words count only if they are names elsewhere too
        if t in mid and t not in found:
            found.append(t)
    return [n for n in found if n.lower() not in lower_seen or n in mid]


def unchecked(text: str, words: dict[str, dict]) -> list[str]:
    """Names in the text the owner has not yet checked (no approved or as-written entry)."""
    done = {k.lower() for k, e in words.items() if e["status"] in CHECKED}
    return [n for n in names_in(text) if n.lower() not in done]


def save(niche: str, words: dict[str, dict]) -> Path:
    p = path_for(niche)
    if not p.parent.exists():
        raise SystemExit(f"niches/{niche}/ does not exist")
    ordered = {k: words[k] for k in sorted(words, key=str.lower)}
    p.write_text(json.dumps({"words": ordered}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return p


def _pattern(word: str) -> re.Pattern:
    # Whole word, any case. A possessive ('s) stays attached: Kumbhakarna's -> <say>'s
    return re.compile(rf"(?<![\w-]){re.escape(word)}(?![\w-])", re.IGNORECASE)


def find(text: str, words: dict[str, dict]) -> list[str]:
    """Dictionary words that appear in text."""
    return [w for w in words if _pattern(w).search(text)]


VOWELS = set("aeiouyɑɐɒæəɘɚɛɜɝɞɪɨʊʉʌɔøœɤɯᵻ")
_DROP = set("ˈˌ .,;:!?'\"")


def respell_phonemes(say: str, phonemize) -> str:
    """Turn a respelling into ONE word's phonemes with ONE stress.

    "Raa-vuh-naa"   syllables split by hyphens or spaces; the first is stressed
    "raa-VUH-naa"   a CAPITALISED syllable (2+ letters) carries the stress instead
    "/ɹˈɑːvənə/"    exact phonemes, used as given
    Without this, each hyphen piece is read as its own stressed word (RAA. WUN. NAA)."""
    s = say.strip()
    if len(s) > 2 and s.startswith("/") and s.endswith("/"):
        return s[1:-1].strip()
    pieces = [p for p in re.split(r"[-\s]+", s) if p]
    stressed = next((i for i, p in enumerate(pieces) if len(p) > 1 and p.isupper()), 0)
    out = []
    for i, p in enumerate(pieces):
        ph = "".join(ch for ch in phonemize(p.lower()) if ch not in _DROP)
        if i == stressed:
            k = next((j for j, ch in enumerate(ph) if ch in VOWELS), 0)
            ph = ph[:k] + "ˈ" + ph[k:]
        out.append(ph)
    return "".join(out)


def apply_phonemes(text: str, words: dict[str, dict], phonemize, statuses: tuple[str, ...] = ("approved",)) -> tuple[str | None, list[str]]:
    """Phonemes for the whole line with each dictionary word replaced by its respelling's
    phonemes. Returns (None, []) when no dictionary word is in the line, so ordinary lines
    still go to the voice as plain text."""
    hits: list[tuple[int, int, str]] = []
    for word in sorted(words, key=len, reverse=True):
        if words[word]["status"] not in statuses:
            continue
        for m in _pattern(word).finditer(text):
            if not any(m.start() < e and s < m.end() for s, e, _ in hits):
                hits.append((m.start(), m.end(), word))
    if not hits:
        return None, []
    hits.sort()
    parts: list[str] = []
    used: list[str] = []
    pos = 0

    def add(chunk_ph: str) -> None:
        chunk_ph = chunk_ph.strip()
        if not chunk_ph:
            return
        if parts and chunk_ph[0] in ",.;:!?":
            parts[-1] += chunk_ph       # keep punctuation on the word before it
        else:
            parts.append(chunk_ph)

    for start, end, word in hits:
        if text[pos:start].strip():
            add(phonemize(text[pos:start]))
        ph = respell_phonemes(words[word]["say"], phonemize)
        pos = end
        poss = re.match(r"['’]s(?![\w])", text[pos:])
        if poss:                         # possessive: Ravana's -> ...z
            ph += "z"
            pos += poss.end()
        add(ph)
        if word not in used:
            used.append(word)
    if text[pos:].strip():
        add(phonemize(text[pos:]))
    return " ".join(parts), used


def apply(text: str, words: dict[str, dict], statuses: tuple[str, ...] = ("approved",)) -> tuple[str, list[str]]:
    """Return (text for the voice, dictionary words used). Longest words first, so
    "Indrasana" is replaced before "Indra"."""
    used = []
    for word in sorted(words, key=len, reverse=True):
        e = words[word]
        if e["status"] not in statuses:
            continue
        new, n = _pattern(word).subn(e["say"], text)
        if n:
            text, used = new, used + [word]
    return text, used


# ---------- years (owner, 2026-12-11) ----------
# A year is read the way people say it, not as a count: 1538 -> "fifteen thirty-eight", the 1160s -> "the eleven
# sixties", 1500 -> "fifteen hundred", 1905 -> "nineteen oh five", 1164-1168 -> "eleven sixty-four to eleven
# sixty-eight". Only the text sent to the voice changes; the script and captions keep the digits.
# A four-digit number from 1000 to 2099 counts as a year unless a count word follows it ("1500 years",
# "1200 men") or it has a comma or decimal point ("1,500"); other numbers are left to the voice.
_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
_COUNT_WORDS = ("years", "year", "people", "men", "women", "warriors", "soldiers", "ships", "miles", "kilometres", "kilometers",
                "km", "times", "days", "nights", "verses", "lines", "words", "pages", "steps", "feet", "metres", "meters",
                "horses", "cows", "cattle", "sons", "daughters", "wives", "gods", "heads", "arms", "eyes", "of")


def _two(n: int) -> str:
    if n < 20:
        return _ONES[n]
    t, o = divmod(n, 10)
    return _TENS[t] + (f"-{_ONES[o]}" if o else "")


def _plural(word: str) -> str:
    """sixty -> sixties, hundred -> hundreds, ten -> tens, sixty-five -> sixty-fives."""
    return word[:-1] + "ies" if word.endswith("y") else word + "s"


def say_year(y: int, decade: bool = False) -> str:
    hi, lo = divmod(y, 100)
    if 2000 <= y <= 2009:
        words = "two thousand" + (f" {_ONES[lo]}" if lo else "")
        return _plural(words) if decade else words
    if lo == 0:
        words = "one thousand" if y == 1000 else f"{_two(hi)} hundred"
    elif lo < 10:
        words = f"{_two(hi)} oh {_ONES[lo]}"
    else:
        words = f"{_two(hi)} {_two(lo)}"
    return _plural(words) if decade else words


_YEAR = re.compile(r"(?<![\d,.$£€#])(1\d{3}|20\d{2})(?:\s*[-–]\s*(1\d{3}|20\d{2}|\d{2}))?(s?)(?![\w%]|[,.]\d)(?:(?=\s+(\w+))|)")


def say_years(text: str) -> tuple[str, list[str]]:
    """Return (text for the voice, the years written in it)."""
    found: list[str] = []

    def rep(m: re.Match) -> str:
        a, b, s, nxt = m.group(1), m.group(2), m.group(3), m.group(4)
        if not s and not b and nxt and nxt.lower() in _COUNT_WORDS:
            return m.group(0)
        found.append(m.group(0))
        first = say_year(int(a), decade=bool(s) and not b)
        if not b:
            return first
        end = int(b) if len(b) == 4 else int(a[:2] + b)
        return f"{first} to {say_year(end, decade=bool(s))}"

    return _YEAR.sub(rep, text), found
