# Lore script guide: "Every myth hides a reason"

> **Pipeline v3.1 (owner, 2026-12-16): the retention rules win for new videos.** 45-55 s (the niche config's `wordsMin`-`wordsMax`; a long cut up to 60 s only for a second reversal), present tense, a hook of at most 12 words, a re-hook in paragraph 2, a reversal by the middle, a send line in the payoff, the loop, a `## Screen hook` and the Notes lines `Re-hook`, `Reversal`, `Send`, `Loop` (`.claude/skills/draft/SKILL.md`, `docs/prd-retention-v3.1.md`). Where this guide gives other lengths or tenses, they are for videos made before.

How to write a script for The Lore Scroll: a short that takes a figure everyone knows and gives
the reason almost nobody knows. Built from the channel's best shorts (Medusa, Fenrir,
Jörmungandr, Odin) and the approved Kumbhakarna script (video #11).

**Version 4.0, 2026-12-12: the story format (section 0) is the standard for new scripts.** Version 3.0, 2026-12-08: the **10-beat format** (section 2) replaces the seven beats, the three hooks and the
seven ending shapes. Version 1.0, 2026-11-23. The short brief is in [`niche.md`](niche.md) ("Script blueprint"); the
rules code checks are in [`config.json`](config.json). If this guide and either of those disagree,
the config wins; fix the guide.

**How to use it:** pick a topic (section 1, ideas in [`ideas/lore/backlog.md`](../../ideas/lore/backlog.md)),
fill in the worksheet (section 11), run `/research lore <slug>` (the fact sheet), then `/draft lore <slug>`. Check the draft against
section 12 before you approve it.

---

## 0. The story format (owner, 2026-12-12): the standard for new scripts
**New lore scripts follow the slavic niche's rules** (config `format.style` `"story"`; the rules and the model
are in `niches/slavic/script-guide.md` section 0; `/draft` step 4; `check-script` checks them). In short: open on the
strangest true moment, with a person and a danger; tell what happened, in order, past tense; something new every
two or three lines; no footnotes and no questions to the viewer in the voice (the kit carries the comment question);
an ending that pays off the hook; a last line that loops straight back into the first. One paragraph per scene,
6-10 paragraphs, 130-190 words. **No intro or outro:** the hook is the first sound, the loop line the last.
Sections 1-13 below still give this niche's truth rules, sources, tone and voice details; wherever they ask for
beats, hook options, a "you" beat, a spoken comment question or the intro/outro, this section wins. They stay
exactly as written for videos made before 2026-12-12, which keep their old format.

---

## 1. The formula

> **A famous image + the reason nobody knows + one line people can quote.**

The viewer already knows the picture: the snake hair, the eight-legged horse, the box, the
sleeping giant. The video never retells the famous part for its own sake. It answers *why*, and
the answer makes the viewer see the figure differently: the monster was a victim, the villain's
brother was the honest one, the box was a jar.

The figure is **reconsidered, never mocked**. The ending lands as a quiet truth, not a gotcha.

### Does a topic work? Five checks
| Check | Question | Fails when |
|---|---|---|
| Known | Would most viewers recognise the name or image in one second? | Only fans know it |
| Gap | Does the popular version leave out or get wrong the reason? | The reason is already common knowledge |
| Source | Does a primary text (or a named later tradition) actually say it? | It's only on blogs or fan wikis |
| Turn | Does the reason change how you feel about the figure? | It's just trivia ("fun fact: …") |
| Paintable | Can it be told in 10 pictures (one per beat) with one main character? | It needs a cast of five or a long backstory |

A topic needs all five. "Turn" is the one most often missing: *Achilles' heel came from a later
poet* is a fact; *the gods punished Fenrir before he did anything* is a turn.

---

## 2. The 10-beat format (the standard from v3.0, 2026-12-08)

Every new script is **10 beats, about 14 words each, 130-160 words in total, about 48-56 seconds**
(config `format.beats`, `wordsMin`, `wordsMax`; `check-script` enforces them). One beat = one painting
= one clip: the storyboard plan has exactly one planned painting per beat, and every beat gets a clip
(at most `maxPaintings` 10 and `maxClips` 10; the budget cap of 1,200 credits is the same number on
purpose). The intro ("Have you ever wondered why?") and the outro are added by the voice
step; the script never contains their words. Voice: af_nicole at 1.2 (config `tts`).

