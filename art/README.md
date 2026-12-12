# Art: painted characters and scenes

Painted art for the lore videos, in the Rama style (angular planar shading like carved wood,
2-3 tones, dry-brush texture, warm golden key light, violet-indigo shadows). Model: GPT Image 2.5
Flare on OpenArt. Exact prompt wording for sheets, scenes and plates: `prompt-templates.md`.
The stage is run with the `/art` skill, after the storyboard plan is built (automatic, no gate since v3.0): the plan decides the
paintings (one per `visual.plan` id, with its brief and figures), and the art run paints exactly those.

## Folders
| Path | Contents |
|---|---|
| `characters/<name>/` | Reusable character sheets (one combined 4k sheet: four full bodies (front, 3/4 front, side, back) + two face close-ups (front, 3/4); owner, 2026-12-12; older sheets keep their layout) and a `<name>-sheet.md` with the prompt, sources and design choices. Reused across videos. |
| `videos/<slug>/` | One folder per video: backgrounds, scene paintings, `art-notes.md`. OpenArt keeps a matching folder per video. Scene paintings are named after their plan id: `scene-<id>.png` (e.g. `scene-5-jar.png`), repaints `scene-<id>-v2.png`; Studio matches them to the plan by that name. |
| `characters/<name>/wardrobe/` | Wardrobe sheet(s), `cut-vN/` (raw pieces), `items/<id>.png` (named items; replaced ones in `items/old/`), `wardrobe.json`. |
| `videos/<slug>/kits/` | Kit cards: character sheet + the items one painting needs, one per figure (`scene-<id>-<name>.png`). |
| `videos/<slug>/clips/` | AI clips made from approved paintings (`scripts/art/fetch_clip.mjs`, named `clip-scene-<id>.mp4`; the raw downloads stay in `clips/originals/`). |
| `videos/<slug>/<name>.mask.json` | Optional ripple mask shapes for a painting (`scripts/art/make_mask.py`). |

## Character sheet and wardrobe (owner, 2026-11-24)
A character who changes outfit or props between scenes gets two sheets:
- **Character sheet** (`characters/<name>/<name>-sheet-vN.png`): who they are, face and body only, in a
  plain neutral base garment (no helmet, armour, weapon or jewellery, empty hands). It never changes.
- **Wardrobe sheet** (`characters/<name>/wardrobe/<name>-wardrobe-vN.png`): no person, only their items
  (garments, armour, helmets, weapons, jewellery, props), each alone on plain parchment. Cut into
  `wardrobe/items/<id>.png` by `ui/tools/cut_wardrobe.py` + `studio-tool name-items`; `wardrobe.json`
  lists each item's kind, description, basis (source line or design choice) and `set`.
- **At least two attire sets per wardrobe (owner, 2026-11-25).** Every wardrobe holds two or more
  complete, clearly different outfits, e.g. an everyday or court dress and a battle or travel outfit,
  each with its own garments and, where it fits the character, armour and helmet. Signature weapons,
  jewellery and props that go with any outfit are `"set": "shared"`. Each item's `set` in
  `wardrobe.json` names its outfit (`"everyday"`, `"battle"`, ...); Studio counts the outfits from these
  tags and offers an add-on wardrobe to any character with fewer than two. What the sources give is
  used first; the rest is a design choice that suits the character and the mythology, noted as such
  in `basis`.
- The storyboard plan says what each figure wears in each painting (`plan.wear`). For each painting,
  `ui/tools/kit_card.py` glues the character sheet and only those items into one **kit card**
  (`videos/<slug>/kits/`), uploaded to OpenArt as that figure's single reference. So a weapon or helmet
  appears only in the scenes that list it, and a two-figure scene still has two references
  (33-38 credits; each extra reference would add 14).
- Tested on Athena for the Arachne video (scenes 1 and 6, 2026-11-24): she wore exactly the items on her
  card. Used from the next video on; older characters keep their single sheet until a video dresses them.

