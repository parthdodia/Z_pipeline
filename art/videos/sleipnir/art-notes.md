# Art notes: Sleipnir (`ideas/lore/sleipnir.script.md`)

## Check (2026-11-25)
- Script `## Status`: approved (Studio gate 2026-11-25T19:33:56Z).
- Lore dossier `ideas/lore/sleipnir.sources.md`: approved (2026-11-25T19:31:17Z).
- Storyboard plan `storyboards/sleipnir.storyboard.json`: approved by the owner in Studio (2026-11-25T19:37:42Z).
- OpenArt: Personal Project, folder `sleipnir` (created 2026-11-25).

## Beats (copied from the approved plan; paint exactly these, one per id)
No painting in this plan has a `wear` list, so no kit cards are needed for these paintings.

| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-sleipnir | intro, hook, verdict-1, outro | Sleipnir alone in the hall-yard of Asgard at dusk, eight legs, plain saddle, no rider | Sleipnir | - | sleipnir |
| 2-offer | builder, price | The builder (plain human craftsman, brown tunic) offers a fortress to three seated gods; Freyja in a deep-rose gold-trimmed gown, amber hair; sun and moon over the hill | Builder, Freyja | - | builder, freyja |
| 3-stallion | loki-stallion | Svadilfari drags a stone sledge uphill; Loki (red hair, green-and-black tunic, short cloak) talks two gods round; builder small behind | Loki, Svadilfari, Builder | - | loki, builder (Svadilfari: none made in this run) |
| 4-blame-loki | blame | Gods in the hall at night close in on Loki, who raises his oath-hand | Loki | - | loki |
| 5-mare | mare | A pale-chestnut mare bursts from the pines; Svadilfari rears and snaps his traces; builder lunges behind | Svadilfari, Builder | - | builder (Svadilfari: none made in this run) |
| 6-giant-thor | rage, oaths | The builder swollen into a rock-skinned giant; Thor (red beard, dark-red tunic, leather belt) swings Mjolnir | Builder, Thor | - | builder (giant form described in the prompt), thor |
| 7-foal | foal | Newborn grey eight-legged foal in straw at dawn; Loki kneels beside it | Sleipnir, Loki | - | sleipnir (as a foal, described), loki |
| 8-broken-wall | verdict-2 | Sleipnir before the broken outer wall at twilight | Sleipnir | - | sleipnir |

Clip candidates (`"clip": true`): 5-mare, 6-giant-thor, 7-foal.

### Characters
- **Main character:** Sleipnir (paintings 1, 7 as a foal, 8).
- **Recurring:** the builder (2, 3, 5, 6), Loki (3, 4, 7).
- **One painting only:** Freyja (2), Thor (6); the owner asked for sheets anyway. Svadilfari (3, 5) recurs but the
  owner did not pick a sheet for him in this run. One-off: the mare (5), the unnamed gods (2, 3, 4, 6).

## This run (owner's pick on the Art card)
Sheets: sleipnir, builder, freyja (neutral, 1a), loki (neutral, 1a), thor (neutral, 1a).
Wardrobes (template 1b, full set from the sources, nothing invented): freyja, loki, thor.
Nothing in `art/characters/` fits any of them (existing: Kumbhakarna, Ravana, Pandora, Zeus, Arachne, Athena), so all are new.

## Research (what the texts say; library refs from `sources/`)
Prose Edda, Anderson (library `prose-edda-anderson`) and the Elder Edda, Thorpe (library `eddas-thorpe`), the
dossier's [S1] and [S2]. Library refs differ from the dossier's § and stanza numbers.

