# Art notes: vishnu-born-human

## Camera plan (owner, 2026-11-29). Keep this section when writing the rest of this file.
Eight paintings, three AI clips (2-boon, 6-vishnu, 8-remember; the clip moved from 4-torment, on screen only
3.1 s, to 8-remember, 9 s). Paintings that come back are re-framed with a different camera move so each
return reads as a new shot (free). For `/storyboard fill`:

| Scenes | Painting | Camera (motion, focus) | Why |
|---|---|---|---|
| hook, lord | 1-hook-lord | `rise`, from the small gods at the foot of the dais up to Ravana's ten heads (focus on his central face, upper third) | his power, seen from below |
| scorn | 3-scorn | `push-in` on Ravana's scornful faces (focus upper half) | the scorn |
| torment | 4-torment | `push-in`, quicker, with `flicker` (the fires) | now a painting, 3.1 s |
| begged, oneway | 5-plea | `push-in` toward the kneeling gods (focus centre, lower half) | the plea |
| loophole | 5-plea | `push-in` on Brahma's raised hand (focus upper centre) | "They will say the gods found a loophole" |
| truth, unsaid | 3-scorn | `fall`, slowly from Ravana down to the lone man he ignored (focus on the man, lower third) | the verdict: the camera finds the man he never named |

The 3-scorn and 5-plea briefs say how to compose the paintings for these moves.

## Check (2026-11-29)
- Script `ideas/ramayan/vishnu-born-human.script.md`: `## Status` approved. Storyboard plan approved by the owner in
  Studio 2026-11-29 19:43 (status file `gates.storyboard`).
- OpenArt: Personal Project / folder `vishnu-born-human` (created this run).

## Beats (from the approved storyboard plan; 8 paintings)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-lord | hook, lord | Ravana enthroned on a golden throne, ten heads, small gods and saints shrinking back at the dais foot | Ravana | none | ravana-sheet-v1 (approved) |
| 2-boon | boon, asked | dusk plateau: Ravana kneels at a sacrificial fire, Brahma above the flames blessing (clip candidate) | Brahma, Ravana | none | brahma-sheet-v1 (waiting), ravana-sheet-v1 |
| 3-scorn | scorn, truth, unsaid | Ravana's ten scornful heads on a dusk terrace; one lone ordinary man far below | Ravana (+ unnamed man, described in prompt) | none | ravana-sheet-v1 |
| 4-torment | torment | Ravana and giants overturn a hermitage fire; saints flee, small gods in the sky | Ravana (+ giants, saints, described) | none | ravana-sheet-v1 |
| 5-plea | begged, oneway, loophole | cloud hall: Brahma (divine dress) considers; gods kneel led by Indra | Brahma, Indra | Brahma: dhoti-white-silk, sash-pale-gold, crown-gold-tiered | Brahma kit card (sheet + wardrobe, waiting); indra-sheet-v1 (this run) |
| 6-vishnu | vishnu-asked, agreed | Vishnu on his eagle with shell, mace, discus, saffron robes; Indra and gods kneel (clip candidate) | Vishnu, Indra | Vishnu: robe-saffron, crown-gold-flame, bracelets-gold, shell, mace, discus | Vishnu: no sheet or wardrobe yet (not in this run); indra-sheet-v1 |
| 7-rama-born | born | Kausalya holds the newborn Rama at dawn | Rama, Kausalya | none | rama-sheet-v1 is an adult sheet (see below); Kausalya: none |
| 8-remember | years, safe | Ravana alone on his throne in a war-scarred hall, remembering (clip candidate) | Ravana | none | ravana-sheet-v1 |

Characters: main and recurring: Ravana (1, 2, 3, 4, 8), Brahma (2, 5), Indra (5, 6). One-off: Vishnu (6), Rama
(7, as a newborn), Kausalya (7), the lone man (3), the giants and saints (4), the other gods (1, 5, 6).

