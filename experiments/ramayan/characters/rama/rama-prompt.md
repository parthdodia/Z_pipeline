# Rama: character asset sheet (Ramayan series experiment)

Status: DRAFT prompt, not generated yet. Experiment only. Not part of the pipeline.
Look: forest-exile Rama (Aranya, Kishkindha and Sundar Kand). The Ayodhya/coronation look
(gold crown, jewels, yellow silk) will be a separate variant sheet later.

## Plan and cost (OpenArt Free plan, watermarked, test only)

| # | Sheet | Model / mode | Settings | Credits |
|---|---|---|---|---|
| 1 | Full body: front, back, left, right | GPT Image 2.5 Flare, text2image | 16:9, 2k, medium, png | 10 |
| 2 | Face close-up: front, back, left, right | GPT Image 2.5 Flare, image2image (sheet 1 as reference) | 16:9, 2k, medium, png | 12 |

Total 22 of 30 credits. Prices checked 2026-11-20 with the model-cost tool.
Four views per image, not eight separate images: that fits the free credits and keeps the
views consistent, because the model draws them together. Single views get cropped locally (free).

## What the text says (sources)

Ramcharitmanas references as numbered on ramcharit.in (opened 2026-11-20). That site's English
looks like a modern copyrighted translation, so it was used for research only; the prompt
below is our own wording.

| Detail | Verse | Awadhi / Sanskrit |
|---|---|---|
| Dark complexion, like a blue lotus | Ayodhya Kand, opening shloka 3 | nīlāmbuja-śyāmala komalāṅgam |
| Dark as a rain cloud | Aranya Kand, opening shloka 2; doha 8 | sāndrānanda-payoda; nīla jalada tanu syāma |
| Matted locks worn as a crown | Aranya Kand, Sutikshna's hymn | jaṭā mukuṭa |
| Hermit's bark garment | Aranya Kand, Sutikshna's hymn | municīra |
| Yellow cloth | Aranya Kand, opening shloka 2 | pītāmbara |
| Bow and arrows in hand, quiver **at the waist** | Aranya Kand, opening shloka 2; Sutikshna's hymn | kaṭi tūṇīra |
| Large lotus eyes, reddish | Aranya Kand, opening shloka 2; Sutikshna's hymn v4 | rājīvāyata-locana; aruṇa nayana rājīva |
| Long arms, lion shoulders, broad chest | Sundar Kand, after doha 44 | bhuja pralamba ... kaṃdha āyata ura |
| Delicate limbs, tender feet; Lakshmana fair, Rama dark | Kishkindha Kand, Hanuman meets Rama | syāmala gaura sarīrā |
| Jewels and crown only after the exile | Uttar Kand, return and coronation | puni nija jaṭā rāma bibarāe |

Design choices (not stated in the text, flagged for approval):
- Skin rendered as **deep lotus blue**, following the "blue lotus / dark cloud" similes and
  devotional art. The alternative is a very dark blue-black.
- Garment colour **ochre-yellow bark cloth**: combines municīra (bark garment) with pītāmbara
  (yellow cloth). The alternative is natural tan bark.
- **No tilak, no rudraksha, no sacred thread.** None of them is in the verses found. They can be
  added later and labelled as tradition.
- Bare feet, simple wooden bow. The bow's look is not described in these verses.

## Prompt 1: full-body turnaround (text2image)

A character model sheet from a stylized 2D animated feature film: Lord Rama during his forest
exile, drawn four times side by side on one sheet at exactly the same scale and height, evenly
spaced, each a complete full-length standing figure from the top of the hair to the bare feet:
(1) front view facing the viewer, (2) back view, (3) side profile facing left, (4) side profile
facing right. The same character, costume, proportions and lighting in all four. A calm, neutral
standing pose with arms relaxed and the bow held upright in his left hand. Respectful, divine,
dignified and serene.

CHARACTER: Skin is a smooth, even, deep blue, the colour of a blue lotus or a dark monsoon cloud.
He is youthful, tall and slender but strong, with broad lion-like shoulders, a broad chest, a
narrow waist, very long arms reaching toward his knees, graceful hands and bare feet. His face is
calm, gentle and noble: large elongated lotus-petal eyes with a faint reddish tint at the outer
corners, dark brows, a small nose, and a closed mouth with a faint compassionate smile. No beard,
no moustache. Long black matted locks (jata) are gathered and coiled high on top of his head into
a tall rounded bun worn like a crown, with a few thick matted locks falling behind his shoulders.
No gold crown and no jewellery of any kind. He wears a simple hermit's dress of coarse bark-fibre
cloth in warm ochre-yellow: a knee-length wrap tied at the waist and an upper cloth draped over
the left shoulder and across the chest, with a plain twisted fibre cord as a belt. He holds a tall,
plain, dark-wood bow with a simple string upright in his left hand. A cylindrical quiver of arrows
with simple feather fletching is fastened at his right hip by the belt (at the waist, not on the
back). The back view must clearly show the coiled jata bun, matted locks down the back, the knot
of the cloth and the quiver at the hip.

