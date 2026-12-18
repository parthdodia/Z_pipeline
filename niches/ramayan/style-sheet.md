# Style sheet: ramayan

The channel's painted look, same as the lore niche (`niches/lore/style-sheet.md`, `art/README.md`).

**Painted look:** full-screen paintings in the Rama style (angular planes like carved wood, warm
golden key light, violet-indigo shadows), one per beat, brought to life with a slow camera move,
depth parallax, firelight and light sweeps (`painting` visual). On-screen text stays gold, serif,
spaced.

## Characters
- Every design is our own. Never base one on the trending film's casting, costumes or posters, or
  on a TV serial's look.
- Recurring cast (Rama, Sita, Lakshmana, Bharata, Hanuman, Ravana) keep one sheet across the whole
  series so viewers recognise them. Characters whose clothes change with the story (palace, exile
  bark cloth, war) get a neutral sheet plus a wardrobe sheet (`art/README.md`).
- Supporting characters never resemble the main character of that video (skin, face, hair, crown,
  jewellery, garment colours).
- Deities and revered figures are painted with dignity: no comic poses, no gore. Violence is shown
  by its moment, not its wound.

## Camera: one take (owner, 2026-12-15; config `format.camera` `"one-take"`)
- For videos planned from 2026-12-15; videos made before keep the drift camera (config `format.videoLimits`).
- The whole video is one continuous take: one clip per painting, each travelling from its painting to the next
  (doorway, push into an eye, pull-out reveal, match cut), and the last clip back to the first painting.
  Paintings are planned as a sequence, each reachable from the one before.
- Every transition passes through a bridge: one thing fills the whole frame (a face, a blade, a flame, a robe, a
  wave) and the next painting opens on its match, large in frame, so the change hides inside it. For example a face becoming the next character's face, Rama's drawn arrow becoming the arrow in flight.
  Vary the kind from one transition to the next.
- The camera holds, makes one fast move on an action word of the narration, and holds again; on a painting the hold
  is a slow push toward the subject with depth. Each clip turns into the next painting on the next scene's first
  word. No jolts: every move eases in and out.
- Details: `niches/gods-doomsday/style-sheet.md` (the model), the storyboard and art skills.

## Hook
- **Screen hook (pipeline v3.1, owner 2026-12-16; new videos):** 3-6 words in large white capitals with a gold rule,
  a little above the middle, on from the first frame for 3 s; the word captions and the first scene's label start
  after it. A paradox, never the title, never the spoken words. Painting 1 opens close on a face, an eye or an
  impossible object (`plan.opener`), and the loop brings it back with one change (`plan.loopShift`).
- One line; it opens on the strongest painting, with no text except a single word or a short title.

## Pacing
- One painting holds 3-8 seconds; let the camera move and the light sweep finish.

## On-screen text
- Short phrases in gold capitals, never full sentences. One emphasised word at most.
- **Context labels (owner, 2026-11-30; reworked 2026-12-11):** a one-row "chapter tag" (title at most 18
  characters, caption at most 30) that shows for about 3 seconds and fades out. Only where it helps: names,
  places, time jumps ("YEARS EARLIER", "THE SARJU" / "IN THE RAINS", "THE CURSE"). No source citations on screen; no quota. True to the source, never a new claim.
  The hook and the climax line stay clean.
  The verse scene keeps its own larger Devanagari setting for the whole scene.
  **Label rules (owner, 2026-12-12; storyboard skill):** a name, place, time or moment only; never a source
  (book, author, chronicle, scholar, verse or page number); one idea per row (title the thing, caption what it
  is); at most two names in a row; no full stops. Studio refuses a label that breaks them when it is typed.
- **Names on screen (owner, 2026-12-01):** the short can't fit every name, but viewers remember them.
  When the narration says a role or a place without its name ("a hermit's son", "his counsellor", "a
  saint", "that kingdom"), the scene where it first appears shows the name from the dossier: title = the
  name, caption = who or where ("RISHYASRINGA" / "THE HERMIT'S SON"; "ANGA" / "KING LOMAPADA'S LAND";
  "SUMANTRA" / "THE KING'S COUNSELLOR"). Name labels come first when a scene could take a name or a
  moment. Spelled as in the script, no diacritics.
- **The verse on screen (owner, 2026-11-27):** the dossier's Sanskrit verse appears once, in the scene
  where it is spoken or named: `title` = first half-verse (ending `।`), `caption` = second (ending `॥`),
  exactly as in the dossier. The renderer draws Devanagari in Nirmala UI at 46 px, gold over cream, two
  rows at the top, clear of faces (first used: Valmiki, the "measure" scene). Every video with a dossier
  verse shows it (owner, 2026-11-30: the Ravana video's first final left it out): the script's line that
  carries it is marked at `/draft` ("VERSE ON SCREEN" under Sources), and validate-storyboard refuses a
  storyboard without it (`format.verseOnScreen`). Dasharatha: the father's curse, scene `verse`.

## Captions
- Uppercase serif, 3-4 words, current word highlighted in pale gold.

## Visual mix
- Open on the choice's strongest image; the ending may return to an earlier painting, now seen
  differently. Stats only for real numbers from the source.
