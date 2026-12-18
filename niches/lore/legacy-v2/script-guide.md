<!-- Pre-v3.0 copy of niches/lore/script-guide.md (git HEAD 585bd26), kept for videos made before 2026-12-08 (owner,
2026-12-08: old videos keep the rules they were made under). The skills' legacy-v2.md files read this copy. Do
not change it; the current script-guide.md is for new (v3.0) videos. -->

# Lore script guide: "Every myth hides a reason"

How to write a script for The Lore Scroll: a short that takes a figure everyone knows and gives
the reason almost nobody knows. Built from the channel's best shorts (Medusa, Fenrir,
Jörmungandr, Odin) and the approved Kumbhakarna script (video #11).

Version 1.0, 2026-11-23. The short brief is in [`niche.md`](niche.md) ("Script blueprint"); the
rules code checks are in [`config.json`](config.json). If this guide and either of those disagree,
the config wins; fix the guide.

**How to use it:** pick a topic (section 1, ideas in [`ideas/lore/backlog.md`](../../ideas/lore/backlog.md)),
fill in the worksheet (section 11), then run `/draft lore "<idea>"`. Check the draft against
section 12 before you approve it.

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
| Paintable | Can it be told in up to 10 pictures with one main character? | It needs a cast of five or a long backstory |

A topic needs all five. "Turn" is the one most often missing: *Achilles' heel came from a later
poet* is a fact; *the gods punished Fenrir before he did anything* is a turn.

---

## 2. The shape of a video

Every lore short runs **35-70 seconds** (config `minSec`/`maxSec`; the limit was 59 s until 2026-11-24). The intro and outro are added
automatically by the voice step; the script never contains their words.

| Time (Kumbhakarna, made at speed 1.15 with 0.5 s pauses) | Part | Who makes it | Words |
|---|---|---|---|
| 0.0-2.1 s | **Intro**: question-mark video, "Have you ever wondered why?", 0.4 s pause | automatic | 0 |
| 2.1-7.7 s | **Hook** | script | 8-16 |
| 7.7-8.9 s | Pause (about 1.2 s; a storyboard scene with empty narration, title on screen) | storyboard | 0 |
| 8.9-49.0 s | **Story beats**: origin → choice → escalation → climax → reframe | script | 60-75 |
| 49.0-54.1 s… | **Ending** (owner picks 1 of 7; before 2026-12-01 the verdict + moral) | script | 8-25 |
| last 5.1 s | **Outro**: 1.0 s pause, logo, "Every myth hides a reason, and every reason tells a story." | automatic | 0 |

**Word budget: 90-135 words of narration** in total, hook included. The voice is af_nicole at speed
1.2 (from 2026-11-24). At the old speed 1.15 it spoke about 2.4-2.5 words a second (config
`wordsPerSecond` 2.4, which also covers scene padding); 1.2 should be about 4% faster, not yet
measured. Intro plus outro take about 7.4 s (0.4 s pauses). At 1.15, Kumbhakarna: 97 words, 54.1 s;
Pandora: 98 words, 51.9 s. The `check-script` estimate reaches 70 s at about 135-140 words and warns
above that; ~100 words gives a video of about 50 s.

---

## 3. The beats

Seven beats. Short topics can merge two, but the order never changes and the hook and the ending
are never cut. **The owner picks the opening and the ending** (owner, 2026-12-01): three hooks and
seven endings (one per shape) on the Script card.

### Beat 1: Hook (1 sentence, 16 words or fewer)
- **Job:** set the common belief against a contradiction, as a question or a two-part contrast.
- It follows "Have you ever wondered why?", so it can start with "Why …" and read as the
  completion of that question. Don't repeat "wondered".
- Name the figure in the hook. The viewer must know who this is about in the first two seconds.
- Picture: open on the strongest painting, never a title card.
- Kumbhakarna: *"Why Kumbhakarna told Ravana he was wrong, then fought for him anyway?"* (12 words)
- Fenrir (the channel's original): *"…why Fenrir is remembered as a monster destined to destroy the
  gods, yet he was punished before he ever committed a crime?"* (too long by today's rule, but the
  shape is right: belief, *yet*, contradiction).

### Beat 2: Origin (1-2 sentences, 6-15 words)
- **Job:** who they are, plus the one fact that sets up everything else. Not a biography.
- Kumbhakarna: *"Kumbhakarna's hunger frightened even the gods."* (6 words; that hunger is why the
  gods interfere with his boon.)
- Fenrir: *"Fenrir was born to Loki, and a prophecy followed him from the moment he opened his eyes."*

### Beat 3: The choice (1-2 sentences)
- **Job:** someone decides something, and the **motive** is the point of the whole video.
  Usually it's not the main figure deciding: the gods, a king, a brother.
- Kumbhakarna: *"When Brahma offered him a boon, Saraswati entered his mouth."* (the gods choose
  his words for him)
- Fenrir: *"The gods did not wait for Fenrir to become a threat. They feared what he might
  become. So they chose to bind him."*

### Beat 4: Escalation (2-3 sentences)
- **Job:** two or three concrete events from the source, each one a step up. Concrete means
  something you could paint: a chain, a word spoken, a door, a jar.
- This is where versions are labelled (section 5). Kumbhakarna: *"A later telling says he meant
  Indrasana, Indra's throne, but said Nidrasana, a bed for sleep. Another passage calls it a
  curse: six months asleep, one day awake."*

### Beat 5: Climax (1-3 sentences)
- **Job:** the famous moment, told plainly. No adjectives piled on; the event carries itself.
- Kumbhakarna: *"When war came, Ravana needed him. He repeated the advice Ravana had ignored.
  Then he fought for his brother, and fell to Rama."*
- Deaths and violence: one plain verb ("fell to Rama", "closed his jaws"). No gore in words or
  pictures.

### Beat 6: Reframe (a mirrored pair of lines)
- **Job:** say what it really meant, using two lines built the same way.
- Fenrir: *"From that moment on, Fenrir was no longer a child of prophecy. He was a prisoner."* /
  *"The gods did not wait for him to destroy the world. They destroyed his trust first."*
- This beat is interpretation. It's allowed, but it must sound like the narrator's reading, not a
  quoted fact (section 5).

### Beat 7: The ending (one option in each of the seven shapes; the owner picks one; owner, 2026-12-01)
- **Job:** the world's version against the truth, landed in one or two lines (8-25 words, at most
  `maxEndingWords` 25) that work as a caption on their own. Then the outro follows.