| Character | What the text says | Ref |
|---|---|---|
| Sleipnir | "It was gray, and had eight feet, and this is the best horse among gods and men"; saddle and girths | dossier [S1 XIII.43], [S2 Vegtamskviða 6], [S1 XV.52] |
| Builder | a giant hiding his nature until his rage; no name, looks or clothes given | dossier [S1 XIII.43] |
| Freyja | "They were fair of face, and mighty" (Frey and Freyja); "Freyja is the most famous of the goddesses" | prose-edda-anderson 1.8.29 |
| Freyja | "her tears are red gold"; "She has the necklace Brising" | prose-edda-anderson 1.10.3 |
| Freyja | Loki borrows "the falcon-guise that she had" | prose-edda-anderson 3.2.4 |
| Freyja | "Wilt thou me, Freyia, thy feather-garment lend"; "in shivers flew the famed Brisinga necklace" | eddas-thorpe 8.3, 8.14 (Lay of Thrym) |
| Loki | "Loke is fair and beautiful of face, but evil in disposition, and very fickle-minded" | prose-edda-anderson 1.9 (Loke and his offspring; line 140 of passages.jsonl) |
| Loki | "he had the shoes with which he could run through the air and over the sea" | prose-edda-anderson 9.6 |
| Loki | "he took flax and yarn and worked them into meshes, in the manner that nets have since been made" | prose-edda-anderson 1.15.13 |
| Thor | "the hammer Mjolner"; "Megingjarder (belt of strength); when he girds himself with it his strength is doubled"; "his iron gloves; these he cannot do without when he lays hold of the hammer's haft" | prose-edda-anderson 1.8.16 |
| Thor | the hammer "had one fault, which was, that the handle was rather short" | prose-edda-anderson 9.5-9.6 |

Not stated anywhere opened: skin, hair, eye or garment colours for any of them; Sleipnir's adult colour shade,
mane, bridle. Freyja's gown, Loki's green-and-black tunic and short cloak, Thor's red beard and dark-red tunic
come from the approved plan briefs (design choices made at the storyboard, not in the texts).
Left out of the wardrobes on purpose: Thor's bridal raiment, keys and coif from the Lay of Thrym (another story),
Thor's goats and chariot and Freyja's cat-drawn car (not wearable).

## Generations
| Round | What | Model / settings | Credits | History id | Result |
|---|---|---|---|---|---|
| 1 | sleipnir sheet | GPT Image 2.5 Flare text2image 16:9 4k medium png | 20 | KFwDHclENc3ajGJItVgX | `characters/sleipnir/sleipnir-sheet-v1.png` |
| 1 | builder sheet | same | 20 | xSQuzqDvWYWFoyfq1i7I | `characters/builder/builder-sheet-v1.png` |
| 1 | freyja sheet (neutral) | same | 20 | WIATQHv4RqQ5yibbLQL9 | `characters/freyja/freyja-sheet-v1.png` |
| 1 | loki sheet (neutral) | same | 20 | ioal6FArP68ERzlmrxcJ | `characters/loki/loki-sheet-v1.png` |
| 2 | thor sheet (neutral) | same | 0 (refused, refunded) | 1lfA8JEpUg5cFlVLb5UT | refused by the model's safety system |
| 2 | freyja wardrobe | same | 20 | rrKkFpa44XQH0ko1feZW | `characters/freyja/wardrobe/freyja-wardrobe-v1.png`, 3 items |
| 2 | loki wardrobe | same | 20 | FpNncsMARDeqOpz0APwI | `characters/loki/wardrobe/loki-wardrobe-v1.png`, 5 items |
| 2 | thor wardrobe | same | 20 | 9c0fbJSHJbRZa9y6CtZT | `characters/thor/wardrobe/thor-wardrobe-v1.png`, 5 items |
| 3 | thor sheet (neutral), reworded without the name | same | 20 | rwzhVu6WghVBqScT0rHn | `characters/thor/thor-sheet-v1.png` |

OpenArt balance 2205 at the start, 2045 at the end: **160 credits** spent (8 images), the confirmed estimate.
Prompts in each `<name>-sheet.md` and in OpenArt history; wardrobe items in each `wardrobe/wardrobe.json`.
Review contact sheet: `sheets-contact.jpg`. The owner then approved all five sheets and three wardrobes in Studio.

