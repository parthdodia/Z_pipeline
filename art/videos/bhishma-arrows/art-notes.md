# bhishma-arrows: art notes

## Estimate (budget cap 1,200 credits; ledger: no OpenArt spend before this run)
| Item | Count | Credits |
|---|---|---|
| Character sheet: Bhishma (neutral, template 1a) | 1 | 20 |
| Other character sheets (Santanu, fisherman chief, Devavrata, Sikhandin): not ordered in this run | 0 now | (up to 80 if the owner orders them) |
| Wardrobe sheet (`wardrobe.make` is empty: every item is in the library) | 0 | 0 |
| Location sheets (`locations.make` is empty: hindu/kurukshetra is filed) | 0 | 0 |
| Paintings: 1 (1 ref) 24, 2 (2 refs) 38, 3 (2 refs) 38, 4 (3 refs) ~52, 5 (1 ref) 24, 6 (1 ref) 24 | 6 | ~200 |
| Transition board (part K) | 1 | ~22 |
| Clips: one Vivix image2video clip per painting (part L), ~70 each | 6 | ~420 |
| **Total** | | **~662**, under the cap; no trims |

## Beats (from the plan)
| id | scene | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-face | hook | opener: Bhishma's face close on the bed of arrows, pillow of three shafts, looking at the sky | Bhishma | hindu/cuirass-bronze-scale, hindu/dhoti-ivory-silk | bhishma (this run) |
| 2-demand | demand | river landing: Santanu turns away grieving, the fisherman chief insists | Santanu, fisherman chief | hindu/royal-dhoti, hindu/royal-upper-cloth; hindu/dhoti-ash-grey-short, hindu/upper-cloth-undyed | the-fisherman-chief v1; Santanu none |
| 3-oath | oath | crane-down into the pavilion: Devavrata swears, petals rain, the chief rejoices | Devavrata, fisherman chief | hindu/dhoti-white-silk, hindu/upper-cloth-cream-silk; as above | the-fisherman-chief v1; Devavrata none (see note) |
| 4-arrows | arrows | low angle, hero move: Bhishma smiles in his car, bow cut, Sikhandin in front, Arjuna behind | Bhishma, Arjuna, Sikhandin | bronze-scale, ivory dhoti, hindu/bow-black-horn; Arjuna gold-lamellar, indigo dhoti, armlet, bow-and-quiver; Sikhandin iron-riveted, cream dhoti, bow-ash-wood | bhishma (this run), arjuna (existing v1), sikhandin none |
| 5-bed | sun | overhead: Bhishma on the bed of arrows, swans fly south | Bhishma | bronze-scale, ivory dhoti | bhishma |
| 6-breath | hour | dawn: life-breath rises from his crown, mourners in a ring | Bhishma | bronze-scale, ivory dhoti | bhishma |

Characters: main **Bhishma** (1, 4, 5, 6; young as Devavrata in 3). Recurring: **the fisherman chief** (2, 3). One-off:
Santanu (2), Arjuna (4, sheet exists: `art/characters/arjuna/arjuna-sheet-v1.png`), Sikhandin (4).

**Not made in this run (the owner ordered sheets for Bhishma only):** Santanu, the fisherman chief (recurs in 2 and 3),
Devavrata and Sikhandin have no sheets. Their paintings can describe them in words (cheaper), or the owner can order
sheets. Devavrata is Bhishma about sixty years younger: the old man's sheet will not serve as his reference (white beard,
age); a young sheet (about 20, clean-shaven, black topknot, the same nose, brow and jaw) would keep the likeness.

## Research (fact sheet, Ganguli S1)
- Bhishma (Devavrata): son of Ganga and Santanu, first of all wielders of weapons; laughs at soft pillows, refuses
  surgeons [S1 1.100.20, 6.121.7, 6.122.5]. Not stated: his age, face, hair, armour or colours.

## Wardrobe and locations
Every `wear` item is already in the library (checked: hindu/cuirass-bronze-scale, hindu/dhoti-ivory-silk,
hindu/bow-black-horn). `wardrobe.make` and `locations.make` are empty: no wardrobe or location sheet, nothing filed.

## Log
- 2026-12-24, sheets run. OpenArt Personal Project / folder bhishma-arrows (created this run).
  Bhishma neutral sheet: GPT Image 2.5 Flare text2image 16:9 4k medium png, 20 credits, history `BvS5a10mH7Joz9O6pKpP`.
  Prompt in `art/characters/bhishma/bhishma-sheet.md`. Resource `xKVvNFMzAayoYBhwGlQx`, saved as
  `art/characters/bhishma/bhishma-sheet-v1.png` (+ `-preview.jpg`). Verdict: all six views present and matching;
  beard a little shorter on the full bodies than in the close-ups; usable. Balance 1,536 -> 1,516 (20 spent).
- 2026-12-24, sheets run (owner ordered: the fisherman chief only). Fisherman chief neutral sheet (template 1a; he is
  dressed only from the library: hindu/dhoti-ash-grey-short, hindu/upper-cloth-undyed, so no wardrobe sheet): GPT Image
  2.5 Flare text2image 16:9 4k medium png, 20 credits (quoted first), history `4mKCvSxxd4fLnaa7AkD1`, resource
  `HwQ3lSNiloRwMYRbHFIY`, saved as `art/characters/the-fisherman-chief/the-fisherman-chief-sheet-v1.png`
  (+ `-preview.jpg`); prompt and design choices in `the-fisherman-chief-sheet.md`. Verdict: all six views present and
  matching; skin reads a little lighter (ochre-brown) than asked under the warm key; usable. Balance 1,516 -> 1,496
  (20 spent). `wardrobe.make` and `locations.make` still empty: nothing filed. Still without sheets: Santanu,
  Devavrata, Sikhandin (not ordered).
