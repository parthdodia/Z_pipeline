---
name: draft
description: Write the script for one video, only from its fact sheet, in the niche's format (the story format: the true story told straight; or the 10 beats); then wait at gate 1.
argument-hint: <niche> <idea-file or "idea in quotes">
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/check-script.mjs *) Bash(node scripts/check-niche.mjs *)
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Niche: `$0`. Idea: everything after the niche name in: $ARGUMENTS

1. Run `node scripts/check-niche.mjs $0`. Stop if it fails.
2. Read `niches/$0/niche.md`, `niches/$0/style-sheet.md` and `niches/$0/config.json`, and
   `niches/$0/script-guide.md` when the niche has one: follow its 10-beat format (section 2, with the
   Maricha worked example), worksheet and checklist (the ramayan series adds the fixed tag in the voice step).
   If the idea is a file path, read it. Otherwise save it as `ideas/$0/<slug>.md`
   (topic, who it's for, the one point to remember). Pick a short lowercase-hyphen slug.
3. **Facts.** When the video has a fact sheet (`ideas/$0/<slug>.sources.md`, written by `/research`; no gate,
   v3.0) or an older video's dossier, write **only from it**: every factual line comes from its story, its
   survives-vs-reconstruction lines, its quote or its characters, and you do **no new research**. If the
   script needs a fact the sheet doesn't have, stop and say `/research` should add it. List each claim under
   Sources as `- <claim> — [S#] <work, book.lines>` with the fact sheet's source ids (the links live there).
   If the video has no fact sheet yet, stop and say `/research` comes first.
   Read the day-7 **weakest beat** notes of the niche's recent uploads (`ideas/$0/*.status.json`, `results`)
   when there are any, and avoid repeating that weakness.
4. **The story format** (config `format.style` `"story"`; owner, 2026-12-10; slavic, and lore and ramayan from 2026-12-12). **No fixed beats.** The
   script is the true story from the fact sheet, told straight, the way you would tell it to keep someone
   listening. When the niche uses it, follow this step and skip the 10 beats below.
   - **The first line is the hook:** the strangest true moment of the story, ideally a person and a danger
     ("A girl was sent to ask a cannibal witch for fire. She came home carrying a skull."). Not setup, not a
     question about the legend. Start from the fact sheet's hook candidate.
   - **A named person in trouble within the first two paragraphs.** For a belief or a god with no single tale,
     tell the one recorded event or rite the fact sheet gives, as a scene with people in it, not a list of traits.
   - **Something new every two or three lines**, in the order the source tells it. Past tense, plain verbs,
     short sentences; fragments for lists and turning points.
   - **No footnotes in the voice:** no "according to", "one record adds", "in X's book", "a priest writes".
     Sources go on the source card, the on-screen labels and the description. Exception: a reconstruction is
     still said to be one ("scholars rebuilt it"), in a few words.
   - **No questions to the viewer**, no "you" beat, no comment question in the narration (the kit carries the
     comment question). A question in a character's mouth, in quotation marks, is fine.
   - **The ending pays off the hook** with what the source says happened. Never "the tale never says" as the
     last line: if the source gives no reason, end on what it does give (the outcome, the irony, the last image).
   - **The loop (owner, 2026-12-10):** the last line leads straight back into the first, so the replay starts
     without a seam: a last sentence left open that the hook completes, or a last line that returns to the hook's
     image. Read the last and first lines aloud together before you show me; name the loop in `## Notes`
     (`Loop: "<last words>" → "<first words>"`). It rests on the fact sheet like every other line. A niche with no
     `bookends` has nothing between them; with bookends, the outro sits between them, so say so.
   - **Quotes are optional;** a line in quotation marks is a character's words or the source's, word for word
     from the fact sheet. Paraphrased speech goes without quotation marks.
   - Each paragraph is one scene (one painting, one clip): 6 to `format.maxPaintings` (10) paragraphs, a blank
     line between them. `wordsMin`-`wordsMax` words in total (slavic: 130-190).
   - **Three titles** as below. Step 5 (the fact pass, telling it true) applies in full.

   **The 10 beats** (niches without `format.style` `"story"`; config `format.beats`, `wordsMin`, `wordsMax`; the niche's script-guide, section 2):
   - 10 beats, about 14 words each, 130-160 words in total; no beat over 22 words.
   - **Beat 1 is the hook**, as the first spoken line: the strangest or most impossible true line, not setup,
     not a title. Start from the fact sheet's hook candidate.
   - Present tense, spoken lines; one timeline (backstory one line at most).
   - **One direct quote**, word for word from the fact sheet's `## The quote`, in double quotes; its citation
     goes on the source card, not in the voice. If the fact sheet says no quotable line survives, there is no
     quote beat: write `- no-quote-survives` under `## Quote` and never present a fact as a quotation.
   - A **second reversal** at the midpoint (beats 5-7).
   - A **"you" beat** in beats 9-10: the story turns to the viewer. Never a call to action.
   - The **comment question is spoken** in the narration and asks for a story, not a yes/no.
   - The **last line closes the loop**: it answers the opening line. When the video had an older script with
     a strong closing line, keep it word for word.
   - Footnotes (scholar names, dates, disputed reconstructions) go on the source card, not in the voice,
     except a date that is itself the evidence.
   - **Three titles:** a claim title (usually the first spoken line), a character title, a question title.
5. **Narration.** Beat 1 is its first words. Write for the ear: short sentences, one idea, a clear payoff
   at the end. Spell out symbols and abbreviations a voice
   could misread, but keep names correctly spelled: name pronunciation is fixed in
   `niches/<niche>/pronunciations.json` (scripts/voice/pronounce.py), not in the script.
   No banned phrases.
   **Tell it as a story, true to the source (owner, 2026-11-30).** The fact sheet gives the facts, not
   the sentences: never copy its lines or the translation's wording and chain them with "then" and
   "so". Retell the moment in fresh words the way a storyteller would: open inside the scene, let
   the stakes build, give each turn its feeling, land the payoff. Use the vivid details the source
   itself gives (in Griffith the sun withholds its glow and the wind fears to blow): they are the
   best story material and they are true. The words can change; the facts, the order of events and
   the emotions the text states cannot. Never twist a fact for the story:
   - no swapped terms (the text's "heavenly bards" never becomes "heavenly weapons");
   - no added titles, numbers or labels the fact sheet lacks ("conqueror of the three worlds",
     "seventh avatar");
   - no moved time, place or order ("the final battle" when the text says the war);
   - no invented feelings, motives, speeches or details; a character feels what the text says
     (scorn, fear, joy) and says only what the text has them say, in your words.
   **The verse (niches with `format.verseOnScreen`, ramayan; owner 2026-11-30):** when the fact sheet
   has a `## The verse`, one beat carries it (usually the quote beat), at the moment it is spoken
   (Dasharatha: the father's curse). Add a Sources line that starts `VERSE ON SCREEN:` and
   names that line and the verse's two halves, so the storyboard puts the verse in that scene.
   **Fact pass before you show me:** for every narration sentence, name its fact-sheet line ([S#] ref)
   and check who, what, when and where match it; the narrator's own lines (the "you" beat, the last line)
   must sound like a reading, not a report. Fix anything that drifted. List the result under Sources.
   If the niche config has `bookends`, the intro clip plays before the hook and the outro clip
   after the last line: do not write their words, and leave room for them in the length
   (`check-script` adds their seconds to its estimate).
6. Write `ideas/$0/<slug>.script.md` in exactly this format:

   ```
   # <Title>

   ## Titles
   1. [Claim] <title>
   2. [Character] <title>
   3. [Question] <title>

   ## Narration
   <beat 1: the hook>

   <beat 2>

   ... (10 paragraphs, one per beat; story format: one per scene, at most 10; separated by a blank line)

   <beat 10: the last line>

   ## Quote
   - "<the quote, word for word>" — [S# <ref>]      (or: - no-quote-survives)

   ## Sources
   - <claim> — [S#] <work, book.lines>
   (or "- none" when the narration makes no factual claims)

   ## Notes
   <pauses, the beat each painting covers, anything for the storyboard>

   ## Status
   draft
   ```
7. Run `node scripts/check-script.mjs ideas/$0/<slug>.script.md` and fix until it passes.
8. Show me: the three titles, the 10 beats numbered with their word counts (mark the quote beat and the "you"
   beat; story format: the paragraphs numbered, as scenes), the total and estimated length, sources (each sentence's fact-sheet line, from the fact pass), and
   any warnings. This is **gate 1 (script)**. Ask me to approve or request changes. **Stop and wait.**
9. Only after I say it's approved: set `## Status` to `approved` and rerun the check. Nothing else waits for me
   until the scenes gate: Studio then runs the names web check and builds the storyboard plan
   (`/storyboard ideas/$0/<slug>.script.md`) by itself. Never approve anything for me.
