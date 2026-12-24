# Art: painted characters and scenes

Painted art for the lore videos, in the Rama style (angular planar shading like carved wood,
2-3 tones, dry-brush texture, warm golden key light, violet-indigo shadows). Model: GPT Image 2.5
Flare on OpenArt (owner, 2026-12-16: it stays the primary image model after comparing the others; don't switch
without asking). Exact prompt wording for sheets, scenes and plates: `prompt-templates.md`.
The stage is run with the `/art` skill, after the storyboard plan is built (automatic, no gate since v3.0): the plan decides the
paintings (one per `visual.plan` id, with its brief and figures), and the art run paints exactly those.

## Folders
| Path | Contents |
|---|---|
| `characters/<name>/` | Reusable character sheets (one combined 4k sheet: four full bodies (front, 3/4 front, side, back) + two face close-ups (front, 3/4); owner, 2026-12-12; older sheets keep their layout) and a `<name>-sheet.md` with the prompt, sources and design choices. Reused across videos. |
| `videos/<slug>/` | One folder per video: backgrounds, scene paintings, `art-notes.md`. OpenArt keeps a matching folder per video. Scene paintings are named after their plan id: `scene-<id>.png` (e.g. `scene-5-jar.png`), repaints `scene-<id>-v2.png`; Studio matches them to the plan by that name. |
| `characters/<name>/wardrobe/` | Wardrobe sheet(s), `cut-vN/` (raw pieces), `items/<id>.png` (named items; replaced ones in `items/old/`), `wardrobe.json`. |
| `wardrobes/<mythology>/` | The shared wardrobe library (owner, 2026-12-17): eight item folders, `catalog.json` (the index), a `contact.jpg` per folder. See "Wardrobe library". |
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
- The storyboard plan says what each figure wears in each painting (`plan.wear`), from the wardrobe library
  first (below) and the character's own wardrobe for signature items. For each painting,
  `ui/tools/kit_card.py` glues the character sheet and only those items into one **kit card**
  (`videos/<slug>/kits/`), uploaded to OpenArt as that figure's single reference. So a weapon or helmet
  appears only in the scenes that list it, and a two-figure scene still has two references
  (33-38 credits; each extra reference would add 14).
- Tested on Athena for the Arachne video (scenes 1 and 6, 2026-11-24): she wore exactly the items on her
  card. Used from the next video on; older characters keep their single sheet until a video dresses them.

