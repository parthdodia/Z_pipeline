# dice-game: art notes

## 2026-12-28: boards 1-3 painted, 74 credits
- Prompts as sent: `prompts/boards.json` (panel by panel from the approved shot sheet and the verses, Ganguli 2.55-2.72).
- GPT Image 2.5 Flare, image2image, 4:5, "4k", medium, 1 image each. Prices quoted before spending: 24 + 26 + 24 =
  **74** (93 confirmed). Balance 23,103 -> 23,029. Files came back 2048x2560; panels about 660-700 x 1170-1245.
- References (contact strips, to keep the price down): `prompts/ref-pandavas-2048.jpg` (Yudhishthira, Bhima, Arjuna
  sheets), `prompts/ref-elders-2048.jpg` (Bhishma, Drona, Karna sheets), `prompts/ref-items-1200.jpg` (white silk
  dhoti, green silk shawl, ivory silk dhoti). Board 1 and 3: Pandavas + items; board 2: elders + Pandavas + items.
- No sheet, described in words only (design choices): Draupadi (saffron-ochre single cloth), Sakuni, Dussasana,
  Vikarna, Dhritarashtra, Kripa, Vidura, the twins. These need their own sheets before clips if the owner wants them
  held steady across clips.
- OpenArt: Personal Project, folder dice-game (created). History ids: board 1 `mMs2sa8hL5euKP8NIgTm`, board 2
  `QqAp06M6r0heo4VsQ2VV`, board 3 `N9z1SLk3TgeXRgnNnUJO`.
- Saved: `boards/board-1-v1.png`-`board-3-v1.png`; panels `panels/C1.png`-`C18.png`.