- **Why options:** the old fixed close ("They will say X. The truth is Y." plus a moral) made Pandora,
  Arachne, Sleipnir and Kumbhakarna end the same way. Now `/draft` writes **seven endings, one in
  each shape** of the menu below (in its order), recommends one (`## Chosen ending`) and ends the narration with
  it. The owner switches with **Use this** on the Script card; Studio rewrites the close to match.
- **Recommend fresh:** prefer a shape the last two approved lore videos did not use, and the shape the
  story is built for (a prophecy suits *Words come true*, a punished boast suits *Irony*).
- **True to the sources:** every ending is the narrator's reading of facts in the dossier (or the
  script's Sources). Quoted words only from the source; no new fact, image or motive.
- Reconsider, never mock. Never end on a call to action. A question only in *Question answered*, and
  only when the next words answer it.
- **Retired:** "They will say X. The truth is Y." (check-script warns) and the separate moral (an ending
  that works as a caption does that job). The old verdict still works as a *Short flip*, cut to its bones.

**The menu** (examples are illustrations from the channel's stories, to check against each video's sources):

| Shape | How it works | Example |
|---|---|---|
| **Mirror** | The first moment and the last side by side, built the same way; no comment. | Arachne: *"She wove the gods at their worst. Now she weaves forever."* |
| **Irony** | One line that turns the choice back on the one who made it. | Pandora: *"Zeus sent her as a gift. She was the price."* |
| **Words come true** | Repeat the prophecy, curse, oath or warning from earlier (in your words, from the source), now fulfilled. | Achilles: *"Two fates, his mother told him. He chose the short one."* |
| **Short flip** | The remembered version and the reason as two short fragments. No "they will say". | Pandora: *"Not curiosity. Zeus's price."* |
| **What it set in motion** | End on what this moment caused next in the myth. | Sleipnir: *"And the eight-legged foal became Odin's own horse."* |
| **Last image** | One concrete picture from the story, unexplained; the painting carries it. | Arachne: *"A thread, a web, and a weaver who never stopped."* |
| **Question answered** | Ask the hook again in two or three words, answer it in one line. Use it sparingly. | Minotaur: *"Why a monster? Because a king kept what he had promised to a god."* |

