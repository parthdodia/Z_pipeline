# Art notes: abhimanyu-chakravyuha

## Estimate (budget cap 1,200 credits; ledger: no OpenArt spend recorded for this video before this run)
Studio prices; figures with more than one reference count 38.
| Item | Count | Credits |
|---|---|---|
| Character sheet: Abhimanyu (this run) | 1 | 20 |
| Wardrobe sheet | 0 (all 3 `wardrobe.make` items are already filed in the library from the owner's upload, cut-v1) | 0 |
| Location sheets | 0 (`locations.make` is empty; hindu/kurukshetra is in the library) | 0 |
| Paintings: 1 (1 ref) 24, 2 (2) 38, 3 (2) 38, 4 (1) 24, 5 (2) 38, 6 (2) 38, 7 (2) 38 | 7 | 238 |
| Clips: one Vivix clip per painting (clipChain), about 90 each, quoted before spending | 7 | ~630 |
| Transitions: board ~22 + 4 short clips (price unquoted, guessed at ~60 each) | 4 | ~262 |
| **Total (estimate)** | | **~1,150** |
Under the cap, but the margin is thin (~50). Assumption: the clip and transition prices are guesses until quoted with
`openart_model_cost`. If the quotes come in higher, trim in order: (1) cheaper paintings (describe the second figure in
words, 38 → 24), (2) fewer clips, (3) stop and ask. No trim needed yet.

## This run (owner's pick on the Art card, 2026-12-23)
Only: a new character sheet for Abhimanyu. Nothing else made. Run limit agreed with the owner: about 20 credits.

## Beats (from the storyboard plan)
| id | scene | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-face | hook | opener (face): Abhimanyu close, drawing the bow, the array behind | Abhimanyu | hindu/cuirass-red-lacquer-plate, hindu/armlet-gold-lotus, hindu/bow-black-horn | abhimanyu (new, this run) |
| 2-away | away | crane-down: Arjuna's car drawn south by the Samsaptakas, Krishna driving | Arjuna, Krishna | Arjuna: hindu/cuirass-gold-lamellar, hindu/dhoti-indigo-silk, hindu/armlet-gold-plain, hindu/bow-and-quiver; Krishna: peacock-feather, hindu/dhoti-yellow-silk, hindu/upper-cloth-yellow-silk | arjuna v1, krishna v2 (reused) |
| 3-vow | vow | low-angle: the vow at the Pandava line | Abhimanyu, Yudhishthira | Abhimanyu: red-lacquer cuirass, black battle dhoti, gold lotus armlet, black-horn bow; Yudhishthira: silver lamellar, white silk dhoti, green silk shawl | abhimanyu, yudhishthira v1 (reused) |
| 4-breach | breach | overhead hero move: Jayadratha blocks the lane | Jayadratha | hindu/cuirass-iron-riveted, hindu/dhoti-ivory-silk | none (no sheet; see flag) |
| 5-bow | bow | short-arc: Karna has cut the bow, six warriors' arrows | Abhimanyu, Karna | Abhimanyu: as 3; Karna: black scale, ochre dhoti, crescent belt, ash-wood bow | abhimanyu, karna v1 (reused) |
| 6-mace | mace | pull-back: Duhsasana's son's raised mace over the rising boy | Abhimanyu, Duhsasana's son | Abhimanyu: cuirass, black dhoti, armlet, hindu/mace-steel-banded; Duhsasana's son: bronze scale, cream dhoti, bronze helmet, hindu/mace-iron-pear | abhimanyu; none for Duhsasana's son (see flag) |
| 7-camp | camp | push to Arjuna's eye: twilight camp, the loop | Arjuna, Krishna | as 2 | arjuna, krishna (reused) |

Characters: main Abhimanyu (1, 3, 5, 6); recurring Arjuna and Krishna (2, 7); one-off Yudhishthira, Jayadratha,
Karna, Duhsasana's son.

**Flag for the paintings run:** Jayadratha (4) and Duhsasana's son (6) are dressed with `wear` but have no sheets in
`art/characters/`. A kit card needs a sheet, so the paintings run must either describe them in words with the item
cards only, or the owner adds their sheets (20 each) in a later run. The owner picked only Abhimanyu for this run, so
none were made.

## Research: Abhimanyu (fact sheet, Ganguli S1)
- A youth; coat of mail impenetrable [S1 7.46.6]; locks waving in the air as he fights [S1 7.47.1]; in death his face
  like the full moon, lashes black as raven feathers [S1 7.47.5]; eyes red in wrath [S1 7.46.3, 7.72.6, per the plan].
- Not stated: age (the "sixteen" is Soma's prophecy, 1.67.24, not used), height, skin, hair length, armour colours.

## Character sheet: Abhimanyu (see art/characters/abhimanyu/abhimanyu-sheet.md)
- `art/characters/abhimanyu/abhimanyu-sheet-v1.png`, neutral, GPT Image 2.5 Flare text2image 16:9 4k medium,
  20 credits, history `zyV5HSIHGYylnSaabKI7`, resource `lwc9bOzuVniVARfcpTDQ` (OpenArt folder abhimanyu-chakravyuha,
  created this run). Verdict: usable; all six views match; the face is a slimmer oval than the "round" asked for.

## Wardrobe (this video's `wardrobe.make`)
All three are already filed in the library from the owner's uploaded sheet (`wardrobe/uploads/sheet-v1.png`, cut-v1),
marked new until gate 2: 01 `hindu/cuirass-red-lacquer-plate`, 02 `hindu/mace-iron-pear`, 03 `hindu/mace-steel-banded`.
No wardrobe sheet was painted in this run.

## Spend this run
20 credits (balance 2338 -> 2318, checked at the end of the run).

## Paintings run (2026-12-23; step 2 of 2; prompts in `art/videos/abhimanyu-chakravyuha/prompts/paintings.json`)
GPT Image 2.5 Flare image2image, 9:16, 2k, medium, 1 image each (1296x2304), OpenArt folder abhimanyu-chakravyuha.
Contact sheet: `scenes-contact.jpg`. Every prompt was sent exactly as written in the file, references in file order.
**Two rounds were paid.** Round 1 used the file's snake_case keys (`aspect_ratio`, `resolution`, `num_images`,
`output_format`); the tool ignored them and returned 4:3 landscape images (1792x1344), unusable for a vertical short.
Round 2 used the form's real keys (`aspectRatio`, `resolutionTier`, `imageCount`, `outputFormat`) and is what is saved.
Round-1 history IDs (landscape, not used, still in the OpenArt folder): FOmSRQakuhaFwv2HizHK, fOMMuXv3842uFFREKFKe,
0l4MvPaejUmO9tOYlIC3, BdPuzJI4pczyrfPJCzQd, ZrPixwjwgOTTU2NHTN78, c3WU5xHwRpAmQ0XLbiwp, r7UhfkpTfraTEZS1a7DZ.
**Cost:** balance 2318 -> 1932 = 386 credits for the 14 images (about 27.6 each; the 12-credit quote from
`openart_model_cost` did not include references or the real format, so it was low). The final seven cost about half of
that (~193). Per-painting cost was not reported separately. This passed the 280-credit run estimate: the overrun is
mine (round 2 was submitted on the 12-credit quote without re-checking the balance after round 1).
**Style flag (all seven):** the model drew a soft, painterly, almost realistic finish, not the flat angular "carved
wood" planes the STYLE block asks for. Faces and armour read well; the owner may want to judge the look at gate 2.

| id | file | history ID | verdict |
|---|---|---|---|
| 1-hook-face | scene-1-hook-face.png | mk9d326PErFLR0sb36SZ | Usable. Face large and sharp, eyes in the upper third, red cuirass with lion boss, lotus armlet, bow held upright at the right edge, string to the cheek, one arrow pointing right, array blurred behind; calm middle band. Hair, skin and armour match the sheet; the face is rounder than the sheet as asked. |
| 2-away | scene-2-away.png | zvBoLj7X7C2RqnXA8Im5 | Usable, one fix to consider. Arjuna (gold cuirass, indigo dhoti, quiver) and Krishna (blue, peacock feather, yellow cloth) are clearly different and match the kits; 4 white horses, host charging from the right, array small at the upper left, plain readable. **The banner shows a lion, not the ape the prompt asks for.** Both faces are small at this wide view. |
| 3-vow | scene-3-vow.png | 2tccWDJDsG9cKMD2dowH | Usable, strong. Low angle, bow arcing over the upper left, red cuirass, black dhoti; Yudhishthira (silver cuirass, green shawl, moustache) at the left pointing at the array; 3 pale banners, gilded wheel at the bottom. Yudhishthira's car is barely visible. |
| 4-breach | scene-4-breach.png | FsOqeFcEevSn5T2Inse0 | Usable. True overhead ring with one lane, white umbrella and silver-boar standard on Jayadratha's car plugging the lane's mouth, grey elephants and wrecks in the lane, tiny red car at the heart, Pandava cars bunched below. Jayadratha is too small to read his face or beard (as planned); the 8 arrows are hard to see. |
| 5-bow | scene-5-bow.png | aOc576Phay4cwZCo4dXk | Usable with flags. Karna (black scale, ochre dhoti, ash bow) at the left, darker than the boy, clearly different; Abhimanyu at the right in the same dress shouting, bow broken. Arrows in the air and in the earth; wrecked car with dead horses at the lower left. **Karna's left arm and shoulder are cropped by the left edge; the broken bow halves are small, not "thrust large" in the foreground; the wreck sits at the left, not behind the boy; Kripa and Kritavarman are tiny at the far right and the other three warriors barely read.** |
| 6-mace | scene-6-mace.png | BXPnTc2LliFxKqiDx4qA | Usable, strong. Raised iron mace large at the upper left, Duhsasana's son in bronze scale, cream dhoti and bronze helmet, face contorted; Abhimanyu kneeling at the lower right, head lifted, steel mace on the ground, one hand flat on the earth; ring of cars behind, a fallen elephant, wheel fragments. No blow, no blood. Only one elephant is clearly visible (2 asked). |
| 7-camp | scene-7-camp.png | nkTcoUy2UcaLYiZrpOCp | Usable, strong. Arjuna large, stricken, right hand open and empty toward the left, bow lowered, quiver at the hip; Krishna behind at the right with the pale horses and car; lamp-post and empty seat at the far left, small lamps, tents, 2 banners, seated grieving figures small at the left; violet-to-bronze twilight. His eye sits a little below the upper third. |

Likeness: Abhimanyu keeps the same face, hair and armour across 1, 3, 5, 6; Arjuna and Krishna are consistent in 2 and 7.
Figures kept apart: no mixing of skin, faces or clothes in any painting. Nothing painted over, edited or repainted.
Spend this run (whole run, both rounds): 386 credits (balance 2318 -> 1932).

## Transitions storyboard (2026-12-23; part L, board run; prompts in `prompts/transitions.json`)
**Where (4, unchanged from the plan's suggestion; no handover command was needed).** Only paintings with at least 5.5 s
of words can take one: vow 8.9 s, breach 7.4 s, bow 7.0 s, mace 6.6 s. Hook and away are 4.7 s each (too short) and
camp is the last painting (the loop stays continuous), so four is the most this video can hold. Kinds alternate
(crane, whip-pan, object-flight, light-passing); all over the words, no pauses.
| after → next | kind | words it covers (last 2.5 s) | why |
|---|---|---|---|
| vow → breach | crane | "...Yudhishthira promises to follow." | jump in place: from the promise at the line up to the whole array (7.33.5 → 7.41.4) |
| breach → bow | whip-pan | "...stops every Pandava who follows." | jump from the lane's mouth to the heart of the array, where the boy is alone (7.41.4 → 7.46.8) |
| bow → mace | object-flight (arrows) | "...cover one carless boy with arrows." | the six warriors' arrows (7.46.8) carry the eye to where the fight ends (7.47.1); words and picture match |
| mace → camp | light-passing | "...strikes him as he rises." | jump in time to the evening of Arjuna's return (7.72.1); **flag:** the blow's words play over the empty darkening field, so the blow is told and never shown. The owner may prefer the mace painting to hold through those words; then switch this one off. |

**Sheet:** `transitions/sheet-v1.png` (2048x2560), GPT Image 2.5 Flare image2image 4:5 4k medium, one reference
(`scenes-contact.jpg`, the seven approved paintings, used instead of four separate paintings so the cost stayed
close to the quote), history `mEtcXWojGldsB8iCkMh9`, OpenArt folder abhimanyu-chakravyuha. **Cost: 31 credits**
(balance 1932 -> 1901), against a 22-credit quote and the run's ~22 estimate: 9 over. The quote does not include the
reference.
**Panels:** 1 low at the Pandava line, banners and spears, gilded car rail; 2 the array's rings in a sideways
whip-blur; 3 arrows streaking low over the dust toward a broken wheel; 4 high over a ring of cars at a dust-red sunset
cooling to violet; 5 (spare for breach) eye-level whip-blur of banners, wheels and **white horses** (they read like
Arjuna's own team, so they are weak inside the Kaurava array); 6 (spare for mace) wheel fragments and a fallen banner
at violet dusk, pale tents on the horizon (a closer lead-in to the camp).
**Default picks:** vow 1, breach 2, bow 3, mace 4 (the owner may switch mace to 6). Panel 3's wheel is mostly whole,
not "a hundred fragments"; it is only the opening frame, and the mace painting's fragments follow.
End frames: end-vow = scene-4-breach, end-breach = scene-5-bow, end-bow = scene-6-mace, end-mace = scene-7-camp.
No clip made.
- 2026-12-23 clip clip-scene-4-breach: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_12c2cd5fb2e7197c157a396f6bcdfcdb_1798058705166_c6b4a1dc.mp4 — 7.209s, 173 frames, 21.3 MB
- 2026-12-23 clip clip-scene-5-bow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_f964b6aead0f52899fc113f5f9688568_1798058888871_8aeace1d.mp4 — 6.542s, 157 frames, 16.5 MB
- 2026-12-23 clip clip-scene-1-hook-face: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_cea127d66d954d405cfd60a028d07909_1798059086192_7d459506.mp4 — 6.542s, 157 frames, 14.7 MB
- 2026-12-23 clip clip-scene-2-away: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_41b2c0cec28092da2c38c6e03f38f63e_1798059133199_70bcd7ef.mp4 — 6.542s, 157 frames, 15.9 MB
- 2026-12-23 clip clip-scene-3-vow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c7af8025c861e5dfb862581dd27bc5b8_1798059139125_5efcf261.mp4 — 8.042s, 193 frames, 17.4 MB
- 2026-12-23 clip clip-scene-6-mace: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_39437cdf81a0780eef53c81b8b19ba63_1798059136384_c9fe98c6.mp4 — 6.542s, 157 frames, 14.8 MB
- 2026-12-23 clip transition-breach: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_0aadeb4a9138d63f9278d204f09b561f_1798059138928_71d4ac93.mp4 — 5.042s, 121 frames, 10.2 MB
- 2026-12-23 clip transition-vow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_b6753a2c646043477966d10561ce50d4_1798059297123_66f13db7.mp4 — 5.042s, 121 frames, 13.5 MB

## Clips run (2026-12-23; takes + quick transitions; prompts in `prompts/takes.json` and `prompts/transitions.json`)
Vivix W1 image2video, 720p, 9:16, OpenArt folder abhimanyu-chakravyuha. Every prompt sent exactly as written; startFrame =
references[0], endFrame = references[1]. Each reference image uploaded once (the four transition end frames are byte-for-byte
the same size as scene-4..7, so the scene uploads were reused for them). Take 7's end frame is take 1's real first frame
(`clips/clip-scene-1-hook-face-first.png`, from `studio-tool first-frame`). Quotes (`openart_model_cost`): 5 s 25, 6 s 30,
7 s 35, 8 s 40, 14 s 70. **Run total 365 credits (balance 1901 -> 1536), inside the 380 agreed.** No failures, no resubmits.
(The `seconds` key I first sent to `openart_model_cost` was ignored and priced 5 s; the form key is `duration`, used for every quote and submit after that.)
| clip | file | history ID | credits | seconds |
|---|---|---|---|---|
| take 1 hook-face | clip-scene-1-hook-face.mp4 | mV4YtumydSHVhptZhhYs | 30 | 6.54 |
| take 2 away | clip-scene-2-away.mp4 | ocVNRHFGn5Kkeiip4enX | 30 | 6.54 |
| take 3 vow | clip-scene-3-vow.mp4 | Ug1ikyQ3fIdxXjjH6bD0 | 40 | 8.04 |
| take 4 breach | clip-scene-4-breach.mp4 | dxTbwHaxti3OfRWpgXDp | 35 | 7.21 |
| take 5 bow | clip-scene-5-bow.mp4 | NxAZ404tXSMz87VSXY9D | 30 | 6.54 |
| take 6 mace | clip-scene-6-mace.mp4 | UxVsTUTRyAaTpuQOI5Be | 30 | 6.54 |
| take 7 camp (loop) | clip-scene-7-camp.mp4 | cBbgfholkLjXldXMBKaj | 70 | 14.38 |
| transition-vow | transition-vow.mp4 | jhHBj8QXgQwB9r3k2Usx | 25 | 5.04 |
| transition-breach | transition-breach.mp4 | ruUb6AHFYfteU5w2EbPn | 25 | 5.04 |
| transition-bow | transition-bow.mp4 | TqNnOhFE8ol5eyB9hSzq | 25 | 5.04 |
| transition-mace | transition-mace.mp4 | KLqPMGcmeddJrk4zktpe | 25 | 5.04 |
All takes' prompts are in `art/videos/abhimanyu-chakravyuha/prompts/takes.json`; the transitions' in `prompts/transitions.json`.
Soundtracks were stripped by `fetch_clip.mjs`; originals kept in `clips/originals/`. Run `check_takes.py` before gate 3 (not run here).

**Verdicts (from the -frames.jpg strips, five frames each; I did not play the clips):**
- **take 1 hook-face:** Good. Opens on the painted close face, bow drawn to the cheek, camera pushes in (frame 2 closer), dust sweeps across, parts onto Arjuna's car (end frame matches painting 2). Hair and lion-boss cuirass on model. The array behind moves only slightly; the dust wipe is the one mostly-blank frame (3.3 s), as the prompt asks.
- **take 2 away:** Usable, one concern. Crane-down is continuous; the bow-arm wipe leads to the raised-bow Abhimanyu, landing on painting 3. At 3.3 s Arjuna is a smoother, more rendered close-up than the painted look (a face closer to 3D-animation than the paintings), and Krishna and the horses drop out of frame as the camera comes in. Owner to judge that frame.
- **take 3 vow:** Good. Low push up between the cars, bow raised, mouths open; rises past the bow to the banners and lands on the blurred-rail panel (end frame = panel 1), still rising as asked. After 6 s the last two seconds are the banners holding with gentle dust; fine, it feeds the transition.
- **take 4 breach (hero move):** Good, the clearest move of the video. Straight-down descent toward the lane, Jayadratha's car and the cars at the lane's mouth move, the rings churn, elephants lie still; tips to a slant and whip-pans into the blur panel. Arrows are not visible as such; Jayadratha's pose reads as drawing a bow.
- **take 5 bow:** Good. Karna lowers his bow and the arc swings around (Karna leaves the left edge by 3.3 s, a little cropped), Abhimanyu shouts with broken halves in hand, arrows fly; then the camera drops low over the dust and lands on the arrows-and-wheel panel. Dead horses stay still.
- **take 6 mace:** Usable with a flag. Mace rises and the boy pushes up; pull-back and dust veil land on the high ring-at-sunset panel. Between 1.6 s and 3.3 s the two figures are almost the same pose (they hold), so the mid-clip is less lively than the prompt; the surroundings (dust, banners) still drift. Blow is never seen.
- **take 7 camp (loop):** Good. Arjuna's head turns, hand falls open, Krishna and the warriors hold quietly, camera pushes to the face, then into the eye, which opens onto Abhimanyu drawing his bow in bronze-gold light. The last frame is take 1's first frame (same framing, bow, hair, array and dust): the loop lands. Face detail at 7.2 s is a close-up with a smoother finish than the paintings.
- **transition-vow (crane):** Good. Opens on the banner panel, cranes up through dust and lands on the overhead array of painting 4 with Jayadratha's car; elephants still. Last ~1.3 s is a hold on the landing (the final frames are nearly identical). A pale rock hill appears at 1.3 s that is not in the paintings (background only).
- **transition-breach (whip-pan):** Good. Opens on the smeared array panel, whips along the rings and slows into painting 5 (Karna and the boy). Lands on the end frame; last second is a hold. Background movement only until the landing.
- **transition-bow (arrows):** Good. Opens on the arrows-over-grass panel (frame 1), races past the wheel and standing arrows, goes to a dark blur at 2.5 s, then lands on painting 6 (mace raised, boy rising). The 2.5 s frame is a near-black smear, mostly not recognisable. Last ~1 s is a hold on the landing.
- **transition-mace (light-passing):** Good. Opens on the high sunset ring panel, the light drains to violet, the camera glides in, tents and torches appear (frame 4: a small camp with a red car and two figures, which is not in the paintings), and it lands on painting 7 (Arjuna, Krishna, lamps). Background only, then the landing.

Not checked (needs the owner's eye at gate 3): whether any of the joins pop when played in order, the exact landing pose (`check_takes.py`), and the small unplanned details noted above (hill, camp figures).
- 2026-12-23 clip transition-bow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_4369139ce0d7624028a1371d7fa339e2_1798059600982_d225555f.mp4 — 5.042s, 121 frames, 11.3 MB
- 2026-12-23 clip transition-mace: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_99d62fcb7377f1a1e4e4e6105a1a73ae_1798059612846_a18adb7a.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-23 clip clip-scene-7-camp: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_3f3220ea29484b3c0d2e560287b42379_1798059689272_0403eebe.mp4 — 14.375s, 345 frames, 27.5 MB
