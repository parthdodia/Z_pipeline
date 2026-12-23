# karna-forgets: art notes

## Estimate (budget cap 1,200; Studio prices)
- Already spent on art: 0 (ledger has only Claude runs and the ElevenLabs narration).
- Sheets this run (2026-12-22): Karna 20, Parashurama 20, location sheets Kurukshetra 20 and Mahendra hermitage 20 = **80**
  (quoted: GPT Image 2.5 Flare text2image 16:9 4k medium = 20 each). Wardrobe: `wardrobe.make` is empty, no sheet.
- Still to come: 8 paintings (1-hook-wheel, 4-cow, 8-swallow one figure = 24 each; 3-lie, 5-worm, 6-curse two figures =
  38 each; 2-last-fight, 7-heave three figures ≈ 52 each) ≈ 400, up to 3 location references ≈ 42, quick-transition
  sheet ≈ 22, clips: 8 Vivix clips/takes ≈ 450-560. Total ≈ 1,000-1,100: inside the cap, no trims.
- Arjuna and Krishna reuse their existing sheets (`art/characters/arjuna`, `art/characters/krishna`).

## Beats (from the plan)
| id | scene | figures | wear | location |
|---|---|---|---|---|
| 1-hook-wheel | hook | Karna | hindu/dhoti-battle-ochre, hindu/belt-war-crescent | hindu/kurukshetra |
| 2-last-fight | last-fight | Karna, Arjuna, Krishna | Karna: ochre dhoti, crescent belt, ash bow; Arjuna: indigo dhoti, bronze cuirass, gold armlet, bow-and-quiver; Krishna: peacock-feather, yellow silk dhoti and upper cloth | hindu/kurukshetra |
| 3-lie | lie | Karna, Parashurama | Karna: cream dhoti, sacred thread; Parashurama: bark wrap, ochre shawl, rudraksha, munja girdle | hindu/mahendra-hermitage |
| 4-cow | cow | Karna (+ the Brahmana in words) | cream dhoti, ash bow, sword-scabbard | (sea-coast, words) |
| 5-worm | worm | Karna, Parashurama | as 3-lie | hindu/mahendra-hermitage |
| 6-curse | curse | Parashurama, Karna | as 3-lie | hindu/mahendra-hermitage |
| 7-heave | heave | Karna, Arjuna, Krishna | as 2-last-fight, Karna without bow | hindu/kurukshetra |
| 8-swallow | payoff | Karna | ochre dhoti, crescent belt | hindu/kurukshetra |

Characters: main Karna (all 8); recurring Parashurama (3, 5, 6), Arjuna and Krishna (2, 7); one-off the Brahmana (4,
described in words).

## Run 2026-12-22: sheets (OpenArt Personal Project / karna-forgets)
| file | history | resource | credits | verdict |
|---|---|---|---|---|
| art/characters/karna/karna-sheet-v1.png | clMXCTqdxhES73Q0fADu | lCs3Cja7E9pgb9XlOwUk | 20 | six figures, match; skin lighter/more orange than asked |
| art/characters/parashurama/parashurama-sheet-v1.png | p6nAYbHPQ6UCwEWcttqC | JxofEbBL152tolBBHHrE | 20 | six figures, match |
| locations/kurukshetra-sheet-v1.png | 6DuhbH3dLVDY0SyG61qe | xDQjeZRhAAsblyuVejz7 | 20 | filed hindu/kurukshetra (new) |
| locations/mahendra-hermitage-sheet-v1.png | zK3hD8NxbfaOAv9QloBC | PUDghhHQQ9LzJ6QU6wbS | 20 | filed hindu/mahendra-hermitage (new) |

Prompts: in each character's `<name>-sheet.md`; location prompts follow the run brief (wide view top, low and overhead
views below, materials strip, no people, no text, STYLE block).
Notes: Kurukshetra sheet is midday blue-sky daylight with wheel ruts, ditches and three lone trees; Mahendra sheet has the
hut, hearth ring, grey slab, pale-trunked trees and blue ridges with a river valley below (the river is the model's
addition; harmless).

