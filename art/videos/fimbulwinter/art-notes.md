# Art notes: fimbulwinter (gods-doomsday, v3.0, one take)

## Budget estimate (cap 1,200 credits, `format.budgetCredits`)
Prices: Studio's `COST` (sheet 20, painting 24 / 38, clip 70); sheet price checked with `openart_model_cost`
(GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20). One-take clip with an end frame: 70 for 5 s (quoted
for ragnarok 2026-12-13; to be re-quoted before the first clip spend here).

| Item | Count | Credits |
|---|---|---|
| Character sheets: skoll, hati (this run) | 2 x 20 | 40 |
| Fenris-wolf: sheet exists (ragnarok video), reused | 0 | 0 |
| Paintings 1-4, 7-9 (0 or 1 sheet reference; 0-figure paintings counted at 24) | 7 x 24 | 168 |
| Paintings 5-chase, 6-devour (two sheets: Skoll + Hati; the Sun described in full) | 2 x 38 | 76 |
| Transition clips, 9 x 5 s (every scene runs 5.9-8.2 s, so no 10 s clip) | 9 x 70 | 630 |
| Already in the ledger for fimbulwinter (OpenArt) | | 0 |
| **Total estimate** | | **914** |

Under the cap by 286. No trims. No `wear` anywhere in the plan, so no wardrobes or kit cards.

