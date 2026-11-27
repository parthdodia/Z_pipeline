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

Every short runs **35-70 seconds** (config `minSec`/`maxSec`). The intro is added automatically by
the voice step; the script never contains its words. **There is no outro for now** (owner,
2026-11-26): the video ends on the last story line.

| Part | Who makes it | Words |
|---|---|---|
| **Intro**: lore's question-mark video, "Have you ever wondered why?", 0.4 s pause (about 2.1 s) | automatic | 0 |
| **Hook** | script | 8-16 |
| Pause (a storyboard scene with empty narration, title on screen) | storyboard | 0 |
| **Story beats**: origin → choice → escalation → climax → reframe | script | 60-85 |
| **Verdict + moral** (the last thing heard) | script | 15-20 |

**Word budget: about 90-135 words**, hook included (af_nicole at speed 1.2; config
`wordsPerSecond` 2.4). With no outro there are about 5 seconds to spare compared with lore, but
the `check-script` estimate is the judge: keep it inside 35-70 s.

---

## 3. The beats

Eight beats. Short topics can merge two, but the order never changes and the hook, the choice and
the verdict are never cut.

### Beat 1: Hook (1 sentence, 16 words or fewer)
- **Job:** set the famous moment against the question nobody asks. It follows "Have you ever
  wondered why?", so it can start "Why ...". Don't repeat "wondered".
- Name the character in the first five words.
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

### Beat 7: Verdict (2 sentences: "They will say X. The truth is Y.")
- **Job:** the remembered version against the reason. X is how the character is remembered; Y is
  what the text shows. Y echoes or flips a word from X.
- **Explain, don't excuse:** *"The truth is, she was persuaded"* is fine. *"The truth is, she was
  innocent"* is a judgment the text doesn't make.

### Beat 8: Moral (1 line, optional)
- One sentence that works as a caption on its own, about people, not only the story. With no
  outro, the verdict or the moral is the last thing heard: make it land. Never end on a question
  or a call to action.

---

## 4. Hook patterns

All 16 words or fewer; all name the character.

| Pattern | Shape | Example (topic ideas, unverified) |
|---|---|---|
| Why + the choice | Why did [character] [famous act]? | *Why did Kaikeyi demand Rama's exile?* |
| First, then | [Character] was [A] at first. Why [B]? | *Kaikeyi was overjoyed at first. Why did she demand the exile?* |
| Knew it | Why did [character] do it, knowing [cost]? | *Why did Maricha become the golden deer, knowing it would kill him?* |
| Who talked them into it | [Famous act]. But who talked [them] into it? | *Ravana took Sita. But who talked him into it?* |
| Why + the famous detail | Why does/did [character] [famous detail]? | *Why did Hanuman carry the whole mountain?* |
| Never in Valmiki | Was [famous detail] really in the Ramayana? | *Was Ahalya really turned to stone?* |

Write three hooks in different patterns at `/draft`; pick the one with the sharpest contrast.

---

## 5. Truth, versions and sources

Every line in the script is one of three kinds, and it must **sound** like its kind.

| Kind | What it is | How it sounds |
|---|---|---|
| **Source** | What Valmiki (or another named primary text) says | Stated plainly; "In Valmiki's telling..." when it helps |
| **Later telling** | Ramcharitmanas, Adhyatma Ramayana, Kamba Ramayanam, a Purana, folk or TV tradition | Named every time: *"In Tulsidas's telling..."*, *"A later tradition says..."* |
| **Interpretation** | The narrator's reading (reframe, verdict, moral) | Clearly a judgement, not a report |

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
- **Devices** (use at least the first two): a *not X, but Y* reversal; a mirrored pair; a callback
  from the verdict to the hook; the rule of three for escalation.
- **Banned phrases** (config): lore's list plus "myth busted", "debunk", "the real story", "fake".
  Also avoid: "little did they know", "crazy", "insane", addressing the viewer ("you"), asking for
  likes.
- **Tense:** past tense for the story; present tense only for "they will say" and the moral.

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
- **Open on the strongest image; the verdict returns to earlier images, now seen differently.**
- **Reuse the cast.** Topics come in clusters (`ideas/ramayan/backlog.md`) that share character
  sheets; a new sheet costs about 20 credits, a scene painting 24-30. Recurring characters who
  change clothes get a neutral sheet plus a wardrobe (`art/README.md`).
- Avoid lines nobody can paint: abstract summaries, lists of places, genealogies.

---

## 9. Annotated example: Kumbhakarna (lore #11, approved 2026-11-22)

The channel's first Ramayana choice video, made in the lore niche before this series existed (so it
has lore's outro). It shows the shape this series uses: a choice, a reason, a verdict that flips the
famous word. 97 words, 54.1 s final.

| # | Line | Beat | Kind |
|---|---|---|---|
| 1 | Why Kumbhakarna told Ravana he was wrong, then fought for him anyway? | Hook | (question) |
| 2 | Kumbhakarna's hunger frightened even the gods. | Origin | Source |
| 3 | When Brahma offered him a boon, Saraswati entered his mouth. | Choice | Source |
| 4 | A later telling says he meant Indrasana, Indra's throne, but said Nidrasana, a bed for sleep. | Escalation | **Later tradition, labelled** |
| 5 | Another passage calls it a curse: six months asleep, one day awake. | Escalation | Source, second version |
| 6-8 | When war came, Ravana needed him. He repeated the advice Ravana had ignored. Then he fought for his brother, and fell to Rama. | Climax | Source |
| 9 | They will say he was the brother who slept. The truth is, he was the only one awake. | Verdict + moral | Interpretation |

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
| Verdict that excuses or condemns | Say what the choice was, not whether it was right |
| Too many names | Roles for minor figures |
| Ending on a question or "follow for more" | End on the verdict or moral |
| "Valmiki never..." from one failed search | Check the cantos around it and a second translation first |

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
  Verdict: They will say ______. The truth is ______.
  Moral (optional):
Paintings (up to 10) and which ones the verdict returns to:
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

- [ ] Names the character in the hook; hook is 16 words or fewer.
- [ ] The reason in beat 3 traces to a quoted passage in the approved dossier.
- [ ] 90-135 words in total; `check-script` estimate is within 35-70 s.
- [ ] No intro words in the narration.
- [ ] Every later telling is named; interpretations sound like interpretations; no version called wrong.
- [ ] Has a verdict: "They will say X. The truth is Y." It explains, it doesn't excuse or condemn.
- [ ] At least one reversal or mirrored pair; the verdict calls back to the hook or origin.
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
