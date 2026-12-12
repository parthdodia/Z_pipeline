<!-- Pre-v3.0 version of this skill, kept for videos made before 2026-12-08 (owner, 2026-12-08: v3.0 is for
new videos only; old videos keep the rules they were made under). This is SKILL.md exactly as it was before the
v3.0 revamp (git HEAD 585bd26). Use it only for a video whose script has hook options (## Hooks) or, before it
has a script, whose ideas/<niche>/<slug>.sources.md is the long lore dossier (not a 1-page fact sheet). Do not
change it. Where its config fields are named (maxHookWords, hookStartsWith, endingShapes, maxEndingWords,
names.autoApprove), they are still in the niche config for these videos. Where it points to
niches/<niche>/niche.md or script-guide.md, read niches/<niche>/legacy-v2/ instead when that folder exists (lore,
ramayan); the slavic niche has no pre-v3.0 copy (its files were never in git), so use its current files. -->
<!-- 2026-12-12 (owner): lore and ramayan now follow the slavic story format (lore without intro/outro; ramayan keeps its outro in bookends). For an old video of those niches, the config's old values are in format.legacy (style, minSec, maxSec, wordsMin, wordsMax) and lore's old intro/outro in legacyBookends: read them wherever this file says format or bookends. The scripts apply them themselves (scripts/lib.mjs legacyView). -->


---
name: pronounce
description: Check and fix how the voice says names. Tests respellings, plays a numbered comparison to the owner, and saves the owner's pick so every later voice run uses it. Use when the owner runs /pronounce, asks to fix, change or test how a word is pronounced, and ALWAYS before a voice step when a script has Hindu or Sanskrit (or any other non-English) names that are not checked yet.
argument-hint: '[niche] [<Word> ["respelling" ...]]   no word = check every name in the current script'
allowed-tools: Read Bash(.venv/Scripts/python.exe scripts/voice/pronounce.py *) Bash(.venv/Scripts/python.exe scripts/voice/make_voice.py *)
---

Arguments: $ARGUMENTS

The script and captions always keep the real spelling. Only the voice hears the respelling,
and only after the owner picks it. Dictionary: `niches/<niche>/pronunciations.json`.
Every name ends up either `approved` (a respelling) or `as-written` (checked, fine unchanged).
`check-script`, `validate-storyboard` and the voice report warn about names that are neither.

Run commands as `.venv/Scripts/python.exe scripts/voice/pronounce.py <niche> ...`.

1. **Niche and names.** If the first argument is a folder in `niches/`, use it; otherwise the
   niche of the script we are working on (ask if unclear).
   - A word was given: work on that word.
   - No word: run `scan <script>` and work on every name it lists as NOT CHECKED.
2. **Versions.** Use the owner's respellings exactly as typed. Otherwise suggest 1-3 per name
   from how the name is said in its own language. For Hindu and Sanskrit names, base them on
   the usual Hindi or Sanskrit pronunciation (for example a final short "a" is usually silent
   in Hindi: Ravana -> "RAA-vun"), and say they are suggestions. Version 0 is always the
   word as written. Respelling rules (tell the owner if theirs breaks one):
   - Hyphens split syllables; the whole thing is spoken as ONE word: `Raa-vuh-naa`.
   - CAPITALS mark the stressed syllable: `raa-VUH-naa`. No capitals = first syllable stressed.
   - Pieces are read as English words, so `one` sounds like "wun".
   - Exact phonemes between slashes: `/ɹˈɑːvənə/` (advanced).
3. **Test and play.**
   - One name: `test <Word> "<v1>" "<v2>" --play`.
   - Several: `test` each (without --play), then `review <Word1> <Word2> ... --play`, which
     joins them into `out/pronunciation/<niche>/review.wav`, each announced by name.
   Clips are the word only (the owner's standing preference: faster to review). Add
   `--sentence` only when the owner asks to hear a name in context.
   Show the owner a table: name | Version 0 (as written) | Version 1 | Version 2 ..., and the
   file path. Mention names whose Version 0 is already good, so the owner can say "keep".
4. **Ask** which version is right for each name. **Stop and wait.**
5. **Save only the owner's picks.** Never pick on your own judgement.
   - A respelling: `approve <Word> "<picked respelling>"`
   - Version 0 / "fine as it is": `keep <Word> [<Word> ...]`
   - "None of them": test new versions (step 3).
6. **Use it.** The next voice run uses the picks. If a storyboard or voice test for the current
   script exists, offer to rerun `make_voice.py` on it (and a preview render). The voice report
   lists the respellings used and any names still unchecked.
