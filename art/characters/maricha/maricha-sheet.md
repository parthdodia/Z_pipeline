# Maricha: character sheet (template 1, his look for the paintings)

The fiend of vishvamitra-asks-rama (plan paintings 3-rite-demons and 8-arrows). The owner asked for a sheet and no
wardrobe (Art card, 2026-12-02), and the plan gives him no `wear`, so the sheet shows his look as painted.

## Generation
- 2026-12-02, GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20 credits.
- OpenArt: Personal Project / `vishvamitra-asks-rama`, history `wYWfhuMrYiW2ppxy4P8S`, resource `ghPTPWnjQ0aPwTKRCOil`.
- CHARACTER part: tall, lean, long-limbed, sinewy demon, exactly one head, two arms, two legs, short dark claws on
  hands and feet. Dark storm-cloud grey skin with a cold green tinge. Gaunt angular face, long jaw, sunken cheeks,
  hooked nose, pointed ears, narrow glaring yellow eyes, sneer with two short lower tusks. Huge wild mane of smoky
  black hair with grey-green streaks. No beard, no crown. Thick plain gold rings on both upper arms and both
  forearms (his only ornaments). Ragged knee-length charcoal-black wrap, tattered smoke-grey sash knotted at the hip,
  frayed ends trailing like smoke. Empty hands. "He must NOT have blue, brown, golden or human skin colour, matted
  hair coiled on top of the head, a beard, a sacred thread, a crown, ... he must look nothing like a sage or a
  prince." Full prompt in the OpenArt history.

## What the text says
| Detail | Source |
|---|---|
| shape-changing fiend, "valiant and instructed well", sent by Ravana | [S1 1.21.1, 1.22.3] |
| throws bleeding flesh, sheds gore over the altar | [S1 1.21.1-1.21.2] |
| "Márícha, Rover of the Night" rushes down with Subahu and their train | [S1 1.32.2] |
| "I, like a cloud which tempest brings, My arms adorned with golden rings" | [S1 3.38.6] (his own later account) |
| "Raising my murderous axe on high" | [S1 3.38.7] (his own later account) |
| struck by Rama's arrow, hurled a hundred leagues into the ocean, alive | [S1 1.32.3, 3.38.7] |
Not stated: his face, colours or size (dossier).

## Design choices (owner to judge)
- Storm-cloud grey-green skin and the wild cloud-like mane: from "like a cloud which tempest brings" [S1 3.38.6] and
  the plan's brief ("lean, grey-green, wild-haired, gold rings on their arms"); the exact colours, tusks, pointed
  ears, claws and yellow eyes are mine.
- Gold arm rings: from the text [S1 3.38.6].
- **No axe on the sheet:** the axe is only in his Book 3 memory [S1 3.38.7]; Book 1 (this video's telling) has the
  fiends throwing flesh and blood from the sky, and the plan's briefs give him no weapon. A scene prompt can add it
  if the owner wants.
- Kept apart from everyone in the video: no human skin colour, no matted coil, no beard, no thread or crown.
  Subahu (no sheet in this run) must be told apart from him in the prompts (e.g. a different skin and hair colour).

## Result v1
- File `maricha-sheet-v1.png` (3584x2016) + `maricha-sheet-v1-preview.jpg`.
- Hits: layout as asked (four full bodies, two faces, nothing cropped, no text); view 3 faces left, view 4 right,
  the close-up profile faces left; one head, two arms; grey-green skin, yellow eyes, pointed ears, lower tusks, wild
  smoky mane with grey-green streaks; exactly four gold arm rings; ragged black wrap and smoke-grey sash trailing in
  tatters; clawed hands and feet, empty hands.
- Notes: the lit planes of the skin read olive-yellow under the golden key light; the face is more goblin-like
  than monstrous, which reads well small but is less frightening.
- Status: **waiting for the owner's approval**.

## Wardrobe v1 (maricha-deer, 2026-12-03)
- `wardrobe/maricha-wardrobe-v1.png` (+ preview), GPT Image 2.5 Flare text2image 16:9 4k medium, 20 credits,
  OpenArt Personal Project / `maricha-deer`, history `XYB4ESEt6yB7Y6FB4MtK`, resource `OmLHXe4LaufvbkNovks8`.
- 9 items in two sets, tagged in `wardrobe/wardrobe.json`: **hermit** (deerskin wrap, grass-rope girdle, clay water
  pot: [S1 3.35.9]), **fiend** in his prime (spiked iron crown [S1 3.38.1], black leather war kilt, iron-studded belt),
  **shared** (two gold armlets [S1 3.38.1, 3.38.6], battle axe [S1 3.38.1, 3.38.7]).
- Hits: every item came out alone and whole; the crown has no rubies or crescents (never Ravana's); colours keep him
  dark and earthy.
- Misses: the **axe piece (`items/axe-battle.png`) carries the lower halves of both gold armlets** along its top edge
  (they sat inside its box on the sheet; the armlets themselves are also cut cleanly as items 07 and 08). Fix before a
  kit card uses the axe: a free code edit that covers them (`ui/tools/local_edit.py`, Studio Edit > Edit in code), or
  a remake. The deerskin wrap has a grass rope painted round its waist.
- **This sheet is not neutral.** It shows his fiend look: a ragged charcoal-black wrap, a tattered smoke-grey sash,
  four gold arm rings and a wild loose mane. The wardrobe now dresses him (hermit deerskin, fiend kilt, armlets), so a
  kit card would show the wrap and rings under the new items. The maricha-deer plan also asks for his **matted hair
  coiled up** as a hermit (4-hermitage-visits, 5-threat, 6-the-choice; [S1 3.35.9]), which the sheet's mane does not
  show. Not remade in this run (owner's instruction); a neutral version (template 1a, image2image from this sheet, 34
  credits) is the owner's call.