### Look at (not repainted; the owner decides)
- Hands: every panel has five fingers on each visible hand and holds what its "holds" says. Hands that sit in or at
  the edge of the lyrics band (lower third): C3 (Yudhishthira's left hand on his knee), C4 (Yudhishthira's hands on the
  board, about two thirds down), C7 (Draupadi's hands at her chest, 65-80 % down), C8 (the elders' hands on their
  knees), C14 (Dussasana's hands).
- C18: the die rests about 78 % down, inside the lyrics band, and lower than C1's dice (about 55 %), so the loop echo
  will not line up and the lyrics will cover it. The cars are gold-brown with canopies, not "the hue of the clouds"
  (2.72.6); only the sky behind them is cloud-coloured.
- C5: many kings look ahead rather than with faces turned down (2.66.10); the four elders sit at the back as asked. The
  pointed crystal arches look a little like a Gothic nave across the boards.
- C10: the nearest seated king (bearded, curly hair, red cloth) looks a lot like Bhima, who is not among the kings
  there.
- C12: a cream cloth already lies on the floor while Arjuna is still pulling his cream cloth off (reads as a fourth
  garment; could be a twin's).
- C17: the brothers have already lifted their bows (the clip starts later in the action than "reaching for"); fine
  for shots 24/26, but shot 23's "lifts his head and stands" starts with him already standing.
- C11: Karna wears an ear-ring; his "wear" does not list one (the text gives him his natural ear-rings at this time,
  so not a fact error).
- C16: a gold scale-like vest shows under Dhritarashtra's white robe; his "wear" is a plain white robe and shawl.
- C1, C18: the dice are modern cubes with pips; how the dice look is not stated in the text (a design choice).
- Thin black gap strips along one edge: C2, C8, C11, C15, C18 (left edge). Trim before clips.
- Good: Indian dress and architecture throughout, no European gear; no blood; no text in any panel; Draupadi fully
  covered in one plain cloth, no jewels, long blue-black hair in C6 and C7; Dussasana's fist in her hair, left to right
  (C6); Pandavas act right to left, Sakuni and Karna left to right; the Pandavas bare-chested with ornaments on and
  their thrown garments on the floor in C17; no person in C13.

## 2026-12-28: clips C1-C18, 630 credits
- Prompts as sent: `prompts/clips.json` (verses re-read: Ganguli 2.55.8, 2.59.1-4, 2.64.8-30, 2.66.10-34, 2.70.9-15,
  2.71.5, 2.72.4-6). Vivix W1, 720p, 9:16, 5 s, one generation each, no retries, no timeouts.
- Prices quoted before spending: element2video 40, image2video 25 (end frame did not change the price).
  12 x 40 + 6 x 25 = **630** (630 confirmed). Balance 23,029 -> 22,399. Video total so far: 74 + 630 = 704 of 1,200.
- image2video (panel as start frame): C1, C2, C5, C15, C18; C13 with C14's panel as end frame (shot 18 leaves
  "through"). element2video: C3, C12, C17 (panel + Yudhishthira, Bhima, Arjuna sheets), C4 (panel + Yudhishthira),
  C8 (panel + Bhishma, Drona), C9 (panel + Bhishma), C11 (panel + Karna), C6, C7, C10, C14, C16 (panel only: no sheet
  exists for Draupadi, Sakuni, Dussasana, Vikarna, Dhritarashtra). Uploads to OpenArt Personal Project, folder dice-game.
- Saved: `clips/c1.mp4`-`c18.mp4` (frame sheets `clips/cN-frames.jpg`), assets in `renderer/public/assets/dice-game/`.

### Look at (not remade; the owner decides)
- C14: Dussasana starts bare-chested (as in the panel and C13's last frame), then a dark red upper cloth appears on
  his shoulder by about 1.3 s: a garment from nowhere. Use from about 1.5 s on, or remake (C14's panel shows him
  bare-chested, but his "wear" and C6 have the red dress).
- C16: Dhritarashtra's mouth opens and moves (speech) through the clip, against "no lip movement"; the gold scale vest
  from the panel is still under his robe.
- C2: the pearls lie down on the board instead of sliding into the hand; at the end the hand closes on nothing.
  Direction right to left holds.
- C12: the cloths are thrown and Bhima's crimson cloth flies past at about 3.5-4 s, but it never fills the whole frame
  and lands on the floor: the "wipe" out of shot 17 is only a partial one. The cream cloth already on the floor at
  0 s is the panel's (see above).
- C18: the cars stay gold-brown with canopies, not "of the hue of the clouds" (2.72.6); the die rests about 80 % down,
  inside the lyrics band (the panel's placement). Pale horses and charioteers are design choices (the text names
  neither).
- Thin dark strip down the left edge (from the panels, not trimmed): C2, C8, C15, C18; also faintly C11.
- C10: the camera arcs behind Vikarna, so by 4 s we see his back and a bare-chested bearded king with a gold nishka
  appears at left (could read as Bhima). Use the first 3 s.
- C4: Sakuni's lips part slightly now and then (small).
- C17: the brothers already hold their bows at 0 s (as in the panel), so "take up the bows" is not seen; the arm over
  Bhima's shoulders comes at about 2.5 s; bows lowered, no arrows. The twins fade out by the end.
- C5: some kings still look ahead rather than down (as in the panel).
- Good: every direction as the sheet says (C1 dice left to right, C2 pearls right to left, C4 Sakuni left to right,
  C6 Dussasana left to right, C11 Karna left to right, C16 jab right to left, Pandavas facing left); no clip runs
  backwards. Hands have five fingers where visible and hold what "holds" says (dice in Sakuni's fist in C4, fist in
  hair in C6, hands at the cloth in C7, on knees in C8). C13 flies through the silks and lands on C14's panel. No
  blood, no text, painted 2D look throughout, Indian dress and bows.
- 2026-12-29 clip c1: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_46fa866cb0fdc0c3d291ff4c9a5a0375_1798514638108_d8d05a78.mp4 — 5.042s, 121 frames, 8.5 MB
- 2026-12-29 clip c2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_ceb2fdd93912733ab4a9f20ddc846be1_1798514631325_5676fffd.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-29 clip c3: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_67c9b1cf39c7dc197d1c22e6a5764b19_1798514682297_6f583d24.mp4 — 5.042s, 121 frames, 11.4 MB
- 2026-12-29 clip c4: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_e38408ec350e3db3f689f7521c52810e_1798514678288_1d0de668.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-29 clip c5: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d09a92e9ebd2952434bde862e032ce82_1798514642362_5c4f42ba.mp4 — 5.042s, 121 frames, 13.7 MB
- 2026-12-29 clip c6: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_1fe8455a0e029538475639aaebbcd46b_1798514684856_e73e723e.mp4 — 5.042s, 121 frames, 10.5 MB
- 2026-12-29 clip c7: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_90304101804ed5686279f79a38e5af1e_1798514684823_d07849a3.mp4 — 5.042s, 121 frames, 9.5 MB
- 2026-12-29 clip c8: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_ba967ac8eee71a80260fd2621743cee5_1798514699474_342bcc4c.mp4 — 5.042s, 121 frames, 10.8 MB
- 2026-12-29 clip c9: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_51fbbf0abdd3111a8c80c0a8a07c0608_1798514704754_b8977476.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-29 clip c10: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_a02fe7e77144dc8a00ac278833edcce3_1798514708941_f5d50caf.mp4 — 5.042s, 121 frames, 10.9 MB
- 2026-12-29 clip c11: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_1fdd70569afcb41339b0cfb6268c505d_1798514722923_8c4a72f7.mp4 — 5.042s, 121 frames, 9.5 MB
- 2026-12-29 clip c12: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_30d439e257e5e4544b1d2f8fcfcbb532_1798514735530_e4b67112.mp4 — 5.042s, 121 frames, 10.6 MB
- 2026-12-29 clip c13: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_1b7f02d5ce5ee341985dc68e8b4d8040_1798514641871_5e7e7250.mp4 — 5.042s, 121 frames, 11.7 MB
- 2026-12-29 clip c14: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_448d70f474abb0c584da9e44582b871f_1798514727972_94b67fed.mp4 — 5.042s, 121 frames, 10.7 MB
- 2026-12-29 clip c15: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_cef65522eb428ae6669a619d6978934d_1798514647466_d48f15ac.mp4 — 5.042s, 121 frames, 10.9 MB
- 2026-12-29 clip c16: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_b2a9021c74753f966674940436428f85_1798514734620_ce79323f.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-29 clip c17: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_def941168545ff853ca083e656378839_1798514754489_13d4417b.mp4 — 5.042s, 121 frames, 10.6 MB
- 2026-12-29 clip c18: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_2eabfedccdf2627e3aa09eebbdf3cc41_1798514650728_dc399e76.mp4 — 5.042s, 121 frames, 11.1 MB
