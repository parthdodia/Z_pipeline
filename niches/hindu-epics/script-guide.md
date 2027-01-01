# Script guide: The Epic Paradox

How to write a script for the channel. This guide stands alone: the older niches' guides are only for their own videos.
The draft skill (`.claude/skills/draft/SKILL.md`, step 4 story format and retention rules, step 5 true to the source)
still applies. Where this guide and the skill differ, this guide wins for this niche. Where this guide and `config.json`
differ, the config wins; fix the guide.

The facts come only from the fact sheet. The drama comes from how they are told: their order, their rhythm, and what is
held back.

## 1. What makes a topic work

> **One known figure + one paradox + the reason the text gives + one line worth sending.**

| Check | Question | Fails when |
|---|---|---|
| Known | Would most Indian viewers recognise the figure in one second? | Only scholars know them |
| Paradox | Do two true facts about them pull against each other? | It is only an event |
| Stated | Does the text give the reason, in a speech or the narration? | We would have to guess |
| Source | Can we open the passage in a primary text? | It is only on blogs, TV or fan wikis |
| Send-to | Can you name who a viewer would send it to? | "Everyone" |
| Paintable | 7-9 pictures, at most four named figures? | It needs a long backstory |

## 2. The shape (7 paragraphs by default, 7-9 allowed)

Each paragraph is one scene and one painting, with a blank line between paragraphs.

| Paragraph | Job | About |
|---|---|---|
| 1 | **Hook**, then the setup: who, where, what was promised | 0-10 s |
| 2 | **Re-hook:** a count, a threat or a secret that reopens the question | 10-15 s |
| 3-4 | **The choice**, with the character's own reason | 15-25 s |
| 5 | **Reversal** | by 30 s |
| 6 | **Payoff**, then the **carry line** | 35-43 s |
| 7 | **Send line** when this video speaks it, then the **loop line** | 43-50 s |

With 8 or 9 paragraphs, the extra ones go to the choice. The reversal must still land by about 30 seconds.

**Length:** 104-126 words. Aim for 104-120: Cedric K reads 126 words in 51-57 seconds.

## 3. The key lines

- **Hook.** A statement of at most 12 words, never a question. It names a known figure and holds the paradox, or what
  happens to a body, or what happens to a family. One curse or choice only.
  - Right shape: "Bharata is offered a kingdom, and carries his brother's sandals home instead."
  - Wrong: opening on a place or an event, an unnamed figure, an abstract result ("a weapon slips from memory").
- **Setup.** One new fact per sentence, none over 22 words.
- **Re-hook.** Very short sentences are welcome: "Krishna counts." "She begs."
- **The choice.** The reason as the text gives it, in our words. Something new every 2-4 seconds. No source names, dates
  or questions in the voice.
- **Reversal.** An image first, then the line that explains it. Silence was a promise; refusal was loyalty.
- **Carry line.** One or two short sentences that state the paradox as a fact. It makes sense to someone who hasn't seen
  the video. No moral ("patience means weakness") and no verdict on the person. Once only, in the payoff.
- **Send line.** One short sentence naming a kind of person: "Send this to a brother." Never "share this".
- **Loop line.** Returns to the hook's consequence in new words, or leaves a half-sentence the hook completes. Read the
  last and first lines aloud together.
- **Screen hook.** 3-6 words, never the title and never three words in a row from the spoken hook.
  Put exactly one word in stars, the noun drawn in gold: `HE REFUSED THE *THRONE*`.

The sample lines here and in the PRD show the shape only. Check every claim in them before using one in a script.

## 4. Lines in `## Notes`

```
Epic: ramayana
Hook type: paradox
Re-hook: "<words in paragraph 2>"
Reversal: ¶5
Carry: "<the carry line, word for word>"
Send to: a brother
Send: "<the send line>"
Send mode: spoken
Loop: "<last words>" → "<first words>"
Tradition label: TRADITION, NOT VALMIKI      (only when the script tells a folk tale; TRADITION, NOT VYASA for the Mahabharata)
```

