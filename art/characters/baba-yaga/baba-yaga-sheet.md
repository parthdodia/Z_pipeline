# Baba Yaga: neutral character sheet (template 1a) + wardrobe

The main character of the baba-yaga video (slavic niche): in plan paintings 1-hook-mortar, 3-meet-witch, 5-price-grains,
7-riders-hands, 8-hands-blessing, 9-skull-given. The owner asked for a sheet and a wardrobe (Art card, 2026-12-06), so
the sheet is neutral and her outfits and props come from `wardrobe/` (hut: ash homespun dress, sacking apron, moss
headscarf; ride: hooded moss cloak, ash felt over-robe, rope girdle with bones; shared: iron mortar, pestle, broom).

## Generation
- 2026-12-06, GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20 credits.
- OpenArt: Personal Project / `baba-yaga`, history `S1nMGXW5eZ5pnLKC8Z5J`, resource `0RHXHdBliDp2y53n2vBf`.
- Template 1a. CHARACTER part: exactly one head, two arms, two legs; a very old woman, tall and gaunt, all sharp
  angles, long bony arms and knobbly fingers, thin bony shins, big bare bony feet; pale ashen skin with a faint
  grey-green cast, deeply lined; narrow skull-like face, sunken cheeks, jutting chin, thin wide mouth with a few long
  crooked teeth, jaw clenched as if grinding her teeth; a very long hooked nose of dark grey iron with rust spots; small
  deep-set pale yellow-green eyes; long wild dishevelled iron-grey and dirty-white hair in matted ropes. Base: plain
  long-sleeved ankle-length shift of undyed grey-brown sacking, thin cord, bare feet; no headscarf, cloak, apron,
  jewellery, bones, broom or pestle; empty hands. Full prompt in the OpenArt history.

## What the text says
| Detail | Source |
|---|---|
| arrives "riding in a great iron mortar and driving it with the pestle", sweeping her trail with a broom | [S1 the witch arrives] |
| "bony legs"; she grinds her teeth | [S1 the witch arrives] (dossier Characters) |
| "a tall, gaunt hag, with dishevelled hair", a long iron nose; "the Bony-shanks" | [S2 pp. 147-148] |
| she threatens to eat Vasilissa; Ralston: she "generally kills people in order to eat them" | [S1 the tasks; S2 p. 155] |
Not stated: her clothes, the colour of her hair, skin or eyes, her teeth's look, her age in years.

## Design choices (owner to judge)
- Pale ashen skin with a grey-green cast, yellow-green eyes, crooked teeth: mine.
- Iron nose drawn as a long hooked beak of dark iron (Ralston gives "a long iron nose"; the hook and rust are mine). It
  reads clearly as metal in the profiles.
- Hair iron-grey and dirty white, matted ropes (Ralston: "dishevelled"; the colour is mine).
- Base shift grey-brown sacking: only a base; it must not appear in paintings.
- Kept apart from everyone: Vasilissa is a fair, rosy young girl with a honey-brown braid in blue and cream; the
  stepfamily wear wine, mustard, black and plum with dark or red hair; Baba Yaga alone is grey, gaunt and old.

## Result v1
- File `baba-yaga-sheet-v1.png` (3584x2016) + `baba-yaga-sheet-v1-preview.jpg`.
- Hits: layout as asked (four full bodies, two faces, nothing cropped, no text); view 3 faces left, view 4 right, the
  close-up profile faces left; one head, two arms; very tall, gaunt and bony, bony bare feet; the iron nose reads as
  metal; clenched crooked teeth; wild matted grey hair from the back; plain shift with a cord; empty hands.
- Notes: the shift's sleeves are wide and bell-shaped rather than plain; the hair is pale grey-beige more than
  iron-grey. The front close-up's nose is shorter than in the profiles.
- Status: **waiting for the owner's approval** (sheet and wardrobe).

## Wardrobe v1
- `wardrobe/baba-yaga-wardrobe-v1.png` (+ preview), 20 credits, history `Cm481kSXgTqnLGvR2wPs`, resource
  `xbBocBwOIXt7R5JTNCNA`.
- 9 items, two sets (hut, ride) + 3 shared props, tagged in `wardrobe/wardrobe.json` with sources.
- Cut: the default cut (`cut-v1`) joined the hooded cloak, the mortar and a sliver of the pestle into one piece, because
  the cloak's hem nearly touches the mortar on the sheet. Re-cut with `--gap 4` (`cut-v2`): 9 separate pieces, used
  for the named items. The cloak crop still shows a small corner of the mortar's rim, and the mortar crop a tiny sliver
  of the cloak's hem (crop overlap, not joined shapes).
- Notes: the iron mortar is drawn as a banded, slightly flared iron vessel; it can read as a large bucket, so scene
  prompts should say "a great iron mortar she rides in, standing in it waist-deep". No skulls, fire, gold or blue.
