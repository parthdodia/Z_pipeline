<!-- Pre-v3.0 copy of niches/ramayan/script-guide.md (git HEAD 585bd26), kept for videos made before 2026-12-08 (owner,
2026-12-08: old videos keep the rules they were made under). The skills' legacy-v2.md files read this copy. Do
not change it; the current script-guide.md is for new (v3.0) videos. -->

# Ramayan script guide: "Ramayan: the Why"

How to write a script for the Ramayan series on The Lore Scroll: a short that takes a moment
everyone knows from the Ramayana and gives the reason the text itself gives, usually a character's
choice and the words they used to explain it.

Version 1.0, 2026-11-26, adapted from the lore guide (`niches/lore/script-guide.md`, v1.0). The
short brief and series rules are in [`niche.md`](niche.md); the rules code checks are in
[`config.json`](config.json). If this guide and either of those disagree, the config wins; fix the
guide.

**How to use it:** pick a topic (section 1, ideas in [`ideas/ramayan/backlog.md`](../../ideas/ramayan/backlog.md)),
fill in the worksheet (section 11), run `/research ramayan <slug>` (the lore dossier), then
`/draft ramayan <slug>`. Check the draft against section 12 before you approve it.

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

## 2. The shape of a video

Aim for **about 60-70 seconds**, a little past a minute, so the story has room for one more beat
(owner, 2026-11-26); `check-script` allows 45-75 s in total (config `minSec`/`maxSec`). **There is no intro**:
the video opens on the hook. **The ending** (owner, 2026-12-01): the script's last line(s) are **the ending
the owner picks** from seven options, one in each shape (beat 7), then the voice step adds 1 s of silence
and the fixed tag "This is Ramayan: The Why." over the Ramayan logo video. The script never contains the tag.
**The owner chooses the opening and the ending** on the Script card (three hooks, seven endings).

| Part | Who makes it | Words |
|---|---|---|
| **Hook**: the first words of the video, over its strongest painting (owner picks 1 of 3) | script | 8-16 |
| Pause (a storyboard scene with empty narration, title on screen) | storyboard | 0 |
| **Story beats**: origin → choice → escalation → climax → reframe | script | 105-125 |
| **Ending**: one or two lines in one of the seven shapes (owner picks 1 of 7) | script | 8-25 |
| **Tag**: 1 s pause, Ramayan logo video, "This is Ramayan: The Why." (about 6 s) | automatic | 0 |

**Word budget: about 130-155 words**, hook and ending included (bm_lewis at speed 0.94; config
`wordsPerSecond` 2.6, from the voice samples, to check after the first real voice run). `check-script`'s
estimate, tag included: 130 words ≈ 62 s, 140 ≈ 67 s, 150 ≈ 71 s, 160 ≈ 76 s (75 s is the limit). The extra time over a lore short goes to **the story**: a second escalation step, the other
side's words, or the scene right after the choice. Never to padding or a longer hook.

---

## 3. The beats

Seven beats. Short topics can merge two, but the order never changes and the hook, the choice and
the ending are never cut.

### Beat 1: Hook (one Why question, 16 words or fewer)
- **Always a Why question (owner, 2026-11-30).** The series is "Ramayan: The Why", so every video
  opens with one question that starts with "Why" and ends with "?". `check-script` refuses anything
  else (`format.hookStartsWith`). No statement first, no "Was...?", "Who...?" or "What...?".
- **Job:** a question so interesting the viewer has to stay for the answer. There is no intro: the
  hook is the first thing heard, so it must grab in the first two seconds.
- Name the character in the first five words.
- **What makes a Why compelling** (aim for at least two):
  - **A paradox or contradiction** inside the question: two true things that seem not to fit
    ("Why did King Dasharatha believe one arrow, shot in his youth, would kill him?").
  - **High stakes or a shock word** the viewer did not expect: a killing, a curse, a lie, an exile.
  - **A gap in what everyone knows**: the famous moment plus the reason nobody asks about.
  - **Specific, concrete words** (an arrow, a sound in the dark, golden sandals), not abstractions
    ("his fate", "a big mistake").
  - **Answerable only by this video**: the answer is the reason the source gives, which the verdict
    pays off. Never a question the text cannot answer, and never one that bends a fact to sound bigger.
- Weak: "Why did Dasharatha die in grief?" (everyone already thinks they know: Rama left). Strong: the
  same story asked from the angle nobody expects.
- Picture: open on the strongest painting, never a title card.