**In the script file,** each beat is one paragraph under `## Narration`, separated by a blank line.
A beat may hold two or three short sentences; no beat is over 22 words.

**The rules:**
- **Beat 1 is the hook, as the first spoken line.** Not the title, not setup: the strangest or most
  impossible line in the story.
- **Present tense, spoken lines.** Show, don't report: "he becomes", not "he became". A verse or oath
  is quoted, not paraphrased.
- **One timeline.** Backstory is one line at most, and only the line that explains the choice.
- **One direct quote** from a source (a verse, an oath, a recorded name), word for word from the fact
  sheet's `## The quote`, with its citation on the on-screen source card, not in the voice. If no
  quotable line survives in any source (Mokosh: no oath, no verse), there is no quote beat: state the
  fact, never present it as a quotation, write `no-quote-survives` under `## Quote`, and the fact sheet
  says "No quotable line survives in any source".
- **A second reversal at the midpoint** (beats 5-7): the first answer is wrong, the warning is ignored,
  the protection is conditional; something turns.
- **One "you" beat** (beats 9-10): the story turns to the viewer. "If your enemy will kill you anyway,
  you choose who holds the bow." Never a call to action.
- **The loop closes only in the last beat.** The last line answers the opening line; the viewer only
  understands beat 1 once the last line lands. When an older script had a strong closing line, keep it
  word for word.
- **The comment question is spoken in the voiceover**, not left in the caption, and it asks for a
  story, not a yes/no ("Two deaths on the table: which one do you take, and why?").
- **Footnotes leave the voice.** Scholar names, dates (except a date that is itself the evidence: 1974,
  980, 971) and disputed reconstructions live on the on-screen source card only.
- **Titles:** three options under `## Titles`: a **claim** title (strongest for cold viewers, usually the
  first spoken line), a **character** title, and a **question** title closest to the old style.

## 3. The beats, one by one

| # | Beat | Job | ~Words |
|---|---|---|---|
| 1 | **Hook** | the strangest or most impossible true line; the first words heard | 8-14 |
| 2 | **Place** | where we are and who is there, inside the scene | ~14 |
| 3 | **Rule** | the rule, the backstory line or the power that makes the choice matter | ~14 |
| 4 | **Stakes** | what is asked, threatened or at risk | ~14 |
| 5 | **First reversal** | the first answer, warning or attempt, and how it fails | ~14 |
| 6 | **Evidence** | the source's concrete detail that proves it (the sourced fact) | ~14 |
| 7 | **Quote / second reversal** | the quote (or the fact, where none survives) and the turn | ~14 |
| 8 | **Consequence** | what the choice sets in motion, in plain verbs | ~14 |
| 9 | **"You" beat** | the story turns to the viewer; the comment question can live here | ~14-20 |
| 10 | **Last line** | closes the loop: answers beat 1 | 6-14 |

The midpoint reversal may land in beat 5, 6 or 7, and the quote in whichever beat it belongs to;
the order of events follows the source. The anatomy is a guide, not a cage: hook first, one
timeline, one quote, a second reversal, a "you" beat and a closed loop are the fixed parts.

**Worked example: Maricha (the approved format, 153 words, ~54 s).** Use it as the reference when
rewriting or checking a script:

> Maricha had two ways to die. He chose the arrow.
>
> Ravana summons him. Become a golden deer, lure Rama away — or die here, today.
>
> He has met Rama before. One arrow hurled him into the sea — and let him live.
>
> So Maricha warns him. Take Sita, and Lanka burns.
>
> Ravana does not listen. Help, or die this very day.
>
> "Kill me, and Rama will soon kill you too." Valmiki records the words.
>
> So he becomes the deer. Gold with silver spots. Sita asks for it.
>
> Lakshmana warns her. That is no deer. But Sita asks anyway.
>
> The deer runs. Rama follows, further from the hut. One arrow finds its heart.
>
> Dying, Maricha cries out in Rama's voice, exactly as ordered. Sita hears her husband calling for help.
>
> He did the maths. If your enemy will kill you anyway, you choose who holds the bow.
>
> Not a willing yes. A choice between two deaths.