STYLE: angular, planar-shaded character design. Every form is simplified into a few large, flat,
hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately
designed shadow shapes. Bold geometric shape language: straight lines and angles set against a
few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky
brushstrokes and slightly ragged painted edges, no outlines. Lighting is identical on all four
figures: a warm golden key light from the upper left and soft cool violet-indigo shadow planes.

BACKGROUND: a plain, flat, warm light-grey parchment background, with no scenery and clear gaps
between the figures, so the sheet works as a clean reference.

Horizontal 16:9 sheet. Every figure fully visible and nothing cropped. Not a 3D render, not
photorealistic, not low-poly. No text, no labels, no numbers, no arrows, no border, no watermark.

## Prompt 2: face close-up turnaround (image2image, reference = approved sheet 1)

Use the attached character sheet as the exact reference for this character: the same face, deep
blue skin, matted jata bun, ochre-yellow bark cloth and the same painting style. Draw a head-and-
shoulders close-up turnaround sheet of the same Lord Rama, four views side by side at exactly the
same scale and eye height, evenly spaced: (1) front view of the face looking at the viewer,
(2) back of the head, (3) side profile facing left, (4) side profile facing right.

Keep every detail identical to the reference: large elongated lotus-petal eyes with a faint reddish
tint at the outer corners, dark brows, a small nose, a closed mouth with a faint compassionate
smile, no beard, no moustache. Long black matted locks coiled high on the head into a tall rounded
bun like a crown, with thick matted locks falling behind the shoulders. The back view shows how the
locks are coiled and tied. The edge of the ochre-yellow upper cloth over the left shoulder. No gold
crown, no jewellery, no tilak. Calm, gentle, noble, divine expression.

STYLE: the same angular, planar-shaded look as the reference: large flat hard-edged planes like
carved wood, 2 to 3 tones per surface, crisp designed shadow shapes under the brow, nose and jaw,
dry-brush painterly texture, no outlines. The same warm golden key light from the upper left and
cool violet-indigo shadows on all four heads.

BACKGROUND: plain flat warm light-grey parchment, no scenery.

Horizontal 16:9 sheet. Nothing cropped. Not a 3D render, not photorealistic. No text, no labels,
no numbers, no border, no watermark.

## Results

### Sheet 1 v1: full body (2026-11-20)
- File: `rama-body-sheet-v1.webp` (2304x1296). OpenArt history id `nZaX97YTSWKL7nwYbi2J`, 10 credits.
- Watermarked (Free plan): reference and test only, never published. Do not remove the watermark.
- Hits: four full figures at the same scale; jata bun with matted locks falling behind; ochre bark
  cloth over the left shoulder; twisted fibre belt; quiver at the hip, not the back; plain wooden bow;
  bare feet; no crown or jewellery; calm, gentle face; plain parchment background.
- Misses:
  1. **No left-facing profile.** Figures 3 and 4 both face right.
  2. **Bow in the wrong hand in the back view.** It should be in his left hand; in the back view it's in his right.
  3. **Skin colour drifts.** Front and back views are lotus blue; the profiles shift towards violet.
  4. **Softer than the gilded style.** Smoother planes, a human jaw, light dry-brush texture (the
     same gap noted on the Hanuman master).
- Status: owner approved as the test reference (2026-11-20).

### Free motion tests from sheet 1 (2026-11-21, 0 credits)
- Code: `renderer/experiments/rama/` (own entry `index.tsx`; `src/Root.tsx` untouched).
  Sheet copied to `renderer/public/assets/ramayan/rama/`.
- `RamaLiving` (5 s): front view keyed off the parchment, dusk backdrop, slow push-in with
  parallax, warm light sweep, lamp flicker, dust, breathing, cloth-hem sway.
- `RamaTurnaround` (6.5 s): front → right profile → back → left profile (figure 3 mirrored as a
  stand-in, so its quiver and bow are on the wrong sides) → front, then the title "RAMA".
- Previews: `out/experiments/rama-living-test-preview.mp4` (1.6 MB), `out/experiments/rama-turnaround-test-preview.mp4`
  (2.1 MB), both 540x960. Key-frame stills: `experiments/ramayan/stills/`.
- The watermark is left visible on purpose; the keyer does not remove it.
- Render (from `renderer/`): `npx remotion render experiments/rama/index.tsx RamaLiving ../out/<name>.mp4 --scale=0.5`

### Clean sheet + voice, captions and depth test (2026-11-21, 0 credits)
- Owner upgraded to OpenArt Starter. The same creation re-downloaded without a watermark:
  `rama-body-sheet-v1-clean.png` (2304x1296 PNG), copied to `renderer/public/assets/ramayan/rama/`.
  The watermarked `.webp` is kept for the record. `parts.tsx` SHEET now points at the clean file.
