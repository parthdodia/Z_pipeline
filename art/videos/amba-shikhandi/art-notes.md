# Art notes: amba-shikhandi

## Estimate (budget cap 1,200 credits; Studio prices)
| Item | Count | Credits |
|---|---|---|
| Character sheets this run (Amba, Sikhandin; neutral, template 1a) | 2 x 20 | 40 |
| Wardrobe sheet (`trident` for Siva, `hindu/wrap-tiger-skin`): not in this run, the owner picked sheets only | 1 x 20 | 20 |
| Paintings, one figure (1-hook-fire, 5-vow) | 2 x 24 | 48 |
| Paintings, two figures (2-sisters, 3-refused, 4-siva, 7-fall) | 4 x 38 | 152 |
| Painting, three figures (6-arrows) | 1 x ~52 | 52 |
| Camera-led takes (7 paintings = 4 takes, Vivix W1 ~90) | 4 x 90 | 360 |
| Transitions board + 2 quick transition clips (estimate) | | ~80 |
| Already spent on OpenArt for this video (ledger) | | 0 |
| **Total** | | **~752** (under the cap; no trims) |

Sheets still missing that the plan's `figures` name: **Salwa** (3-refused) and **Siva** (4-siva) have `wear` but no
sheet in `art/characters/`, and were not picked for this run. They need a sheet (20 each) or the owner may have
them described in words instead (one-off figures). Not made here.

## Plan (storyboard plan, copied)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-fire | hook | Opener (face): Amba, ascetic, stepping into her own pyre on the Yamuna bank, ascetics far behind | Amba | hindu/garment-kusha-grass | amba (new) |
| 2-sisters | sisters | Crane-down: Bhishma (about forty) carries off the three princesses in his car, kings in pursuit | Amba, Bhishma | Amba: hindu/dhoti-crimson, hindu/shawl-green-silk, hindu/necklace-pearl-gold, hindu/bangles-gold; Bhishma: hindu/cuirass-bronze-scale, hindu/dhoti-ivory-silk, hindu/bow-black-horn | amba (new), bhishma (reuse; old man, the brief makes him younger in words) |
| 3-refused | refused | Short arc: Salwa laughs and sends Amba away in his gate court | Amba, Salwa | Amba as above; Salwa: hindu/dhoti-yellow-silk, hindu/upper-cloth-yellow-silk, hindu/crown-gold-tiered, hindu/necklace-gold-sapphire | amba (new), salwa (missing) |
| 4-siva | siva | Push: Siva appears with the trident and promises; Amba kneels | Amba, Siva | Amba: hindu/garment-kusha-grass; Siva: trident (to make), hindu/wrap-tiger-skin (to make), hindu/rudraksha-mala | amba (new), siva (missing) |
| 5-vow | vow | Hero move, low-angle push: old Bhishma's vow in the Kuru assembly, Duryodhana in words | Bhishma | hindu/dhoti-ivory-silk, hindu/upper-cloth-cream-silk | bhishma (reuse) |
| 6-arrows | tenth | Push: tenth day, Sikhandin in front, Arjuna over his shoulder, Bhishma smiling with nine arrows in his mail | Bhishma, Arjuna, Sikhandin | Bhishma: cuirass-bronze-scale, dhoti-ivory-silk, bow-black-horn; Arjuna: cuirass-gold-lamellar, dhoti-indigo-silk, armlet-gold-plain, bow-and-quiver; Sikhandin: cuirass-iron-riveted, dhoti-cream-cotton, bow-ash-wood | bhishma, arjuna (reuse), sikhandin (new) |
| 7-fall | fell | Overhead: Bhishma held off the ground by the arrows through him; Sikhandin small with his bow lowered | Bhishma, Sikhandin | Bhishma: cuirass-bronze-scale, dhoti-ivory-silk; Sikhandin as above | bhishma (reuse), sikhandin (new) |

Characters: main: **Amba** (paintings 1-4; reborn as Sikhandin). Recurring: **Bhishma** (2, 5, 6, 7), **Sikhandin**
(6, 7). One-off: Salwa (3), Siva (4), Arjuna (6), Duryodhana (5, in words only), the two younger sisters, ascetics,
kings, soldiers (in words).

## Research (fact sheet, Ganguli S1)
- **Amba (Amva):** eldest daughter of the ruler of Kasi [S1 5.174.3, 5.175.2]; chose Salwa in her heart [S1
  5.175.2]; twelve years of austerity [S1 5.189.5]; builds and enters the pyre "for Bhishma's destruction" [S1
  5.190.4]. Not stated: her face, hair, skin, age or dress: all design choices.
