---
name: storyboard
description: Turn an approved script into a storyboard JSON. Plan mode (default, automatic after gate 1, no approval) cuts the scenes and plans one painting and one clip per beat before any art is made; fill mode (automatic after gate 3) puts the approved paintings and clips in.
argument-hint: [fill] <ideas/niche/slug.script.md>
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/check-script.mjs *) Bash(node scripts/validate-storyboard.mjs *) Bash(node ui/tools/studio-tool.mjs copy-art *) Bash(.venv/Scripts/python.exe scripts/art/make_depth.py *) Bash(node scripts/art/clip_tail.mjs *)
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Arguments: `$ARGUMENTS`. If the first word is `fill`, this is **fill mode** and the script is the
second argument; otherwise it is **plan mode** and the script is the first argument.

Order for a painted niche (v3.0, 2026-12-08): script approved (gate 1) → **storyboard plan** (this skill,
plan mode; automatic, **no approval**: I can read it and ask for changes) → `/art` paints exactly the planned
paintings (gate 2: scenes) and their clips (gate 3: clips) → **fill** (this skill, fill mode; automatic after
gate 3) → `/produce`. For a niche without paintings there is no art and no fill: plan mode is the whole job.

# Plan mode

1. Run `node scripts/check-script.mjs <script>`. If its status is not `approved`, stop and ask me
   to approve the script first.
2. Read the niche's `config.json` and `style-sheet.md`, `schema/storyboard.schema.json`, and for a
   painted niche `art/README.md` (character rules) and `art/prompt-templates.md` (template 2).
3. **Scenes.** Split the narration into scenes, copying every word exactly, in order. Do not
   reword, add or drop anything; the validator compares it to the script.
   - If the niche config has `bookends.intro`, the first scene is
     `{"id": "intro", "clip": "intro", "narration": <bookends.intro.text exactly>}`; then the hook.
     If it has `bookends.outro`, the last scene is the same with `"outro"`. These two scenes are
     not in the script; the validator knows. **They have no `visual` at all** (owner, 2026-11-26): the
     bookend video plays over them, and the renderer shows the hook's picture as the intro video fades
     out and holds the last story picture under the outro video's fade-in. Never give them a painting,
     clip or plan (Studio shows the bookend video as their thumbnail; the validator warns otherwise).
   - The hook is alone in its own scene (not in `hindu-epics`, below).
   - A pause asked for in the script's Notes is a scene with `"narration": ""` (about 1.6 s).
   - **One scene per beat** (v3.0; in story-format niches, `format.style` `"story"`, one scene per paragraph): each beat of the script (one paragraph of `## Narration`) is one scene,
     about 14 words (5-6 seconds).
   - **The Epic Paradox** (niche `hindu-epics`, config `format.paradox`): one scene per paragraph, 7-9 in all. Paragraph 1
     is one scene, `hook`, holding the hook and the setup; its painting shows the hook. The strongest change of picture
     goes to the reversal. The scene with the script's Notes `Carry:` line stays clean (no title or caption). When the
     Notes plan a `Tradition label:`, put that text word for word as the `caption` of the scene that tells the folk tale
     (validate-storyboard refuses a plan without it); it is the only source-like text allowed on screen.
     Copy the screen hook with its *stars* (the gold word). It sits in the bottom third, so painting 1's brief keeps the
     head, main body and key object in the top two thirds and the bottom third calm; its `animate` holds that framing for
     the first 3 s. **Sounds (fill):** at most one cue a scene, or none; the reversal and loop sounds replace the scene's
     own, a quick transition's whoosh counts for the scene it follows, and the first 3 s are silent except one one-shot
     impact when the Notes say `Hook type: bodily`. This wins over "Sound effects" and "Retention sounds" in step 3.
   - Scene ids are short beat words (`hook`, `price`, `jar`, `verdict-1`); they also name the
     paintings.