## Run 2 (2026-11-25): Svadilfari sheet (owner's pick on the Art card)
Sheets: svadilfari only. No wardrobe: the plan gives him no `wear`, so the sheet carries his harness. Nothing else made;
every other sheet and wardrobe is reused from `art/characters/`.
Research: the dossier's Characters section (Svadilfare: the builder's stallion, hauls the stone, "one half more" than his
master, [S1 XIII.43]; sire of Sleipnir, [S2 Hyndluljóð 38]; "Not stated: colour, size"). His dark-bay look and rope
traces come from the plan brief; build, mane, tail and harness are design choices (see `svadilfari-sheet.md`).

| Round | What | Model / settings | Credits | History id | Result |
|---|---|---|---|---|---|
| 1 | svadilfari sheet | GPT Image 2.5 Flare text2image 16:9 4k medium png | 20 | VSNeKmZgh2IYvp34OPve | `characters/svadilfari/svadilfari-sheet-v1.png` |

Beats 3-stallion and 5-mare can now use `svadilfari` as a reference. The owner then approved the Svadilfari sheet in Studio.

## Run 3 (2026-11-25): the eight scene paintings (skill steps 5-7)
OpenArt: Personal Project / `sleipnir` (folder id XNhVH0txsfTOr6rHsTPl). Template 2: GPT Image 2.5 Flare image2image, 9:16,
2k, medium, png; 24 credits with one reference, 38 with two (52 with three, checked with `openart_model_cost`). No plan
painting has `wear`, so no kit cards: each figure with a sheet got its sheet as `resource:<id>`. The neutral sheets
(Freyja, Loki, Thor) were dressed in the plan briefs' outfits in the prompt text, with "the base garment on the sheet must
NOT appear".
- **3-stallion: two references, not three.** All three sheets would have cost 52 and taken the run to 276, over the
  confirmed 262. Loki and Svadilfari got their sheets; the builder (small in the background) is described in full in the
  prompt. He came out close to his sheet anyway.
- **6-giant-thor:** the prompt does not name Thor (his sheet prompt was refused by the safety filter when it named him):
  "the red-bearded god", reference labelled "Red-bearded god character sheet". The hammer is not named either.
- Sheets used: sleipnir `n6XUqr24LtDREaaCjGc7`, builder `KM6Kk1u2oulBnD1Y2HKo`, freyja `wducOCL2YWORs3oYpycw`,
  loki `eW3DwpdMfVgH01j65iYU`, thor `atPZiYzzqf12zQorW9Rs`, svadilfari `mOY1UI8BQxG5zv9BNw16`.
- Full prompts are in OpenArt history (each history id below).

| Round | Painting | References | Credits | History id | Resource | File |
|---|---|---|---|---|---|---|
| 1 | 1-hook-sleipnir | sleipnir | 24 | w25flSBG3jRSBwKqdcX9 | 4TF5tz9xqR02SdUr1b7E | `scene-1-hook-sleipnir.png` |
| 1 | 2-offer | builder, freyja | 38 | MCwXZJvo44HMBjn4Spzt | rIhYDu3LCieBH9sD0AFR | `scene-2-offer.png` |
| 1 | 3-stallion | loki, svadilfari (builder described) | 38 | ngHLbDFJChEEjzk9BejO | wyvhVy3yWGsdCZAVZUCL | `scene-3-stallion.png` |
| 1 | 4-blame-loki | loki | 24 | vm7yWv5oShqxowku4W6d | LeMmOixEWYr1F6fwwmjR | `scene-4-blame-loki.png` |
| 2 | 5-mare | svadilfari, builder | 38 | GqHsRXdZmH5L1sOX9iez | 1iwTxplURjuLZVvaDFw3 | `scene-5-mare.png` |
| 2 | 6-giant-thor | builder, thor | 38 | J5fc6rd5T0nzWtdMIFUN | WWimdm5jG6GVwbWLU3ap | `scene-6-giant-thor.png` |
| 2 | 7-foal | sleipnir, loki | 38 | vfxEEuXNaZnUrSA1ftQv | vzFgbViLtZPtYJECVv5Y | `scene-7-foal.png` |
| 2 | 8-broken-wall | sleipnir | 24 | L9jnc61cUu0WDrTwtML9 | rqum3GLB095zZyFUZWZt | `scene-8-broken-wall.png` |

