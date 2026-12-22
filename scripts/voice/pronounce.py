"""Test and approve how the voice says names. Approved respellings are used by make_voice.py;
the script and captions keep the real spelling. Easiest from Claude Code: /pronounce

    python scripts/voice/pronounce.py <niche> test <Word> "<say>" ["<say>" ...] [--play] [--sentence]
        Compare: the word as written (version 0) and each respelling (1, 2, ...), word only.
        Writes one compare.wav (all versions in order) plus one file per version. Saves nothing
        to the dictionary. --play opens compare.wav. --sentence (or --line "...") also speaks
        each version in a sentence from the scripts.
    python scripts/voice/pronounce.py <niche> approve <Word> "<say>"
        Save it as approved. make_voice.py uses it from the next voice run.
    python scripts/voice/pronounce.py <niche> review <Word> [<Word> ...] [--play]
        Join the tests of several names into one review.wav, each announced by name.
    python scripts/voice/pronounce.py <niche> keep <Word> [<Word> ...]
        Mark names the owner checked and found fine as written (Version 0 picked).
    python scripts/voice/pronounce.py <niche> add <Word> "<say>"     save as testing (not used yet)
    python scripts/voice/pronounce.py <niche> remove <Word>
    python scripts/voice/pronounce.py <niche> list
    python scripts/voice/pronounce.py <niche> scan <script.md | storyboard.json>
        List the names in a script and whether each has a pronunciation yet.

How to write a respelling:
    Raa-vuh-naa     syllables split by hyphens; spoken as ONE word, stress on the first syllable
    raa-VUH-naa     CAPITALS mark the stressed syllable
    /ɹˈɑːvənə/      exact phonemes between slashes (advanced)
Test clips go to out/pronunciation/<niche>/<word>/. The sentence is --line, else the first
sentence in ideas/<niche>/*.script.md that uses the word. Voice and speed come from the niche.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lexicon  # noqa: E402

ROOT = lexicon.ROOT
GAP = 0.6       # between the word alone and the sentence
BETWEEN = 0.9   # between versions in compare.wav


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "x"


def niche_tts(niche: str) -> dict:
    p = ROOT / "niches" / niche / "config.json"
    if not p.exists():
        raise SystemExit(f"niches/{niche}/config.json not found")
    return {"voice": "af_heart", "speed": 1.0, "lang": "en-us", "engine": "kokoro", **json.loads(p.read_text(encoding="utf-8"))["tts"]}


def narration_of(path: Path) -> str:
    text = path.read_text(encoding="utf-8")
    if path.suffix == ".json":
        return " ".join(s.get("narration", "") for s in json.loads(text)["scenes"])
    m = re.search(r"^##\s+Narration\s*$(.*?)(?=^##\s|\Z)", text, re.M | re.S | re.I)
    return re.sub(r"\s+", " ", m.group(1)).strip() if m else ""


def sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]


def find_line(niche: str, word: str) -> str:
    pat = re.compile(rf"(?<![\w-]){re.escape(word)}(?![\w-])", re.I)
    # Most recently edited script first: that is usually the one being worked on.
    for f in sorted((ROOT / "ideas" / niche).glob("*.script.md"), key=lambda p: p.stat().st_mtime, reverse=True):
        for s in sentences(narration_of(f)):
            if pat.search(s):
                return s
    return f"This is the story of {word}."


def make_clips(niche: str, word: str, says: list[str], line: str | None, play: bool, sentence: bool = False) -> Path:
    """Word only by default (owner's preference: faster to review); sentence=True adds context."""
    from tts import get_engine

    cfg = niche_tts(niche)
    if cfg["engine"] != "kokoro":
        # a recorded take (elevenlabs-take) cannot say new words: test respellings with Kokoro instead
        print(f'Note: {niche} narrates with "{cfg["engine"]}"; testing with Kokoro (the respelling, not the final voice).')
        cfg = {**cfg, "engine": "kokoro", "voice": "bm_lewis" if cfg.get("lang", "").startswith("en-gb") else "af_heart",
               "speed": 1.0, "lang": cfg.get("lang") if cfg.get("lang") in ("en-gb", "en-us") else "en-us"}
    engine = get_engine(cfg["engine"])
    ph = lambda t: engine.phonemize(t, cfg["lang"])  # noqa: E731

    def speak(text_or_ph: str, is_ph: bool) -> tuple[np.ndarray, int]:
        return engine.synthesize(text_or_ph, cfg["voice"], cfg["speed"], cfg["lang"], phonemes=is_ph)

    others = {k: v for k, v in lexicon.load_shared(niche).items() if k.lower() != word.lower()}
    line = (line or find_line(niche, word)) if (sentence or line) else None
    out = ROOT / "out" / "pronunciation" / niche / slug(word)
    out.mkdir(parents=True, exist_ok=True)

    print(f'Voice {cfg["voice"]} @ {cfg["speed"]}x. ' + (f'Sentence: "{line}"' if line else "Word only.") + "\n")
    compare: list[np.ndarray] = []
    sr = 24000
    for i, say in enumerate([None, *says]):
        entries = {**others, word: {"say": say, "status": "approved"}} if say else others
        # announce the version number in the same voice
        num, sr = speak(f"Version {i}.", False)
        if say:
            alone_ph = lexicon.respell_phonemes(say, ph)
            alone, _ = speak(alone_ph, True)
        else:
            alone_ph = ph(word).strip()
            alone, _ = speak(word, False)
        z = lambda s: np.zeros(int(s * sr), np.float32)  # noqa: E731
        clip = alone
        if line:
            line_ph, _ = lexicon.apply_phonemes(line, entries, ph)
            sent, _ = speak(line_ph, True) if line_ph else speak(line, False)
            clip = np.concatenate([alone, z(GAP), sent])
        name = f"{i}-{'as-written' if say is None else slug(say)}.wav"
        sf.write(out / name, clip, sr)
        compare += [num, z(0.35), clip, z(BETWEEN)]
        label = "as written" if say is None else f'"{say}"'
        print(f"  Version {i}: {label:22s} {alone_ph}")
    cmp_path = out / "compare.wav"
    sf.write(cmp_path, np.concatenate(compare), sr)
    print(f"\nListen: {cmp_path.relative_to(ROOT)}  (each version: its number, then the word" + (", then the sentence)" if line else ")"))
    if play and os.name == "nt":
        os.startfile(cmp_path)  # opens in the default audio player
    return cmp_path


def describe(e: dict) -> str:
    if e["status"] == "as-written":
        return "fine as written (checked)"
    return f'"{e["say"]}" ({e["status"]})'


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("niche")
    ap.add_argument("action", choices=["test", "review", "add", "approve", "keep", "remove", "list", "scan"])
    ap.add_argument("rest", nargs="*")
    ap.add_argument("--line", help="sentence to test the word in")
    ap.add_argument("--play", action="store_true", help="open compare.wav after a test")
    ap.add_argument("--sentence", action="store_true", help="also speak each version in a sentence")
    a = ap.parse_args()
    entries = lexicon.load(a.niche)
    key = next((k for k in entries if a.rest and k.lower() == a.rest[0].lower()), a.rest[0] if a.rest else None)

    if a.action == "test":
        if len(a.rest) < 2:
            ap.error('test needs a word and at least one respelling: test Ravana "RAA-vuh-naa"')
        make_clips(a.niche, key, a.rest[1:], a.line, a.play, a.sentence)

    elif a.action == "add":
        if len(a.rest) != 2:
            ap.error('add needs a word and one respelling: add Ravana "RAA-vuh-naa"')
        entries[key] = {"say": a.rest[1], "status": "testing"}
        p = lexicon.save(a.niche, entries)
        print(f'Saved {key} -> "{a.rest[1]}" as testing in {p.relative_to(ROOT)} (not used until approved)')

    elif a.action == "approve":
        if not a.rest or (key not in entries and len(a.rest) < 2):
            ap.error('approve needs a word and its respelling: approve Ravana "RAA-vuh-naa"')
        say = a.rest[1] if len(a.rest) > 1 else entries[key]["say"]
        entries[key] = {"say": say, "status": "approved"}
        p = lexicon.save(a.niche, entries)
        print(f'Approved {key} -> "{say}" in {p.relative_to(ROOT)}. The next voice run uses it.')

    elif a.action == "review":
        # One file for several names: each announced in a second voice, then its compare.wav.
        if not a.rest:
            ap.error("review needs the words whose tests to join: review Kumbhakarna Brahma")
        from tts import get_engine

        engine = get_engine("kokoro")
        parts, sr = [], 24000
        for w in a.rest:
            cmp = ROOT / "out" / "pronunciation" / a.niche / slug(w) / "compare.wav"
            if not cmp.exists():
                raise SystemExit(f"No test for {w} yet; run: test {w} \"<respelling>\"")
            title, sr = engine.synthesize(f"{w}.", "af_heart", 1.0, "en-us")
            clip, _ = sf.read(cmp, dtype="float32")
            parts += [title, np.zeros(int(0.6 * sr), np.float32), clip, np.zeros(int(1.5 * sr), np.float32)]
        out = ROOT / "out" / "pronunciation" / a.niche / "review.wav"
        sf.write(out, np.concatenate(parts), sr)
        print(f"Listen: {out.relative_to(ROOT)} ({len(a.rest)} names, {sum(map(len, parts)) / sr:.0f}s)")
        if a.play and os.name == "nt":
            os.startfile(out)

    elif a.action == "keep":
        if not a.rest:
            ap.error("keep needs a word: keep Brahma")
        for w in a.rest:
            k = next((x for x in entries if x.lower() == w.lower()), w)
            entries[k] = {"status": "as-written"}
            print(f"Checked: {k} is fine as written (the voice says it unchanged)")
        lexicon.save(a.niche, entries)

    elif a.action == "remove":
        if key not in entries:
            raise SystemExit(f"{key} is not in the dictionary")
        del entries[key]
        lexicon.save(a.niche, entries)
        print(f"Removed {key}")

    elif a.action == "list":
        if not entries:
            print(f"No pronunciations for {a.niche} yet.")
        for k, e in sorted(entries.items(), key=lambda kv: kv[0].lower()):
            print(f"  {k:18s} {describe(e)}")

    elif a.action == "scan":
        if not a.rest:
            ap.error("scan needs a script or storyboard path")
        text = narration_of(Path(a.rest[0]).resolve())
        names = lexicon.names_in(text)
        shared = lexicon.load_shared(a.niche)   # every niche's checked names count (owner, 2026-12-19)
        for n in names:
            e = next((v for k, v in shared.items() if k.lower() == n.lower()), None)
            where = f" (from {e['from']})" if e and e.get("from") else ""
            print(f"  {n:18s} {describe(e) + where if e else 'NOT CHECKED'}")
        todo = lexicon.unchecked(text, shared)
        print(f"\n{len(names) - len(todo)} of {len(names)} names checked." + (f" To check: {', '.join(todo)}" if todo else ""))


if __name__ == "__main__":
    main()
