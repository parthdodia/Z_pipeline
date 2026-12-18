# markandeya-pralaya: art notes

## Estimate (budget rule, step 1b), 2026-12-16
Cap `format.budgetCredits` 1,200. Ledger: no OpenArt spend recorded for this video before this run.

| Item | Count | Each | Credits |
|---|---|---|---|
| Character sheets (markandeya, narayana; new, text2image 16:9 4k) | 2 | 20 | 40 |
| Wardrobe sheets (markandeya, narayana; new, template 1b) | 2 | 20 | 40 |
| Paintings with two figures (5-boy, 8-narayana: two kit cards) | 2 | 38 | 76 |
| Paintings with one figure (1, 2, 6, 7, 9: Markandeya kit card) | 5 | 24 | 120 |
| Paintings with no figure (3-suns, 4-flood; priced like one reference to be safe) | 2 | 24 | 48 |
| Camera-led takes (Vivix W1, element2video, 720p; 9 paintings = takes 1+2, 3+4, 5+6, 7+8, 9) | 5 | ~90 | ~450 |
| **Total** | | | **~774** |

Under the cap; no trims. Takes to be quoted with `openart_model_cost` before the first one (after gate 2).
This run (sheets + wardrobes only): 80 credits, the amount the owner confirmed.

## Plan (from storyboards/markandeya-pralaya.storyboard.json; 9 paintings, one per plan id)
| id | scene | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-sage | hook | opener (face): Markandeya's face close over the black water, arm reaching | Markandeya | (none named; brief: torn ash-grey bark wrap) | markandeya |
| 2-far-banyan | tree | far banyan, small glowing seated child, sage wading from behind | Markandeya | (none named) | markandeya |
| 3-suns | suns | seven suns over dried seas, fire Samvartaka burning gods' silhouettes | none | - | - |
| 4-flood | flood | elephant clouds, lightning, the Earth sinking | none | - | - |
| 5-boy | banyan | the boy on the bough, inviting; sage below in wonder | Narayana, Markandeya | (none named) | narayana, markandeya |
| 6-inside | inside | the whole world inside the boy, sage small on a river bank | Markandeya | (none named) | markandeya |
| 7-gust | gust | the gust hits the sage, inner world behind | Markandeya | (none named) | markandeya |
| 8-narayana | smile | the boy smiles, "I am Narayana", robe billowing; sage soaked below | Narayana, Markandeya | (none named; brief: yellow silk robes) | narayana, markandeya |
| 9-creation | loop | creation starts, sage's gold-lit face, empty bough; loopShift grade-night | Markandeya | (none named) | markandeya |

Characters: main **Markandeya** (7 of 9 paintings); recurring **Narayana as a boy** (5, 8; a far silhouette in 2).
No one-off figures with faces (the gods in 3 are faceless silhouettes; the host in 6 is small).
The plan names no `wear` yet; the wardrobes below give it items to name (the bark wrap for the flood paintings,
the yellow silk robes for the boy).

## Research (step 3)
Fact sheet Characters section, checked in the primary text (`show.mjs mahabharata-ganguli 3.187.1-3, 3.187.19-21, 3.187.26-3.188.2`):
- **Markandeya:** "of Bhrigu's race" [S1 3.187.21]; none so long-lived but Brahma, "neither all-destroying Death, nor dotage
  that causeth the decay of the body, hath any power over thee" [S1 3.187.1, 3.187.3]; fatigued, wandering the flood in
  affliction [S1 3.187.19]; lived on fruits for centuries inside the boy [S1 3.187.26]; worships the boy's feet, joins
  his palms [S1 3.187.28-29]. **Not stated:** age shown, face, hair, beard, skin, dress (all design choices).
  Note: the text says dotage has no power over him; the plan (and these sheets) paint him old and gaunt, worn by
  grief and the flood, a design choice the plan already flags.
- **Narayana (the boy):** "face fair as the lotus or the moon", "eyes large as petals of a full blown lotus"
  [S1 3.187.20]; "endued with the lustre of the Atasi flower" (flax: a blue flower), "decked with the mark of
  Sreevatsa" [S1 3.187.20], on his breast [S1 3.187.27]; "blazing effulgence" [S1 3.187.21]; "attired in yellow robes",
  smiling [S1 3.187.27]; "well-shaped feet with soles bright as burnished copper and well-decked with toes of mild red
  hue" [S1 3.187.28]; seated on a conch overlaid with a celestial bed, on a far bough [S1 3.187.19-20].
  **Not stated:** age in years, hair, jewellery, crown (design choices).

## Character sheets and wardrobes (step 4), 2026-12-16
Model GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png, 20 credits each; OpenArt Personal Project / folder
`markandeya-pralaya`. Results and prompts in each `art/characters/<name>/<name>-sheet.md`.

| Image | History | Resource | Credits | Verdict |
|---|---|---|---|---|
| `characters/markandeya/markandeya-sheet-v1.png` | 5qgcYo37lm0a3204g9wU | QZkB4sVxsdpybcEG0Fg8 | 20 | hit: six matching views, gaunt white-haired sage, two arms, neutral |
| `characters/narayana/narayana-sheet-v1.png` | 1N7t4Xj4tjVkYK7LEakL | O6B9euLb1nCNCiyPOkfV | 20 | hit, with a note: skin periwinkle-lavender, lighter than the deep blue asked |
| `characters/markandeya/wardrobe/markandeya-wardrobe-v1.png` | bbnU2NUWykV0nMgnOPo4 | pOHD0L7Zn4EQE7DCZV1n | 20 | hit: 11 items, all cut cleanly (water pot reads a bit like a kettle) |
| `characters/narayana/wardrobe/narayana-wardrobe-v1.png` | W7WhGXHWuq3OetISG0hl | HLlVa1uA8uC29wqOubsh | 20 | hit: 12 items, all cut cleanly |