Script format (`check-script` enforces it: one ending per shape in config `endingShapes`, in its order):
```
## Endings
1. [Mirror] ...
2. [Irony] Zeus sent her as a gift. She was the price.
3. [Words come true] ...
4. [Short flip] Not curiosity. Zeus's price.
5. [What it set in motion] ...
6. [Last image] A jar, a lid, and hope still inside.
7. [Question answered] ...

## Chosen ending
4
```
The narration ends with the chosen ending word for word. All seven must fit the length limit, so any
of them can be picked (`check-script` warns when one would not).

---

## 4. Hook patterns

All within 16 words; all name the figure.

| Pattern | Shape | Example |
|---|---|---|
| Why + contradiction | Why [figure] [did A], then/yet [B]? | *Why Kumbhakarna told Ravana he was wrong, then fought for him anyway?* |
| Why + the famous detail | Why does [figure] have/do [famous thing]? | *Why does Odin's horse have eight legs?* |
| Remembered vs was | [Figure] is remembered for A. [He/She] was B. | *Kumbhakarna is remembered for sleeping. He was the only one awake.* |
| Before the crime | Why was [figure] punished before [doing anything]? | *Why was Fenrir chained before he ever did harm?* |
| The wrong object | It was never [the famous thing]. | *Why was Pandora made, and why was it never a box?* |
| Who really decided | [Famous result]. But who chose it? | *Kumbhakarna asked for sleep. But who chose the word?* |

Write three hooks in different patterns at `/draft`; pick the one with the sharpest contrast.

---

## 5. Truth, versions and sources

Every line in the script is one of three kinds, and it must **sound** like its kind.

| Kind | What it is | How it sounds | Example |
|---|---|---|---|
| **Source** | What the primary text says | Stated plainly; name the text when it helps | *"When Brahma offered him a boon, Saraswati entered his mouth."* |
| **Later tradition** | A retelling, a later poet, a popular version | Labelled every time | *"A later telling says…"*, *"A Roman poet added…"*, *"Another passage calls it…"* |
| **Interpretation** | The narrator's reading (reframe, ending) | Clearly a judgement, not a report | *"The truth is, he was the only one awake."*, *"Perhaps…"*, *"Read another way…"* |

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
  - A mirrored pair (beat 6).
  - A callback: the ending reuses a word or image from the hook or origin.
  - The rule of three for escalation (chains, tighter chains, Gleipnir).
- **Banned phrases** (config): "in today's video", "let's dive in", "game-changer", "delve",
  "you won't believe", "smash that like button". Also avoid: "little did they know", "but here's
  the thing", "crazy", "insane", "literally", addressing the viewer ("you"), and asking for likes.
- **Tense:** past tense for the story; the ending may step into the present for its reading
  ("Not curiosity. Zeus's price.").