## Wardrobe library (owner, 2026-12-17)
Clothes, armour, weapons, jewellery, headwear, footwear and props that anyone of a mythology could wear or hold are
shared, in `art/wardrobes/<mythology>/` (egyptian, greek, hindu, norse, slavic, celtic; japanese when it has items):
- Eight folders in every mythology: `clothing` (garments, belts, girdles, sashes), `armour` (armour, helmets, shields,
  bracers), `weapons`, `jewellery`, `headwear` (crowns, diadems, fillets, caps, turbans, veils, wreaths), `footwear`,
  `props` (things held or carried), `tack` (animal gear and an animal's ornaments). Each folder has a `contact.jpg`.
- `catalog.json` is the index the code reads (never the folders): id -> folder, files (a pair has two), description,
  basis, outfit, and `from` (the character wardrobe item it was copied from).
- A plan's `wear` names a library item as `"<mythology>/<id>"`; a bare id is still the figure's own item. Kit cards take
  both (`kit_card.py ... --character <name>`). A character dressed only from the library needs no wardrobe sheet.
- **Signature items stay with their character** (`art/characters/<name>/wardrobe/`): anything that identifies one
  person (Hathor's horned crown, Mjolnir, Rama's great bow, Krishna's discus). Nobody else wears them.
- Items are **copied** in, never moved: character wardrobes and old videos' kit cards stay as they were. The first
  library came from the 33 character wardrobes (sorting list, reviewed by the owner: `docs/wardrobe-library-sort.md`).
- Tool: `node ui/tools/wardrobe_library.mjs` `find <mythology> [words]`, `files <ref>`, `add <character>/<item>
  <mythology>/<folder>/<id>` (a new generic item from a character wardrobe, when the owner asks), `file <slug> cut-vN
  ...` (below), `contacts <mythology>`. It never overwrites an item (a folder's `contact.jpg` index is rebuilt).

## Battle dress (owner, 2026-12-23)
On a battlefield every warrior who is fighting wears armour, even when the passage never mentions it; a silk-clad
prince beside an armoured general reads as not being in the fight. Not for non-combatants (Krishna as charioteer, a
messenger, a sage), scenes away from the fight, or a figure the source says fought without it. No two figures in one
painting share armour, none looks like the main character's, and a warrior keeps his armour across the video.
Signature garments may go over it (Yudhishthira's green shawl). Rules: storyboard skill "Battle dress". First made for
drona-half-truth: `hindu/cuirass-silver-lamellar` (Yudhishthira), `hindu/cuirass-iron-riveted` (Bhima),
`hindu/cuirass-gold-lamellar` (Arjuna), with `cuirass-bronze-scale` (Drona) and `cuirass-black-scale`
(Dhrishtadyumna) already in the library.

## One combined wardrobe sheet per video (owner, 2026-12-19; `docs/prd-combined-wardrobe.md`)
For every plan built from 2026-12-19 on (the storyboard has a `wardrobe` object); older plans keep the per-character
wardrobes above.
- The plan dresses figures from the library first, taking close matches. Whatever exists nowhere yet goes on the
  storyboard's `wardrobe.make` list: new generic items as `"<mythology>/<id>"` (with `folder`, `description`, `basis`,
  `pair`), signature items as a bare id with `for` (the figure).
- The art run paints the whole list on **one** sheet, `art/videos/<slug>/wardrobe/<slug>-wardrobe-vN.png` (20 credits,
  at most 12 items a sheet), cuts it into `cut-vN/`, and files each piece with `wardrobe_library.mjs file`:
  - generic items go into `art/wardrobes/<mythology>/<folder>/`, with a catalog entry that has `madeFor` and
    `review: "new"`. They can be used at once, show a "new" badge in Library > Wardrobe library, and are marked
    `review: "approved"` when the owner approves that video's scenes (gate 2);
  - signature items go into `art/characters/<name>/wardrobe/items/` and `wardrobe.json`.
- The two-attire-sets rule (2026-11-25) does not apply: nothing is painted that the plan does not wear.
- **Made by the owner as one sheet (2026-12-22; replaces one item at a time, 2026-12-21):** above the Art card's wardrobe
  table, one **Prompt** / **Copy prompt** / **Upload sheet** bar covers every item still to make. The prompt
  (`ui/server/itemPrompt.mjs` `sheetPrompt`; text to image, plain light parchment, the STYLE block from
  `prompt-templates.md`) lays the items out in a numbered grid in reading order (up to 4 columns; a pair side by side in
  one cell; long weapons laid horizontally). Studio saves the upload in `art/videos/<slug>/wardrobe/uploads/sheet-vN`,
  cuts it with `cut_wardrobe.py` into the next `cut-vN` and matches each piece to its item by its place in the grid
  (`wardrobeUpload.mjs` `matchSheet`: its row by height, then the row split at its widest gaps). A row whose shapes don't
  add up is not filed; its items stay "to make" and the next prompt lists only them. Everything placed is filed in one
  `wardrobe_library.mjs file` call, exactly like the art run's sheet (library items marked new until gate 2). An item cut
  in several parts keeps its largest and is flagged on the card. Credits spent outside Studio are not counted in the ledger.

## Location sheets (owner, 2026-12-21; `docs/prd-camera-moves-and-locations.md` part B)
Niches whose config has `format.locations` (mahabharata only for now; gandhari-curse was planned before and keeps
none). Characters stay the same across videos because they have sheets; places now do too, so a series looks like one
world.
- **The library:** `art/locations/<mythology>/<id>/sheet-vN.png` plus `catalog.json` per mythology (`places`: name,
  file, preview, description, basis, madeFor, review). Shared by every niche. Tool: `node ui/tools/location_library.mjs`
  `find <mythology> [words]`, `list`, `file <slug> <ref> <image>`. Never overwrites; a new version is `-v2`.
- **What a sheet shows:** one 16:9 image, text2image, 4k (about 20 credits), **no people or animals**: a wide
  establishing view across the top half, one low or eye-level view and one high or overhead view below it, and a strip of
  materials and details (stone, wood, cloth, banners, plants, colours). Neutral daylight, the place in its normal state:
  time of day, weather, damage, the battle or the flood belong to the paintings, as a neutral character sheet leaves the
  costume to the kit card. No text on the sheet.
- **Which places:** only places that come back: one on the niche's recurring list (`format.locations.recurring`,
  described in its style sheet), or one used by two or more paintings in the video. Everything else stays as words in
  the plan's `setting`. A sheet is made when a video first needs it, never in advance.
- **The plan:** `plan.location: "<mythology>/<id>"`. A place the library lacks goes in the storyboard's
  `locations.make` (`ref`, `name`, `description`, `basis`); a plan in such a niche always writes the `locations`
  object, even empty. validate-storyboard refuses a place that is neither in the library nor listed.
- **The art run:** the sheets step paints each listed place after the character and wardrobe sheets, saves it with
  `studio-tool.mjs save-image <slug> <id>-sheet-vN.png <url> --sub locations` and files it with
  `location_library.mjs file`: it joins the library at once, marked `review: "new"`, reviewed when the owner
  approves that video's scenes (gate 2). Paintings wait until every listed place is filed.
- **In the paintings:** every painting at a known place copies its description into the prompt in words (free; this
  does most of the work). At most `format.locations.maxRefs` (3) paintings a video also take the sheet as a reference
  (about 14 credits each, `{"location": "<ref>", "image": "<sheet>"}` after the figures'): only where the place is
  large in frame (an establishing view, a crane-down or overhead move, the payoff's wide view). Over the budget cap these
  references are the first thing dropped. Takes never use location sheets.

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
- **Account for every hand and object** (owner, 2026-12-21; template 2's HANDS AND OBJECTS block): say where each
  figure's every hand is and what it holds, give every countable thing as an exact number ("exactly 7 (seven)
  arrows"), say where each key prop rests, and close with "nothing else": no extra hands or limbs, no hand without
  its own arm and body, no hand reaching in from outside the frame, no figures, animals or objects beyond those named.
  eklavya-thumb scene 4 got a stray hand on Eklavya's head and eight arrows for seven. Check both when reviewing.

## The opener and the loop shift (pipeline v3.1, owner 2026-12-16)
New videos only (`docs/prd-retention-v3.1.md`). **The opener:** the first plan item's `opener` (`face`, `eye` or
`object`) makes painting 1 open close on that subject: it is the first frame and the Reel's cover, so it must stop
the scroll at phone size, with the screen hook (3-6 words, about the middle of the frame for 3 s) over it; keep the
subject's eyes out of that band. **The loop shift:** the last plan item's `loopShift` (`grade-night`, `grade-ash`,
`grade-red`, `darken`, `flicker-off`, `flicker-on`) brings painting 1 back at the loop with one change made in code
(`renderer/src/LoopShift.tsx`, no credits), resting on the story's outcome; it eases off in the last frames so the
replay starts clean. A real change of content (the city under water) would need a paid image edit; ask the owner.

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
within the 1,200-credit cap; a beat whose clip the budget trim drops stays a painting with a camera move). **New one-take
videos (owner, 2026-12-16) use camera-led takes instead: one Vivix W1 take per two paintings, see "Camera-led takes"
below.** For videos made before, the model is PixVerse V6, 720p, 5 s, no audio (70 credits). The start frame is
the approved painting; the motion prompt keeps its style, faces and clothes and shows only what the
source text supports. Expect some style softening and small layout changes; review the faces at
full size. First test: `experiments/painting-test/image2video-test.md`.

**Cause before effect, and a calm caption band (owner, 2026-12-12; every niche).** Video models often reverse
cause and effect, so every clip prompt writes the action in the order it happens: "first the chain snaps, then
Fenrir lunges"; "first the horn sounds, then the wolves answer". And nothing important happens in the caption
band (just above the bottom fifth of the frame) at the moment of a key action: faces and the action stay above it.
**One take** (the video's camera, niche config `format.camera` `"one-take"`: gods-doomsday from 2026-12-12, every niche for videos planned from 2026-12-15 (owner); older videos keep drift through `format.videoLimits`): each clip is a transition from one
painting to the next (`startFrame` + `endFrame`), the last back to the first; see the art skill and
`docs/prd-gods-doomsday-camera-style.md`. **The bridge (owner, 2026-12-15):** each transition passes through one
thing that fills the whole frame (a face, a blade, a flame, a robe, a wave) and the next painting opens on its match,
large in frame, so the change hides inside it instead of jumping (fall-of-dwarka clips 3 and 5). Paint the next
picture so it shows that match; the plan's `bridge` names both.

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

## Camera moves (owner, 2026-12-21; `docs/prd-camera-moves-and-locations.md` part A)
Niches whose config has `format.cameraMoves` (mahabharata only for now; gandhari-curse keeps the older rules). Six
named moves, each with a job, so the camera carries the story; every move stays brisk and the world stays alive.
| `plan.move` | Use it for |
|---|---|
| `push` | the default: push-in, track, parallax |
| `low-angle-push` | power, judgement, a verdict |
| `crane-down` | from the scale of the world down to one person |
| `pull-back` | from a close object out to its consequence |
| `short-arc` | a two-person confrontation: 30-45 degrees, about 3 s, stopping before the faces turn enough to morph |
| `overhead` | fate looking down: held or slowly descending, never a spiral |
- **Compose the angle in the brief first.** A low-angle push on an eye-level painting is only a zoom: the brief says
  "seen from low", "seen from overhead", or gives the wide or high view a crane-down comes down from, and the painting
  is painted that way.
- **One hero move a video** (`plan.heroMove: true`, a move other than `push`), on the reversal painting or the payoff.
  Its take gives it the move in full; it is written into the existing take's prompt, at no extra cost.
- **The skip list** (never in a clip brief or take prompt): 360 or backward orbits (faces, hands and clothes morph),
  FPV or drone fly-throughs, spirals, pendulum swings, vertical arcs, the camera tracking a walking figure, lip movement.
- validate-storyboard warns (never refuses): a painting without a move, no hero move or more than one, a hero move off
  the reversal and payoff, an angle the brief doesn't compose, a skip-list move in a clip brief, the same named move
  three paintings in a row.

## Quick transitions (owner, 2026-12-21; `docs/prd-quick-transitions.md`; niche `format.transitions`, mahabharata only)
- A quick transition fills a short pause in the narration (`format.transitions.sec`, 2.5 s) between two takes with a
  5 s Vivix W1 image2video clip played at `rate` (2x). Background movement only: the camera lifts, drops or travels;
  dust, leaves, light, water move; an object may fly. No new faces, no new actions, nothing the lore lacks.
- At most `max` (4) a video, only between takes, never after the last scene (the loop stays continuous), never in
  the first 2 s. Narration stays within the cap; with the pauses the video runs at most `retention.maxTotalSec` (65 s; owner, 2026-12-22, raised from 60 only to make room for the
  transitions: the narration's own cap is unchanged).
- **Order for new videos (PRD part J):** the scene plan marks each hand-over `continuous` or `quick` and lists the
  quick ones in the storyboard's `transitions` (no `src`), so every length check counts the pauses. After gate 2 one
  **Make the clips** run writes the take and transition prompts, then one making run paints the sheet, takes its own
  panel picks, makes the end frames from the next takes' approved paintings and submits takes and transitions
  together. Gate 3 shows them in playing order (Take 1, Transition 1, Take 2, ...); the owner re-picks a panel or
  remakes a clip there. After Fill, Studio adds the clips and re-times the voice and the joins. A take that ends at a
  quick hand-over holds its own last painting: no landing reference, no morph.
- **Takes first (owner, 2026-12-24; `docs/prd-takes-first-joins.md`; the Mahabharata default for new videos):**
  paintings play in two-painting camera-led takes (`format.takes`); a change of painting inside a take is a
  frame-filling bridge. A quick transition goes only where the story **jumps in time or place**, at most 3 a video; it
  may sit after any painting (a quick mark splits the take there, so a take may hold one painting) and is listed by
  `joinsOf` (scripts/lib.mjs) on the transitions storyboard. It plays **over the words** (`format.transitions.mode`:
  over) like a part L transition, superimposed at both ends (0.4 s), or as a pause where the owner asks for silence.
  **Joins in motion:** a take starts with the camera already moving from frame 0 (on its painting); the take before a
  transition ends on its own painting still moving; a transition reaches its end frame only in its last 0.3 s, still
  travelling, and `match_takes.py --write` writes `until` (where it comes to rest) so its still tail is never shown.
  After every preview Studio runs `scripts/video/check_stalls.py` and lists any still stretch at a join on the Preview
  card. The part L chain below stays for the videos made with it (`videoLimits`).
- **Transitions anywhere (PRD part L, owner 2026-12-22; `format.transitions.anywhere`, the videos made with it, through `videoLimits`):**
  every painting gets its own Vivix image2video clip from its painting to the next painting or to the sheet panel of
  the transition after it; transitions sit between any two paintings, up to 6, for drama (whip-pan to another
  character, crane or lift, push through fire, smoke or water, an object's flight, light passing), never two kinds
  alike in a row, at least 4 s apart. Each plays **over** the narration (no time added, ending on the next painting's
  first word) or is a **pause** (silence, adds 2.5 s; the whole video at most 65 s).
  **No pauses** (owner, 2026-12-22): every transition plays over the words, after a painting with at least 5.5 s of
  words; a pause stopped the narration mid-flow and the picture seemed to stand still. Each clip is cut where it comes
  to rest on its panel (`match_takes.py`), and a take narration is cut in the middle of its real silences, edge to edge
  with no air added (`tts.py` TakeEngine). Every transition is superimposed at both ends (renderer `CHAIN_FADE_SEC`,
  0.4 s): it fades in over the end of the clip before it, and the next clip fades in over its end.
  **One transition board per video** (owner, 2026-12-22): all the transitions are placed first, then one 6-frame
  sheet is painted with a frame for each; a board made again covers every transition, never only new ones
  (Ashvatthama keeps its two boards, made before this rule).
- **The transitions storyboard (PRD part K, owner 2026-12-22):** between gate 2 and Make the clips, the Clips card shows
  the video as a strip (each take's paintings, and at every join between takes continuous or a quick transition). The
  owner switches joins (**Add a breath** / **Make continuous**: `transition_sheet.mjs handover`, then the length is
  measured again, free) and presses **Make the transition storyboard** (about 22 credits: the prompts and the 6-panel
  sheet of opening frames, default panel picks, end frames; no clip). Make the clips then uses that board as it is
  (no second sheet). Not a gate: without a board, Make the clips paints the sheet itself.
- Older videos that add transitions after their takes (Clips card, Quick transitions): **Plan the transitions** (art model: `prompts/transitions.json` and one
  6-panel sheet, GPT Image 2.5 Flare 4:5 4k, cropped by `ui/tools/transition_sheet.mjs crop`) -> the owner picks a
  panel each -> **Make the clips** (start frame = the panel, end frame = the next take's first frame,
  `transition_sheet.mjs end-frame`) -> gate 3 with the takes -> **Add the transitions** (`transition_sheet.mjs apply`;
  then voice, which adds the pauses, then the joins re-time by themselves).
- The take before a transition plays until its scene's words end and is cut; the transition plays; the next take
  starts at its first frame with no fade (`match_takes.py` treats the join like a hard cut). `check_takes.py` checks each
  transition's opening against its panel and its landing against the end frame; `check_cuts.py` lists the cut into a
  transition as planned, not a pop. Re-loop the music at the new total (`length.json` `totalSec`).

## Camera-led takes (owner, 2026-12-16)
New one-take videos are animated in **long takes, the camera doing the moving**. Big character motion
was making viewers leave, and it is where the AI breaks (extra limbs, see-through doubles, faces changing).
This replaces "Every clip is a living scene" for those videos. Every other rule above still applies: the lore
first, the dead stay still, objects behave as objects, the lore always wins, cause before effect, a calm caption band.
Videos made before keep one clip per painting (`format.videoLimits[slug].takes: null`).

- **Model and settings** (niche config `format.takes`): Vivix W1, **element2video**, 720p, 9:16 (it comes out
  720x1264), up to 15 s, about 90 credits for 15 s (quote it with `openart_model_cost` first). Its soundtrack is
  removed by `fetch_clip.mjs`; our voice, music and sound effects play over it.
- **One take per two paintings** (`format.takes.paintings`), in plan order: take 1 = paintings 1+2, take 2 = 3+4,
  and so on; an odd last painting gets a take of its own. Each take **lands on the next take's first painting**, and
  the last one on painting 1 (the loop). It's named after its first painting: `clip-scene-<first id>.mp4`.
- **Hard cuts: no niche uses them now** (mahabharata turned them off, owner 2026-12-21: in Gandhari's preview the cuts,
  with the frozen hold before each, felt sudden; every hand-over is one continuous move again). The rule as it was, for
  a niche that turns them back on (`format.hardCuts`; `docs/prd-mahabharata-niche.md` section B): the reversal scene and the payoff scene each open a new take with a
  hard cut. The painting before each has plan `transition: "cut"`, so its take ends there (`takeGroups` in
  `scripts/lib.mjs`: a take may then hold one painting). The take before a cut ends **on its own painting**: no landing
  painting as a reference, no morph, the camera settling on its last painting. The take after it opens on its own first
  painting at full composition, with no morph in. `match_takes.py --write` ends the outgoing take at its file's end, or,
  for a take that morphs anyway, on the last calm frame before the bridge starts. It writes `cut: true` (no `blend`) on
  the next take's first scene, and TakeTrack switches on that frame with no fade. Never at the loop. validate-storyboard
  refuses a cut in any other niche, or more cuts than the niche names, and warns when the reversal paragraph (Notes
  `Reversal: ¶N`) or the payoff doesn't start with one.
- **Insert crops: no niche uses them now** (mahabharata turned them off, owner 2026-12-21: the 1 s close-ups snapped
  in as sudden zooms, and one, on "iron" in Gandhari, framed empty sky instead of the bolt). The rule as it was, for a
  niche that turns them back on (`format.inserts`; `docs/prd-mahabharata-niche.md` C; check every crop on a marked
  copy of its painting before using it): no new art. Fill picks 2-3 close-ups (an eye, a hand, an object) from the approved paintings, each about 1 s on the
  word that names it, drawn over the take with a slow push and depth parallax (`renderer/src/clips/Insert.tsx`). So
  a painting that will give an insert needs that detail painted large and clear enough to hold at 2-3x zoom.
- **Joins (owner, 2026-12-17):** `scripts/art/match_takes.py --write` cuts each take half a second of playback before
  its bridge's peak and fades the next take in over it, so the fade is complete when the bridge is thickest (cut at
  the peak, the bridge cleared under the fade into the take's own landing and showed two framings of one painting:
  sekhmet-destruction at 25 s). The last take ends on its peak and take 1's opening frame fades in over the final
  0.5 s, so the loop closes on painting 1 even when the last take never quite lands on it.
- **The loop lands on take 1's real first frame (owner, 2026-12-21).** Gandhari's last take landed on a close-up of
  the blindfold knot (the plan's bridge) while take 1 opens on her pointing hand: the end never met the start. So the
  last take's landing reference is **the first frame of take 1's clip as it will be used**, cut with
  `node ui/tools/studio-tool.mjs first-frame <slug> <take 1 clip>` (when take 1 is remade in the same run, the last
  take waits for it), and its bridge clears onto exactly that frame, never onto an invented close-up.
- **Joins are checked every time (owner, 2026-12-21).** Studio runs `match_takes.py --write` by itself after every
  voice run and every Fill of a voiced video with camera-led takes (the joins are timed on the voice); its report is on
  the Preview card.
- **Seamless joins (owner, 2026-12-21): the full rules are `docs/seamless-joins.md`.** In short: a take opens exactly on
  Image 1 (same framing and pose) and holds its landing for its last 2.5-3 s; Studio checks every take when it arrives
  (`scripts/art/check_takes.py`: opening, landing, bridge, brightness; failures in red on the Clips grid, remade only by
  the owner); the join fade is 0.5-1 s by how well the frames match, with the incoming take's brightness matched
  (`tone`); no render uses stale joins; every preview is scanned for pops (`scripts/video/check_cuts.py`) and a join
  that pops gets the longest fade and a new render once.
- **Prompts in two steps, shown in Studio (owner, 2026-12-21):** the art model writes every take prompt into
  `art/videos/<slug>/prompts/takes.json`; a second run (the cheaper model) submits exactly those prompts, fetches and
  reviews. Studio shows each take's full prompt under it on the Clips grid.
- **References, not frames:** the take's paintings and the one it lands on go in as `Image 1..n` (visualReferences
  with their OpenArt URLs). Image 1 is the opening frame, the middle ones are the beats, the last is where it lands.
  This keeps the painted 2D look all the way through. In image2video mode (start and end frame only) the model
  invented the middle and drifted to smooth 3D (fall-of-dwarka test, `art/videos/fall-of-dwarka/tests/README.md`).
- **The camera tells the story.** For each painting, one clear camera move: a slow push-in toward a face or the
  key object, a crane up or down, an **arc** around the frozen moment, a tracking move along a row of figures or a
  blade, a parallax drift (the foreground passing close), a rack focus. **Brisk, never sluggish** (owner): an arc is
  a quarter-orbit in about 3 s, a push-in covers real ground. Say "smooth, weighty, like a crane and dolly on a film
  set; no shaking, no zoom bursts".
- **The characters act the moment (owner, 2026-12-22).** The Ashvatthama clips were nearly all camera: the figures
  hardly moved. In every clip the main figure now performs the action its painting and words show, as a real movement
  over seconds (draws and looses the bow, swings the sword through the charge, hurls the weapon, pries the gem free and
  holds it out, turns and walks away, drops to the knees), and the figures around answer it (loose their arrows, step
  back, turn to look, bow). The action gets about the first two thirds of the clip, with the camera moving along with
  it (a slow push, arc or track that keeps it in frame); then the camera's move into the end frame. Only actions the
  source gives; no blow lands on screen, no blood or wound, no lip movement.
- **Camera leads, the world is alive (owner, 2026-12-21; replaces "the figures hardly move").** Gandhari's takes,
  prompted "almost still, like a painting that breathes", came out with whole seconds where nothing moved: the people
  around the main figure and the surroundings looked frozen. The camera still tells the story and nobody does big
  actions the story doesn't have (no walking off, spinning round or swinging for show), but in every timed part:
  - **every living figure** breathes visibly, blinks, shifts weight, and the hands and head make small natural
    movements; the main figure's face shows the beat's feeling (lips as she speaks, a tear, a jaw tightening);
  - **the figures around them react** to the moment: mourners rock and turn their heads, soldiers grip spears and
    glance at each other, a crowd stirs and looks; never a frozen row;
  - **at least three things in the surroundings move** all the time, named in the prompt: smoke, ash, dust, embers,
    fire, birds, banners, grass, leaves, water, waves, clouds, rain, light flickering, hair and cloth in the wind;
  - **the camera never stops**: no hold longer than about a second anywhere, not at the start, a hand-over or the end
    (a take that ends with the camera "holding still on the full composition" freezes on screen);
  - the dead, sleeping and unconscious still stay completely still, named (the lore rule above), and objects still
    behave as objects.
  Say it in the prompt in those words ("everyone alive breathes and moves a little; the people around react; the
  smoke, birds and banners keep moving; the camera never stops"), never "almost still", "holds still" or "frozen"
  about a living figure.
- **Every hand-over is one continuous camera move that morphs into the next painting** (owner: never a hard cut).
  The move passes through the plan's `bridge` (the blade's gleam fills the frame and becomes the grass spike; the
  camera rises into the smoke that opens on the next sky) and the next painting **subtly morphs in**. Write "no cut,
  one continuous shot" at every hand-over; the fall-of-dwarka camera test cut twice where the prompt only said
  "descends into".
- **Time marks from the scenes.** The take's length and its marks come from the planned seconds of its scenes (the
  storyboard's `durationSec`, about 2.2 words a second): the morph into painting 2 at about the first scene's length,
  the landing at about the two scenes' total, then about a second settled on the landing painting. A take is only as
  long as its scenes need (up to 15 s); one made longer than its scenes plays too fast or fails the check (fill can
  speed a part up to 1.2x at most).
- **Prompt order:** the lore at that moment, then the timed parts (`0-5 s, Image 1: …; 5-7 s: the move between …;
  7-12 s, Image 2: …; 12-14 s, into Image 3: …`), each with its camera move, what little the figures do, and the
  objects' behaviour, then the camera feel, then the paintings' own STYLE block (flat planes, dry-brush texture,
  "not a 3D render, no smooth CGI shading, no glow or starburst effects"), then "exactly two arms, no morphing of
  faces, no new figures, no text".
- **Both ends hold the painting's pose (owner, 2026-12-17).** Takes are cut together where their frames match
  (continuous takes, `scripts/art/match_takes.py`), and a head that is raised at the end of one take but bowed at
  the start of the next makes a jump no camera move hides (markandeya-pralaya take 4 -> 5: the sage looked up as
  take 4 landed, take 5 opened with his eyes down and only looked up 2.9 s in). So: the take **opens exactly on
  Image 1's pose** (head angle, gaze, hands) and keeps that pose through its first second (the camera already moving: the pose holds, the shot never freezes), and **lands exactly on the last
  image's pose** and keeps it through the last second, the camera still drifting; no head turn, nod or change of gaze in either. Say it in the
  prompt ("in the first second and the last second the figures keep the paintings' exact pose: same head angle,
  same gaze").
- **The bridge fills the whole frame for a moment (owner, 2026-12-17).** The takes are cut at the bridge's peak
  and the next take fades in over it (superimposed, 0.5 s), so the bridge is what hides the join: the flash goes
  fully white, the robe covers the lens edge to edge, the wave or the mist fills the frame, for about a third of a
  second. Say it in the hand-over ("the light swells until the whole frame is white, then ..."). A bridge that only
  crosses part of the frame leaves the cut visible.
- **The last take turns into painting 1 only at the very end (owner, 2026-12-17).** It stays on the last painting
  through its scene, and the loop's bridge into painting 1 happens in its final second, ending on the bridge's
  peak. Then the video ends on that peak and replays cleanly, and the cut sits at the take's end without slowing the
  last scene (markandeya-pralaya's last take bridged too early, so its loop kept a weak matched cut).
- **Check the joins on review.** When the takes are in, run `match_takes.py storyboards/<slug>.storyboard.json`
  (without `--write`) before showing gate 3. A **poor match** (the take never landed) or a next take that starts
  more than about 1.5 s in (it opened on another pose and the matcher had to wait for it) makes that scene play
  slow: show it at gate 3 as a candidate for a redo, with the frames, instead of letting fill hide it.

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
| Zeus | `characters/zeus/zeus-sheet-v1.png` (Olympian look, thunderbolt; not neutral) + `wardrobe/` (9 pieces: olympian: storm-blue himation, ivory sceptre; disguise: brown hooded traveller's cloak, grey-brown tunic, leather belt, sandals x2; shared: thunderbolt, iron armband) | Sheet approved by the owner in Studio 2026-11-23 (pandora video); wardrobe waiting for the owner's review (deucalion-flood, 2026-12-17) |
| Pyrrha | `characters/pyrrha/pyrrha-sheet-v1.png` (neutral, pale dusty-blue chiton; about 35, fair freckled skin, long wavy copper-red hair, green-grey eyes) + `wardrobe/` (10 pieces: everyday: saffron peplos, russet girdle, russet shawl; travel: olive chiton, oxblood hooded cloak, sandals x2; shared: grey veil-mantle, bronze pins x2) | Waiting for the owner's review (deucalion-flood, 2026-12-17) |
| Deucalion | `characters/deucalion/deucalion-sheet-v1.png` (neutral, slate-grey chiton; about 40, lean, light olive skin, short black curls, close black beard) + `wardrobe/` (11 pieces: everyday: undyed wool tunic, leather belt, sandals x2; ruler: cream linen chiton, madder himation, bronze fillet; shared: grey veil-mantle, water skin, iron knife, oar) | Waiting for the owner's review (deucalion-flood, 2026-12-17) |
| Arachne | `characters/arachne/arachne-sheet-v1.png` (dyer's daughter, working clothes) | Approved by the owner in Studio 2026-11-24 (arachne video) |
| Athena | `characters/athena/athena-sheet-v3.png` (neutral: fair, golden braid, plain grey chiton; v1 in `old/`, v2 with helmet/aegis/shuttle kept) + `wardrobe/` (10 items: peplos, mantle, aegis, helmet, shield, spear, shuttle, belt, armbands) | v3 approved by the owner in Studio 2026-11-24 (arachne video); wardrobe used for scenes 1 and 6 |
| Sleipnir | `characters/sleipnir/sleipnir-sheet-v1.png` (grey, eight legs, plain saddle and bridle) | Waiting for the owner's approval (sleipnir video, 2026-11-25) |
| Builder (giant in human disguise) | `characters/builder/builder-sheet-v1.png` (brown work clothes) | Waiting for the owner's approval (sleipnir video) |
| Freyja | `characters/freyja/freyja-sheet-v1.png` (neutral, cream shift) + `wardrobe/` (3 items: gown, falcon-feather cloak, Brising necklace) | Waiting for the owner's approval (sleipnir video) |
| Loki | `characters/loki/loki-sheet-v1.png` (neutral, ochre tunic) + `wardrobe/` (14 items: everyday: tunic, short cloak; battle (add-on v2, loki-binding 2026-12-14): olive quilted coat, black lamellar cuirass, nasal helmet, bracers x2, boots x2; shared: flax net, sky-shoes x2, serpent brooch, seax) | Waiting for the owner's approval (sleipnir video); add-on waiting for review (loki-binding) |
| Svadilfari (the builder's stallion) | `characters/svadilfari/svadilfari-sheet-v1.png` (dark bay draught horse, four legs, rope-trace harness) | Waiting for the owner's approval (sleipnir video, 2026-11-25) |
| Thor | `characters/thor/thor-sheet-v1.png` (neutral, oatmeal tunic) + `wardrobe/` (12 items: everyday: dark-red tunic; battle (add-on v2, loki-binding 2026-12-14): umber quilted coat, mail byrnie, bear-fur cape, spectacle helmet, war boots x2; shared: belt of strength, Mjolnir, alternative amulet-shaped hammer, iron gauntlets x2) | Waiting for the owner's approval (sleipnir video); add-on waiting for review (loki-binding). Prompts that name "Thor, god of thunder" can be refused by the model's safety filter |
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
| Skoll (sun-chasing wolf) | `characters/skoll/skoll-sheet-v1.png` (one head, four legs; lean runner, soot-black, ember-gold eyes, no flames; snarl close-up) | Waiting for the owner's review (fimbulwinter, 2026-12-14) |
| Sigyn | `characters/sigyn/sigyn-sheet-v1.png` (middle years, warm fair skin, chestnut-brown hair in a low knot, grey-green eyes, deep slate-blue wool gown and darker shawl, no jewellery, empty hands; no wardrobe, the plan gives her no `wear`) | Waiting for the owner's review (loki-binding, 2026-12-14) |
| Krishna | `characters/krishna/krishna-sheet-v2.png` (owner's sheet; v1 in old/) (neutral, pale wrap; two arms, deep blue skin, lotus eyes, clean-shaven, black topknot) + `wardrobe/` (16 pieces: court: yellow silk dhoti and upper cloth, gold peacock crown, jasmine garland; battle: ochre riding dhoti, bronze scale cuirass, bronze helmet, charioteer's whip; shared: conch, iron discus with adamant hub, bronze mace, bow Sarnga, ruby necklace, gold armlets x2; signature: peacock feather for his topknot, owner's own artwork, 2026-12-19) | Waiting for the owner's review (fall-of-dwarka, 2026-12-15) |
| Markandeya | `characters/markandeya/markandeya-sheet-v1.png` (neutral, pale wrap; very old, tall, gaunt, bronze-brown skin, long white matted jata and beard) + `wardrobe/` (11 pieces: flood: torn ash-grey bark wrap, bark-cord girdle, torn bark upper cloth; hermitage: cream cotton dhoti, blackbuck skin, wooden sandals x2; shared: rudraksha mala, sacred thread, copper water pot, bamboo staff) | Waiting for the owner's review (markandeya-pralaya, 2026-12-16) |
| Narayana (the boy on the banyan) | `characters/narayana/narayana-sheet-v1.png` (neutral, pale wrap; a boy of about seven, blue-violet Atasi skin, lotus eyes, small topknot, golden Sreevatsa mark, copper-red soles) + `wardrobe/` (12 pieces: yellow: yellow silk dhoti and upper cloth, gold bell girdle; crowned: ivory silk dhoti, small gold crown, jasmine-lotus garland; shared: pearl-sapphire necklace, gold armlets x2, gold bell anklets x2, conch seat) | Waiting for the owner's review (markandeya-pralaya, 2026-12-16); skin lighter than asked |
| Ra | `characters/ra/ra-sheet-v1.png` (neutral, sand-beige wrap; very old, lean, gold skin, long lapis-blue hair and plaited beard, kohl eyes) + `wardrobe/` (12 pieces: court: white pleated kilt, white pleated over-robe, gold-lapis belt with apron; barque: saffron kilt, falcon-feather corselet, saffron-red sash; shared: broad gold collar, thin gold fillet, gold armlets x2, ankh, was-sceptre) | Waiting for the owner's review (sekhmet-destruction, 2026-12-17) |
| Hathor (Ra's Eye) | `characters/hathor/hathor-sheet-v1.png` (neutral, pale shift; tall, dark umber skin, black tripartite wig, amber kohl-lined eyes; human head, no lion) + `wardrobe/` (12 pieces: eye: charcoal linen sheath, fringed charcoal shawl, black-turquoise girdle; festival: madder-red sheath, carnelian-turquoise bead net, madder sash; shared: gold horns with sun-disc, turquoise faience collar, sistrum, menat, turquoise bracelets x2) | Waiting for the owner's review (sekhmet-destruction, 2026-12-17); the disc floats above the horns on the wardrobe sheet |
| Gandhari | `characters/gandhari/gandhari-sheet-v1.png` (neutral, oatmeal-beige sari; about fifty, warm light-brown skin, black hair with grey at the temples in a low bun, dark indigo blindfold always on) + `wardrobe/` (11 pieces: court: plum-wine silk sari and bodice, rose-ivory gauze veil, gold-garnet diadem; mourning: ash-grey cotton sari and bodice, slate wool shawl; shared: indigo blindfold, gold jhumka earrings x2, gold-garnet collar) | Waiting for the owner's review (gandhari-curse, 2026-12-19) |
| Hati (moon-chasing wolf) | `characters/hati/hati-sheet-v1.png` (one head, four legs; heavy leaper, bone-white with thick ruff and plume tail, ice-blue eyes; snarl close-up) | Waiting for the owner's review (fimbulwinter, 2026-12-14) |

Cost note (2026-11-23): GPT Image 2.5 Flare image2image, 9:16, 2k, medium now costs 24 credits
with one reference and **38 with two** (was 30).
