# Ramayan script guide: "Ramayan: the Why"

> **Pipeline v3.1 (owner, 2026-12-16): the retention rules win for new videos.** 45-55 s (the niche config's `wordsMin`-`wordsMax`; a long cut up to 60 s only for a second reversal), present tense, a hook of at most 12 words, a re-hook in paragraph 2, a reversal by the middle, a send line in the payoff, the loop, a `## Screen hook` and the Notes lines `Re-hook`, `Reversal`, `Send`, `Loop` (`.claude/skills/draft/SKILL.md`, `docs/prd-retention-v3.1.md`). Where this guide gives other lengths or tenses, they are for videos made before.

How to write a script for the Ramayan series on The Lore Scroll: a short that takes a moment
everyone knows from the Ramayana and gives the reason the text itself gives, usually a character's
choice and the words they used to explain it.

**Version 4.0, 2026-12-12: the story format (section 0) is the standard for new scripts.** Version 3.0, 2026-12-08: the **10-beat format** (section 2) replaces the seven beats, the three Why hooks
and the seven ending shapes; the hook no longer has to be a Why question. Version 1.0, 2026-11-26, adapted from the lore guide (`niches/lore/script-guide.md`, v1.0). The
short brief and series rules are in [`niche.md`](niche.md); the rules code checks are in
[`config.json`](config.json). If this guide and either of those disagree, the config wins; fix the
guide.

**How to use it:** pick a topic (section 1, ideas in [`ideas/ramayan/backlog.md`](../../ideas/ramayan/backlog.md)),
fill in the worksheet (section 11), run `/research ramayan <slug>` (the fact sheet), then
`/draft ramayan <slug>`. Check the draft against section 12 before you approve it.

---

## 0. The story format (owner, 2026-12-12): the standard for new scripts
**New Ramayan scripts follow the slavic niche's rules** (config `format.style` `"story"`; the rules and the model
are in `niches/slavic/script-guide.md` section 0; `/draft` step 4; `check-script` checks them). In short: open on the
strangest true moment, with a person and a danger; tell what happened, in order, past tense; something new every
two or three lines; no footnotes and no questions to the viewer in the voice (the kit carries the comment question);
an ending that pays off the hook; a last line that loops straight back into the first. One paragraph per scene,
6-10 paragraphs, 130-190 words. **No intro:** the hook is the first sound.
**The outro stays (owner, 2026-12-12):** the voice step adds the tag "This is Ramayan: The Why." over the logo video
after the last line, as on every Ramayan video; scripts never write it. The loop line still leads back into the hook.
The Valmiki verse still goes on screen where it is spoken (config `verseOnScreen`); the hook is no longer a Why
question about the story.
Sections 1-13 below still give this niche's truth rules, sources, tone and voice details; wherever they ask for
beats, hook options, a "you" beat or a spoken comment question, this section wins. They stay
exactly as written for videos made before 2026-12-12, which keep their old format.

---

## 1. The formula

> **A famous moment + the reason the text gives + one line people can quote.**

The viewer already knows the moment: the exile, the golden deer, the burning tail, the mountain in
Hanuman's hand. The video never retells it for its own sake. It answers *why*, and the answer
usually lives in a choice: someone decided, and Valmiki lets them say why. That reason changes how
the viewer sees the character: the queen who was happy at first, the demon who knew it would kill
him, the brother who left.

The character is **understood, never excused, never mocked**. The ending lands as a quiet truth.

### Does a topic work? Six checks
| Check | Question | Fails when |
|---|---|---|
| Known | Would most Indian viewers recognise the moment in one second? | Only scholars know it |
| Gap | Does the popular version leave out the reason? | The reason is already common knowledge |
| **Stated** | Does the text itself give the reason (a speech or the narration)? | We would have to guess the motive |
| Source | Is the passage in a primary text we can open (library first)? | It's only on blogs, TV or fan wikis |
| Turn | Does the reason change how you feel about the character? | It's just trivia |
| Paintable | Can it be told in up to 10 pictures, with at most four named figures? | It needs a long backstory |

"Stated" is the series' own check. If Valmiki gives no reason, the topic is dropped, or the video
is about exactly that ("Valmiki never says why...").