## Run 2026-12-22: scene paintings (OpenArt Personal Project / karna-forgets, step 2 of 2)
GPT Image 2.5 Flare, image2image, 9:16, 2k, medium, png, 1 image each, 1296x2304. Every prompt is in
`art/videos/karna-forgets/prompts/paintings.json` and was submitted exactly as written, with its references in order.
Quoted cost by reference count: 1 ref 19, 2 refs 27, 3 refs 41, 4 refs 51. Quoted total 258; the balance fell 3,661 -> 3,407
(254 actually charged). Per-painting figures below are the quotes.

| file | history | credits (quoted) | verdict |
|---|---|---|---|
| scene-1-hook-wheel.png | Ye6UmIrDvNTKkSKMpDCe | 19 | Face, beard, hair and bare ears match the sheet; shock reads; wheel (3 spokes), 2 banners and the one mist ribbon from the brow are there; lettering band below the chin is calm. FLAW: the war belt is painted lying loose on the ground at the lower right instead of being worn (the prompt allowed the belt only glimpsed at the torso, or not at all). Skin is more orange than asked. |
| scene-2-last-fight.png | qJzaskocLkAkvfnaDAjv | 51 | Three figures kept apart (Karna bare-chested with ash bow, Arjuna and blue Krishna small in the upper-right car); 2 cars, 4 bay and 4 white horses, elephant-rope standard, cracked ring round the sunk wheel, driver in white. It is a high oblique view, not straight overhead; faces are tiny. |
| scene-3-lie.png | AA45vIh8kHsVQNumDqcU | 41 | Karna bows with joined palms at left, Parashurama seated on the slab with raised open palm; sun between them, hut, hearth smoke, ridges. Distinct figures, correct wear. |
| scene-4-cow.png | GbsrxdOOU4M0YTKgGseA | 19 | Brahmana (white, pale, pointing) and kneeling Karna with palms joined, bow slung, sword sheathed; crack in the sand, hut with smoke, gulls, surf. No cow. Good. |
| scene-5-worm.png | nkWHBvoJjDe0h59Vskhh | 41 | Karna rigid, fist on knee, hand on the sleeper's shoulder; Parashurama asleep across his lap; worm is a small dark bristled dot on the thigh with one blood trickle (legs not countable); hut, hearth smoke, bird. Framing is medium and level, not the wide high crane-down view the brief asks for. |
| scene-6-curse.png | t0zHwHU9vxm3mPxjHGfv | 27 | Low angle works: Parashurama towers, blood on cheek and shoulder, finger aimed at Karna; Karna prostrate with joined hands, blood on the dhoti and a stain on the earth; hut, smoke, low sun. |
| scene-7-heave.png | ZIyCfaYMyNTw2Orx7Kgl | 41 | Karna's hands locked on the wheel rim, face up with tears; Arjuna after the release and blue Krishna with arm out in the right car; one arrow streak crossing the ground; both cars and banners. Faces distinct. |
| scene-8-swallow.png | X9ypP0gpLpPGx09h1ogC | 19 | Karna kneeling, left hand on the sunk wheel, empty palm with a wisp of mist, dread in the eyes; belt worn; blurred enemy car far right; cracks and flying dust. Good. |

Contact sheet: `art/videos/karna-forgets/scenes-contact.jpg`. Awaiting gate 2.

## Run 2026-12-22: transitions storyboard (part L, one board; OpenArt Personal Project / karna-forgets)
Three transitions, all over the narration (no pauses), each 2.5 s ending on the next painting's first word:
| after -> next | kind | covers the words | why |
|---|---|---|---|
| cow -> worm | crane-lift | "...the earth will swallow your wheel." | place jump: sea-coast curse back to the Mahendra hermitage (12.2.7) |
| curse -> heave | dust-surge (push through dust) | "...you will forget the weapon." | years pass: the curse to the day it comes due (8.90.27) |
| heave -> payoff | object-flight (the Anjalika arrow) | "Arjuna's arrow takes his head." | the arrow's flight carries us to the swallowed wheel (8.91.8-8.91.15); no blow lands |

