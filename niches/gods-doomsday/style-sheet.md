# Style sheet: gods-doomsday

Colours, font, voice and length limits live in `config.json`. This file is how the videos should feel.

**Painted look:** the channel's painted style from `niches/lore/style-sheet.md` and `art/README.md`
(angular planes like carved wood, strong key light), here weighted to **ash and ember** (owner,
2026-12-12): near-black ash skies, bone-white light, ember-orange fire and molten-gold highlights. The end
of a world: burning horizons, black seas, falling stars, frozen land, as the source describes it. Gods and
creatures painted from the texts, never from any film's designs.

## Camera: one take (owner, 2026-12-12; config `format.camera` `"one-take"`)
- The whole video is one continuous take: each clip travels from its painting to the next (doorway, push into
  an eye, pull-out reveal, match cut), and the last clip lands back on the first painting, so the replay has
  no seam. Paintings are planned as a sequence, each reachable from the one before.
- Every transition passes through a bridge (owner, 2026-12-15): one thing fills the whole frame (a face, a blade,
  a flame, a robe, a wave) and the next painting opens on its match, large in frame, so the change hides inside it.
  The cursing sage's face becoming Krishna's face, and Satyaki's blade becoming a blade of grass (fall-of-dwarka),
  are the model. Vary the kind from one transition to the next.
- The camera holds, makes one fast move on an action word of the narration, and holds again. A painting may
  cut once to a punch-in (an eye, a hand, an object): at most two framings per painting.
- On a painting, the hold is a slow push toward the scene's subject with depth (owner, 2026-12-13); the clip then
  carries the camera to the next painting and settles onto it. No jolts: every move eases in and out.
- The picture changes with the words (owner, 2026-12-14): each clip turns into the next painting exactly on the
  next scene's first word (its `seam`). So each scene shows the previous clip arriving on its painting, the
  dolly hold, then its own clip's action carrying over into the next scene.
- Details: `docs/prd-gods-doomsday-camera-style.md`.

## Hook
- **Screen hook (pipeline v3.1, owner 2026-12-16; new videos):** 3-6 words in large white capitals with a gold rule,
  a little above the middle, on from the first frame for 3 s; the word captions and the first scene's label start
  after it. A paradox, never the title, never the spoken words. Painting 1 opens close on a face, an eye or an
  impossible object (`plan.opener`), and the loop brings it back with one change (`plan.loopShift`).
- The doom itself: the most ominous true image the source gives, painted at full strength, as the first
  sound and the first picture. No title card.

## Pacing
- Painting scenes 4-6 s; one painting covers 1-3 scenes. Slow, heavy camera moves; let the light sweep finish.

## On-screen text
- One-row chapter tags in gold capitals (title at most 18 characters, caption at most 30), about 3 seconds,
  then fade. Names, places, time ("THE LAST WINTER", "BEFORE THE FLOOD") and the moment only; never a source.
- **Names first:** a god or place given only by role gets its name on screen where it first appears
  (title = the name, caption = who or what: "JÖRMUNGANDR" / "THE WORLD SERPENT"), since these viewers do
  not know the myths.
- Never the film's name, characters or logo on screen. The hook and the climax line stay clean.

## Captions
- Uppercase serif, 3-4 words, current word highlighted in molten gold (`#f2b544`).

## Visual mix
- Open on the doom; build the cause in order; the climax is the end itself; the last scene returns to the
  hook's image (the loop) or shows what rises after, as the text says.
- Deaths of gods and people with restraint: the moment before or after, silhouettes, fire and shadow.

## Music and sound
- Each episode's own score in its mythology's style (norse, greek, egyptian, hindu), climax on the key
  action beat, low under the voice. No film music, no lyrics.