---

## 2. The 10-beat format (the standard from v3.0, 2026-12-08)

Every new script is **10 beats, about 14 words each, 130-160 words in total, about 48-56 seconds**
(config `format.beats`, `wordsMin`, `wordsMax`; `check-script` enforces them). One beat = one painting
= one clip: the storyboard plan has exactly one planned painting per beat, and every beat gets a clip
(at most `maxPaintings` 10 and `maxClips` 10; the budget cap of 1,200 credits is the same number on
purpose). **There is no intro**: the video opens on the hook. After the last line the voice step adds
1 s of silence and the fixed tag "This is Ramayan: The Why." over the Ramayan logo video; the script never
contains the tag. Voice: bm_lewis at 0.94 in config; the next Ramayan script tests 1.0 as a per-video setting
(Sound card), the config speed unchanged.

**The verse** (`format.verseOnScreen`): the quote beat is usually the shloka where the reason is spoken;
the fact sheet's `## The verse` holds it, and the storyboard shows it on screen in that beat.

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

| Kind | What it is | How it sounds |
|---|---|---|
| **Source** | What Valmiki (or another named primary text) says | Stated plainly; "In Valmiki's telling..." when it helps |
| **Later telling** | Ramcharitmanas, Adhyatma Ramayana, Kamba Ramayanam, a Purana, folk or TV tradition | Named every time: *"In Tulsidas's telling..."*, *"A later tradition says..."* |
| **Interpretation** | The narrator's reading (reframe, verdict, callback) | Clearly a judgement, not a report |

Rules:
- **The why is quoted in the fact sheet.** The passage where the reason is given is in the fact sheet
  with its ref (library refs like `[S1 2.9.3]`). The script paraphrases it; it never adds to it.
- **Never invent** a fact, number, date, quote, name, motive or source.
- **No version is "wrong".** "Valmiki never mentions the line; a later telling does" is a fact.
  "The line is a myth" is not our place to say.
- **Library first:** `node scripts/sources/search.mjs "<words>" --work ramayan-griffith`, then
  `node scripts/sources/show.mjs ramayan-griffith <ref>`. Griffith spells names with accents
  (Kaikeyí, Rávaṇ, Hanumán); search ignores them. A search that finds nothing is not proof that
  the text lacks something: Griffith abridges in places, so check before saying "Valmiki never...".
- **Missing sources:** book 7 (Uttara Kanda) and the Ramcharitmanas are not in the library yet.
  Topics that need them wait (`sources/README.md`).

---

## 6. Writing for the ear

- **Sentences:** most are 6-12 words; none over 22 (`maxSentenceWords`). One idea each.
- **Rhythm:** short, short, longer. Then a short one to land it.
- **Names:** at most four named figures per video. Use roles for the rest ("the king", "her maid",
  "his brother"). With two male figures in a line, repeat the name instead of "he".
- **Spell out** numbers as words, no abbreviations, parentheses, slashes or symbols.
- **Names stay correctly spelled** (Kaikeyi, not "Kai-kay-ee"). Pronunciation is fixed in this
  niche's `pronunciations.json` with `/pronounce`.
- **Devices** (use at least the first two): a *not X, but Y* reversal; a mirrored pair; a last line
  that answers the hook (the closed loop); the rule of three for escalation.
- **Banned phrases** (config): lore's list plus "myth busted", "debunk", "the real story", "fake".
  Also avoid: "little did they know", "crazy", "insane", asking for likes. "You" only in the "you"
  beat (beats 9-10), never as a call to action.
- **Tense:** present tense, spoken lines (v3.0): "he becomes", not "he became".

### Tell it as a story, true to the source (owner, 2026-11-30)
The fact sheet gives the facts, not the sentences. A script that copies its lines and links them with
"then" and "so" is a summary; it loses the viewer. Retell each moment the way a storyteller would,
in fresh words, and keep every fact, the order of events and the emotions the text states.
- **Open inside the moment**, let the stakes rise, give each turn its feeling, land the payoff.
- **Use the source's own vivid details**: they are the best story material and they are true (in
  Griffith 1.14.3 the sun withholds its glow and the wind fears to blow while Ravana rages).