## Every painting shows action, checked against the source (owner, 2026-11-29)
A painting shows the story **happening**, not someone thinking about it. For each beat, paint the most
dramatic, visible moment the source gives: the battle, the deed, the confrontation, with the figures doing
something with their whole bodies (drawing a bow, striking, fleeing, kneeling, recoiling), and the other
figures in that moment present and reacting.
- **A line about a thought, memory, fear or realisation is painted as the event behind it.** "Ravana remembered
  Brahma's words" is the battle where Rama's arrows beat him (Griffith 6.59.17-19), not Ravana alone on a throne.
  (vishnu-born-human 8-remember, 2026-11-29: the plan painted him brooding on his throne; the owner had it
  repainted as the battle.) A quiet or reflective painting only when the owner asks for one.
- **Fact-check every brief and prompt in the primary text, not only the fact-sheet line.** Read the cited verse
  and the verses around it (`node scripts/sources/show.mjs <work> <ref>-<ref>`, a few before and after): where
  it happens, who is there, what each one does and holds, what is destroyed or won. Use those details in the
  scene (6.59: Rama rides on Hanuman's back; his arrows kill Ravana's driver and horses and shatter car, flag and
  wheel; Ravana drops his bow; an arrow splits his crown).
- **Where the script's wording and the text disagree** (place, time, who is there), say so to the owner in the
  plan or art notes. Don't quietly pick one. Anything the text does not give is labelled a design choice.
- **State the body count in the prompt**: heads and arms per figure ("exactly ten heads, exactly two arms"),
  or the model adds extra limbs and heads (8-remember-v2 got ghost arms; 1, 3, 4 and 8 got 11-13 heads).

## Plans follow the paintings (owner, 2026-11-29)
When a repaint or edit shows a different scene from its plan's brief (another setting, action, figures, outfits
or composition), the same run updates that plan so the brief, the clip brief (`animate`) and every later step
describe the painting that exists: `art/videos/<slug>/edits/plan-<id>.json` (a `reason` plus only the fields that
change: `brief`, `figures`, `wear`, `setting`, `animate`) applied with
`node ui/tools/studio-tool.mjs plan-update <slug> <id> <file>`. It changes nothing else (never narration, titles or
captions), keeps a backup and undoes itself if validate-storyboard fails. The owner sees the change at the scenes gate
(gate 2). First used on 8-remember (vishnu-born-human): throne hall to the battle.

## Edits in code (owner, 2026-11-29)
Fixes that only remove, cover, move or recolour what is already in an image (extra heads or limbs, a stray
object, a colour) are done in code, free: `ui/tools/local_edit.py` (run it without arguments for its help;
Studio: Edit > **Edit in code (free)**). Its JSON recipe stays in the image's `edits/` folder as the record, and
the result is saved as the next `-vN`. Anything that must be newly painted (pose, face, expression, a new figure
or object) needs the OpenArt edit. First used on 3-scorn (vishnu-born-human): 12 heads to 10.
An image edited in code has no matching OpenArt resource (the old `resource:<id>` is the unedited picture), so
a clip or an OpenArt edit of it uploads the file itself (`studio-tool.mjs file-info`, `openart_upload_sign`,
`studio-tool.mjs upload`, `openart_upload_metadata_get`). Studio knows which files these are from the recipes in
`edits/` (each names its `out`) and tells the run.

## AI clips (owner, 2026-11-24)
Image-to-video clips bring every beat to life (v3.0, 2026-12-08: one clip per beat, at most `format.maxClips` 10,
within the 1,200-credit cap; a beat whose clip the budget trim drops stays a painting with a camera move). Default model: PixVerse V6, 720p, 5 s, no audio (70 credits). The start frame is
the approved painting; the motion prompt keeps its style, faces and clothes and shows only what the
source text supports. Expect some style softening and small layout changes; review the faces at
full size. First test: `experiments/painting-test/image2video-test.md`.

