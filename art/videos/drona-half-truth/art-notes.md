# Art notes: drona-half-truth

## Estimate (v3.0 budget rule, cap 1,200 OpenArt credits)
Studio prices; OpenArt spend recorded for this video before this run: 0 (the ledger holds only Claude and ElevenLabs entries).

| Item | Count | Credits |
|---|---|---|
| Character sheets (new: Yudhishthira, Dhrishtadyumna; reused: Drona, Krishna, Bhima, Arjuna) | 2 | 40 |
| Combined wardrobe sheet (`wardrobe.make`: mace-iron-gada, hindu/sword-drawn-steel) | 1 | 20 |
| Paintings: 1 (1 ref) 24, 2 (2 refs) 38, 3 (1) 24, 4 (2) 38, 5 (2) 38, 6 (3 refs) ~52, 7 (1) 24 | 7 | ~238 |
| Transitions storyboard sheet | 1 | ~22 |
| Clips (one Vivix W1 clip per painting, part L) | 7 | ~630 (to quote with openart_model_cost) |
| Quick transition clips | 3 | ~135 |
| **Total** | | **~1,085** (under the cap; no trims) |

## This run (2026-12-23, Art card: sheets for yudhishthira, dhrishtadyumna only)
- The owner picked exactly two sheets. The combined wardrobe sheet (mace-iron-gada, hindu/sword-drawn-steel) was
  **not** made in this run: it still has to be made before the paintings of 3-elephant and 6-weapons.
- No location sheets are needed (`locations.make` is empty; hindu/kurukshetra is in the library).
- OpenArt: Personal Project / folder drona-half-truth (created this run).

## Sheets made (2026-12-23), 40 credits (balance 3,016 → 2,976)
| Sheet | History | Resource | Verdict |
|---|---|---|---|
| `art/characters/yudhishthira/yudhishthira-sheet-v1.png` | 8nfPqrIj48W8SWDwR6z0 | F7yefl2pqbvCarWSVnwk | all six figures, on model; reads nearer 40 than 50 |
| `art/characters/dhrishtadyumna/dhrishtadyumna-sheet-v1.png` | XduZSQ2aLFCO1WobKPdj | 47tdqfFxxoIgp2Q4vDb1 | all six figures, on model |
Reused: drona-sheet-v1, krishna-sheet-v2, bhima-sheet-v1, arjuna-sheet-v1. Flags for the paintings: Yudhishthira's
build follows the text ("stout like a full-grown lion", 4.71.4), not the plan's "lean"; Dhrishtadyumna's gold hair band
is not on his sheet or in his `wear`; Drona's sheet is still the eklavya-thumb one (about 60, black-streaked hair), the
plan's flag stands.

## Beats (from the plan)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-drona | hook | opener: Drona's face close, asking | Drona | hindu/cuirass-bronze-scale, hindu/dhoti-cream-cotton, hindu/sacred-thread | drona (reuse) |
| 2-plan | plan | Krishna urges the plan; Yudhishthira in his car, wheel a hand's breadth above the dust | Yudhishthira, Krishna | Y: hindu/dhoti-white-silk, hindu/shawl-green-silk; K: peacock-feather, hindu/dhoti-yellow-silk, hindu/upper-cloth-yellow-silk | yudhishthira (new), krishna (reuse) |
| 3-elephant | elephant | Bhima over the fallen elephant, shouting | Bhima | hindu/dhoti-rust-red, hindu/belt-iron-studded, mace-iron-gada | bhima (reuse) |
| 4-fights-on | fights-on | low angle: Drona draws, Dhrishtadyumna small at left | Drona, Dhrishtadyumna | D: cuirass, dhoti, thread, hindu/bow-ash-wood; Dh: hindu/cuirass-black-scale, hindu/dhoti-crimson, hindu/bow-black-horn | drona, dhrishtadyumna (new) |
| 5-word | word | Yudhishthira's hand to his mouth, the wheel touches the earth | Yudhishthira, Drona | as above | yudhishthira, drona |
| 6-weapons | weapons | Drona seated in Yoga, Dhrishtadyumna leaps with sword, Arjuna cries out | Drona, Dhrishtadyumna, Arjuna | D: cuirass, dhoti, thread, bow; Dh: black cuirass, crimson dhoti, hindu/sword-drawn-steel; A: hindu/dhoti-indigo-silk, hindu/armlet-gold-plain, hindu/bow-and-quiver | drona, dhrishtadyumna, arjuna (reuse) |
| 7-garb | garb | Yudhishthira alone at dusk, shawl thrown off | Yudhishthira | hindu/dhoti-white-silk, hindu/shawl-green-silk | yudhishthira |