This run (owner's pick on the Art card): sheets for skoll and hati only. 40 credits, matching the owner's
confirmed estimate of about 40.

## Beats table (from `storyboards/fimbulwinter.storyboard.json`)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-winter | hook | frozen land, three storm walls, pale sun, longhouse, sledge haulers | none (people described in full) | | |
| 2-brothers | war-winters | two look-alike brothers fight by a burning steading, split shield boss, spilled silver | none (described in full) | | |
| 3-wise-woman | wise-woman | seeress on a rise over planted axes, swords, split shields, banners, wolf-prints | none (described in full) | | |
| 4-blizzard | fimbul | herdsman hauls a cow through a blizzard, girl clinging, dull sun | none (described in full) | | |
| 5-chase | chase | Skoll behind the Sun's car, Sun looks back in fear, Hati ahead after the Moon | Skoll, Hati, Sun | | skoll, hati (this run); Sun described in full |
| 6-devour | devour | black wolf swallows the sun, pale wolf the moon, stars fall as sparks | Skoll, Hati | | skoll, hati (this run) |
| 7-fetters | fetters | mountains topple, chain snaps, Fenris-wolf bursts loose | Fenris-wolf | | fenris-wolf (exists) |
| 8-horn | horn | Heimdall blows the Gjallarhorn at heaven's rim, the dead quake on the Hel-roads | none (described in full) | | |
| 9-har | har | Har in a winter hall points out the open door to painting 1's land | none (described in full) | | |

Characters: main figures Skoll and Hati (paintings 5 and 6, side by side in both: sheets). Recurring from the
series: the Fenris-wolf (7, existing sheet). One-painting figures described in full, no sheet: the Sun and her
horses Arvak and Alsvid, the brothers, the wise-woman, the herdsman and girl, Heimdall, Har and Ganglere.

## Research (step 3)
| Character | What the text says | Source |
|---|---|---|
| Skoll (Skol) | "two wolves. The one hight Skol, he runs after her; she fears him and he will one day overtake her" | [S1 1.5.6] |
| Skoll | "Skoll is the wolf that to Ironwood / Follows the glittering god" | [S3 4.39] |
| Hati (Hate) | "The other hight Hate, Hrodvitner's son; he bounds before her and wants to catch the moon, and so he will at last" | [S1 1.5.6] |
| Hati | "the son of Hrothvitnir, Hati, awaits / The burning bride of heaven" | [S3 4.39] |
| both | born of "a hag ... east of Midgard, in the forest called Jarnved (Ironwood) ... many giant sons, and all in wolf's likeness. Thence come these two wolves" | [S1 1.5.6-1.5.7] |

Not stated anywhere: colour, size, eyes, build. All looks below are **design choices**, taken from the plan's
brief (Skoll soot-black with ember-orange eyes; Hati bone-pale with cold blue-white eyes), and kept apart from the
Fenris-wolf (ash-grey with charcoal back, heavy ruff, ember eyes with flames). Version note (already in the plan):
the script names neither wolf as the sun's eater; [S3 4.39] could be read as Hati pursuing the Sun ("the burning
bride of heaven"), Snorri has Hati after the moon. The plan follows Snorri.

## Character sheets (step 4, 2026-12-14)
See `art/characters/skoll/skoll-sheet.md` and `art/characters/hati/hati-sheet.md`.

| Sheet | OpenArt history / resource | Credits | Verdict |
|---|---|---|---|
| `skoll-sheet-v1.png` | `fjyrk3msassQXDgi7Gl1` / `B9rQPich7Bm46hKEedRs` | 20 | all six views, one head / four legs / one tail; soot-black, ember-gold eyes, lean runner. Needs rim light in night paintings. |
| `hati-sheet-v1.png` | `ZnmtXS6q5Y7JBhUzjlNt` / `i5uRgFneh7aG9VnPeSs0` | 20 | all six views, one head / four legs / one tail; bone-white, ice-blue eyes, thick ruff. Shadows lean lavender. |

Run total: 40 credits (balance 11,185 before). No wardrobes (no `wear` in the plan). Fenris-wolf sheet reused.
Waiting for the owner's review at gate 2. No paintings made in this run.

## Scene paintings (2026-12-14, art run steps 5-7)
GPT Image 2.5 Flare, 9:16, 2k, medium, png. Prices quoted with `openart_model_cost`: text2image 10 (paintings with no
plan figure: 1, 2, 3, 4, 8, 9; no sheet needed, so the estimate's 24 dropped to 10), image2image with one sheet 24
(7-fetters), with two sheets 38 (5-chase, 6-devour). Planned 6 x 10 + 24 + 2 x 38 = **160**; owner's confirmed ~244.
OpenArt: Personal Project / folder `fimbulwinter`. STYLE block from `art/prompt-templates.md` with its light sentence
changed to the niche's ash-and-ember palette (as for ragnarok). Rounds: 1-4; 5, 7, 8, 9; 6.
Fact check (`scripts/sources/show.mjs`): prose-edda-anderson 1.16.1 (Fimbul-winter, three winters, war-winters,
brothers, Har and Ganglere), 1.5.5-1.5.6 (Sun drives Arvak and Alsvid; Skol runs after her, Hate bounds before her
for the moon), poetic-edda-bellows 1.44-1.46 (fetters burst; axe-time ... wolf-time; Heimdall blows, Hel-roads
quake). The briefs match; no brief changed, no plan update.

| Painting | Mode / reference | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| scene-1-hook-winter | text2image | dKlvNFtHNogS2dfVHQJb | aT5EoghRATq3ZukyvoWG | 10 | Hit for the loop, one miss. Large bone-white sun with a cold halo at the upper centre; snow driving in streaks; longhouse buried to the eaves with ember at the smoke-hole; two hooded haulers drag a loaded sledge toward the door; black rock in the foreground; bottom fifth only snow. Miss: the three storm-cloud walls don't come through (the sky reads as dark cliffs and storm, not three walls), and the sky is blue-grey rather than near-black. |
| scene-2-brothers | text2image | sCJtUnz41DlaJi3Ixnnq | JENVfmNrwIG0wagRO9VP | 10 | Hit. Two look-alike red-bearded men, sword raised over the head vs axe swung low, the moment before the blow, no blood; farmstead burning behind; small pairs fighting in the smoke; split shield with a lit iron boss in the lower middle (above the bottom fifth); burst purse, silver coins and rings in the mud. Faces read fierce more than grief-struck. |
| scene-3-wise-woman | text2image | nUjIHpfUVNNpbcsBFfKI | fP4YrYVjysMxUmtwgWbT | 10 | Hit. Gaunt old seeress on the rise, grey-white hair blown, black-fur-collared cloak, staff, arm flung out, mouth open, white clouded eyes; axes and swords planted in rows, split shields, tattered banners in the wind, a line of wolf-prints; ember horizon. The nearest split shield fills the bottom fifth (as the brief allows). |
| scene-4-blizzard | text2image | h3WKGlAdwwNwFbIjL4UL | zxjuVdgiAoNgGS5OOfgQ | 10 | Hit. Frost-bearded herdsman leaning into the storm, forearm over his eyes, hauling a shaggy cow by a rope in his hand; the hooded girl clings at his shoulder (looks more carried than clinging); icicles on the hall eaves, ember window slits, one torch at the gate; dull pale sun at the upper centre; bottom fifth drifts. The cow does not look lame; the hall door is not clearly barred. |
| scene-5-chase | i2i, skoll + hati sheets | 6w8KyrjDOUvvBr3VvlSx | 1c2vfCRfDl1zFfrGNo0t | 38 | Hit with flags. Both wolves on model and clearly apart (black Skoll with ember eyes and rim light, white Hati with ice-blue eyes), one head each; the Sun in a blazing car with a molten-gold wheel, two flame-maned horses. Flags: Skoll is close above her shoulder rather than a few lengths behind the car; Hati leaps above the horses howling at the Moon rather than running ahead after it; the Sun looks sideways in alarm, not back over her shoulder; the Moon is a realistic cratered moon cut by the right edge; the faces lean softer and more anime than the carved house style. |
| scene-6-devour | i2i, skoll + hati sheets | 5Imo20bj2WEB8K2yDt6X | SOejEpyIZnq1fimSnq3B | 38 | Partial. Hati (right) holds the grey moon in his jaws, on model; orange star-streaks fall everywhere; frozen land far below. Miss: Skoll's jaws are NOT around the sun: the glowing sun hangs just under his closed muzzle, so he reads as sniffing it, not devouring it, and its rim is not going dark. His legs are long and spidery. The clip brief ("Skoll's jaws close on the sun") can carry the bite, but the still shows the moment before it. |
| scene-7-fetters | i2i, fenris-wolf sheet | MUpGUo5xiUznwzwVOxpX | 7fMNzLoRCG6kBpYQiOyg | 24 | Hit. Wolf on model (ash-grey, charcoal ruff, ember eyes with fire-cracks), jaws open in a roar, front paws reaching toward the camera; a chain snaps in a burst of sparks on the left, another end flung right; broken links glowing in the rubble of the bottom fifth; a vast slab sliding off the mountain, uprooted pines tumbling, red-black sky. No collar. The cleft at the mountain's foot is not clear; nostril flames are not visible. |
| scene-8-horn | text2image | zCs3WO7sgbhPSSBIl66c | pmlY8Rq7xndtaVaMRc3w | 10 | Hit. Fair-haired, bearded Heimdall in silver mail and a dark-blue cloak on a cloud edge, blowing a huge gold-ringed horn in both hands; its dark bell at the upper right with rings of gold light rolling out; the dead cower with arms over their heads on winding grey roads below. The horn is nearly straight (asked curved), his head is level rather than thrown back, and the small dead figures reach into the bottom fifth. |
| scene-9-har | text2image | oxI3e6TGXSndLUUdMFdK | FIHB4ZZrKhOgBdgjzBSd | 10 | Hit. Timber hall with frosted beams, hearth fire, carved posts; old grey-bearded Har in a dark-blue fur-collared cloak points out of the open door, mouth open; the hooded asker in brown, back to the camera, hand on his knee; the doorway frames a pale sun with a halo over a ridge and drifts, snow blowing in. Har stands leaning on the carved seat's arm rather than sitting; the sun sits at the upper centre of the doorway (the loop clip will travel through it). |

Spent: 160 credits by the account balance (11,145 before, 10,985 after). No repaints, no plan changes. `scenes-contact.jpg` made.
Recommendation for gate 2: keep 1-5 and 7-9; 6-devour is the one to judge: keep it and let the clip carry the
bite, or repaint it as `scene-6-devour-v2` (38) asking for the sun held between Skoll's teeth with its rim going dark.
1-hook-winter could also be repainted (10) if the three cloud walls matter for the "three winters" count.

## Clips (2026-12-14, art run step 8: nine transition clips, one per painting)
Owner's run: one clip each for paintings 1-9, after gate 2. One take: PixVerse V6 (`pixverseV6`) image2video, 720p, 5 s, no
audio, `startFrame` = the painting's own resource, `endFrame` = the next painting's resource (9 loops to painting 1). No
`edits/` recipe exists in `art/videos/fimbulwinter/`, so the resources in the table above are exact for the files. Quoted
with `openart_model_cost` at these settings (start + end frame): **70 credits each, 9 x 70 = 630**, the owner's confirmed
~630. 10 s versions were not made (every scene runs 5.9-8.2 s). OpenArt: Personal Project / `fimbulwinter`.
Balance 10,985 before, 10,355 after (630 spent). Eight clips went in one round; the plan allows 8 videos at once, so the
ninth (9-har) was submitted when the first round finished (refused submission cost nothing).
**Length flag (one-take range 0.5x-1.2x):** every clip is 5.04 s. Scene length and playback speed: 1 hook 5.9 s (0.85x),
2 war-winters 7.3 s (0.69x), 3 wise-woman 7.3 s (0.69x), 4 fimbul 6.8 s (0.74x), 5 chase 8.2 s (0.61x), 6 devour 8.2 s
(0.61x), 7 fetters 6.8 s (0.74x), 8 horn 5.9 s (0.85x), 9 har 5.9 s (0.85x). All are inside the range.
**Lore flags:** lore: the Sun rides standing in her car, drawn by Arvak and Alsvid [S1 1.5.5], so in clip 5 the car moves
with the galloping horses and she stays in it. Every other prop behaves as an object: the sledge moves only as the haulers
pull it (1), the split shield and spilled silver stay put (2), planted axes, swords and split shields stay put (3), the cow
follows the herdsman's rope (4), the broken chain links lie where they fall (7), the horn moves only with Heimdall's hands
(8). Nobody is dead, asleep or unconscious; the dead on the Hel-roads (8) are alive enough to cower and quake [S2 1.46].

| Clip | History | Resource | End painting | Credits |
|---|---|---|---|---|
| clip-scene-1-hook-winter | aueKgROK9vw0OU2rxoYs | nIoS0SrsU3aEy4bD5wcS | scene-2-brothers | 70 |
| clip-scene-2-brothers | YfX6G6rOXX9i0dxv4K1Q | lFybYipbYBynh9wNnwUM | scene-3-wise-woman | 70 |
| clip-scene-3-wise-woman | XHMrXIwp4mcJQ3mPCC5N | cgsL0lSICsOKx3zgh08u | scene-4-blizzard | 70 |
| clip-scene-4-blizzard | sZ5OOJdn8mjpcrC8mASQ | gtHS72VovXODH2b9l4kj | scene-5-chase | 70 |
| clip-scene-5-chase | zU5upDJtvQad1OpgCBJC | NN7VeXXVCStKT7CDGyqa | scene-6-devour | 70 |
| clip-scene-6-devour | ao78WWLoJZSvUVbd3eA9 | 5YwnEbVwxyyGiTLibLVV | scene-7-fetters | 70 |
| clip-scene-7-fetters | mwTWe50EZp765LSEmS8j | 7ZNkSqKkkjZv8czJODkW | scene-8-horn | 70 |
| clip-scene-8-horn | yEcTzkbeygTyVpIMkZzc | zKQHhiaMxxcXl2PnV8CU | scene-9-har | 70 |
| clip-scene-9-har | jGffVwZdm5vp93GcEpOb | yJvaT7dzEM3mAlnw4cTw | scene-1-hook-winter (loop) | 70 |

Every prompt has the same shape: (1) the lore at that moment, two or three sentences (fact sheet + the scene's script line,
who is who, the emotion, where each key prop rests); (2) "Motion, in order" (cause before effect, every figure moving with
the whole body, wind/snow/fire/ember/cloud motion); (3) "Camera" (the plan's transition, ending "exactly on the second
picture", described in words, lower fifth calm); (4) the style line and what must not happen. The full prompts are the
`prompt` field of each history above (`openart_creation_get` returns them); their wording:

- **1-hook-winter:** lore: the Fimbul-winter, three winters with no summer between, snow from every quarter, no joy in the
  sun [S1 1.16.1]; bleak dread. Sledge moves only as the hooded haulers pull it; longhouse fixed. Motion: wind rises, snow
  streaks, smoke torn flat, haulers lean and drag, three cloud walls roll forward. Camera: tips down from the sun to the
  iron shield boss, which takes the sun's place; lands on painting 2.
- **2-brothers:** lore: before the Fimbul-winters come three winters of great wars, brothers slay each other for gain
  [S1 1.16.1]; the moment before the killing, no wound. Shield and silver stay put. Motion: sword meets axe in sparks; the
  axe-man staggers back; the swordsman, grief and fury, raises his blade again; fires, embers, thin snow. Camera: pulls up
  and back over the field to the seeress on her rise; lands on painting 3.
- **3-wise-woman:** lore: the Voluspo seeress foretells axe-time, sword-time, shields sundered, wind-time, wolf-time
  [S2 1.45]; dread and certainty. Planted weapons and split shields stay put. Motion: she flings out her arm and speaks; the
  wind rises, tearing hair, cloak, banners; snow lifts. Camera: climbs the slope and pushes into her pale eyes, which fill
  with whirling white; lands on painting 4.
- **4-blizzard:** lore: the Fimbul-winter itself, snow from every quarter, keen and piercing winds, no joy in the sun
  [S1 1.16.1]; endurance. Rope in the herdsman's hand, the cow follows; gate, fence, hall fixed. Motion: wind from both
  sides, he hauls on, the girl clings, icicles shiver, torch gutters. Camera: lifts through the storm to the dull sun, which
  swells and turns to the golden car of painting 5.
- **5-chase:** lore: Skoll runs after the Sun, who flees as if afraid; Hati bounds before her after the Moon [S1 1.5.6,
  S3 4.39]. **Lore: she rides standing in the car, which the horses Arvak and Alsvid draw [S1 1.5.5]**; the car moves only
  with them. Motion: Skoll surges at the rear wheel, she looks back and lashes the reins, the horses gallop faster, Hati
  leaps after the Moon. Camera: pulls back and rises to painting 6's dark sky.
- **6-devour:** lore: the wolf devours the sun, the other the moon, the stars are hurled from heaven [S1 1.16.5]. Motion:
  Skoll's jaws close on the sun and its light dies from the rim in; Hati's jaws close on the moon; stars rain as sparks.
  Camera: tips down following one falling star, which becomes the crack that splits a mountain's face; lands on painting 7.
- **7-fetters:** lore: the earth and mountains shake, trees torn up, mountains topple, every fetter snaps, the Fenris-wolf
  gets loose [S1 1.16.5]; the broken links lie where they fall. Motion: ground heaves, slab topples, last link snaps in
  sparks, the wolf lunges out, fire at his eyes. Camera: pulls back and up over the falling mountains to Heimdall on the
  cloud edge; lands on painting 8.
- **8-horn:** lore: Heimdall blows the Gjallarhorn loud, all on the Hel-roads quake [S2 1.46]; solemn dread. Horn moves only
  with his hands. Motion: he draws breath and lifts the horn, rings of pale gold light roll out, cloak and hair whip, the
  dead cower. Camera: pushes into the dark bell, which opens as the winter hall's doorway; lands on painting 9.
- **9-har:** lore: asked what is told of Ragnarok, Har answers that first comes the Fimbul-winter [S1 1.16.1]; hushed, grave.
  Har stays seated, the asker stays put. Motion: Har's arm lifts and points to the door, mouth moving; the asker leans in;
  hearth flames bend, snow blows in. Camera: rushes down the hall, through the door, rises to the pale sun and painting 1's
  ridge (the loop).

### Reviews (frames read from `clips/<name>-frames.jpg`; all 5.04 s, 121 frames; fetched with `fetch_clip.mjs`)
| Clip | Verdict |
|---|---|
| clip-scene-1-hook-winter | **Good.** Starts on painting 1 and ends on painting 2. Haulers lean into the wind and drag the sledge toward the longhouse, smoke torn flat, snow streaks; the camera drops from the sun to the ground and the iron boss replaces the sun, as briefed. The three cloud walls are not seen rolling (painting 1's miss, still true). Minor: at 3.8 s the brothers are very large and half-turned, a fast change; the boss and spilled silver settle exactly at the end. |
| clip-scene-2-brothers | **Good, one flag.** Starts on painting 2, ends on painting 3. The brothers swing and counter-swing with whole bodies, fire, sparks and small fighting pairs behind; the pull-up passes planted swords and an axe into the seeress on her rise. Flag: the blades meeting in sparks and the stagger are not clearly seen (the swordsman holds his blade level at 1.3 s, the axe is raised); at 2.5 s the shot is a blur of swords in snow, with the fire and fighters small behind. No wound, no gore. Two men throughout. |
| clip-scene-3-wise-woman | **Partial, flags.** Starts on painting 3 and ends on painting 4. Her arm is flung out, mouth open in the verse, hair, cloak and banners streaming, snow lifting; it pushes close to her face by 2.5 s. Flags: her eyes do not fill with whirling white (a burst of snow rises under her instead); the middle (3.8 s) shows a snowed hut with a man stepping out of a door, a different building from painting 4's hall, before it settles on painting 4. Planted weapons stay put. |
| clip-scene-4-blizzard | **Good, one flag.** Starts on painting 4 and ends on painting 5. The herdsman leans into the wind with his forearm over his eyes, hauls the cow by the rope, the girl bows at his shoulder; snow streams, the torch flares. The sun swells and turns into the golden Sun with her car (3.8 s), landing on the chase. Flags: at 2.5 s two sun discs overlap briefly; at 3.8 s two wolf shapes are already ghosted into the clouds beside the Sun. |
| clip-scene-5-chase | **Partial, flags.** Starts on painting 5 and ends on painting 6. Skoll surges behind the car, the horses gallop with flame manes, the Sun leans on the reins, Hati leaps; the car and its horses stay together. Flags: the Sun does not look back at the wolf (she faces forward in fear, hair streaming); Skoll's jaws never reach the wheel; at 2.5 s the Moon has turned into a large gold disc and the car is tiny; at 3.8 s the two wolves snarl nose to nose with a gold disc between them, then the camera lands on painting 6. |
| clip-scene-6-devour | **Good transition, the bite is half there.** Starts on painting 6 and ends on painting 7. Hati's jaws hold the moon, Skoll's open jaws hold the glowing sun with embers streaming; stars rain as sparks, converge to one streak, which becomes the burning crack that splits a mountain face (3.8 s), then the Fenris-wolf arrives exactly as painting 7. Flags: the sun's light does not die from the rim in (it blazes brighter between the teeth at 1.3 s), and the moon does not go dark; both wolves are the right colours with one head each. |
| clip-scene-7-fetters | **Partial, flags.** Starts on painting 7 and ends on painting 8. The wolf lunges toward the camera with fire at his eyes, jaws open, rubble and uprooted pines tumbling; chain links lie on the rocks. Flags: the last link's snap is not seen (the chain is already broken in the first frame); the pull-back "over the falling mountains" is not shown: between 2.5 s and 3.8 s the shot changes to Heimdall on his cloud edge (a quick dissolve rather than a travel). One wolf, one head. |
| clip-scene-8-horn | **Partial, flags.** Starts on painting 8 and ends on painting 9. The horn is already at his lips in painting 8, so "draws breath and lifts the horn" is skipped; the rings roll out, cloak and hair stream, the dead on the roads cower; the bell flares white at 2.5 s. Flags: the bell does not open into a doorway: the shot changes to the winter hall between 2.5 s and 3.8 s (a cut under the white flare); at 3.8 s a second seated figure sits at the far left of the hall, gone by the end. Ends on painting 9. |
| clip-scene-9-har | **Good (the loop works).** Starts on painting 9 and ends on painting 1. Har points at the open door, mouth moving, leaning toward the asker; hearth flames bend, snow blows across the threshold; the camera rushes down the hall, through the doors (snow bursting round them) and out over the drifts and a rock to painting 1's ridge, longhouse and haulers, with the pale sun at the upper centre. Har stays seated. Minor: the final frame is close to painting 1 but the three cloud walls read as dark cliffs, as in the painting. |

Recommendation for gate 3: keep 1, 2, 4, 6, 9 (the clearest). Redo only if the owner wants more: 3 (eyes do not whirl
white, hut in the middle), 5 (the Sun never looks back; the Moon turns gold), 7 (the chain snap is not shown), 8 (the bell
does not open into a doorway). Each redo is 70 credits as `-v2`, within the 1,200-credit cap (this video so far: 40 + 160 +
630 = 830). No plan changes: no painting was repainted.
- 2026-12-14 clip clip-scene-1-hook-winter: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/0956a6b8-14ec-45b0-b5a8-deb4cfb46601_seed2107083122_1797276173160_f953e925.mp4 — 5.042s, 121 frames, 8.2 MB
- 2026-12-14 clip clip-scene-2-brothers: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/95ac6d1e-c95b-4ce1-83e9-db40e9bd46f1_seed797517611_1797276184410_c33380b2.mp4 — 5.042s, 121 frames, 9.9 MB
- 2026-12-14 clip clip-scene-3-wise-woman: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/2d0a0764-d641-4d29-aa65-396b93a5e65a_seed2086931229_1797276196117_9f6ec3ed.mp4 — 5.042s, 121 frames, 8.6 MB
- 2026-12-14 clip clip-scene-4-blizzard: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/d1ed99eb-fdb2-4fa9-9ae9-d9063ff1f464_seed2088329709_1797276198279_bd17d962.mp4 — 5.042s, 121 frames, 9.1 MB
- 2026-12-14 clip clip-scene-5-chase: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/5361cb42-b9fc-4458-8ecf-10a7e3f8d82d_seed381229163_1797276197742_657a8263.mp4 — 5.042s, 121 frames, 9.3 MB
- 2026-12-14 clip clip-scene-6-devour: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/9ba3683b-f54b-48ff-8691-2bb2a77b1b21_seed687036665_1797276209187_eb400c6b.mp4 — 5.042s, 121 frames, 9.7 MB
- 2026-12-14 clip clip-scene-7-fetters: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a8c9d279-1ea5-4c57-ba09-ef0f98def09d_seed1243327752_1797276214449_c49df92f.mp4 — 5.042s, 121 frames, 9.7 MB
- 2026-12-14 clip clip-scene-8-horn: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/28174481-3a9e-4db8-82a7-ae23589ced30_seed98500219_1797276219672_a9c5f93e.mp4 — 5.042s, 121 frames, 9.8 MB
- 2026-12-14 clip clip-scene-9-har: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/f9d5ba5c-3b4f-460b-9626-27c2bdc26b17_seed952957869_1797276339083_47602c5c.mp4 — 5.042s, 121 frames, 8.1 MB