Source: Valmiki Ramayana, Aranya Kanda, Sarga 43; verse 3.41.17 quoted. Closing line kept verbatim
from the original script. (As printed in the v3.0 design it runs to 12 paragraphs and has no spoken
comment question; a script submitted to `check-script` must group them into 10 beats and speak the
question. See `docs/revamp-v3-review-notes.md`.)

## 4. Hook patterns (ideas for beat 1)

The hook is a spoken line, not a title. A statement often works better than a question (Maricha's
"Maricha had two ways to die. He chose the arrow."). Name the figure in it where you can.

| Pattern | Shape | Example |
|---|---|---|
| The impossible choice | [Figure] had two ways to [X]. [He] chose [Y]. | *Maricha had two ways to die. He chose the arrow.* |
| Remembered vs was | [Figure] is remembered for A. [He/She] was B. | *Kumbhakarna is remembered for sleeping. He was the only one awake.* |
| One sentence of evidence | [Figure]'s whole [story] fits in one [sentence/record]. | *His entire mythology fits in one sentence.* |
| Before the crime | [Figure] is punished before [doing anything]. | *The gods chain Fenrir before he does any harm.* |
| The wrong object | It was never [the famous thing]. | *It was never a box.* |
| Why + contradiction | Why does [figure] [A], then [B]? | *Why does Kumbhakarna tell Ravana he is wrong, then fight for him anyway?* |

---

## 5. Truth, versions and sources

Every line in the script is one of three kinds, and it must **sound** like its kind.

| Kind | What it is | How it sounds | Example |
|---|---|---|---|
| **Source** | What the primary text says | Stated plainly; name the text when it helps | *"When Brahma offered him a boon, Saraswati entered his mouth."* |
| **Later tradition** | A retelling, a later poet, a popular version | Labelled every time | *"A later telling says…"*, *"A Roman poet added…"*, *"Another passage calls it…"* |
| **Interpretation** | The narrator's reading (the "you" beat, the last line) | Clearly a judgement, not a report | *"The truth is, he was the only one awake."*, *"Perhaps…"*, *"Read another way…"* |

Rules:
- **Never invent** a fact, number, date, quote, name or source. If the source you opened doesn't
  say it, cut it or ask.
- **Open the source.** Each factual claim goes under `## Sources` as
  `- <claim> — <publisher>, <title>, <URL>`. Use the text itself in a published translation
  (Wisdom Library, Theoi, Perseus, Sacred Texts, university or museum pages); encyclopedias for
  context; never a blog or AI summary as the only source.
- **Where versions disagree, say so.** It's a feature, not a weakness: "an older poem says… a
  later telling says…" is often the whole surprise.
- **No made-up quotes.** If a figure's words are quoted, they come from the translation, and the
  translation is named in Sources.
- **Sources per mythology** must be in `config.json` → `accuracy.acceptableSources` before
  drafting. It lists Indian, Greek, Norse and Egyptian texts (2026-11-23); add a new mythology
  there before its first script.

---

## 6. Writing for the ear

The script is heard once, at speed, often without sound-on attention. Write for that.

- **Sentences:** most are 6-12 words; none over 22 (`maxSentenceWords`). One idea each.
- **Rhythm:** short, short, longer. Then a short one to land it.
- **Names:** at most four named figures per video. Introduce each with a role the first time
  ("Brahma", fine; "Ravana's brother", if needed). With two male figures in a line, repeat the
  name instead of "he".
- **Spell out** anything a voice could misread: numbers as words when spoken ("six months"),
  no abbreviations, no parentheses, no slashes, no symbols.
- **Names stay correctly spelled.** Pronunciation is fixed in `pronunciations.json` with
  `/pronounce`, never by respelling the script. Every non-English name must be `approved` or
  `as-written` before the voice step.
- **Devices** (use at least the first two):
  - A *not X, but Y* reversal (Fenrir: *"not in rage, but because…"*).
  - A mirrored pair.
  - A callback: the last line answers the hook (the closed loop).
  - The rule of three for escalation (chains, tighter chains, Gleipnir).