- Voice + captions: sample text (`experiments/ramayan/voice-test/rama-voice-test.storyboard.json`,
  TEST SAMPLE, each line restates a detail from the sources table above) run through the normal
  `scripts/voice/make_voice.py` (Kokoro am_michael, Whisper base.en): 14.8 s, 0 words flagged.
- Depth add-on: Depth Anything V2 Small (Apache-2.0) ONNX in `models/depth-anything-v2-small/`,
  run by `experiments/ramayan/depth/make_depth.py` (Pillow added to `.venv`). Output
  `renderer/public/assets/ramayan/rama/rama-front-depth.png`.
- `RamaVoicedDepth` (`renderer/experiments/rama/RamaVoicedDepth.tsx`, `depth.tsx`): WebGL shader
  shifts pixels by depth while the camera arcs left to right with a slight dolly, plus the
  pipeline's own `Captions` component and the voice track.
- Preview: `out/experiments/rama-voiced-depth-test-preview.mp4` (540x960, 14.8 s, 3.6 MB).
- Render (from `renderer/`): `npx remotion render experiments/rama/index.tsx RamaVoicedDepth ../out/<name>.mp4 --scale=0.5 --gl=angle`

### Face sheet v1 (2026-11-21, OpenArt Starter, 16 credits, no watermark)
- File: `rama-face-sheet-v1.png` (2304x1296), copied to `renderer/public/assets/ramayan/rama/`.
  OpenArt history id `GYlL9zFEag7ugBWaoJNC`. GPT Image 2.5 Flare image2image, reference = clean
  body sheet; 16:9, 2k, medium, png. Prompt 2 above, tightened: each profile's nose direction
  spelled out, and the skin pinned to the front view's blue ("never violet").
- Hits: profiles now face opposite ways (3 left, 4 right); skin is the same blue in all four
  heads; face matches the body sheet (lotus eyes, faint reddish outer corners, faint smile);
  back view shows the coiled bun and the locks; no crown, jewellery or tilak; plain parchment.
- Misses: in the left-facing profile the cloth covers the near (right) shoulder, but it should
  be over the left shoulder only; the bun's shape varies a little between views.
- Status: waiting for owner review.

### Parts sheet v1 + expression sheet v1 (2026-11-21, 22 + 16 credits)
- `rama-parts-sheet-v1.png` (history `i0brFrgd7BdSMk3VRSHO`, refs: clean body sheet + face sheet) and
  `rama-expressions-v1.png` (history `KfQSnTUP2CkylvnhiDGk`, ref: face sheet). Both 2304x1296, no watermark,
  copied to `renderer/public/assets/ramayan/rama/`.
- Cut with `experiments/ramayan/rig/cut_parts.py`: 20 parts in `.../rama/parts/` (names in
  `names.json`, numbered overview `contact.png`); 10 expression cells in `.../rama/expressions/`
  (top row front, bottom row right profile; columns neutral, eyes closed, speaking, resolute, sorrowful).
- Parts hits: profile head facing right; torso with cloth and belt; separate waist cloth; two of
  every limb with rounded joint caps; far-side pieces darker; five hands (relaxed x2, fist, side, open
  palm); bow, arrow, quiver.
- Parts misses: torso is three-quarter front, not a true profile; feet are joined to the shins;
  near forearm and hand cut as one piece; joint caps are painted as flat light discs that may show
  when a joint bends; far leg drifts violet.
- Expressions: all five read clearly and stay subtle; heads line up cell to cell in both rows.
- Status: waiting for owner review before rigging.

### Test rig from the parts sheet (2026-11-21, 0 credits)
- Code: `renderer/experiments/rama/rig.tsx` (forward kinematics on the painted parts, named poses,
  walk cycle, live bowstring) and `RamaRigTest.tsx` (10 s: stand, walk, stop, raise bow, draw).
  Compositions `RamaRigTest` and `RamaRigDebug` (joint markers) in `experiments/rama/index.tsx`.
- Derived pieces (in `renderer/public/assets/ramayan/rama/parts/`): `part-02b.png` torso with its
  painted far arm cut away (far arm is now pieces 07, 08 and 10); `part-05a/b.png` near forearm and
  hand split at the wrist; `part-18b.png` bow with the painted string erased (string drawn live).
  Joint measuring and debug sheet: `experiments/ramayan/rig/rig_points.py`.
- Preview: `out/experiments/rama-rig-test-preview.mp4` (540x960, 10 s). Stills: `experiments/ramayan/stills/rig-*.png`.
- Known gaps: the joint caps show as light bands at the knees; the far leg's lower piece and the
  shins are long; the bow limbs don't bend on the draw; the rig head has no blink or mouth yet
  (the expression sheet heads include shoulders, so they need trimming to a neck before swapping).
- Render (from `renderer/`): `npx remotion render experiments/rama/index.tsx RamaRigTest ../out/<name>.mp4 --scale=0.5`
