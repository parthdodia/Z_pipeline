# Art notes: fall-of-dwarka (gods-doomsday, v3.0, one-take camera)

## Estimate (budget rule, cap 1,200 credits; Studio prices)
| Item | Count | Credits |
|---|---|---|
| Krishna neutral character sheet (this run) | 1 x 20 | 20 |
| Krishna wardrobe sheet (this run) | 1 x 20 | 20 |
| Paintings with one reference (4-destined, 7-heel, 8-ascent: Krishna) | 3 x 24 | 72 |
| Paintings with no plan figure (1, 2, 3, 5, 6, 9: everyone described in full; text2image ~10, estimated at 24 to be safe) | 6 x 24 | 144 |
| Transition clips (one per painting, the last loops to 1; PixVerse V6 with an end frame, priced with `openart_model_cost` before the first clip) | 9 x ~70 | ~630 |
| Already spent on art for this video (ledger) | | 0 |
| **Total** | | **~886** |

Under the cap: no trims. This run's spend is capped at 40 (the owner's confirmed estimate).
Not in this run (owner's pick on the Art card: sheets and wardrobe for Krishna only): no sheet for Arjuna, Samva,
Jara, the sages or the Vrishni heroes. The plan names them in `figures` only for Krishna; the rest are described in full
in their briefs.

## Beats (from the storyboard plan)
| id | scene | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-shore | hook | Prabhasa shore at day's end: iron-bolt grass, fallen clansmen in one palette, the last two fight, black sea | (none) | | |
| 2-sages-gate | sages | Three sages at Dwaraka's gate; the Vrishni heroes mock Samva dressed as a pregnant woman | (none; sages, Samva, heroes described) | | |
| 3-curse | bolt | Close on the tall sage, eyes red in wrath, pointing; an ember-and-smoke iron bolt in the air; Samva reels | (none) | | |
| 4-destined | destined | Krishna in his hall says what is destined will happen; heroes silent, Samva kneeling; arch to the sea-coast | Krishna | (none in the plan) | krishna sheet |
| 5-feast | feast | Prabhasa feast; Satyaki raises his sword over Kritavarma (the moment before the stroke) | (none) | | |
| 6-grass-iron | grass | A fist of Eraka grass turning to iron; the clans in melee in silhouette | (none) | | |
| 7-heel | hunter | Krishna lying in Yoga in a glade; Jara at full draw at the pale heel | Krishna | (none in the plan) | krishna sheet |
| 8-ascent | ascent | Jara clasps Krishna's feet; Krishna rises in a column of gold light | Krishna | (none in the plan) | krishna sheet |
| 9-flood | flood | Arjuna in his chariot leads the survivors; the ocean floods Dwarka behind | (none; Arjuna described) | | |

Characters: main Krishna (4, 7, 8); one-offs described in full in their briefs: the three sages (2, 3), Samva (2, 3, 4),
the Vrishni heroes (2, 3, 4), Satyaki and Kritavarma (5), the clansmen (1, 6), Jara (7, 8), Arjuna and the survivors (9).
Samva and Jara recur but get no sheet in this run (the owner's pick).

## Research (fact sheet `ideas/gods-doomsday/fall-of-dwarka.sources.md`, Characters; primary text checked)
- Krishna: "of four arms, wielding the conch, the discus, and the mace, clad in yellow robes, dark of complexion, and
  possessing eyes resembling lotus-petals" (Arjuna's words) [S1 16.8.5]; "the wielder of Sarnga" (his bow) [S1 16.8.4];
  he "used to stalk in advance of my car" [S1 16.8.6]; his discus, "given by Agni, made of iron and having its nave
  composed of hardest adamant", rises into the sky [S1 16.3.1]; his car of solar effulgence, four horses, and his
  Garuda standard [S1 16.3.1-16.3.2]. Not stated: face, hair, crown, jewellery (design choices).
- **Arms, flagged:** the text gives four arms [S1 16.8.5] and Jara sees him "endued with many arms" [S1 16.4.7]; the plan
  paints him with exactly two arms in his human form (plans 4, 7, 8), so the sheet has two arms. Say if you want the
  four-armed form.
- **Skin, design choice following the plan:** "dark of complexion" painted as deep dark-brown (as the plan briefs say),
  never blue, so he never echoes the series' deep-blue Rama sheet.

## This run (2026-12-15): Krishna neutral sheet + wardrobe
OpenArt: Personal Project / folder `fall-of-dwarka` (id g6xd3s1MnSWhyYDx9lIh, created this run).
Price checked: GPT Image 2.5 Flare text2image 16:9 4k medium png = 20 credits each, 40 for the round.
Existing sheets: none for Krishna in `art/characters/` (nothing to reuse).

| What | File | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| Krishna neutral sheet (template 1a, owner's 6-view layout) | `art/characters/krishna/krishna-sheet-v1.png` | gmyVE4DdIwMbYeSXtvd5 | 0OHv3zf1waPbaGtbPZQF | 20 | Hit on layout: six views match, two arms, clean-shaven, topknot, empty hands, grey wrap. Miss: skin reads medium warm brown, not very dark brown; face young and smiling more than grave |
| Krishna wardrobe (template 1b: court row, battle row, shared below) | `art/characters/krishna/wardrobe/krishna-wardrobe-v1.png` -> cut-v1 (16; 15 named) | TDRJgCB0yuHJRhUNtAP1 | pXlKRwIUKiScYOcBCzhD | 20 | Hit: all 15 items clean and whole; item-09 a duplicate crop of the whip, unnamed. Battle dhoti reads like shorts; bow thin |

Wardrobe items (`wardrobe.json`): court: dhoti-yellow-silk, upper-cloth-yellow-silk, crown-gold-peacock, garland-jasmine;
battle: dhoti-battle-ochre, cuirass-bronze-scale, helmet-bronze, whip-charioteer; shared: conch, discus-iron, mace-bronze,
bow-sarnga, necklace-gold-ruby, armlet-gold-1, armlet-gold-2.
Plan note: plans 4, 7 and 8 name Krishna with no `wear`; their briefs paint "yellow silk garments, no crown", which is
dhoti-yellow-silk (+ upper-cloth-yellow-silk). The paintings step can pass his plain sheet (the briefs describe the robes)
or a kit card if you add those items as `wear` in the plan.
Spent this run: 40 (cap 40). Stopped here (skill step 4): no scene painted.

## 2026-12-15: Krishna sheet v2 (owner's) is the default
`art/characters/krishna/krishna-sheet-v2.png`, the owner's blue-skinned turnaround; v1 (brown) moved to `old/`.
The skin choice above is replaced: Krishna is painted with deep blue skin. Briefs of 4-destined, 7-heel and
8-ascent updated to match (plan-update). No credits spent.

## Scene paintings (2026-12-15, art run steps 5-7)
GPT Image 2.5 Flare, 9:16, 2k, medium, png. Prices quoted with `openart_model_cost`: text2image 10 (1, 2, 3, 5, 6, 9: no
plan figure, everyone described in full), image2image with Krishna's sheet 14 (4, 7, 8). Charged as quoted. Owner's
confirmed estimate 216; spent **102** (balance 9,355 before, 9,253 after). Rounds: 1, 2, 3, 5 | 4, 6, 7, 9 | 7 (retry), 8.
7-heel failed once upstream ("[openai] terminated", history 7TXKdWoACX0DAT7hHZlN), not charged; resubmitted.
OpenArt: Personal Project / folder `fall-of-dwarka`. Krishna sheet v2 (the owner's file, no OpenArt resource) uploaded as
`upload:udgpe8C47Kom8UVy6Htn` and passed as "Krishna character sheet"; no wardrobe kit (the plan has no `wear`); the
prompts dress him in the yellow silk dhoti and upper cloth as the briefs say, no crown, two arms.
STYLE block from `art/prompt-templates.md`, last sentence changed to the niche's ash-and-ember light (8: molten gold on
ash; 9: ash-and-gold dawn, as the briefs ask).
Fact check (`scripts/sources/show.mjs mahabharata-ganguli`): 16.1.7-16.1.10 (disguise, curse, red eyes, "what was destined",
the bolt as "a gigantic messenger of death"), 16.3.4-16.3.10 (Prabhasa revels, trumpets, actors and dancers; Satyaki
beheads Kritavarma; Eraka grass to iron bolts; son killed sire; no one fled), 16.4.5-16.4.7 (bare earth, high Yoga, Jara,
heel, yellow robes, "many arms", touched his feet, ascended filling the welkin), 16.7.3-16.7.10 (seventh day at sunrise,
women, aged and children, the ocean floods Dwaraka still teeming with wealth, walked faster and faster). The briefs match
the text; their flagged design choices stand (two arms, not "many arms" [16.4.7]; the ember-bolt as a vision in 3; Arjuna
standing in his car at the moment of the flood in 9). No brief changed, no plan update.

| Painting | Mode / reference | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| scene-1-hook-shore | text2image | UXu83DBVEgaHqu69F2cM | dVsqWs6KwoCO2xK98kyB | 10 | Hit. Black sea with white breakers under an ember-red horizon band; the last two clansmen in matching crimson-gold, the young one swinging an iron bolt at the grey-beard's lit bronze shield, moment before the blow; fallen men as dark shapes, no blood; tall upright bolt at the lower-left third; embers on the wind. Notes: the standing bolts read as blunt square posts rather than pointed bolts; the grass is golden, little iron gleam; the fighters are small and their faces tiny. |
| scene-2-sages-gate | text2image | oeXN53BlKGe3jWTJEBII | ROwHMJHlksdZRP1bpIY2 | 10 | Hit. Three clearly different sages (tall black-bearded one planting the staff, white-bearded, shaved-head), stern; heroes laughing, bowing with joined hands, pointing; Samva in saffron sari with padded belly, finger to lips; gopuram towers, braziers, sea behind. Notes: the tall sage's wrap is the same saffron as Samva's sari, so the two orange masses blur together at the front; Samva's hem reaches into the bottom fifth. |
| scene-3-curse | text2image | hCD2hc6EhDewHCex4XQP | 7Qh3AapSauHg7LIAYmfQ | 10 | Strong hit. Tall sage huge at the left, red coal eyes, mouth open, arm flung out pointing; the other two with red eyes; smoke-and-ember iron bolt hanging in the sky; Samva recoils in terror, heroes' laughter gone, hands by their swords; white city under red-black sky. Notes: the model added white ash tilak marks (a reasonable touch, a design choice); the bundle is not visibly slipping; the sages look at Samva and the heroes more than at each other. |
| scene-4-destined | i2i, Krishna sheet v2 | crryTSkKaCDAaBXdf2oj | BCrflYwjADFdGiCcK7VP | 14 | Hit. Krishna on model (blue skin, topknot with wavy locks, clean-shaven), yellow silk dhoti and upper cloth, no crown or jewellery, two arms, grave and calm on the dais steps; heroes in crimson with heads bowed; Samva kneels, hands over his face; lamps; the arch opens on a dusk coast full of glowing tents (good for the doorway transition). Notes: his lowered hand reaches outward rather than palm-down; mouth closed, so "speaking" doesn't come through; Samva's saffron cloth reads as a shawl, close to Krishna's yellow; the right-hand hero in the foreground runs into the bottom fifth. |
| scene-5-feast | text2image | OWhSXsGrsxKlicm0lETt | oBaVyQzSEjiTm0Xi6AJe | 10 | Hit. Satyaki (moustache, crimson-gold) with the sword high over his head, bone-white gleam on the blade; Kritavarma (grey-streaked beard, heavier) half-risen with a hand thrown out, face up in shock; dancer stopped, a feaster laughing, long trumpets, torches, tents, dark sea with a distant city. Notes: the spilled wine pools dark red in the bottom fifth and could read as blood; the feasters aren't really "frozen mid-laugh", one still laughs. |
| scene-6-grass-iron | text2image | gbw5KgGJ4xf886V7pIug | aCInUfuogTQZxQqfr5gi | 10 | Hit. Close fist (five fingers, crimson-gold sleeve) round grass that turns from green-gold at the root to black iron bolt-points at the top, a white spark on one tip; behind, the young warrior and the grey-beard father clash iron bolts; others hurl bolts, one piercing a shield; ember sky, sea line. Notes: the change reads as finished rather than mid-change on most blades; the fist sits low and large, partly in the lower third (above the bottom fifth). |
| scene-7-heel | i2i, Krishna sheet v2 | sbKTcyQ7OItXAgugCl1p | iXP3Gu07MZglrMxsvlAd | 14 | Hit with a flag. Krishna on model lying on the bare earth, eyes closed, calm, yellow silk, two arms; Jara (ruddy skin, wiry beard, leaf band, deerskin loincloth, reed quiver) crouched at the right tree line at full draw, narrowed eyes; sunset sea between the trunks. Flags: the bare foot is enormous in the foreground and fills the bottom fifth (the caption band); it shows the sole and toes, so the heel itself is not the pale target the brief asks; the arrow points down-left toward his body, not clearly at the heel. |
| scene-8-ascent | i2i, Krishna sheet v2 | xiaVi17IOr8ZIZqOQNvC | 4zCZbOTLlM7K3nlu4ppE | 14 | Strong hit. Krishna on model rising in a great column of gold light, robes streaming, a hand lowered toward Jara, face gentle; Jara kneels, clasping his foot, face upturned, a tear on his cheek; the bow lies dropped across the bottom fifth; rays break through the trees. Notes: his feet hang well above the earth rather than "just rising"; the light is bright gold more than ash. |
| scene-9-flood | text2image | 4bIDLkJ3y0X2zrtwCX2w | tSKkw4Cbh7ZFZ2wsL8oR | 10 | Hit with a flag. Arjuna (beard, topknot, white and gold, bow in the car) grim in his chariot with two white horses; women in white with loose hair, children, the old with sticks, bullock carts and a camel, looking back; Dwarka's white gopurams and gold domes with the sea breaking over the walls, towers half drowned; gold dawn. Flags: the two horses' heads fill the bottom fifth (the brief wants only road and a wheel there); his arm points sideways across the survivors, not ahead; the water reads as storm waves against the walls more than flood through the streets. |

`scenes-contact.jpg` made. Waiting for the owner at gate 2 (scenes). Nothing approved here.
Cost of possible repaints (owner's call, `-v2`, within the cap): 10 each for 1, 2, 3, 5, 6, 9; 14 each for 4, 7, 8.

## AI clips (2026-12-15, art run step 8; gate 2 scenes approved by the owner)
One-take transitions: PixVerse V6 image2video, `startFrame` = painting k, `endFrame` = painting k+1 (clip 9 ends on
painting 1: the loop), 720p, 5 s, no audio. Price checked with `openart_model_cost` at those settings: 70 credits each,
9 x 70 = **630** (the owner's confirmed estimate for this run; balance 9,253 before, 8,623 after). Start and end frames are
the approved painting files as they are (none edited in code), passed as their OpenArt resources (listed in the paintings
table above). OpenArt: Personal Project / folder `fall-of-dwarka`. Clips 1-8 were submitted together; clip 9 was refused
once (plan's parallel limit, 8 videos at once, not charged) and submitted when a slot was free. Fact check: no moving
object here is moved by the lore itself except Krishna's ascent, flagged below.
**Lore flag: Krishna rises by himself, lifting from the earth in the light (clip 8) [S1 16.4.7].** No other prop moves on its own:
bolts, staff, jars, bow stay put or move only in a hand; Arjuna's chariot moves with its two horses, Arjuna in it.
Every prompt opens with the lore, then cause before effect, the camera move, and "arriving exactly on the second picture".

| Clip | Start -> end | History | Fetched file | Credits |
|---|---|---|---|---|
| clip-scene-1-hook-shore | 1 -> 2 | nCwEQwsGZnJd2MYaQyiq | clips/clip-scene-1-hook-shore.mp4 | 70 |
| clip-scene-2-sages-gate | 2 -> 3 | 7hF1L8nNoObLomx2GmCv | clips/clip-scene-2-sages-gate.mp4 | 70 |
| clip-scene-3-curse | 3 -> 4 | 2TugCMHuPxYO7lkPKJwg | clips/clip-scene-3-curse.mp4 | 70 |
| clip-scene-4-destined | 4 -> 5 | 6lOsYluKsMIASYDuabzJ | clips/clip-scene-4-destined.mp4 | 70 |
| clip-scene-5-feast | 5 -> 6 | dEYXl1hkRtVmZIOQUrcV | clips/clip-scene-5-feast.mp4 | 70 |
| clip-scene-6-grass-iron | 6 -> 7 | aRzFncT755DGThXyMyzd | clips/clip-scene-6-grass-iron.mp4 | 70 |
| clip-scene-7-heel | 7 -> 8 | 8vy6ottxaQV8lvGV1KF2 | clips/clip-scene-7-heel.mp4 | 70 |
| clip-scene-8-ascent | 8 -> 9 | UWYV8HQ8rLPPqzRBdmUV | clips/clip-scene-8-ascent.mp4 | 70 |
| clip-scene-9-flood | 9 -> 1 (loop) | 40NUSHnqJmkV2eiwOWOa | clips/clip-scene-9-flood.mp4 | 70 |

Each is 5.042 s, 121 frames at 24 fps, keyframes fixed by `fetch_clip.mjs`; frame sheets in `clips/<name>-frames.jpg`.

### Prompts (full text as sent; each ends "no morphing, no new figures, no text")
1. Lore: thirty-six years after the great war the Vrishnis and Andhakas have destroyed one another on the shore of Prabhasa; every blade of Eraka grass became an iron bolt, son killed father, no enemy came [S1 16.3.9-16.3.10]; grim, final, silent. The fallen clansmen lie dead and do not move at all (no breathing, no head or limb movement); the upright bolts stay planted and do not move, slide or lift. First the last two clansmen clash: the elder braces behind his round shield, the younger man's iron bolt, in his own hands, strikes it in sparks, the elder staggers back a step. Wind flattens the grass, embers sweep the shore, surf breaks on the black sea. Then the camera sinks low and glides to the tall iron bolt at the lower left, which fills the frame and becomes the sage's wooden staff at the gate of a white sea-city at dusk, arriving exactly on painting 2. Painted ash-and-ember style; fighters above the bottom fifth.
2. Lore: three sages (Vishvamitra, Kanwa, Narada) have come to Dwarka; the Vrishni heroes have dressed Samva as a pregnant woman and mock them [S1 16.1.7]; sages stern and silent, heroes laughing, mockery about to turn to doom. First the heroes laugh, bow in mock reverence, rock on their heels, point; Samva sways with both hands on the padded belly, one hand to his lips. The three sages slowly turn from the gate and face them; the tall sage's staff stays planted and moves only with his hand. Flames lean, robes, veils, hair sway, embers drift. Then the camera pushes into the tall sage's face, eyes flaring red with wrath and filling the frame, arriving exactly on painting 3.
3. Lore: the sages answer "with eyes red in wrath": Samva will bring forth a fierce iron bolt through which the Vrishnis will destroy their own race [S1 16.1.8-16.1.9]; the laughter dies in fear. First the tall sage's arm sweeps out, finger at Samva, mouth open in the verdict, red eyes blazing; the two other sages (eyes red) look at each other. The smoke-and-ember bolt hanging in the air is a vision: it swells and darkens where it hangs, does not fly or strike anyone. Samva reels back, smirk to terror; the heroes recoil, hands dropping toward swords without drawing them. Wind drives embers and smoke. Then the camera pushes into the sage's red eye, whose glow becomes the calm dark eye of Krishna, a blue-skinned man in a lamplit hall, arriving exactly on painting 4.
4. Lore: in his hall Krishna, who knows how his people's story ends, tells the shaken heroes of the curse, says only that what is destined will surely happen, and enters his mansion [S1 16.1.9]; heroes silent and afraid, Samva kneels with hands over his face. First Krishna (deep blue skin, yellow silk, two arms) speaks calmly, lips moving, one hand lowering, face grave. Then he turns from the silent heroes and walks toward the tall arch, yellow silk swaying; the heroes stay bowed, shifting, one lifting his head to watch him go; Samva stays kneeling, motionless. Pillars, dais and lamps stay put; only flames lean. Then the camera follows him to the arch and rushes through it into the dusk, over tents and braziers on the sea-coast of Prabhasa, arriving exactly on painting 5.
5. Lore: at Prabhasa by the sea the Yadavas feast and drink; drunk, Satyaki taunts Kritavarma and in fury lifts his sword; the taunt ends in a beheading [S1 16.3.4-16.3.8]; drunken rage turning to horror. First Satyaki roars, leaning in, and hauls the sword high over his head in his right hand, the stroke about to fall (the blow is not shown; the sword moves only in his hand). Kritavarma, half-risen, recoils with a hand thrown out, face turned up in shock. The dancer stops, feasters freeze, cups lowered; jars and cushions stay where they lie. Torch flames stream, embers fly. Then the camera slides along the raised blade, whose cold gleam becomes the gleam on a blade of grass in a clenched fist, arriving exactly on painting 6.
6. Lore: after the feast turns to murder the clans fall on one another; every blade of Eraka grass picked up in wrath became a terrible iron bolt; son killed father and father killed son; none thought of fleeing [S1 16.3.9-16.3.10]; dread and futility. First, on the clenched fist at left, the blades harden to dark iron from root to tip, a spark of cold light on the nearest blade; grass in the earth stays rooted. Then behind the fist the young warrior's bolt crashes on the grey-bearded elder's in sparks and the melee surges in silhouette (no blood). Wind lashes the grass, embers drift. Then the camera pulls up and back over the shore and clamour, drifting inland over dark trees to a hushed glade with a blue-skinned man in yellow silk lying on bare earth and a hunter crouched at the tree line, arriving exactly on painting 7. Five fingers on the fist.
7. Lore: the clans are dead and Krishna has laid himself down on bare earth in high Yoga; the hunter Jara, seeking deer, takes the pale shape of his heel for a deer [S1 16.4.5-16.4.7]; hushed, fateful, sorrowful. Krishna lies completely still: no breathing, no movement at all (eyes, hands, chest, robes); only Jara moves. First Jara rises a little from his crouch, draws the long bow to full draw with the whole body, eyes narrowed, and looses the arrow (the bow moves only in his hands; the arrow flies only after it leaves the string). Then the camera follows the arrow into the pale heel in a flash of light (no wound or blood), and settles on bare feet in golden light with a man's hands touching them, arriving exactly on painting 8.
8. Lore: Jara has pierced Krishna's heel by mistake and, afraid, touches his feet; Krishna comforts him and ascends, filling the sky with splendour [S1 16.4.7]; fear melting into tenderness, then awe. Lore: Krishna rises by himself, lifting from the earth in the light [S1 16.4.7]. First Jara, kneeling, clasps the feet and bows his head, trembling, tears on his face. Then Krishna's hand lowers toward him in comfort, his face gentle, and he lifts from the earth in the pouring molten-gold light, yellow robes streaming upward; Jara stays kneeling and does not rise, his long bow lies where it fell and does not move. Gold rays through dark trees, leaves and motes swirl upward. Then the camera rises with Krishna up the golden column and pulls back through the splendour into a clear gold dawn sky over a dusty road, arriving exactly on painting 9.
9. Lore: on the seventh day at sunrise Arjuna, Krishna's dear friend, leads the women, children and old out of Dwarka; behind them the ocean floods the city, still full of wealth, and they walk faster and faster, marvelling at fate [S1 16.7.3, 16.7.8-16.7.10]; grief, awe, urgency. First Arjuna, standing in his chariot, drives on, reins in his left hand, right arm out ahead; the two white horses pull the chariot, which moves only with them, Arjuna staying in it. The survivors quicken, women in white, children, the old on sticks, bullock carts and camels rolling on, all looking back. Behind them the black ocean surges through the streets and gates and white waves crash on the towers, which stay standing as the water rises; spray flashes, dust rises. Then the camera sweeps back and low over the flood-water and out to sea, its foam becoming the pale breakers on the dark shore of painting 1, arriving exactly on painting 1 (the loop).

### Review (frame sheets read at full width; the model's own motion, owner's call at gate 3)
- **1 (1 -> 2): hit.** The two fighters clash in a big spark, the elder staggers, the fallen and the planted bolts stay still, wind and embers move, the camera drops to the tall bolt (it turns into a faceted square post) and lands cleanly on painting 2. Note: the bolt reads as a blunt pillar, as in the painting.
- **2 (2 -> 3): strong hit.** Heroes laugh and point, Samva touches his lips, the tall sage turns to face the camera and the push ends on his red eyes and moustache; the staff stays in his hand. The final frame is a very tight crop of the eyes and moustache; the join to painting 3 will be a hard cut/dissolve from that frame.
- **3 (3 -> 4): strong hit.** Sweeping pointing arm, the ember bolt swells and darkens in the air, Samva reels, heroes recoil. Flag: the eye-to-Krishna move passes through a huge close-up of Krishna's face (frame ~3.8 s) with a red tilak mark and a gold earring that are not on his sheet or in painting 4; it is brief, then it settles onto painting 4 correctly.
- **4 (4 -> 5): hit.** Krishna speaks, lowers a hand, turns and walks up the steps and through the arch; heroes stay bowed, Samva kneels with his face in his hands; the camera pushes through to the Prabhasa camp and lands on painting 5. Krishna stays on model (blue skin, yellow silk, two arms).
- **5 (5 -> 6): hit with a flag.** Satyaki leans in roaring, sword high, the stroke is not shown; Kritavarma recoils; the camera slides along the blade to the grass fist. Flag: at about 1.3 s a large cartoon flame-swirl bursts beside Kritavarma's face, an effect the painting does not have; the blade moves in a defocused rush around 2.5 s. The spilled wine at the start still reads as blood (from the painting).
- **6 (6 -> 7): hit.** The fist's blades are already iron at the start (as painted); a spark runs up the grass, the elder and young warrior clash in a flash, the melee blurs, the camera rises over the shore and trees and lands on the glade with Krishna lying and Jara crouched at the tree line. Faces are soft in the fast move.
- **7 (7 -> 8): partial hit, flag.** Krishna lies completely still (eyes closed, no movement) and Jara draws to full draw with a clear, strong pose. But the arrow's release and the flash on the heel are not shown: by about 3.8 s the clip has already cut to Krishna rising in gold light with Jara beside him (painting 8's scene), so the "pierced his heel" beat and the touching of the feet are skipped. The painted foot-and-heel close-up is only in the first frame. Recommend regenerating once (70 credits, `-v2`, over this run's cap, owner's call), asking for the arrow to fly and the flash to land on the heel before the golden light.
- **8 (8 -> 9): strong hit.** Jara clasps the foot and bows, tears on his face; Krishna's hand lowers, he lifts in the gold column, robes streaming; the camera rises through the trees and sky and arrives on Arjuna's chariot. Jara stays kneeling, the bow lies still. The ascent is the lore exception (flagged).
- **9 (9 -> 1, the loop): hit.** Arjuna points ahead, the survivors quicken and look back, the flood crashes on the towers, the camera sweeps back and low over the water and lands on the dark shore of painting 1. At 2.5-3.8 s the people and then the surf are soft and smeared; Arjuna's face is sharp at the start.

Stopped at gate 3 (clips). Nothing approved here; fill runs after the owner approves.
- 2026-12-15 clip clip-scene-1-hook-shore: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/4a3fe957-65f2-4cfa-a4d5-a48fda465b61_seed1913670400_1797354032959_5e57ef6e.mp4 — 5.042s, 121 frames, 8.3 MB
- 2026-12-15 clip clip-scene-2-sages-gate: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/6036433d-46d4-4cb3-96f0-3717ca7d5e4f_seed1337757011_1797354043734_3b8fff83.mp4 — 5.042s, 121 frames, 10.4 MB
- 2026-12-15 clip clip-scene-3-curse: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/f7eee92c-e157-4878-bbce-bca552a5753e_seed2020334927_1797354042613_a31bf4b4.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-15 clip clip-scene-4-destined: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/903fd29a-d2e9-490b-932e-b7be82b5f84f_seed1394181040_1797354047655_e03156ca.mp4 — 5.042s, 121 frames, 10.7 MB
- 2026-12-15 clip clip-scene-5-feast: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/aae2887a-c587-402b-ba96-59e83de406bb_seed504362621_1797354057424_3c75de38.mp4 — 5.042s, 121 frames, 9.7 MB
- 2026-12-15 clip clip-scene-6-grass-iron: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/e02372f0-5a34-4f3d-9e44-e3e512963e8e_seed1175201614_1797354057307_e0a5c00f.mp4 — 5.042s, 121 frames, 9.7 MB
- 2026-12-15 clip clip-scene-7-heel: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/5eeef3cf-aa8d-4819-a6c4-2831e44dba24_seed1155800955_1797354059316_929c579b.mp4 — 5.042s, 121 frames, 10.1 MB
- 2026-12-15 clip clip-scene-8-ascent: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/300864ba-e100-4a5e-99aa-757a97b8aede_seed1610833719_1797354069212_786fbe94.mp4 — 5.042s, 121 frames, 10.9 MB
- 2026-12-15 clip clip-scene-9-flood: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/6d7fec55-079d-4337-82b3-e0d13a424943_seed1472519016_1797354191899_0c8924ee.mp4 — 5.042s, 121 frames, 8.8 MB