### Beat 2: Origin (1-2 sentences, 6-15 words)
- **Job:** who they are, plus the one fact that sets up the choice. Not a biography.

### Beat 3: The choice (1-2 sentences): the heart of the video
- **Job:** whose choice, and the reason **in their own (paraphrased) words**, from the passage the
  dossier quotes. Often it is someone persuading them: say who, and what argument worked.
- Sound like a report of the text: *"Manthara told her..."*, *"Maricha warned him..."*. Never
  *"she must have felt..."*.

### Beat 4: Escalation (2-3 sentences)
- **Job:** two or three concrete steps from the source, each one a step up, each one paintable.
- This is where other versions are named (section 5).

### Beat 5: Climax (1-3 sentences)
- **Job:** the famous moment, told plainly. Deaths and violence: one plain verb, no gore.

### Beat 6: Reframe (a mirrored pair of lines, optional)
- **Job:** what the choice really meant, in two lines built the same way. This is
  interpretation, and it must sound like the narrator's reading.

### Beat 7: The ending (one option in each of the seven shapes; the owner picks one; owner, 2026-12-01)
- **Job:** land the "that's why" in one or two lines (8-25 words, at most `maxEndingWords` 28), then
  the tag follows: "This is Ramayan: The Why."
- **Why options:** the old fixed close ("They will say X. The truth is Y." + "And that's how... began")
  made every video end the same way. Now `/draft` writes **seven endings, one in each shape**
  of the menu below (in its order; owner 2026-12-01: "all the shapes to choose from"), picks the one it recommends (`## Chosen ending`) and ends the narration with it.
  The owner can switch with **Use this** on the Script card; Studio rewrites the close to match.