Not used: hook (5.1 s), last-fight (4.7 s) and lie (5.1 s) have under 5.5 s of words; payoff is last (loop stays continuous);
worm -> curse stays continuous (the blood-drop morph keeps "He does not move" unbroken; a smoke push there would sit
next to the dust push). Kinds never alike in a row; gaps 6.2 s and 11.6 s+.
Flag: painting 8 (payoff) shows Karna alive at the wheel right after "Arjuna's arrow takes his head": the transition
prompt keeps the arrow off anyone, so the payoff reads as the return to the moment both curses came due.

Sheet: `transitions/sheet-v1.png`, history **6FHWlln0H9u723PBwyya**, GPT Image 2.5 Flare image2image 4:5 4k medium,
quoted 22 (base 20 + 2 for one reference) but **charged 26** (balance 3,407 -> 3,381; the quote was 4 low). Only one reference (scene-7-heave.png) to stay at the confirmed 22:
each extra reference adds 2. The other places are described in words; the style held across all six panels.
Panels: 1 sea-coast surf (cow), 2 hermitage earth with dust rising (curse), 3 arrow over the battlefield, right to left
(heave), 4 arrow close, left to right (alt heave; wrong direction for painting 7), 5 high view with arrow streak (alt
heave), 6 hearth smoke filling the frame (alt curse).
Default picks: cow 1, curse 2, heave 3. End frames: end-cow = scene-5-worm, end-curse = scene-7-heave, end-heave =
scene-8-swallow. SFX: wind-2, whoosh-2, arrow-whoosh-3.
Middle-column panels crop slightly larger (714x1271 vs 648x1152): the model's gutters are uneven; harmless.
- 2026-12-22 clip clip-scene-1-hook-wheel: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_42d7f71fa925b5a12c51bbc3ce3b57e1_1797978316919_fcd19e77.mp4 — 7.209s, 173 frames, 17.1 MB
- 2026-12-22 clip clip-scene-2-last-fight: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_478842b0e9d323142a0f9b0584703e09_1797978284925_8fa223ef.mp4 — 6.542s, 157 frames, 15.3 MB
- 2026-12-22 clip clip-scene-4-cow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_9cce112b7dab38773aa43bb3181af319_1797978551666_fba37e52.mp4 — 5.042s, 121 frames, 10.3 MB
- 2026-12-22 clip clip-scene-3-lie: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_050b87932dc025df59b75347998eafa9_1797978615659_8260c131.mp4 — 7.209s, 173 frames, 15.0 MB
- 2026-12-22 clip clip-scene-5-worm: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_baa526eb7b784d4f5e9427323b5718d4_1797978699207_2926a903.mp4 — 8.042s, 193 frames, 14.9 MB
- 2026-12-22 clip clip-scene-6-curse: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_1b3e22dd21941d4914ebc25556c91117_1797978706336_f2a56936.mp4 — 11.542s, 277 frames, 24.0 MB
- 2026-12-22 clip clip-scene-7-heave: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_df9beea5f884761eef5c3a73176de496_1797978705954_28e857b9.mp4 — 5.042s, 121 frames, 10.6 MB
- 2026-12-22 clip transition-cow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_7ccaa7188654290c70e1ca43a7ae6a29_1797978713137_84cac925.mp4 — 5.042s, 121 frames, 9.3 MB
- 2026-12-22 clip transition-heave: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_7ffb57ba8aa659e9d6f90532b71eae46_1797978804528_1b0fba07.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-22 clip transition-curse: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_9296e721f81d4f7561640ab7d07e0d09_1797978845080_960076a1.mp4 — 5.042s, 121 frames, 9.8 MB
- 2026-12-22 clip clip-scene-8-swallow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_33c627fc19071aa7400127fc0aebfc37_1797978858774_8fa629de.mp4 — 9.375s, 225 frames, 17.0 MB

## Run 2026-12-22: takes and quick transitions (OpenArt Personal Project / karna-forgets, step 2 of 2)
Vivix W1 image2video, 720p, 9:16, startFrame + endFrame, prompts exactly as in `art/videos/karna-forgets/prompts/takes.json`
(takes) and `prompts/transitions.json` (transitions). Balance 3,381 -> 3,016 = **365** credits (quotes: 5 s 25, 6 s 30,
7 s 35, 8 s 40, 9 s 45, 11 s 55; the charge matched). End frames end-cow / end-curse / end-heave are byte-identical in
size to scene-5 / scene-7 / scene-8, so those uploads were reused. Take 8's endFrame is take 1's real first frame
(`clips/clip-scene-1-hook-wheel-first.png`). Files are in `art/videos/karna-forgets/clips/`; no remakes.

