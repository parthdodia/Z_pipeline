# Shot sheet guide: cinematic

This niche has no script. Its gate 1 document is the **shot sheet**, `ideas/cinematic/<slug>.shots.json`. Studio shows it
as tables; `node scripts/cinematic/check-shots.mjs <file>` checks it.

**The default is a rap reel** (owner, 2026-12-28): `"track": "rap"`. The lyrics tell the story and the pictures follow
them. Finished example: `niches/cinematic/rap-example.shots.json`. An instrumental with text cards is for a quiet story,
only when the owner asks: section 6.

## 0. What makes a good subject
- One fight or one deed, with a reversal in the middle: someone is winning, then is not.
- A first image that is dangerous on its own, and a last image that can match it.
- The key blow can be shown without gore.
- Someone who has never heard of the epic can say who lost, and why.

## 1. How to write it
1. Read the fact sheet. Pick the reversal first, then the outcome, then the first image.
2. Write the lyrics (section 2). Read each line's verse literally before you write it.
3. For each line choose what the viewer sees **while it is rapped**: one or two shots that show what the words say.
4. Group the shots into clips. A clip is 5 s and most of it is played, so give it two shots where they show the same
   people, place and light; a clip seen for half a second is wasted.
5. Give the outcome its own clip. A violent blow is hidden in light, never skipped: we see it land as light, and what is left.
6. List every change of clothes, armour or weapon, and give each one a clip that shows it happen.
7. Pick four strong action shots for the build-up.
8. List what you moved in time and what you left out. If leaving something out flatters one side, say so in `captionMustSay`: a note
   for the owner at gate 1, not for the caption (owner, 2026-12-29).

## 2. The lyrics
16-18 lines in rhyming pairs, 7-10 words each (5-12 allowed), about two seconds a line. English. Short, hard, easy to say at speed.

| `section` | Lines (of 18) | What it tells |
|---|---|---|
| `verse1` | 4 | The threat, from the first word. No introduction |
| `drop` | 8 | The threat is let loose; the fight; the reversal begins |
| `verse2` | 4 | The human moment; the last weapon is drawn |
| `finale` | 2 | The outcome, said plainly; then the last image |

- **Facts first.** Fresh words, never new facts: no added number, title, feeling or speech. Every line names its verse.
- Name the people. Someone who does not know the story must be able to follow who does what to whom.
- Real rhymes, not the same word twice. Read it aloud on a beat of 120: every line has four stresses.
- **Easy to rap** (owner, 2026-12-28, after three takes of the dice game lost lines): one flowing sentence or phrase a line,
  as in the example. No quotation marks, no "he says" with a quote, no full stop inside a line. At most one hard name a
  line; where a name trips the rapper, say who they are (the king, a prince) and let the picture show them.
- **A chant** (`"style": "chant"`; only when the owner asks; PRD L20): Hinglish in Roman script, first person, 4-12 words a
  line. The `chorus` section may stand anywhere and is the only place where a line may repeat; each chorus line is a question
  and the crowd's two-word answer ("Kaun wapas aayi? Amba aayi!"). Around it `verse1` and `verse2`; `drop` and `finale` are
  optional. Every line has a `speaker`: `lead`, `crowd` or `both` (the lead asks, the crowd answers). The outcome is seen in
  the last two lines. Give a chorus line two shots: the cut falls on the answer. A verse line with several shots cuts on its
  commas. On the answer shot, `"fx": {"freezeFrames": 4, "text": "AMBA AAYI"}` freezes and zooms the picture and shows the
  answer big; `text` is exactly the answer.
- Two seconds of drums (four beats) come before line 1. Studio adds them; do not write them.

## 3. The file

| Field | Meaning |
|---|---|
| `niche`, `slug`, `bpm` | `cinematic`, the video's slug, 120 |
| `track` | `rap` |
| `title`, `storyLine`, `mainCharacter` | The name; the whole story in one sentence; for the video title |
| `scenes` | `id` (1, 2, ...) and `title`; 6-8 |
| `screenHook` | The words on the first frame, at most 6. Gate 1 also wants line 1 to name the main character, and line 1 or 2 to have a bodily consequence or the chorus answer (flags; the owner may force past) |
| `prologue` | Optional, only when the owner asks: `text` (6-24 words, one or two sentences the narrator speaks before the rap: what is at stake, never the ending; no notes in brackets), `facts`, and `clip` (the picture shown under it) |
| `style` | Only `chant` means something to the code (section 2); leave it out otherwise |
| `lyrics` | `n`, `text`, `section`, `speaker` (chant), `facts` (`["S1 8.90.7"]`) and/or `design` |
| `shots` | `n`, `line` (the lyric line it shows; `0` = the build-up), `scene`, `size` (wide, medium, close, detail), `see`, `facts` and/or `design`, `clip`, `cut` (how it leaves), `punch`, `ramp`, `dir`, `sfx` (`id`, `at` seconds into the shot, `level` main or soft). The four build-up shots need only `n`, `line`, `clip`, `cut` (and `punch`, `sfx`). **No times**: the song sets them |
| `clips` | `id` (C1...), `mode` (`element2video` for big action with known characters, `image2video` for details, objects and landscapes), `figures`, `wear` (what each wears at this point), `holds` (what is in each hand, how, and what is dropped; "hands empty" when so), `direction` (`left-to-right`, `right-to-left`, `none`), `action` (one action, already moving), `board` and `panel` (boards of six panels); at most 19 clips |
| `outcome` | `what` happens in the end, its `clip`, `facts`, `design` (what is hidden) |
| `changes` | `who`, `what` changes on them, the `clip` that shows it, `facts`; `[]` when nothing changes |
| `continuity` | What must stay the same from shot to shot |
| `changed`, `leftOut`, `captionMustSay` | Section 1, step 8 |