- **Recommend fresh:** prefer a shape the last two approved videos in this niche did not use (their
  shapes are in their scripts' `## Endings`, at the chosen number), and the shape the story is built
  for (a curse suits *Words come true*, a boon with a gap suits *Irony*).
- **True to the dossier:** every ending is the narrator's reading of facts in the dossier. Quoted words
  only from the dossier; an image only if it is in the story; no new fact, metaphor or motive.
- **Explain, don't excuse or condemn.** Never end on a call to action. A question is allowed only in
  *Question answered*, and only when the next words answer it.
- **Retired:** "They will say X. The truth is Y." (check-script warns) and "And that's how [it] began,
  with [image]." as a default (still fine inside *Last image* or *What it set in motion*, now and then).

**The menu** (examples are illustrations from the series' stories, to check against each dossier):

| Shape | How it works | Example |
|---|---|---|
| **Mirror** | The first moment and the last side by side, built the same way; no comment, the viewer sees the link. | *"In his youth, a father wept for a son he would never see again. At midnight, Dasharatha died calling for his."* |
| **Irony** | One line that turns the character's own choice back on them. | *"Ravana feared every god in heaven. He never thought a man was worth fearing."* |
| **Words come true** | Repeat the curse, boon or warning from earlier (in your words, from the dossier), now fulfilled. | *"'You too will die grieving for a son.' Years later, the words found him."* (only with the curse as the dossier gives it) |
| **Short flip** | The old verdict stripped bare: two short fragments, the remembered version and the reason. No "they will say". | *"Not a broken heart. An old debt."* |
| **What it set in motion** | End on what this moment caused next in the epic; makes the viewer want the next video. | *"So the god of all three worlds was born a prince, in a palace in Ayodhya."* |
| **Last image** | End on one concrete picture from the story, unexplained; strongest when the painting carries it. | *"A hunter's arrow, a bird's cry, and the first verse ever spoken."* |
| **Question answered** | Ask the hook again in two or three words, answer it in one line. Clear; use it sparingly. | *"Why a man? Because a man was the one thing Ravana never asked to be safe from."* |

Script format (`check-script` enforces it: one ending per shape in config `endingShapes`, in its order):
```
## Endings
1. [Mirror] ...
2. [Irony] Ravana feared every god in heaven. He never thought a man was worth fearing.
3. [Words come true] ...
4. [Short flip] ...
5. [What it set in motion] So the god of all three worlds was born a prince, in a palace in Ayodhya.
6. [Last image] ...
7. [Question answered] ...

## Chosen ending
2
```
The narration ends with the chosen ending word for word. All seven must fit the length limit, so any
of them can be picked (`check-script` warns when one would not).

---

## 4. Hook patterns

Every hook is one question that starts with "Why" and ends with "?" (owner, 2026-11-30); 16 words or
fewer; names the character in the first five words.

| Pattern | Shape | Example (topic ideas, unverified) |
|---|---|---|
| The paradox | Why did [character] [act] when [what makes it strange]? | *Why did Kaikeyi, overjoyed at Rama's crowning, demand his exile hours later?* |
| Knew the cost | Why did [character] do it, knowing [cost]? | *Why did Maricha become the golden deer, knowing it would kill him?* |
| The hidden cause | Why did [famous outcome] really begin with [small, concrete thing]? | *Why did King Dasharatha's death begin with a sound in the dark?* |
| The one who pushed | Why did [character] [act], and who talked them into it? | *Why did Ravana take Sita, when his own uncle begged him not to?* |
| The famous detail | Why did [character] [famous detail]? | *Why did Hanuman carry the whole mountain?* |
| Not in Valmiki | Why does everyone believe [detail] Valmiki never wrote? | *Why does everyone believe Ahalya turned to stone?* |

Write three hooks in different patterns at `/draft`, test each against the "what makes a Why
compelling" list in Beat 1, and pick the one a viewer could least answer on their own.

---

## 5. Truth, versions and sources

Every line in the script is one of three kinds, and it must **sound** like its kind.

| Kind | What it is | How it sounds |
|---|---|---|
| **Source** | What Valmiki (or another named primary text) says | Stated plainly; "In Valmiki's telling..." when it helps |
| **Later telling** | Ramcharitmanas, Adhyatma Ramayana, Kamba Ramayanam, a Purana, folk or TV tradition | Named every time: *"In Tulsidas's telling..."*, *"A later tradition says..."* |
| **Interpretation** | The narrator's reading (reframe, verdict, callback) | Clearly a judgement, not a report |

Rules:
- **The why is quoted in the dossier.** The passage where the reason is given is in the lore dossier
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
- **Devices** (use at least the first two): a *not X, but Y* reversal; a mirrored pair; an ending
  that returns to the hook or the opening image; the rule of three for escalation.
- **Banned phrases** (config): lore's list plus "myth busted", "debunk", "the real story", "fake".
  Also avoid: "little did they know", "crazy", "insane", addressing the viewer ("you"), asking for
  likes.
- **Tense:** past tense for the story; the ending may step back into the present for its reading ("Not a broken heart. An old debt.").

### Tell it as a story, true to the source (owner, 2026-11-30)
The dossier gives the facts, not the sentences. A script that copies its lines and links them with
"then" and "so" is a summary; it loses the viewer. Retell each moment the way a storyteller would,
in fresh words, and keep every fact, the order of events and the emotions the text states.
- **Open inside the moment**, let the stakes rise, give each turn its feeling, land the payoff.
- **Use the source's own vivid details**: they are the best story material and they are true (in
  Griffith 1.14.3 the sun withholds its glow and the wind fears to blow while Ravana rages).
- **Change the words, never the facts.** No swapped terms ("heavenly bards" never becomes "heavenly
  weapons"); no added titles, numbers or labels the dossier lacks ("conqueror of the three worlds",
  "seventh avatar"); no moved time, place or order ("the final battle" when the text says the war);
  no invented feelings, motives or speeches. A figure feels what the text says and says only what
  the text has them say, in our words.
- **Fact pass:** before showing the script, match every sentence to its dossier line and check who,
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

- **About 7 paintings per video** (at most 10). Consecutive lines can share one painting.
- **One line ≈ 3-8 seconds on screen.**
- **The key word cues the motion** (gift, boon, sandals, fire, mountain): put it where the camera
  can push in or the light can sweep.
- **Open on the strongest image; the ending may return to an earlier image, now seen differently.**
- **Reuse the cast.** Topics come in clusters (`ideas/ramayan/backlog.md`) that share character
  sheets; a new sheet costs about 20 credits, a scene painting 24-30. Recurring characters who
  change clothes get a neutral sheet plus a wardrobe (`art/README.md`).
- Avoid lines nobody can paint: abstract summaries, lists of places, genealogies.

---

## 9. Annotated example: Kumbhakarna (lore #11, approved 2026-11-22)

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

Its "They will say... The truth is..." verdict is the close this series has retired (2026-12-01):
today it would be one of three ending options, e.g. *Short flip*: "Not the brother who slept. The only
one awake."

The worked example for this series will be its first approved script (planned: `kaikeyi-exile`).
Add it here once approved.

---

## 10. Common mistakes

| Mistake | Fix |
|---|---|
| Guessing what a character felt | Use only the reason the text gives; quote it in the dossier |
| Retelling the famous story at length | One line in the climax; spend the words on the reason |
| A later telling told as Valmiki | Name it: "In Tulsidas's telling..." |
| Calling a version a myth or wrong | Say where it comes from instead |
| Ending that excuses or condemns | Say what the choice was, not whether it was right |
| Too many names | Roles for minor figures |
| Ending on an open question or "follow for more" | End on the chosen ending; the tag names the series |
| Every video ends the same way ("They will say...", "And that's how... began") | Seven endings, one per shape; recommend one the last two videos didn't use |
| "Valmiki never..." from one failed search | Check the cantos around it and a second translation first |
| The dossier's lines copied and chained with "then", "so" | Retell the moment in fresh words: scene, stakes, feeling, payoff (section 6) |
| A fact bent for the story (a swapped term, an added title or number, a moved time or place) | Match each sentence to its dossier line; change the words, never the fact |

---

## 11. Worksheet (copy this into the idea file before `/research`)

```
Figure:
Mythology and source text (with section):
Everyone knows (the famous moment):
The choice (who decided what):
The reason nobody knows:
Who gives that reason in the text (speech or narration, ref):
Who persuaded them, and with what argument (if anyone):
Why it changes how you see them (the turn):
Other versions (named: Ramcharitmanas, TV, folk) and how they differ:
Named figures (max 4) and their roles:
Names to check with /pronounce (not yet in pronunciations.json):
Hook ideas (3 patterns, ≤16 words each):
  1.
  2.
  3.
Beats:
  Origin:
  Choice:
  Escalation (2-3 paintable events):
  Climax:
  Reframe (mirrored pair, optional):
Ending ideas (one per shape: Mirror, Irony, Words come true, Short flip,
  What it set in motion, Last image, Question answered; I pick one at the script):
  1. [shape]
  2. [shape]
  3. [shape]
Paintings (up to 10) and which one the ending returns to:
Cluster and character sheets (existing / new):
(Lines marked "to verify" are leads for /research: the dossier checks them against the text.)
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

- [ ] Hook is one Why question ending in "?", 16 words or fewer, naming the character; it has a paradox, high stakes or a gap nobody asks about, and the video answers it.
- [ ] The reason in beat 3 traces to a quoted passage in the approved dossier.
- [ ] Reads as a story told in fresh words, not the dossier's lines in a row; it keeps the source's vivid details and the emotions it states.
- [ ] Fact pass done: every sentence matches its dossier line (who, what, when, where); no swapped term, added title or number, moved time or place, or invented feeling.
- [ ] About 130-155 words; `check-script` estimate (tag included) about 62-73 s (45-75 s allowed).
- [ ] Seven endings, one in each shape; the chosen one is the narration's last words; each is true to the dossier (no new fact, image or motive); no tag words in the script.
- [ ] The hook works as the very first words (no intro before it).
- [ ] Every later telling is named; interpretations sound like interpretations; no version called wrong.
- [ ] The ending explains, it doesn't excuse or condemn; not the retired "They will say X. The truth is Y."
- [ ] At least one reversal or mirrored pair; the ending returns to the hook or the opening image.
- [ ] No sentence over 22 words; no banned phrases; no "you"; no call to action.
- [ ] Respectful of every figure and tradition; violence in one plain verb; no film references.
- [ ] At most four named figures; every new name sent to `/pronounce`.
- [ ] Up to 10 paintings, reusing the cluster's character sheets where possible.

---

## 13. After the script

| Step | Command | Gate |
|---|---|---|
| Names | `/pronounce` (or Studio Names) | every name approved or as-written |
| Approve the script | answer the `/draft` prompt | **your OK** |
| Storyboard plan | `/storyboard ideas/ramayan/<slug>.script.md` | **your OK** |
| Art | `/art ideas/ramayan/<slug>.script.md`, then `/storyboard fill` | sheets, paintings, your OK each |
| Produce | `/produce storyboards/<slug>.storyboard.json` (score style `hindu`) | **preview OK**, then final → `FinalCut/<NN>-<name>/` |
| Publish kit | `/publish storyboards/<slug>.voiced.storyboard.json` | you upload |

Titles follow the hook: a "Why did...?" question under 60 characters. Hashtags `#Ramayana #Ramayan`
plus the characters; never the film's title or cast.