- **Banned phrases** (config): "in today's video", "let's dive in", "game-changer", "delve",
  "you won't believe", "smash that like button". Also avoid: "little did they know", "but here's
  the thing", "crazy", "insane", "literally", and asking for likes. "You" only in the "you" beat
  (beats 9-10), never as a call to action.
- **Tense:** present tense, spoken lines (v3.0): "he becomes", not "he became".

### Tell it as a story, true to the source (owner, 2026-11-30)
The fact sheet gives the facts, not the sentences. A script that copies its lines (or the
translation's wording) and links them with "then" and "so" is a summary; it loses the viewer.
Retell each moment the way a storyteller would, in fresh words, and keep every fact, the order of
events and the emotions the text states.
- **Open inside the moment**, let the stakes rise, give each turn its feeling, land the payoff.
- **Use the source's own vivid details**: they are the best story material and they are true.
- **Change the words, never the facts.** No swapped terms, no added titles, numbers or labels the
  fact sheet lacks, no moved time, place or order, no invented feelings, motives or speeches. A figure
  feels what the text says and says only what the text has them say, in our words.
- **Fact pass:** before showing the script, match every sentence to its fact-sheet line and check who,
  what, when and where; list it under Sources.

---

## 7. Tone and respect

- Measured, cinematic, reverent: a narrator, not a hype man.
- Gods and religious figures are treated with respect: no jokes at their expense, no ranking
  gods, no comparing religions, no current religious politics (niche.md, off-limits).
- Tragedy and violence are told with restraint: one plain verb, no gore, no lingering.
- Villains and monsters get the same fairness as heroes. The channel's point is that they often
  have a reason.

---

## 8. Writing for the pictures

Each line of the script becomes a scene in the storyboard, and each beat becomes a painting.
Writing with the pictures in mind makes the art stage cheaper and the video tighter.

- **One painting per beat, 10 per video**, and each beat's painting becomes its AI clip (v3.0).
- **One beat ≈ 5-6 seconds on screen** (a 14-word beat at about 2.4 words a second).
- **The key word cues the motion.** Put the word that matters (hunger, mouth, curse, awake) where
  the camera can push in, the light can sweep, or the fire can flicker on it.
- **Open on the strongest image; the ending may return to earlier images, now seen differently.**
  Kumbhakarna's verdict puts "slept" over the sleep painting and "awake" over the council
  painting where he told Ravana the truth.
- **One main character per video**, with a character sheet. Supporting characters never resemble
  the main one and complement his or her colours (`art/README.md`). Each new figure costs a
  sheet (20 credits) plus scene paintings (24 credits with one reference, 38 with two); a clip is 70.
  The whole video stays within 1,200 credits.
- Avoid lines nobody can paint: abstract summaries ("this changed everything"), lists of
  places, long genealogies.

---

## 9. Annotated example: Kumbhakarna (#11, approved 2026-11-22)

*Written in the old format: kept as a story reference, not a format reference (the format is section 2).*

97 words, 54.1 s final.

| # | Line | Words | Beat | Kind | Painting / time |
|---|---|---|---|---|---|
| — | *Have you ever wondered why?* | — | Intro | automatic | intro video, 2.1 s |
| 1 | Why Kumbhakarna told Ravana he was wrong, then fought for him anyway? | 12 | Hook | (question) | throne room, 5.6 s |
| — | (pause, title "Kumbhakarna") | 0 | Pause | — | throne room, 1.2 s |
| 2 | Kumbhakarna's hunger frightened even the gods. | 6 | Origin | Source | hunger, 3.7 s |
| 3 | When Brahma offered him a boon, Saraswati entered his mouth. | 10 | Choice | Source | boon (Brahma, Saraswati), 5.0 s |
| 4 | A later telling says he meant Indrasana, Indra's throne, but said Nidrasana, a bed for sleep. | 16 | Escalation | **Later tradition, labelled** | wrong word, 8.2 s |
| 5 | Another passage calls it a curse: six months asleep, one day awake. | 12 | Escalation | Source, labelled as a second version | sleep, 6.1 s |
| 6 | When war came, Ravana needed him. | 6 | Climax | Source | council, 3.1 s |
| 7 | He repeated the advice Ravana had ignored. | 7 | Climax | Source | council, 3.6 s |
| 8 | Then he fought for his brother, and fell to Rama. | 10 | Climax | Source | battle, 3.8 s |
| 9 | They will say he was the brother who slept. The truth is, he was the only one awake. | 18 | Verdict + moral | Interpretation | sleep painting ("slept", 3.1 s), then council painting ("awake", 3.4 s) |
| — | *Every myth hides a reason, and every reason tells a story.* | — | Outro | automatic | logo video, 5.1 s |

What makes it work:
- The hook carries the whole turn (wrong, then fought anyway); the rest earns it.
- Three versions of the sleep story, each labelled, and the confusion becomes part of the point.
- No reframe pair: the verdict does that job in one mirrored sentence (slept / awake).
- The verdict flips the word everyone associates with him, and each half lands on the painting
  that proves it.

---

## 10. Common mistakes

| Mistake | Fix |
|---|---|
| Retelling the famous story at length | Give it one line in the climax; spend the words on the reason |
| Hook doesn't name the figure | Put the name in the first five words |
| Writing the hook as a title question instead of a first spoken line | Beat 1 is the strangest true line, spoken: "Maricha had two ways to die. He chose the arrow." |
| A later version told as scripture | Label it: "a later telling says" |
| Interpretation told as fact | Move it to the "you" beat or the last line and make it sound like a reading |
| Too many names | Replace minor names with roles ("his brother", "the king") |
| Ending on an open question or "follow for more" | The last line answers the hook; the comment question is spoken before it |
| Over 160 words | Cut backstory first, never the hook, the quote or the last line |
| A line nobody can paint | Replace it with a concrete moment from the source |
| The fact sheet's lines copied and chained with "then", "so" | Retell the moment in fresh words: scene, stakes, feeling, payoff (section 6) |
| A fact bent for the story (a swapped term, an added title or number, a moved time or place) | Match each sentence to its fact-sheet line; change the words, never the fact |

---

## 11. Worksheet (copy this into the idea file before `/research`)

The story format (section 0), the same worksheet as slavic. The facts, names and the story itself come
from the fact sheet at `/research`; the old 10-beat worksheet is kept for old videos in
`niches/lore/legacy-v2/script-guide.md` section 11.
```
Survives / later source / reconstruction (which is which):
The sourced fact to name on screen (≤8 words, title + caption):
The quote (oath, name, line) or "no quotable line survives":
```

The idea file `ideas/lore/<slug>.md` needs at least: topic, who it's for, the one point to
remember. The worksheet can sit below those lines.

---

## 12. Check before you approve the script

- [ ] 10 beats (one paragraph each); 130-160 words; no beat over 22 words.
- [ ] The hook is line 1, a spoken line, not a title.
- [ ] One real quote, word for word from the fact sheet (or the fact sheet says none survives and the script says `no-quote-survives`).
- [ ] A second reversal at the midpoint (beats 5-7).
- [ ] A "you" beat (beats 9-10).
- [ ] The last line closes the loop: it answers the hook.
- [ ] The comment question is spoken in the voiceover and is not a yes/no question.
- [ ] Every sentence matched to a fact-sheet line (who, what, when, where); no swapped term, added title or number, moved time or place, or invented feeling.
- [ ] Reads as a story told in fresh words, present tense; every later version labelled; no intro or outro words; no banned phrases.
- [ ] Respectful of every god and tradition; violence told in one plain verb.

---

## 13. After the script

| Step | Command | Gate |
|---|---|---|
| Approve the script | answer the `/draft` prompt, or Studio's Script card | **gate 1: script** |
| Names | Studio's web check runs by itself; review line on the Script card | none |
| Storyboard plan | built automatically after gate 1 | none |
| Art | `/art ideas/lore/<slug>.script.md` (sheets, 10 paintings, then 10 clips; ≤1,200 credits) | **gate 2: scenes**, **gate 3: clips** |
| Produce | `/produce storyboards/<slug>.storyboard.json` (fill runs after gate 3) | **gate 4: preview**, then final → `FinalCut/<NN>-<name>/` |
| Publish kit | `/publish storyboards/<slug>.voiced.storyboard.json` | **gate 5: kit**; you upload |

Titles for upload come from the script's `## Titles` (claim, character, question), under 60 characters. The description follows the channel format in
`FinalCut/11-kumbhakarna-loyalty/upload-details.txt`.
