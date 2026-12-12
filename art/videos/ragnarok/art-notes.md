# Art notes: ragnarok (gods-doomsday, v3.0, one take)

## Budget estimate (cap 1,200 credits, `format.budgetCredits`)
Prices: Studio's `COST` (sheet 20, painting 24 / 38, clip 70); sheet price checked with `openart_model_cost`
(GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20). Clip prices with an end frame are NOT quoted yet
(the one-take rule asks for an `openart_model_cost` quote before the first clip spend).

| Item | Count | Credits |
|---|---|---|
| Character sheets: fenris-wolf, surt, odin (this run) | 3 x 20 | 60 |
| Thor: sheet + wardrobe exist (sleipnir video); all five `wear` items exist | 0 | 0 |
| Paintings 1-9 (each has 0 or 1 sheet/kit reference; 0-figure paintings counted at 24 too) | 9 x 24 | 216 |
| Transition clips: 5 s for 1, 3, 4, 5, 6; 10 s likely for 2, 7, 8, 9 (scenes 10.9-12.7 s), est. 140 each | 5 x 70 + 4 x 140 | 910 |
| Already in the ledger for ragnarok (OpenArt) | | 0 |
| **Total estimate** | | **1,186** |

Under the cap, but only by 14. No trims made. If the end-frame clip quote comes in above 70 / 140, the trim
order (one-take) is: 10 s clips down to 5 s where the run allows (0.5x-1.2x), then drop the loop clip only.

This run (owner's pick on the Art card): sheets for fenris-wolf, surt, odin only. 60 credits, matching the
owner's confirmed estimate of about 60.

## Beats table (from `storyboards/ragnarok.storyboard.json`)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-wolves | hook | two unnamed wolves swallow sun and moon, stars falling, ridge shaking | none (wolves described in full) | | |
| 2-fetters | fetters | Fenris-wolf loose on a shattered hill, broken chain, sea floods in, Midgard-serpent rears | Fenris-wolf | | fenris-wolf (this run) |
| 3-jaws | jaws | wolf's jaws from earth to heaven, fire from eyes and nostrils | Fenris-wolf | | fenris-wolf (this run) |
| 4-surt | heaven | heaven split, Surt rides out in fire, sword brighter than the sun | Surt | | surt (this run) |
| 5-vigrid | vigrid | Loki leads frost-giants and Hel's people; Odin rides first, golden helmet, Gungner | Odin | | odin (this run) |
| 6-thor | thor | serpent dead on the shore, Thor nine paces on, sinking; Loki and Heimdal fall | Thor | tunic-dark-red, belt-megingjord, mjolnir, gauntlet-iron-1, gauntlet-iron-2 | thor (exists) + wardrobe (exists) |
| 7-vidar | vidar | Vidar tears the wolf's jaws apart, gleam of Odin's helmet, Gungner in the ash | Fenris-wolf | | fenris-wolf (this run); Vidar described in full |
| 8-fire | fire | Surt flings fire over the earth, black sun, earth sinking | Surt | | surt (this run) |
| 9-green | green | green earth risen, Lif and Lifthraser step out of the grove at dawn | none (described in full) | | |

Characters: main character the Fenris-wolf (paintings 2, 3, 7); recurring Surt (4, 8); one-painting figures with a
sheet Odin (5, sheet asked for by the owner) and Thor (6, existing). Described in full, no sheet: the two
sun/moon wolves, the Midgard-serpent, Loki, the frost-giants and Hel's people, Heimdal, Vidar, the sons of
Muspel, Lif and Lifthraser.

## Research (fact sheet `ideas/gods-doomsday/ragnarok.sources.md`, Characters)
- **Fenris-wolf**: breaks loose; jaws from earth to heaven, fire from eyes and nostrils; swallows Odin; killed by
  Vidar [S1 1.16.6, 1.16.10]. Not stated: colour, fur, size in numbers (design choices).
- **Surt**: leader of the sons of Muspel, fire before and behind him, a sword brighter than the sun; burns the
  world [S1 1.16.7, 1.16.10]; the poem: "the sun of the battle-gods shone from his sword" [S2 1.52]. Not stated:
  face, body, size, clothes (design choices).
- **Odin**: rides first in a golden helmet and bright mail (byrnie), with his spear Gungner; swallowed by the wolf
  [S1 1.16.9-1.16.10]. Not stated in the fact sheet: face, age, beard, horse.
  - Flag: the Prose Edda elsewhere says Odin left one of his eyes as a pledge at Mimer's well
    (prose-edda-anderson 1.6.9-1.7.1, checked with `scripts/sources/search.mjs`). The plan's brief for
    5-vigrid paints him without an eye-patch because the fact sheet does not mention the eye, so the sheet
    follows the plan (two eyes, no patch). Say if you want the lost eye shown; it would be a sheet edit.

## Character sheets (this run)
All three: GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png, 20 credits each, template 1 (new 2026-12-12
layout: four full bodies + two face close-ups). Not neutral sheets: none of the three is dressed with `wear` in
the plan. OpenArt: Personal Project / folder `ragnarok`. Details per sheet in `art/characters/<name>/<name>-sheet.md`.

| Character | File | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| fenris-wolf | `art/characters/fenris-wolf/fenris-wolf-sheet-v1.png` | HiUNFFXYLus4HypWUQ5q | jAxuZdnBtT94VozgUo93 | 20 | all six views, one head/four legs, no chain; fur leans brown-grey, nostril flames faint |
| surt | `art/characters/surt/surt-sheet-v1.png` | Sde1mv1ZHx9Pjm5kSlMM | WChnq5Ze63YcV2Zoi2LM | 20 | all six views, sword in right hand throughout; flame beard reads a little like ginger hair |
| odin | `art/characters/odin/odin-sheet-v1.png` | exdkP3WP0zZr5U0KZXKW | YgsehcaFnpiz7pvbBXWX | 20 | all six views, golden helmet, bright mail, Gungner; two eyes (plan), mail lilac in the shadows |

Spent this run: 60 credits (balance 12,059 before). No wardrobes: no figure in this run is dressed with `wear`.

Open points for gate 2:
- Painting 1-hook-wolves plans its two unnamed wolves "ash-grey and black", the same as the Fenris-wolf sheet. A
  different fur for them (soot-black, bone-pale) would keep the hook from reading as the Fenris-wolf.
- Odin's lost eye (Prose Edda 1.6.9-1.7.1) is not shown, following the plan; say if you want it.
- Still to make for this video (not in this run, owner's choice): nothing else needs a sheet. Thor's sheet and the
  five wardrobe items in 6-thor's `wear` already exist (sleipnir video, still waiting for the owner's approval there).
