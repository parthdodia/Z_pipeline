# Wardrobe library: sorting list (for the owner's review)

Built 2026-12-17 from the 351 items in 33 character wardrobes (`art/characters/<name>/wardrobe/wardrobe.json`).
**Nothing has been copied yet.** After your review, the items marked `library` are **copied** (never moved) to
`art/wardrobes/<mythology>/<folder>/<library id>.png` and listed in that mythology's `catalog.json`. The character
folders stay as they are, so old videos and their kit cards keep working.

## How to review
- **decision** is one of: `library` (copied into the shared library); `signature: …` (it identifies that character, so
  it stays only in the character's own wardrobe); `duplicate of …` (nearly the same item already goes in; not copied
  again); `skip: same as …` (the whole wardrobe is a copy of another character's).
- **library id** is the item's name in the library. A pair (sandals, armlets, boots) becomes one entry with both files.
  Where two different items shared a name, the id got a describing word (`armlet-gold-lotus`, `helmet-crested-green`).
- To change a line, edit its decision, folder or library id in this file and tell me. I'll copy from this list as you leave it.

## Folders (the same eight in every mythology)
clothing (garments, belts, girdles, sashes) · armour (armour, helmets, shields, bracers) · weapons (swords, bows,
quivers, spears, axes, darts) · jewellery (collars, necklaces, armlets, garlands, beads, sacred threads) · headwear
(crowns, diadems, fillets, caps, turbans, veils, wreaths) · footwear · props (things held or carried) · tack (animal gear
and an animal's ornaments)

## Summary
| | items |
|---|---|
| go into the library | 278 lines → 258 library entries (pairs merged) |
| signature, stay with the character | 28 |
| near-duplicates, not copied | 24 |
| copied wardrobes skipped (rama-boy, lakshmana-boy) | 21 |

| mythology | characters | library entries | by folder |
|---|---|---|---|
| egyptian | 2 | 21 | clothing 11, armour 1, jewellery 5, headwear 1, props 3 |
| greek | 6 | 48 | clothing 19, armour 5, weapons 3, jewellery 3, headwear 3, footwear 1, props 6, tack 8 |
| hindu | 15 | 110 | clothing 52, armour 6, weapons 11, jewellery 22, headwear 6, footwear 1, props 12 |
| norse | 3 | 17 | clothing 7, armour 5, weapons 1, jewellery 1, footwear 2, props 1 |
| slavic | 5 | 42 | clothing 19, jewellery 1, headwear 7, footwear 4, props 11 |
| celtic | 2 | 20 | clothing 10, weapons 2, jewellery 1, headwear 2, footwear 2, props 3 |

## Calls I made that you may want to change
- **Signature** (kept with the character, so nobody else wears them): Athena's aegis; Baba Yaga's mortar and pestle; Freyja's
  falcon cloak and Brisingamen; Hathor's horned crown; Krishna's peacock crown, conch, discus, mace and bow; Loki's
  sky-shoes; Narayana's conch seat; Rama's crown and great bow; Ravana's crown and crescent sword; Sita's hair jewel; Thor's
  Mjolnir, belt and iron gauntlets; Zeus's thunderbolt; the Leshy's moss cloak; Vasilissa's doll and the glowing skull.
  Everything else is treated as something anyone of that culture could wear or hold (Hathor's sistrum and menat, Ra's ankh and
  was-sceptre, Brahma's palm-leaf Vedas, the Gentry's fairy darts included).
- **Kept as variants, not duplicates:** the four bark-cloth wraps (different colours), the two crested Greek helmets (green
  and crimson crests), the two bast shoes, the Norse boots and quilted coats, the plain and sapphire gold armlets. Colour
  variants are useful: two figures in one painting must not wear the same thing.
- **Child-size items** (Narayana, the child Vishnu) keep `-child` in their id.
- **The bull's offering dress** (gold horn sheaths, fillets, garland, back-cloth) goes to greek/tack with its halter and bell.
- **Hindu duplicates:** one sacred thread, one rudraksha string, one bamboo staff, one copper and one clay water pot, one
  blackbuck skin, one pair of wooden sandals, one turmeric-yellow dhoti, one ruby necklace.

## Egyptian

| from | item | kind now | folder | library id | decision | what it is |
|---|---|---|---|---|---|---|
| hathor | bead-net-carnelian-turquoise | garment | clothing | `bead-net-carnelian-turquoise` | library | Bead-net overdress in a diamond lattice of red carnelian and turquoise beads, carnelian drops at the hem |
| ra | belt-gold-lapis-apron | garment | clothing | `belt-gold-lapis-apron` | library | Wide belt of gold plates set with lapis-blue squares, a ceremonial apron of gold and lapis bead strands with g |
| hathor | girdle-black-turquoise | garment | clothing | `girdle-black-turquoise` | library | Narrow black cord girdle strung with small turquoise beads, two long hanging tie ends with turquoise beads |
| ra | kilt-saffron-linen | garment | clothing | `kilt-saffron-linen` | library | Short wrapped kilt of deep saffron-orange linen with a gold border (a small corner of the collar's falcon head |
| ra | kilt-white-linen | garment | clothing | `kilt-white-linen` | library | Knee-length kilt (shendyt) of finely pleated bright white linen with a tied front flap |
| ra | robe-white-pleated | garment | clothing | `robe-white-pleated` | library | Sheer white pleated linen over-robe, open at the front, wide short sleeves, below the knee |
| hathor | sash-madder-red | garment | clothing | `sash-madder-red` | library | Wide pleated madder-red linen sash with long hanging ends (a few menat beads show at its lower left in the cut |
| ra | sash-saffron-red | garment | clothing | `sash-saffron-red` | library | Long saffron-and-red linen sash with gold borders and gold-fringed ends |
| hathor | shawl-charcoal-fringed | garment | clothing | `shawl-charcoal-fringed` | library | Long fringed charcoal-black linen shawl with a thin ochre edge |
| hathor | sheath-dress-charcoal-linen | garment | clothing | `sheath-dress-charcoal-linen` | library | Close-fitting ankle-length charcoal-black linen sheath dress on two wide shoulder straps, thin grey hem border |
| hathor | sheath-dress-madder-red | garment | clothing | `sheath-dress-madder-red` | library | Ankle-length deep madder-red linen sheath dress on two shoulder straps |
| ra | corselet-falcon-feather | armour | armour | `corselet-falcon-feather` | library | Sleeveless corselet of overlapping gold and red falcon-feather scales on two thin gold straps |
| ra | armlet-gold-1 | jewellery | jewellery | `armlet-gold-plain` | library | Plain wide gold armlet, left |
| ra | armlet-gold-2 | jewellery | jewellery | `armlet-gold-plain` | library | The matching plain wide gold armlet, right |
| hathor | bracelet-turquoise-1 | jewellery | jewellery | `bracelet-turquoise` | library | Wide turquoise faience bracelet banded with gold, left |
| hathor | bracelet-turquoise-2 | jewellery | jewellery | `bracelet-turquoise` | library | The matching turquoise faience bracelet, right |
| ra | collar-gold-broad | jewellery | jewellery | `collar-gold-broad` | library | Broad gold collar (wesekh): rows of gold beads and gold drop pendants, two falcon-head terminals with lapis in |
| hathor | collar-turquoise-faience | jewellery | jewellery | `collar-turquoise-faience` | library | Broad collar of turquoise faience tube beads in rows, small red carnelian drops along the lower edge, two roun |
| hathor | menat-turquoise | jewellery | jewellery | `menat-turquoise` | library | Menat necklace: a heavy string of turquoise beads with a long bronze counterpoise |
| hathor | crown-horns-sun-disc | headdress | headwear | — | signature: Hathor's crown | Gold cow horns curving up like a lyre on a low gold modius, with a pale-gold sun-disc between them (on the she |
| ra | fillet-gold-thin | jewellery | headwear | `fillet-gold-thin` | library | Thin plain gold fillet (circlet) with a small gold rearing cobra at the front |
| ra | ankh-gold | prop | props | `ankh-gold` | library | Gold ankh, about forearm length |
| ra | sceptre-was | prop | props | `sceptre-was` | library | Long was-sceptre: lapis-blue shaft with gold bands, stylized animal-head top, forked foot |
| hathor | sistrum-bronze | prop | props | `sistrum-bronze` | library | Bronze loop sistrum with three rattle rods, its handle a cow-eared goddess face |

## Greek

| from | item | kind now | folder | library id | decision | what it is |
|---|---|---|---|---|---|---|
| athena | belt-bronze | accessory | clothing | `belt-bronze` | library | Plain flat bronze belt |
| deucalion | belt-leather | accessory | clothing | `belt-leather` | library | Plain dark-brown leather belt with a simple bronze buckle |
| zeus | belt-leather | accessory | clothing | — | duplicate of deucalion/belt-leather | Plain worn leather belt with a simple iron buckle |
| deucalion | chiton-cream-linen | garment | clothing | `chiton-cream-linen` | library | Ankle-length finely pleated chiton of bleached cream-white linen, short sleeves |
| pyrrha | chiton-olive | garment | clothing | `chiton-olive` | library | Long-sleeved ankle-length chiton of dark olive-green wool, plain |
| minos | cloak-bronze-gold | garment | clothing | `cloak-bronze-gold` | library | Bronze-gold cloak with a darker bronze wave-pattern border and a round gold brooch at the collar (came out sho |
| pyrrha | cloak-oxblood | garment | clothing | `cloak-oxblood` | library | Hooded ankle-length travelling cloak of dark oxblood-red wool, hood up on the sheet, plain |
| pyrrha | girdle-russet | accessory | clothing | `girdle-russet` | library | Braided russet-brown wool girdle cord with tasselled ends |
| deucalion | himation-madder | garment | clothing | `himation-madder` | library | Himation of deep madder-red wool with a black Greek meander border |
| zeus | himation-storm-blue | garment | clothing | `himation-storm-blue` | library | Heavy himation of deep storm-blue wool with a darker indigo border, no gold (the garment on his v1 sheet) |
| athena | mantle-blue | garment | clothing | `mantle-blue` | library | Large draped mantle (himation), deep sea-blue wool, thin gold border |
| athena | peplos-olive | garment | clothing | `peplos-olive` | library | Ankle-length sleeveless peplos, soft olive-green, narrow gold key-pattern hem border |
| pyrrha | peplos-saffron | garment | clothing | `peplos-saffron` | library | Ankle-length sleeveless peplos of warm saffron-yellow wool, folded-over top flap, narrow russet-brown hem bord |
| minos | robe-crimson | garment | clothing | `robe-crimson` | library | Long royal robe of deep crimson-red wool, short sleeves, narrow woven gold border at neck, sleeves and hem (ca |
| pyrrha | shawl-russet | garment | clothing | `shawl-russet` | library | Small rectangular russet-brown wool shoulder shawl |
| zeus | traveller-cloak-brown | garment | clothing | `traveller-cloak-brown` | library | Rough hooded ankle-length travelling cloak of undyed mid-brown wool, hood down, plain wooden toggle |
| zeus | tunic-coarse-grey-brown | garment | clothing | `tunic-coarse-grey-brown` | library | Coarse short-sleeved knee-length tunic of plain grey-brown wool, no border |
| deucalion | tunic-undyed-wool | garment | clothing | `tunic-undyed-wool` | library | Rough short-sleeved knee-length tunic of undyed oatmeal-cream wool, coarse weave, no border |
| minos | tunic-war-wine-red | garment | clothing | `tunic-war-wine-red` | library | Short war tunic of dark wine-red linen, short sleeves, plain bronze-brown border |
| deucalion | veil-mantle-grey | garment | clothing | `veil-mantle-grey` | library | Large fringed veil-mantle of undyed mid-grey wool, worn over the head |
| pyrrha | veil-mantle-grey | garment | clothing | — | duplicate of deucalion/veil-mantle-grey | Large fringed veil-mantle of undyed grey wool, worn over the head (came out a paler silver-grey than asked) |
| athena | aegis | armour | armour | — | signature: Athena's aegis | Short shoulder cape of bronze-and-gold scales, fringe of small coiled bronze serpents, no face |
| minos | cuirass-bronze | armour | armour | `cuirass-bronze` | library | Bronze muscle cuirass with a hanging skirt of dark leather strips with bronze studs |
| minos | helmet-crested | helmet | armour | `helmet-crested-crimson` | library | Bronze helmet with long cheek-pieces and a tall dark crimson horsehair crest |
| athena | helmet-crested | helmet | armour | `helmet-crested-green` | library | Bronze Greek helmet, tall deep-green horsehair crest; came out as a closed Corinthian helmet (covers the face  |
| minos | shield-bronze-waves | armour | armour | `shield-bronze-waves` | library | Round bronze shield, raised rim, embossed rings of stylised sea waves |
| athena | shield-round | weapon | armour | `shield-round` | library | Large round plain polished bronze shield, raised rim, no emblem |
| deucalion | knife-iron | weapon | weapons | `knife-iron` | library | Plain iron knife in a simple leather sheath |
| athena | spear | weapon | weapons | `spear` | library | Long spear, ash-wood shaft, leaf-shaped bronze point |
| minos | sword-bronze | weapon | weapons | `sword-bronze` | library | Bronze short sword with a gold hilt, sheathed in a dark-red leather scabbard with a gold chape, on a leather s |
| zeus | thunderbolt | weapon | weapons | — | signature: Zeus's thunderbolt | Short jagged zigzag thunderbolt of white-hot light with blue-white sparks (came out lying flat, softer and glo |
| athena | armband-1 | jewellery | jewellery | `armband-bronze` | library | Plain bronze upper-arm band (one of a pair) |
| athena | armband-2 | jewellery | jewellery | `armband-bronze` | library | Plain bronze upper-arm band (one of a pair) |
| zeus | armband-iron | jewellery | jewellery | `armband-iron` | library | Plain wide dark-iron upper-arm band, no ornament |
| pyrrha | pin-bronze-1 | jewellery | jewellery | `pin-bronze` | library | Plain bronze dress pin with a round disc head (one of a pair, for the peplos shoulders) |
| pyrrha | pin-bronze-2 | jewellery | jewellery | `pin-bronze` | library | Plain bronze dress pin with a round disc head (one of a pair) |
| minos | crown-gold-circlet | jewellery | headwear | `crown-gold-circlet` | library | Narrow circlet of hammered gold with a row of small pointed gold leaves |
| deucalion | fillet-bronze | jewellery | headwear | `fillet-bronze` | library | Plain narrow bronze head fillet, no jewels |
| minos | wreath-laurel | jewellery | headwear | `wreath-laurel` | library | Round wreath of fresh green laurel and olive leaves tied with a thin red ribbon |
| pyrrha | sandal-1 | footwear | footwear | — | duplicate of deucalion/sandal-1 | Plain brown leather sandal with thin straps (one of a pair) |
| pyrrha | sandal-2 | footwear | footwear | — | duplicate of deucalion/sandal-2 | Plain brown leather sandal with thin straps (one of a pair) |
| zeus | sandal-1 | footwear | footwear | — | duplicate of deucalion/sandal-1 | Plain worn leather sandal (one of a pair) |
| zeus | sandal-2 | footwear | footwear | — | duplicate of deucalion/sandal-2 | Plain worn leather sandal (one of a pair) |
| deucalion | sandal-1 | footwear | footwear | `sandal-leather` | library | Plain brown strapped leather sandal (one of a pair) |
| deucalion | sandal-2 | footwear | footwear | `sandal-leather` | library | Plain brown strapped leather sandal (one of a pair) |
| minos | libation-bowl | prop | props | `libation-bowl` | library | Shallow round bronze libation bowl on a low foot |
| deucalion | oar | prop | props | `oar` | library | Long plain weathered wooden boat oar with a narrow flat blade |
| minos | sceptre | prop | props | `sceptre` | library | Long royal sceptre of dark polished wood with a gold band at the base and a round gold finial (very thin at th |
| zeus | sceptre-ivory | prop | props | `sceptre-ivory` | library | Long straight polished ivory sceptre with a plain rounded knob, no eagle, no gold |
| athena | shuttle-boxwood | prop | props | `shuttle-boxwood` | library | Slender pale boxwood weaving shuttle, pointed at both ends, bobbin of thread |
| deucalion | water-skin | prop | props | `water-skin` | library | Plain leather water skin with a wooden stopper and a cord strap |
| poseidon-s-bull | back-cloth-sea-blue | ornament | tack | `back-cloth-sea-blue` | library | Ceremonial back-cloth of deep sea-blue wool with a gold wave-pattern border and gold tassels at the corners |
| poseidon-s-bull | collar-bell | tack | tack | `collar-bell` | library | Wide dark-brown leather neck collar with a round bronze cattle bell |
| poseidon-s-bull | fillets-red-white | ornament | tack | `fillets-red-white` | library | Band of twisted red and white wool with long red and white ribbons, to tie between the horns |
| poseidon-s-bull | garland-white-flowers | ornament | tack | `garland-white-flowers` | library | Thick neck garland of white flowers and dark green leaves, open ring |
| poseidon-s-bull | halter-rope | tack | tack | `halter-rope` | library | Cattle halter of thick braided pale hemp rope, laid open in the shape it takes on a bull's head |
| poseidon-s-bull | horn-sheath-gold-1 | ornament | tack | `horn-sheath-gold` | library | Hollow gold sheath for one horn tip, curved cone with ridged base (one of a pair) |
| poseidon-s-bull | horn-sheath-gold-2 | ornament | tack | `horn-sheath-gold` | library | Matching gold horn sheath, mirror image (one of a pair) |
| poseidon-s-bull | lead-rope | tack | tack | `lead-rope` | library | Coiled lead rope of the same braided hemp, with a loop at the end (cut as a separate piece from the halter) |
| poseidon-s-bull | nose-ring-bronze | tack | tack | `nose-ring-bronze` | library | Heavy round bronze nose ring with a square clasp |

## Hindu

| from | item | kind now | folder | library id | decision | what it is |
|---|---|---|---|---|---|---|
| rama-boy | belt-fibre-cord | garment | clothing | — | skip: same as rama/belt-fibre-cord | Thick twisted belt of brown plant fibre tied in a knot, two hanging tasselled ends |
| rama | belt-fibre-cord | garment | clothing | `belt-fibre-cord` | library | Thick twisted belt of brown plant fibre tied in a knot, two hanging tasselled ends |
| maricha | belt-iron-studded | garment | clothing | `belt-iron-studded` | library | Broad black leather war belt with two rows of iron rivets and a plain square iron buckle |
| markandeya | blackbuck-skin | garment | clothing | — | duplicate of vishvamitra/blackbuck-skin | Blackbuck antelope skin worn as a shoulder mantle, black above and white below, irregular hide edges (the smal |
| vishvamitra | blackbuck-skin | garment | clothing | `blackbuck-skin` | library | Whole blackbuck antelope skin, dark brown-black back and cream belly, with the head and two long spiral horns  |
| sita | bodice-amber-silk | garment | clothing | `bodice-amber-silk` | library | Plain short-sleeved bodice of amber silk with a thin gold edge |
| sita | bodice-lotus-pink | garment | clothing | `bodice-lotus-pink` | library | Short-sleeved fitted bodice of lotus-pink silk with patterned gold trim at the neck and sleeves |
| maricha | deerskin-hermit-wrap | garment | clothing | `deerskin-hermit-wrap` | library | One whole tawny-brown spotted deerskin with pale cream spots and a ragged edge, worn over one shoulder and wra |
| rishyasringa | deerskin-spotted | garment | clothing | `deerskin-spotted` | library | Golden-tawny spotted-deer (chital) hide with rows of white spots and a pale belly edge, draped as if over one  |
| vishvamitra | dhoti-ash-grey-short | garment | clothing | `dhoti-ash-grey-short` | library | Knee-length dhoti of coarse undyed ash-grey cotton, tucked up between the legs for walking, a flat front panel |
| krishna | dhoti-battle-ochre | garment | clothing | `dhoti-battle-ochre` | library | Short battle dhoti of deep turmeric-ochre cotton tucked tight for riding, dark-brown border (reads like knee-l |
| ravana | dhoti-black-battle | garment | clothing | `dhoti-black-battle` | library | Knee-length tucked battle dhoti of black silk with a ruby-red border and a red front pleat |
| markandeya | dhoti-cream-cotton | garment | clothing | `dhoti-cream-cotton` | library | Ankle-length dhoti of plain undyed cream-white cotton, front pleats, thin dark-brown border |
| brahma | dhoti-crimson | garment | clothing | `dhoti-crimson` | library | Wrap of deep crimson-red silk with front pleats and a narrow gold border (came out about calf-length) |
| lakshmana-boy | dhoti-indigo-short | garment | clothing | — | skip: same as lakshmana/dhoti-indigo-short | Knee-length dhoti of dark indigo cotton, tucked up between the legs for walking and running, wide waist wrap |
| lakshmana | dhoti-indigo-short | garment | clothing | `dhoti-indigo-short` | library | Knee-length dhoti of dark indigo cotton, tucked up between the legs for walking and running, wide waist wrap |
| lakshmana-boy | dhoti-indigo-silk | garment | clothing | — | skip: same as lakshmana/dhoti-indigo-silk | Ankle-length dhoti of deep indigo-blue silk with front pleats and a gold-and-indigo border at the hem |
| lakshmana | dhoti-indigo-silk | garment | clothing | `dhoti-indigo-silk` | library | Ankle-length dhoti of deep indigo-blue silk with front pleats and a gold-and-indigo border at the hem |
| narayana | dhoti-ivory-silk | garment | clothing | — | duplicate of ravana/dhoti-ivory-silk | Child's knee-length dhoti of ivory-white silk, deep pleats, broad woven gold border |
| ravana | dhoti-ivory-silk | garment | clothing | `dhoti-ivory-silk` | library | Dhoti of ivory-white silk with front pleats and a broad gold border at the hem (came out calf-length; asked an |
| valmiki | dhoti-ochre | garment | clothing | `dhoti-ochre` | library | Long wrap of faded saffron-ochre handspun cotton, plain, front pleats (came out about calf-length; asked ankle |
| vishvamitra | dhoti-rust-red | garment | clothing | `dhoti-rust-red` | library | Ankle-length wrapped dhoti of deep rust-red homespun cotton (dark terracotta, the colour of embers), side plea |
| rishyasringa | dhoti-tussar-silk | garment | clothing | `dhoti-tussar-silk` | library | Ankle-length pleated dhoti in muted golden-beige with a narrow dark-brown border at the hem. Asked for as raw  |
| brahma | dhoti-white-silk | garment | clothing | `dhoti-white-silk` | library | Long wrap of white silk (reads warm cream) with front pleats and a broad pale-gold border at the hem (came out |
| krishna | dhoti-yellow-silk | garment | clothing | — | duplicate of rama/dhoti-yellow-silk | Ankle-length dhoti of bright saffron-yellow silk with deep front pleats and a broad woven gold border at the h |
| rama-boy | dhoti-yellow-silk | garment | clothing | — | skip: same as rama/dhoti-yellow-silk | Ankle-length dhoti of rich turmeric-yellow silk with front pleats and a patterned gold border at the hem (the  |
| rama | dhoti-yellow-silk | garment | clothing | `dhoti-yellow-silk` | library | Ankle-length dhoti of rich turmeric-yellow silk with front pleats and a patterned gold border at the hem (the  |
| narayana | dhoti-yellow-silk | garment | clothing | `dhoti-yellow-silk-child` | library | Child's knee-length dhoti of bright golden-yellow silk, soft front pleats, narrow gold border |
| valmiki | girdle-bark | garment | clothing | `girdle-bark` | library | Thick twisted rope belt of brown bark fibre, knotted, two short frayed hanging ends |
| markandeya | girdle-bark-cord | garment | clothing | `girdle-bark-cord` | library | Girdle of twisted dull-brown bark-fibre cord, knotted at the front, frayed hanging ends |
| maricha | girdle-grass-rope | garment | clothing | `girdle-grass-rope` | library | Loop of twisted dry straw-coloured grass rope with a knot and two short frayed ends |
| vishvamitra | girdle-kusha-grass | garment | clothing | `girdle-kusha-grass` | library | Girdle of twisted pale-green kusha grass rope tied in a front knot with two short tasselled ends |
| rishyasringa | girdle-munja-grass | garment | clothing | `girdle-munja-grass` | library | Thin girdle of twisted pale-green and straw-coloured munja grass, knotted, with two short hanging ends |
| maricha | kilt-black-leather | garment | clothing | `kilt-black-leather` | library | Knee-length war kilt of overlapping jagged black leather strips over a storm-grey cloth underskirt, pointed ra |
| sita | mantle-bark-cloth | garment | clothing | `mantle-bark-cloth` | library | Rough shoulder mantle of reddish-brown bark-cloth strips with frayed edges, tied at the throat with a bark str |
| dasharatha | night-shawl | garment | clothing | `night-shawl` | library | Large soft shawl of muted maroon wool with a thin gold border, draped (the cut carries a thin red sliver of th |
| dasharatha | old-king-night-robe | garment | clothing | `old-king-night-robe` | library | Long loose ankle-length night robe of ivory-cream cotton with long wide sleeves, deep crimson borders at neck, |
| dasharatha | prince-hunting-tunic | garment | clothing | `prince-hunting-tunic` | library | Knee-length short-sleeved hunting tunic of deep crimson cotton with saffron-orange borders at hem and sleeves, |
| dasharatha | royal-dhoti | garment | clothing | `royal-dhoti` | library | Ankle-length pleated dhoti of saffron-orange silk with a broad crimson-and-gold woven border at the hem |
| dasharatha | royal-upper-cloth | garment | clothing | `royal-upper-cloth` | library | Long upper cloth of crimson silk with gold stripes and a gold woven border, hanging in a drape (the cut carrie |
| sita | sari-amber-silk | garment | clothing | `sari-amber-silk` | library | Full-length sari of warm amber-honey silk with a narrow gold border, simply pleated, end over one shoulder |
| sita | sari-lotus-pink | garment | clothing | `sari-lotus-pink` | library | Full-length sari of deep lotus-pink silk with a wide woven gold border, front pleats, the end draped over one  |
| brahma | sash-pale-gold | garment | clothing | `sash-pale-gold` | library | Long pale-gold silk sash with fringed ends, shown as a diagonal loop |
| lakshmana-boy | sash-tan-cotton | garment | clothing | — | skip: same as lakshmana/sash-tan-cotton | Broad waist sash of undyed tan cotton knotted at the side with two long hanging ends (the cut carries a thin d |
| lakshmana | sash-tan-cotton | garment | clothing | `sash-tan-cotton` | library | Broad waist sash of undyed tan cotton knotted at the side with two long hanging ends (the cut carries a thin d |
| vishvamitra | shawl-brown-wool | garment | clothing | `shawl-brown-wool` | library | Heavy dark-brown wool travelling shawl draped around both shoulders, open at the front, long fringe at the hem |
| brahma | shawl-crimson | garment | clothing | `shawl-crimson` | library | Crimson-red silk upper shawl with a narrow gold border, draped (reads like a short shoulder cape) |
| rama-boy | shawl-green-silk | garment | clothing | — | skip: same as rama/shawl-green-silk | Long upper shawl of deep forest-green silk with a narrow gold border, hanging in a diagonal drape |
| rama | shawl-green-silk | garment | clothing | `shawl-green-silk` | library | Long upper shawl of deep forest-green silk with a narrow gold border, hanging in a diagonal drape |
| valmiki | shawl-ochre | garment | clothing | `shawl-ochre` | library | Long upper shawl of faded ochre cotton with a narrow deep rust-brown striped border, loosely draped |
| rama-boy | upper-cloth-bark | garment | clothing | — | skip: same as rama/upper-cloth-bark | Short folded upper cloth of the same tan-ochre bark cloth with frayed ends |
| rama | upper-cloth-bark | garment | clothing | `upper-cloth-bark` | library | Short folded upper cloth of the same tan-ochre bark cloth with frayed ends |
| markandeya | upper-cloth-bark-torn | garment | clothing | `upper-cloth-bark-torn` | library | Long narrow ragged upper cloth of the same ash-grey bark cloth, torn at both ends, hanging in a drape |
| lakshmana-boy | upper-cloth-cream-silk | garment | clothing | — | skip: same as lakshmana/upper-cloth-cream-silk | Long upper cloth of unbleached cream silk with a woven indigo-and-gold zigzag border, in a diagonal drape over |
| lakshmana | upper-cloth-cream-silk | garment | clothing | `upper-cloth-cream-silk` | library | Long upper cloth of unbleached cream silk with a woven indigo-and-gold zigzag border, in a diagonal drape over |
| rishyasringa | upper-cloth-tussar | garment | clothing | `upper-cloth-tussar` | library | Long upper cloth of the same golden-beige cloth with the same dark-brown border, in a draped fold (the cut car |
| valmiki | upper-cloth-undyed | garment | clothing | `upper-cloth-undyed` | library | Short upper cloth of rough undyed oatmeal cotton, folded, frayed fringe at both ends |
| krishna | upper-cloth-yellow-silk | garment | clothing | `upper-cloth-yellow-silk` | library | Long upper cloth of the same yellow silk, narrow gold border, small gold bell tassels at both ends, hanging in |
| ravana | upper-cloth-yellow-silk | garment | clothing | — | duplicate of krishna/upper-cloth-yellow-silk | Long golden-yellow silk upper cloth with gold tasselled ends, hung in a loop |
| narayana | upper-cloth-yellow-silk | garment | clothing | `upper-cloth-yellow-silk-child` | library | Child's long upper cloth of the same golden-yellow silk with a narrow gold border, folded drape (the robe that |
| rama-boy | wrap-bark-cloth | garment | clothing | — | skip: same as rama/wrap-bark-cloth | Knee-length wrap of layered tan-ochre tree-bark strips with a folded waistband and frayed lower edge (thin str |
| rishyasringa | wrap-bark-cloth | garment | clothing | `wrap-bark-cloth-fawn` | library | Knee-length wrap of pale-fawn beaten tree-bark strips with a folded waistband and a ragged, frayed lower edge |
| valmiki | wrap-bark-cloth | garment | clothing | `wrap-bark-cloth-red-brown` | library | Knee-length lower wrap of rough tree-bark cloth, layered strips of red-brown and tan bark, frayed lower edge |
| rama | wrap-bark-cloth | garment | clothing | `wrap-bark-cloth-tan` | library | Knee-length wrap of layered tan-ochre tree-bark strips with a folded waistband and frayed lower edge (thin str |
| markandeya | wrap-bark-torn | garment | clothing | `wrap-bark-torn` | library | Knee-length waist wrap of rough ash-grey bark cloth, torn and ragged at the hem, frayed and water-stained |
| dasharatha | archer-bracer | prop | armour | — | duplicate of rama/bracer-leather | Single laced dark-brown leather archer's forearm guard |
| ravana | belt-war-crescent | armour | armour | `belt-war-crescent` | library | Wide black leather war belt studded with gold diamonds, gold crescent-moon buckle |
| rama-boy | bracer-leather | prop | armour | — | skip: same as rama/bracer-leather | Single laced brown leather archer's forearm guard |
| rama | bracer-leather | prop | armour | `bracer-leather` | library | Single laced brown leather archer's forearm guard |
| ravana | cuirass-black-scale | armour | armour | `cuirass-black-scale` | library | Chest cuirass of black iron scales edged in gold, gold layered shoulder guards, a large ruby boss on the chest |
| krishna | cuirass-bronze-scale | armour | armour | `cuirass-bronze-scale` | library | Sleeveless cuirass of overlapping dark-bronze scales on a deep indigo quilted lining, leather shoulder straps  |
| lakshmana-boy | guard-lizard-skin | prop | armour | — | skip: same as lakshmana/guard-lizard-skin | Archer's forearm guard of mottled grey-green lizard-skin leather, laced with brown cord, with a finger guard h |
| lakshmana | guard-lizard-skin | prop | armour | `guard-lizard-skin` | library | Archer's forearm guard of mottled grey-green lizard-skin leather, laced with brown cord, with a finger guard h |
| krishna | helmet-bronze | helmet | armour | `helmet-bronze` | library | Close rounded dark-bronze helmet with a gold band, side bosses, cheek and neck guards and a small gold spike f |
| maricha | axe-battle | weapon | weapons | `axe-battle` | library | Huge long-handled battle axe: dark hammered-iron broad blade with a hooked back spike, long black wooden haft  |
| dasharatha | bow-and-quiver | prop | weapons | `bow-and-quiver` | library | Long recurved hunting bow of dark lacquered wood with gold-bound grip and tips, strung, with a crimson-leather |
| lakshmana-boy | bow-ash-wood | prop | weapons | — | skip: same as lakshmana/bow-ash-wood | Tall recurved war bow of pale ash-coloured wood, strung, indigo-wrapped grip and copper tips, laid horizontall |
| lakshmana | bow-ash-wood | prop | weapons | `bow-ash-wood` | library | Tall recurved war bow of pale ash-coloured wood, strung, indigo-wrapped grip and copper tips, laid horizontall |
| ravana | bow-black-horn | weapon | weapons | `bow-black-horn` | library | Great recurved war bow of black horn with gold-bound grip and gold tips, strung (thin at this scale; a tiny sp |
| rama-boy | bow-great | prop | weapons | — | skip: same as rama/bow-great | Very tall recurved war bow of dark polished wood, strung, with a gold-bound grip and gold tips (thin at this s |
| rama | bow-great | prop | weapons | — | signature: Rama's great bow | Very tall recurved war bow of dark polished wood, strung, with a gold-bound grip and gold tips (thin at this s |
| krishna | bow-sarnga | weapon | weapons | — | signature: Sharnga | Tall recurved war bow of dark horn and wood, strung, gold-bound grip and gold tips (thin at this scale) |
| krishna | discus-iron | weapon | weapons | — | signature: Sudarshana | Round war discus of dark iron with spoked inner ring, sharp radiating teeth round the rim and a gleaming pale  |
| krishna | mace-bronze | weapon | weapons | — | signature: Kaumodaki | Heavy war mace of dark bronze, ribbed round head with a small spike, gold-bound grip |
| rama-boy | quiver-arrows | prop | weapons | — | skip: same as rama/quiver-arrows | Tall cylindrical dark-brown leather quiver with gold bands and a shoulder strap, full of arrows with white fle |
| rama | quiver-arrows | prop | weapons | `quiver-arrows` | library | Tall cylindrical dark-brown leather quiver with gold bands and a shoulder strap, full of arrows with white fle |
| lakshmana-boy | quiver-indigo | prop | weapons | — | skip: same as lakshmana/quiver-indigo | Tall cylindrical quiver of indigo-dyed leather with three copper bands and a shoulder strap, full of arrows wi |
| lakshmana | quiver-indigo | prop | weapons | `quiver-indigo` | library | Tall cylindrical quiver of indigo-dyed leather with three copper bands and a shoulder strap, full of arrows wi |
| ravana | spear-iron | weapon | weapons | `spear-iron` | library | Long spear with a broad iron leaf-shaped blade, gold collars and a black shaft (thin at this scale; two tiny s |
| ravana | sword-crescent | weapon | weapons | — | signature: Chandrahasa | Broad curved sword in a black and gold scabbard with a crescent-moon gold hilt |
| lakshmana-boy | sword-indigo-scabbard | prop | weapons | — | skip: same as lakshmana/sword-indigo-scabbard | Short straight sword in a dark-indigo leather scabbard with a copper crossguard, copper chape and round copper |
| lakshmana | sword-indigo-scabbard | prop | weapons | `sword-indigo-scabbard` | library | Short straight sword in a dark-indigo leather scabbard with a copper crossguard, copper chape and round copper |
| dasharatha | sword-red-scabbard | prop | weapons | `sword-red-scabbard` | library | Straight sword in a dark-red lacquered scabbard with a gold hilt and gold tip, laid diagonally (the cut carrie |
| rama-boy | sword-scabbard | prop | weapons | — | skip: same as rama/sword-scabbard | Straight sword in a plain dark-wood scabbard with a simple gold hilt and round pommel, laid diagonally (tiny b |
| rama | sword-scabbard | prop | weapons | `sword-scabbard` | library | Straight sword in a plain dark-wood scabbard with a simple gold hilt and round pommel, laid diagonally (tiny b |
| krishna | whip-charioteer | prop | weapons | `whip-charioteer` | library | Charioteer's whip: carved dark-wood handle bound in gold wire, a long braided leather lash in loose coils |
| sita | anklet-gold-bells | jewellery | jewellery | `anklet-gold-bells` | library | Single gold anklet with a row of tiny hanging gold bells |
| narayana | anklet-gold-bells-1 | jewellery | jewellery | `anklet-gold-bells-child` | library | Small gold anklet of square plaques hung with tiny bells (left foot) |
| narayana | anklet-gold-bells-2 | jewellery | jewellery | `anklet-gold-bells-child` | library | The matching gold anklet of tiny bells (right foot) |
| narayana | armlet-gold-1 | jewellery | jewellery | `armlet-gold-leaf-child` | library | Small gold armlet with a leaf relief and a leaf-shaped front plate (left arm) |
| narayana | armlet-gold-2 | jewellery | jewellery | `armlet-gold-leaf-child` | library | The matching gold armlet (right arm) |
| brahma | armlet-gold-left | jewellery | jewellery | `armlet-gold-lotus` | library | Broad gold armlet with a raised lotus motif (one of a pair) |
| brahma | armlet-gold-right | jewellery | jewellery | `armlet-gold-lotus` | library | Broad gold armlet with a raised lotus motif (one of a pair) |
| maricha | armlet-gold-1 | jewellery | jewellery | `armlet-gold-plain` | library | Broad plain polished gold armlet, a thick smooth band (one of a pair) |
| maricha | armlet-gold-2 | jewellery | jewellery | `armlet-gold-plain` | library | The second plain gold armlet of the pair, identical to armlet-gold-1 |
| krishna | armlet-gold-1 | jewellery | jewellery | `armlet-gold-sapphire` | library | Broad gold armlet with leaf relief and a sapphire at the front (left arm) |
| krishna | armlet-gold-2 | jewellery | jewellery | `armlet-gold-sapphire` | library | The matching gold armlet with a sapphire (right arm) |
| sita | bangles-gold | jewellery | jewellery | `bangles-gold` | library | Stack of thin plain gold bangles |
| ravana | belt-gold-ruby | jewellery | jewellery | `belt-gold-ruby` | library | Broad ring belt of octagonal gold plates each set with a ruby, small rubies between |
| brahma | crystal-beads | jewellery | jewellery | `crystal-beads` | library | Loop of clear crystal prayer beads with a small gold tassel |
| narayana | garland-jasmine-lotus | jewellery | jewellery | `garland-jasmine-lotus` | library | Long garland of white jasmine and pale pink-tipped lotus buds with tulsi leaves |
| krishna | garland-jasmine | jewellery | jewellery | `garland-jasmine-red` | library | Long knee-length garland of white jasmine with clusters of deep-red flowers and a red tassel at the bottom |
| rishyasringa | garland-jasmine | jewellery | jewellery | `garland-jasmine-white` | library | Long loop garland of white jasmine buds and small green leaves |
| narayana | girdle-gold-bells | jewellery | jewellery | — | duplicate of sita/girdle-gold-bells | Slim gold waist girdle of linked square plaques hung with small round gold bells |
| sita | girdle-gold-bells | jewellery | jewellery | `girdle-gold-bells` | library | Broad waist girdle of square gold plaques embossed with lotus flowers, hung with a fringe of tiny gold bells |
| brahma | girdle-gold-plaques | jewellery | jewellery | `girdle-gold-plaques` | library | Broad waist girdle of linked gold lotus plaques with a hanging gold fringe |
| sita | hair-jewel-pearl | jewellery | jewellery | — | signature: the chudamani she gives Hanuman | Round gold rosette of faceted petals set with one large luminous pearl-white gem, worn at the top of her braid |
| rama-boy | necklace-gold-emerald | jewellery | jewellery | — | skip: same as rama/necklace-gold-emerald | Collar necklace of linked square gold plaques with a large hanging emerald pendant |
| rama | necklace-gold-emerald | jewellery | jewellery | `necklace-gold-emerald` | library | Collar necklace of linked square gold plaques with a large hanging emerald pendant |
| dasharatha | necklace-gold-ruby | jewellery | jewellery | `necklace-gold-ruby` | library | Broad collar necklace of linked square gold plaques set with rubies, with a ruby teardrop pendant |
| krishna | necklace-gold-ruby | jewellery | jewellery | — | duplicate of dasharatha/necklace-gold-ruby | Necklace of square gold plaques embossed with lotuses, one deep-red ruby drop pendant |
| lakshmana-boy | necklace-gold-sapphire | jewellery | jewellery | — | skip: same as lakshmana/necklace-gold-sapphire | Round collar of gold beads with three blue sapphire drops |
| lakshmana | necklace-gold-sapphire | jewellery | jewellery | `necklace-gold-sapphire` | library | Round collar of gold beads with three blue sapphire drops |
| sita | necklace-pearl-gold | jewellery | jewellery | `necklace-pearl-gold` | library | Necklace of small pearls between gold beads with a teardrop gold pendant |
| narayana | necklace-pearl-sapphire | jewellery | jewellery | `necklace-pearl-sapphire` | library | Two strands of pearls with a small round gold pendant set with one blue sapphire |
| ravana | pearls-ruby-pendant | jewellery | jewellery | `pearls-ruby-pendant` | library | Single long strand of white pearls with one ruby drop pendant |
| valmiki | rudraksha-beads | jewellery | jewellery | — | duplicate of markandeya/rudraksha-mala | Loop of dark brown rudraksha prayer beads on a cord with a small tassel |
| vishvamitra | rudraksha-beads | jewellery | jewellery | — | duplicate of markandeya/rudraksha-mala | String of large dark-brown rudraksha beads laid in a loop |
| markandeya | rudraksha-mala | jewellery | jewellery | `rudraksha-mala` | library | Long rosary of brown rudraksha beads with a small russet tassel |
| markandeya | sacred-thread | jewellery | jewellery | — | duplicate of vishvamitra/sacred-thread | Sacred thread of plain white cotton strands, worn over the left shoulder |
| rishyasringa | sacred-thread | jewellery | jewellery | — | duplicate of vishvamitra/sacred-thread | Sacred thread of fine white cotton strands in a long loop with a small knot |
| vishvamitra | sacred-thread | jewellery | jewellery | `sacred-thread` | library | Plain white cotton sacred thread, several strands, laid in a loop with a small binding |
| rama-boy | crown-gold-emerald | jewellery | headwear | — | skip: same as rama/crown-gold-emerald | Tall tiered conical gold crown set with emeralds, a radiant gold sun-disc on its front, spire finial |
| rama | crown-gold-emerald | jewellery | headwear | — | signature: Rama's crown | Tall tiered conical gold crown set with emeralds, a radiant gold sun-disc on its front, spire finial |
| krishna | crown-gold-peacock | jewellery | headwear | — | signature: peacock-feather crown | Tall tiered pointed gold crown in ancient South Indian style, set with sapphires, one peacock feather at its f |
| dasharatha | crown-gold-ruby | jewellery | headwear | `crown-gold-ruby` | library | Tall tiered gold crown with a pointed finial, set with rubies, a radiant gold sun-disc on its front |
| ravana | crown-gold-ruby-crescent | jewellery | headwear | — | signature: Ravana's crown | One tall pointed gold crown set with large rubies and a few small blue-grey stones, topped by a gold crescent  |
| narayana | crown-gold-small | jewellery | headwear | `crown-gold-small` | library | Small tall tiered pointed gold crown in ancient South Indian style, set with sapphires and edged with pearls |
| brahma | crown-gold-tiered | jewellery | headwear | `crown-gold-tiered` | library | Tall tiered gold crown tapering to a lotus-bud finial, set with pale-blue teardrop gems |
| maricha | crown-iron-spiked | jewellery | headwear | `crown-iron-spiked` | library | Tall jagged crown of blackened iron with uneven spikes, thin gold bands and three dull smoky green-grey stones |
| lakshmana-boy | diadem-gold-sapphire | jewellery | headwear | — | skip: same as lakshmana/diadem-gold-sapphire | Slim open gold diadem band rising to a low point at the front, set with one blue sapphire |
| lakshmana | diadem-gold-sapphire | jewellery | headwear | `diadem-gold-sapphire` | library | Slim open gold diadem band rising to a low point at the front, set with one blue sapphire |
| dasharatha | hunting-turban | headwear | headwear | `hunting-turban` | library | Compact wrapped turban of saffron-orange cloth with a crimson band and a gold sun-disc clasp at the front |
| vishvamitra | sandal-wooden-left | garment | footwear | `sandal-paduka` | library | Plain wooden sandal (paduka), one of a pair, with a single round wooden toe-knob, seen from above |
| vishvamitra | sandal-wooden-right | garment | footwear | `sandal-paduka` | library | The matching second wooden sandal (paduka), seen from above |
| markandeya | sandal-wood-1 | footwear | footwear | — | duplicate of vishvamitra/sandal-wooden-left | Plain dark-wood toe-knob sandal (paduka), left |
| markandeya | sandal-wood-2 | footwear | footwear | — | duplicate of vishvamitra/sandal-wooden-right | The matching dark-wood toe-knob sandal (paduka), right |
| valmiki | sandal-wooden-left | garment | footwear | — | duplicate of vishvamitra/sandal-wooden-left | Plain carved wooden sandal: flat sole with one round wooden toe knob (one of a pair) |
| valmiki | sandal-wooden-right | garment | footwear | — | duplicate of vishvamitra/sandal-wooden-right | Plain carved wooden sandal: flat sole with one round wooden toe knob (one of a pair) |
| valmiki | antelope-skin-mat | prop | props | `antelope-skin-mat` | library | Spotted tawny antelope-skin meditation mat, roughly rectangular with natural edges |
| sita | basket-flowers | prop | props | `basket-flowers` | library | Shallow round woven cane basket full of pale mango-blossom sprays and bright orange-red Ashoka flowers |
| krishna | conch | prop | props | — | signature: Panchajanya | Large white spiral conch shell, polished, with a gold band at its mouth |
| narayana | conch-seat | prop | props | — | signature: his conch seat | His seat: a very large pure-white spiral conch shell lying on its side, overlaid with a thin pale-cream silk c |
| rishyasringa | fire-sticks-bundle | prop | props | `fire-sticks-bundle` | library | Bundle of straight pale fire sticks tied in the middle with a twist of grass |
| rishyasringa | ladle-ghee-wood | prop | props | `ladle-ghee-wood` | library | Long wooden ghee ladle of pale wood with a deep round bowl and a carved end, laid diagonally |
| vishvamitra | ladle-sacrificial | prop | props | `ladle-sacrificial` | library | Long-handled wooden sacrificial ladle with a carved spoon-shaped bowl, laid horizontally (thin at this scale;  |
| brahma | lotus-pink | prop | props | `lotus-pink` | library | Open pink lotus on a long green stem (the cut carries a tiny speck of the crimson dhoti hem at its top-right c |
| brahma | palm-leaf-vedas | prop | props | `palm-leaf-vedas` | library | Bound palm-leaf manuscript between carved dark wooden covers, tied with red string |
| maricha | pot-clay-water | prop | props | — | duplicate of rishyasringa/water-pot-clay | Round earth-brown clay water pot with a narrow neck, chipped rim and short spout |
| markandeya | staff-bamboo | prop | props | `staff-bamboo` | library | Tall straight bamboo walking staff with knotted joints, worn smooth at the grip |
| valmiki | staff-bamboo | prop | props | — | duplicate of markandeya/staff-bamboo | Long plain knotted bamboo walking staff, pale yellow-brown (thin at this scale) |
| rishyasringa | water-pot-clay | prop | props | `water-pot-clay` | library | Round-bellied unglazed red-brown clay water pot with a short spout and a loop handle |
| markandeya | water-pot-copper | prop | props | — | duplicate of vishvamitra/water-pot-copper | Round dull-copper water pot (kamandalu) with a curved spout and a loop handle over the top (reads a little lik |
| vishvamitra | water-pot-copper | prop | props | `water-pot-copper` | library | Polished copper water pot with a round body, a high loop handle and a curved spout (it reads close to a kettle |
| brahma | water-pot-gold | prop | props | `water-pot-gold` | library | Polished gold water pot with a slim spout and an arched handle |
| valmiki | water-pot-gourd | prop | props | `water-pot-gourd` | library | Hermit's water pot of dark brown dried gourd, round body, short spout, arched handle of twisted fibre (the cut |

## Norse

| from | item | kind now | folder | library id | decision | what it is |
|---|---|---|---|---|---|---|
| thor | belt-megingjord | accessory | clothing | — | signature: Megingjord | Very wide dark-brown leather belt set with square iron plates, heavy iron buckle |
| thor | cape-bear-fur | garment | clothing | `cape-bear-fur` | library | Short shoulder cape of shaggy dark-brown bear fur, two round bronze clasps joined by a chain |
| freyja | cloak-falcon-feather | garment | clothing | — | signature: her falcon cloak | Long cloak of overlapping brown-and-cream barred falcon feathers, shoulders to ankles, seen from the back |
| loki | cloak-short-black | garment | clothing | `cloak-short-black` | library | Short hooded shoulder cloak of black wool, dark-green lining, black toggle at the throat (came out with a hood |
| thor | coat-quilted-brown | garment | clothing | `coat-quilted-brown` | library | Broad knee-length quilted war coat of umber-brown padded leather, horizontal quilting, long sleeves, open fron |
| loki | coat-quilted-olive | garment | clothing | `coat-quilted-olive` | library | Slim knee-length quilted war coat of dark olive-green padded wool, vertical quilting, high collar, black leath |
| freyja | gown-rose | garment | clothing | `gown-rose` | library | Long flowing ankle-length gown of deep rose-pink wool, long flared sleeves, round neck, woven gold knotwork bo |
| thor | tunic-dark-red | garment | clothing | `tunic-dark-red` | library | Broad long-sleeved tunic of deep dark-red wool, brown woven knotwork band at neck, cuffs and hem (came out hip |
| loki | tunic-green-black | garment | clothing | `tunic-green-black` | library | Close-fitting long-sleeved knee-length tunic, deep emerald-green body, black sleeves, black stand collar, broa |
| loki | bracer-black-1 | armour | armour | `bracer-black` | library | Tall black leather bracer with three bronze buckles (came out long enough to read as a greave; one of a pair) |
| loki | bracer-black-2 | armour | armour | `bracer-black` | library | Matching bracer (one of a pair) |
| thor | byrnie-iron | armour | armour | `byrnie-iron` | library | Short-sleeved shirt of blackened iron ring mail with bronze-ring edging at neck, sleeves and hem (came out hip |
| loki | cuirass-lamellar-black | armour | armour | `cuirass-lamellar-black` | library | Sleeveless cuirass of black leather lamellae laced with dark-green cord, bronze rivets, shoulder straps, side  |
| thor | gauntlet-iron-1 | armour | armour | — | signature: Jarngreipr (pair) | Heavy gauntlet of dark forged iron, plated fingers, flared cuff (one of a pair) |
| thor | gauntlet-iron-2 | armour | armour | — | signature: pair of gauntlet-iron-1 | Matching gauntlet (one of a pair; both may be drawn as the same hand) |
| loki | helmet-iron-nasal | helmet | armour | `helmet-iron-nasal` | library | Open-faced pointed-round helmet of blackened iron with a green-patinated bronze brow band and nose guard; no h |
| thor | helmet-spectacle | helmet | armour | `helmet-spectacle` | library | Rounded iron helmet with a riveted spectacle eye-and-nose guard and a mail curtain at the neck and cheeks; no  |
| thor | mjolnir | weapon | weapons | — | signature: Mjolnir | Massive blocky hammer-head of dark forged iron with bevelled edges, short leather-wrapped wooden handle, iron  |
| thor | mjolnir-amulet | weapon | weapons | — | signature: Mjolnir (alternative) | Alternative hammer: a very short leather-wrapped handle under a broad flat dark-iron head whose ends flare out |
| loki | seax | weapon | weapons | `seax` | library | Slim single-edged long knife (seax), dark horn grip, bronze pommel and fittings, in a black leather sheath too |
| loki | brooch-serpent | jewellery | jewellery | `brooch-serpent` | library | Penannular cloak brooch of green-patinated bronze, a ring-serpent with its head at the top, long pin |
| freyja | necklace-brising | jewellery | jewellery | — | signature: the Brisingamen | Broad red-gold collar necklace of linked engraved gold plaques and gold beads, large faceted gold pendant at t |
| loki | boot-black-1 | footwear | footwear | `boot-black-laced` | library | Knee-high black leather boot laced up the side with green cord, dark-green turned-down cuff (one of a pair) |
| loki | boot-black-2 | footwear | footwear | `boot-black-laced` | library | Matching boot (one of a pair) |
| thor | boot-war-1 | footwear | footwear | `boot-war-studded` | library | Tall heavy dark-brown leather war boot with three iron-studded straps (one of a pair; the cut holds a tiny str |
| thor | boot-war-2 | footwear | footwear | `boot-war-studded` | library | Matching boot (one of a pair) |
| loki | shoe-sky-1 | footwear | footwear | — | signature: his sky-shoes (pair) | Soft pointed ankle shoe of thin black leather with a sea-green sheen, laced at the ankle (one of a pair) |
| loki | shoe-sky-2 | footwear | footwear | — | signature: pair of shoe-sky-1 | Matching shoe (one of a pair) |
| loki | net-flax | prop | props | `net-flax` | library | Hand-knotted fishing net of coarse pale flax yarn, square meshes, loose trailing ends |

## Slavic

| from | item | kind now | folder | library id | decision | what it is |
|---|---|---|---|---|---|---|
| baba-yaga | apron-sacking | garment | clothing | `apron-sacking` | library | Stained, ragged work apron of dark charcoal-grey sacking with a neck strap, ties and a torn hem |
| vasilissa | blouse-white-embroidered | garment | clothing | `blouse-white-embroidered` | library | Girl's long-sleeved white linen blouse, gathered neck, cornflower-blue embroidered bands at the shoulders and  |
| baba-yaga | cloak-hooded-moss | garment | clothing | `cloak-hooded-moss` | library | Long hooded cloak of very dark moss-green-black wool, the hem torn into ragged strips. The crop carries a smal |
| the-leshy | cloak-moss | garment | clothing | — | signature: the Leshy's moss cloak | Long hooded cloak of moss, grey lichen and fir boughs, ragged hem, open at the front. The crop carries small s |
| vasilissa | cloak-russet-hooded | garment | clothing | `cloak-russet-hooded` | library | Long hooded travelling cloak of warm russet-brown wool, fastened with a wooden toggle |
| the-traveller | coat-inside-out | garment | clothing | `coat-inside-out` | library | The same brown coat turned inside out: pale cream linen lining outside, raw stitched seams and loose threads d |
| the-leshy | coat-sheepskin | garment | clothing | `coat-sheepskin` | library | Long rough sheepskin coat, shaggy cream fleece outside, tanned brown leather edges, no belt, hanging open, one |
| the-traveller | coat-travel | garment | clothing | `coat-travel` | library | Plain knee-length brown wool travel coat, single-breasted with four wooden toggle fastenings, small stand coll |
| baba-yaga | dress-ash-homespun | garment | clothing | `dress-ash-homespun` | library | Very long narrow homespun shirt-dress of faded ash-brown coarse linen, long sleeves, darker patches, moss-gree |
| mokosh | girdle-flax-cord | garment | clothing | `girdle-flax-cord` | library | Thin plaited cord girdle of undyed flax in a loop, a knotted tassel at each end |
| baba-yaga | girdle-rope-bones | accessory | clothing | `girdle-rope-bones` | library | Girdle of knotted grey rope hung with three small yellowed animal bones and a bundle of dried herbs |
| the-leshy | leg-wrap-a | garment | clothing | `leg-wrap` | library | Leg wrap of pale birch bark bound with crossed bast cords, one of a pair |
| the-leshy | leg-wrap-b | garment | clothing | `leg-wrap` | library | The second birch-bark leg wrap |
| baba-yaga | overrobe-ash-felt | garment | clothing | `overrobe-ash-felt` | library | Long sleeveless open over-robe of dark ash-grey felted wool, rough and patched, frayed hem |
| vasilissa | sarafan-cornflower | garment | clothing | `sarafan-cornflower` | library | Long cornflower-blue linen sarafan (sleeveless pinafore dress) with a white-and-blue woven border down the fro |
| the-traveller | sash-red-ochre | accessory | clothing | `sash-red-ochre` | library | Long woven red-and-ochre sash belt with tasselled ends. The crop carries a small sliver of the bag's strap at  |
| mokosh | sash-red-white | garment | clothing | `sash-red-white` | library | Woven sash belt in a red and white diamond pattern, tied in a loop, with two red-and-white tassels |
| vasilissa | shawl-cream-flowers | garment | clothing | `shawl-cream-flowers` | library | Large cream wool shawl folded in a triangle, a border of small blue flowers, fringed edges. A tiny blue fleck  |
| the-traveller | shirt-embroidered | garment | clothing | `shirt-embroidered` | library | Long-sleeved white linen shirt-tunic with a side-fastened stand collar, red cross-stitch embroidery at collar, |
| mokosh | towel-embroidered | garment | clothing | `towel-embroidered` | library | Long narrow white linen ritual towel with red geometric cross-stitch bands at both ends and a short white frin |
| the-traveller | trousers-striped | garment | clothing | `trousers-striped` | library | Loose blue-grey striped linen trousers with a drawstring |
| mokosh | garland-flax-hanks | accessory | jewellery | `garland-flax-hanks` | library | Collar garland of twisted hanks of pale gold raw flax tied with thin brown cords, a ring |
| the-traveller | cap-felt-brown | garment | headwear | `cap-felt-brown` | library | Soft round brown felt cap with a turned-up brim |
| the-leshy | cap-sheepskin | garment | headwear | `cap-sheepskin` | library | Tall shaggy sheepskin cap with long fleece earflaps, fleece outside |
| vasilissa | headband-cornflower | accessory | headwear | `headband-cornflower` | library | Plain cornflower-blue ribbon headband with two long ribbon ends |
| baba-yaga | headscarf-moss | garment | headwear | `headscarf-moss` | library | Old dark moss-green wool headscarf with a faded charcoal border, knotted under the chin |
| mokosh | veil-linen | garment | headwear | `veil-linen` | library | Long plain undyed grey-beige linen head veil, hanging full length, hollow inside |
| the-leshy | wreath-birch-rowan | accessory | headwear | `wreath-birch-rowan` | library | Rough crown-wreath of bare birch twigs, fir sprigs, lichen and rowan-berry clusters |
| mokosh | wreath-rye-cornflower | accessory | headwear | `wreath-rye-cornflower` | library | Round wreath of golden rye ears with blue cornflowers and red poppies |
| the-leshy | bast-shoe-a | garment | footwear | `bast-shoe-large` | library | Very large woven birch-bark bast shoe (lapti) with a plaited rim, one of a pair |
| the-leshy | bast-shoe-b | garment | footwear | `bast-shoe-large` | library | The second large bast shoe |
| the-traveller | bast-shoe-a | garment | footwear | `bast-shoe-leg-wrap` | library | Woven birch-bark bast shoe (lapti) with a white linen leg wrap and cords, one of a pair |
| the-traveller | bast-shoe-b | garment | footwear | `bast-shoe-leg-wrap` | library | The second bast shoe with its leg wrap and cords |
| the-traveller | boot-left | garment | footwear | `boot-brown-tall` | library | The matching tall brown leather boot (drawn as the left boot) |
| the-traveller | boot-right | garment | footwear | `boot-brown-tall` | library | One tall brown leather boot, square toe, low heel (drawn as the right boot; the leftmost of the pair on the sh |
| vasilissa | boot-felt-left | garment | footwear | `boot-felt-valenok` | library | Tall felt winter boot (valenok) of undyed grey-cream felt, one of a pair |
| vasilissa | boot-felt-right | garment | footwear | `boot-felt-valenok` | library | Tall felt winter boot (valenok) of undyed grey-cream felt, the second of the pair |
| the-traveller | bag-canvas | prop | props | `bag-canvas` | library | Grey-brown canvas shoulder bag with a long strap and a buckled flap. The crop carries a tiny red speck of the  |
| vasilissa | bowl-birch | prop | props | `bowl-birch` | library | Plain round turned birch-wood bowl, empty |
| mokosh | bowl-grain | prop | props | `bowl-grain` | library | Low round brown clay offering bowl heaped with golden grain |
| baba-yaga | broom | prop | props | `broom` | library | Rough kitchen broom: a long crooked bare birch pole with a bundle of dry birch twigs bound with twine |
| mokosh | distaff | prop | props | `distaff` | library | Long thin carved wooden distaff, laid horizontally, a small bundle of combed pale flax at one end. Its carved  |
| vasilissa | doll | prop | props | — | signature: her mother's magic doll | Tiny hand-carved peg doll of pale limewood, painted face (dot eyes, rosy cheeks, small smile), cream smock and |
| baba-yaga | iron-mortar | prop | props | — | signature: her flying mortar | Great tall mortar of dark rust-streaked iron, slightly flared, two riveted iron bands, open at the top. The cr |
| the-traveller | lantern | prop | props | `lantern` | library | Small square hand lantern, black iron frame with a carrying ring, translucent horn panes, a lit candle stub in |
| baba-yaga | pestle | prop | props | — | signature: steers the mortar | Long heavy wooden pestle of dark oak with a rounded club-like grinding end worn grey with use |
| the-leshy | pouch-birch-bark | prop | props | `pouch-birch-bark` | library | Small pouch of folded birch bark with a flap, on a plaited bast cord |
| vasilissa | skull-on-stick | prop | props | — | signature: Baba Yaga's glowing skull, story prop | Long rough peeled wooden stick with a human skull on its top end, the eye sockets blazing gold-red. The crop c |
| mokosh | spindle | prop | props | `spindle` | library | Small carved wooden drop spindle with a red-brown clay whorl and wound pale flax thread, shown diagonally. The |
| the-leshy | staff-pine-root | prop | props | `staff-pine-root` | library | Long gnarled staff made from a whole young pine trunk, tangled roots at one end, a few needle sprigs at the ot |
| the-traveller | stick-hazel | prop | props | `stick-hazel` | library | Plain straight walking stick of peeled hazel wood. The crop carries a small sliver of the bag's bottom above i |
| the-leshy | whip-plaited | prop | props | `whip-plaited` | library | Plaited brown leather whip, short thick wooden handle, long lash in loose coils |

## Celtic

| from | item | kind now | folder | library id | decision | what it is |
|---|---|---|---|---|---|---|
| mrs-sullivan | apron-blue-check | garment | clothing | `apron-blue-check` | library | Plain work apron of faded blue-grey checked cotton with long ties |
| mrs-sullivan | blouse-cream-linen | garment | clothing | `blouse-cream-linen` | library | Loose cream linen blouse, gathered round neck, sleeves rolled to the elbow |
| the-gentry | breeches-grey-green | garment | clothing | `breeches-grey-green` | library | Dark grey-green cloth knee breeches, buttoned at the knee |
| the-gentry | cloak-hooded-green-black | garment | clothing | `cloak-hooded-green-black` | library | Long full ankle-length hooded cloak of very dark green-black wool, deep empty hood, plain hem, tied at the thr |
| mrs-sullivan | cloak-hooded-indigo | garment | clothing | `cloak-hooded-indigo` | library | Long full hooded cloak of deep indigo-blue wool, tied at the throat. The crop carries a tiny dark corner at it |
| the-gentry | jacket-green | garment | clothing | `jacket-green` | library | Close-fitting long-sleeved moss-green wool jacket, stand collar, a row of small pewter buttons, short flared s |
| mrs-sullivan | petticoat-madder-red | garment | clothing | `petticoat-madder-red` | library | Ankle-length madder-red flannel petticoat skirt with a dark band near the hem |
| the-gentry | robe-grey-green-silver | garment | clothing | `robe-grey-green-silver` | library | Long open robe-coat of pale grey-green silk, long trailing sleeves, silver embroidery of thorny vines at hem a |
| mrs-sullivan | shawl-rust-plaid | garment | clothing | `shawl-rust-plaid` | library | Square rust-red and brown plaid wool shawl folded into a triangle, short fringe |
| mrs-sullivan | skirt-brown-homespun | garment | clothing | `skirt-brown-homespun` | library | Long full ankle-length skirt of dark brown homespun wool, gathered at the waist |
| the-gentry | dart-pouch | accessory | weapons | `dart-pouch` | library | Narrow hanging pouch-quiver of dark grey-green leather on a thin strap |
| the-gentry | fairy-darts | weapon | weapons | `fairy-darts` | library | Bundle of three small slender darts: pale hawthorn shafts, small white flint heads, grey feather fletching, bo |
| the-gentry | brooch-silver-thorns | jewellery | jewellery | `brooch-silver-thorns` | library | Round silver penannular cloak brooch shaped as a ring of thorns, long pin |
| the-gentry | cap-red-pointed | garment | headwear | `cap-red-pointed` | library | Tall pointed soft cap of scarlet-red wool with a turned-up brim |
| mrs-sullivan | cap-white-linen | garment | headwear | `cap-white-linen` | library | White frilled linen cap with a blue-grey ribbon band and ties |
| the-gentry | boots-tall-grey | garment | footwear | `boots-tall-grey` | library | Pair of tall soft dark grey-brown leather boots, cut as one piece (the two boots touch) |
| the-gentry | shoes-green-buckled | garment | footwear | `shoes-green-buckled` | library | Pair of small fine pointed green leather dancing shoes with square silver buckles, cut as one piece |
| mrs-sullivan | egg-shells | prop | props | `egg-shells` | library | Small heap of a dozen broken white and pale brown empty egg-shell halves with jagged rims, one piece. The crop |
| mrs-sullivan | red-hot-poker | prop | props | `red-hot-poker` | library | Long plain black iron fire poker with a ring handle, the tip glowing red-hot orange |
| the-gentry | staff-blackthorn | prop | props | `staff-blackthorn` | library | Long crooked walking staff of black thorn wood, small thorns along it, curled knotted head. The crop carries a |