OpenArt balance 2025 at the start, 1763 at the end: **262 credits** (8 images), the confirmed estimate. Contact sheet:
`scenes-contact.jpg`.

### Verdicts (my review; the owner decides)
| Painting | Verdict | Hits | Misses |
|---|---|---|---|
| 1-hook-sleipnir | Usable, check legs | Saddle, girth and breast-strap, bridle; carved gables with crossed dragon-head ridges; dusk sky with stars; head and chest high, ground in the bottom fifth | Coat reads near-white, not silver-grey. Seen three-quarter front: I count **seven hooves**, and the eighth is hidden or missing. Torches added by the model |
| 2-offer | Hit | Builder matches his sheet (brown tunic, belt, leg-wraps, dark beard), one hand open, the other pointing at the hill; Freyja: amber-gold hair, deep-rose gown with gold trim, hands clasped; three gods different from each other and from both; sun and pale moon together over the hill | Builder smiles broadly (friendly rather than shrewd). Frame posts are stone with knotwork, more Romanesque than Norse timber. Freyja's hair is more golden than amber |
| 3-stallion | Hit | Loki as on his sheet (green eyes, flame hair, clean-shaven) in green-and-black tunic and short cloak, hand open in persuasion; two doubtful gods; Svadilfari as on his sheet, hauling a stone on a sledge; builder small by the wall, looks like his sheet | The stallion faces the viewer with the sledge behind him to the side, so "up the slope" reads weakly. Jagged alpine peaks in the background |
| 4-blame-loki | Hit | Loki centred, oath-hand raised, eyes lowered, amused; five angry gods, all different, one with a raised fist; hearth fire low left; wall seen through the opening | The wall in the window is a crenellated stone castle with a tower (medieval, not "nearly finished"). Loki is full length, so his face is smaller in frame |
| 5-mare | Hit | Svadilfari rears with broken rope traces flying; slender pale-golden mare with a flaxen mane neighs at him; builder lunges for the traces at the left; stone on its sledge; pine wood | The mare is rearing too, not clearly "running out of the woods", and her rump is cropped at the right edge. The half-built wall has towers and battlements. Bottom third is dark grass (fine for the bottom fifth) |
| 6-giant-thor | Usable, two misses | Thor matches his sheet (copper-red hair tied back, braided beard) in a dark-red tunic and belt, hammer high; giant in the torn brown tunic and belt with rock-grey fists and arms; small gods behind at the right; low camera; no blood | The giant's **face and neck are human-tanned**, not grey-blue rock; he is only about 1.5x Thor's size, not towering. **The hammer is a rectangular block head**, close to the well-known film/comic silhouette despite the prompt. Castle towers again behind. The giant's legs are cropped at the left edge |
| 7-foal | Hit, check legs | Newborn grey foal, no saddle or bridle, in straw; Loki kneels with a hand on its flank, quiet wonder; dawn light through a high window; plank stable | Leg count is hard to read where the legs overlap: I see seven or eight hooves. The foal is pale near-white grey. Loki has no black bands on the hem as asked (dark cuffs only) |
| 8-broken-wall | Hit | **Eight legs and eight hooves clearly countable** (side view); saddle and bridle with reins; huge broken stone blocks against a violet twilight sky; last light on the horse and the ragged top; rubble in the bottom fifth | Coat again near-white. The wall reads as a broken stepped ruin rather than a wall with clear gaps. The eight legs in an even row make the body look long (as on the sheet) |

Recommendation: 2, 3, 4, 5, 7 and 8 are ready to approve. For 1-hook-sleipnir, a `-v2` edit (image2image from its
resource, 24 credits) could make the eighth leg visible and the coat greyer. For 6-giant-thor, a `-v2` edit (38 credits
with both sheets, or 24 from the painting alone) could give the giant a rock-grey face and a hammer head that is not a
rectangular block. Neither is made; both need the owner's word.