**Cause before effect, and a calm caption band (owner, 2026-12-12; every niche).** Video models often reverse
cause and effect, so every clip prompt writes the action in the order it happens: "first the chain snaps, then
Fenrir lunges"; "first the horn sounds, then the wolves answer". And nothing important happens in the caption
band (just above the bottom fifth of the frame) at the moment of a key action: faces and the action stay above it.
**One take** (niche config `format.camera` `"one-take"`, gods-doomsday): each clip is a transition from one
painting to the next (`startFrame` + `endFrame`), the last back to the first; see the art skill and
`docs/prd-gods-doomsday-camera-style.md`.

**Every clip prompt opens with the lore (owner, 2026-11-27).** The image-to-video model only sees
the painting, so the prompt first tells it the story at that moment, in two or three plain sentences
taken from the fact sheet (older videos: the lore dossier) and the scene's script line: where we are in the story, what has
just happened, who each figure is, and the emotion of the moment (grief, fear, awe, anger, tenderness).
Then the motion. This keeps the scene true and gives the faces the right feeling.
- **The dead, the sleeping and the unconscious stay completely still**, and the prompt says so by name
  ("the male bird lies dead on the sand and does not move at all: no breathing, no head or wing
  movement; only the hen moves"). This is the one exception to "no long list of things that stay
  still" below. (Valmiki 1-hook-hen and 4-curse, 2026-11-27: the prompt said only "her mate", and the
  model raised the dead bird to his feet.)
- Who acts and who reacts follows the lore: a figure the story has already left (the fowler who has
  fled) exits or stays small; nothing happens that the text has not reached yet.
- **Objects behave as objects (owner, 2026-12-07).** Every prop in the painting that matters to the beat
  (a mortar, a cart, a throne, a cauldron, a weapon, a bowl, a boat) gets its behaviour written into the brief
  and the prompt: where it rests, whether it stays put, and who moves it and how. A set-down object stays
  exactly where it is ("the cauldron stands on the fire and does not move, slide or lift");
  a held tool moves only with the hand that holds it ("he stirs it with the ladle in his hand"); an object something rides or pulls moves with it, the rider stays in or on it. Nothing
  floats, glides, slides or drifts on its own unless the lore says it does.
  This is the second exception to "no long list of things that stay still": the objects that must stay
  are named, with their place.
