# Art: painted characters and scenes

Painted art for the lore videos, in the Rama style (angular planar shading like carved wood,
2-3 tones, dry-brush texture, warm golden key light, violet-indigo shadows). Model: GPT Image 2.5
Flare on OpenArt. Exact prompt wording for sheets, scenes and plates: `prompt-templates.md`.
The stage is run with the `/art` skill, after the storyboard plan is approved: the plan decides the
paintings (one per `visual.plan` id, with its brief and figures), and the art run paints exactly those.

## Folders
| Path | Contents |
|---|---|
| `characters/<name>/` | Reusable character sheets (one combined 4k sheet: four full bodies + two faces) and a `<name>-sheet.md` with the prompt, sources and design choices. Reused across videos. |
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
- **Fact-check every brief and prompt in the primary text, not only the dossier line.** Read the cited verse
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
captions), keeps a backup and undoes itself if validate-storyboard fails. The storyboard approval covers the plan,
so the owner approves it again in Studio. First used on 8-remember (vishnu-born-human): throne hall to the battle.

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
Image-to-video clips bring 2-3 key action beats per video to life; the other beats stay paintings
with camera moves. Default model: PixVerse V6, 720p, 5 s, no audio (70 credits). The start frame is
the approved painting; the motion prompt keeps its style, faces and clothes and shows only what the
source text supports. Expect some style softening and small layout changes; review the faces at
full size. First test: `experiments/painting-test/image2video-test.md`.

**Every clip prompt opens with the lore (owner, 2026-11-27).** The image-to-video model only sees
the painting, so the prompt first tells it the story at that moment, in two or three plain sentences
taken from the approved lore dossier and the scene's script line: where we are in the story, what has
just happened, who each figure is, and the emotion of the moment (grief, fear, awe, anger, tenderness).
Then the motion. This keeps the scene true and gives the faces the right feeling.
- **The dead, the sleeping and the unconscious stay completely still**, and the prompt says so by name
  ("the male bird lies dead on the sand and does not move at all: no breathing, no head or wing
  movement; only the hen moves"). This is the one exception to "no long list of things that stay
  still" below. (Valmiki 1-hook-hen and 4-curse, 2026-11-27: the prompt said only "her mate", and the
  model raised the dead bird to his feet.)
- Who acts and who reacts follows the lore: a figure the story has already left (the fowler who has
  fled) exits or stays small; nothing happens that the text has not reached yet.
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
  sleeping or unconscious, who are always named as still: see above);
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
| Rama (boy) `rama-boy` | `characters/rama-boy/rama-boy-sheet-v1.png` (neutral, off-white wrap, deep-blue skin, about 15, beardless, long wavy hair with curls at the temples; made younger from the adult sheet) + `wardrobe/` (a copy of Rama's 11 pieces) | Waiting for the owner's approval (maricha-deer, 2026-12-03) |

Cost note (2026-11-23): GPT Image 2.5 Flare image2image, 9:16, 2k, medium now costs 24 credits
with one reference and **38 with two** (was 30).
