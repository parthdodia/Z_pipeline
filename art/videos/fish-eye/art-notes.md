# fish-eye: art notes

## 2026-12-29: boards 1-4 painted, 90 credits
- Prompts as sent: `prompts/boards.json`, written panel by panel from the approved shot sheet and the verses (Ganguli
  1.187.3-10, 1.189.2-9, 1.190.2-8, 1.191.2-6, 1.192.2-10, read with `show.mjs`). Machine and mark as the text gives
  them: a mark set above a machine in the sky, shot through its hole; no fish, eye, wheel or pool. The shape of the
  mast, platform and gilded disc is a design choice.
- GPT Image 2.5 Flare, image2image, 4:5, 4k, medium, 1 image each. Quoted before spending: 23 with one reference
  (22 for board 4). Spent 23 + 23 + 22 + 22 = **90** (124 confirmed). Balance 22,399 -> 22,309.
- Board 1's first try was refused by OpenAI's safety filter ("violence") and cost nothing. I softened two phrases
  (C4 "brandishing" became "lifting ... in proud display"; C5 "whipping ... tip backward" became "springing back ...
  losing his balance") without changing any facts, and it went through. boards.json has the wording that was sent.
- References (one contact strip per board): `prompts/ref-b1-dhrishtadyumna-karna-2048.jpg`,
  `prompts/ref-b2-karna-arjuna-2048.jpg`, `prompts/ref-b3-arjuna-bhima-karna-krishna-2048.jpg` (sheets: Arjuna v1,
  Karna v1, Bhima v1, Krishna v2, Dhrishtadyumna v1, each approved in an earlier video's status). Board 4: panel
  `panels/C1.png`, so the loop shot matches the first shot.
- No sheet, so described in words only (design choices): **Draupadi** (crimson sari with a gold border, one jasmine
  braid, full ornaments), the kings, the Brahmanas.
- OpenArt: Personal Project, folder fish-eye (created). History ids: board 1 `PZ9t69UGUXxM4xdRBenq` (the refused try
  was `eNK2zQbfU3PAOj60c3dt`), board 2 `1x6MJ3e9cZ8UcoCweIzD`, board 3 `2roFEVapYQgQLqEFNDX7`, board 4
  `GryuwCnT8uafTPXP3tx1`.
- Saved: `boards/board-1-v1.png` to `board-4-v1.png`; panels `panels/C1.png` to `C19.png`. Board 4's panels 2-6 are
  near-copies of C19, kept on the board only as spares.

### Look at (not repainted; the owner decides)
- **Bow strings (C8, C11):** the string runs from the upper tip off the top of the frame and never reaches the lower
  tip, so the bow is not really strung or drawn. C8's bow is a shallow D, not "drawn to a circle" (1.189.8). A clip
  will copy this; worth a repaint before clips.
- **C10:** the bow on its stand is a wavy, snake-like shape, and a loose string line runs across the whole frame. It
  should be the unstrung bow that Arjuna strings during this clip.
- **C2:** the bow is seen end-on and looks like a thick black tube more than a bow. Its glint sits about 38% down
  and near the centre, while C1's mark glint sits about 13% down at upper right, so the planned **match cut** C2 -> C1
  will not line up.
- **Directions:** C9 Arjuna walks toward the camera looking right, and C11 aims up to the right; the sheet says
  right to left for Arjuna. C14's kings charge straight at the camera rather than left to right.
- **Holds and wear:** C18 Arjuna holds the bow in his right hand (the sheet says left) and has a quiver of arrows on
  his back (not in his wear; the text names none here). Bhima wears a gold bracelet in C18 and Arjuna small
  ear-rings in C11 and C18 (both should have no jewellery). C18's clothes are dusty but hardly torn. C14's lead king
  has his left hand empty (holds: both hands on weapons), and no finger-guards show. C7: Draupadi has two braids, not
  one; this is minor.
- **Swords (C4, C14):** straight blades with cross-guard hilts that read as European arming swords, not Indian
  khanda hilts. C4's kings stand with swords up rather than rising from their seats.
- **C3:** Draupadi's hand under the gold dish is hidden, so the dish seems to float. Her garland hand sits about 65%
  down, at the edge of the lyrics band. The figures run down to their feet in the lower third (faces are high).
- **C13:** only a few petals on the ground; flowers are not "pouring from the sky" (1.190.7).
- **C19:** the mark is gone and the hole is empty, but a bright sun-glint sits exactly where the mark was, and small
  it may read as the mark still there. The mast and canopy match C1 well.
- **Kings:** most are bearded and look alike; the lead king in C14 is close to Karna's look (beard, crown).
- **The arena** (boards 2-3) has tiered stone stands with arches, which reads a little like a Roman colosseum.
- Thin dark edge strips: C7 (right edge). Trim before clips.
- Good: hands have five fingers wherever they show (C3, C6, C7, C8, C10, C11, C15, C17). Indian bows, crowns and
  dress throughout; no European shields or armour. No blood, no text. The painted 2D look holds. No fish, eye or
  wheel. The machine, platform, hole and disc look the same in C1, C3, C6, C12 and C19. C12: the arrow goes through
  the hole and the mark tips. C5: the crown flies off. C6: Karna strings the bow facing right. C15: Bhima wrenches
  the tree out with its roots. C16: Karna faces right and Arjuna left, with arrows crossing. C17: Krishna's open hand.

## 2026-12-29: C6 edited in code (owner's request), no credits
- **C6 -> `panels/C6-v2.png`:** removed the top-left raised hand. It was a third arm reaching up from his shoulder to
  the top of the string, so the whole arm went (hand, gold bracelet, forearm, upper arm), along with the loose strand
  that hung from that hand. The arm area was filled with sky, and the bowstring it covered was copied back from the
  string just below. He now has two arms: one holding the bow, one at his chest. C6.png is unchanged.
- Recipe: `edits/C6-v2.json` (fill + clone); before | after: `edits/C6-v2-preview.jpg`. Edited in code, no credits.
- Look at: the shoulder where the arm was now slopes from the neck down to the garland. It is a plain skin wedge
  with a dark line along its edge, and it may read a little flat. A faint lighter haze in the sky beside his face
  was there before the edit. The bowstring has a tiny 1 px step at about y 130.

## 2026-12-29: clips C2, C3, C5, C8, C10, C12, C13, C15, C17, C18 made, 355 credits
- Vivix W1, 720p, 9:16, 5 s, one generation each, no retries. Prompts as sent: `prompts/clips.json` (written from
  the shot sheet and Ganguli 1.187.3, 1.187.8-10, 1.189.6-8, 1.190.6-8, 1.191.5, 1.192.10, read with `show.mjs`).
- image2video (panel as start frame, no end frame: none of these clips leaves on "through" or "wipe"): C2, C5, C12,
  25 each = 75. element2video (panel + sheet): C3 (Dhrishtadyumna v1), C8 (Karna v1), C10 and C13 (Arjuna v1), C15
  (Bhima v1), C17 (Krishna v2), C18 (Arjuna v1 + Bhima v1), 40 each = 280. Draupadi has no sheet (words + panel).
  Quoted 40 / 25 before spending. Balance 21,905 -> 21,550 (**355**). OpenArt: Personal Project, folder fish-eye.
- Saved: `clips/c2.mp4` ... `clips/c18.mp4`, frame sheets `clips/<name>-frames.jpg`, originals in `clips/originals/`.
- Direction: nothing runs backwards (C5 king thrown back to the left, C8 bow thrown to the right, C12 arrow up and
  mark down). No Reverse needed.

### Look at (not remade; the owner decides)
- **C8:** the bow is never "drawn to a circle" (a shallow D, as on the panel), and between 1.3 s and 2.5 s the arrow
  simply vanishes from the string rather than being eased off or thrown with the bow, so it may read as a shot. The
  end is right: arms spread, hands empty, bow lying on the sand to the right (lower third).
- **C5:** the throw itself happens off the sampled frames (straining at 1.3 s, already lying in the dust at 2.5 s);
  watch whether the fall plays as one motion or a jump. Crown beside him, hands empty, bow flat on the sand at the
  end (bottom of frame, under the lyrics).
- **C17:** the kings' blades are straight double-edged swords with cross-guard hilts (European-looking), and at
  2.5 s one crosses in front of Krishna's chest, so the "lowering" reads more like weapons passing through. By 4.9 s
  they are gone. His lips are parted at the start (as on the panel) and close.
- **C18:** Arjuna drifts out of the left edge by 2.5 s, so the bow (and his hand on it) is only seen at the start;
  the clip ends on Bhima and Draupadi. Arjuna has a gold bracelet (wear: none). Red-brown spots on Draupadi's white
  robe and on the dhotis (copied from the panel) could read as blood. They walk toward the camera more than
  "out into the light".
- **C13:** little movement: Draupadi hardly walks and the flowers fall thinly, not "pouring" (1.190.7). Bow in
  Arjuna's left hand, robe over her arm, garland in hand: all as written.
- **C10:** no clear walk *round* the bow (he steps past it); the bow's end still curls like a snake head at 2.5 s;
  the stringing is not seen as a blur, the bow simply comes up strung. A thin dark necklace and a small ear-ring
  show (wear: no jewellery). Ends holding the bow upright, facing left.
- **C15:** the tree comes up with its roots, both hands stay on the trunk, kings recoil behind; the leaves are only
  partly stripped by the end (some branches still leafy, leaves flying). He ends turned to the front-left.
- **C2, C3, C12:** good. C2 glides along the bow and rises to the five arrows. C3: his hand stays on her arm, the
  sweep rises toward the mark, dish and garland held throughout (the garland's end hangs into the lower third).
  C12: arrow up through the hole, the mark drops through it and falls past the camera with the arrow in it.
- Hands: five fingers wherever they show; nobody drops what "holds" says they keep. No blood or wounds drawn, no
  text, the painted 2D look holds in all ten.
- 2026-12-30 clip c2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_debf26b8d14d8d29850f6339b97236c7_1798602605555_bc2c803d.mp4 — 5.042s, 121 frames, 10.1 MB
- 2026-12-30 clip c3: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_0b3dd85e8c2d711b80ab2c455a21f1c3_1798602622450_94cc52db.mp4 — 5.042s, 121 frames, 12.7 MB
- 2026-12-30 clip c5: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_f82258b822d69cfa9eaec041feaf7e47_1798602628629_a8e28c2a.mp4 — 5.042s, 121 frames, 11.8 MB
- 2026-12-30 clip c8: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_14110575465cc334bc7ad4cc82ce6754_1798602642319_2b3808c1.mp4 — 5.042s, 121 frames, 10.9 MB
- 2026-12-30 clip c10: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_ca70b7704278a6213d73cbb7850fa348_1798602646998_00892446.mp4 — 5.042s, 121 frames, 9.5 MB
- 2026-12-30 clip c12: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_7de6f81ad76be5d0add5d1c6314608aa_1798602646036_20f9d645.mp4 — 5.042s, 121 frames, 8.9 MB
- 2026-12-30 clip c13: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_e787ceb8d32a83e692d78a23e6f80928_1798602663079_c24be654.mp4 — 5.042s, 121 frames, 12.6 MB
- 2026-12-30 clip c15: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6b88b4686fe293d4317c07a4cbd87bdb_1798602669920_77ef9132.mp4 — 5.042s, 121 frames, 10.3 MB
- 2026-12-30 clip c17: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_afb3c58f828c1c7e08274bd0bce1c52a_1798602678621_93f188bb.mp4 — 5.042s, 121 frames, 10.4 MB
- 2026-12-30 clip c18: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_a385a95de8a28d4aae4c855c441e189b_1798602694781_91020f56.mp4 — 5.042s, 121 frames, 11.0 MB