- **The lore always wins (owner, 2026-12-07).** When the source says an object moves by itself or
  carries someone (a flying chariot, a self-moving hut, a mortar a witch rides), the brief and the prompt
  follow the source over this rule and over any Studio default: they cite the line and say exactly how it
  moves and who is in or on it ("she rides standing inside the iron mortar, which carries her forward as
  she pushes it along with the pestle"). Check the fact sheet for every moving object before writing the
  brief, and flag it in the brief and the run's summary ("lore: she rides the mortar [S1]"), so the owner
  sees what the source says. Retellings do not count: if only modern versions make it fly, it does not fly.
  (Baba Yaga 1-hook-mortar, 2026-12-07: the prompt said the mortar "rocks and glides toward the gate" without
  saying she was in it; the model walked the witch forward on foot and floated the empty mortar beside her.
  The tale has her "riding in a great iron mortar and driving it with the pestle" (Wheeler); it never says
  it flies.)
- Context first, motion second, the shared STYLE ending last. The full prompt goes into `art-notes.md`.

**Every clip is a living scene (owner, 2026-11-25).** A clip that only moves a hand is a waste of
credits (Sleipnir 2-offer and 3-stallion: the builder and Loki only moved a hand). Each brief and
each clip prompt:
- plays out what happens at that moment in the lore and its script line, as a short sequence over the
  5 seconds (start, middle, end), not one gesture;
- moves **every visible character with the whole body**: steps, turns, leans, rises, kneels, reaches,
  speaks with changing expression; others react (turn, exchange glances, lean in, recoil, murmur,
  nod). A hand gesture alone is never enough;
- moves **the setting** wherever it fits, at least two things: wind in hair, cloaks, manes, grass and
  trees; fire, smoke and embers; rain, snow or mist; water; drifting clouds; birds; dust; shifting
  light and shadow;
- picks one camera move that suits the beat;
- names only what must not change (faces, costumes, the figures' number and the architecture), not a
  long list of things that "stay still", which makes the model freeze the scene (except the dead,
  sleeping or unconscious, who are always named as still, and the key objects, which are always given
  their place and who moves them: see above);
- still keeps the painting's style, no morphing, no new figures, no text, nothing the source does not
  have at that moment.

## Character rules (owner, 2026-11-22)
1. **Supporting characters never resemble the main character.** No shared skin colour, face,
   hair, crown, jewellery style or garment colours. Each must be told apart at a glance, even
   small in the background.
2. **They complement the main character's colour scheme and support him.** Their palettes are
   chosen to sit well beside his and keep him the focus of the frame (for example, against
   Kumbhakarna's blue-black skin, gold, maroon and dark blue: warm skin, ivory, gold and ruby).
3. **Describe every other character fully in the prompt.** When a scene uses only the main
   character's sheet as a reference, the model copies that sheet onto everyone else. Spell out
   each other figure's skin, face, hair, crown and clothes, contrasting with the sheet, and state
   that the sheet applies to the main character only. A character who recurs gets their own
   sheet, passed as a second reference.
4. **Text first.** Read the primary-text description of a character before drawing them. Anything
   the text does not state (skin colour, moustache, garment colour) is a design choice, flagged
   for the owner in the sheet's notes.

## Character sheets
| Character | Sheet | Status |
|---|---|---|
| Kumbhakarna | `characters/kumbhakarna/kumbhakarna-sheet-v1.png` | Approved 2026-11-22 |
| Ravana | `characters/ravana/ravana-sheet-v2.png` (**one head**, neutral: plain charcoal wrap, bronze-brown skin, curled moustache, long straight hair; the owner's design choice, 2026-12-03; v1 ten-headed court look kept in the folder) + `wardrobe/` (11 pieces: court: ivory silk dhoti, yellow upper cloth, gold-ruby belt; battle: black battle dhoti, black scale cuirass, crescent war belt; shared: ruby crescent crown, pearls, crescent sword, spear, black horn bow) | v1 approved 2026-11-22; v2 waiting for the owner's approval (maricha-deer, 2026-12-03); wardrobe waiting for the owner's approval |
| Pandora | `characters/pandora/pandora-sheet-v1.png` (bridal finery) | Approved by the owner in Studio 2026-11-23 (pandora video) |
| Zeus | `characters/zeus/zeus-sheet-v1.png` (Olympian look, thunderbolt) | Approved by the owner in Studio 2026-11-23 (pandora video) |
| Arachne | `characters/arachne/arachne-sheet-v1.png` (dyer's daughter, working clothes) | Approved by the owner in Studio 2026-11-24 (arachne video) |
| Athena | `characters/athena/athena-sheet-v3.png` (neutral: fair, golden braid, plain grey chiton; v1 in `old/`, v2 with helmet/aegis/shuttle kept) + `wardrobe/` (10 items: peplos, mantle, aegis, helmet, shield, spear, shuttle, belt, armbands) | v3 approved by the owner in Studio 2026-11-24 (arachne video); wardrobe used for scenes 1 and 6 |
| Sleipnir | `characters/sleipnir/sleipnir-sheet-v1.png` (grey, eight legs, plain saddle and bridle) | Waiting for the owner's approval (sleipnir video, 2026-11-25) |
| Builder (giant in human disguise) | `characters/builder/builder-sheet-v1.png` (brown work clothes) | Waiting for the owner's approval (sleipnir video) |
| Freyja | `characters/freyja/freyja-sheet-v1.png` (neutral, cream shift) + `wardrobe/` (3 items: gown, falcon-feather cloak, Brising necklace) | Waiting for the owner's approval (sleipnir video) |
| Loki | `characters/loki/loki-sheet-v1.png` (neutral, ochre tunic) + `wardrobe/` (5 items: tunic, short cloak, flax net, sky-shoes x2) | Waiting for the owner's approval (sleipnir video) |
| Svadilfari (the builder's stallion) | `characters/svadilfari/svadilfari-sheet-v1.png` (dark bay draught horse, four legs, rope-trace harness) | Waiting for the owner's approval (sleipnir video, 2026-11-25) |
| Thor | `characters/thor/thor-sheet-v1.png` (neutral, oatmeal tunic) + `wardrobe/` (5 items: tunic, belt of strength, Mjolnir, iron gauntlets x2) | Waiting for the owner's approval (sleipnir video). Prompts that name "Thor, god of thunder" can be refused by the model's safety filter |
| Minos | `characters/minos/minos-sheet-v1.png` (neutral, stone-grey chiton) + `wardrobe/` (11 items: court robe, cloak, gold circlet; war tunic, cuirass, crested helmet, shield; shared laurel wreath, sword, libation bowl, sceptre) | Waiting for the owner's approval (the-minotaur video, 2026-11-26) |
| Poseidon's bull | `characters/poseidon-s-bull/poseidon-s-bull-sheet-v1.png` (neutral, unadorned dark chestnut bull) + `wardrobe/` (9 pieces: herd halter, lead rope, bell collar; offering gold horn sheaths x2, fillets, garland, sea-blue back-cloth; shared nose ring) | Waiting for the owner's approval (the-minotaur video) |
| The Minotaur (Asterius) | `characters/the-minotaur/the-minotaur-sheet-v1.png` (bull head, man's body, sackcloth wrap) | Waiting for the owner's approval (the-minotaur video) |
| Theseus | `characters/theseus/theseus-sheet-v1.png` (olive-green tunic, belt, sandals, empty hands) | Waiting for the owner's approval (the-minotaur video) |
| Valmiki | `characters/valmiki/valmiki-sheet-v1.png` (neutral, pale wrap, salt-and-pepper jata and beard) + `wardrobe/` (11 pieces: river: bark wrap, bark girdle, undyed cloth; hermitage: ochre dhoti, ochre shawl, wooden sandals x2; shared: gourd pot, rudraksha, antelope-skin mat, bamboo staff) | Waiting for the owner's approval (valmiki-first-verse video, 2026-11-26) |
| Brahma | `characters/brahma/brahma-sheet-v1.png` (neutral, slate-grey wrap, golden skin, four faces, four arms) + `wardrobe/` (12 pieces: divine: white silk dhoti, pale-gold sash, gold crown; ritual: crimson dhoti, crimson shawl, gold girdle; shared: lotus, palm-leaf Vedas, gold pot, crystal beads, gold armlets x2) | Waiting for the owner's approval (valmiki-first-verse video) |
| Indra | `characters/indra/indra-sheet-v1.png` (olive-brown skin, silver crown with sapphires, sky-blue silk, silver jewellery, empty hands) | Waiting for the owner's approval (vishnu-born-human, 2026-11-29) |
| Dasharatha (young prince) | `characters/dasharatha/dasharatha-sheet-v1.png` (neutral, sand-cream dhoti, golden-tan skin, moustache, wavy hair tied at the nape) + `wardrobe/` (11 pieces: hunt: crimson hunting tunic, saffron turban, bracer; night: ivory night robe, maroon shawl; court: saffron dhoti, crimson upper cloth, ruby sun-disc crown; shared: ruby necklace, red-scabbard sword, bow-and-quiver) | Waiting for the owner's approval (dasharatha-curse, 2026-11-30) |
| Kausalya | `characters/kausalya/kausalya-sheet-v1.png` (night attire: blue sari with silver border and veil, pearls, silver-streaked braid) | Waiting for the owner's approval (dasharatha-curse) |
| The hermit's son | `characters/the-hermit-s-son/the-hermit-s-son-sheet-v1.png` (deep brown boy, coiled jata, bark wrap, blackbuck skin) | Waiting for the owner's approval (dasharatha-curse) |
| The blind father | `characters/the-blind-father/the-blind-father-sheet-v1.png` (very old, milky blind eyes, white jata and beard, ash-grey bark cloth) | Waiting for the owner's approval (dasharatha-curse) |
| Rishyasringa | `characters/rishyasringa/rishyasringa-sheet-v1.png` (neutral, pale-grey wrap, fair glowing skin, high topknot, beardless youth) + `wardrobe/` (10 pieces: forest: bark wrap, spotted deerskin, munja-grass girdle; rite: tussar dhoti, tussar upper cloth, jasmine garland; shared: sacred thread, ghee ladle, clay water pot, fire sticks) | Waiting for the owner's approval (dasharatha-sacrifice, 2026-12-01) |
| Vasishtha | `characters/vasishtha/vasishtha-sheet-v1.png` (old royal priest: white bun and long beard, ash lines, pure white dhoti and upper cloth, sacred thread) | Waiting for the owner's approval (dasharatha-sacrifice) |
| Sumantra | `characters/sumantra/sumantra-sheet-v1.png` (counsellor-charioteer: deep brown skin, short grey beard, indigo turban and tunic, off-white shoulder cloth) | Waiting for the owner's approval (dasharatha-sacrifice) |
| Vishvamitra | `characters/vishvamitra/vishvamitra-sheet-v1.png` (neutral, pale wrap, umber skin, black squared beard, tall black jata coil, amber eyes) + `wardrobe/` (11 pieces: rite: rust-red dhoti, blackbuck skin, kusha girdle; travel: short ash-grey dhoti, brown wool shawl, wooden sandals x2; shared: rudraksha, sacred thread, copper pot, sacrificial ladle) | Waiting for the owner's approval (vishvamitra-asks-rama, 2026-12-02) |
| Maricha | `characters/maricha/maricha-sheet-v1.png` (storm-grey-green fiend, wild smoky mane, tusks, four gold arm rings, ragged black wrap; not neutral) + `wardrobe/` (9 pieces: hermit: deerskin wrap, grass-rope girdle, clay water pot; fiend: spiked iron crown, black leather war kilt, iron-studded belt; shared: two gold armlets, battle axe (its cut carries armlet halves)) | Sheet waiting for the owner's approval (vishvamitra-asks-rama); wardrobe waiting (maricha-deer, 2026-12-03) |
| Maricha (golden deer) `maricha-golden-deer` | `characters/maricha-golden-deer/maricha-golden-deer-sheet-v1.png` (gold coat with silver spots, rose flanks, sapphire-tipped antlers, black-and-white face, ruby and turquoise at the ears, lazulite neck band and hoofs, rainbow tail [S1 3.42.5]) | Waiting for the owner's approval (maricha-deer, 2026-12-03) |
| Sita | `characters/sita/sita-sheet-v1.png` (neutral, pale grey bodice and skirt, golden skin, single long black braid) + `wardrobe/` (11 pieces: court: lotus-pink silk sari and bodice, gold bell girdle; exile: amber silk sari and bodice, bark mantle, flower basket; shared: pearl hair jewel, pearl-and-gold necklace, gold bangles, gold bell anklet) | Waiting for the owner's approval (maricha-deer, 2026-12-03) |
| Lakshmana (adult, series) | `characters/lakshmana/lakshmana-sheet-v2.png` (neutral, grey wrap, fair golden skin, wavy shoulder-length black hair, clean-shaven, a grown warrior; aged up from the boy's sheet) + `wardrobe/` (same 10 pieces as the boy's: court: indigo silk dhoti, cream silk upper cloth, gold-sapphire diadem and necklace; road: short indigo dhoti, tan sash, lizard-skin guard; shared: indigo quiver, indigo-scabbard sword, ash-wood bow) | Waiting for the owner's approval (maricha-deer, 2026-12-03) |
| Lakshmana (boy) `lakshmana-boy` | `characters/lakshmana-boy/lakshmana-boy-sheet-v1.png` (neutral, grey wrap, fair golden skin, short wavy black hair, about 14; moved from `lakshmana/` 2026-12-03) + `wardrobe/` (a copy of the 10 pieces above) | Waiting for the owner's approval (vishvamitra-asks-rama) |
| Rama (adult, series) | `characters/rama/rama-sheet-v1.png` (neutral, off-white wrap, deep-blue skin, high bun) + `wardrobe/` (11 pieces: court: yellow silk dhoti, green silk shawl, emerald sun-disc crown, emerald necklace; exile: bark wrap, bark upper cloth, fibre belt; shared: quiver, bracer, sword, great bow) | Waiting for the owner's approval (vishnu-born-human, 2026-11-29) |
| Baba Yaga | `characters/baba-yaga/baba-yaga-sheet-v1.png` (neutral, grey-brown sacking shift; tall, gaunt, bony, ashen grey-green skin, long hooked iron nose, wild grey matted hair) + `wardrobe/` (9 pieces: hut: ash homespun dress, sacking apron, moss headscarf; ride: hooded moss cloak, ash felt over-robe, rope girdle with bones; shared: iron mortar, pestle, broom) | Waiting for the owner's approval (baba-yaga, 2026-12-06) |
| Vasilissa | `characters/vasilissa/vasilissa-sheet-v1.png` (neutral, oatmeal-cream shift; slight girl of about 14, fair rosy skin, grey-blue eyes, one long honey-brown braid) + `wardrobe/` (10 pieces: home: white embroidered blouse, cornflower sarafan, ribbon headband; journey: russet hooded cloak, cream flowered shawl, felt boots x2; shared: wooden doll, birch bowl, skull on a stick) | Waiting for the owner's approval (baba-yaga) |
| The stepsisters | `characters/the-stepsisters/the-stepsisters-sheet-v1.png` (both on one sheet: elder tall, black braid, wine-red sarafan; younger short, plump, copper-red braids, mustard sarafan) | Waiting for the owner's approval (baba-yaga) |
| The stepmother | `characters/the-stepmother/the-stepmother-sheet-v1.png` (about 45, black sarafan with plum-gold brocade, plum headdress and black kerchief, garnet beads, iron keys) | Waiting for the owner's approval (baba-yaga) |
| The gentry (trooping fairy host) | `characters/the-gentry/the-gentry-sheet-v1.png` (neutral, charcoal tunic; very tall, gaunt, moon-pale ivory skin, dark green eyes, long straight black hair, human ears) + `wardrobe/` (11 pieces: host: green-black hooded cloak, green jacket, grey-green breeches, tall boots; revel: red pointed cap, grey-green silver robe, green buckled shoes; shared: fairy darts, dart pouch, silver thorn brooch, blackthorn staff) | Waiting for the owner's approval (aos-si, 2026-12-07) |
| Mrs. Sullivan | `characters/mrs-sullivan/mrs-sullivan-sheet-v1.png` (neutral, oatmeal shift; about 25, ruddy freckled skin, hazel eyes, chestnut-auburn bun) + `wardrobe/` (9 pieces: home: brown skirt, cream blouse, rust plaid shawl, blue checked apron; out: indigo hooded cloak, madder-red petticoat, white linen cap; shared: egg-shells, red-hot poker) | Waiting for the owner's approval (aos-si); sheet softer than the house style |
| The changeling | `characters/the-changeling/the-changeling-sheet-v1.png` (seated; old man's wizened face, sallow skin, bald with white wisps, frayed linen smock) | Waiting for the owner's approval (aos-si); body reads as a tiny old man, not an infant |
| Rama (boy) `rama-boy` | `characters/rama-boy/rama-boy-sheet-v1.png` (neutral, off-white wrap, deep-blue skin, about 15, beardless, long wavy hair with curls at the temples; made younger from the adult sheet) + `wardrobe/` (a copy of Rama's 11 pieces) | Waiting for the owner's approval (maricha-deer, 2026-12-03) |
| Helmold (priest of Bosau, chronicler) | `characters/helmold/helmold-sheet-v1.png` (tonsured, lean, about 45-50, plain dark brown wool cassock with hood and leather belt, empty hands; no wardrobe, the plan gives him no `wear`) | Waiting for the owner's approval (chernobog, 2026-12-08); softer shading than the house style |
| The Leshy | `characters/the-leshy/the-leshy-sheet-v1.png` (neutral, bark-brown hip wrap; huge, whole body in matted grey-brown hair with a moss tinge, heavy nose, pale grey-green eyes, long beard, no horns) + `wardrobe/` (11 pieces: sheepskin: ungirdled sheepskin coat, sheepskin cap, bast shoes x2; forest-lord: moss cloak, birch-rowan wreath, birch-bark leg wraps x2; shared: plaited whip, birch-bark pouch, pine-root staff) | Waiting for the owner's review (leshy, 2026-12-10) |
| The traveller | `characters/the-traveller/the-traveller-sheet-v1.png` (neutral, oatmeal shirt; lean young man of about 24, wheat-blond bowl cut, blue eyes, clean-shaven) + `wardrobe/` (13 pieces: travel: brown coat, the same coat inside out, felt cap, boots x2; village: embroidered shirt, red sash, striped trousers, bast shoes x2; shared: lantern, canvas bag, hazel stick) | Waiting for the owner's review (leshy) |
| Mokosh (carved idol) | `characters/mokosh/mokosh-sheet-v1.png` (neutral: slender pale lime-wood idol, smooth blank face, long carved braid, plain carved robe, no ornament) + `wardrobe/` (9 pieces, all design choices: feast: embroidered towel, rye-cornflower wreath, red-white sash; flax: linen veil, flax-hank garland, flax girdle cord; shared: spindle, distaff, grain bowl) | Waiting for the owner's review (mokosh, 2026-12-10); the plan dresses her in nothing |
| The friend | `characters/the-friend/the-friend-sheet-v1.png` (about 30, olive-tan, curly dark hair, short beard, grey linen shirt, charcoal-brown vest, slate trousers, black boots) | Waiting for the owner's review (leshy); close-up profile faces right |
| The Fenris-wolf `fenris-wolf` | `characters/fenris-wolf/fenris-wolf-sheet-v1.png` (one head, four legs; ash-grey fur, charcoal back and tail, ember eyes with small flames; no collar or chain; snarl close-up) | Waiting for the owner's review (ragnarok, 2026-12-12) |
| Surt | `characters/surt/surt-sheet-v1.png` (fire giant: charred-rock skin with molten cracks, flame hair and beard, iron-plate kilt, sword brighter than the sun in his right hand) | Waiting for the owner's review (ragnarok) |
| Odin (armed for Ragnarok) | `characters/odin/odin-sheet-v1.png` (old, grey beard, golden helmet, silver ring-mail byrnie, indigo tunic, midnight-blue cloak, spear Gungner; two eyes, per the plan) | Waiting for the owner's review (ragnarok) |

Cost note (2026-11-23): GPT Image 2.5 Flare image2image, 9:16, 2k, medium now costs 24 credits
with one reference and **38 with two** (was 30).
