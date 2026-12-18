# Art notes: sekhmet-destruction (Ra's Eye: The Doomsday Goddess)

Niche gods-doomsday, pipeline v3.0/v3.1, camera `one-take` with camera-led takes (`format.takes`: Vivix W1,
element2video, 2 paintings per take). Script approved (gate 1). Plan: `storyboards/sekhmet-destruction.storyboard.json`.
OpenArt: Personal Project / folder `sekhmet-destruction` (id `0yG5POg1BFV6wY7KF1QN`, made 2026-12-17).

## Estimate (budget cap 1,200 credits)
| Item | Count | Credits |
|---|---|---|
| Character sheets (Ra, Hathor), text2image 16:9 4k | 2 x 20 | 40 (spent 2026-12-17) |
| Wardrobe sheets (Ra, Hathor), text2image 16:9 4k | 2 x 20 | 40 (spent 2026-12-17) |
| Paintings, one reference each (1, 2, 3, 4, 5, 6, 8) | 7 x 24 | 168 |
| Painting with two kit cards (7-greeting) | 1 x 38 | 38 |
| Camera-led takes (1+2, 3+4, 5+6, 7+8 -> 1), about 13, 15, 13 and 11 s | 4 x ~90 | ~360 (quote with `openart_model_cost` first) |
| **Total** | | **~646** |
No trims needed: well under the cap. Ledger before this run: Claude runs only, no credits for this video.

## Beats (from the plan)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-eye | hook | opener (object): the burning Eye over Ra's open old gold hand, night Nile valley below | Ra (hand only) | none | Ra sheet |
| 2-old-king | complaint | Ra slumped on his throne, the crowd shouting up at his gold limbs and blue hair, low sun behind | Ra | kilt-white-linen, collar-gold-broad, fillet-gold-thin | Ra kit card |
| 3-eye-goes-forth | mountain | Hathor strides down the mountain, a wall of heat from her palm and disc, silhouettes fleeing | Hathor | sheath-dress-charcoal-linen, crown-horns-sun-disc, collar-turquoise-faience | Hathor kit card |
| 4-night-river | blood | Hathor wades the dark river smiling; tiny Ra on the bank calls her | Hathor (Ra small, described) | as 3 | Hathor kit card |
| 5-beer-flood | beer | maidservants brew mandrakes and blood; thousands of vessels flood the meadow | none (maidservants described) | none | none |
| 6-dawn-drink | dawn | Hathor knee-deep in the beer at dawn, drinking from cupped hands, drunk | Hathor | as 3 | Hathor kit card |
| 7-greeting | peace | Ra greets her in peace on the bank; she sways, the fire gone; row of beer vessels | Ra, Hathor | Ra as 2; Hathor as 3 | Ra + Hathor kit cards |
| 8-festival | festival | Hathor's festival at night: raised jar, her gilded image, drinkers and sleepers, brazier | Hathor (as a gilded image) | none | Hathor sheet |

Characters: **Ra** (main, recurs: 1, 2, 4, 7), **Hathor** (recurs: 3, 4, 6, 7, 8). One-off figures described in full,
no sheet: the crowd (2), the fleeing men and women (3), the maidservants (5), the festival crowd (8). Nu is spoken, not
painted.

## Research (fact sheet, Budge [S1])
- Ra: self-created king; old: "bones like silver, limbs like gold, hair like lapis-lazuli" [S1 3.1.1]. Face, crown,
  clothes: design choices.
- The Eye "in the form of Hathor" [S1 3.1.5]; also named Sekhet [3.1.6] and Amit [3.1.9]; Budge gives no looks.
  Lion head not used (plan and script). Horns, disc, wig, colours: design choices.
Details and choices in `art/characters/ra/ra-sheet.md` and `art/characters/hathor/hathor-sheet.md`.

