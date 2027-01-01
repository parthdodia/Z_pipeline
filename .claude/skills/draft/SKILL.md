---
name: draft
description: Write the script for one video, only from its fact sheet, in the niche's format (the story format: the true story told straight; or the 10 beats); then wait at gate 1.
argument-hint: <niche> <idea-file or "idea in quotes">
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/check-script.mjs *) Bash(node scripts/check-niche.mjs *) Bash(node ui/tools/studio-tool.mjs run-number *)
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Niche: `$0`. Idea: everything after the niche name in: $ARGUMENTS

1. Run `node scripts/check-niche.mjs $0`. Stop if it fails.
2. Read `niches/$0/niche.md`, `niches/$0/style-sheet.md` and `niches/$0/config.json`, and
   `niches/$0/script-guide.md` when the niche has one: follow its 10-beat format (section 2, with the
   Maricha worked example), worksheet and checklist (the ramayan series adds the fixed tag in the voice step).
   A story-format niche's guide may instead set the voice (mahabharata, owner 2026-12-19: tell it like a thriller,
   true to the text, with the Gandhari script as the model); follow it on top of steps 4 and 5.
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
   - **Something new every two or three lines**, in the order the source tells it. Plain verbs (videos made before v3.1: past tense; new videos: present tense, below),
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
     line between them. `wordsMin`-`wordsMax` words in total (new videos: the retention rules below).
   - **Three titles** as below. Step 5 (the fact pass, telling it true) applies in full.

   **The retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`).** Every new video (config
   `format.retention`; a video listed in `format.videoLimits` with `retention: null` keeps the rules above only).
   They come on top of the story format and win where they differ:
   - **Length: 45-55 s.** The niche's `wordsMin`-`wordsMax` (gods-doomsday 90-108, lore and slavic 96-118, ramayan
     104-126) is the short cut, the default. **The long cut** (55-60 s, `format.retention.longCut.wordsMax`) only for
     a story with a genuine second reversal: write `Cut: long` in `## Notes` and say why when you show me; I approve
     it at gate 1. Never add a fourth body turn to fill time; deepen the reversal instead.
   - **Present tense:** "A king holds a tiny fish." Short sentences, concrete verbs; the shortest sentences come just
     before the payoff.
   - **The hook: the first sentence, at most 12 words** (`retention.maxHookWords`): a choice, a paradox or the
     stakes, never setup and never a question (the question goes in the Instagram caption). Shapes that work:
     "[Person] had [two bad options / one impossible fact]. He chose [the worse one]." / "[Familiar thing] was never
     [what you think]." Ramayan no longer opens on "Why" (videos made before keep their own rule).
   - **The re-hook, in paragraph 2** (by about 8 s): one line that promises the payoff is coming, with one concrete
     detail as proof the story is real ("The reason is in the last line he ever spoke."). It rests on the fact sheet
     like every line.
   - **The reversal, by the middle** (about 30 s; at most paragraph `ceil(0.65 x paragraphs)`): the second turn of
     the story, the one that saves the middle. No reversal means the script is a lecture: restructure it.
   - **The send line, in the last two paragraphs:** one line a viewer would send to a friend who loves this
     mythology or argues about fate: the debate or the identity in the payoff. Never a call to action, never a
     question to the viewer.
   - **The payoff, then the loop:** the payoff answers the hook in one line (the niche's ending shapes are the
     payoff's shape); then the loop line, a half-line that runs straight back into the first sentence. Every new
     video loops; nothing after the loop line (no outro, no "follow for more").
   - **The screen hook** (`## Screen hook`): 3-6 words shown on the first frame for 3 s, a paradox that makes the
     viewer stay: not the title, and no three words in a row from the spoken hook (the screen and the voice never say
     the same words at the same moment). True to the fact sheet; no source on screen.
   - **Notes lines** the checker reads (one per line, words quoted exactly as in the narration):
     `Re-hook: "<words>"`, `Reversal: ¶<n>`, `Send: "<words>"`, `Loop: "<last words>" → "<first words>"`, and
     `Cut: long` only for the long cut.
   - The length is measured after the plan (Studio, `make_voice.py --measure`) and art waits until it fits the cap
     (55 s; long cut 60 s). If I ask you to trim ("Suggest trims"), cut repeats, footnotes and answers with no new
     question after them first; keep the hook, re-hook, reversal, send and loop lines and the screen hook.

   **The Epic Paradox** (niche `hindu-epics`, config `format.paradox`; `docs/prd-hindu-epics-single-niche.md` section 7).
   `niches/hindu-epics/script-guide.md` is the format; where it differs from the rules above, it wins:
   - **7-9 paragraphs** (7 by default), 104-126 words; aim for 104-120, because Cedric K reads 126 words in 51-57 s.
     Paragraph 1 is the hook and then the setup, in one paragraph.
   - **The hook is a statement** that names a figure from the fact sheet's `## Characters`, spelled as it is there.
   - **Carry line,** in the last two paragraphs: one or two short sentences that state the paradox as a fact. No moral and
     no verdict on the person; they must make sense to someone who hasn't seen the video.
   - **Send line:** one short sentence naming one kind of person ("Send this to a brother."). This replaces the
     retention rules' "never a call to action" for this niche. Never "share this", never "everyone".
   - **Send mode** comes from the run number, never from you. A Studio run is told it in its prompt; in a chat, run
     `node ui/tools/studio-tool.mjs run-number $0 <slug>`. `spoken`: the send line is in the last paragraph, before the
     loop line. `caption`: the narration has no send line; write it in the Notes anyway, for the caption and pinned comment.
   - **Screen hook:** exactly one word in stars, the noun drawn in gold: `HE REFUSED THE *THRONE*`.
   - **Folk tales** (the squirrel, the Lakshmana line and the others in `format.paradox.folkTales`): name them as a later
     tradition in the voice, and add the Notes line `Tradition label: TRADITION, NOT VALMIKI` (Ramayana) or
     `Tradition label: TRADITION, NOT VYASA` (Mahabharata).
   - **Notes lines** besides Re-hook, Reversal and Loop: `Epic:`, `Hook type:`, `Carry:`, `Send to:`, `Send:`,
     `Send mode:`, as in the guide's section 4. Hook type is the one really doing the work, not always the idea's.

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

   ## Screen hook
   <3-6 words for the first frame (v3.1 videos only)>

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
   Re-hook: "<words in paragraph 2>"          (v3.1 videos: these four lines, and Cut: long only for the long cut)
   Reversal: ¶<n>
   Send: "<words in the last two paragraphs>"
   Loop: "<last words>" → "<first words>"
   <pauses, the beat each painting covers, anything for the storyboard>

   ## Status
   draft
   ```
7. Run `node scripts/check-script.mjs ideas/$0/<slug>.script.md` and fix until it passes.
8. Show me: the three titles, the 10 beats numbered with their word counts (mark the quote beat and the "you"
   beat; story format: the paragraphs numbered, as scenes), the total and estimated length, sources (each sentence's fact-sheet line, from the fact pass), and
   any warnings. v3.1 videos: also the screen hook, and mark the hook, the re-hook, the reversal, the send line and
   the loop in the numbered paragraphs; say short or long cut (and for the long cut, the second reversal that earns it). The Epic Paradox: also mark the carry line, and give the epic, the hook type with one line on why, who it is sent to, and the send line with its mode. This is **gate 1 (script)**. Ask me to approve or request changes. **Stop and wait.**
9. Only after I say it's approved: set `## Status` to `approved` and rerun the check. Nothing else waits for me
   until the scenes gate: Studio then runs the names web check and builds the storyboard plan
   (`/storyboard ideas/$0/<slug>.script.md`) by itself. Never approve anything for me.