### Tell it as a story, true to the source (owner, 2026-11-30)
The dossier gives the facts, not the sentences. A script that copies its lines (or the
translation's wording) and links them with "then" and "so" is a summary; it loses the viewer.
Retell each moment the way a storyteller would, in fresh words, and keep every fact, the order of
events and the emotions the text states.
- **Open inside the moment**, let the stakes rise, give each turn its feeling, land the payoff.
- **Use the source's own vivid details**: they are the best story material and they are true.
- **Change the words, never the facts.** No swapped terms, no added titles, numbers or labels the
  dossier lacks, no moved time, place or order, no invented feelings, motives or speeches. A figure
  feels what the text says and says only what the text has them say, in our words.
- **Fact pass:** before showing the script, match every sentence to its dossier line and check who,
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

- **About 7 paintings per video** (Kumbhakarna: 7 scene paintings for 13 scenes). Consecutive
  lines can share one painting with one continuous camera move.
- **One line ≈ 3-8 seconds on screen.** A 16-word line holds a painting about 8 s
  (Kumbhakarna's wrong-word line: 8.2 s); a 6-word line about 3 s.
- **The key word cues the motion.** Put the word that matters (hunger, mouth, curse, awake) where
  the camera can push in, the light can sweep, or the fire can flicker on it.
- **Open on the strongest image; the ending may return to earlier images, now seen differently.**
  Kumbhakarna's verdict puts "slept" over the sleep painting and "awake" over the council
  painting where he told Ravana the truth.
- **One main character per video**, with a character sheet. Supporting characters never resemble
  the main one and complement his or her colours (`art/README.md`). Each new figure costs a
  sheet (about 20 credits) plus scene paintings (24-30 credits each).
- Avoid lines nobody can paint: abstract summaries ("this changed everything"), lists of
  places, long genealogies.

---

## 9. Annotated example: Kumbhakarna (#11, approved 2026-11-22)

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
- (2026-12-01) Today this would be one of three ending options; its verdict as a *Short flip*:
  "Not the brother who slept. The only one awake."

---

## 10. Common mistakes

| Mistake | Fix |
|---|---|
| Retelling the famous story at length | Give it one line in the climax; spend the words on the reason |
| Hook doesn't name the figure | Put the name in the first five words |
| Hook over 16 words | Cut the setup; keep belief and contradiction |
| A later version told as scripture | Label it: "a later telling says" |
| Interpretation told as fact | Move it to the reframe or ending and make it sound like a reading |
| Too many names | Replace minor names with roles ("his brother", "the king") |
| Ending on an open question or "follow for more" | End on the chosen ending; the outro follows |
| Every video ends the same way ("They will say... The truth is...") | Seven endings, one per shape; recommend one the last two videos didn't use |
| Over 105 words | Cut escalation first, never the hook or the ending |
| A line nobody can paint | Replace it with a concrete moment from the source |
| The dossier's lines copied and chained with "then", "so" | Retell the moment in fresh words: scene, stakes, feeling, payoff (section 6) |
| A fact bent for the story (a swapped term, an added title or number, a moved time or place) | Match each sentence to its dossier line; change the words, never the fact |

---

## 11. Worksheet (copy this into the idea file before `/draft`)

```
Figure:
Mythology and source text (with section):
Everyone knows (the famous image):
The reason nobody knows:
Why it changes how you see them (the turn):
Versions that disagree (and which is older):
Named figures (max 4) and their roles:
Non-English names to check with /pronounce:
Hook ideas (3 patterns, ≤16 words each):
  1.
  2.
  3.
Beats:
  Origin:
  Choice (who decides, and why):
  Escalation (2-3 paintable events):
  Climax:
  Reframe (mirrored pair, optional):
Ending ideas (one per shape: Mirror, Irony, Words come true, Short flip,
  What it set in motion, Last image, Question answered; I pick one at the script):
  1. [shape]
  2. [shape]
  3. [shape]
Paintings (up to 10) and which ones the ending returns to:
(Lines marked "to verify" are leads for /research: the lore dossier checks them against the primary text
before the script is written.)
Character sheets needed (new / existing):
```

The idea file `ideas/lore/<slug>.md` needs at least: topic, who it's for, the one point to
remember (see `kumbhakarna-loyalty.md`). The worksheet can sit below those lines.

---

## 12. Check before you approve the script

- [ ] Names the figure in the hook; hook is 16 words or fewer.
- [ ] 90-135 words in total; `check-script` estimate is within 35-70 s.
- [ ] No intro or outro words in the narration.
- [ ] Every factual line traces to a source listed under `## Sources`, opened in this session.
- [ ] Reads as a story told in fresh words, not the dossier's lines in a row; it keeps the source's vivid details and the emotions it states.
- [ ] Fact pass done: every sentence matches its dossier line (who, what, when, where); no swapped term, added title or number, moved time or place, or invented feeling.
- [ ] Every later version is labelled; interpretations sound like interpretations.
- [ ] Seven endings, one in each shape; the chosen one is the narration's last words; each is true to the sources; not the retired "They will say X. The truth is Y."
- [ ] At least one reversal or mirrored pair; the ending calls back to the hook or origin.
- [ ] No sentence over 22 words; no banned phrases; no "you"; no call to action.
- [ ] Respectful of every god and tradition; violence told in one plain verb.
- [ ] At most four named figures; every non-English name sent to `/pronounce`.
- [ ] You can picture up to 10 paintings, and the ending can return to earlier ones.

---

## 13. After the script

| Step | Command | Gate |
|---|---|---|
| Names | `/pronounce` (word-only tests; you pick, you approve) | every name approved or as-written |
| Approve the script | answer the `/draft` prompt | **your OK** |
| Art | `/art ideas/lore/<slug>.script.md` | sheets, then paintings, your OK each |
| Storyboard | `/storyboard ideas/lore/<slug>.script.md` | **your OK** |
| Produce | `/produce storyboards/<slug>.storyboard.json` | **preview OK**, then final → `FinalCut/<NN>-<name>/` |
| Publish kit | `/publish storyboards/<slug>.voiced.storyboard.json` | you upload |

Titles for upload follow the hook: a "Why …?" question, under 60 characters (#11: *"Why did
Kumbhakarna fight for Ravana anyway?"*). The description follows the channel format in
`FinalCut/11-kumbhakarna-loyalty/upload-details.txt`.