- **Epic:** `ramayana` or `mahabharata`.
- **Hook type:** `paradox` (two facts that can't both be true), `bodily` (what happens to a body), or `family` (what it
  costs a parent, child, sibling or spouse). Choose the one that is really doing the work, and say why in one line.
- **Send mode:** `spoken` puts the send line in paragraph 7. `caption` keeps it out of the voice. Studio decides which,
  alternating between videos, to test whether speaking it helps. Every video has the send line in the Instagram caption
  and the pinned comment, so the voice is the only difference.

## 5. The voice

- **A story, not the fact sheet in a row.** Take in the whole sheet, then choose a shape: open on the ending, plant a
  cause early and pay it off late, or let two threads meet. Leave out what doesn't serve the story, and say what was left
  out under Sources.
- **Every line moves the story or tightens the suspense.** A line that only reports gets cut or turned into a scene: who
  does what, to whom.
- **Short, hard sentences at the turns.** Two to six words when something breaks: "Krishna smiles." "His sons fall."
- **Open a gap and make the viewer wait.** Put two facts side by side with the bridge missing.
- **Speech in their mouths, in our words,** without quotation marks: "You could have stopped this, she tells him." A real
  quotation is word for word from the fact sheet, in quotation marks.
- **Cut for room, never for drama.** Side events go before the hook, the re-hook, the reversal or the payoff.
- **For the ear:** most sentences 6-12 words, at most four named figures, and repeat a name when "he" could be two people.
- **Years in digits.** No abbreviations, brackets or symbols.

**The model for the voice** (the first five paragraphs of Gandhari's curse, 2026-12-19, from before the carry and send lines):
> A blindfolded mother curses Krishna. Thirty-six years later, his city drowns.
>
> Her hundred sons lie dead. She will give Krishna's end a date.
>
> You could have stopped this, she tells him. You had the power. You chose not to.
>
> By the merit of serving her husband, she curses him: in the thirty-sixth year, he will slay his own kin, and perish.
>
> Krishna smiles. No god or man can destroy his clan, he says. Only he can. Her curse has helped him.

## 6. True to the text

Every line is one of three kinds and must sound like its kind:

| Kind | How it sounds |
|---|---|
| **Source:** what Valmiki or Vyasa says | Stated plainly |
| **Later telling:** Tulsidas, Kamban, a Purana, folk tradition | Named every time: "A later tradition says..." |
| **Reconstruction:** what scholars rebuilt | Called that, in a few words |

- Change the words, never the facts. No swapped terms, added titles or numbers, moved times or places, added deeds, or
  invented feelings, motives or speeches.
- No version is wrong. "Valmiki never mentions the line; a later telling does" is a fact. "The line is a myth" is not ours
  to say.
- A search that finds nothing isn't proof: Griffith shortens in places.
- **Fact pass:** match every sentence to its fact-sheet line under Sources before the script is shown.

## 7. Writing for the pictures

- Each paragraph needs one dramatic moment someone can paint. Avoid summaries, lists and family trees.
- Put the word that moves the camera (sandals, fire, arrow, gate) where the action happens.
- Painting 1 is the hook: a face, an eye or an impossible object, close.

## 8. Worksheet (copy this into the idea file before `/research`)

```
Epic (ramayana / mahabharata):
The figure everyone knows:
The paradox, in one sentence:
Where the text gives the reason (work and passage, to verify):
Hook type (paradox / bodily / family):
Who would a viewer send this to:
What later tellings add (which ones):
The quotable line, or "no quotable line survives":
```

## 9. Before you approve the script

- [ ] The hook is a statement of at most 12 words, names a known figure, and makes you ask "how?"
- [ ] The reason is the text's own, and its passage is under Sources.
- [ ] The carry line makes sense alone, and nobody could call it a moral.
- [ ] The send line names a real kind of person, and is spoken or not as the send mode says.
- [ ] The reversal lands by paragraph 5 and changes what you thought.
- [ ] The last line runs into the first when read aloud.
- [ ] Every later telling is named, and no number or count is unchecked.