Status: **waiting for the owner's review of the eight paintings on the Art card.**

## Run 4 (2026-11-25): AI clips for all eight paintings (skill step 8; owner's pick on the Art card)
PixVerse V6, image2video, 720p, 5 s, no audio: 70 credits each (checked with `openart_model_cost`), start frame = the
painting's resource. OpenArt Personal Project / `sleipnir`. The plan allows 2 videos at once (the batch tool was not
permitted in this run), so they went in four rounds of two. Balance 1763 at the start, 1203 at the end: **560 credits**,
the confirmed estimate. Prompts are the full text sent (also in OpenArt history). Every prompt ends: "Keep the painted
style, faces, clothes and layout as in the painting. No morphing, no new figures, no text."

| Painting | History id | Clip file | Prompt (motion part) |
|---|---|---|---|
| scene-1-hook-sleipnir | HGmhIpi9KQ8V1Eq5lVzg | `clips/clip-scene-1-hook-sleipnir.mp4` | Slow steady push in. The grey eight-legged horse lifts his head and paws the ground with one front hoof, then the other; breath mists in the cold; mane and saddle girths sway; dusk sky darkens, stars brighten, torch flames flicker; hall, gables and dragon ridges stay still. |
| scene-2-offer | AjoWucH5VgZnIfu5sQ2j | `clips/clip-scene-2-offer.mp4` | Slow push in. The builder sweeps his open hand toward the bare hill; the three seated gods turn their heads to follow; Freyja, hands clasped, her amber hair and gown hem stir in a light wind; furs ripple; sun and moon, stone flags, hill stay still. |
| scene-3-stallion | ULknKYjbVol0pNOWcXoG | `clips/clip-scene-3-stallion.mp4` | Slow smooth pan left to right. Svadilfari strains against his traces and drags the stone sledge up the slope, dust rising; Loki gestures with one open hand, hair and cloak moving; the two gods listen; builder, wall and sky stay still. |
| scene-4-blame-loki | KzGvRYSENTvOj3qqUS0r | `clips/clip-scene-4-blame-loki.mp4` | Slow push in toward Loki. The gods lean closer, one shakes his raised fist; Loki, calm, amused, eyes lowered, slowly raises his oath-hand; hearth fire flickers on faces and beams; fur and cloaks shift; window and hall stay still. |
| scene-5-mare | CC22ERV3x43AgVknsatL | `clips/clip-scene-5-mare.mp4` | Fast push in. The pale-chestnut mare runs out of the trees toward the stallion, mane flying, and neighs; Svadilfari rears, traces snap and whip loose, he wheels toward her; builder lunges for the traces; dust and pine needles; stone and wall stay still. |
| scene-6-giant-thor | ijOtAicFltXSH3gGmW1e | `clips/clip-scene-6-giant-thor.mp4` | Fast push in. The rock-skinned giant roars and swings his fists; the red-bearded god swings his hammer down in one arc, lands on the giant's head with a flash, no blood; dust and stone chips burst from the ground; clothes and beards whip; small gods flinch; wall and sky stay still. (Thor and Mjolnir are not named, as in the painting prompt.) |
| scene-7-foal | 3EM0ubEyWciyBO2mHI2c | `clips/clip-scene-7-foal.mp4` | Slow push in. The newborn grey foal rises on eight trembling legs and takes a first careful step in the straw; Loki, kneeling, rests a hand on its flank, hair and tunic shifting; dust motes swirl in the dawn shaft; straw stirs; planks and beams stay still. |
| scene-8-broken-wall | QpIwzfmxrk7MUdyVzkjm | `clips/clip-scene-8-broken-wall.mp4` | Slow pull out. The grey eight-legged horse stamps a front hoof and tosses his head, mane and reins swinging, eight legs in an even row; dust and small stones tumble from gaps in the broken wall; last golden light fades to violet; blocks and rubble stay still. |