- **Sikhandin:** born a daughter to Drupada, raised as a son, becomes a man through the Yaksha Sthuna; trained by
  Drona; strikes Bhishma with nine arrows [S1 5.191.2-5.191.5, 5.195.3, 5.195.13, 6.120.9]. Not stated: his
  appearance or armour: design choices.

## Character sheets (this run)
See `art/characters/amba/amba-sheet.md` and `art/characters/sikhandin/sikhandin-sheet.md` for prompts, design
choices and my review.

| Sheet | History | Resource | Credits | Verdict |
|---|---|---|---|---|
| amba-sheet-v1.png | vXmx0lJ3eZxjO77kmsQd | CIf1B3avycLeUPdj6YSa | 20 | all six views match; usable |
| sikhandin-sheet-v1.png | gyhunxVOtXyg3nWLT7is | pl4BQkGXmJwMXyk799EQ | 20 | all six views match; reads a little older; usable |

## Paintings (run 2026-12-31; gpt-image-2-5-flare, image2image, 2k, 9:16, medium; saved in OpenArt "Personal Project" / "amba-shikhandi")
Every prompt is in `art/videos/amba-shikhandi/prompts/paintings.json`, submitted exactly as written. Quoted price: 19
credits with 1 reference, 27 with 2, 36 with 3. Reviewed on the contact sheet (`scenes-contact.jpg`) and, for 3, 6 and 7,
at full size; not compared side by side with the kit cards.

| Painting | History | Credits (quoted) | Verdict |
|---|---|---|---|
| 1-hook-fire | 2fn8kSsNpXJwoH1UMF8P | 19 (failed; see below) | NOT MADE: the model's safety check refused it (`output_moderation_blocked`, flags self-harm and violence: a woman stepping into a fire). Prompt not reworded. |
| 2-sisters | JnT1i66guFBSck5Lr1ex | 27 | usable; Bhishma young (black hair, short beard), Amba and the sisters apart, arrows and cut standards present. View is mid-high, not a steep crane-down; the car sits lower-left and the horses run off the right edge |
| 3-refused | XfPW25JWVRR0Yp3PTmOD | 19 | good; oath hand and open hand right, Salwa clearly darker and laughing, 3 sapphire drops, 2 spears. Both figures are cropped by the side edges; only 1 Brahmana and 1 courtier show (prompt: 2 and 2) |
| 4-siva | 8aWmcKbEVog2lrbmNJKa | 19 | good; Amba's matted coil, kusha dress and folded hands, Siva with trident, tiger skin, rosary, crescent, 2 huts, ascetics incl. one prostrate. Siva's skin reads blue-grey rather than ash-white; third eye not checkable at sheet size |
| 5-vow | 8PNcVdRihlBiN0N5G9XC | 19 | good; low angle, raised right hand, Duryodhana with ruby crown, 2 lamps, lords both sides, nothing in the bottom fifth but mats and hem |
| 6-arrows | eUZtRWlSKSKNAOCzyI2i | 36 | good composition and likeness; Bhishma smiling, pierced, bow cut in two, nine on the chest, Sikhandin in front, Arjuna behind. Arjuna's banner shows a lion, not the ape; the 7-arrow line reads as one big shaft with fletchings; Bhishma's falling banner also carries an animal the brief does not name |
| 7-fall | XGUNTCsA7JgO49usPs6r | 36 | strong overhead image; arrows through the body, hands open, 3 dead, 3 banners, 2 broken cars, no helmets. But the body looks to lie on the ground among upright arrows (not clearly raised on them), far more than 40 shafts, 5 standing figures not 6 (some in blue mail), Sikhandin's car low in the frame |

### 1-hook-fire, second run (2026-12-31, reworded prompt; prompt in `art/videos/amba-shikhandi/prompts/paintings.json`)
| File | History | Credits | Verdict |
|---|---|---|---|
| scene-1-hook-fire.png | X7yeNwsTiQqqNXy49k93 | 19 | WRONG SHAPE, do not use: 1792x1344 landscape (4:3). The `settings` block of paintings.json uses snake_case names (`aspect_ratio`, `resolution`, `num_images`, `output_format`) that this model's form ignores (it wants `aspectRatio`, `resolutionTier`, `imageCount`, `outputFormat`), so it ran at the 4:3 default. Content was good. |
| scene-1-hook-fire-v2.png | nSjGYDP9uNLFVB2PyQ1X | 19 | 1296x2304, 9:16. Same prompt and reference, with the correct parameter names. Use this one. Review below. |