- **Change the words, never the facts.** No swapped terms ("heavenly bards" never becomes "heavenly
  weapons"); no added titles, numbers or labels the fact sheet lacks ("conqueror of the three worlds",
  "seventh avatar"); no moved time, place or order ("the final battle" when the text says the war);
  no invented feelings, motives or speeches. A figure feels what the text says and says only what
  the text has them say, in our words.
- **Fact pass:** before showing the script, match every sentence to its fact-sheet line and check who,
  what, when and where; list it under Sources.

| Summary (avoid) | Story (aim for), same facts |
|---|---|
| "Ravana asked to be safe from gods, demons, bards and spirits, and Brahma agreed. But in his scorn he never named man." | "No god could kill him. No demon. No heavenly bard, no spirit of the air. Brahma said, so be it. But Ravana, in his scorn, never named man." |
| "Then he started tormenting gods and saints." | "Bold with his boon, he tormented gods and saints. The sun held back its light. The wind was afraid to blow." |

---

## 7. Tone and respect

- Measured, cinematic, reverent: a narrator, not a hype man.
- For many viewers this is scripture. Rama, Sita, Hanuman and every tradition are treated with
  respect; no jokes, no ranking, no current religious politics (niche.md, off-limits; words blocked
  in config).
- Grey characters (Kaikeyi, Ravana, Vali, Maricha) get the same fairness as heroes: their reason is
  heard. Rama's hard choices (Vali, Sita's ordeal) are told with the text's own reasons and
  without the narrator taking sides.
- Tragedy and violence are told with restraint: one plain verb, no gore, no lingering.
- Never mention the trending film, its cast or its scenes.

---

## 8. Writing for the pictures

- **One painting per beat, 10 per video**, and each beat's painting becomes its AI clip (v3.0).
- **One beat ≈ 5-6 seconds on screen.**
- **The key word cues the motion** (gift, boon, sandals, fire, mountain): put it where the camera
  can push in or the light can sweep.
- **Open on the strongest image; the ending may return to an earlier image, now seen differently.**
- **Reuse the cast.** Topics come in clusters (`ideas/ramayan/backlog.md`) that share character
  sheets; a new sheet costs 20 credits, a scene painting 24 (one reference) or 38 (two), a clip 70;
  the whole video stays within 1,200 credits. Recurring characters who
  change clothes get a neutral sheet plus a wardrobe (`art/README.md`).
- Avoid lines nobody can paint: abstract summaries, lists of places, genealogies.

---

## 9. Annotated example: Kumbhakarna (lore #11, approved 2026-11-22)

*Written in the old format: kept as a story reference, not a format reference (the format, with the
Maricha example, is section 2).*

The channel's first Ramayana choice video, made in the lore niche before this series existed (so it
has lore's intro and outro, and is shorter than this series aims for). It shows the shape this series
uses: a choice, a reason, a verdict that flips the famous word. 97 words, 54.1 s final; a ramayan
script has about 40-50 more words for the story.

| # | Line | Beat | Kind |
|---|---|---|---|
| 1 | Why Kumbhakarna told Ravana he was wrong, then fought for him anyway? | Hook | (question) |
| 2 | Kumbhakarna's hunger frightened even the gods. | Origin | Source |
| 3 | When Brahma offered him a boon, Saraswati entered his mouth. | Choice | Source |
| 4 | A later telling says he meant Indrasana, Indra's throne, but said Nidrasana, a bed for sleep. | Escalation | **Later tradition, labelled** |
| 5 | Another passage calls it a curse: six months asleep, one day awake. | Escalation | Source, second version |
| 6-8 | When war came, Ravana needed him. He repeated the advice Ravana had ignored. Then he fought for his brother, and fell to Rama. | Climax | Source |
| 9 | They will say he was the brother who slept. The truth is, he was the only one awake. | Verdict + moral | Interpretation |

Its "They will say... The truth is..." verdict is the close this series has retired.

---

## 10. Common mistakes