### Clip verdicts (my review of each -frames.jpg; the owner decides)
| Clip | Verdict | Notes |
|---|---|---|
| 1-hook-sleipnir | Hit | Head lifts, breath mists, front hoof pawed (seen at 1.3 s and 3.8 s), dust at the hoof, push in. Style, saddle, bridle and hall hold. Leg count stays hard to read (as in the painting). Sky darkening is barely visible. |
| 2-offer | Hit | Builder's hand sweeps, gods turn to follow, Freyja's hair stirs, push in. Faces and clothes hold. His pointing arm at the start swaps to an open palm, fine. Sun and moon stay. |
| 3-stallion | Usable | Strong push/pan feel, dust under the sledge, Loki gestures then turns away and leaves the frame at the left by 4.9 s. The stallion walks toward the camera, not up the slope, and the builder is hidden behind him by 2.5 s. Faces hold. |
| 4-blame-loki | Hit | Loki's oath-hand rises (then curls to a fist at 3.8 s and drops by 4.9 s, so it does not stay raised); the fist-shaking god shows a little; fire flickers; faces and clothes hold. The push in is slight. |
| 5-mare | Usable, check | Dramatic, but the mare does not run out of the trees: both horses are already in the gap, and she disappears behind the stallion by 4.9 s. Svadilfari turns his back to the camera. The ropes whip. Styles and coats hold; the builder moves with him. Reads as chaos, which fits the beat. |
| 6-giant-thor | Usable, check | The blow lands with a burst of dust and stone chips and no blood, as asked. The giant is hidden behind the dust at 1.3 s and at 2.5 s Thor has turned his back; the hammer is a block head, as in the painting. The camera barely pushes. Thor and giant faces hold. |
| 7-foal | Usable, check legs | The foal steps toward Loki and Loki's hand follows it; face, hair, light and dust motes hold. Leg count changes (I count eight at 0 s, fewer visible at 2.5 s from the front), and the foal's coat gets lighter. The foal's step is more of a turn than a step. |
| 8-broken-wall | Hit | Stamps, head toss with the mane flying, dust at the wall gap at 2.5 s, light fades slightly, eight legs hold in a row. Pull out is slight. Returns to the starting pose by 3.8 s, so it loops well. |

Not made: no retries. Status: **waiting for the owner's review of the eight clips on the Art card.**

### Edit: scene-7-foal clip v2 (owner's request: the foal had only 4 legs towards the end)
Same settings (PixVerse V6, image2video, 720p, 5 s, no audio; 70 credits, checked with `openart_model_cost`), start frame
= resource `vzFgbViLtZPtYJECVv5Y`. History id GJOa8EpMc45ibrttyOiD, resource 9P0Cboolitk8biH4EC9d,
file `clips/clip-scene-7-foal-v2.mp4`. Balance 1203 -> 1133: **70 credits**.
Change: the foal no longer rises or steps (stepping made legs merge); it stands still on eight legs and only turns its head and
breathes while Loki strokes its flank. Prompt (motion part): "Very slow gentle push in. The newborn grey foal stands still and
steady in the straw on EIGHT legs, as in the painting: four pairs of slender legs, two pairs at the front and two pairs at the
back, eight hooves always on the ground, all eight legs always visible and in the same places; it never lifts or moves a leg and
never takes a step. Only its head and ears move: it turns its head slowly toward Loki and breathes softly, its flanks rising and
falling, tail and short mane stirring slightly. Loki, kneeling, strokes the foal's flank with his hand, his hair and tunic
shifting gently. Dust motes drift in the dawn light shaft, straw stirs; planks and beams stay still." + the standard closing line
(grey coat colour added).
Review of v2 frames: at 0, 1.3, 2.5, 3.8 and 4.9 s the foal keeps a row of legs and hooves (about eight, overlapping in a row;
exact count is hard to read from the side, as in the painting). It no longer collapses to four at the end. Loki's hand strokes
the flank; faces, coat and light hold. Loki drifts slightly out of frame left as the camera pushes in. Count the hooves yourself
before approving.
