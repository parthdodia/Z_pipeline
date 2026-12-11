# Mokosh: neutral character sheet (template 1a) + wardrobe

Main figure of the mokosh video (slavic niche). The plan shows her only as her **carved wooden idol**, the last and slenderest
of the six on the Kiev hill (paintings 1-hook-hill, 3-idols, 4-goddess, 10-hill-habit). So the sheet is the idol, not a
living goddess. The owner asked for a sheet and a full wardrobe (Art card, 2026-12-10), so the idol is bare (neutral)
and her dressings are in `wardrobe/`.

## Generation
- 2026-12-10, GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20 credits.
- OpenArt: Personal Project / `mokosh`, history `6AaDvJbjkjQWmKdFQ4kh`, resource `AtQjSNj7EKueG9SICbOn`.
- First try (history `88GiaPjXRFk7PDCBxrdX`) was refused by the model's safety filter (flagged "sexual", a false
  positive on "bare and undressed" + "a woman's figure"); not charged. Reworded as a "prop model sheet" of a "wooden
  statue" in a "long, loose, plain carved floor-length robe with high neck and long sleeves".
- Prompt (CHARACTER part): carved from one tall narrow trunk of pale weathered lime wood, silver-grey and honey grain,
  long cracks; slender column-like woman's figure in a plain carved robe; elongated oval head with a SMOOTH BLANK FACE (no
  eyes, nose or mouth); one long thick carved plaited braid down the back; exactly one head, two carved arms flat at the
  sides; no crown, headdress, jewellery, paint, metal, silver or gold, nothing held; must not look like the dark, broad
  male idols (no silver head, no moustache). Full prompt in the OpenArt history.

## What the text says
| Detail | Source |
|---|---|
| Mokosh is a name in the list of idols Vladimir set on the hill outside the palace courtyard, the last one | [S1 6488] (story 2, 4) |
| the only female deity named in that pantheon | [S3] (story 8) |
| the Chronicle gives her no look, no domain, no story | [S1 6488] (story 5) |
| only Perun is described: wood, silver head, gold moustache | [S1 6488] (story 3) |
Not stated: anything about her idol (material, size, shape, braid, face). The library has no Slavic texts to read further.

## Design choices (owner to judge)
- An idol carved in wood: the Chronicle says only Perun's idol was "of wood"; hers is assumed to match (the plan's choice).
- Pale weathered lime wood, against the plan's "plain dark wood" for the four others and Perun's silver head: so she is
  told apart at a glance and sits at the end of the row as the plan asks ("slender", "narrower", "gold rim light").
- The blank face (no source gives her a look: "she has no look", plan 1), the long carved braid (the plan's choice), the
  high-necked plain robe, the squared post on a mound of earth.

## Result v1
- File `mokosh-sheet-v1.png` (3584x2016) + `mokosh-sheet-v1-preview.jpg`.
- Hits: four full-length views (front, back, profile left, profile right) and two head close-ups; one head, two arms,
  empty hands; smooth blank face in every view; the long braid clear in the back and both profiles; pale cracked lime wood;
  no crown, jewellery, metal or paint; nothing cropped; no text. Matches the house style (planar, dry-brush, golden key
  light, violet shadows).
- Notes: carved hair also falls over both shoulders at the front, not only a braid at the back; the figure reads as a
  tall statue on a short post. Size against the male idols is set per painting.
- Status: **waiting for the owner's review** (pre-step of gate 2).

## Wardrobe v1
- `wardrobe/mokosh-wardrobe-v1.png` (+ preview), 20 credits, history `1mrSZcQXIkwoUD9rolL0`, resource
  `S8n5ubRl4GeoCISiGJqH`.
- An idol's dressings and offerings, not a person's clothes. 9 pieces, two sets + shared, tagged in `wardrobe/wardrobe.json`:
  feast (towel-embroidered, wreath-rye-cornflower, sash-red-white); flax (veil-linen, garland-flax-hanks,
  girdle-flax-cord); shared (spindle, distaff, bowl-grain). **Every item is a design choice**: the sources give her no
  attributes. The flax set and the spindle and distaff rest on Gimbutas's reading (name linked to spinning and plaiting,
  [S3] story 11), a scholar's reconstruction, not a source.
- Cut: default, all 9 separate; the spindle crop has a small speck of a neighbour at its top right, the distaff crop
  specks along its top edge.
- **Flag:** the plan gives her no `wear` (`{}`) and its briefs say "no crown, no jewellery, nothing in her hands"; the
  script's notes ban "regalia the dossier does not support". So the wardrobe is not used by any planned painting. Dressing
  the idol (e.g. a feast towel on her in painting 5) would be a plan change the owner decides, and would put on screen
  something no source says.
