# karna-vs-arjuna: art notes

## 2026-12-26: boards 1-3, stopped at the price check (nothing generated, 0 credits)
- Prompts written: `prompts/boards.json` (boards 1-3, panel by panel from the shot sheet and the verses, Ganguli 8.90-8.91).
- Settings: GPT Image 2.5 Flare, image2image, 4:5, 4k, quality medium, one image per board.
- The price depends on the references. OpenArt quotes on 2026-12-26:
  - no references: 22 a board
  - 1 reference (Karna's sheet): 34
  - 3 references (Karna, Arjuna, bronze cuirass): 49; with Krishna's sheet in place of the cuirass: 52
  - 6 references (Karna, Arjuna, Krishna, gold and bronze cuirasses, peacock feather): 55
- As planned (6 + 6 + 3 references) the three boards cost 55 + 55 + 49 = **159**, over the 93 confirmed. Even one
  reference a board makes 102. So nothing was submitted. PRD section H's estimate (about 31 a board) does not account
  for references.
- Uploaded but not used yet (OpenArt Personal Project): `upload:X0qh1mal3z9KprXZ52AN` (cuirass-gold-lamellar),
  `upload:sPVUJSF979WHnvZiuEWI` (cuirass-bronze-scale), `upload:fOijmT29BlmNuOeTQQI9` (Krishna's peacock feather).
  Sheets by their existing handles: Karna `resource:lCs3Cja7E9pgb9XlOwUk`, Arjuna `resource:cyLMNKXp9lIXy5nNnFCa`,
  Krishna `upload:udgpe8C47Kom8UVy6Htn`. OpenArt folder `karna-vs-arjuna` was created.
- Flags in the prompts for the owner:
  - Arjuna is "dark complexioned" (8.90.14). His sheet is light brown, so the prompts ask for darker skin than the sheet.
  - Karna's horses are bay, a design choice (the text does not give their colour).
  - Arjuna's pennant has no device (the fact sheet names none).
  - Krishna wears yellow silk (his wardrobe); the text here does not say what he wears.
  - Karna's bleeding (8.90.22, 8.91.17) is left out under the no-blood rule.

## 2026-12-26 (second run): stopped again at the price check (nothing generated, 0 credits)
- Re-quoted GPT Image 2.5 Flare, image2image, 4:5, 4k, medium, 1 image: 6 references 55, 3 references 49,
  1 reference 34 (unchanged from the first run).
- As planned (6 + 6 + 3 references): 55 + 55 + 49 = 159, over the 93 confirmed. One reference per board would still
  be 102. Nothing submitted; `prompts/boards.json` unchanged.
- To go ahead, the owner can: confirm about 159 credits (the prompts as written); or confirm about 102 (one
  reference per board, e.g. a single contact sheet of the cast, faces held less well); or accept boards with no
  references at about 22 each (66 total, the faces then come from words only and may drift from the sheets).

## 2026-12-26 (third run): boards 1-3 painted, 72 credits
- Found: the price follows the references' pixel size, not only how many there are. The same sheets combined into
  small contact strips (`prompts/ref-cast-2048.jpg` = Karna, Arjuna, Krishna sheets; `prompts/ref-items-1200.jpg` =
  gold and bronze cuirasses, peacock feather; `prompts/ref-board3-2048.jpg` = Karna, Arjuna, bronze cuirass) cost
  24 a board. `prompts/boards.json` now lists the strips (`references`) and the sheets in them (`referenceSources`).
  `prompts/cast-ref-test.jpg` (1023 px, 21 credits quoted) was only a price test. (The older single-sheet quotes were
  for the full-size sheets.)
- GPT Image 2.5 Flare, image2image, 4:5, "4k", medium, 1 image each: 24 + 24 + 24 = **72** (balance 23,840 -> 23,768).
  The files came back 2048x2560, not 4k; panels are about 650-690 x 1150-1230.
- Saved: `boards/board-1-v1.png`, `board-2-v1.png`, `board-3-v1.png`; panels `panels/C1.png`-`C18.png`.
- Look at (not repainted; the owner decides):
  - C2: six white horses (the text says four, 8.90.9); the arrowhead and sun sit low in the frame, not where they
    are in C1, so the C1->C2 match cut won't line up; a thin black gap strip along the right edge of the panel.
  - C5: a third hand (bow hand, drawing hand and another hand holding arrows).
  - C6: the two archers sit at the very bottom, outside the middle square.
  - C7: the snake arrow points left and away from the golden glint (it should fly right, toward it, seen from behind).
  - C8: the horses gallop, they don't kneel, and the car isn't visibly sinking (8.90.9-10); only two horses show.
  - C11: about eight arrows meet the serpent, not six (8.90.19).
  - C13 (card 3): the chariot body fills the top fifth, where the lettering goes.
  - C14: Karna faces left (he should act left to right).
  - C16: Arjuna faces and shoots right (he should act right to left); C17's arrow also flies right.
  - C17 -> C16 match: the standard's top is higher than C16's arrowhead; close, not exact.
  - C18: the sun sits low at the bottom centre, not where C1's arrow tip is, so the loop to shot 1 won't match.
  - C1 (card 1) and C15 (card 4): the bow tip or hair reach into the top fifth; the face stays clear.
  - Arjuna's skin came out only a little darker than his sheet (the prompts asked for dark-complexioned, 8.90.14).
  - Karna's gold cuirass shows the library item's sun emblem on the chest (a library design, not from the text).
- Good: Karna's head-gear, earrings and armour up to C12 and none in C14-C15; Arjuna's diadem up to C9 and the white
  cloth in C10 and C16; the elephant's-rope standard in C17 (a coiled rope, not a sun or an elephant); Indian chariots
  and bows, no European gear; no blood; no text in any panel.

## 2026-12-27: C4 and C5 hands fixed in code (0 credits, owner's request)
- `panels/C4-v2.png`: painted out Karna's extra open hand beyond the bow and the second forearm behind the raised one.
- `panels/C5-v2.png`: painted out the third hand holding arrows, trimmed the black strip on the right edge.
- The originals are kept. The clips must use the v2 panels: one bow hand and one drawing hand, no other hands.

## 2026-12-27: clips C1-C18 made, 600 credits
- Vivix W1, 720p, 9:16, 5 s, one generation each, no remakes. element2video (40 each): C1, C2, C4, C5, C8, C10,
  C12, C14, C15, C16 = 400. image2video (25 each): C3, C6, C7, C9, C11, C13, C17, C18 = 200. Quotes checked first,
  with the references and C7's end frame (no change in price). Balance 23,768 -> 23,168.
- Prompts as sent: `prompts/clips.json`. References: the panel (C4-v2 and C5-v2 for C4 and C5) plus the sheets of the
  clip's figures (Karna `resource:lCs3Cja7E9pgb9XlOwUk`, Arjuna `resource:cyLMNKXp9lIXy5nNnFCa`, Krishna
  `upload:udgpe8C47Kom8UVy6Htn`); C5 got the panel only, so no face enters. C7 is image2video from C7 to the C8 panel
  (the "through" cut of shot 9). OpenArt: Personal Project, folder karna-vs-arjuna.
- Files: `clips/c1.mp4`-`c18.mp4` (seekable), frame sheets `clips/cN-frames.jpg`, originals in `clips/originals/`.
- Lore flag: the snake flies back at Arjuna by itself (8.90.17-8.90.19); C11 follows the text.
- Look at (not remade; the owner decides):
  - **C12 (shots 15-16): wrong for shot 16.** The head-gear breaks, but the earrings stay on, the armour only cracks and
    stays on him, and the bow never leaves his hand (8.90.21, 8.90.23). Shot 15 can use roughly 0.5-2.5 s; shot 16
    has nothing usable.
  - **C6 (shots 6-7): runs backwards.** The arrow net thins and the sky turns from violet to orange (daylight
    returning), when shot 6 needs it going dark. The two chariots end larger and lower, still near the bottom. Playing
    it in reverse would fix the light; that is the owner's call for the edit.
  - C3: Arjuna's chariot drives across in front of Karna's instead of charging at it; extra small figures on Karna's
    car (besides the driver). The dust wipe at the end works.
  - C2: five white horses (the text says four, 8.90.9); the chariot moves forward instead of standing. The arrowhead
    stays in place.
  - C13 (card 3): the camera rises instead of tilting down, so the chariot body fills the top fifth by the end. The
    wheel does sink.
  - C10: the cloth is tied, the hands drop and he looks left, but the closing cloth sweep (the wipe out of shot 12)
    never comes. A small forehead mark (tilak) appears; the text doesn't mention one. The bow tip reaches the top fifth.
  - C5: the drawing hand blurs away after about 3.5 s; only one draw. Use 0-3 s.
  - C4: one draw and release, then a hold, not "again and again". Use the first 3 s.
  - C15 (card 4): the mouth moves from bared teeth to closed (a small lip movement); the hair reaches the top fifth.
  - C18: the light rises from the field and arcs into the sun, but the sun stays low on the horizon (right of centre),
    not where C1's arrow tip is, so the loop back to shot 1 won't line up.
  - C9: by 4.9 s the camera reaches the forehead (a red mark, no wound). Use 0-3.5 s.
  - C7: the snake's head points left while the camera flies right toward the glint (same as the panel).
- Good: C1 (holds the draw, releases at 4.8 s, sun behind the tip), C7 (rides into the fire and lands on the C8 panel),
  C8 (Krishna on the reins, the white horses fold their knees; the car sinks only a little), C11 (serpent of fire cut
  apart, sparks fall), C14 (Karna faces right, both hands on the rim the whole time, wheel stays sunk, looks up at the
  end), C16 (Arjuna now faces left, the bright arrow at the upper left, releases at the end), C17 (arrow flies right to
  left, the rope standard is cut, the pennant sweeps the whole frame). No blood, no European gear and no text in any
  clip.
- 2026-12-28 clip c1: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_fd89eb73129a556df955a56140461b62_1798428915461_c788db9a.mp4 — 5.042s, 121 frames, 12.1 MB
- 2026-12-28 clip c2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_738565e16bb7d560c3426bcd7b26b66e_1798428924449_046c4505.mp4 — 5.042s, 121 frames, 9.6 MB
- 2026-12-28 clip c3: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_22a08ef1daf28f45754c965aed399a60_1798428991772_9346756d.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-28 clip c4: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c30666923323c4437b09aef3f884e53c_1798428969498_64b6010f.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-28 clip c5: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_750776b293a36d56eec3f43666f755cf_1798428975133_9e67ccb9.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-28 clip c8: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c6a88e6b4eb8c66aac3fcaea0f9f970b_1798429031058_ad8fba5c.mp4 — 5.042s, 121 frames, 11.4 MB
- 2026-12-28 clip c12: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_a99fc8f200447cdf710c5fc45205bbf3_1798429009464_4e5ac0f6.mp4 — 5.042s, 121 frames, 11.4 MB
- 2026-12-28 clip c6: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_13dd0bb0ffe08330253e32d861a980e8_1798429211762_7604b4fe.mp4 — 5.042s, 121 frames, 11.7 MB
- 2026-12-28 clip c7: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_98b839ab77e76d5ea0891d21bd386e9c_1798429219732_827192db.mp4 — 5.042s, 121 frames, 10.7 MB
- 2026-12-28 clip c10: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_f262a3b1137de03457180318d449e99f_1798429124687_39a11e24.mp4 — 5.042s, 121 frames, 10.4 MB
- 2026-12-28 clip c9: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d91c49a2df4cef5e66ef0ffa2c52d3ee_1798429360890_da93d71f.mp4 — 5.042s, 121 frames, 9.7 MB
- 2026-12-28 clip c11: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_327842beeec486ff7974eb17e4feee5d_1798429233161_c2119721.mp4 — 5.042s, 121 frames, 13.2 MB
- 2026-12-28 clip c13: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_30422a440d07fc712cbdaadd755989c1_1798429173920_51998756.mp4 — 5.042s, 121 frames, 12.0 MB
- 2026-12-28 clip c14: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_0b68f18585d1ff79224321e4743d40e8_1798429181812_447a94f0.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-28 clip c15: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_b7879a1c49dc710dbffbe2edd2e2e594_1798429183053_cc513559.mp4 — 5.042s, 121 frames, 9.6 MB
- 2026-12-28 clip c16: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c680a17d8d49fe2946a928daf1cd0436_1798429354927_28f69db8.mp4 — 5.042s, 121 frames, 9.7 MB
- 2026-12-28 clip c17: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_70e2b4e48df258c51f50229fce39ebd2_1798429480806_792b4d7c.mp4 — 5.042s, 121 frames, 10.3 MB
- 2026-12-28 clip c18: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6a8ad25fcfece60c717a24d215b11e36_1798429483183_69860476.mp4 — 5.042s, 121 frames, 10.6 MB
- 2026-12-27 clip c7-v2 (code, 0 credits, owner's request): c7's arrow part reversed and mirrored so the snake-mouthed
  arrow flies at us, left to right, then c7's own fire burst played forwards onto Krishna. Timed for seconds 1.0-2.5,
  the part shot 9 uses. The original c7.mp4 is kept.
- 2026-12-28 clip c19: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_e7aef3e61881c8575c62fb45c74bd1e8_1798481802943_e1a833fc.mp4 — 5.042s, 121 frames, 7.6 MB

## 2026-12-28: C19 made (Karna's death), C12 remade (owner's request)
- C19 `clips/c19.mp4`: Vivix W1 image2video, 25 credits, from C14's last frame (kept as `panels/C19.png`). Light floods
  the frame, he falls back from the wheel and lies still. The beheading (8.91.15-8.91.16) is left out: the strike is
  hidden by the light. Use 0-4.4 s; after that his head shows, which the text does not allow.
- C12: two image2video tries with an end frame (C14's first frame) timed out at OpenArt and were refunded. Then
  element2video, 40 credits, references C12's first frame and C14's last frame. Prompts: `prompts/clips.json`.
- 2026-12-28 clip c12-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_43ce1eed15c4e2ef43fc35e3c12b3fa9_1798482777264_c8c4d9b6.mp4 — 5.042s, 121 frames, 9.0 MB
