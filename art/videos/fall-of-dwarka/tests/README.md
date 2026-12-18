# Fall of Dwarka: model tests (not part of the video)

Nothing here is in the storyboard or the renderer assets. The approved clips stay in `../clips/`.

## Vivix W1 long take, scenes 4-6 (2026-12-16, owner's request)

- Model: Vivix W1 image2video, 720p, 9:16 (comes out 720x1264), 15 s, 24 fps. A soundtrack is always included.
- Start frame: painting 4 (`scene-4-destined`). End frame: painting 7 (`scene-7-heel`). This is the same span as
  PixVerse clips 4, 5 and 6 (4 -> 5 -> 6 -> 7, 3 x 5.04 s), so the two can be compared directly.
- Prompt: the lore for scenes 4-6, then three timed parts (0-5 s hall, 5-10 s feast, 10-15 s grass), using the
  object rules and descriptions from PixVerse prompts 4-6 in `../art-notes.md`. Paintings 5 and 6 are not given to
  the model (image2video takes only a start and an end frame), so it makes up the feast and the grass from the text.
- OpenArt: Personal Project / folder `fall-of-dwarka`, history `DC9KQ0YJ3pAFSu6wZxYx`. Cost: 75 credits (ledger entry
  "Vivix W1 long-take test").

Files:
- `vivix-w1-scenes-4-6.mp4`: the Vivix clip as downloaded (with its soundtrack).
- `pixverse-v6-scenes-4-6-joined.mp4`: the current approved PixVerse clips 4+5+6 joined end to end (no sound), for comparison.
- `*-frames.jpg`: 11 frames from each, at 0, 1.5, 3 ... 14.9 s.

### First review (Claude, from the frame sheets; the owner decides)
- Hall (0-4 s): about as good as PixVerse. Krishna stays on model, speaks, turns and walks to the arch; Samva and the heroes stay put.
- Arch to camp (4-6 s): better than PixVerse, with a clean, wide reveal of the tent camp by the sea.
- Feast (6-9 s): **off the lore.** The feast moves indoors into a pillared hall, but the text has it on the open sea-coast at
  Prabhasa [S1 16.3.4]. Satyaki is shown smoothly; the sword close-up is clean (no flame-swirl effect, which PixVerse added).
- Grass (9-12 s): green grass in a fist wearing rings turns into iron bolts with a cartoon starburst. Behind it the crowd looks
  like dancers round fires, not a melee; there's no clear father-and-son clash.
- Glade (12-15 s): lands on painting 7. Around 13.5 s a translucent double of Krishna's body shows over him.
- Style: painting 4 and the hall keep the painted look; the invented parts (feast, grass, crowd) drift toward smooth 3D rendering.

## Vivix W1 with the paintings as references, scenes 4-6 (2026-12-16, owner's request)

- Model: Vivix W1 element2video, 720p, 9:16 (720x1264), 15.06 s, 24 fps, with a soundtrack. 90 credits (ledger entry
  "Vivix W1 long-take test"); balance 8548 -> 8458. History `upVOLPLsiaogRvVsQAyq`.
- References: paintings 4, 5, 6, 7 sent as Image 1-4 (named in the prompt as first frame, middle beats, last frame).
  OpenArt's job record lists only Images 1 and 2 as inputs, but the clip clearly follows paintings 6 and 7 too. It's
  unclear whether all four reached the model.
- Prompt: the same lore and timed parts as the first test, plus the paintings' own style block (flat planes, dry-brush,
  "not a 3D render"), the feast "outdoors on the open seashore, never indoors", a plain fist, no starburst, and Krishna as one still body.
- Files: `vivix-w1-refs-scenes-4-6.mp4`, `vivix-w1-refs-scenes-4-6-frames.jpg`.