Run total: 80 credits (balance 8,368 before).

**Wear suggestions for the plan** (the plan names none yet; for the owner or the next run to apply):
- Markandeya in 1, 2, 5, 6, 7, 8, 9: `wrap-bark-torn`, `girdle-bark-cord` (bare-chested, as the briefs say).
- Narayana in 5 and 8: `dhoti-yellow-silk`, `upper-cloth-yellow-silk`, `conch-seat` (no crown, as the briefs say;
  8's billowing robe is the upper cloth). In 5 the brief already gives yellow robes at the first sighting (flagged
  there as a design choice; the text names them at the second sighting, 3.187.27).

## Scene paintings (steps 5-7), 2026-12-16
OpenArt Personal Project / folder `markandeya-pralaya`. GPT Image 2.5 Flare, 9:16, 2k, medium, png. The plan names no
`wear`, so (skill step 6) each figure took **their sheet as `resource:<id>`** (Markandeya `QZkB4sVxsdpybcEG0Fg8`,
Narayana `O6B9euLb1nCNCiyPOkfV`), with the outfit written in the prompt (Markandeya: torn ash-grey bark wrap, bare
chest; Narayana: yellow silk dhoti and upper cloth, white conch seat with a silk bed, no crown) and the sheets' base
wraps forbidden. 3 and 4 have no figures: text2image (10 credits each, no reference needed).
Fact-check: every brief read against Ganguli 3.187.14-27 (`show.mjs`); all details match (seven Suns drink the
waters, Samvartaka driven by the wind consumes gods [3.187.15-16]; clouds "looking like herds of elephants", lightning,
twelve years, Ocean oversteps, mountains sunder, Earth sinks [3.187.16-18]; banyan, conch, celestial bed, far bough
[3.187.19-20]; the inner world [3.187.22-25]; centuries, gust of wind [3.187.26]; yellow robes, smile [3.187.27]).
No script/text disagreement found. Prompts: template 2 with the STYLE block word for word; full text in each OpenArt history.

| Painting | History | Resource | Refs | Credits | Verdict |
|---|---|---|---|---|---|
| `scene-1-hook-sage.png` | fwAnZzLwlY4Ci3PXo7xC | Vn55vC4YV2RCixik1R2w | M sheet | 24 | hit |
| `scene-2-far-banyan.png` | NrwhsI6FODIwcU8Y9LqQ | CDcR7qz0lwJ3byLleLon | M sheet | 24 | hit |
| `scene-3-suns.png` | BMchZvQkZs8sLvp9joDl | R09n76N1pC26BWkqjsXm | none (text2image) | 10 | hit |
| `scene-4-flood.png` | H2KljjBytHJzrzAxYMd9 | ZYTNLLwhGWE2IvGhKfKd | none (text2image) | 10 | hit, flag: very literal elephants |
| `scene-5-boy.png` | y8qZg7c1nd3l0ZKdykS8 | Zf3Z72YGKmqhUryYdZ3q | N + M sheets | 38 | hit, small miss: swell band |
| `scene-6-inside.png` | MqaIqGjaOH96ahQ7aGwN | ljEMFU5Wajj24wzDhF49 | M sheet | 24 | mixed: four-armed gods, cream wrap, sage low |
| `scene-7-gust.png` | 2vx41wwW19xzQ8lr5tMF | BFZYyniVcnUDMpkMMwLy | M sheet | 24 | hit |
| `scene-8-narayana.png` | IZANwikjdY6PAtPnafdr | eg8ZwTf5QAhvArvMs06W | N + M sheets | 38 | hit |
| `scene-9-creation.png` | tSGYM2zcvsDDrPJ5hVyh | xDG8gWJekzidshkkUm91 | M sheet | 24 | hit, note: a softer finish |

Run total 216 credits (balance 8,288 → 8,072); within the 244 confirmed. Video so far: 80 + 216 = 296 of the 1,200 cap.
Contact sheet: `scenes-contact.jpg`.

### Review
- **1-hook-sage (opener, face):** strong scroll-stopper. Gaunt face on model, eyes at about 18% height (clear of the
  hook band), ember line on the horizon, empty black sea, right arm reaching low right with drips (the swing bridge).
  Ash-grey bark wrap at the waist. The sky is plain black rather than ash with a bone-white light; it works.
- **2-far-banyan:** vast banyan with roots in the sea, a tiny seated silhouette on a white conch inside a large round
  gold glow (the bridge to 3), gold path on the water, sage small from behind in the lower left, hand raised. The child sits in
  the main fork rather than out on a far bough; the sky is a lighter grey-violet than "ash".
- **3-suns:** exactly seven Suns in an arc, the nearest huge at the top (bridge to 4); a wind-bent fire wall with seven
  crowned, faceless, two-armed god silhouettes; cracked bed, steaming pools, dead white trees. Matches the brief.
- **4-flood:** the clouds came out as actual elephant heads with tusks and trunks, not cloud shapes that only suggest
  them. It is striking and true to "looking like herds of elephants", but more literal than the brief's design choice;
  your call. The lightning-lit hollow at the top, steaming embers, the splitting mountain with sliding boulders and the
  big black foreground wave (bridge to 5) are all there.
