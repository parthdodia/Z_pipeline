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