Characters: main, Drona (1, 4, 5, 6); recurring, Yudhishthira (2, 5, 7), Dhrishtadyumna (4, 6); one-off, Krishna (2),
Bhima (3), Arjuna (6), the elephant (3, described in words).

## Research (step 3)
- **Yudhishthira:** fact sheet: reputed truthful in the three worlds; his car four fingers above the earth until the lie
  [S1 7.191.13]; not stated there: looks. Read in Ganguli: Uttara points him out: "That one whose complexion is bright
  like that of pure gold, who is stout like a full-grown lion, whose nose is so prominent, whose eyes are large and
  expansive, and whose face is broad and of coppery hue, is the king of the Kurus" [S1 4.71.4].
- **Dhrishtadyumna:** fact sheet: born from Drupada's sacrifice to slay Drona; beheads him with a sword [S1 7.192.1,
  7.193.14]. Ganguli: "born ... of the splendour of Agni himself, from the sacrificial fire ... with bow in hand for the
  destruction of Drona" [S1 1.63.29]. Not stated: his face, hair or age.

## Paintings made (2026-12-23), 7 paintings, 202 credits (balance 2,976 -> 2,774)
Model gpt-image-2-5-flare, image2image, 9:16, 2k, medium, png, 1 image each (1,296 x 2,304). Quoted per painting by
reference count: 1 ref 19, 2 refs 27, 4 refs 50 (sum 196); the balance fell by 202, so the charge ran 6 credits above the
quotes (the quotes said "finalized at generation time"). OpenArt: Personal Project / drona-half-truth. Every prompt is in
`art/videos/drona-half-truth/prompts/paintings.json` (used as written, references in order as Image 1, 2, ...).
Contact sheet: `scenes-contact.jpg`. Submitted in two rounds (1-4, then 5-7). Not approved: gate 2 is the owner's.

