# Style sheet: slavic

**Painted look:** the channel's painted style from `niches/lore/style-sheet.md` and `art/README.md`
(angular planes like carved wood, warm golden key light), here weighted to **deep indigo and gold**:
night forests, stove and lantern light, river mist. Full-screen paintings, one per beat (at most 10,
usually 4-5 in this test), brought to life in code (camera move, depth parallax, flicker, sweep). From 2026-12-15 (owner) every
painting gets a clip that carries the camera to the next one (Camera below); older videos had clips only for 2-3 key beats. The plan's hero prompts say "Cinematic 3D";
they are briefs for the storyboard plan, painted in this style, not a different look.

## Camera: one take (owner, 2026-12-15; config `format.camera` `"one-take"`)
- For videos planned from 2026-12-15; videos made before keep the drift camera (config `format.videoLimits`).
- The whole video is one continuous take: one clip per painting, each travelling from its painting to the next
  (doorway, push into an eye, pull-out reveal, match cut), and the last clip back to the first painting.
  Paintings are planned as a sequence, each reachable from the one before.
- Every transition passes through a bridge: one thing fills the whole frame (a face, a blade, a flame, a robe, a
  wave) and the next painting opens on its match, large in frame, so the change hides inside it. For example a lantern flame becoming the stove fire, a cloak sweeping across the lens into the night forest.
  Vary the kind from one transition to the next.
- The camera holds, makes one fast move on an action word of the narration, and holds again; on a painting the hold
  is a slow push toward the subject with depth. Each clip turns into the next painting on the next scene's first
  word. No jolts: every move eases in and out.
- Details: `niches/gods-doomsday/style-sheet.md` (the model), the storyboard and art skills.

## Bans for this lane (from the plan)
- **Aos Si:** no wings, no sparkle, never small. Tall figures in dark cloaks.
- **Chernobog:** no horns and no face. A featureless dark silhouette with faint gold rim light; the only
  horned devil allowed is the "later drawing" painting that shows the later layer as later.
- **Veles:** no dragon and no battle (no surviving text describes either). Perun stays a hilltop silhouette.
- **Mokosh:** no regalia the dossier does not support.
- **Props only where the story has them:** Vasilisa's doll, the skull, the bowl, the coals (kit cards).
- Supporting characters never resemble the main character (`art/README.md`).

## Hook
- **Screen hook (pipeline v3.1, owner 2026-12-16; new videos):** 3-6 words in large white capitals with a gold rule,
  a little above the middle, on from the first frame for 3 s; the word captions and the first scene's label start
  after it. A paradox, never the title, never the spoken words. Painting 1 opens close on a face, an eye or an
  impossible object (`plan.opener`), and the loop brings it back with one change (`plan.loopShift`).
- One line, the being on screen in the strongest painting. No title card.

## Pacing
- Painting scenes 4-6 s; let the light sweep finish. One painting covers 1-3 scenes.

## On-screen text
- Short phrases in gold capitals, never full sentences. At most 8 words a scene (config).
- **Context labels (owner, 2026-11-30; reworked 2026-12-11):** a one-row "chapter tag" (title at most 18
  characters, caption at most 30) that shows for about 3 seconds and fades out. Only where it helps: names,
  places, time jumps ("CENTURIES LATER", "KIEV, 980"), the moment ("THE SACRIFICE"). No source citations on screen; no quota. True to the source, never a new claim.
  The hook and the climax line stay clean.
  **Label rules (owner, 2026-12-12; storyboard skill):** a name, place, time or moment only; never a source
  (book, author, chronicle, scholar, verse or page number); one idea per row (title the thing, caption what it
  is); at most two names in a row; no full stops. Studio refuses a label that breaks them when it is typed.
- **Names first:** a person or place the narration gives only by role gets its dossier name on screen
  where it first appears (title = the name, caption = who or where).
- **No source line on screen** (owner, 2026-12-11; it was here for the 10-beat videos): the sources go in
  full in the upload kit's description. A reconstruction may still be named in a short time label when the
  narration says it ("REBUILT IN 1974", "16TH CENTURY").

## Captions
- Uppercase serif, 3-4 words, current word highlighted in pale gold (theme from lore).

## Visual mix
- Open on the being; the twist scene contrasts the famous image with what the source shows; the ending
  returns to an earlier painting, changed.
