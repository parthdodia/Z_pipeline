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
name: draft
description: Write three hooks and a script for one video from a niche brief and an idea.
argument-hint: <niche> <idea-file or "idea in quotes">
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/check-script.mjs *) Bash(node scripts/check-niche.mjs *)
---

Niche: `$0`. Idea: everything after the niche name in: $ARGUMENTS

1. Run `node scripts/check-niche.mjs $0`. Stop if it fails.
2. Read `niches/$0/niche.md`, `niches/$0/style-sheet.md` and `niches/$0/config.json`, and
   `niches/$0/script-guide.md` when the niche has one: follow its beats, word budget and checklist
   (e.g. the ramayan series ends on one of three ending options, with the fixed tag added by the voice step).
   If the idea is a file path, read it. Otherwise save it as `ideas/$0/<slug>.md`
   (topic, who it's for, the one point to remember). Pick a short lowercase-hyphen slug.
3. **Facts.** When the video has a lore dossier (`ideas/$0/<slug>.sources.md`, written by
   `/research`), it must be **approved** first (Status `approved`); if it isn't, stop and say so.
   Then write **only from the dossier**: every factual line comes from its story, its
   believed-vs-sources pairs or its characters, and you do **no new research**. If the script needs
   a fact the dossier doesn't have, stop and say `/research` should add it. List each claim under
   Sources as `- <claim> — [S#] <work, book.lines>` with the dossier's source ids (the links live in
   the dossier).
   Without a dossier (videos made before dossiers): every number, quote or factual claim must come
   from a source you opened in this session or that I gave you, listed as
   `- <claim> — <publisher>, <title>, <URL>`. Never invent figures, studies, quotes or links. If you
   can't verify a claim, cut it or ask me.
4. **Hooks.** Write 3 hooks in different styles, each within `maxHookWords`, following the
   style sheet's hook rules. When the niche config sets `format.hookStartsWith` (ramayan: "Why",
   the series is "Ramayan: The Why"; owner, 2026-11-30), every hook is one compelling question that
   starts with that word and ends with "?": a paradox, high stakes or a gap nobody asks about, that
   only this video answers (script-guide beat 1). Choose the strongest and say why in one line.
   The owner has the final say on the opening (owner, 2026-12-01): your choice is a recommendation they
   can switch on the Script card.
4b. **Endings** (niches whose config lists `format.endingShapes`: ramayan and lore; owner 2026-12-01). Write
   **one ending in each shape** of that list, in its order (seven for ramayan and lore; owner
   2026-12-01: all the shapes to choose from) (the menu with how each works is in the
   niche's script-guide, beat 7), each one or two lines within `maxEndingWords`, true to the dossier
   (no new fact, image or motive), never "They will say X. The truth is Y.". Recommend one as the
   chosen ending: the shape that suits this story, preferring one the niche's last two approved scripts
   did not use (read their `## Endings` and `## Chosen ending`). The narration ends with the chosen
   ending word for word, and every option must fit the length limit so the owner can pick any of them.
   The owner picks the ending on the Script card; Studio rewrites the close to match.
5. **Narration.** It must start with the chosen hook word for word. Aim for the middle of the
   niche's length range: about `(target seconds - 0.45 x scenes) x wordsPerSecond` words
   (roughly 130-140 words for 45 seconds at 3.6 words/sec). Write for the ear: short
   sentences, one idea, a clear payoff at the end. Spell out symbols and abbreviations a voice
   could misread, but keep names correctly spelled: name pronunciation is fixed in
   `niches/<niche>/pronunciations.json` (scripts/voice/pronounce.py), not in the script.
   No banned phrases.
   **Tell it as a story, true to the source (owner, 2026-11-30).** The dossier gives the facts, not
   the sentences: never copy its lines or the translation's wording and chain them with "then" and
   "so". Retell the moment in fresh words the way a storyteller would: open inside the scene, let
   the stakes build, give each turn its feeling, land the payoff. Use the vivid details the source
   itself gives (in Griffith the sun withholds its glow and the wind fears to blow): they are the
   best story material and they are true. The words can change; the facts, the order of events and
   the emotions the text states cannot. Never twist a fact for the story:
   - no swapped terms (the text's "heavenly bards" never becomes "heavenly weapons");
   - no added titles, numbers or labels the dossier lacks ("conqueror of the three worlds",
     "seventh avatar");
   - no moved time, place or order ("the final battle" when the text says the war);
   - no invented feelings, motives, speeches or details; a character feels what the text says
     (scorn, fear, joy) and says only what the text has them say, in your words.
   **The verse (niches with `format.verseOnScreen`, ramayan; owner 2026-11-30):** when the dossier
   has a `## The verse`, one narration line carries its meaning, told in your words at the moment it
   is spoken (Dasharatha: the father's curse). Add a Sources line that starts `VERSE ON SCREEN:` and
   names that line and the verse's two halves, so the storyboard puts the verse in that scene.
   **Fact pass before you show me:** for every narration sentence, name its dossier line ([S#] ref)
   and check who, what, when and where match it; the narrator's own lines (the reframe and the ending) must
   sound like a reading, not a report. Fix anything that drifted. List the result under Sources.
   If the niche config has `bookends`, the intro clip plays before the hook and the outro clip
   after the last line: do not write their words, and leave room for them in the length
   (`check-script` adds their seconds to its estimate).
6. Write `ideas/$0/<slug>.script.md` in exactly this format:

   ```
   # <Title>

   ## Hooks
   1. <hook>
   2. <hook>
   3. <hook>

   ## Chosen hook
   <1, 2 or 3>

   ## Endings                      (only in niches with format.endingShapes; step 4b)
   1. [<shape>] <ending>
   2. [<shape>] <ending>
   3. [<shape>] <ending>

   ## Chosen ending
   <1, 2 or 3>

   ## Narration
   <the full spoken text, starting with the chosen hook (and ending with the chosen ending)>

   ## Sources
   - <claim> — [S#] <work, book.lines>      (with a dossier; without one: <publisher>, <title>, <URL>)
   (or "- none" when the narration makes no factual claims)

   ## Status
   draft
   ```
7. Run `node scripts/check-script.mjs ideas/$0/<slug>.script.md` and fix until it passes.
   If it warns about names not checked for pronunciation (always the case for new Hindu or
   Sanskrit names), say so in step 8 and offer to run `/pronounce` on them now. Every name must
   be checked before any voice step.
8. Show me: the three hooks (mark the chosen one), all the endings with their shapes (mark the
   chosen one; with format.endingShapes), the narration, estimated length, sources
   (each sentence's dossier line, from the fact pass), and any warnings. Ask me to approve or request changes. **Stop and wait.**
9. Only after I say it's approved: set `## Status` to `approved`, rerun the check, and tell me
   the next step: `/storyboard ideas/$0/<slug>.script.md` (the storyboard plan: scenes, and for
   painted niches the planned paintings, approved before any art is made).