- **5-boy:** Narayana on model (sheet face, topknot, Sreevatsa, yellow silk, white conch with a silk bed, no crown,
  open hand of invitation, closed smiling mouth, gold glow); the sage, unmistakably different, waist-deep from behind with
  his hands to his chest/face and his face lifted. Miss: the dead-sea swell fills only the bottom quarter, not the lower half
  the 4→5 element bridge asks for. The bridge can still land on that band. The boy's face is a little "cute" (large anime-like eyes).
- **6-inside:** rich and colourful, everything the text lists (two rivers, white cities with South Indian gopurams,
  snow peaks and golden Meru, sun and moon, lions, tigers, elephants, boars, fire sacrifices, ploughing, the gods on
  clouds with Indra on a white elephant) under a dark arch. Misses: (a) several gods have **four arms** although the prompt
  asked for two (iconographically normal for many deities, but not what was asked); (b) the sage wears a **cream knee-length
  wrap** that looks like the sheet's base garment, not the ash-grey bark; (c) the sage stands low (head at about 75%,
  legs into the bottom fifth), so the captions may cover him. The arch reads more like a rock cave mouth than a boy's mouth.
  Recommend: accept if the four arms are fine with you; otherwise a repaint (24) or an OpenArt edit (~30).
- **7-gust:** strong action: the sage hurled back by the gust, hair, beard and torn wrap streaming, two arms thrown up,
  leaves and dust; the inner world with gopurams, river, sun and moon behind; the dark arch at the top. Face on model.
- **8-narayana:** the boy's face large in the upper centre (the face bridge from 7 lands), smiling with lips parted,
  open hand, Sreevatsa, conch, a huge billowing yellow robe in the right foreground (the cloth bridge to 9), leaves
  falling, a gold thread on the horizon; the soaked sage chest-deep in spray in the lower left, looking up. The sage's head sits
  a little low (about 62-74%).
- **9-creation:** framed like 1 (face large, eyes at about 20%) for the loop; gold dawn light on the water across the
  lower half (bridge from 8), sun rising, birds, pink lotus, green land and a river, the banyan behind with an empty bough.
  The sage faces nearly front rather than three-quarter, and the finish is softer and smoother (fewer hard planes) than the
  rest of the set. His wrap reads pale grey.
- **Bridges checked (skill step 8):** every painting k+1 shows its `to` large in frame. The one weak bridge is 4→5 (swell band small).
- **Narayana's skin** is the sheet's periwinkle-lavender (noted at the sheet step); 5 and 8 match it and each other.
- No plan changed: every painting shows its brief's scene.
- Status: **waiting for gate 2** (owner approves the scenes in Studio).

## Camera-led takes (step 8), 2026-12-16
OpenArt Personal Project (LFs1ENKq3Oj69moStFSZ) / folder `markandeya-pralaya` (GyjlsETNUYv4qje12ri9). Vivix W1, element2video,
720p, 9:16, no start/end frame: the paintings go in as `Image 1..3` references (exact approved files, no code edits; resources
from the notes above). Balance at the start of this run: 8,072. Run cap: 90 credits (owner-confirmed).

### Take 1: `clip-scene-1-hook-sage` (paintings 1-hook-sage + 2-far-banyan, lands on 3-suns)
- Length: scene "hook" 6.8 s + scene "tree" 5.0 s = 11.8 s, plus about 1 s settled on the landing painting = 13 s.
  Marks: 0-6.8 s Image 1; morph into Image 2 at about 6.8 s; 6.8-11.8 s Image 2; flare and landing on Image 3 at about 11.8 s; 11.8-13 s settled on Image 3.
- Price quoted with `openart_model_cost` (vivix-w1, element2video, 13 s, 720p, 9:16): **80 credits**.
- References: Image 1 = scene-1-hook-sage (Vn55vC4YV2RCixik1R2w, history fwAnZzLwlY4Ci3PXo7xC); Image 2 = scene-2-far-banyan
  (CDcR7qz0lwJ3byLleLon, history NrwhsI6FODIwcU8Y9LqQ); Image 3 = scene-3-suns (R09n76N1pC26BWkqjsXm, history BMchZvQkZs8sLvp9joDl).
- Lore check [S1]: the universe is one dead expanse of water and Markandeya alone wanders it in grief [3.187.19]; he sees a
  vast banyan and, on a far bough, a boy on a conch [3.187.19-20]. Painting 3 is the narration's flashback ("Earlier"): seven
  Suns drink the seas, the fire Samvartaka consumes the gods [3.187.15-16]. The boy in painting 2 is Narayana, alive; he sits
  still on his conch seat. Nobody in this take is dead, asleep or unconscious.
- Objects: the banyan and its bough stay fixed; the conch seat rests on the bough and does not move; only leaves, dripping
  aerial roots, water, hair, beard, wrap and the glow's light move. No object rides or is carried. Lore: no self-moving object.
- **Result:** history NgWRlOyOTRWaOwL44Bxq, resource jLKGvjlUDhxUNONx40dp, 13.5 s, 720x1264, 24 fps; **80 credits** (balance 8,072 -> 7,992).
  Fetched as `clips/clip-scene-1-hook-sage.mp4` (13.542 s, soundtrack removed; contact `clips/clip-scene-1-hook-sage-frames.jpg`).
