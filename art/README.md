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

## AI clips (owner, 2026-11-24)
Image-to-video clips bring 2-3 key action beats per video to life; the other beats stay paintings
with camera moves. Default model: PixVerse V6, 720p, 5 s, no audio (70 credits). The start frame is
the approved painting; the motion prompt keeps its style, faces and clothes and shows only what the
source text supports. Expect some style softening and small layout changes; review the faces at
full size. First test: `experiments/painting-test/image2video-test.md`.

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
  long list of things that "stay still", which makes the model freeze the scene;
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
| Ravana | `characters/ravana/ravana-sheet-v1.png` (royal court look) | Approved 2026-11-22 |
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

Cost note (2026-11-23): GPT Image 2.5 Flare image2image, 9:16, 2k, medium now costs 24 credits
with one reference and **38 with two** (was 30).