Review of -v2 (full-size contact sheet `scenes-contact-v2.jpg`; not compared side by side with the kit card): Amba's face matches
the sheet (oval face, high cheekbones, dark almond eyes, straight brows, firm lips); matted rope-like hair in one high
coil (not the sheet's loose hair); kusha-grass shoulder cloth in pale green and straw, no jewellery, no hands in frame;
eyes in the upper third, fierce and clear. Flames rise on every side past her shoulders, logs across the bottom, three
old ascetics with palms together on the riverbank, blurred, three exactly. Nothing cropped except the top of the hair coil
close to the edge. Weaker: the fire sits in front of and over her lower body so it reads as standing within the flames
(as the brief asks) but the shoulders and arms are semi-transparent in the flames; the style is softer and more painterly
than the flat angular planes asked for; the middle band below the chin is the busy cloth rather than calm; the bottom
fifth holds logs and flames, not only logs, embers and ash. Fix for paintings.json `settings`: rename the four keys.

## Transitions storyboard (run 2026-12-31; gpt-image-2-5-flare, image2image, 4k, 4:5, medium; OpenArt "Personal Project" / "amba-shikhandi")
Two quick transitions, exactly the storyboard's entries: after `refused` (lands on siva) and after `vow` (lands on tenth).
The plan's motion and reason for both are kept: the verse and the paintings agree with them. Prompts in
`art/videos/amba-shikhandi/prompts/transitions.json`; references scene-3-refused, scene-4-siva, scene-5-vow, scene-6-arrows.

| Sheet | History | Credits (quoted) |
|---|---|---|
| transitions/sheet-v1.png | m4MbygZNrWUZKnsIrgKF | 22 quoted; **44 measured** (balance 21,350 -> 21,306) |

The measured spend is twice the quote. A first submit was rejected for a missing reference `label` (`input_invalid`,
"creditsRefunded": 0). It may have been charged anyway, or the final price came out higher than quoted. Check the
OpenArt history before adding the ledger entry. The run added no ledger entry.

Panels: 1, 2 and 5 are Salwa's gate court (for after `refused`); 3, 4 and 6 are the hall's lamp smoke (for after `vow`).
Panels 5 and 6 are spare options. There is no text and no face in focus; panel 4 has seated lords far off and blurred.
- **after refused: panel 1.** A high view over the carved pillars, with long pillar shadows across the paving and the red
  banner in front. It already starts the plan's move: the camera lifts over the pillars while the shadows sweep round.
  Panel 2 (close on one pillar and the banner) is the backup.
- **after vow: panel 3.** Looking up into the dark beams, with lamp smoke rising into them. That is the first beat of
  the motion: the smoke thickens and is torn into battle dust. Panel 4 has blurred lords in it, and panel 6 is already
  mostly haze, which leaves the clip less smoke to travel through.
- Sounds: `wind-howl-2` (refused) and `whoosh-3` (vow); this video has no other sound cues yet.
- The crop tool cut the middle column wider than the outer ones (717x1276 against about 627x1114). All panels are still
  9:16.
- From the painting review, still open: in scene-6-arrows Arjuna's banner shows a lion, not the ape (6.120.17).
  The vow transition's end frame is that painting.

Spent this run: 162 credits measured (OpenArt 21,550 -> 21,388). The refused painting 1 appears not to have been charged.
Earlier: 40 credits (OpenArt balance 797 -> 757 expected). No wardrobe items filed in this run (the wardrobe
sheet was not picked). Reused: bhishma, arjuna sheets; every wear item except `trident` and `hindu/wrap-tiger-skin`
is already in the library; the only location, `hindu/kurukshetra`, is in the library.
- 2026-12-31 clip clip-scene-3-refused: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_df54b50f98bec30f5daa6642d86e66fb_1798741129130_522bb3bb.mp4 — 8.042s, 193 frames, 14.4 MB
- 2026-12-31 clip clip-scene-4-siva: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_ee61010d3b027360e706f1863c7a5f53_1798741163220_3321d954.mp4 — 15.042s, 361 frames, 26.9 MB
- 2026-12-31 clip transition-refused: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c4d2e38880b0acf7f8540eaa23719785_1798741133828_e5960075.mp4 — 5.042s, 121 frames, 9.6 MB
- 2026-12-31 clip transition-vow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_878826f63b41ef8a9ccb3c67bc13adff_1798741140454_9b82690d.mp4 — 5.042s, 121 frames, 10.4 MB

## Takes and quick transitions (run 2026-12-31; Vivix W1, 720p, 9:16; OpenArt "Personal Project" / "amba-shikhandi")
Prompts exactly as written in `art/videos/amba-shikhandi/prompts/takes.json` (takes) and `prompts/transitions.json`
(transitions). Quoted: 90 (15 s element2video), 55 (8 s element2video), 25 (5 s image2video). Measured balance
21,306 -> 21,111 = 195 credits, as expected. The end frames `end-refused.png` / `end-vow.png` already existed (copies of
scene-4-siva / scene-6-arrows) and were reused; their uploads reuse the scene-4 and scene-6 uploads (same bytes).

| Clip | History | Credits | File | Verdict |
|---|---|---|---|---|
| clip-scene-1-hook-fire | none | 0 | none | NOT MADE: OpenArt refused the submit (`input_invalid`, "Prompt must be 5000 characters or less"; the take's prompt is longer). Not shortened. Nothing charged. The owner must shorten that prompt (write step) |
| clip-scene-3-refused | 1739dQqusGn8KLaXF7cO | 55 | clips/clip-scene-3-refused.mp4 (8.04 s) | usable, see review |
| clip-scene-4-siva | gJT3iLE8JDdoaCJikntw | 90 | clips/clip-scene-4-siva.mp4 (15.04 s) | good, see review |
| clip-scene-6-arrows | none | 0 | none | NOT MADE: its last reference is take 1's real first frame and take 1 does not exist (no clip in clips/ to take the frame from). Its prompt is also about as long as take 1's, so it may exceed 5000 characters too (not measured) |
| transition-refused | Bm9qBKdUw1Aa8Zd9FEkf | 25 | clips/transition-refused.mp4 (5.04 s) | opens on panel 1, lands on end-refused; dark dip in the middle, see review |
| transition-vow | Bl7SXcbKxuVr22xv5MOm | 25 | clips/transition-vow.mp4 (5.04 s) | opens on panel 3, lands on end-vow early and holds, see review |

Reviews (from the `-frames.jpg` sheets, 5 frames each; motion between frames not seen):
- **clip-scene-3-refused:** frame 0 is the painting (Amba left, Salwa right, laugh, spears, banner). The arc and push-in
  work: by 4 s Amba's face is large with the hand on her head and tears; by 7.9 s the camera has lifted a little and
  still moves. Salwa, the Brahmana, nurse and guards leave the frame after the arc (prompt asked to keep both in frame),
  so the take is mostly Amba alone; the people behind are blurred soldiers. Amba on model, tears and oath hand right.
  The rendering is smoother and more painterly-realistic than the flat angular planes asked for. No hard cut; no landing
  on a next painting (as written).
- **clip-scene-4-siva:** frame 0 is the painting (Siva with trident, Amba kneeling, huts, ascetics, one prostrate); the
  push reaches Siva's face by 3.8 s. At 7.5 s it is already the hall, low angle, Bhishma with hand raised, Duryodhana
  and lords, two lamps; it pushes up to Bhishma's face at 14.9 s. Figures on model (Siva pale, Bhishma white beard,
  Duryodhana ruby crown). The single eye hand-over (5-5.4 s) falls between my frames, so I could not check it for a
  hard cut. Camera never stops. The look is softer than the flat planes asked for. The lords are not all visible
  at once, so I could not check that every one moves.
- **transition-refused:** opens on panel 1 (pillars, long shadows, banner), the banner whips in the wind, then a monsoon
  grey view of the court, then at about 3.8 s the frame is almost black (forest at night), then it lands on end-refused
  (Siva and Amba) at 4.9 s. It is on the end frame at the end, not before. Background movement only, no faces. The dark dip
  may show as a flash at the joins; the end frame is the painting itself.
- **transition-vow:** opens on panel 3 (beams, brass lamp, smoke), the smoke thickens, dust and an arrow shaft whip across
  (2.5 s), and it reaches the end frame (Bhishma, Sikhandin, Arjuna, arrows, banners) by 3.8 s, and the 4.9 s frame looks
  the same: about a second on the end frame, where the prompt asked it to arrive only in the last 0.3 s and not settle.
  May be a short hold; not checked frame by frame.
- 2026-12-31 clip clip-scene-1-hook-fire: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d59c9888852f9ba495df9ce054442164_1798741710306_58dae55b.mp4 — 15.042s, 361 frames, 30.3 MB
- 2026-12-31 clip transition-refused-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_3e5668ea853ce4d5b036043dbe6f2527_1798741686506_dfe4ed2e.mp4 — 5.042s, 121 frames, 9.1 MB
- 2026-12-31 clip transition-vow-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_8294540799edfeb21887a137ad2f30e9_1798741679933_a0d18a90.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-31 clip clip-scene-6-arrows: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_b21cc425b3e3e8f55281cd85fab26795_1798741898930_48a2a3ff.mp4 — 15.042s, 361 frames, 33.6 MB

## Takes and quick transitions, second run (2026-12-31 evening; Vivix W1, 720p, 9:16; OpenArt "Personal Project" / "amba-shikhandi")
Prompts exactly as written in `art/videos/amba-shikhandi/prompts/takes.json` (takes) and `prompts/transitions.json`
(transitions); the take prompts are now under 5000 characters and OpenArt accepted both. Quoted 90 (15 s element2video)
and 25 (5 s image2video). Measured balance 21,111 -> 20,881 = 230 credits, as quoted. Take 1's real first frame is
`clips/clip-scene-1-hook-fire-first.png`, uploaded and used as the last reference (Image 3) of take 6. The first-run
transition clips (`transition-refused.mp4`, `transition-vow.mp4`) were kept; the new ones are `-v2`.

| Clip | History | Credits | File | Verdict |
|---|---|---|---|---|
| clip-scene-1-hook-fire | tKI9NQjYkopLiD1R7EKJ | 90 | clips/clip-scene-1-hook-fire.mp4 (15.04 s) | good, see review |
| clip-scene-6-arrows | 8U0bX3tpEAEdzEiya0Ek | 90 | clips/clip-scene-6-arrows.mp4 (15.04 s) | usable, see review; the overhead beat is not in my frames |
| transition-refused-v2 | p2chfW6X709ykO5dzcUZ | 25 | clips/transition-refused-v2.mp4 (5.04 s) | opens on panel 1, lands on end-refused; dark dip again |
| transition-vow-v2 | xdYJtCuj8IzLX5eLnck6 | 25 | clips/transition-vow-v2.mp4 (5.04 s) | opens on panel 3, reaches end-vow by 3.8 s and holds |

Reviews (from the `-frames.jpg` sheets, 5 frames each; motion between frames not seen):
- **clip-scene-1-hook-fire:** frame 0 is the painting (Amba large in the flames, three ascetics, river). The push reaches
  her face by 3.8 s with her hair stirring and the flames climbing. At 7.5 s it is the car scene (Bhishma drawing his bow,
  Amba in crimson and green looking back, two sisters low, charioteer, white horses, kings in dust, striped stands);
  at 11.3 s the camera is down on Amba's face with Bhishma's scale armour behind her. At 14.9 s it lands on Salwa's gate
  court: Amba left with her hand on her head, Salwa right laughing in yellow and a gold crown, guards behind. Figures on
  model; the camera never stops. The two hand-overs (4-4.4 s, 11.6-12 s) fall between my frames, so I could not check
  them for a hard cut. The look is softer and more painterly than the flat angular planes the style asked for. I could not
  check from stills that every figure moves.
- **clip-scene-6-arrows:** frame 0 is the painting (Sikhandin and Arjuna drawing from the left, Bhishma right in his
  car with arrows already in his mail, the upper bow half in the air). The push reaches his face by 7.5 s; he stands calm
  and his beard stirs. At 11.3 s the frame is full of arrow shafts and white fletching with a hint of the overhead field
  behind: the wipe, but I never see Image 2 (the fallen Bhishma from overhead) cleanly, so the 8.4-11.6 s beat may be
  missing or too short to land. At 14.9 s it lands on Amba in the fire (face large, hair coiled high, three ascetics and
  river at the right, logs below), which matches take 1's first frame closely; I did not check it pixel for pixel. The
  loop is the strong part. The camera never stops. Arrows already in Bhishma's mail are the painting's own.
- **transition-refused-v2:** opens on panel 1 (pillars, long shadows, banner), the sun swings, a monsoon grey view at
  2.5 s, then at 3.8 s the frame is almost black (forest), then it lands on end-refused (Siva and Amba) at 4.9 s. Same dark
  dip as the first run; it may show as a flash at the join. No faces, background movement only.
- **transition-vow-v2:** opens on panel 3 (beams, lamp, smoke), the smoke thickens, a dust wipe at 2.5 s, and it is on the
  end frame (Bhishma, Sikhandin, Arjuna, arrows) by 3.8 s and still there at 4.9 s: about a second on the end frame, where
  the prompt asked it to arrive only in the last 0.3 s. Background movement only.