- **Review (from the 5 frames at 0, 3.4, 6.8, 10.2, 13.4 s; the sheet cannot show a cut that falls between two frames):**
  - Hits: opens on painting 1's face, on model (gaunt, white jata and beard, ember line, rings, a drop falling from the beard);
    the face barely moves; the banyan scene keeps the painted dark look; the take **lands exactly on painting 3** (seven Suns, fire
    wall, crowned silhouettes, cracked bed, steam) with no drift in the style; the soundtrack is already removed.
  - Misses / doubts: (1) **the sage is missing from the banyan part** (6.8 s and 10.2 s): painting 2 has him small at the lower
    left, wading; the take shows only the tree and an empty sea. (2) the banyan is **smaller and rounder** than painting 2's,
    and the move there reads as a push-in, **not an arc**; the child on the conch is a tiny seated figure inside the glow (fine, still).
    (3) the swing wipe starts **early** (a large hand enters at the left at 3.4 s, prompt said about 6 s); which hand it is cannot
    be told from one frame (painting 1's reaching arm is on the right). (4) the face at 0 s is slightly smoother and more modelled
    than the painting's flat planes (mild drift toward render). (5) the glow-to-sun hand-over (10.2 -> 13.4 s) and the wipe
    (3.4 -> 6.8 s) each fall between frames, so **a hard cut cannot be ruled out from the sheet**; Studio's gate-3 grid should
    be watched at those two moments.
  - Verdict: usable as a first take for the owner to judge at gate 3, with the missing sage (and an early wipe) as the weak
    points. A redo (`-v2`, 80 credits) is not made: it would take this run past the 90 credits confirmed (80 spent).
- Prompt (full text sent):

```
Lore: the great flood has ended the world, and the universe is one dead, shoreless expanse of black water. The ancient sage Markandeya, of Bhrigu's race, alone has survived, and he wanders it in grief and exhaustion with nowhere to rest. Then, far across the water, he sees a vast banyan tree and on a far bough a small child seated on a conch, the god Narayana, alive and still, and wonder fills the sage. The story then looks back to the end of the age before the flood, when seven blazing Suns drank up the seas.

0-6.8 s, Image 1: the camera holds close at water level on the sage's gaunt face, filling the upper frame, and drifts a little closer. His face hardly moves: only his lips part slightly, one slow blink, his white hair and beard stir, drops fall from his beard, rings spread on the black water round him, embers pulse on the far horizon. His right arm reaches low to the right, the open hand still. At about 6 s his reaching arm and open hand swing across the lens like a wipe, filling the frame, then clear, and the camera sweeps on at once over the black water, without any cut, one continuous shot.
6.8-11.8 s, Image 2: the same continuous move arrives at the far banyan with a small pale-gold glow at the heart of its crown, and the camera arcs low over the water toward it, brisk, a quarter-orbit in about three seconds. The sage, small and seen from behind at the lower left, is a still shape in the water, one hand raised. The banyan and its bough stay fixed; only leaves stir, aerial roots drip, ripples run on the water. The small seated child on the conch seat does not move; only the pale glow breathes softly. At about 10.5 s the glow flares to white and fills the whole frame, no cut, one continuous shot, and out of the white a blazing white-hot sun disc burns large at the top of a black-red sky.
11.8-13 s, Image 3: the camera settles on the burning sky of the cracked dry river bed, seven Suns in a great arc, the wall of fire along the horizon, steam rising from the last pools, arriving exactly on Image 3 and holding.

Smooth, weighty camera, like a crane and dolly on a film set; no shaking, no zoom bursts. STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes. Flat 2D painted planes all the way through, not a 3D render, no smooth CGI shading, no glow or starburst effects. Exactly two arms on each figure, no morphing of faces, no new figures, no extra people, no text.
```
- 2026-12-17 clip clip-scene-1-hook-sage: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_2bbc02dee8507251b68e8854f1e8ba4f_1797482642603_9502f7ca.mp4 — 13.542s, 325 frames, 22.1 MB

### Take 2: `clip-scene-3-suns` (paintings 3-suns + 4-flood, lands on 5-boy)
- Length: scene "suns" 5.5 s + scene "flood" 5.0 s = 10.5 s, plus about 1.5 s settled on the landing painting = 12 s.
  Marks: 0-5.5 s Image 1; tilt-up and sun-to-thunderhead morph at about 4.5-5.5 s; 5.5-10.5 s Image 2; wave fills the frame at about 9.5 s and settles into the dead sea by 10.5 s; 10.5-12 s settled on Image 3.
- Price quoted with `openart_model_cost` (vivix-w1, element2video, 12 s, 720p, 9:16): **75 credits**.
- References (the exact approved files, no code edits, no `edits/` folder): Image 1 = scene-3-suns (R09n76N1pC26BWkqjsXm, history BMchZvQkZs8sLvp9joDl);
  Image 2 = scene-4-flood (ZYTNLLwhGWE2IvGhKfKd, history H2KljjBytHJzrzAxYMd9); Image 3 = scene-5-boy (Zf3Z72YGKmqhUryYdZ3q, history y8qZg7c1nd3l0ZKdykS8).
- Lore check [S1]: seven Suns drink the waters, Samvartaka consumes the gods [3.187.15-16]; clouds like herds of elephants, wreathed in lightning,
  rain twelve years, the ocean oversteps, mountains sunder, the Earth sinks [3.187.16-18]; then the one dead expanse of water, the banyan,
  the boy on the far bough [3.187.19-20]. Nobody is dead, asleep or unconscious on screen: the gods are faceless fire-silhouettes
  (burning, no wounds shown, per the plan), and on the landing painting the boy and the sage are alive and still.
- Objects: the dead trees, stones and cracked bed stay fixed; the elephant-shaped clouds only churn as clouds (they do not walk);
  the mountain cracks and boulders slide only as the flood moves them; the conch seat is fixed to the bough and does not move.
  Lore: no self-moving or carrying object in this take.
- **Result:** history uu3MbSTXXE6yqx1EosSh, resource YJwDI5jrXC143UC08UEc, 12.208 s, 720x1264, 24 fps; **75 credits** (balance 7,992 -> 7,917).
  Fetched as `clips/clip-scene-3-suns.mp4` (12.209 s, 293 frames, soundtrack removed; contact `clips/clip-scene-3-suns-frames.jpg`).
- **Review (from the 5 frames at 0, 3.1, 6.1, 9.2, 12.1 s; a cut between two frames cannot be ruled out from the sheet):**
  - Hits: opens exactly on painting 3 (seven Suns, fire wall, crowned faceless silhouettes, cracked bed, steam, dead trees); by 3.1 s the camera has pushed in
    and the nearest Sun has grown; at 6.1 s it is in painting 4's thunderhead (lit hollow, lightning, rain, the mountain at right, steam) and at 9.2 s the
    crane has come down to the drowning land with the black wave rising at the bottom; at 12.1 s it **lands on painting 5** (the boy on the conch with his open hand,
    the sage waist-deep at lower left from behind, gold light, dead sea) with both on model, still, and the painted look kept (planes, dry-brush, no CGI gloss).
  - Misses / doubts: (1) the Sun-to-thunderhead morph and the wave-to-dead-sea settle both fall between sampled frames (3.1 -> 6.1 s and 9.2 -> 12.1 s),
    so **watch those two moments in Studio's gate-3 grid for a hard cut**; (2) the elephant clouds are the painting's literal elephants, as flagged at the paintings step;
    (3) by 9.2 s the wave is still at the bottom (not filling the frame yet), so the fill-and-settle happens in the last ~3 s, a little later than the 9.5 s mark;
    (4) the boy's face is the painting's slightly "cute" anime-like one, unchanged.
  - Verdict: good first take for the owner to judge at gate 3; no redo made (it would also take this run past the 90 credits confirmed).
- Prompt (full text sent):

```
Lore: at the end of an age, before the great flood, seven blazing Suns drink up every river and sea, and the world-fire Samvartaka, driven by a hurricane wind, races across the dried land and burns the gods; the sight is terrible and majestic. Then clouds like herds of elephants, wreathed in lightning, rain on the burnt world for twelve years, the ocean oversteps its shores, the mountains break apart and the Earth sinks, until the universe is one dead expanse of water, where a banyan tree stands and, on its bough, the boy Narayana sits above the old sage Markandeya.

0-5.5 s, Image 1: the camera pushes in low over the cracked ash-grey river bed, brisk, looking up toward the sky of seven Suns. The Suns flare and pulse in their great arc, the last shallow pools flash to white steam, heat shimmers, and the wall of fire along the horizon races sideways in the hurricane wind, its flames bent flat. The tall crowned, faceless black silhouettes of the gods stand inside the fire with arms raised and are burned away by it, only flicker and fading, no faces and no wounds. The dead white trees and the stones in the foreground stay fixed. At about 4.5 s the camera tilts up to the nearest Sun, its white-hot disc swells until it fills the whole frame, and the glare cools and darkens into the pale, lightning-lit hollow at the heart of a thunderhead, no cut, one continuous shot, arriving at 5.5 s on Image 2.

5.5-10.5 s, Image 2: the camera cranes down brisk through the thunderhead's pale hollow, past the huge dark elephant-shaped storm clouds, which only churn and roll as clouds do, they do not walk. Lightning forks along their edges, slanting rain hammers down, the last red embers hiss into steam, brown-black water rises over the burnt land from every side, and the mountain on the right cracks apart so that boulders slide down into the water, moved only by the flood. At about 9.5 s the huge black wave in the foreground rolls up to the lens and fills the whole frame, no cut, one continuous shot, and its dark surface flattens and settles into the long flat swell of a dead sea, arriving at 10.5 s on Image 3.

10.5-12 s, Image 3: the camera settles at water level on the banyan's glowing bough. The boy Narayana, alive, sits on his white conch seat, which is fixed to the bough and does not move, and holds his open hand toward the sage; the old sage Markandeya, alive, waist deep in the water at the lower left, stands still. Only a few leaves stir and the gold light and water glints breathe softly. It arrives exactly on Image 3 and holds.

Smooth, weighty camera, like a crane and dolly on a film set; no shaking, no zoom bursts. STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes. Flat 2D painted planes all the way through, not a 3D render, no smooth CGI shading, no glow or starburst effects. Exactly two arms on each figure, no morphing of faces, no new figures, no extra people, no text.
```
- 2026-12-17 clip clip-scene-3-suns: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6fc0bf94fa6b53f8c192dd5ac5a4ef31_1797482816543_9f3d1d6c.mp4 — 12.209s, 293 frames, 24.7 MB
- Status: take 2 **waiting for gate 3** (owner approves the clips in Studio).

### Takes 3, 4, 5 (this run, 2026-12-17)
Same place and settings as above (Personal Project / folder `markandeya-pralaya`; Vivix W1, element2video, 720p, 9:16, references
only, the exact approved paintings, no code edits). Run cap 270 credits (owner-confirmed); quotes with `openart_model_cost`:
15 s = 90, 12 s = 75, 7 s = 50, **215 credits in all** (balance 7,917 -> 7,702). Lengths from the scenes: take 3 = banyan 7.3 + inside 6.4 = 13.7 + ~1.3 settled = 15 s;
take 4 = gust 5.0 + smile 5.5 = 10.5 + 1.5 = 12 s; take 5 = loop 5.9 + ~1.1 = 7 s. Lore for all three: Ganguli 3.187.19-3.188.12 via the fact sheet [S1];
nobody is dead, asleep or unconscious in any of them. **Lore flag: no object moves by itself or carries anyone.** The banyan and its bough are fixed,
the conch seat rests on the bough and never moves, the boy's yellow robe only billows on his seated body in the gust, the land inside the boy stays fixed.

#### Take 3: `clip-scene-5-boy` (5-boy + 6-inside, lands on 7-gust)
- History posvhNrkGmZidbtWxUvV, resource O2h4uJ9JkDqoPvz24CuO, 15.06 s, 720x1264, 24 fps, **90 credits**. Fetched `clips/clip-scene-5-boy.mp4` (15.042 s, 361 frames, soundtrack removed; `clip-scene-5-boy-frames.jpg`).
- References: Image 1 = 5-boy (Zf3Z72YGKmqhUryYdZ3q), Image 2 = 6-inside (ljEMFU5Wajj24wzDhF49), Image 3 = 7-gust (BFZYyniVcnUDMpkMMwLy).
- **Review (frames at 0, 3.8, 7.5, 11.3, 14.9 s):**
  - Hits: opens on painting 5 (boy on the conch in yellow, sage waist-deep from behind at lower left); a brisk push-in toward the boy by 3.8 s, his open hand
    lifting, lips parting; the dive into the open mouth works (7.5 s: the mouth's dark round with the inner world seen through it); by 11.3 s the camera is under the
    dark arch over painting 6's world (rivers, gopurams, Himavat, Meru, gods on clouds with Indra on the elephant, sun and moon), sage small on the bank with a hand shading his eyes.
  - **Misses:** (1) **it does not land on painting 7.** At 14.9 s it is still the wide inner world; the sage is only beginning to brace (hair streaming, body leaning), the gust
    never fills the frame and the close-up of the sage in the wind never arrives. The "crane-rise and quarter-orbit" is also barely visible (11.3 and 14.9 s are the same view).
    (2) The mouth is a **literal mouth with tongue and teeth**, not the plain dark arch of painting 6, and the boy's face at 3.8 s is smoother and more 3D/cartoon-modelled than the painting
    (mild drift toward render, the "cute" face noted at the paintings step). (3) The 5->6 hand-over (3.8 -> 7.5 s) and the arch entry fall between sampled frames; a hard cut cannot be ruled out from the sheet.
  - Verdict: **a bad take on its last hand-over** (the 6 -> 7 landing is missing). A redo alone (`-v2`, 90 credits) would take this run past the 270 confirmed (215 spent), so none was made;
    the owner can ask for one at gate 3 (a redo should put the gust earlier, about 11 s, and drop the crane/arc wording for a plain push-in).
- Prompt (full text sent):

```
Lore: after the great flood the universe is one dead expanse of black water, and the old sage Markandeya, last of all living things, has found a boy on a banyan bough, the god Narayana, alive and calm. The boy invites the tired sage to rest inside his body, and the sage enters his mouth. Inside the boy lies the whole world, bright with cities, rivers, sun, moon and every god; the sage wanders there for centuries, until a gust of wind will blow him out again. Wonder, then awe.

0-7.3 s, Image 1: the camera pushes up from the dead-sea swell toward the bough, brisk, in one clear move. The boy Narayana sits on his white conch seat, which is fixed to the bough and does not move, and hardly moves: his open hand lifts a little toward the sage and his lips part. The old sage Markandeya, waist-deep in the water at the lower left, seen from behind, bows his head and stays almost still. Leaves stir, the boy's gold-white light pulses softly, the water glints. At about 6.3 s the camera dives toward the boy's face and into his open mouth, a dark round that fills the whole frame, no cut, one continuous shot, and the dark round becomes the huge dark arch edged in pale light at the top of Image 2, seen from inside.

7.3-13.7 s, Image 2: the camera crane-rises and arcs a quarter-orbit over the glowing inner land, brisk, in about three seconds, under the dark arch. The tiny sage on the river bank hardly moves, his hand shading his eyes. The land stays fixed; two silver-blue rivers glitter, smoke curls from the white cities, clouds and the sun and moon drift across the sky, the small gods on the clouds sway slightly. At about 12.7 s a great gust of white wind, dust and torn cloud rushes down from the arch and fills the whole frame, no cut, one continuous shot, and the white rush clears onto the sage in the wind, arriving exactly on Image 3.

13.7-15 s, Image 3: the camera settles close on the sage, bracing in the gust, his white hair, beard and torn wrap streaming sideways, dust and leaves tearing past, the inner world small behind him, arriving exactly on Image 3 and holding.

Smooth, weighty camera, like a crane and dolly on a film set; no shaking, no zoom bursts. STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes. Flat 2D painted planes all the way through, not a 3D render, no smooth CGI shading, no glow or starburst effects. Exactly two arms on each figure, no morphing of faces, no new figures, no extra people, no text.
```
- 2026-12-17 clip clip-scene-5-boy: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_167e844f530ada00d6c8a00555a9ac7f_1797483236308_da9e7ce9.mp4 — 15.042s, 361 frames, 28.7 MB

#### Take 4: `clip-scene-7-gust` (7-gust + 8-narayana, lands on 9-creation)
- History zsHSyzVx2hI4To7FCzWF, resource pKlxvqvWBJFxYGq7qFRD, 12.21 s, 720x1264, 24 fps, **75 credits**. Fetched `clips/clip-scene-7-gust.mp4` (12.209 s, 293 frames; `clip-scene-7-gust-frames.jpg`).
- References: Image 1 = 7-gust (BFZYyniVcnUDMpkMMwLy), Image 2 = 8-narayana (eg8ZwTf5QAhvArvMs06W), Image 3 = 9-creation (xDG8gWJekzidshkkUm91).
- **Review (frames at 0, 3.1, 6.1, 9.2, 12.1 s):**
  - Hits: opens exactly on painting 7 (sage bracing, hair, beard and wrap streaming, two hands up, gopurams and river behind, the dark arch and sun and moon above), on model and with the wind
    energy; by 6.1 s it is on painting 8's world (the boy on the conch in yellow, the sage small and soaked at lower left in a dark sea, spray); at 9.2 s the camera is close on the boy,
    mouth open as he speaks, his open hand toward the lens and the yellow upper cloth filling the right side; at 12.1 s it **lands on painting 9** (the sage chest-deep, gold-lit, face lifted, sun, birds, lotus, banyan top-left, gold water).
  - Misses / doubts: (1) the **eyes-to-eyes face bridge (7 -> 8) falls between 3.1 and 6.1 s**, and the exit out through the arch is not seen; the 3.1 s frame shows the face still wide-eyed
    with only a slight push; a hard cut cannot be ruled out here, **watch that moment in Studio**. (2) the robe fill and the dawn-sweep (9.2 -> 12.1 s) also fall between frames. (3) The boy's face at 6.1 and 9.2 s is smoother and more 3D/cartoon-modelled than the painting
    (curled hair, shaded cheeks), and the sage's pose at 9.2 s is not sampled; the painted flat-plane look is partly lost on him. (4) The sage at 12.1 s sits slightly lower and wider than painting 9, with the banyan at top left rather than far behind.
  - Verdict: usable, for the owner to judge at gate 3; the 7 -> 8 hand-over is the one to watch.
- Prompt (full text sent):

```
Lore: after centuries inside the boy-god's body, never finding its limits, the old sage Markandeya is caught by a gust of wind and blown out through the boy's mouth. He lands in the dead black sea beneath the banyan, and sees the same boy again on the same bough, in yellow robes. The boy, Narayana, smiles and says 'I am Narayana'; he will sleep in the form of a boy until Brahma wakes and creates all things again. Shock, then wonder, then calm.

0-5 s, Image 1: the camera arcs quickly round the sage as the gust hits, a quarter-orbit in about three seconds, brisk. Markandeya braces, his white hair, beard and torn wrap streaming sideways, his two hands thrown up, dust, torn cloud and leaves tearing past; the land behind him stays fixed. At about 4 s the camera is carried up and out through the dark arch on the wind and pushes into his wide eyes until they fill the whole frame, no cut, one continuous shot, and a second pair of eyes, calm as lotus petals, opens in their place on a child's face in gold light, arriving at 5 s on Image 2.

5-10.5 s, Image 2: the camera holds close on the boy Narayana's calm face, a slow gentle push, brisk enough to feel alive. The boy hardly moves: his lips move as he speaks and a gentle smile rests on his face, one hand open as if giving. He sits on his white conch seat, which is fixed to the bough and does not move. The sage Markandeya, alive, soaked and chest-deep in the black water at the lower left, small and almost still, looks up. Spray whips off the water, banyan leaves fall, the gold thread on the horizon glows. At about 9.5 s the boy's yellow silk robe, worn by him as he sits, billows hard in the gust across the lens and fills the whole frame, no cut, one continuous shot, and its gold turns into a broad sweep of golden dawn light on the water, arriving exactly on Image 3 at 10.5 s.

10.5-12 s, Image 3: the camera settles at water level on the sage's gold-lit face, golden light running across the water, the banyan far behind, holding.

Smooth, weighty camera, like a crane and dolly on a film set; no shaking, no zoom bursts. STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes. Flat 2D painted planes all the way through, not a 3D render, no smooth CGI shading, no glow or starburst effects. Exactly two arms on each figure, no morphing of faces, no new figures, no extra people, no text.
```
- 2026-12-17 clip clip-scene-7-gust: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_cda8bc329a27169efec41b187c1feaba_1797483227532_e82af401.mp4 — 12.209s, 293 frames, 21.7 MB

#### Take 5: `clip-scene-9-creation` (9-creation, lands on 1-hook-sage: the loop)
- History 3yj4B3ivGQmSA3HEaw6P, resource BzfUYVYDe73MAMbSsuQX, 7.21 s, 720x1264, 24 fps, **50 credits**. Fetched `clips/clip-scene-9-creation.mp4` (7.209 s, 173 frames; `clip-scene-9-creation-frames.jpg`).
- References: Image 1 = 9-creation (xDG8gWJekzidshkkUm91), Image 2 = 1-hook-sage (Vn55vC4YV2RCixik1R2w).
- **Review (frames at 0, 1.8, 3.6, 5.4, 7.1 s):**
  - Hits: the best of the three. Opens on painting 9 (gold-lit sage chest-deep, sun, banyan, lotus, gold water), the camera creeps in with his gaze lifting, birds lift off at 1.8-3.6 s; at 5.4 s the camera is **inside his eye** (macro
    of the eye, brow and nose, the flat planes kept); at 7.1 s it **lands on painting 1's black sea**: the same gaunt face with white jata and beard, the ember line on the horizon, rings on the water, the right arm reaching low with drips. The loop closes on the opener.
  - Misses / doubts: (1) the eye-to-dark hand-over (3.6 -> 5.4 -> 7.1 s) falls between frames, so a cut cannot be ruled out; the 5.4 s macro is a slightly realistic eye (brown iris with highlights) rather than a flat-plane one. (2) The landing is a little wider and lower than painting 1 (face about 55% of the height, eyes near 25%, more body and water visible), so the loop seam in Studio's grid should be watched for a small jump. (3) The lighting and finish are softer than the painted set.
  - Verdict: good, for the owner to judge at gate 3.
- Prompt (full text sent):

```
Lore: the boy-god Narayana has vanished, and the old sage Markandeya, alone in the water beneath the empty banyan bough, watches the new creation start into life. Dawn breaks over the water after the end of the world. The story is a cycle: the ages turn, and the world will fall into the dark flood again. Awe and quiet rebirth, a little of the old grief gone.

0-5.9 s, Image 1: the sun rises and gold light runs across the water in the foreground. Birds lift off the water, a pink lotus opens near him, the water glints. The camera holds close at water level on Markandeya, chest-deep, a slow brisk push toward his face; he hardly moves, only his breath and his gaze lifting, his wet hair and beard stirring. The banyan far behind stays fixed, its far bough empty. At about 4.9 s the camera pushes into his wide eyes until they fill the whole frame, the golden light drains into ash, no cut, one continuous shot, and the same face is back in the black sea of Image 2, hollow and ember-lit, arriving exactly on Image 2 at 5.9 s.

5.9-7 s, Image 2: settled close at water level on his gaunt face in the dark, the ember line on the far horizon, rings spreading on the black water, his reaching arm low on the right, drops falling from his beard, holding.

Smooth, weighty camera, like a crane and dolly on a film set; no shaking, no zoom bursts. STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes. Flat 2D painted planes all the way through, not a 3D render, no smooth CGI shading, no glow or starburst effects. Exactly two arms on the figure, no morphing of faces, no new figures, no extra people, no text.
```
- 2026-12-17 clip clip-scene-9-creation: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d9736f4d97dbab9dfe8b8aac54d99fc9_1797483229075_cb656c14.mp4 — 7.209s, 173 frames, 13.4 MB

Run total (takes 3-5): 215 credits (balance 7,917 -> 7,702); video so far: 80 + 216 + 80 + 75 + 215 = 666 of the 1,200 cap.
**All five takes are now made; waiting for gate 3 (owner approves the clips in Studio).** Take 3 is the one to look at first (it never lands on painting 7).
- 2026-12-17 clip clip-scene-3-suns: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6fc0bf94fa6b53f8c192dd5ac5a4ef31_1797482816543_9f3d1d6c.mp4 — 12.209s, 293 frames, 24.7 MB
- 2026-12-17 clip clip-scene-5-boy: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_167e844f530ada00d6c8a00555a9ac7f_1797483236308_da9e7ce9.mp4 — 15.042s, 361 frames, 28.7 MB
- 2026-12-17 clip clip-scene-7-gust: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_cda8bc329a27169efec41b187c1feaba_1797483227532_e82af401.mp4 — 12.209s, 293 frames, 21.7 MB
- 2026-12-17 clip clip-scene-9-creation: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d9736f4d97dbab9dfe8b8aac54d99fc9_1797483229075_cb656c14.mp4 — 7.209s, 173 frames, 13.4 MB
- 2026-12-17 clip clip-scene-3-suns-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_ca7f768aae38a33ac723c8e061206d19_1797484269525_aae01dcd.mp4 — 13.542s, 325 frames, 24.3 MB

### Take 2 redo: `clip-scene-3-suns-v2` (owner, 2026-12-17: no two transitions in a row alike)
- Why: take 1 ends with the banyan's glow flaring white and take 2 opened with the nearest Sun swelling to a white glare: the same light flash in two clips in a row. The plan's 3-suns bridge now uses the fire Samvartaka (element, fire): `edits/plan-3-suns.json`, applied with `studio-tool plan-update`.
- Settings as take 2: Vivix W1, element2video, 720p, 9:16, references Image 1 = scene-3-suns (R09n76N1pC26BWkqjsXm), Image 2 = scene-4-flood (ZYTNLLwhGWE2IvGhKfKd), Image 3 = scene-5-boy (Zf3Z72YGKmqhUryYdZ3q). Length from the voiced scenes: suns 6.3 s + flood 5.1 s + ~1.6 s settled = 13 s. Quoted and charged **80 credits** (balance 7,702 -> 7,622).
- Prompt: take 2's prompt with the first hand-over rewritten: "At about 4.8 s the wind turns the wall of fire straight toward the camera: the flames rush across the cracked bed at the lens and fill the whole frame with orange and red fire, then thick black smoke rolls up over the flames and darkens the frame, and the camera rises up through the smoke as it thickens into dark storm cloud, no cut, one continuous shot, arriving at 6.3 s at the pale, lightning-lit hollow at the heart of a thunderhead on Image 2. Do not show a sun disc filling the frame, no white glare." Marks moved to 0-6.3 / 6.3-11.4 / 11.4-13 s, wave at about 10 s.
- **Result:** history MClPlnpdeiT1EXH2aFOs, resource ceu900ohnbUFDrKGicCN, 13.54 s, 720x1264, 24 fps. Fetched `clips/clip-scene-3-suns-v2.mp4` (soundtrack removed).
- **Review (a 0.6 s frame sheet):** hits: opens on painting 3; the camera pushes in and the fire wall with the burning god-silhouettes advances until it fills the frame (4.8-6.0 s); black smoke rolls up over it (6.6-7.2 s) and opens on painting 4's thunderhead and elephant clouds; no sun glare anywhere; the black wave fills the frame (10.8-11.4 s) and it lands on painting 5 (boy on the conch, sage waist-deep) by 12 s, on model, still, the painted look kept. Doubts: the fire-to-cloud change runs about 0.5 s later than marked (6.6-7.2 s rather than 6.3 s), and it is quick between 6.0 and 6.6 s: watch for a jump in Studio's gate-3 grid; the elephant clouds are the painting's literal elephants, as before.
- Status: waiting for gate 3 (the owner approves it in Studio; the approved `clip-scene-3-suns.mp4` stays until then).