| Mistake | Fix |
|---|---|
| Guessing what a character felt | Use only the reason the text gives; quote it in the fact sheet |
| Writing the hook as a title question instead of a first spoken line | Beat 1 is the strangest true line, spoken: "Maricha had two ways to die. He chose the arrow." |
| Retelling the famous story at length | One line in the climax; spend the words on the reason |
| A later telling told as Valmiki | Name it: "In Tulsidas's telling..." |
| Calling a version a myth or wrong | Say where it comes from instead |
| Ending that excuses or condemns | Say what the choice was, not whether it was right |
| Too many names | Roles for minor figures |
| Ending on an open question or "follow for more" | The last line answers the hook; the comment question is spoken before it; the tag names the series |
| "Valmiki never..." from one failed search | Check the cantos around it and a second translation first |
| The fact sheet's lines copied and chained with "then", "so" | Retell the moment in fresh words: scene, stakes, feeling, payoff (section 6) |
| A fact bent for the story (a swapped term, an added title or number, a moved time or place) | Match each sentence to its fact-sheet line; change the words, never the fact |

---

## 11. Worksheet (copy this into the idea file before `/research`)

The story format (section 0), the same worksheet as slavic. The facts, names and the story itself come
from the fact sheet at `/research`; the old 10-beat worksheet is kept for old videos in
`niches/ramayan/legacy-v2/script-guide.md` section 11.
```
Survives / later source / reconstruction (which is which):
The sourced fact to name on screen (≤8 words, title + caption):
The quote (oath, name, line) or "no quotable line survives":
```

### Example sketch: Kaikeyi (to verify at `/research`)
- Famous moment: Kaikeyi demands Rama's exile and Bharata's crowning.
- The choice and the reason, as far as read on 2026-11-26 (Griffith): Manthara tells her Rama is to
  be made heir (2.7.6) and argues that the king is deceiving her (2.7.7-8). Kaikeyi's first
  response is joy and a gift, which Manthara spurns (2.8.1). Manthara says she fears Rama and that
  Bharata is in danger (2.8.2). Kaikeyi then asks for a plan (2.9.1), and Manthara reminds her of
  the war against Sambara, the story of the two boons (2.9.3).
- To verify: the boons' exact terms, Kaikeyi's joy before Manthara's speech, what Kaikeyi says to
  Dasharatha (2.10-2.11), and how the Ramcharitmanas explains Manthara (the gods' plan?).

---

## 12. Check before you approve the script

- [ ] 10 beats (one paragraph each); 130-160 words; no beat over 22 words; `check-script` estimate (tag included) within 45-75 s.
- [ ] The hook is line 1, a spoken line, not a title; it works as the very first words (no intro before it).
- [ ] One real quote, word for word from the fact sheet (usually the verse where the reason is spoken), or the fact sheet says none survives.
- [ ] A second reversal at the midpoint (beats 5-7).
- [ ] A "you" beat (beats 9-10).
- [ ] The last line closes the loop: it answers the hook; no tag words in the script.
- [ ] The comment question is spoken in the voiceover and is not a yes/no question.
- [ ] Every sentence matched to a fact-sheet line (who, what, when, where); no swapped term, added title or number, moved time or place, or invented feeling.
- [ ] Every later telling is named; no version called wrong; it explains, it doesn't excuse or condemn.
- [ ] Respectful of every figure and tradition; violence in one plain verb; no film references.

---

## 13. After the script

| Step | Command | Gate |
|---|---|---|
| Approve the script | answer the `/draft` prompt, or Studio's Script card | **gate 1: script** |
| Names | Studio's web check runs by itself; review line on the Script card | none |
| Storyboard plan | built automatically after gate 1 | none |
| Art | `/art ideas/ramayan/<slug>.script.md` (sheets, 10 paintings, then 10 clips; ≤1,200 credits) | **gate 2: scenes**, **gate 3: clips** |
| Produce | `/produce storyboards/<slug>.storyboard.json` (fill runs after gate 3; series tune) | **gate 4: preview**, then final → `FinalCut/<NN>-<name>/` |
| Publish kit | `/publish storyboards/<slug>.voiced.storyboard.json` | **gate 5: kit**; you upload |

Titles come from the script's `## Titles` (claim, character, question), under 60 characters. Hashtags `#Ramayana #Ramayan`
plus the characters; never the film's title or cast.