4. **Planned paintings** (painted niches). No paintings exist yet: every `painting` scene is a
   placeholder with a `plan` and no `src`:
   `{"type": "painting", "plan": {"id": "5-jar", "brief": "...", "figures": ["Pandora"], "clip": false}, "title": "...", "caption": "..."}`
   - **One painting per beat** (v3.0: 10 beats = 10 paintings), about 5-6 seconds each. A pause scene
     shares its beat's painting (same `plan`: same id, brief and figures). The hook's painting must be the
     strongest image (the intro scene has no picture). Distinct paintings: at most the niche's
     `format.maxPaintings`.
   - `id` is `<N>-<beat>`: N counts paintings in order of first appearance, beat is a short word
     (`1-hook-jar`, `2-price`). The art run saves it as `art/videos/<slug>/scene-<id>.png`.
   - `brief` (keep to the fact sheet, `ideas/<niche>/<slug>.sources.md`, or an older video's dossier):
     what the painting shows, as the art run needs it for template 2: who is in it and
     where they stand, the action of this beat, the place and architecture, the camera position,
     mood and light. Only what the script and its sources support. Faces and key figures above
     the bottom fifth (captions).
     **Action first, fact-checked (owner, 2026-11-29; `art/README.md`):** every brief shows the story
     happening: the most dramatic moment the source gives for that beat, with the figures in action
     and the others present and reacting. A line about a thought or memory is painted as the event
     behind it (the battle, not the king brooding in his hall), unless I ask for a quiet scene.
     Before writing each brief, read the cited verse and the verses around it
     (`node scripts/sources/show.mjs <work> <ref>-<ref>`) and take the place, the figures present,
     what they do and hold, and what happens to them from the text. Where the script's wording and
     the text disagree, flag it in your summary to me.
     **Facts first, never assume (owner, 2026-12-24; CLAUDE.md):** describe the story's signature image
     exactly as the text has it (Bhishma's bed is the arrows piercing his whole body and holding it off
     the ground, 6.120.18-19, not a bed of planted shafts he lies on). "Violence by its moment" means no
     blood or open wounds; it never changes what the text describes. Mark anything the text does not
     give as "a design choice".
   - `figures`: the named figures in it, main character first. Supporting characters must never
     resemble the main character (`art/README.md`); if the beat needs someone who is not on an
     existing sheet in `art/characters/`, the brief describes them fully.
   - `clip: true` on **every beat** (v3.0): "this beat gets a clip". Clips are made after gate 2, at most
     `format.maxClips`; the budget trim (cap `format.budgetCredits`) may drop one, in which case that beat
     stays a painting with a camera move.
   - `animate`: what happens in a 5 s AI clip of this painting (only what the source has at that
     moment), for every painting, under 400 characters; shown on the Art tab's AI clips table. A
     living scene, not one gesture (`art/README.md`, owner 2026-11-25): what happens as the script
     line plays out, every visible character moving with the whole body and the others reacting,
     at least two setting motions where they fit (wind, fire, smoke, rain, snow, mist, water,
     clouds, birds, dust, light), and one camera move.
   - `wear` (recurring characters whose outfit or props change by scene): figure name -> the
     wardrobe items they wear in this painting, e.g. `{"Athena": ["peplos-olive", "mantle-blue"]}`.
     **Pick from the shared wardrobe library first (owner, 2026-12-17):** `art/wardrobes/<mythology>/catalog.json`
     for the story's mythology (egyptian, greek, hindu, norse, slavic, celtic), named `"<mythology>/<id>"`, e.g.
     `{"Ra": ["egyptian/kilt-white-linen", "egyptian/collar-gold-broad"]}`; search it with
     `node ui/tools/wardrobe_library.mjs find <mythology> [words]`. Library items cost nothing. A bare id is the
     character's own item from `art/characters/<name>/wardrobe/wardrobe.json`: their signature pieces (a god's own
     crown or weapon), or something the library lacks; name a new one in kebab-case and the art run makes it. Two
     figures in one painting never wear the same library item (pick another colour). A library name that does
     not exist is refused by validate-storyboard. Props only where the story and its source have them at that
     moment (a weapon only in the scene that uses it).
     **Battle dress (owner, 2026-12-23):** on a battlefield, every warrior who is fighting wears armour (a cuirass
     at least) even when the passage never mentions it: the sources take armour for granted (Mahabharata: the
     Pandavas march "encased in their coats of mail" [Ganguli 5.152.2]; Yudhishthira's coat of mail [6.43.2]).
     Exceptions: the source says the figure took it off or fights without it; a non-combatant (a charioteer who
     does not fight, like Krishna, a messenger, a sage); and scenes away from the fight (court, camp, after the
     war). Armour the source names is used as named (Karna's natural armour). No two figures in one painting wear
     the same armour, and the armour never looks like the main character's (another metal, colour or build: scale,
     lamellar, plate). A warrior keeps the same armour across the video's battle scenes. Library armour first
     (`wardrobe_library.mjs find <mythology> cuirass`); a new piece goes on `wardrobe.make` (folder `armour`, basis
     "design choice; <the line that says warriors wore mail>"). The figure's signature garments (a shawl, a sash)
     can be worn over the armour.
     A figure left out of `wear` uses their character sheet as it is. Same id = same wear.
   - **`wardrobe.make`: one combined wardrobe sheet per video (owner, 2026-12-19; `docs/prd-combined-wardrobe.md`;
     every plan built from now on).** Write a storyboard-level `"wardrobe": {"make": [...]}`, even when empty
     (`{"make": []}`): it is what tells the pipeline this video uses the combined sheet. Search the library first and
     take a close match (an existing maroon dhoti when the script only says "a dhoti"); an item is new only when the
     fact sheet names something specific the library lacks, or when it is a signature item (Krishna's discus). List
     every worn item that exists nowhere yet, once:
     `{"ref": "<mythology>/<new-id>", "folder": "clothing", "description": "...", "basis": "[S3] ... / design choice"}`
     for a new generic item (it joins the library, marked new; `"pair": true` for sandals, bracers, anklets), or
     `{"ref": "<new-id>", "for": "Krishna", "folder": "weapons", "description": "...", "basis": "..."}` for a
     signature item (it goes to that character's own wardrobe; `wear` names it as a bare id). `folder` is one of
     clothing, armour, weapons, jewellery, headwear, footwear, props, tack. The art run paints them all on one sheet
     (20 credits; at most 12 items a sheet, so keep the list short). No second attire set and nothing the plan does
     not wear. validate-storyboard refuses a worn item that exists nowhere and is not listed. Plans built before keep
     per-character wardrobes (no `wardrobe` key); never add one to them.
   - **`handover` and `transitions`: quick transitions (owner, 2026-12-21; `docs/prd-quick-transitions.md` parts A and J;
     niches with `format.transitions`, mahabharata).** Every plan item gets `handover`: `continuous` (the moment carries
     on; always the last item) or `quick` (a jump in place or time, or an action beat the source gives between two
     scenes), with a one-line `handoverReason`. A quick hand-over ends its take; its `transition` line is the motion
     (background only: camera, dust, leaves, light, water, a flying object; no faces in focus, no new event, cited) and
     it needs no bridge. Each quick one also gets a storyboard-level `transitions` entry `{after, sec, motion, reason}`
     with no `src`, so the length measure counts the pauses. At most `format.transitions.max`, never in the first 2 s or
     after the last scene, no two alike. Rules: `art/README.md` "Quick transitions".
   - **`move` and `heroMove`: camera moves (owner, 2026-12-21; `docs/prd-camera-moves-and-locations.md`; niches with
     `format.cameraMoves`, mahabharata).** Every plan item gets a `move` chosen for what the moment means: `push` (the
     default: push, track, parallax), `low-angle-push` (power, judgement), `crane-down` (from the world down to one
     person), `pull-back` (from a close object out to its consequence), `short-arc` (30-45 degrees, a two-person
     confrontation), `overhead` (fate looking down; never a spiral). A move that needs an angle has it **composed in the
     brief** in plain words ("seen from low", "seen from overhead", a wide or high view to come down from): a low-angle
     move on an eye-level painting is only a zoom. Exactly one item has `"heroMove": true`, on the reversal painting
     (Notes `Reversal: ¶N`) or the payoff (the last two scenes), with a move other than `push`; it costs nothing extra.
     Never put a skip-list move in `animate`: 360 or backward orbits, FPV or drone, spirals, pendulum swings, vertical
     arcs, tracking a walking figure, lip movement. Rules: `art/README.md` "Camera moves".
   - **`location` and `locations.make`: location sheets (owner, 2026-12-21; niches with `format.locations`,
     mahabharata).** A painting set at a recurring place names it: `"location": "<mythology>/<id>"`, from the location
     library first (`node ui/tools/location_library.mjs find <mythology> [words]`; close matches count). Write a
     storyboard-level `"locations": {"make": [...]}`, even when empty: a place the library lacks is listed there
     (`{"ref": "hindu/<id>", "name": "...", "description": "...", "basis": "[S2] ... / design choice"}`) only when it is on
     the niche's recurring list (config `format.locations.recurring`, style sheet "Recurring places") or used by two or
     more paintings; a one-off place stays as words in `setting`. The description is the place in neutral daylight,
     normal state, no people (layout, architecture or land, materials, colours), from the fact sheet where it says
     anything; `setting` keeps the time, weather and what has happened there. Rules: `art/README.md` "Location sheets".
   - `title`/`caption`: **context labels (owner, 2026-11-30; reworked 2026-12-11).** A label is a one-row
     "chapter tag": the renderer shows it in 60 px gold capitals with a thin gold rule (caption 40 px under
     it) for about 3 seconds, then fades it out so the picture is clear for the rest of the scene.
     **One row each:** a title of at most 18 characters, a caption of at most 30, or none
     (validate-storyboard refuses longer ones on any video not yet uploaded). **Only where it helps:**
     names (below), places ("THE SARJU" / "IN THE RAINS"), time jumps ("YEARS EARLIER", "CENTURIES
     LATER") and, sometimes, the moment ("THE CURSE").
     **The label rules (owner, 2026-12-12; checked by `scripts/lib.mjs` labelProblems in validate-storyboard,
     the voice step and Studio's scene editor):**
     1. Only four kinds: a **name** ("PERUN"), a **place** ("KIEV"), a **time** ("980", "CENTURIES LATER") or
        the **moment** ("THE SACRIFICE").
     2. **Never a source:** no book, author, translator, chronicle, scholar, verse or page number, "the
        chronicler's words" ("PRIMARY CHRONICLE, YEAR 6488", "AFANASYEV, RUSSIAN LEGENDS", "A SCHOLAR'S
        READING", "CHRONICA SLAVORUM I.52" are all refused). Sources go in the kit's description. Where the
        narration is a reconstruction, the label stays honest without naming who made it ("A LATER LINK
        TO MOKOSH").
     3. **One idea per row:** the title is the thing, the caption says what it is ("PARASKEVA" / "HER NAME
        MEANS FRIDAY"); the caption can be left out.
     4. **No lists:** at most two names in a row. Three or four go over title and caption ("KHORS, DAZHBOG"
        / "STRIBOG, SIMARGL"), or only the one the picture shows is named.
     5. **A tag, not a sentence:** no full stops; a hook question ("AN ELEPHANT?") is fine.
     6. Title at most 18 characters, caption at most 30 (Devanagari verses excepted).
     Run validate-storyboard before you finish: a plan never leaves with a label error. There is no quota:
     a story-format video may have only three or four labels; the hook and the climax line stay clean.
     The verse scene (a Devanagari title and caption) keeps its own larger setting for the whole scene.
     **Names first (owner, 2026-12-01):** a one-minute short can't fit every name, so the narration often
     says "a hermit's son", "his counsellor", "a saint", "that kingdom". The screen gives the name the viewer
     may remember: on the scene where that role or place is first said (or first seen), the label names it
     from the fact sheet: `title` = the name, `caption` = who or where it is ("RISHYASRINGA" / "THE HERMIT'S
     SON"; "ANGA" / "KING LOMAPADA'S LAND"; "SUMANTRA" / "THE KING'S COUNSELLOR"; "SANATKUMARA" / "THE
     SAINT WHO FORETOLD IT"). Do a names pass before the other labels: list every person or place the
     narration names only by role or leaves out, find its name in the fact sheet (its Characters and story
     lines), and label its first scene. Spell it as the script and pronunciations do (no diacritics);
     for a disputed identity, the version's name with its label ("IN THE SANSKRIT: ROMAPADA"). A name
     the narration already says needs a label only when the viewer needs its role. These name labels
     come before moment/time labels when a scene could take either.
     `title` is the label (1-5 words); `caption` is optional, a second short line of context. Within
     `maxOnScreenWords` for both together; never a full narration sentence. Every label is true to the
     fact sheet (a time, place or name it gives; a later tradition labelled as such: "LATER TRADITION:
     SHRAVAN"), never a new claim. Leave some scenes clean: the hook (the strongest painting speaks
     alone), the death or climax line, and any scene where text would cover a face. A label can change
     when a painting returns (the verdict sees the same picture differently). One exception: when the
     niche's style sheet asks for the verse on screen (ramayan; `hindu-epics` Ramayana videos) and the fact sheet (or dossier) has a `## The
     verse` with a verse, the scene of its beat (usually the moment the words are spoken or named)
     shows it, copied exactly from the fact sheet: `title` = the first half-verse ending `।`, `caption` =
     the second ending `॥`. The renderer sets Devanagari in its own font and size.
   - Do not set `src`, `depth`, `motion` or `focus` now: fill mode sets them once the painting
     exists, because the camera depends on how it came out.
   - **One take (`"one-take"` as the video's camera: niche config `format.camera`, or its `format.videoLimits[slug].camera`; owner, 2026-12-12; every niche for videos planned from 2026-12-15, older lore, ramayan and slavic videos keep drift;
     `docs/prd-gods-doomsday-camera-style.md`).** The video plays as one continuous take: every clip goes from
     its painting to the next painting, and the last clip back to the first, so the replay is seamless.
     - **Plan the paintings as a sequence.** Each painting must be reachable from the one before it in one
       5-10 s camera move: a shared element (the same wolf, the same tree, the same sky), a matching
       composition, or a threshold to pass through. Design neighbours together, not one at a time.
     - **Camera-led takes** (the video's `format.takes`, owner 2026-12-16; `art/README.md` "Camera-led takes"):
       the paintings are animated two at a time (1+2, 3+4 …) in one long take where the camera does the moving and
       the figures hardly move. So each painting is a frozen dramatic moment the camera can travel through (depth
       for a push-in or an arc, a foreground for parallax), and each plan `animate` names the camera move over it
       (brisk, never sluggish), the little the figures do (only what the story needs) and the morph into the next.
     - **The retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`), new videos only**
       (config `format.retention`; not for videos with `videoLimits[slug].retention: null`):
       - **The screen hook:** copy the approved script's `## Screen hook` word for word into the first spoken
         scene's visual as `"hook"`. The renderer shows it for 3 s from frame 0 and starts the word captions after
         it; the first scene's own label (title/caption) waits for it, so keep that label short or leave it out.
       - **`plan.opener`** on the first painting only: `face`, `eye` or `object`. The first frame is the cover, so
         painting 1 opens close on a face, an eye or an impossible object the hook is about, and its brief names
         it. validate-storyboard warns when it is missing.
       - **`plan.loopShift`** on the last painting only (the loop back to painting 1): the one change, made in code,
         that the opening image comes back with: `grade-night`, `grade-ash`, `grade-red`, `darken`, `flicker-off`
         (a fire dies) or `flicker-on` (a fire is lit). Pick the one that the story's outcome gives (the city
         drowned: `grade-night` or `darken`; the pyre lit: `flicker-on`), never one the fact sheet does not support.
       - **No outro scene** in new videos (ramayan's outro is for its older videos only, `legacyBookends`): the
         last line loops straight into the first.
     - **`plan.transition`** on every painting, saying how it hands over to the next one: `push-eye` (into an
       eye or a detail that opens onto the next scene), `pull-out` (back to reveal the scale), `doorway`
       (through a door, a cave mouth, a crack in the ice), `match-cut` (the same shape becomes a new thing:
       snow to ash, a chain link to Fenrir's chain), `cut` (only where nothing else fits; **never in a video with
       camera-led takes**, owner 2026-12-16: every hand-over there is one continuous camera move that morphs into the
       next painting). **Except hard cuts (owner, 2026-12-19; niches whose config has `format.hardCuts`: mahabharata):**
       give `transition: "cut"` (no bridge) to the painting just before the reversal scene (the script's
       `Reversal: ¶N` paragraph) and to the one just before the payoff scene, and to no other. Each of those scenes then
       starts a new take (a take may hold one painting), which ends on its own painting with no morph, and the next
       opens on its own painting at full composition. Plan the paintings so each cut is a jolt the story earns: a
       new face, a new place, the truth revealed. Never the last painting (the loop). The **last**
       painting is `loop` (its clip lands back on painting 1), and only it. For the loop, painting 1 is
       designed to be reachable from the last painting too.
     - **`plan.bridge`: the bridge frame (owner, 2026-12-15).** Every transition except `cut` passes through a
       bridge: near the end of the clip one thing fills the whole frame (`from`), and the next painting opens on
       the matching thing, large in frame (`to`). The change hides inside that thing, so it reads as one camera
       move. Without it the video model snaps onto the next painting at the last moment and the viewer sees a
       jump. The proof is fall-of-dwarka: clip 3 pushes into the cursing sage's face and Krishna's calm face
       appears in it, then the hall opens out; clip 5 slides along Satyaki's raised blade, whose gleam becomes a
       blade of grass in a clenched fist. Its clips 4, 6, 7 and 8 had no bridge and jump. Kinds
       (`bridge.kind`): `face` (push into a face or an eye; a new face appears: the next character), `swing` (a
       weapon, arm, staff or wing swings across the lens like a wipe and clears onto the next picture), `element`
       (a flame, smoke, a wave, snow or a flash of light fills the frame), `cloth` (a cloak, robe or banner
       sweeps across the lens), `shape` (the object fills the frame and becomes the same shape in the next
       picture: a bolt becomes a staff). The motion that carries it should come from the story (the sword is
       raised because the taunt ends in a beheading), and it maps onto `transition` (face = `push-eye`, shape =
       `match-cut`, swing and cloth = `match-cut` or `doorway`, element = any). **Design the pair together:**
       the next painting's brief must show the `to` thing large in its frame (Dwarka's painting 6 is a fist of
       grass in close-up, which is why clip 5 lands). **Vary them:** never the same kind in two neighbouring
       transitions, at most 3 of one kind per video. **No two transitions in a row alike (owner, 2026-12-17):** judged
       by what the viewer sees, not only the kind: an eye push, a flash or glow of light, fire, water, wind/smoke/snow,
       a swing, a cloth sweep, a shape match. Two neighbouring hand-overs never share that look (a banyan glow flaring
       white, then a sun disc swelling to a glare, is the same look twice), and in camera-led takes two consecutive
       takes never share one either (take 7 pushing into the sage's eyes, then the loop take pushing into his eyes
       again); the last take and take 1 count as neighbours, since the video loops. validate-storyboard
       (`transitionLook` in `scripts/lib.mjs`) refuses a plan that repeats one. validate-storyboard warns on a missing bridge, a repeated
       neighbour or a fourth of a kind; fix those warnings before you finish the plan.
     - **`animate` is the transition**, cause before effect, in the order it happens: what moves in painting
       k, then how the camera travels, then what painting k+1 shows on arrival ("first the horn sounds, then
       the wolves answer; the camera rushes through the hall door into the snow where..."). Where key props
       rest and who moves them (`art/README.md`). Nothing crosses the caption band (just above the bottom
       fifth) at the moment of a key action.
     - **`snap`** on scenes (visual-level, not in `plan`): `{"word": "<an action word of this scene's
       narration>", "motion": "push-in"}`, the fast move that lands on that word ("snaps", "swallows",
       "sounds"). Most scenes get one; leave it out where the scene should stay still (a death told with
       restraint). `motion` matters on paintings only (a clip always pushes in lightly).
     - **`punch`** (paintings only, at most one per painting): `{"focus": {"x": 0.6, "y": 0.4}, "word":
       "Thor", "zoom": 1.6}`, a hard cut to the painting's second framing (an eye, a hand, an object), only
       where it helps. Its focus is set at fill time, when the painting exists; at plan time give only the
       word and say in the brief what the punch-in shows.
     - Clip lengths: a painting whose scenes run longer than 10 s needs a 10 s clip (it stretches between 0.5x
       and 1.2x): say so in the paintings table, so the art estimate counts it.
5. **Other visuals**, only from the niche's `visualTypes`:
   - `text`: the key phrase, within `maxOnScreenWords`. Never the whole narration sentence.
     `emphasis` is one word or phrase that appears in `text`.
   - `stat`: a number that is spoken in that scene, written as said, plus a short label.
   - `bars`: only for a real comparison with numbers from the script and its sources. 2-6 items.
   - `image`: only a file that already exists in `renderer/public/assets/<slug>/`. Never
     invent a path; if a scene needs an image I don't have, ask me.
   Vary visual types where the niche allows; follow the style sheet's visual mix and pacing.
6. **Sources.** If a scene states a fact, set `source` to the matching line from the script's
   Sources section.
7. Copy `theme` and `audio.tts` exactly from the niche's `config.json`. Set `audio.voice` to
   null, `audio.music` to null and `captions` to `[]`.
8. `durationSec` per scene: words / wordsPerSecond + 0.45, rounded to 0.1. (The voice step
   replaces these with real lengths.)
9. `meta`: title from the script, slug and niche from the script's path, fps 30, 1080x1920.
10. Write `storyboards/<slug>.storyboard.json`. Run
    `node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json --plan` and fix until
    it passes (it checks the plan: same id = same brief, at most `maxPaintings`, clip candidates,
    seconds per painting).
11. Show me two tables:
    - scenes: scene | narration | painting id (or visual type) | on-screen text | seconds;
    - paintings: id | what it shows | figures | wears | scenes | seconds on screen | clip,
      with the count against `maxPaintings` and `maxClips`, which character sheets exist or are new, the
      wardrobe items to make, and the art estimate against the budget cap (`/art` step 1 rule).
    There is **no approval**: the plan goes straight to `/art <script>` (painted niches) or
    `/produce storyboards/<slug>.storyboard.json`. Do not wait; never approve anything for me.
    **Drift sync:** when the script changes after the plan was built (Studio's "Update scene plan from script",
    sbsync), update only the scenes whose words changed, keep every other scene's plan, and end without an
    approval.

# Fill mode (`/storyboard fill <script>`)

Runs automatically after gate 3 (clips approved; Studio starts it, no button). Never touch narration,
scene ids, `durationSec`, `title`, `caption`, `source` or `plan`.

**A scene whose visual has `"keep": true` is my own pick** (I chose its clip or painting, or its camera,
in Studio; owner, 2026-11-27). Leave that scene's whole `visual` exactly as it is, even when its
plan id would give a different picture, and say in the table that it was kept. Studio restores kept
scenes after a fill run anyway.

1. Read the storyboard and `art/videos/<slug>/art-notes.md`. For each plan id, the painting is
   the newest version of `art/videos/<slug>/scene-<id>.png` approved at gate 2 (`-v2`, `-v3` are repaints;
   set-aside versions are in `old/`; I may name them in chat). If an id has no approved painting, stop and
   say which.
2. Copy those files into `renderer/public/assets/<slug>/` keeping their names
   (`node ui/tools/studio-tool.mjs copy-art <slug> <file> ...`; it never overwrites, so a repaint
   arrives under its own `-vN` name) and make their depth maps with
   `.venv/Scripts/python.exe scripts/art/make_depth.py renderer/public/assets/<slug>/<file> ...`.
3. Fill each planned scene, keeping its `plan`:
   - `painting`: set `src` (`assets/<slug>/<file>`) and `depth` (`<name>.depth.png`), a camera
     `motion` (push-in, pull-out, pan-left, pan-right, rise, fall) and `focus` (the point of
     interest, 0..1) from looking at the painting; `flicker` for fire or lamp light, `sweep` for
     one pass of warm light. Consecutive scenes with the same `src` continue one camera move
     (the first scene's settings apply). Keep faces clear of the caption band.
   - **Any planned painting with an AI clip approved at gate 3** (`art/videos/<slug>/clips/clip-scene-<id>*.mp4`,
     already copied to the assets by `fetch_clip.mjs`), whether or not the plan marked it
     `"clip": true` (owner, 2026-11-25: a clip that was paid for and approved is always used): make
     every scene of that plan id `"type": "clip"` with `src` (the newest approved version) and
     `clipSec` exactly as `fetch_clip.mjs` printed (`fit` only if needed); drop the painting-only
     fields (`depth`, `motion`, `focus`, `flicker`, `sweep`, `ripple`), keep `plan`, `title`, `caption` and `hook` (v3.1).
     The painting is used only where no clip of it is approved. Consecutive scenes
     with the same `src` play the clip once across them, slowed to fit (down to 0.6x, so a 5 s
     clip covers about 8 s). **Never a frozen pause, and never more than 10 scenes (owner, 2026-12-10):** when
     a clip run is longer than the clip covers (the validator warns about a hold), do not add scenes; give the
     clip a **tail**: run `node scripts/art/clip_tail.mjs <slug> <clip.mp4>` and set the printed value on
     the clip visual, `"tail": { "src": "assets/<slug>/<clip>-last.png", "depth": "...-last.depth.png",
     "motion": "push-in" }` (another motion when the frame suits it). The clip's exact last frame then
     takes over and keeps moving like a painting (depth parallax, camera) until the scene ends. Never
     invent a clip.
   - **One take (the video's camera `"one-take"`, owner 2026-12-12; every niche from 2026-12-15):** every clip gets `"fit": "stretch"` (it
     plays at whatever speed, 0.5x-1.2x, lands its last frame on the run's last frame) and `"endSrc"`: the
     painting it ends on, `assets/<slug>/scene-<next id>.png` for the next plan id in order (copy that
     painting into the assets too), and for the last clip painting 1 (the loop). **No tails** in this mode.
     Every clip also gets `"lead": { "src": "assets/<slug>/scene-<its own id>.png", "depth": "…/scene-<its own
     id>.depth.png" }` (owner, 2026-12-13): its own start painting, with a depth map from `make_depth.py` (make
     any that are missing). When the clip is too short for its scenes (below 0.5x) the renderer opens the run on
     that painting, held live with its snap, and plays the clip at 0.8x in the run's last part; when the clip
     fits, the lead is unused. So a 5 s clip over a 12 s scene needs no 10 s clip.
     The lead also gets a **dolly** (owner, 2026-12-13): `"dolly": { "x": 0.76, "y": 0.33 }`, the point of the
     painting (0 to 1 across and down) the hold pushes slowly toward. Look at the painting and pick the brief's
     subject (a face, a weapon, the couple), or where the transition goes (the eye for `push-eye`, the gap for
     `doorway`). Keep it on the subject's centre, not its edge; leave `zoom` out (default 1.14, at most 1.25).
     With a dolly the renderer pushes in one way during the hold (the snap word only quickens it), uses the lead
     whenever the clip would play below 0.8x, eases the clip in and out with frame blending, and joins scenes
     with a half-second dissolve. List each painting's dolly point in the fill summary.
     Every clip also gets a **seam** (owner, 2026-12-14): `"seam": 3.4`, the seconds into the clip where it
     turns into its endSrc painting. Run `.venv/Scripts/python.exe scripts/art/seam_sheet.py
     storyboards/<slug>.storyboard.json` and look at each sheet in `art/videos/<slug>/clips/seams/`: pick the
     middle of the turn (the flash, blur, sweep or cut where this scene's subject has just gone and NEXT's is
     coming in), to 0.05 s; never the last frame (clips settle for a second or more after the turn). Ragnarok's
     5 s clips turned at 3.1-3.9 s. With a seam on every clip the renderer draws the video as one track
     (`renderer/src/clips/OneTake.tsx`): each clip slides so its seam lands on the next scene's first word, so
     the picture changes with the narration. Each scene shows the previous clip arriving on its painting, a dolly
     hold on that painting (the longer the scene, the longer the hold), then its own clip's action, at 0.9x
     (up to 1.2x in a scene too short for both). Every scene must then be a clip. List each clip's seam in the
     fill summary. Without seams the older timing applies (each clip inside its own scene, which shows the next
     picture 1.5-2 s before its words).
     **Takes (camera-led; the video's `format.takes`, owner 2026-12-16).** A take covers two scenes' paintings in
     one file (`clip-scene-<first id>.mp4`), so both scenes use the same `src` and `clipSec`, each its own part:
     - the **first** scene: no `from`; `seam` = where the take morphs into the second painting; `to` = seam + 0.5;
       `endSrc` = the second painting; `lead` = its own painting (with depth and dolly), as usual;
     - the **second** scene: `from` = the first part's seam - 0.5 (the half-second overlap keeps the picture moving);
       `seam` = where the take lands on the next take's first painting (a time in the whole file); no `to`;
       `endSrc` = that landing painting (for the last take, painting 1: the loop); `lead` = its own painting.
     An odd last painting's take is one part (no `from`, `to`). Pick the middle seam from the take's seam sheet
     (`seam_sheet.py` shows the whole take with NEXT 1 and NEXT 2): the moment it has just turned into its second
     painting (the bridge has cleared). **Continuous takes (owner, 2026-12-17):** the renderer plays each take
     straight through its scenes (no parts, no still-painting hold, no dissolve; `TakeTrack` in
     `renderer/src/clips/OneTake.tsx`), easing its speed so the middle seam lands on the second scene's first word,
     and cuts into the next take on the frame where the two match. Then run
     `.venv/Scripts/python.exe scripts/art/match_takes.py storyboards/<slug>.storyboard.json --write`: it compares
     each take's ending with the next take's first 4 s frame by frame and sets the cut (the take's last scene's
     `seam`) and the next take's start (its first scene's `from`); a later scene of a take gets `from` = the scene
     before's seam, and `to` goes. **It matches the pose, not only the picture (owner, 2026-12-17):** each pair is
     scored on the whole frame and on the subject area (head and shoulders), the worse counts, so a bowed head never
     cuts to a raised one; it never picks a cut that plays a scene outside 0.6-1.5x and prefers 0.75-1.35x. Never set
     a cut by hand without the same check: frame sheets of both sides, the head angle and gaze compared.
     **Superimposed at the bridge (owner, 2026-12-17):** it then cuts each take at its bridge's peak instead of at the
     landing (the frame the bridge fills: of the frames far from both the painting before and the landing, the one
     with the least detail), and the next take's first scene gets `blend: 0.5`: the next take fades in over half a
     second while this one keeps playing under it. So the next painting never shows twice. A take with no clear
     bridge, or whose peak would push its scene outside 0.6-1.5x, keeps the matched cut (it says which). Look at the
     peak frames it names in the take's frame sheet: the cut must sit in the fullest frame of the bridge, not at its
     start. It prints each scene's speed: keep them within 0.75-1.35x (the validator refuses
     outside 0.6-1.5x once voiced) by moving the middle seam a little, never past the moment the second painting
     shows. A "poor match" (the take never quite landed) is played to its end and blended over 4 frames: name it in
     the summary, a redo of that take is the real fix.
     **Hard cuts (owner, 2026-12-19; niche config `format.hardCuts`):** where the plan has `transition: "cut"`,
     match_takes ends that take on its own painting and gives the next take's first scene `cut: true` (no `blend`);
     check its frame sheet: the outgoing take must not show the next painting before the cut.
     **Insert crops (owner, 2026-12-19; niche config `format.inserts`, mahabharata; `docs/prd-mahabharata-niche.md` C):**
     give `format.inserts.min`-`max` clip scenes a `visual.insert`: `{ "word", "focus": {x, y}, "zoom" (1.5-4,
     default 2.2), "sec" (0.6-1.5, default `format.inserts.sec`), "painting" (a plan id; default the scene's own) }`.
     It's a ~1 s close-up of an eye, a hand or an object, cut from an approved painting on the word that names it, then
     back to the take (renderer `clips/Insert.tsx`; no credits). Pick words the story leans on (the blindfold, the
     knife, the thumb), set `focus` by looking at the painting, never in the first 2 s, never on a scene's first
     0.3 s or running into its last 0.3 s (the seam, a cut, the loop), at most one per scene, never on the hook or climax
     line's own scene unless it is that line's object.
     **Pacing (owner, 2026-12-19; niche config `format.maxStillSec`):** once voiced, validate-storyboard warns on any
     stretch longer than `maxStillSec` with no visual change (a seam, a cut, an insert, a snap, a punch-in, a label, a
     one-shot sound). Close a gap first with a `snap` on an action word, or an insert within the limits above; list any
     gap left in the summary (a warning, never a blocker).
     Keep the plan's `snap` cues; for a `punch`, set its `focus` from looking at the painting (what the
     brief says the punch-in shows) and keep its word. A painting whose clip the budget dropped stays a
     painting with its snap. The validator checks endSrc, the loop, the stretch range (or, with seams, that each scene has room for
     the end of the clip before it and the start of its own at up to 1.2x) and the words.
   - The `intro` and `outro` scenes get no picture. Older storyboards that still have one there keep
     it untouched; the renderer ignores it.
   - **Sound effects (owner 2026-12-09; a feature since 2026-12-14).** When the niche config has `sfx.auto: true`
     (every niche since 2026-12-14), add them in every fill; otherwise only when I ask for them for this video. Give each painting or
     clip scene up to 4 `sfx` cues from the library (`.venv/Scripts/python.exe scripts/sfx/make_sfx.py --list`;
     `renderer/public/sfx/catalog.json`), only for what is in the picture, its clip brief or its source: a bed for the
     place (wind, fire, river, rain, night, a torch's `fire-small`...) and a one-shot for an action (`sword-clash`,
     `war-horn`, `rockslide`, `boom`...). Cue a one-shot on the narration word it belongs to (`"word": "blow"`, plus
     `at` seconds after it if needed) so it follows the voice; never on a word the scene does not say. **No repeats
     (owner, 2026-12-15: one wind through a whole video sounded repetitive and cheap):** most sounds have variants,
     other recordings of the same thing (`wind`, `wind-2`, `wind-3`...; catalog `family`, with librosa's `character`
     words: dark/mid/bright, steady/shifting/surging, deep). Give each scene the recording that fits what it shows (a
     light breeze in a quiet glade, a dark howl under a curse, surging waves for a flood); a bed may run on into the
     next scene only while the place stays the same and never longer than its loop (`seconds`); never cue one one-shot
     recording twice in a video (three sword clashes = three recordings). The renderer crossfades one bed into the
     next at a cut. Check with `.venv/Scripts/python.exe -I scripts/sfx/vary.py <slug>` (exit 1 = something repeats;
     it lists the unused recordings to use instead) and fix every REPEATS line before you finish. Levels:
     beds about 0.15-0.5, one-shots 0.4-0.7; nothing louder than the voice. **Our own ElevenLabs sounds only (owner,
     2026-12-21):** every sound in the library is generated, 4 versions each (`<id>`, `<id>-2..4`); list them with
     `.venv/Scripts/python.exe scripts/sfx/make_sfx.py --list`. Never make a sound in code and never fetch recordings.
     When the story needs a sound the library lacks, use the nearest one and end your summary with
     `NEEDS A SOUND: <id>: <what it is>` (it is added to `sfx-sources/library-plan.json` and generated in a chat).
     No gate waits on sounds: I tweak them in the Sounds panel under Studio's Preview card. Wordless human sounds are allowed (owner,
     2026-12-22): wailing, crowds, a battle cry, a gasp, breathing, a baby crying, when the picture or the story has
     them; never speech or any words, so they never compete with the narration. **Retention sounds (owner,
     2026-12-22; library category `Retention`):** besides the picture's own sounds, mark the video's four moments, once
     each and sparingly: (1) the **hook**: one hit at `at: 0` of the first scene (`trailer-hit`, `braam`, `war-drum-hit`,
     `gong-hit-dark`, `thunder-hit`, `metal-hit`), the version that fits the story's mood; (2) the **reversal** (the
     turn the script places by the middle; the scene with the `heroMove` when it is the reversal): one sound on its
     turning word (`braam-dark`, `string-stab`, `impact-slowmo`, `time-stop`, `power-down`, `heartbeat-slam`,
     `choir-swell` for a divine turn, `choir-dark` for a doom); (3) each **quick transition**: a riser or whoosh on the
     transition's own `sfx` (`riser-short`, `reverse-hit`, `whoosh-air` / `-fire` / `-cloth` / `-dust` / `-magic` /
     `-deep` by what fills the frame), never the same family twice in a row; (4) the **loop**: a pull into the
     first frame at the last scene's last word (`reverse-choir`, `suck-back`, `reverse-cymbal`), so the hook hit lands
     as the video starts again. `tension-pulse` or `tension-strings` may sit under the hook or the build to the
     reversal as a bed. These count toward the 4 cues a scene, at 0.4-0.6, and never on a scene without its moment:
     a hit on every scene numbs the ear. A kept scene (`keep: true`) keeps its cues as they are. Example:
     `storyboards/fimbulwinter.storyboard.json` (wind through scenes 1-6, rockslide on "topple", horn on "blow").
4. Run `node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json` (no `--plan`: every
   planned picture must now be filled) and fix until it passes.
5. Show me the scenes table with the file, motion and focus per scene (and the sfx cues, when there are any). No approval is needed: I judge
   the result at the preview gate (gate 4). The next step is
   `/produce storyboards/<slug>.storyboard.json`.