### First review (Claude, from the frame sheet; the owner decides)
- Style: holds the painted 2D look the whole way; no drift to 3D.
- Hall (0-3 s): opens on painting 4; Krishna speaks, turns and walks to the arch; Samva and the heroes stay put.
- Through the arch (3-5 s): out onto the dusk seashore and the camp.
- Feast (5-8 s): **now on the seashore, as in painting 5 and the text.** Satyaki raises the sword, Kritavarma recoils
  from his cushion, dancers and trumpets behind. The spilled wine still reads as blood (as in the painting).
- Blade to grass (8-11 s): close on the raised sword, then a plain fist (no rings); the grass becomes iron bolt-points,
  the clans fight in silhouette against the ember sky. No starburst.
- Glade (12-15 s): lands on painting 7; Krishna lies still, one body; the hunter at the tree line.

## Vivix W1 camera-led take, scenes 4-5 (2026-12-16, owner's request)

The owner wants cinematic camera moves to carry the video and less movement from characters and objects (movement
only where the story needs it), because big character motion was making viewers leave.

- Model: Vivix W1 element2video, 720p, 9:16, 15.06 s, with a soundtrack. 90 credits; balance 8458 -> 8368. History
  `1txBFu5SrnVuHttNIxTc` (the first submit failed upstream, "provider temporarily unavailable", and wasn't charged).
- Two scenes in 15 s instead of three (scenes 4 and 5 are about 12 s of narration), so each camera move has time.
- References: paintings 4, 5, 6 as Images 1-3 (first frame, main middle shot, landing frame).
- Prompt: per part, a camera move (push-in with a gentle arc; crane past the shoulder through the arch; low slow arc
  round the frozen feast; tilt up the blade and push into its gleam), the figures "almost still, a painting that
  breathes", and only the story's needed motion (Krishna's eyes and hand as he speaks; the sword trembles at its peak,
  Kritavarma's hand flinches). Plus the style block.
- Files: `vivix-w1-camera-scenes-4-5.mp4`, `vivix-w1-camera-scenes-4-5-frames.jpg` (one frame a second).

### First review (Claude, from frames; the owner decides)
- 0-4 s: a slow push-in on Krishna with a slight arc; he stays standing and speaks; heroes and Samva hold still. Good.
- 4-6.4 s: the camera passes his shoulder, goes through the arch and looks down over the camp on the shore. Good.
- **6.4 -> 6.6 s: a hard cut** from the overhead camp to the feast close-up (asked for: descend into it).
- 6.6-11.8 s: the feast on the shore, held at its peak; Satyaki's sword stays raised, Kritavarma recoils; slow drift with a
  brazier passing in the foreground (parallax); dancers behind. Little character motion, as asked.
- **11.8 -> 12.0 s: a second hard cut** to a close-up of the blade.
- 12-13 s: **flag**: the blade stands on its own next to the gold hilt in Satyaki's hand (blade and hilt apart). Then it turns
  into a grass spike: a real match transition.
- 13-15 s: lands on painting 6 (the fist with grass turned to iron, the clans fighting in silhouette).
- Style: 2D painted all the way.

## Renderer test of a take inside a full video (2026-12-16)
`take-render-test/`: the Dwarka voiced storyboard with scenes 4-5 swapped for the camera-led take, split in two parts
(scene 4: seam 5.3, to 5.8; scene 5: from 4.8, seam 11.6), plus the take as fetched (`art/`, soundtrack removed by
`fetch_clip.mjs`; the download with it in `art/clips/originals/`). Its assets are in `archive/renderer-assets/zz-take-test/`
(move them back into `renderer/public/assets/` and the storyboard into `storyboards/` to render it again). Rendered to
`out/zz-take-test-preview.mp4`: the take plays across both scenes, the morph into the feast lands on "By the sea they
feasted", the blade-to-grass hand-over on "Every blade of grass". This take was made for 15 s but its scenes are 12.1 s, so
its real seams (6.5 s, 13 s) fail the check at 1.2x; the seams above were moved to fit. Real takes take their length and
time marks from their scenes (art skill step 8, "Takes").
