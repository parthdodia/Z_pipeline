# amba: art notes

## 2026-12-29: boards 1-4 (gate 2, waiting for the owner)

- **Model:** GPT Image 2.5 Flare (`gpt-image-2-5-flare`), image2image, 4:5, 4k tier (came back 2048x2560), medium,
  png. One generation per board. Prompts: `prompts/boards.json`. OpenArt Personal Project / folder `amba`.
- **History ids:** board 1 `zaBAqiKX1AkVgiex8w4u`, board 2 `vc0Ll1r4fLBvxJP0h7Fi`, board 3 `TZFNXXyqDKLPlEZmryoa`,
  board 4 `ZpxlX0x1TvDf8db98nxk`.
- **Credits:** the quote was 22 a board (88), priced without references. The balance fell from 22,309 to 22,155:
  **154 credits** (about 38 a board, with 3-6 references each). That is 30 over the 124 the owner allowed. Next time
  price the board with its references before generating.
- **Files:** `boards/board-1-v1.png` ... `board-4-v1.png`; panels `panels/C1.png` ... `C19.png`. Board 4 has one
  clip (C19 = panel 1); panels 2-6 of board 4 are alternative cameras of the same moment and are not cut.
- **References:** approved sheets of Bhishma and Arjuna (v1), wardrobe library items (kusha grass, crimson dhoti, green
  silk shawl, iron riveted, bronze scale and gold lamellar cuirasses, black-horn and ash-wood bows, indigo silk dhoti).
  **Amba and Shikhandi have no approved sheet** (their v1 sheets wait for review), so both were described in words
  only; their faces drift between panels.
- **Fact check:** verses read with show.mjs (5.174.3-4, 5.176.1-6, 5.189.5, 5.190.2-4, 5.191.4-5, 5.195.13-15,
  6.108.19, 6.120.11-13, 6.120.18). C19 puts all three on chariots (6.120.11 Bhishma's chariot, 6.120.18 he falls
  from his car); Bhishma's hands empty, all his bows cut (6.120.11). Not added: Arjuna is "diadem-decked"
  (6.120.11) but his `wear` names no diadem; say if he should wear one.

### What to look at (hands first)
- **C15 (wrong grip):** the hand wraps round the string in a closed fist, like holding a rope, not hooked fingers
  drawing a bowstring; the hand also looks old and wrinkled, not a man of thirty. The string runs out of the frame,
  so the tips are not seen.
- **C14 (not a newborn):** the small hand is a large, knuckled, adult-looking fist. It matches C15 in place and size,
  but it does not read as a baby's hand.
- **C18:** Bhishma holds the bow above its wrapped grip, and the bowstring at the left edge does not meet the
  bow's tips (it floats free of the limb). Shikhandi's ash bow is strung tip to tip and held low: fine.
- **C19:** Arjuna's draw is right and the arrows leave his bow, but the lower half of Gandiva's string (hand to lower
  tip) is missing. Shikhandi does not shoot; Bhishma's hands are empty and Arjuna's arrows stand in his bronze mail,
  no blood. The chariots read as boxy carts with spoked wheels.
- **C1 and C16 (the eyes frames):** they do not match "to the pixel": Amba's eyes sit about half-way down, Shikhandi's
  about 40 % down, at different sizes. In both, the chin and mouth reach into the lower third, where the lyrics go.
  In C1 Bhishma behind her is sharp, not out of focus, and his lowered bow is hard to see.
- **C6:** the split works (eyes level, grass left, iron right, sparks on the line), but the two halves read as one
  mostly male face.
- **C8:** the bow's lower limb reaches into the lower third.
- Good as painted: C2, C3, C4 (garland, ten fingers, pearls and bangles), C5 (garland gone, doors), C7, C9 (in the
  river, palms joined), C10 (empty bowl, two five-fingered hands), C11, C12, C13 (trident only, no figure), C17.
- No European armour, shields or bows anywhere; no blood, wounds, pyre or text.

## 2026-12-29: clips C1, C3, C5, C9, C17, C18, C19 (gate 3, waiting for the owner)

- **Model:** Vivix W1, 720p, 9:16, 5 s, one generation each, no retries. element2video (40 each): C1, C9, C17, C18,
  C19 (the panel plus the figures' sheets: Amba, Bhishma, Shikhandi and Arjuna; Amba's and Shikhandi's v1 sheets are
  still waiting for the owner's review). image2video (25 each): C3, C5 (the panel as the start frame; no end frames,
  because every shot that uses these clips leaves on a hard cut). The other 12 clips are stills (`cut.json`).