## Character sheets and wardrobes (2026-12-17, 80 credits)
| File | History | Resource | Credits |
|---|---|---|---|
| `art/characters/ra/ra-sheet-v1.png` | g4ulRn2oJsTN3adoA2Nb | kDNuCVqXwYc36lbFxGd0 | 20 |
| `art/characters/hathor/hathor-sheet-v1.png` | uRyGvK8pzIhkm1IDxxZY | tIM7L78uTDqqAD33DykU | 20 |
| `art/characters/ra/wardrobe/ra-wardrobe-v1.png` | kPnsJoD8urDXW4S0CN9G | afhBu9AMTMNzR34e1u5O | 20 |
| `art/characters/hathor/wardrobe/hathor-wardrobe-v1.png` | CWrW1dRxMt8RecApgtR6 | 68dvHFQM535CrYONo1hp | 20 |
All 6 plan items exist now: ra/kilt-white-linen, ra/collar-gold-broad, ra/fillet-gold-thin,
hathor/sheath-dress-charcoal-linen, hathor/crown-horns-sun-disc, hathor/collar-turquoise-faience. Each wardrobe has
two outfits (Ra: court, barque; Hathor: eye, festival) plus shared items, tagged in `wardrobe.json`.

Verdicts:
- Ra sheet: layout right, six views match, lapis hair and plaited beard clear. Skin is an even bright gold all over
  (reads as the text's "limbs like gold", but a little statue-like).
- Hathor sheet: layout right, six views match, strong face. Base shift came out near white (only a base).
- Ra wardrobe: clean; two cuts carry a sliver of a neighbour (saffron kilt, gold collar), harmless.
- Hathor wardrobe: clean except **the sun-disc floats above the modius, not held between the horns**; the scene
  prompts will fix it between the horn tips. An edit of that item is possible if the paintings float it.

Status: sheets and wardrobes used as they are for the paintings (owner's run, 2026-12-17).

## Scene paintings (2026-12-17, art run; balance 6,905 -> 6,744 = 161 credits spent)
GPT Image 2.5 Flare, 9:16, 2k, medium, png. Quoted: 24 per one-reference painting, 38 for two, 10 for text2image
(painting 5 has no figure, so no reference); quoted total 192, actually charged 161. Prompts: template 2 (kit-card
figure lines, STYLE block word for word), full text in each OpenArt history.

Kit cards (`kits/`): `scene-2-old-king-ra.png` and `scene-7-greeting-ra.png` (Ra sheet + kilt-white-linen,
collar-gold-broad, fillet-gold-thin); `scene-3-eye-goes-forth-hathor.png`, `scene-4-night-river-hathor.png`,
`scene-6-dawn-drink-hathor.png`, `scene-7-greeting-hathor.png` (Hathor sheet + sheath-dress-charcoal-linen,
crown-horns-sun-disc, collar-turquoise-faience). Cards with the same items are identical, so one upload each was used:
Ra card upload `RXaSGsiBcvCvbqJyzeCk`, Hathor card upload `ARnxq8TU5kpHDFkfLUWR`.

Fact check (Budge 3.1.5-3.1.10, `show.mjs budge-legends`): briefs agree. One fix in prompt 5: the text has the
maidservants bruising the **grain**; the mandrakes were given to "Sekhet, the goddess who dwelleth in Annu" to crush
[3.1.7]. So the maidservants bruise grain with pestles and one tips crushed mandrakes in, not crushing them herself.

| Painting | References | History | Resource | Credits (quoted) | Verdict |
|---|---|---|---|---|---|
| scene-1-hook-eye | Ra sheet (resource:kDNuCVqXwYc36lbFxGd0) | rCEhymJMoXd5Zb2uIECa | bbp1i40ceVhsYwmcEKxp | 24 | hit, notes |
| scene-2-old-king | Ra kit card | cKzSz6Jh399pdg2fSZCo | ysyGqAiDGMnq3xhK0YDx | 24 | hit |
| scene-3-eye-goes-forth | Hathor kit card | kbDUbxjOnGNOKYIS9jyc | VTY9KemX1a4Qe5equCMj | 24 | hit |
| scene-4-night-river | Hathor kit card | IyxPcNmFA57wUpTeKbKC | bNO83qaNwWtWZqm7G2rA | 24 | hit, bridge miss |
| scene-5-beer-flood | none (text2image) | 8kbvdJkjVUyF8otNaajO | Yck91WBJ2Ovc3CutYuEs | 10 | hit |
| scene-6-dawn-drink | Hathor kit card | fweJjpe7X3lV5aRqL7mg | xZWoCognAj0PcZ6KFk52 | 24 | hit |
| scene-7-greeting | Ra + Hathor kit cards | RytfB09PrkaW1BUiY8lD | SKS2tVdx2QbWnSR6ibXh | 38 | hit, small notes |
| scene-8-festival | Hathor sheet (resource:tIM7L78uTDqqAD33DykU) | FfjngpawZcD4VjXJYLfs | NUA18SnLCKc7exMrrVDP | 24 | hit |

Review:
1. **1-hook-eye**: a strong cover. A huge burning eye in a fire disc, high in the frame, the pupil sharp at phone size; an
   open old gold hand rises below with a gold armlet; the night Nile valley below with white houses and river. The eye came
   out as a wedjat with the spiral tear-line (classic Egyptian eye; a design choice, not in Budge). The hand is raised
   palm-forward rather than palm-up, pale gold and heavily faceted, and fills the lower half; the fingertips sit in the
   middle band under the screen hook. Bridge to 2 (Ra's own eye) works: painting 2 has his face large in the upper middle.
2. **2-old-king**: on model (gold skin, lapis hair, plaited beard, cobra fillet, falcon collar, white kilt; no base wrap),
   slumped, weary; the crowd shouts, points and shakes fists; low sun haloes him. The kilt reads long, to the shins.
   The sun bridge to 3 works (the disc between horns is at the top of 3).
3. **3-eye-goes-forth**: on model, horns and disc (the disc sits on her head between the horns, not floating), turquoise
   collar, charcoal sheath; a wall of heat pours from her open palm over the fleeing silhouettes; no gore. She stands
   more than strides.
4. **4-night-river**: on model, hip-deep, slow smile, eyes lowered; tiny Ra at the far left calling, arm out; a red stain on
   the water; no bodies. **Miss: the bridge's landing (her black hem dragging large across the foreground) is not
   there**: the lower half is plain dark water. The cloth sweep from 3 can still land on her black dress in the middle
   (camera clearing her sleeve onto her dress), or the bridge can be changed; a repaint/edit to add the hem is about
   24 credits. The disc floats slightly above her head between the horn tips.
5. **5-beer-flood**: the vat fills the lower half (the water bridge from 4 lands well), pale forked mandrakes and leaves in a
   dark red-brown brew; two maidservants bruise grain with pestles, one tips a basket of mandrakes; thousands of vessels,
   servants tipping them, the flood shining under the moon, torches. The three maidservants share one face (clones).
   The basket arm can serve the swing bridge to 6.
6. **6-dawn-drink**: the best of the set: cupped hands at her lips, beer spilling, eyes closed, drowsy delight; dawn sun,
   palms, mist, pale gold flood. On model.
7. **7-greeting**: both on model and clearly apart; Ra's open palm raised, lips parted; Hathor soft, drowsy, head
   tilted; a row of beer vessels; a vessel with a round dark mouth at the lower right (the shape bridge into 8). Notes: Ra
   stands ankle-deep in the beer, not on the dry bank; his kilt reads long; the vessel mouth sits in the bottom fifth
   at the right edge, not the lower middle.
8. **8-festival**: the gilded Hathor image with horns and disc and the sheet's face; garlanded drinkers in white linen;
   sleepers against the wall holding jars; a row of jars; a great brazier flame at the right (the loop bridge); a jar
   raised in two hands in the foreground, its round mouth in the middle (not the upper middle). The holder's arms are
   very long (point-of-view arms).

No painting shows a different scene from its brief: no plan change. Scenes contact sheet: `scenes-contact.jpg`.
Status: **waiting for the owner at gate 2 (scenes)**.

## Camera-led takes (step 8), 2026-12-17 (balance 6,744 -> 6,419 = 325 credits; run estimate 360)
OpenArt Personal Project (LFs1ENKq3Oj69moStFSZ) / folder `sekhmet-destruction` (0yG5POg1BFV6wY7KF1QN). Vivix W1, element2video,
720p, 9:16, the approved painting files as `Image 1..3` references (resources and URLs from the painting histories in the table
above; no file was edited in code). Quoted with `openart_model_cost` before submitting: 14 s = 85, 15 s = 90, 13 s = 80, 11 s = 70
(325 in all, charged 325). Lengths from the voiced scene seconds: take 1 = 5.5 + 7.3 = 12.8 + ~1 settled = 14 s; take 2 = 6.8 + 8.2 = 15.0 s
(no settled second: the vat landing is the last third of a second); take 3 = 8.2 + 4.1 = 12.3 + 0.7 = 13 s; take 4 = 5.5 + 5.5 = 11 s (ends on the loop bridge's peak).
Lore for all four: Budge [S1 3.1.1-3.1.10] via the fact sheet. **Lore: no object moves by itself or carries anyone in these takes [S1].**
Nobody is dead in the takes; the slain are never shown (silhouettes, a stain). Asleep: the festival sleepers in painting 8 (take 4), told to stay completely
still (the plan's "a sleeper's breath" was dropped to follow the sleeper rule; flagged).
Joins check (`match_takes.py`) is not on this run's command list: **not run**; run it before gate 3.

| Take | File | History | Resource | Length | Credits |
|---|---|---|---|---|---|
| 1: 1-hook-eye + 2-old-king -> 3-eye-goes-forth | `clips/clip-scene-1-hook-eye.mp4` | hYo8vQAAcUImvrzxtvOW | Oku7Usi0mi2Gn4EPRl8W | 14.375 s | 85 |
| 2: 3-eye-goes-forth + 4-night-river -> 5-beer-flood | `clips/clip-scene-3-eye-goes-forth.mp4` | X4FJlhoGlILvotUUkdeR | Zc8fXD7ecE1kbFiLi7pa | 15.042 s | 90 |
| 3: 5-beer-flood + 6-dawn-drink -> 7-greeting | `clips/clip-scene-5-beer-flood.mp4` | HK9EwOMYkl3aRoEl10Kj | uUS5UOweEDUdrAosYAcQ | 13.542 s | 80 |
| 4: 7-greeting + 8-festival -> 1-hook-eye (loop) | `clips/clip-scene-7-greeting.mp4` | gbrPE9B5yAHEUi9vZo2V | oyRZCQiLH5nJBlJAu0DI | 11.542 s | 70 |

Each prompt = lore (2-3 sentences) + timed parts (camera move, almost-still figures, objects' behaviour, "no cut, one continuous shot" at each
hand-over, the bridge filling the frame for about a third of a second, both ends holding the paintings' exact pose) + "smooth, weighty camera,
like a crane and dolly on a film set" + the STYLE block word for word + "flat 2D painted planes, not a 3D render, no smooth CGI shading, no glow or
starburst effects" + "exactly two arms on each figure, no morphing of faces, no new figures, no text". The full text sent for each is in its OpenArt
history (above). Time marks:
- Take 1: 0-5 s Image 1 (hold close on the Eye, pupil narrows once, hand still); 5-6 s push into the pupil, black fills the frame, Ra's own eye opens;
  6-12 s Image 2 (push in on Ra, crowd and dust stir, throne and dais fixed); 12-13 s the low sun swells white-gold, a disc between cow horns appears;
  13-14 s settled on Image 3. Objects: the Eye hangs above the hand and does not touch it; the hand stays open and still; throne and dais stay put.
- Take 2: 0-6 s Image 1 (low arc around Hathor, disc fixed between her horns, silhouettes tiny, any lying still); 6-7 s her black sleeve and wig sweep
  across the lens, clear onto the black hem in night water; 7-13.8 s Image 2 (push along the water, slow smile, tiny Ra's arm out, silhouettes still);
  13.8-15 s a black swell fills the frame and opens on the vat. Plan note: painting 4 lacks the bridge's large dragging hem (see the painting review), so the
  sweep clears onto her dress and the water.
- Take 3: 0-7.6 s Image 1 (track along the vessels over the vat, maidservants nearly still, vat and standing vessels fixed, only servant-held vessels tip);
  7.6-8.6 s a maidservant's arm and tipped vessel wipe across the lens, clear onto cupped hands; 8.6-11.8 s Image 2 (slow push-in, sway, mist, ripples);
  11.8-12.4 s mist fills the frame and thins to Ra's raised palm; 12.4-13 s settled on Image 3.
- Take 4: 0-4.6 s Image 1 (quarter-orbit arc toward the two gods; Ra's lips, Hathor's sway); 4.6-5.7 s sink into the vessel mouth, opens as the jar mouth;
  5.7-10 s Image 2 (crane up past the raised jar; statue, shrine, jars and brazier fixed; sleepers completely still); 10-11 s the brazier flame swells to white-gold,
  the take ends on that white (the Eye of painting 1 faint through the last frames).

### Review (from the 5-frame sheets at about 0, 3.5, 7, 10.5 and 14 s; a cut or wipe that falls between two frames cannot be ruled out from them, so watch every hand-over in Studio's gate-3 grid)
1. **Take 1 (hook-eye): good.** Opens on painting 1 (Eye in its fire ring, one faceted hand, valley); by 3.6 s the camera has pushed in on the Eye (fills the upper frame, pupil sharp)
   with the hand still open; at 7.2 s Ra is on his throne exactly as painting 2 (lapis hair, collar, white kilt, crowd pointing); 10.8 s almost still, lips open; the last frame
   (14.3 s) is painting 3: Hathor, horns, disc between them, heat wall over the fleeing silhouettes. Painted 2D look kept. Doubts: the push into the pupil is earlier than planned (the Eye is already large at 3.6 s), so check the black swell and Ra's eye opening at about 5-6 s.
2. **Take 2 (eye-goes-forth): good.** Opens on painting 3 (heat wall from her palm, silhouettes), the low arc at 3.8 s shows her striding with hair and linen streaming; at 7.5 s her black linen fills the lens edge to edge (the cloth bridge works, a dark frame);
   11.3 s: painting 4 (hip-deep, disc between horns, red-black band across the water, tiny Ra on the left bank, arm out) on model; the last frame (14.9 s) is painting 5, the vat with the maidservants.
   Misses: painting 4's own landing hem is missing in the painting, so the sweep clears onto her dress and water, not a dragged hem; at 3.8 s a hand-sized figure sits at the lower left of the slope (a small silhouette, fine).
3. **Take 3 (beer-flood): good, best of the four.** Opens on painting 5 with the three maidservants (they keep their cloned faces from the painting), the basket tips at 3.4 s, a servant pours a vessel at 6.8 s, the foam floods; 10.2 s is painting 6 (cupped hands, eyes closed, dawn), 13.4 s lands on painting 7 (Ra's raised palm, Hathor drowsy, the vessel at the lower right). The wipe falls between 6.8 and 10.2 s and is not visible in the sheet.
   Length 13.54 s against 13 s planned: fine.
4. **Take 4 (greeting): usable, two weaknesses.** (a) **The opening is not painting 7's pose**: at 0 s Ra is in profile, close, with Hathor tucked behind his shoulder, a tighter, different composition from painting 7 (he at the left, she apart at the right, facing); by 2.9 s it is the painting's framing. The next join (take 3 landing on painting 7 -> take 4's first second) may show it. (b) **The loop bridge did not reach white by the last sampled frame**: at 11.4 s the brazier flame is large and golden but the frame is not white-gold; whether the last 0.1 s whitens cannot be told from the sheet. If it ends on flame, the loop into painting 1 has no covering peak. Painting 8 is otherwise right (raised jar, gilded image, sleepers, torches); the festival is lit and the jar's point-of-view arms stay long (from the painting).
   Redo candidate: take 4 alone, `-v2`, 70 credits (a tighter first second on painting 7's pose and a stronger final flash); not made, it would take this run past the 360 credits confirmed (325 spent).
Status: **takes made; waiting for gate 3 (clips)**. Before approving: run `match_takes.py storyboards/sekhmet-destruction.storyboard.json` (without `--write`).
- 2026-12-17 clip clip-scene-1-hook-eye: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c04284337eb620b01c34da2712df1d18_1797547546838_da1b5c1a.mp4 — 14.375s, 345 frames, 27.7 MB
- 2026-12-17 clip clip-scene-3-eye-goes-forth: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_09dd7f8b6df727f9d42ab5241bc1e0f6_1797547562162_06043d4b.mp4 — 15.042s, 361 frames, 23.8 MB
- 2026-12-17 clip clip-scene-5-beer-flood: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_62f63b571db1ecba24e07721283af89f_1797547568881_71a1e730.mp4 — 13.542s, 325 frames, 24.3 MB
- 2026-12-17 clip clip-scene-7-greeting: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c3bb8773c2ac5bc12feecef0af393567_1797547572466_dfecdb63.mp4 — 11.542s, 277 frames, 18.8 MB