| clip | history | credits | length | prompt in | verdict |
|---|---|---|---|---|---|
| clip-scene-1-hook-wheel | y8uWh9A1xEe5M1xeJ5j0 | 35 | 7.2 s | prompts/takes.json | Good. Opens on painting 1, brisk push on the face, wheel sinks with falling clods, mist rises, banners snap; gold haze then a fast rise to the overhead field that matches painting 2. Karna on model. |
| clip-scene-2-last-fight | R6gcMlrs1wXYKdbdN6yY | 30 | 6.5 s | prompts/takes.json | Good. Descends on the overhead field, Karna draws, horses and banners move; drops to a wheel close-up and opens onto the hermitage painting 3. FLAW: the close-up wheel at 3.3 s is a clean polished wheel, not the cracked sunk one, and does not read as the red sun. |
| clip-scene-3-lie | 9UsdybqSTGGhqnokrxvD | 35 | 7.2 s | prompts/takes.json | Good. Push past Karna's shoulder, he bows and lifts his head, Parashurama nods, smoke and leaves move; ochre cloth fills the lens and clears to painting 4. Both on model. |
| clip-scene-4-cow | Np6I9lDbNNv8FLKZz2iY | 25 | 5.0 s | prompts/takes.json | Good. Brahmana points, Karna pleads, surf foams, hut smoke leans; tilts down and sweeps along the wet sand to the transition panel. FLAW: the arc around the two is slight; the camera mostly holds for the first 2.5 s. |
| clip-scene-5-worm | AfBqOOXZwkDqb0IuRNmz | 40 | 8.0 s | prompts/takes.json | NEEDS A LOOK. The crane-down jumps to a macro of the thigh at about 2 s and holds there to 4 s: the worm and the blood trickle are in close-up (the prompt said no wound in close-up) and the shot is almost still, a near-frozen hold. The blood-drop morph and the low landing on painting 6 do arrive. Recommend a remake. |
| clip-scene-6-curse | zSWWCkjAuRzEzBw8ARbJ | 55 | 11.5 s | prompts/takes.json | Good. Hero low-angle push: Parashurama straightens and thrusts, Karna trembles then bows to the earth, leaves tumble, sun flares; skims low over the earth into dust and lands on the transition panel. Both on model. |
| clip-scene-7-heave | eMOACTbIAG5cm8gUxWqT | 25 | 5.0 s | prompts/takes.json | Good. Pulls back off Karna's straining hands, earth cracks, Krishna and Arjuna move, the arrow flies; whips left with it and lands on the arrow-over-cracked-earth panel. |
| clip-scene-8-swallow | makaRhbZc8i4AMqS4SK8 | 45 | 9.4 s | prompts/takes.json | Good. Earth splits round the wheel, he stares at his empty palm as mist rises, turns to the wheel; push into the eye and out; lands on take 1's first frame (face large, three-quarter, mist off the brow, banners and wheel rim at the left and lower left). Karna's hair part shifts a little around 2.3 s; the landing matches. |
| transition-cow | leepWOoFdADEKXvjgX0D | 25 | 5.0 s | prompts/transitions.json | Opens on panel 1 (surf and hut), lifts along the coast over the hills and ridge, lands on the sleeping-Parashurama terrace (scene 5 composition). Background movement only; surf, mist, smoke move. |
| transition-curse | 9PhwEQ1FkDpb3ikcmmsA | 25 | 5.0 s | prompts/transitions.json | Opens on panel 2 (hermitage earth, sun flare), pushes into dust until haze fills the frame, thins into the battlefield and lands on the scene 7 composition (Karna at the wheel, Arjuna and Krishna). |
| transition-heave | pqJuMtLxdLPAJaINdQ1y | 25 | 5.0 s | prompts/transitions.json | Opens on panel 3 (arrow over cracked earth), whips along, dust fills the frame, lands on the scene 8 composition (Karna at the swallowed wheel, hand open). |

Spent in this run: takes 290 + transitions 75 = 365. Awaiting gate 3.