- **Prompts:** `prompts/clips.json`. OpenArt Personal Project / folder `amba`. History ids: C1 `CLfMz9WkYyoJ3lhdEhUf`,
  C3 `5L8OKp1mwspVO6K1ClzG`, C5 `XvognIbMIBNW1Xtn8kOD`, C9 `yo8mbpdAukQIshM03tzi`, C17 `Tesq1qvtSKV57cECoI15`,
  C18 `5x4UGaYZxisvnlM5a0ps`, C19 `zroaZ17BVG6zW9Uir7fB`.
- **Credits:** quoted 250 (5 x 40 + 2 x 25, re-priced with four references: still 40); balance 22,155 -> 21,905,
  **250 spent**, as quoted.
- **Files:** `clips/c1.mp4`, `c3`, `c5`, `c9`, `c17`, `c18`, `c19` (frame sheets `clips/<name>-frames.jpg`).
- **Fact check:** verses read with show.mjs: 5.174.3-4 (one car), 5.176.1-6, 5.189.5 (matted locks, a year standing
  in the Yamuna, "unmoved like a post"), 5.190.4, 5.191.5, 5.195.14-15, 6.108.19, 6.120.11-13 (all Bhishma's bows cut;
  Arjuna's arrows "in one continuous line", "through even my hard coat of mail"), 6.120.18 (falls from his car). No
  horses' colour or driver is in the text or the shot sheet, so the prompts keep the horses and drivers out of frame.

### What to look at
- **C18 (wrong action):** Bhishma's bow does not sink and stop. It swings sideways across the frame and leaves the
  picture, his hand goes with it, and from about 2.5 s a loose straight line (the string, no longer on its tips) cuts
  diagonally across the frame and past Shikhandi's face. Shikhandi is right: still, ash bow held low, strung, not drawn.
- **C19 (check the fall):** Arjuna's arrows plainly leave his bow, left to right; Shikhandi holds his bow low and never
  shoots; Bhishma, hands empty, sways back with the arrows standing in his bronze mail, no blood. But in the last
  second he is gone rather than seen falling out of the bottom of the frame, and the clip ends on Shikhandi's back and
  an empty car. The lower half of Gandiva's string is hard to see (as in the panel). Watch it to see if the fall reads.
- **C1:** her eyes open on cue (closed at 0 s, open from about 1 s, then held), lips closed, matted coil, no
  jewellery. But the camera hardly moves, her mouth and chin still sit in the lower third (as on the panel), and Bhishma
  stays sharp at the top right rather than out of focus, his lowered bow hard to see.
- **C3:** the fist stays closed on the reins (five fingers), dust, bronze scale at the arm; no horses or face. The wheel's
  spin direction cannot be read from stills: if it turns backwards for a car moving right, the free Reverse button fixes it.
- **C9:** the light passes through dawn blue and ember orange while she stays still, palms joined throughout, grass
  garment, matted coil. Her joined hands reach into the lower third, as on the approved panel.
- **C5:** good: the doors close behind her, the light narrows to a line and goes out, she ends alone in blue-grey
  before the shut doors; hands empty, no garland, pearls and bangles kept.
- **C17:** good: he turns toward us and goes still while the camera arcs round; mouth closed, bronze scale armour.
- 2026-12-30 clip c1: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_a596477c9d30fe039734d00b6437a595_1798600449557_d8b2362d.mp4 — 5.042s, 121 frames, 9.8 MB
- 2026-12-30 clip c3: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c990e8d17bf33304a45c842df77e77e4_1798600444985_6344b32d.mp4 — 5.042s, 121 frames, 9.5 MB
- 2026-12-30 clip c5: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_06a55cfc56f2ab953cd662f5a29c8b1a_1798600450737_69900e13.mp4 — 5.042s, 121 frames, 10.3 MB
- 2026-12-30 clip c9: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_b40ac8f400e5207441206d79a0406bb2_1798600465728_2d37b3dd.mp4 — 5.042s, 121 frames, 10.1 MB
- 2026-12-30 clip c17: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_489c2d5ceab20964aa049ecb419bd856_1798600472713_17d52d36.mp4 — 5.042s, 121 frames, 9.3 MB
- 2026-12-30 clip c18: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d38300af5a70a7af34ae06c79ad2003b_1798600487786_cd9aeed7.mp4 — 5.042s, 121 frames, 9.2 MB
- 2026-12-30 clip c19: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_838d4fb4e882b96d621ba79961d3e687_1798600500109_0aea4f1f.mp4 — 5.042s, 121 frames, 9.5 MB