Still missing for the paintings (not made in this run, by the owner's choice on the Art card): Vishnu's sheet and
wardrobe (6-vishnu needs robe-saffron, crown-gold-flame, bracelets-gold, shell, mace, discus); Kausalya has no sheet
(described in full in the prompt, one-off).

## This run (2026-11-29): sheets and wardrobes the owner picked
Indra sheet (new), Rama neutral sheet (new, template 1a), Ravana wardrobe (new), Rama wardrobe (new). One round
of 4 x GPT Image 2.5 Flare text2image 16:9 4k medium png, 20 credits each = 80 credits.

| Image | History id | Cost |
|---|---|---|
| indra-sheet-v1 | Ls8jsabTAcvMNVtKWeTN | 20 |
| rama-sheet-v1 | gvwILxlIUCi8F0ZzoxLE | 20 |
| ravana-wardrobe-v1 (first try) | zBvx0F6nvjHloFAOiPxx | 0 (FAILED on OpenArt: "upstream max stream duration reached"; refunded) |
| ravana-wardrobe-v1 (retry, same prompt) | Y351HvQTxaCQv4oTjoh3 | 20 |
| rama-wardrobe-v1 | fmAD3Tso5zeSLZirONkD | 20 |

Balance 22,990 before, 22,910 after: 80 credits spent.

### Verdicts (owner to approve on the Art card)
- **indra-sheet-v1**: hit. Olive-brown skin, silver cloud-pointed crown with sapphires, trimmed beard, sky-blue silk,
  silver jewellery, empty hands; profiles face opposite ways. Clearly apart from Brahma, Ravana and Rama.
- **rama-sheet-v1** (neutral, 1a): hit. Even deep-blue skin, lotus eyes, red lips, high bun, empty hands, no
  jewellery. Base wrap reads off-white rather than grey. Adult sheet: 7-rama-born paints a newborn, described in
  full in the prompt.
- **rama-wardrobe-v1**: 11 pieces, court (4) + exile (3) + shared (4). Small stray slivers in four cuts.
- **ravana-wardrobe-v1**: 11 pieces, court (3) + battle (3) + shared (5). Ivory dhoti calf-length; bow and spear thin.
- **Ravana's sheet is not neutral** (court look: ivory silk, sash, ten ruby crowns, pearls). Not remade. No painting in
  this plan dresses him (`wear`), so the paintings use the sheet as it is.

Prompts, sources and design choices: each character's `<name>-sheet.md` and `wardrobe/wardrobe.json`.

## Scene paintings (2026-11-29, second art run)
The owner approved the sheets and wardrobes and asked for the 8 planned paintings. Vishnu and Kausalya have no sheet
(owner's choice): both are described in full in their prompts. Vishnu has no wardrobe items, so 6-vishnu has no kit
card; his saffron robe, flame crown, gold bracelets, shell, mace and discus are described in the prompt.

GPT Image 2.5 Flare, 9:16, 2k, medium, png. OpenArt: Personal Project / `vishnu-born-human`. Two rounds of 4.
Kit card: `kits/scene-5-plea-brahma.png` (brahma-sheet-v1 + dhoti-white-silk, sash-pale-gold, crown-gold-tiered),
uploaded as upload `1r6qpENSJEivTmQIColp` (3,568,103 bytes, accepted).

| Painting | References | History id | Resource | Cost |
|---|---|---|---|---|
| scene-1-hook-lord | Ravana sheet (`glSU0zJ8Xlretwa4OhJu`) | jmdKExUbsBzA7UYOuY7m | nIHChegktJjf6t5YRvAB | 24 |
| scene-2-boon | Ravana sheet + Brahma sheet (`AVuRBNbqNpKDXQeFmSro`) | kcYR9JciNfIJzQuHMsJN | WGpkO1WLTMR175RS491J | 38 |
| scene-3-scorn | Ravana sheet | acgtH0i7kFqzEX7xuYp1 | BN317Qhj5NUDjG3eJgRV | 24 |
| scene-4-torment | Ravana sheet | 4V91mMsVV2c3Rnxf6O1i | Pl29FeK7VWvzHKMe7nTU | 24 |
| scene-5-plea | Brahma kit card + Indra sheet (`iYtxLF6bShTY3Wf6kKfk`) | qvzjGTOsc0rg3iRYgMXR | QOqWvdKJ0FslI3S9vilx | 33 |
| scene-6-vishnu | Indra sheet (Vishnu and the eagle described) | 7efHDvAGTTsDS9SoSmcW | AUioAHRDNmMb9eXdryBL | 24 |
| scene-7-rama-born | none: text2image (see below) | ArqjrOiQbiyZWlEJbZ5Z | mJDtkKHO2UIsWpDQVYXX | 10 |
| scene-8-remember | Ravana sheet | baMyu7xIOyXVbVIhCIz2 | jjGiJbORVhOrselYRPDc | 24 |

Balance 22,910 before, 22,709 after: **201 credits** spent. Full prompts are stored with each history id on OpenArt.
They follow template 2: each figure named for their own reference, Ravana as on his (court-look) sheet, every other
figure described in full, "ancient South Indian temple architecture", and the STYLE and FORMAT blocks word for word.

Design choices in the prompts (owner to judge):
- **Vishnu** (6-vishnu): deep cool slate-blue skin (plan), **four arms** (mine, from iconography: upper hands discus and
  conch, lower left on the mace, lower right open toward the gods), youthful, clean-shaven, long black hair, tall gold
  flame-shaped crown, saffron-orange silk robes with gold borders, gold bracelets and necklace. The eagle: golden-brown,
  cream-gold breast, amber eyes. If he appears again, reuse this description word for word.
- **Kausalya** (7-rama-born): warm medium-brown skin, dark hair coiled with a gold pin, rose-pink and ivory sari with
  a gold border over her head, gold bangles and earrings (plan), young and gentle (mine).
- **7-rama-born is text2image, with no Rama sheet.** The plan's brief gives the newborn "a soft warm tone"; the
  approved Rama sheet is an adult with deep-blue skin. Passing that sheet would have pulled in an adult or a blue baby
  against the brief, so I followed the brief. This means the newborn is not blue while the adult Rama of the series is:
  the owner may want the brief changed (a plan change) or keep it.
- 2-boon: Brahma wears his sheet's neutral slate-grey wrap (the plan gives him no `wear` there).
- The small gods in 1-hook-lord and 4-torment: pale ivory, pale rose and pale grey-blue skin, silver diadems (mine).

### Verdicts (owner to approve on the Art card)
- **scene-1-hook-lord**: strong. Golden throne on a stepped dais, low camera, dimmed sun in a high window, hanging
  lamps, ancient South Indian pillars, warm light on him and violet hall. Misses: **I count 11 heads** (5 + centre + 5),
  not ten; the small gods and saints are crowded into the bottom-left corner, partly cut by the left edge and partly in
  the bottom fifth (the `rise` camera starts there, so it still works). One small god has pale blue-grey skin and a
  tall silver crown, which could read as Vishnu-like at a glance.
- **scene-2-boon**: hit. Ten heads (5 + centre + 4), kneeling with palms joined beside a stone fire altar; Brahma with
  four arms, three faces showing, white hair and beard, slate-grey wrap, right hand raised in blessing, glowing above
  the smoke column; two clearly different characters. Notes: Ravana's heads are lowered in look, not bowed; Brahma is
  semi-transparent at the hem where he rises out of the smoke. Good for the clip.
- **scene-3-scorn**: composition hit, likeness miss. Ravana fills the upper half with a scornful upward look, arms
  folded; the lone man in undyed cloth stands small and lit on the steps below, with open steps between: right for the
  `fall` camera. Misses: **I count 12 heads**; Ravana is drawn colossal, like a giant statue behind the balustrade
  rather than a man on the terrace; the man's body is in the bottom fifth (his head is just above it).
- **scene-4-torment**: action hit, likeness miss. Ravana strides with his arm sweeping out, giants overturn the fire
  altar and scatter pots, ochre saints with white beards flee, small gods in the smoky sky by a dimmed sun, hermitage
  huts and a South Indian shrine, no blood. Misses: **too many heads (about 13 by my count)**; the giants read
  grey-brown and bearded more than grey-violet; the two sky gods have blue-grey skin and tall crowns, so they could be
  taken for Vishnu.
- **scene-5-plea**: hit. The kit card worked: Brahma wears only the white dhoti, pale-gold fringed sash and tiered gold
  crown with blue gems, no slate-grey wrap, no other wardrobe items; three faces show, a raised hand reads clearly in the
  upper left. Indra kneels in front exactly as on his sheet (olive-brown, silver cloud crown, sky-blue silk); the other
  gods wear coral, ivory and jade. Notes: Brahma floats rather than stands; his fourth arm is mostly hidden behind the
  raised one; the other gods have gold diadems (not tall crowns, but gold, near Brahma's colour); the kneeling gods'
  backs fill the bottom corners.
- **scene-6-vishnu**: hit. Vishnu on a huge golden-brown eagle, four arms with discus (flaming), conch, gold mace, one
  hand open; flame-shaped gold crown, saffron robes, gold bracelets; serene face. Indra as on his sheet, kneeling and
  looking up, with gods in orange, ivory and green. Notes: Vishnu's skin reads more cool grey than blue; his open hand
  rests on the eagle rather than reaching to the gods. Good for the clip.
- **scene-7-rama-born**: hit with notes. Kausalya in a rose-and-ivory sari over her head, gold bangles, tearful smile,
  holding the swaddled baby with a soft golden halo; two maids with joined hands; lamps, lattice window, sunrise.
  Notes: the baby looks a few months old rather than newborn; Kausalya's face is a softer, rounder cartoon style than the
  other paintings; the temple tower outside the window is a North Indian shikhara (fits Ayodhya, though the prompt asked
  for South Indian); her lap fills the lower third (calm enough for captions).
- **scene-8-remember**: partial. Front-on on a golden lion throne, one hand gripping the armrest, broken pennants, lamps
  with thin smoke, an arch onto red smoke and fires, warm light on the centre face. Misses: **I count 11 heads**; the
  faces read stern and steady rather than brooding or dawning dread; the city beyond the arch has European crenellated
  castle towers; the crowns are not dulled; the arrows are only faint streaks. It is a clip candidate, so the faces
  matter.

Recommendation: keep 2-boon, 5-plea, 6-vishnu and 7-rama-born. Repaint 8-remember (head count, expression, castle),
and consider repainting 3-scorn and 4-torment for the head count (1-hook-lord too if eleven heads shows on screen).
A repaint is 24 credits each with the Ravana sheet; telling the model "exactly ten heads: four to his right, the main
head, five to his left" may help. Only on the owner's word.

### Research notes
- Indra: the dossier says only that the gods come to Brahma "with Indra leading" [S1 1.14.3, 1.16.1]; his looks are
  not stated. The plan's briefs (5-plea, 6-vishnu) fix him as deep olive-brown skin, silver-blue crown, sky-blue
  robe, bare hands; the sheet follows them. Everything else is a design choice.
- Rama: the dossier describes only the newborn ("lotus-eyed", "heavenly marks of grace" [S1 1.19.1]; long-armed,
  red-lipped in the Sanskrit, my reading [S2 1.18.11]) and says his skin colour is not stated in the passages read.
  The sheet is the **adult** Rama for the series (style sheet: recurring cast keep one sheet), reusing the design the
  owner approved as the test reference in `experiments/ramayan/characters/rama/rama-prompt.md` (deep lotus-blue
  skin, lotus eyes, long arms). For 7-rama-born the infant will still be described in the painting prompt.
- Ravana: the dossier gives the golden throne [S1 6.60.2] and ten heads [S2 7.10]; his court dress, crown, pearls
  and the bow and spear come from the Shastri readings recorded in `art/characters/ravana/ravana-sheet.md`
  (Sundara 10, Yuddha 59). The battle dress and the sword are design choices.

## Repaint requests (from LoreScroll Studios)
- 2026-11-29 scene-2-boon.png: remove the other heads of ravana, just keep the original 1 head, give brahma proper royal attire when comes to grant ravanas wish

### scene-2-boon-v2 (edit, 2026-11-29)
image2image, GPT Image 2.5 Flare, 9:16, 2k, medium, png. Reference: the current painting only
(`resource:WGpkO1WLTMR175RS491J`); no sheets, to stay inside the 30-credit allowance. Brahma's attire is described to
match 5-plea (white dhoti, pale-gold sash, tiered gold crown with blue gems).
History id `aJEJERPIH8vD765egTts`, resource `OdHaKqYxFYDm7XwcpiPO`. Cost 16 credits (balance 22,709 to 22,693).
Prompt: "Edit the attached painting (the only reference). Keep everything else exactly as it is: the composition, camera,
dusk rocky plateau, trees, stone fire altar, flames, smoke and sparks, the light, Ravana's kneeling pose, position, skin,
moustache, clothes and joined palms, Brahma's position, size, glowing aura, golden skin, four faces, white beard and hair,
four arms and raised blessing hand, and the painting style. Make exactly two changes only. (1) RAVANA: remove all the
extra heads. He has exactly ONE head, one crowned head only, with the same face, the tall gold crown with red rubies and
crescent crest, ruby earrings and black hair, on his shoulders, bowed in prayer. No other heads at all beside, behind or
above it. (2) BRAHMA: give him proper royal divine attire for granting a boon, replacing the plain slate-grey wrap: a
white silk dhoti with gold border, a pale-gold fringed sash across the chest and waist, a tall tiered gold crown with
blue gems on his central head, gold armlets and a gold necklace, a sacred thread; make his lower body fully solid and
opaque. He keeps his four faces, four arms, white beard and golden skin." + STYLE block + "FORMAT: vertical 9:16 frame.
Not a 3D render, not photorealistic, not low-poly. No text, no letters, no labels, no border, no watermark."
Verdict: Ravana now has one head (crown, ruby earrings, moustache kept), kneeling with joined palms. Brahma wears the
white dhoti with gold border, pale-gold fringed sash, tiered gold crown with blue gems, gold armlets, jewelled necklace
and a pearl sacred thread; the hem is solid. Layout, fire, trees and light unchanged. Notes: Brahma's three faces show
(central plus two profiles) and his four arms are kept; the lower hem still glows into the aura.

### scene-3-scorn: head count fixed in code (2026-11-29, owner's request, no OpenArt credits)
The painting had 12 heads (5 + centre + 6). The outermost head on each side was removed with a local Python/OpenCV
edit: the left gap is filled with the temple's own stone (tiled from the visible strip at the left edge) and a thin
strip of sky below the ledge; the right gap with sky (a smooth fill matched to the surrounding sky plus cloud texture
from the clean sky below). The neighbouring head's moustache curl on the right is kept. Now 10 heads (4 + centre + 5).
The original is in `old/scene-3-scorn.png`. Nothing else in the painting changed.

### scene-8-remember-v2: the battle (2026-11-29, owner's request in chat)
Owner: "a battle between Rama and Ravana on the battlefield, Rama is shooting arrows, Ravana is on his chariot ...
currently this looks very plain and no use of Rama's character and assets". Owner chose Ravana in battle armour.
This differs from the approved plan's 8-remember brief (Ravana alone on his throne); the storyboard's `plan.brief`,
`figures` and `animate` still describe the throne until the owner approves this picture and the plan is updated.

Kit cards (`ui/tools/kit_card.py`):
- `kits/scene-8-remember-rama.png`: rama-sheet-v1 + exile set (wrap-bark-cloth, upper-cloth-bark, belt-fibre-cord)
  + bracer-leather, quiver-arrows, bow-great. Upload `Bf1E8cGJCSYGXjGft9BL` (3,470,018 bytes, accepted).
- `kits/scene-8-remember-ravana.png`: ravana-sheet-v1 (court look) + battle set (cuirass-black-scale,
  dhoti-black-battle, belt-war-crescent) + bow-black-horn. Upload `ibZ9QNVfRGPIQCbarXXO` (3,200,946 bytes, accepted).

image2image, GPT Image 2.5 Flare, 9:16, 2k, medium, png, two references. OpenArt: Personal Project / `vishnu-born-human`.
History `mHCyC6fvmjkxDv0EISeF`. Prompt: template 2 with kit-card figure lines (full text stored with the history id):
Rama in bark exile dress drawing his great bow on the ground, left middle ground, face in profile; Ravana with exactly
ten crowned heads (4 + main + 5) in the black battle set on a tall golden chariot, upper right, bow lowered, recoiling,
dread dawning ("safe from gods and demons, but not from a man"); a volley of white-fletched arrows; Lanka's gopurams
and ramparts in the haze; no other figures nearby, no blood.

Lore and design choices: the dossier has Ravana beaten back by Rama's arrows and then remembering on his throne
[S1 6.60.2]; showing the remembering on the battlefield follows the script line ("in the final battle with Rama,
Ravana remembered"), not the dossier's setting. The chariot, its horses, the banner, Rama's bark dress (tradition for
the exile) and Ravana's battle dress are design choices; the dossier does not describe them.
Resource `kvMHTmrTXWTsPkXBK8JH` -> `scene-8-remember-v2.png` (1296x2304). Cost **29 credits** (balance 22,693 -> 22,664;
in `docs/credits-ledger.json`). The old throne painting stays as `scene-8-remember.png`.
Verdict: strong. Exactly ten heads (4 + main + 5), all crowned, moustached; black scale cuirass with ruby boss, gold
shoulder guards, crescent belt, black dhoti with red pleat, black bow: no ivory or yellow leaked through. Golden chariot
with lion carvings, spoked wheel, two black horses with red plumes, red banner. Rama: blue skin, high bun, no crown,
bark wrap and upper cloth, fibre belt, bracer, quiver, great bow at full draw, face in profile. A volley of glowing
arrows hits the chariot; gopurams and Lanka's golden walls at sunset; distant armies only as silhouettes; no blood.
Misses: **faint extra arms behind Ravana** (two or three ghostly gold arms on his left side and one behind his right
arm); the prompt did not say "two arms". His faces read stern, not dread. Rama's drawing hand is not on the string
(the bowstring runs to his shoulder). The red banner carries a sun emblem, which echoes Rama's sun-disc crown.
Rama's skin leans lavender-blue in the dusk light.

### scene-8-remember-v3: bow hand and shoulder fixed in code (2026-11-30, owner's request, no OpenArt credits)
Owner: "make the hand on bow correct, also adjust the quiver on the back, that shoulder looks cut"; the Studio
edit-in-code run declined (it judged both needed new anatomy), and the owner asked for the small changes in code anyway.
Local edit (`edits/scene-8-remember-v3.json`): the bow's grip, which ran over the front of Rama's fist, is covered with
the back of his own hand (cloned 14 px to the left), so the bow now goes into the fist and out below it. The upper arm
of his bent arm now runs in front of the quiver to his back (a smooth fill matched to the arm and the back skin, with a
little of the back's texture), with a soft shadow on the quiver under it; the quiver shows above and below the arm.
Still as before: his drawing hand is not on the string (the string runs to his shoulder), and the faint extra arms
behind Ravana. v2 is unchanged; compare and approve in Studio.

## AI clips (2026-11-29, owner asked for 8): prompts ready, NOT SUBMITTED
Why not submitted: the Bash tool was denied in this run (don't-ask mode). It is needed to upload the scene-3 start
frame (see below), for `studio-tool.mjs wait 100`, and for `fetch_clip.mjs`. Nothing was spent.
Settings (checked with openart_model_cost): PixVerse V6 (`pixverseV6`), image2video, 720p, 5 s, no audio =
**70 credits each, 560 for all 8** (the whole confirmed estimate). Folder: Personal Project / vishnu-born-human.
Start frames (OpenArt resources): 1 nIHChegktJjf6t5YRvAB; 2-v2 OdHaKqYxFYDm7XwcpiPO; 4 Pl29FeK7VWvzHKMe7nTU;
5 QOqWvdKJ0FslI3S9vilx; 6 AUioAHRDNmMb9eXdryBL; 7 mJDtkKHO2UIsWpDQVYXX; 8-v2 kvMHTmrTXWTsPkXBK8JH.
**Scene 3 needs an upload:** its OpenArt resource (BN317Qhj5NUDjG3eJgRV) is the 12-head original; the approved file
`scene-3-scorn.png` was edited locally to 10 heads. Upload the local file (openart_upload_sign, then
`studio-tool.mjs upload`) and use that reference.

Where the owner's brief and the approved painting disagree (the prompts follow the painting, so the clip keeps its faces):
- **2-boon-v2**: Ravana now has ONE head (repaint request). The brief's "ten heads lift" becomes his single head lifting.
- **8-remember-v2**: it is the battle painting (Ravana in black armour on his chariot, Rama drawing his bow), not the
  throne hall. The brief's throne, arch, pennants become the chariot, banner and war smoke.
- **3-scorn**: the painting has no banners on the terrace; the prompt uses dusk clouds, swallows and drifting dust.
- 1-hook-lord has 11 heads and 4-torment about 13 (known); the prompts never give a number, so the model keeps what it sees.

### Prompts (each opens with the lore, then the motion)
**1-hook-lord.** Ravana, lord of the giants, has conquered the three worlds and gods and saints live in fear of him. Here he
sits on his golden throne at the top of the stepped dais, and the small gods and saints who came before him kneel at the
foot of the steps, afraid. Start: Ravana sits unmoving and the hall is still. Middle: his crowned heads turn slowly, one
after another like a wave, to look down at the small gods and saints, with a cold, proud stare. End: the small gods and
saints shrink back and bow lower with joined hands, and his central head settles facing forward. Hanging lamp flames
flicker on the pillars, incense smoke drifts across the dais, the dim sunlight in the high window shifts. The camera
pushes slowly up toward his central head. Keep the faces, crowns, costumes, throne and architecture as painted; same
figures only; painted style; no morphing, no text.

**2-boon-v2.** Long ago Ravana did penance and won a boon from Brahma: he asked to be safe from gods, demons and spirits, and
Brahma agreed; in his scorn Ravana never named men. Here Ravana kneels with joined palms at the sacrificial fire and
Brahma, four-armed and three-faced, glows above the smoke. Start: Ravana kneels with his head bowed. Middle: Brahma's
raised right hand glows and light spreads from it down over Ravana, and Brahma's faces turn and incline toward him.
End: Ravana lifts his head slowly toward Brahma, shoulders rising, hair swaying, his face eager and proud, palms still
joined. The flames lean and roar, sparks and smoke spiral upward, the trees bend in the heat and the sky darkens to
dusk. The camera pushes in slowly between the two. Keep the single head, faces, crowns, clothes and the stone altar as
painted; no new figures; no morphing, no text.

**3-scorn.** Brahma agreed to Ravana's boon, but out of scorn Ravana never named man, so only a man can kill him. Here
Ravana looms over the terrace with arms folded, and one lone ordinary man in plain cloth stands far below on the steps and
looks up at him. Start: Ravana's heads face down toward the man. Middle: the crowned heads turn away one after another
with a sneer, shoulders shifting, crowns catching the last light. End: all heads look away, dismissing the man, who has
not moved and keeps looking up, his cloth stirring in the evening wind. Dusk clouds drift, a few swallows cross the sky,
dust and light drift on the steps. The camera slowly pulls back. Keep the faces, crowns, the man's clothes and the
temple architecture as painted; no new figures; no morphing, no text.

**4-torment.** Ravana, made bold by Brahma's boon, torments the gods and saints. Here he attacks a hermitage: his giants
overturn the sacrificial fire and the saints in ochre run for their lives while the small gods in the sky look on in fear.
Start: Ravana stands with his arm stretched out. Middle: he strides forward and sweeps his arm, and the giants behind him
heave the fire altar over, scattering pots and embers. End: the saints flee with their robes flying and the small gods
in the sky draw back, while Ravana stands over the ruin. Smoke rolls across the grove, sparks fly, the trees bend in a
hard wind. The camera pushes in on Ravana. No blood and no one hurt. Keep the faces, crowns, costumes and number of
figures as painted; no morphing, no text.

**5-plea.** The gods, led by Indra, have come to Brahma to complain that Ravana torments gods and saints, safe from them
by Brahma's own boon. Brahma thinks and finds one way: Ravana never named man. Start: the gods kneel and plead with joined
hands, Indra lifting his face to Brahma. Middle: Brahma's faces turn thoughtfully, one toward Indra and one toward the
others. End: one of his hands rises, as if a way has been found, and the gods look up in hope. Clouds drift through the
hall, a soft golden light pulses around him, and the camera slowly rises toward his faces. Keep the faces, crowns,
clothes and number of figures as painted; no new figures; no morphing, no text.

**6-vishnu.** Brahma has found the one way to stop Ravana, and the gods rejoice. Vishnu now comes on his eagle in saffron
robes, with shell, mace and discus, and asks what they want; the gods, with Indra leading, ask him to be born a man.
Start: the eagle glides down through the clouds, wings beating slowly, Vishnu serene. Middle: Vishnu lowers an open hand
toward the kneeling gods, who look up, and he listens, his head tilting. End: he nods, agreeing. His saffron robe and the
eagle's feathers ripple, clouds stream past, light blooms around his crown, and the camera tilts up to follow him. Keep
the faces, crown, four arms, eagle and costumes as painted; no new figures; no morphing, no text.

**7-rama-born.** Vishnu has agreed to be born a man. Here Queen Kausalya has just given birth to Rama, born from half of
Vishnu's vigour, lotus-eyed and marked with grace; she is moved and joyful. Start: she holds the swaddled baby in her
arms. Middle: she lifts him a little and smiles down at him, and he opens his eyes and stirs. End: one tiny hand reaches
out, and her smile widens as the maids behind her bow with joined hands. Lamp flames flutter, sheer curtains drift in
the morning breeze, sunlight spreads across the floor, and the camera slowly pushes in. Keep the faces, sari, baby and
number of figures as painted; no morphing, no text.

**8-remember-v2.** Years later, in the war, Rama's arrows beat Ravana back, and he remembers Brahma's words: he is safe from
gods and demons, but not from man. Here Ravana stands on his golden chariot facing Rama, a man, and dread dawns. Start:
Rama draws and looses arrows that streak toward the chariot, the horses rearing. Middle: Ravana's heads lower, then slowly
lift as the memory returns, the stern faces turning to dread, his hand tightening on his black bow. End: he stares at
Rama, shaken, still on the chariot. The red banner whips, dust and war smoke roll across the field, embers drift, the
distant city burns. The camera pushes slowly in to his central face. No one is hit or killed on screen. Keep the faces,
armour, crowns, chariot, Rama's dress and number of figures as painted; no new figures; no morphing, no text.

### Plan 8-remember updated to the battle (2026-11-29, owner's request)
`studio-tool.mjs plan-update` with `edits/plan-8-remember.json`: the brief now describes scene-8-remember-v2 (the
battle; Rama in bark exile dress drawing his bow, Ravana in battle dress on his chariot, ten heads, two arms),
figures Ravana + Rama, wear as on the two kit cards, and a new clip brief (`animate`). Narration and titles unchanged
(scenes years, safe). The storyboard plan needs the owner's approval again in Studio.

## AI clips submitted and fetched (2026-11-29, this run). Prompts: the "Prompts" section above, used word for word.
PixVerse V6, image2video, 720p, 5 s, no audio, 70 credits each; OpenArt Personal Project / vishnu-born-human.
7 clips = 490 credits. **scene-3-scorn NOT made**: its start frame is the locally edited 10-head file and needs an
upload (openart_upload_sign needs its byte size; this run could not read it, and the batch tool and `node -e` were
refused). Using its OpenArt resource would have shown the 12-head original.

| Clip | History id | Resource | Verdict |
|---|---|---|---|
| clip-scene-1-hook-lord | dNh5Zb6R9BNQaUPtdc8o | 97KduaZLpbhJmcRbEgU2 | Camera push-in is strong; faces and crowns stay clean. Heads barely turn, and the small gods at the bottom-left are pushed out of frame by the push-in, so the "shrink back and bow" beat is lost. |
| clip-scene-2-boon-v2 | bmiLsUGHFQTPvjWSgkCW | Tw26SnynxvmqAIS5zBCd | Good: light flows from Brahma's hand over Ravana, who lifts his head. Brahma's four-armed form holds. Notes: the camera pushes in past the fire; Ravana's pose shifts from back-turned to profile (his body turns, not only the head). |
| clip-scene-4-torment | glx2rHFYNZon6hkXIVoR | qFftu2lOT09L7Tqu8L5i | Mixed: fire altar erupts with smoke and sparks, giants and saints move. Ravana's heads form one wide flat row of crowns. Saints flee in the first half, then reappear running in again at the end. His arm sweep happens, then the altar is rebuilt in frame. |
| clip-scene-5-plea | aLiq0J1Wd3zzy35vbgzW | U8PoWc9cECADJV8dn5ei | Weak on action: Brahma's raised hand lowers and he ends with hands clasped at his chest rather than raising one as if a way was found. Gods stay almost still. Style and faces are intact. |
| clip-scene-6-vishnu | OudT1qOu2Oq1XrPyKoB3 | 1fobdjgZd3wcogiZ4r9h | Good: Vishnu lowers an open hand, then draws it to his chest; the eagle's wings beat; light blooms. Indra's silver crown breaks up into a dark-speckled shape from 1.3 s on (a flaw). No nod is clear. |
| clip-scene-7-rama-born | VCL9aM9QRgesecd24VCe | lvbd5ZdteSWKsHj76yOs | Good: Kausalya smiles and weeps, the baby looks up and reaches a hand out; curtains and lamps move. The maids are pushed out of frame by the push-in, so their bow is lost. |
| clip-scene-8-remember-v2 | 9ADlwKY9TS0jxXtEpj3g | ORqg22Cao4qt4yzSIik4 | Strong start: Rama draws and arrows streak into the chariot, horses rear, smoke rolls. Then the camera pushes to Ravana, who stares stern (no clear dread). Rama leaves frame after 2.5 s. Ghost extra arms behind Ravana remain, as in the painting. |

Review gate: the owner approves or retries each clip in Studio. A retry is a new name (-v2).

### clip-scene-3-scorn (2026-11-30, in chat; the Studio run could not upload)
Start frame: the 10-head `scene-3-scorn.png` (edited in code), uploaded as `XfwJeChrSenflnr83x6n` (4,030,620 bytes,
1296x2304, accepted); its old OpenArt resource BN317Qhj5NUDjG3eJgRV is the 12-head original and was not used.
PixVerse V6, image2video, 720p, 5 s, no audio, 70 credits (balance 22,174 -> 22,104). History `UouAzKadGFwZX8zNBro9`,
resource `cGaxEUUGrA3BfTwoai5v`. Prompt: the 3-scorn prompt above, word for word. Fetched with fetch_clip.mjs
(4 -> 121 keyframes; asset copied). That completes the 8 clips: 560 credits, the confirmed estimate.
Verdict: strong scorn, different from the prompt. 0-1.3 s: ten heads (4 + main + 5), arms folded, the man looking up.
From 2.5 s Ravana turns his whole body and walks away from the man, his back to him by the end, and shrinks into
the distance as the camera pulls back; the man stays still and looking up; swallows cross the dusk sky. Misses: he
turns his body instead of only his heads; by 4.9 s the heads from behind read as about seven crowns; the steps and
terrace shift as the camera moves. Owner to approve or retry (a retry is clip-scene-3-scorn-v2).