| Painting | File | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| 1-hook-drona | scene-1-hook-drona.png | OKGJ0TXsZHhHtOuruQol | Y6fMMAJTsB4WR2zaYpmk | 19 | good: face large, upper third, white hair/beard, open empty palm, cuirass and thread right. Skin reads warm mid-brown, not the "deep dark brown" asked. |
| 2-plan | scene-2-plan.png | YZYKOPhXzhqH9d2z8jsN | L334LyPmQhn2Cryj9LEi | 27 | good: both men on model, Krishna's blue skin, peacock feather, yellow cloth; 8 spearmen, 3 banners, tiny golden car; Krishna points to it. Wheel gap is thin but readable. |
| 3-elephant | scene-3-elephant.png | DcGGXO3Kst7UW9U3xGog | 5hvNT3bj7xPu3Qn0Pw0F | 27 | strong action, but: elephant lies collapsed on its side/belly, not "on its knees"; sky is a clear bright blue, cooler than the golden-afternoon grade of the others; only 5 foot soldiers (6 asked); view is eye level more than "high". |
| 4-fights-on | scene-4-fights-on.png | IIKRVkfbi70tdD28LoMj | IXAgGEQJhgtC7TTw40PX | 27 | good: low angle, Drona looming and drawing, Dhrishtadyumna small at left with charioteer and 2 dark horses, about 12 arrows in flight; nothing cropped but the bow tip at the top edge. Drona's arms are heavily muscled, more than "lean". |
| 5-word | scene-5-word.png | ANHIqxnBCVFlkeugYqec | pDfzWLs6oCBEzKcxFUWG | 27 | good: hand over mouth, wheel sunk in the dust with a ring of dust, Drona's halted car at the right, fallen arrow. Yudhishthira's face is medium, not the "large in the upper third"; Drona's charioteer is bare-chested, not in a white wrap. |
| 6-weapons | scene-6-weapons.png | Z3REccoNacGdMOvJfZFH | FFYy7jVXepWPAuxGzeSq | 50 | good: Drona seated in Yoga, eyes closed, palms up, bow and arrows on the car floor; Dhrishtadyumna in mid-air, sword raised, no blow; Arjuna crying out at the right; 6 blurred spearmen, low sun, fallen shaft. The three are clearly different. |
| 7-garb | scene-7-garb.png | Rln6FmxXFbr0fVJKzoaB | tbaMhQzPdOzrwGxLkfWO | 19 | good: eyes straight to camera, hand on heart, shawl in a heap, one pale sun disc. The crossed legs and dhoti fill the bottom third (the brief wanted only bare earth and the shawl's edge there). |
Likeness flag (from the plan, unchanged): the Drona sheet is the eklavya-thumb one (about 60, black-streaked hair); the
paintings age the same face to 85 as the prompts say. All four Drona paintings (1, 4, 5, 6) read as one man with white
hair and beard. Nothing was repainted or edited.

## Transitions storyboard (2026-12-23, part L, Clips card)
Five quick transitions, all over the words (no pauses), set with `transition_sheet.mjs handover`. Two are new (after
elephant, after fights-on); the plan's three (after plan, word, weapons) stay. Kinds in order: whip-pan, crane,
object-flight, push-through, light-passing (no two alike in a row).
| After -> next | Kind | Why | Panel (default) |
|---|---|---|---|
| plan -> elephant | whip-pan | the plan is set in motion: a swoosh down the Pandava line to Bhima and the elephant (7.191.4) | 1 |
| elephant -> fights-on | crane | the shout crosses the field: lift off the dead elephant and over the plain to Drona's golden car (7.191.4-7.191.5) | 2 |
| fights-on -> word | object-flight | the reversal: Drona's hail of shafts (7.191.5) carries the eye across the field; painting 5 has a fallen arrow | 3 (alternative: 6) |
| word -> weapons | push-through | the lie is spoken; push through the battle smoke to Drona's car as he lays down his weapons (7.193.9-7.193.10) | 4 |
| weapons -> garb | light-passing | a jump in time to Yudhishthira's later words (12.27.4-12.27.5); the light drains to dusk | 5 |
Left continuous: hook -> plan (the hook has only 4.3 s of words, under the 5.5 s rule) and the loop (garb -> hook).
Flag: elephant has 5.8 s of words, so its painting is on screen only about 3.3 s before the crane takes over.
The length was not measured again in this run (Studio's measure, free).

Sheet: `transitions/sheet-v1.png`, GPT Image 2.5 Flare image2image, 4:5, 4k, medium, history 0YYwxYXFjg3jcSqe0W01,
quoted 22, **charged 31** (balance 2,774 -> 2,743). One reference, `scenes-contact.jpg`, not the six paintings
one by one: a sheet with several references was charged above the quote before. The quote was still 9 under the charge.
Panels: 1 blurred white banners and yellow silk; 2 high view of the fallen elephant with a golden car on the rise; 3
arrows from the right past a gilded wheel; 4 smoke, wheel ruts and a fallen arrow, a car in the haze; 5 low sun, dusk
greying the sky, limp banners; 6 arrows flying away toward the Pandava line (spare for fights-on). No faces, hands or
blood in any panel. End frames: the next paintings (free). Nothing approved; the owner may re-pick on the Clips card.
- 2026-12-23 clip clip-scene-1-hook-drona: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6e6519111dbbe7b9f709133d0e8c50a9_1798048461552_d1d3e47a.mp4 — 6.542s, 157 frames, 13.5 MB
- 2026-12-23 clip clip-scene-2-plan: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_53e51eb5c40eda3d1ff5caa36f103e27_1798048413999_81af4315.mp4 — 9.375s, 225 frames, 20.8 MB
- 2026-12-23 clip clip-scene-3-elephant: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_417ca3df0a63bf58eadff9622713cefc_1798048391963_02be8feb.mp4 — 5.042s, 121 frames, 11.1 MB
- 2026-12-23 clip clip-scene-4-fights-on: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_4ad741fafde4583513118c613fc4b926_1798048486417_36423ae6.mp4 — 8.042s, 193 frames, 16.9 MB
- 2026-12-23 clip clip-scene-6-weapons: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_4e7d92f37931fff736a5c134722ef28b_1798048508958_17284bd2.mp4 — 9.375s, 225 frames, 20.5 MB
- 2026-12-23 clip transition-plan: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_d73bde7c74decbd9b5b4cec87e107c54_1798048533443_31b4e06b.mp4 — 5.042s, 121 frames, 11.0 MB
- 2026-12-23 clip transition-elephant: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_9712ccb18db365af6de6b0d1695662e5_1798048363567_0a68c5df.mp4 — 5.042s, 121 frames, 9.8 MB
- 2026-12-23 clip clip-scene-5-word: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_22429573f0758c7ed4122d6668ba827f_1798049285981_5d3e8959.mp4 — 9.375s, 225 frames, 21.0 MB
- 2026-12-23 clip clip-scene-7-garb: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6bfabadbc5670839f65d9b16662e77c4_1798049338168_44cacd21.mp4 — 10.042s, 241 frames, 19.8 MB
- 2026-12-23 clip transition-fights-on: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c5501673547d40b1940e9a2f80d4d64a_1798049822653_f0e5365c.mp4 — 5.042s, 121 frames, 9.8 MB
- 2026-12-23 clip transition-word: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_6b282dc3384760c78e5ca6e20cb2d3b5_1798049850125_47037ff8.mp4 — 5.042s, 121 frames, 10.1 MB
- 2026-12-23 clip transition-weapons: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c7d7b38a691519d95f1a01d25121bf8b_1798049731499_96f9d596.mp4 — 5.042s, 121 frames, 10.6 MB

## Takes and quick transitions made (2026-12-23, Clips step, part L chain), 405 credits (balance 2,743 -> 2,338)
Vivix W1, image2video, 720p, 9:16; startFrame and endFrame per `prompts/takes.json` / `prompts/transitions.json`, every
prompt used exactly as written (no prompt, plan or painting changed). OpenArt: Personal Project / drona-half-truth.
Quotes: 5 s 25, 6 s 30, 8 s 40, 9 s 45, 10 s 50; the charges matched the quotes. Four runs timed out on OpenArt's side
("cancelled by its Inngest timeout", 1005) and were refunded in full; the same prompts were submitted again once each:
take 5 (history husn83KTn0Qh5lqLlMYk, refunded) and transitions fights-on, word, weapons (JIIaJ0KUKvQBZacebPlp,
eyuhwzByhVHbYAb6JYaT, 4ua8Y8t7nsto9iU9nhUW, refunded). Net spend = the 12 clips below. The loop take's landing reference is
take 1's real first frame (`clips/clip-scene-1-hook-drona-first.png`, from `studio-tool first-frame`). The plan allows 8
videos at once, so the transitions went in two rounds. Prompts are in `prompts/takes.json` and `prompts/transitions.json`.
Nothing approved: gate 3 is the owner's.

| Clip | File | History | Credits | Verdict |
|---|---|---|---|---|
| take 1 hook-drona (6 s) | clips/clip-scene-1-hook-drona.mp4 | wuYAxsBoxo6qv5vMy82r | 30 | good: opens on painting 1, Drona's open hand lifts and reaches, hard breath, locks stream; camera pushes in; dust fills the frame and parts onto painting 2 (Yudhishthira and Krishna). Lands on the painting. |
| take 2 plan (9 s) | clips/clip-scene-2-plan.mp4 | Zo3zTkmdW7oDb6yocemI | 45 | good: Krishna thrusts his pointing arm, his cloth swings; arc, then push in to Yudhishthira's face (eyes close, hand on chest), spearmen and banners behind; ends in a yellow-silk whip-pan blur matching panel 1. Chariot stays put. |
| take 3 elephant (5 s) | clips/clip-scene-3-elephant.mp4 | sZSZBRUEFnUiN4qTcwRO | 25 | good: Bhima heaves the mace and shouts, dust bursts, horsemen and spearmen move; the camera cranes in, then lifts off to the high view with the elephant small in dust and the golden car on its rise (matches panel 2). The elephant stays still. Bhima's face is large and sharp at 2.5 s, fine. |
| take 4 fights-on (8 s) | clips/clip-scene-4-fights-on.mp4 | 1f4ZMiLPWA7tCV3Z9RKS | 40 | good: low-angle push up the gilded car, Drona looses, bow stays in hand, Dhrishtadyumna's car gallops at the left; hero move reads. Ends on the arrows and the blurred wheel (panel 3). |
| take 5 word (9 s) | clips/clip-scene-5-word.mp4 | 1ZhVZTjt4tbpJbf7IwhX | 45 | good on the whole: hand over mouth, head bows, ring of dust at the wheel, Drona's car and white horses far right, pull-back, then a low push through smoke to ruts, the fallen arrow and a gilded car in the haze (panel 4). Flag: at ~4.7 s the pull-back shows Yudhishthira's car from a new angle (domed back), a little unlike painting 5. The first attempt timed out (refunded). |
| take 6 weapons (9 s) | clips/clip-scene-6-weapons.mp4 | Vox051L9sfwaU5x1vjbZ | 45 | good: Dhrishtadyumna leaps and lands, sword still raised, Arjuna flings his arm out, Drona sits calm in Yoga with his bow on the car floor; arc, then tilt up past the blade to the low sun and a grey dusk (panel 5). No blow lands. |
| take 7 garb, the loop take (10 s) | clips/clip-scene-7-garb.mp4 | zoBOk3iqqkoRJnS5Jxs5 | 50 | good: hand on chest, head bows, then he looks out with a tear; push into the eye, then it opens onto Drona. The last frame matches take 1's first frame (open hand, cuirass, thread, golden rail). The eye frame at 7.5 s shows the eye and its reflections, no clear face of Drona in it. |
| transition-plan (5 s) | clips/transition-plan.mp4 | 861pYSk2hY5RAMX2zBYF | 25 | opens on panel 1 (whip-pan blur with yellow silk), lands on painting 3 (Bhima, mace raised, elephant). Background movement only until the landing. |
| transition-elephant (5 s) | clips/transition-elephant.mp4 | FfEaYZRmfrtCjUfToyvM | 25 | opens on panel 2 (high view, fallen elephant), sweeps over the dust to the golden car, drops to painting 4 (Drona drawing his bow). Lands on it. |
| transition-fights-on (5 s) | clips/transition-fights-on.mp4 | HXbqwSIuHLUpFe2viJll | 25 | opens on panel 3 (arrows, gilded wheel at the right), races over the grass, lands on painting 5 (Yudhishthira, hand over mouth, wheel in dust, fallen arrow). Check in the grid that the step from blurred ground (2.5 s) to the sharp painting (3.8 s) is a smooth blend, the sheet cannot show it. |
| transition-word (5 s) | clips/transition-word.mp4 | 4xjCniH0ussSQv9lcaar | 25 | opens on panel 4 (smoke, ruts, fallen arrow), pushes through the haze, lands on painting 6 (Drona in Yoga, Dhrishtadyumna in mid-air). Same check for the smooth blend between 2.5 s and 3.8 s. |
| transition-weapons (5 s) | clips/transition-weapons.mp4 | k4edApTkbmf3ShqpAXUk | 25 | opens on panel 5 (low sun, limp banners), lands on painting 7. Flag: at ~1.3 s Yudhishthira's face and shoulders rise into the bottom of the frame from below while the sun is still small, so a person appears before the landing (the brief said only light, dust and banners move). |