- 2026-12-24, paintings run (step 2). OpenArt Personal Project / folder bhishma-arrows. GPT Image 2.5 Flare
  image2image 9:16 2k medium png, 1 image each, references uploaded once and reused. Every prompt is in
  `art/videos/bhishma-arrows/prompts/paintings.json` (used exactly as written). Balance 1,496 -> 1,344 (152 spent; the
  quote was 19 per 1-reference and 27 per 2-reference painting = 138, the account charged 14 more than quoted).
  Contact sheet: `art/videos/bhishma-arrows/scenes-contact.jpg`. No painting repainted.
  | id | file | history ID | resource | verdict |
  |---|---|---|---|---|
  | 1-hook-face | scene-1-hook-face.png | `ZHvMiroGVnVP6YssBtKA` | `5tb0y0VJE4GnnHQni1Cx` | Good. Face matches the sheet, eyes open in the upper third, 2 shafts upright in the cuirass, pillow of shafts, middle band calm. One far banner reads as one patch of red (asked 2). Painterly, not the flat angular planes. |
  | 2-demand | scene-2-demand.png | `NU4G4C7S4FJ0HTL2TTx0` | `zzgE1KW4CL8yvsIa4qED` | Good. Chief matches his sheet, Santanu clearly lighter and taller, gestures as briefed, 3 boats, hut, car with charioteer, tiny rower. Chief's left arm opens out rather than pointing back at the boats. |
  | 3-oath | scene-3-oath.png | `x660R9NI5wR33iZLyrWL` | `9PCji0jmu4CtVfFtIUPc` | Usable, check. Raised right hand, left on heart, chief flung wide on the seat, petals fall from above. Only 2 of the 4 posts show; the elders count about 7, not 6; Devavrata looks up at the sky, not at the chief; the view is high but not steep; the chief is bare-chested and very muscular. |
  | 4-arrows | scene-4-arrows.png | `nVfkZPzJMpwrFrlz3o5z` | `HTgaGvdrlaTh7ubdYNTF` | Strongest likeness work, with flaws. Bhishma smiling, 3 arrows in the cuirass, bow in two pieces, hand on the rail, ape banner, 2 white horses. Sikhandin has a quiver (asked none); Arjuna reads about 20, not 40, and holds his bow up, the arrows come from off the left edge, only 4-5 shown (9 asked) and not from his bow; the cars read like stone towers; Bhishma's head is near the top edge, little sky for the label; no empty standard pole. |
  | 5-bed | scene-5-bed.png | `rZETToy4mwAt2SxAxheK` | `8oMY9C2LcAi4ow1bndP1` | Good. True top-down, head to upper left, 2 overturned cars, 3 banners, low sun glow lower left, swans in one line with shadows. Only 2 dead warriors and about 5 standing kings (asked 3 and 6); the 2 shafts in the chest are hard to see; the swans' line runs left to lower right, not clearly to the lower left. |
  | 6-breath | scene-6-breath.png | `A41Hmpquh2P1SEX5HpVP` | `L3SFIg3wbOyVT00ppo8L` | Good. Eyes closed, no shafts in the body, pillow of 3, 3 fire bowls, 2 banners, one line of light from the crown rising off the top, sun at left. About 8 mourners in a line, not 10 in a ring; his feet are cut off at the lower right; the face is small for a push. |

## Repaint: the bed of arrows (2026-12-24, in chat; owner)
- **Why:** the first briefs put Bhishma on a separate fan of shafts planted in the earth, with only 2-3 arrows in
  him. The text: "not in Bhishma's body space of even two fingers' breadth that was not pierced with arrows ...
  Pierced all over with arrows, his body touched not the ground" (6.120.18-19): the arrows through him are the bed.
  At the end "the entire body of Bhishma became shaftless" (13.168.1). The owner: an assumption that cost credits;
  new rule "Facts first, never assume a scene" (CLAUDE.md, storyboard and art skills).
- Plans updated first (`edits/plan-1-hook-face.json`, `plan-5-bed.json`, `plan-6-breath.json`, studio-tool
  plan-update). Prompts appended to `prompts/paintings.json` (v2 entries; old file kept as `paintings.v1-backup.json`).
  Same settings as the first run, same references (Bhishma kit card, Kurukshetra sheet). 101 credits in all.

| file | history | resource | verdict |
|---|---|---|---|
| scene-1-hook-face-v2.png | `tj86h8qknIzuV9wfXZIK` | `ME36Ls3s2y6wOpqpF9vf` | Good. About 10 fletched shafts stand out of his chest and shoulders, their shafts run on under him into the earth, a gap of shadow under his back. The pillow of three shafts is not visible (the head looks raised by the shafts). Face matches v1. |
| scene-5-bed-v2.png | `koq3DiMqgm19hfccC2r1` | `E6J7A8fm7WxvBiJj7xXt` | Good. His body is pierced all over and raised on the shafts, with its own shadow on the earth; no separate ring. Soldiers bare-headed or in turbans; banners plain, sun disc, lotus (no eagle). The swans fly to the lower right, not the lower left. |
| scene-6-breath-v2.png | `MSziDmbRO9uV4ElX2djO` | `vBNYklZ8aW8Qqv7bYr0K` | Good. Shafts lie loose and scattered, 3 still sliding out at his legs, the pillow of shafts under his head, light from the crown, sun at left. 9 mourners, not 10; he rests on the earth (a design choice). |
| scene-4-arrows-v2.png | `TBqTB23bbjzz9vMYGjNl` | `KJAHPR6bQ6yrGCUKkDFc` | Edit from v1 (`resource:HTgaGvdrlaTh7ubdYNTF`): only Arjuna's face changed, now grim and set; everything else unchanged. |