## 4. Cuts

| `cut` | What it is | Made by |
|---|---|---|
| `hard` | Plain cut on the beat | Code |
| `match` | A shape or light stays in the same place | The two panels are drawn to match; plain cut |
| `whip` | The camera whips sideways into the next shot (`dir`: left or right) | Code |
| `wipe` | Dust, cloth or dark sweeps over the frame | The clip ends full of it; a very short blend |
| `through` | The camera flies through an object | The clip lands on the next panel |
| `flash` | One or two white frames and a small shake | Code |
| `black` | Half a second of dark, once, before the drop (instrumental only) | Code |
| `bloom` | White fills the frame and becomes the next shot | Code |

## 5. Checks before stopping at gate 1
- `check-shots` passes.
- Every line of the lyrics and every shot was matched to its verse with `node scripts/sources/show.mjs`.
- Each `holds` and `wear` is what the text says at that moment (Karna casts his bow aside: then he no longer holds it).
- Tell the owner the changes and the things left out; they decide at gate 1.

## 6. An instrumental instead (only when the owner asks)
Leave out `track`, `lyrics`, `outcome`, `changes`, `holds`, `direction` and `line`; this sheet has `parts`, times and text
cards. Example: `ideas/cinematic/karna-vs-arjuna.shots.json`.

### How to write it
1. Read the fact sheet. Pick the reversal first, then the first image, then the last image.
2. Put the story on the seven parts (the shape below). Every shot starts and ends on a beat (0.5 s at 120 bpm).
3. For each shot write what the viewer sees in one sentence, and the verse it comes from. Read that verse literally:
   what each object is and how it works, who is there, what they wear at that point.
4. Group the shots into clips. A 5 s clip gives about 4 usable seconds, so it can serve two shots only when both show
   the same people, place and light.
5. Write the cards last. If the picture already says it, there is no card.
6. List what you moved in time and what you left out. If leaving something out flatters one side, say so in
   `captionMustSay` (a note for the owner, not for the caption).

### The shape (44 s)

| Part (`id`) | Time | Shots |
|---|---|---|
| `hook` | 0-4 | The most dangerous moment, just before it happens. Card 1 on the first frame |
| `build` | 4-12 | Two sides clash; shots shrink from 2 s to 1 s; the last half second is dark and silent |
| `drop` | 12-20 | The hook's moment is released |
| `turn` | 20-28 | It swings the other way |
| `breath` | 28-34 | No drums. The human moment, almost still. Plain cuts only |
| `build2` | 34-40 | The last weapon is drawn |
| `climax` | 40-44 | One huge hit as light, then the last image |

### The file

| Field | Meaning |
|---|---|
| `title`, `storyLine` | The name, and the whole story in one sentence |
| `mainCharacter` | For the video title |
| `parts` | `id`, `from`, `to` as in the shape |
| `scenes` | `id` (1, 2, ...) and `title` |
| `clips` | `id` (C1...), `mode` (`element2video` for big action with known characters, `image2video` for details, objects and landscapes), `figures`, `wear` (what each wears at this point), `action` (one action, already moving), `board` and `panel` (three boards of six panels) |
| `shots` | `n`, `scene`, `from`, `to`, `size` (wide, medium, close, detail), `see`, `facts` (`["S1 8.90.7"]`) and/or `design` (what is our choice), `clip`, `cut` (how it leaves), `punch` (a quick zoom as it lands), `ramp` (slow, then a rush), `sfx` (`id`, `at` seconds into the shot, `level` main or soft) |
| `cards` | `n`, `shot`, `text`, `ref`; `quote: true` when the words stand in the source exactly |
| `continuity` | What changes during the story (armour lost, head bare) and from which shot |
| `changed`, `leftOut`, `captionMustSay` | Step 6 above |
