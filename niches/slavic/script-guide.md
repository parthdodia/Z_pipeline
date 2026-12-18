# Slavic script guide: "the dark original behind a familiar name"

> **Pipeline v3.1 (owner, 2026-12-16): the retention rules win for new videos.** 45-55 s (the niche config's `wordsMin`-`wordsMax`; a long cut up to 60 s only for a second reversal), present tense, a hook of at most 12 words, a re-hook in paragraph 2, a reversal by the middle, a send line in the payoff, the loop, a `## Screen hook` and the Notes lines `Re-hook`, `Reversal`, `Send`, `Loop` (`.claude/skills/draft/SKILL.md`, `docs/prd-retention-v3.1.md`). Where this guide gives other lengths or tenses, they are for videos made before.

**Version 4.0, 2026-12-10: the story format (section 0) is the standard for new scripts.** Before it, version 3.0, 2026-12-08: **the 10-beat format** (lore's guide, section 2, with the Maricha example) is the
standard for every new script here; the nine-beat template of 2026-12-06 (section 3c) is kept as a story and
voice reference. Version 1.1, 2026-12-06; version 1.0, 2026-12-05. **Lore's guide applies in full**
(`niches/lore/script-guide.md`: the formula, the 10-beat format, hook patterns, truth and versions, writing for
the ear, tone, writing for the pictures, the worksheet and the checklist). This file lists only what differs.
If this guide and `config.json` disagree, the config wins; fix the guide.

## 0. The story format (owner, 2026-12-10): the standard for new scripts
**This replaces the 10-beat format and the nine-beat template for new scripts in this niche** (config
`format.style` `"story"`; `/draft` step 4 has the rules; `check-script` checks them). The owner's brief:
*a story from the facts that were recorded or are true.* The first uploads (Baba Yaga, Aos Si, Chernobog)
explained a legend; the viewers left. Sections 1-3c and 12 below still give the niche's truth rules and voice
details, but wherever they ask for beats, a "you" beat, a spoken comment question, a frame of mirrored "you"
lines or "the tale never says" as an ending, this section wins.

- **Open on the strangest true moment**, with a person and a danger. Not a question about the legend, not the
  being's famous image as a description.
- **Tell what happened, in order.** A named person in trouble within the first two paragraphs; something new
  every two or three lines; past tense; plain verbs; short sentences.
- **A belief or a god with no single tale** (Leshy, Domovoy, Chernobog): tell the one recorded event, rite or
  encounter the fact sheet gives as a scene with people in it (the feast where the bowl goes round; the
  traveller led astray), never a list of what the being does. If the fact sheet has no such scene, `/research`
  should find one before the script; say so rather than writing a list.
- **No footnotes in the voice** ("according to", "one record adds", "in Yeats's book", "a priest writes").
  A reconstruction is still called one, in a few words ("Scholars rebuilt the rest, centuries later.").
- **No questions to the viewer** and no comment question in the voice. The kit carries the comment question.
- **The ending pays off the hook** with what the source says happened: the outcome, the irony, the last image.
  Never "the tale never says" as the last line.
- **The loop (owner, 2026-12-10): the last line leads back into the first.** Shorts replay at once, so the final
  words must run straight into the hook with no seam: either a last sentence left open that the hook completes
  ("Better to feed him than to follow him. Because deep in the forest, now and then," → "A lost traveller sees his
  friend among the trees..."), or a last line that returns to the hook's image so the replay feels like the next
  beat. Read the last line and the first line aloud, one after the other: they must sound like one sentence or two
  that belong together. The loop line is still true: it rests on the fact sheet like every other line.
- **No intro or outro** (config has no `bookends`): the hook is the first sound, the loop line the last.
- One paragraph per scene (one painting, one clip), 6-10 paragraphs, 130-190 words.

**The model** (the Baba Yaga facts, retold in this format; compare section 3c's model, the old style):
> A girl was sent to ask a cannibal witch for fire. She came home carrying a skull.
>
> The fires had gone out in her stepmother's house, and her stepsisters pushed her into the forest to fetch more.
>
> A hut on hens' legs. A fence of human bones, skulls on top.
>
> Baba Yaga named the price: work, or be eaten for supper.
>
> Pick every black grain out of the wheat. Clean the poppy seeds, one by one.
>
> But in Vasilissa's pocket was a tiny wooden doll, her dead mother's gift. And the doll did the work.
>
> She asked the witch about the riders she'd seen. Never about the three pairs of hands that served her. Had
> she asked, the hands would have seized her too.
>
> "How did you do it?" "My mother's blessing."
>
> The witch threw her out, and gave her a skull with burning eyes: fire for the stepsisters.
>
> Her stepmother had hoped the witch would eat her. By morning, the stepmother and her daughters were ashes.

## 1. The formula here
> **A famous name + what the sources actually say + one line people can quote.**

In lore the turn is usually a hidden reason. Here it is often the source itself: the famous story is
younger than the name (Veles, Chernobog), the god survived only as a habit (Mokosh), the cute fairy
replaced a feared one (Aos Si), the villain was a test (Baba Yaga). Every video must work alone.

## 2. Shape and word budget
intro (automatic) → the 10 beats (lore's guide, section 2) → outro (automatic). 130-160 words, about 48-56 s
(config `wordsMin`/`wordsMax`; `maxSec` stays 180, the Shorts and Reels ceiling). The four approved rewrites
that proved the format here: Veles (a lecture), Mokosh (an absence), Domovoy (a warm one), and Maricha (a story).

## 3. Beats that change
- **Hook (beat 1):** the strangest true line, spoken; names the being in the first words where it can.
- **The sourced fact (beat 6, evidence):** the source's own detail; the source line goes on screen (the source
  card), not in the voice ("a treaty from the year 971" may be spoken, because the date is the evidence).
- **The quote:** a surviving oath, name or line, word for word. Mokosh has none: no quote beat, the script
  carries `no-quote-survives`, and the fact sheet says so.
- **The reconstruction (beats 5-7, the second reversal):** in Veles, Mokosh and Chernobog the turn is often what
  survives against what was rebuilt; the word "scholars" or "reconstruction" is spoken there; scholar names and
  years stay on the source card.
- **The comment question is spoken** (v3.0, as in every niche), in beats 9-10; it asks for a story.

## 3b. Voice: the narrator's frame, the dossier's facts (owner, 2026-12-06)
The owner's model is the corrected Baba Yaga script from the test plan: its **narration style**, with
**every fact from the fact sheet** (`/draft`'s fact pass still names a fact-sheet line for each
sentence). This section overrides lore's "no 'you'" rule, for this niche only.
- **A question first, then the picture.** The hook is a question naming the being (it answers the intro's
  "Have you ever wondered why?"); the next line is the being's famous image, stated plainly ("Why did Baba
  Yaga threaten to eat a girl, then send her home with fire? She lives in a hut on hens' legs, behind a
  fence of human bones.").
- **A frame in the first lines, paid off at the end.** Two short, mirrored lines set up the two sides of the
  being ("Meet her wrong, and she eats you. Meet her right, and she hands you what you came for."), and the ending
  returns to them. The frame is the narrator's reading: it must sound like one and rest on the dossier.
- **"You" is allowed** to put the viewer at the door ("she eats you"), and the "you" beat (9-10) turns the
  story to the viewer. Never a call to action.
- **Rhythm:** short fragments for lists and turning points ("Black grains picked from the wheat. Poppy
  seeds cleaned one by one."); a long sentence only to carry the action; still at most 22 words.
- **Keep the tale's own engine.** The detail that makes the tale work (the doll, the blessing, the silence
  about the hands) stays in, even when the plan's draft left it out: it is the source's best story material.
- **The last line** closes the loop the hook opened, in this voice. A reading ("was never simply evil") is fine
  when it sounds like the narrator's; where the text gives no reason, say so ("The tale never says why")
  rather than inventing one.
- **Facts never bend for the style:** who did the work, who sent her, why the fire was given, what burned.
  The plan's draft lines are leads; where they and the dossier disagree, the dossier wins.

## 3c. The nine-beat template (owner, 2026-12-06; now a reference)
*Written in the old format: kept as a story and voice reference, not a format reference. New scripts use the
10 beats.* Before v3.0 every script in this niche followed this shape and this voice. The model is
`ideas/slavic/baba-yaga.script.md` (narration below): copy its **shape, rhythm and tone**, never its
words or facts. Each beat's facts come from the video's own fact sheet.

| # | Beat | Job | Length | Model (Baba Yaga) |
|---|---|---|---|---|
| 1 | **Hook** | a question naming the being, setting its two sides against each other; answers the intro's "Have you ever wondered why?" | ≤16 words | *Why did Baba Yaga threaten to eat a girl, then send her home with fire?* |
| 2 | **The picture** | the famous image, stated plainly; the first painting | 1 sentence | *She lives in a hut on hens' legs, behind a fence of human bones.* |
| 3 | **The frame** | two short mirrored lines with "you", the narrator's reading of the two sides | 2 sentences | *Meet her wrong, and she eats you. Meet her right, and she hands you what you came for.* |
| 4 | **Into the source** | name the tale or record and open inside its scene: who, where, what is at stake | 1-2 sentences | *In the tale of Vasilissa the Beautiful, the fires go out in a jealous house. Her stepsisters push her into the forest to fetch more.* |
| 5 | **The price** | the demand, threat or rule, said bluntly | 2 short sentences | *Baba Yaga names the price. Work, or be eaten for supper.* |
| 6 | **The trials** | the source's concrete events as fragments, each paintable | 2-3 fragments | *Black grains picked from the wheat. Poppy seeds cleaned one by one.* |
| 7 | **The source's engine** | the detail the popular version drops, which makes the story work; one short line lands it | 2-3 sentences | *A tiny wooden doll, her dead mother's gift, does the work in secret. ... That silence saves her.* |
| 8 | **The turn** | the climax as the source tells it, in plain verbs; one plain verb for violence | 2-3 sentences | *Baba Yaga throws her out, with a skull whose eyes burn: fire for the stepsisters. By morning, they and their mother are ashes.* |
| 9 | **The ending** | one of the seven shapes; the recommended default is *Question answered*: the hook asked again in a few words, answered honestly from the dossier (say so when the source gives no reason), closing on the frame | ≤25 words | *So why the fire? The tale never says. But she was never simply evil.* |

**The model narration** (175 words):
> Why did Baba Yaga threaten to eat a girl, then send her home with fire? She lives in a hut on hens'
> legs, behind a fence of human bones. Meet her wrong, and she eats you. Meet her right, and she hands
> you what you came for. In the tale of Vasilissa the Beautiful, the fires go out in a jealous house. Her
> stepsisters push her into the forest to fetch more. Baba Yaga names the price. Work, or be eaten for
> supper. Black grains picked from the wheat. Poppy seeds cleaned one by one. A tiny wooden doll, her dead
> mother's gift, does the work in secret. Vasilissa asks about the riders she passed, but never about the
> hands that serve the witch. That silence saves her. Asked how she did it, she names her mother's
> blessing. Baba Yaga throws her out, with a skull whose eyes burn: fire for the stepsisters. By morning,
> they and their mother are ashes. So why the fire? The tale never says. But she was never simply evil.

**The same nine beats for the other kinds of video:**
- **A belief, not a tale** (Leshy, Domovoy, Aos Si): beat 4 names the collector or record ("In Vitebsk,
  in the 1800s, villagers told..."); beats 5-6 are what the being does and the rules people kept; beat 7 is
  the strange remedy or ritual the record gives (clothes inside out; coals carried to the new house);
  beat 8 is what that rule shows about the being.
- **A reconstruction** (Veles, Mokosh, Chernobog): beats 2-3 give the famous image and frame as the image
  people know, never as what "the old Slavs said"; beat 4 names what survives ("In a treaty from the year
  971..."); beats 5-6 are the surviving words or habits, as fragments; beat 7 is the strange real detail
  (the oath, the Friday rule, the bowl); beat 8 says plainly who rebuilt or added the rest, and when
  ("Scholars rebuilt it in 1974."). The word "scholars" or "reconstruction" is spoken here.

## 4. Truth, reconstruction and sources
Lore's three kinds of line, plus a fourth:

| Kind | How it sounds | Example |
|---|---|---|
| Source | stated plainly; name the text when it helps | *"In a treaty from the year 971, Rus warriors swore by Volos."* |
| Later source | labelled every time | *"Belobog first appears centuries later."* |
| **Reconstruction** | labelled as scholars' work, never as belief | *"Scholars rebuilt it in 1974."*, *"Scholars connect her to..."* |
| Interpretation | clearly the narrator's reading | *"Read another way, she is a test."* |

- Never open with a reconstruction stated as what "the old Slavs said" or "believed": that is the exact
  mistake these videos exist to correct.
- A folk-tale detail must match the tale as translated: who did the work, what was sorted, what burned.
- Encyclopedias and museum pages find the passage; the story comes from the primary text or the named
  collector. Blogs, neopagan sites and fan wikis never count.

## 11. Worksheet (copy this into the idea file before `/research`)

Lore's 10-beat worksheet, plus:
```
Survives / later source / reconstruction (which is which):
The sourced fact to name on screen (≤8 words, title + caption):
The quote (oath, name, line) or "no quotable line survives":
```

## 12. Check before you approve the script
Lore's checklist (10 beats, 130-160 words, hook first, quote or `no-quote-survives`, second reversal, "you"
beat, closed loop, spoken comment question, fact-sheet match), plus:
- [ ] Works alone: no reference to another video.
- [ ] Section 3b voice; "you" only to place the viewer or in the "you" beat, never a call to action.
- [ ] The sourced fact is named, and the source line fits in 8 words on screen.
- [ ] Reconstructions are labelled in the narration ("scholars", "reconstruction"); nothing reconstructed
  is told as what people believed; scholar names and years on the source card.
