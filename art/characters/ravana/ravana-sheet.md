# Ravana: combined character sheet (royal court look)

Reusable across lore videos. First used in "The Brother Who Was Awake" (scenes 1 and 6 of
`art/videos/kumbhakarna-loyalty/`), as the second reference beside Kumbhakarna's sheet.
Follows the character rules in `art/README.md`: he must never resemble Kumbhakarna, and his
palette complements Kumbhakarna's (blue-black, gold, maroon, dark blue).

## Generation
- 2026-11-22, GPT Image 2.5 Flare, **text2image** (no Kumbhakarna reference, so nothing of his look
  carries over), 16:9, 4k, medium, png: 20 credits.
- OpenArt: Personal Project / `kumbhakarna-loyalty`, history id `kuIrabF7fDrrR2JFVRew`.
- Same layout and style wording as `art/characters/kumbhakarna/kumbhakarna-sheet.md`: four full
  bodies (front, back, profile left, profile right) + two face close-ups (front, profile left).

## What the text says (Valmiki Ramayana, Shastri tr., wisdomlib.org, read 2026-11-22)

| Detail in the prompt | Source |
|---|---|
| Ten heads | Yuddha 59 "from his ten mouths, eyes and ears" (doc424688) |
| Two arms, thick as an elephant's trunk, powerful | Sundara 10 "his two great arms", "rounded like the trunk of an elephant" (doc424569); Yuddha 59 "arms as large as the trunks of elephants" |
| Well-developed chest | Sundara 10 "his well-developed chest" |
| Gold crown with rubies and precious stones | Sundara 10 "His diadem was decorated with rubies and precious stones, gleaming with gold" |
| Crescent-moon crest | Yuddha 59 "his diadem resembling the moon" |
| Flashing earrings | Sundara 10 "bright and flashing earrings"; Yuddha 59 "swinging earrings" |
| Reddened eyes | Sundara 10 "reddened eyes"; Yuddha 59 "his eyes red with fury" |
| String of pearls on the chest | Sundara 10 "his well-developed chest bearing a string of pearls" |
| Red sandal paste | Sundara 10 "smeared with red sandal" |
| Scars | Sundara 10 "a white silken cloth, flung aside, revealed his scars" |
| White silk, gold, yellow | Sundara 10 "a white silken cloth", "golden raiment", "a costly yellow coverlet" |
| Gold bracelets, rings | Sundara 10 "encircled with golden bracelets", "rings covering the fingers" |

## Design choices (not in the text; owner to judge)
- **Skin: warm bronze-brown.** The text never states his complexion (checked Sundara 9, 10, 11 and
  Yuddha 59). Chosen to contrast with Kumbhakarna's blue-black.
- **Thick black moustache curled up, clean-shaven chin.** Not in the text.
- **Long straight black hair** (Kumbhakarna has curls). Hair is not described.
- **No tusks, mouth closed.** Yuddha 59 has Lakshmana call him a titan "of sharp and protruding
  teeth" (an insult in an enemy's mouth); left out so he reads as a king, not a monster.
- **Ruby-and-gold earrings; a single strand of pearls with a ruby pendant** (the text has pearls;
  kept to one strand so it doesn't echo Kumbhakarna's pearl necklace).
- **Ivory-white silk with gold borders, golden-yellow sash** (from "white silken cloth", "golden
  raiment", "yellow").
- Proud, haughty, intelligent expression; regal, athletic build, not a giant's.
- Ten heads in one row, the main head in the centre; no weapon (royal look, reusable). A battle
  variant (armour, the bow and spear of Yuddha 59) can be a later sheet.

## Result: v1 (2026-11-22)
- File: `ravana-sheet-v1.png`, 3584x2016 PNG, no watermark. Quick view: `ravana-sheet-v1-preview.jpg`.
- Hits: layout as asked (four full bodies + two faces, nothing cropped, no text); ten heads in a
  row in the front view (4 + main + 5); profiles face opposite ways (3 left, 4 right) and the face
  profile faces left; warm bronze-brown skin; curled moustache, no tusks, mouth closed; reddened
  eyes; long straight black hair; gold crowns with rubies and crescent crests; ruby earrings; one
  pearl strand with a ruby pendant; red sandal streaks on chest and arms; gold bracelets and rings;
  ivory silk with gold borders, golden-yellow sash; bare feet; exactly two arms.
- Nothing in common with Kumbhakarna's look except the shared style and light.
- Notes: in the back view the side heads still show their faces in profile (they turn outward);
  the scars are faint; the crowns are squarer than "tall"; the overall look is a little softer
  and brighter than Kumbhakarna's sheet, the same gap the Rama sheets had.
- Status: **approved** by the owner 2026-11-22.

## Wardrobe v1 (2026-11-29, vishnu-born-human run)
- `wardrobe/ravana-wardrobe-v1.png` (+ preview), GPT Image 2.5 Flare text2image 16:9 4k medium, 20 credits,
  history `Y351HvQTxaCQv4oTjoh3` (a first try failed on OpenArt's side and was refunded). 11 items, cut into 11
  pieces: court (ivory silk dhoti, golden-yellow upper cloth, gold-and-ruby belt), battle (black battle dhoti with
  ruby border, black-and-gold scale cuirass, black war belt with crescent buckle), shared (ruby crown with crescent,
  pearl strand with ruby, crescent sword, spear, black horn bow). Tags and bases in `wardrobe/wardrobe.json`.
- Misses: the ivory dhoti came out calf-length (asked ankle-length); the bow and spear are thin at this scale and
  their cuts carry tiny specks of each other.
- **This sheet is not neutral.** It shows the court outfit (ivory silk, golden-yellow sash, ten ruby crowns, pearls,
  earrings, bracelets), which the wardrobe's battle set would change. It was not remade (owner's instruction). To dress
  him from the wardrobe, a neutral version is needed first (image2image from this sheet, costume only, 34 credits).
- Status: wardrobe **waiting for the owner's approval**.

## v2: one head, neutral (2026-12-03, maricha-deer, in chat at the owner's request)
- **The owner wants a single-headed Ravana for the series.** Design choice against the text: Valmiki gives him ten
  heads (Yuddha 59, table above). v1 (ten heads, court dress) is kept in this folder for any later ten-headed scene;
  Studio uses the newest version, so v2 is the default from maricha-deer on.
- `ravana-sheet-v2.png` (3584x2016) + preview. GPT Image 2.5 Flare **image2image** from v1 (resource
  `glSU0zJ8Xlretwa4OhJu`), 16:9, 4k, medium, png: 34 credits. OpenArt: Personal Project / `maricha-deer`, history
  `sabjFHxNToj23l8gixbQ`, resource `p5H4db2vukP46qUFMNlV`.
- Asked: keep the layout, face, moustache, reddened eyes, bronze-brown skin, long straight hair, build and scars; change
  only (1) one head on one neck, no extra or ghost heads, and (2) a neutral base: plain dark charcoal-grey cotton
  wrap with a thin cord, no crown, earrings, pearls, bracelets, rings, sandal paste, sash or silk; empty hands.
- Hits: exactly one head in all six views; same face, curled moustache, reddened eyes, long straight black hair; plain
  charcoal wrap, bare chest and feet, empty hands, no jewellery. Now his wardrobe (court and battle sets) can dress him.
- Notes: the pale scars came out reddish, so they read a little like the old sandal-paste streaks; the skin is a
  shade more orange than v1.
- Status: **waiting for the owner's approval.**
