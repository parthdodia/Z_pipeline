# PRD: camera move vocabulary and location sheets (owner, 2026-12-21)

**Status:** approved by the owner on 2026-12-21 ("approved, build it"), with these decisions: (1) **Mahabharata only
for now**, through niche config flags (`format.cameraMoves`, `format.locations`); (2) 3 location sheet references a
video; (3) the three-views-plus-materials sheet layout. Built the same day. Two choices made while building:
- Every plan item carries its move in a `move` field (the six names), and the hero move is `heroMove: true` on one
  item, rather than a `heroMove` field holding the move's name. The checks read the field, not the clip brief's words.
- The recurring places live in the niche config (`format.locations.recurring`), because the code checks them; the
  style sheet describes them.

**Where it came from:** a review of a reel about AI camera moves (12 shown, 30 sold as a prompt pack). The owner kept
two parts of that review on 2026-12-21: the "what to adopt" list and the location sheets. No prompts or wording from
the reel are copied; only the idea of a small set of named moves is used.

**Applies to:** new plans only, from the approval date. Every video already planned keeps its rules. That includes
gandhari-curse, which is rendered. The first video to use this is the next one on the Ideas list (Eklavya's thumb).

---

## Part A: camera move vocabulary

### Why
Take prompts already ask for "one clear, brisk camera move per painting". They don't say which move fits which
moment, so moves get picked for variety rather than meaning. Some moves (360 orbits, fly-throughs) are also the ones
that make Vivix morph faces, hands and clothes. A small vocabulary, a skip list and one planned "hero move" make the
camera carry the story without spending anything extra.

### A1. Six moves, each with its purpose
The plan's clip brief names one of these for the painting's main move. Each one has a job.

| Move | Use it for | Example (Mahabharata) |
|---|---|---|
| **Low-angle push-in** | power, judgement, a verdict | Drona asks for the thumb; Bhishma's vow |
| **Crane-down reveal** | from the scale of the world down to one person | Kurukshetra down to one figure; the sabha down to Draupadi |
| **Pull-back reveal** | from a close object to its consequence | the dice to the whole hall; the thumb to Eklavya alone |
| **Short arc** (30-45°, never more) | a two-person confrontation | Kunti and Karna; Karna and Indra |
| **Overhead** (held or slowly descending, never a spiral) | fate looking down | the Chakravyuha closing; the fallen field |
| **Push / track / parallax** (today's default) | everything else | |

- **Every move stays brisk,** as the take rules already require: the camera never stops, and an arc takes about 3 s.
  "Slow" in the reel's sense means steady and deliberate, never sluggish.
- **The world stays alive** in every move (owner, 2026-12-21): breathing, reactions, at least three moving things
  in the surroundings. Faces never have lip movement; the narrator speaks.

### A2. The skip list (never in a take prompt)
- 360° or backward orbits: they morph faces and hands and make the wardrobe drift.
- FPV or drone fly-throughs: they feel like a video game against painted art.
- Pendulum swings, overhead spirals and vertical arcs used routinely: viewers notice the effect, not the story.
- Walking or tracking alongside a moving character: these need character animation, which the takes avoid on
  purpose.
- Any move that needs lips, walking or fighting to work.

### A3. Compose the angle in the painting brief first
A low-angle push on an eye-level painting is just a zoom. When a painting's move needs an angle, its plan `brief`
says so in plain words: "seen from low", "seen from high above", "overhead". The painting prompt then paints it that
way. This is the change that matters most. It makes the hero move work without remakes.

### A4. One hero move a video
- At most one plan item has `heroMove`, set to one of the first five moves in A1 (not the default).
- It sits on the **reversal** scene (Notes `Reversal: ¶N`) or the **payoff** scene. Hard cuts are off in every niche,
  so this is how the reversal gets a mark of its own.
- The take that carries that painting gives it the move in full. Nothing else in the take changes and it costs no
  extra credits: the move is written into the existing take's prompt.
- Every other painting keeps today's moves: push, track, parallax, with bridges between paintings.

### A5. Checks (`validate-storyboard.mjs`, warnings only, new plans)
- More than one `heroMove`, or a value outside the list.
- `heroMove` not on the reversal or payoff scene.
- `heroMove` is low-angle or overhead, but the brief doesn't say low, high or overhead (A3).
- A clip brief naming a skip-list move (orbit, 360, FPV, drone, spiral, pendulum, walking alongside).
- The same named move (A1, not the default) in three paintings in a row.

These are warnings, not errors. The owner can overrule them, and the plan stays automatic.

### A6. Where it is written
- `art/README.md` "Camera-led takes": A1-A4 as rules.
- The storyboard skill: A3 and A4 when writing the plan.
- The art skill and the take prompt rules (`TAKE_RULES` in `ui/server/claude.mjs`): the skip list, and that the
  `heroMove` painting gets its move in full.
- Each niche's style sheet: a one-line pointer. Mahabharata's gets its examples.
- Schema: `heroMove` on plan items (enum of five).

---

## Part B: location sheets

### Why
Characters look the same across videos because they have sheets, and their clothes come from a shared library.
Places have nothing. Every painting invents the Hastinapura hall, the Kurukshetra field or Dwaraka from scratch, so
fifteen videos set in the same world look like fifteen worlds. A location sheet is a character sheet for a place.
It's painted once, shared by every niche, and gives the series one recognisable world for far fewer credits than
camera effects would cost.

### B1. The location library
- `art/locations/<mythology>/<id>/sheet-vN.png`, plus a `catalog.json` per mythology. It is shared by all niches, like
  the wardrobe library: Hindu places serve mahabharata, ramayan, lore and gods-doomsday.
- Catalog entry: `{ name, file, description, basis, madeFor, review, added }`.
  - `description` is what the painting prompts reuse in words.
  - `basis` gives the fact-sheet lines or source passages behind each feature, or says "design choice".
- Places are copied in, never moved. Nothing is ever overwritten; a new version is `-v2`.

### B2. What a sheet shows
One 16:9 image, text2image, 4k, with **no people**:
- a wide establishing view of the place;
- one low or eye-level view;
- one high or overhead view;
- a strip of materials and details: stone, wood, cloth, banners, plants, the colours of the place.

It shows the place in neutral daylight, in its normal state. Time of day, weather, damage, the flood or the battle
belong to the painting prompt, just as a neutral character sheet leaves the costume to the kit card. The style block
is the niche's (2D painted, not 3D). Cost: about 20 credits; quote it with `openart_model_cost` before the first one.

### B3. Which places get a sheet
A sheet is made only for a place that comes back:
- a place in the niche style sheet's **Recurring places** list, or
- a place used by two or more paintings in this video.

Other places stay as plain words in the plan's `setting`, as today. Sheets are made when a video first needs them,
never in advance (the same rule as characters, PRD mahabharata A10).

Mahabharata's first list (to be confirmed at each video's `/research`, since the descriptions come from the text):
- the Hastinapura assembly hall (sabha);
- Kurukshetra;
- Dwaraka;
- the forest hermitage or forest;
- Prabhasa.

### B4. The plan
- A plan item can name `location: "<mythology>/<id>"` next to its `setting` text.
- A place that exists nowhere yet goes in a storyboard-level `locations.make` list:
  `{ ref, name, description, basis }`. This works like `wardrobe.make`.
- `/storyboard` checks the library first (`node ui/tools/location_library.mjs find <mythology> [words]`). A close match
  counts: an existing "forest hermitage" serves "Drona's forest school" unless the text describes it differently.

### B5. The art run
- **Sheets step:** it paints each place on `locations.make`, after the character sheets and the combined wardrobe
  sheet. It files the sheet into the library with `location_library.mjs file <slug> <ref> <image>`.
  - New sheets are marked `review: "new"`, usable at once, and marked approved when the owner approves that video's
    scenes (gate 2), exactly like new wardrobe items.
  - Paintings wait until every listed place is filed.
- **Paintings step:** every painting at a known location copies its catalog `description` into the prompt. That's
  free, and it does most of the work.
- **The sheet image as a reference** costs about 14 credits per painting. So it goes only to paintings where the
  place is large in frame: establishing views, crane-down or overhead hero moves, the payoff's wide view. At most
  **3 a video** by default.
- In `prompts/paintings.json` a location reference is `{ "location": "<ref>", "image": "<sheet path>" }`, after the
  figures' references.
- Takes never use location sheets. They are made from the paintings.

### B6. Budget
- The estimate adds 20 credits per sheet to make and 14 per painting that takes a sheet as a reference.
- Over the cap, the existing first trim ("cheaper paintings, fewer references") drops location references first.
  The description in the prompt stays.

### B7. Studio
- **Art card:** a "Location sheets for this video" row (places, filed or not, credits), next to the wardrobe sheet row.
- **Library:** a **Locations** tab, one card per place: sheet, description, basis, "new" badge, which videos used it.
- **Scene Planning table:** a Location column next to "What it shows".

### B8. Checks (`validate-storyboard.mjs`, new plans)
- **Errors:**
  - a `location` that is neither in the library nor in `locations.make`;
  - a `make` entry without a description or basis;
  - more than 3 location references in `prompts/paintings.json` (the art run checks this too).
- **Warnings:**
  - a `make` entry no painting uses;
  - a place used by one painting and not on the Recurring places list (it probably doesn't need a sheet).

---

## Build order (after approval)
1. Schema: `heroMove` and `location` on plan items, and a storyboard-level `locations.make`. Add the niche style
   sheets' Recurring places section.
2. `scripts/lib.mjs` and `validate-storyboard.mjs`: A5 and B8. Check every existing storyboard gives the same result
   as before; the new fields are absent there.
3. `ui/tools/location_library.mjs` (`find`, `file`, `list`) and the `art/locations/` folders. Test it on a throwaway
   slug and remove the test after.
4. Studio: the Art card row, the Library tab, the Scene Planning column, the budget estimate, and gate 2 marking new
   sheets approved.
5. Prompts and skills: the storyboard plan prompt, `TAKE_RULES`, the paintings prompt (description in words, at most
   3 sheet references), the sheets step, and the art and storyboard skills.
6. Docs: `art/README.md`, `docs/pipeline-flow.md`, the CLAUDE.md lines, and Mahabharata's style sheet (examples and
   Recurring places).
7. First real use: Eklavya's plan. Judge it by day-7 watch % and sends against Gandhari. Change nothing else at
   the same time (no new hook style, voice, fonts or music), so the result says what the camera and places did.

## Not changing
- Bridges, joins, the loop, the take length and one take per two paintings.
- Character sheets and the wardrobe library.
- The five gates: location sheets sit inside gate 2, as character sheets do. Hard cuts and inserts stay off.
- Old videos and gandhari-curse.

## Decisions for the owner (settled 2026-12-21: Mahabharata only; 3 references; the proposed layout)
1. **Scope:** I propose Part A for every niche's new plans (the rules are generic, and the skip list prevents remakes
   everywhere), and Part B for every niche, since the library is shared. The alternative is Mahabharata only, with a
   niche config flag.
2. **Location references per video:** 3 (about 42 credits) is proposed. 0 would mean words only, which is free but
   gives weaker consistency.
3. **Sheet layout:** three views plus a materials strip on one 16:9 image, as proposed. The alternative is a single
   wide view, which is simpler but gives less to match.
