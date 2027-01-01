---
name: art
description: Make the painted art for a storyboard plan - character sheets, exactly the planned scene paintings (gate 2), then a clip for every beat or, in new one-take videos, a camera-led take per two paintings (gate 3) - on OpenArt, within the 1,200-credit cap per video, estimated before any spend.
argument-hint: <ideas/niche/slug.script.md>
disable-model-invocation: true
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Script: `$0`

Read `art/README.md` (folders, character rules), `art/prompt-templates.md` (exact prompt
wording) and the niche's `niches/<niche>/style-sheet.md` first; every prompt follows its character rules and its "Check in
every painting and clip" list (hindu-epics: Shiva and Vishnu only as light or silhouette, hands, bowstrings, no gore). Paid credits are spent here, so say the cost before every generation round.

**v3.0 (2026-12-08): two gates here, and a hard budget.** Gate 2 (scenes): all the paintings in one grid, one
OK from me (character sheets are a pre-step inside it). Gate 3 (clips): all the clips in one grid, one OK. Every
box (sheets / paintings / clips) ends by stopping for my review; a headless Studio run ends at the gate and never
approves anything.

1. **Check.** The script's status must be `approved` (gate 1), and the storyboard plan
   `storyboards/<slug>.storyboard.json` must exist (it is built automatically, no approval); otherwise stop and
   say `/storyboard <script>` comes first. Slug = the script's file name. Folder `art/videos/<slug>/` with an
   `art-notes.md`.
1b. **Estimate first (the budget rule).** Before any spend, estimate the whole video against the cap
   `format.budgetCredits` (1,200) in the niche config, using Studio's prices (`COST` in
   `ui/src/components/claude.tsx`): character sheet 20, wardrobe sheet 20, scene painting 24 with one
   reference or 38 with two, AI clip 70, edit ~30. Count the sheets and wardrobes still to make, every planned
   painting not made yet (two or more figures = 2 references), and a clip for every beat (at most
   `format.maxClips`), plus what the ledger (`docs/credits-ledger.json`) already records for this video.
   **Camera-led takes** (the video's `format.takes`, owner 2026-12-16; new one-take videos): count one take per
   `format.takes.paintings` paintings (an odd last painting is a take of its own) at `format.takes.credits` (about 90
   for 15 s) instead of a clip per beat: 10 paintings = 5 takes = about 450. Quote one with `openart_model_cost`
   (vivix-w1, element2video, its seconds) before the first spend.
   Over the cap, trim **without asking**, in this order: (1) cheaper paintings first (fewer references, 38 → 24:
   describe the second figure in full instead of passing its sheet); (2) then 9 clips (drop the weakest
   action beat's clip; it stays a painting with a camera move); (3) only then stop and ask me. **Refuse** any
   run that would push the video over the cap. Write the estimate and any trims at the top of `art-notes.md`
   and show them to me.
   **One take (`"one-take"` as the video's camera: niche config `format.camera`, or its `format.videoLimits[slug].camera`; owner, 2026-12-12; every niche for videos planned from 2026-12-15, older lore, ramayan and slavic videos keep drift;
   `docs/prd-gods-doomsday-camera-style.md`):** the clips are transitions, painting to painting, one per painting
   (the last one is the loop back to painting 1), at their real lengths: 5 s, or 10 s for a painting whose
   scenes run longer than 10 s (the plan's paintings table says which). Quote a clip with an end frame with
   `openart_model_cost` before the first spend, since its price may differ from 70. The trim order changes:
   (1) cheaper paintings; (2) a 10 s clip down to 5 s where its run allows (0.5x-1.2x); (3) drop the loop clip
   only (the video then ends on its last painting); (4) stop and ask. Never drop a middle transition: it would
   break the take.
2. **Plan.** The storyboard plan decides the paintings: every distinct `visual.plan`
   (id, brief, figures, clip candidate, the scenes it covers). Paint **exactly** those, one per
   id; do not add, drop or merge paintings. If a brief cannot work (it contradicts the source, or
   cannot be painted as described), say so and stop: a plan change goes back to `/storyboard`. Copy the plan into `art-notes.md` as the beats table (id | scenes | brief |
   figures | wears | sheets). List the characters: the main character, the ones who recur, and one-off
   figures.
3. **Research.** For each character, start from the fact sheet's Characters section
   (`ideas/<niche>/<slug>.sources.md`; an older video's dossier): what the text states, with its
   [S#] source. Only when it lacks something the art needs, read the primary text (lore: Valmiki on
   wisdomlib, Shastri translation; Ovid on Perseus) and record quotes and links. Anything not stated
   (skin colour, garment colours, beard) is a design choice, listed for me.
4. **Character sheets and wardrobes** (main character, and anyone who recurs or appears beside
   him in more than one beat). See `art/README.md` "Character sheet and wardrobe".
   - **Character sheet** (who they are; never changes): reuse an approved sheet from
     `art/characters/` when one fits. A character the plan dresses with `wear` needs a **neutral**
     sheet (template 1a: plain base garment, no helmet, armour, weapon or jewellery, empty hands).
     New: text2image, template 1 (never pass another character's sheet as a reference). Layout (owner,
     2026-12-12): four full bodies (front, 3/4 front, side profile, back) + two face close-ups (front, 3/4);
     check all six are there and match. Older sheets keep their layout and are reused as they are. From an existing sheet
     with an outfit: image2image from it, changing only the costume (34 credits). Saved as
     `art/characters/<name>/<name>-sheet-vN.png` + a preview JPG + `<name>-sheet.md` (prompt,
     sources, design choices, result).
   - **Wardrobe library first (owner, 2026-12-17):** a plan item `"<mythology>/<id>"` comes from the shared library
     `art/wardrobes/<mythology>/` (`catalog.json`; `node ui/tools/wardrobe_library.mjs find <mythology> [words]`). It
     needs no wardrobe sheet and costs nothing. A character dressed only from the library gets a neutral sheet and no
     wardrobe of their own. Never copy, cut or remake library items in a run; the only way new items join the
     library is this video's combined sheet (next point) or the owner's `wardrobe_library.mjs add`.
   - **One combined wardrobe sheet per video (owner, 2026-12-19; `docs/prd-combined-wardrobe.md`):** when the
     storyboard has `wardrobe.make`, paint every item on it that is not filed yet, and nothing else, on ONE sheet
     (template 1b: items only, no person, each alone on plain parchment with wide gaps; a pair side by side;
     text2image 16:9 4k, 20 credits; at most 12 items a sheet, a second sheet for the rest). No per-character wardrobe
     sheets and no second attire set. Save it with `node ui/tools/studio-tool.mjs save-image <slug>
     <slug>-wardrobe-vN.png <url> --sub wardrobe` (into `art/videos/<slug>/wardrobe/`), cut it
     (`.venv/Scripts/python.exe ui/tools/cut_wardrobe.py art/videos/<slug>/wardrobe/<slug>-wardrobe-vN.png
     art/videos/<slug>/wardrobe/cut-vN`), look at `items-contact.jpg`, and file every good piece:
     `node ui/tools/wardrobe_library.mjs file <slug> cut-vN 01=<mythology>/<id> 02+03=<mythology>/<id> 04=<character>:<id>`.
     Library items join the library at once, marked `review: "new"` (Studio marks them reviewed when the owner
     approves gate 2); signature items go into that character's own wardrobe. A piece that came out wrong is not
     filed: say so and remake or edit the sheet. The rest of this step (per-character wardrobe sheets, two attire
     sets) is only for plans without `wardrobe` (built before 2026-12-19).
   - **Location sheets (owner, 2026-12-21; niches with `format.locations`; `art/README.md` "Location sheets"):** for
     each place on the storyboard's `locations.make` not filed yet, one sheet after the character and wardrobe sheets:
     16:9 text2image 4k (about 20 credits), no people or animals, a wide view across the top half, a low and a high view
     below, a strip of materials; neutral daylight, normal state, no text. Save with `node ui/tools/studio-tool.mjs
     save-image <slug> <id>-sheet-vN.png <url> --sub locations`, look at it, file it with `node
     ui/tools/location_library.mjs file <slug> <mythology>/<id> art/videos/<slug>/locations/<id>-sheet-vN.png`. In the
     paintings, every painting at a known place copies its description in words; at most `format.locations.maxRefs`
     (3) take the sheet as one more reference (`{"location", "image"}` after the figures), only where the place is large
     in frame.
   - **Camera moves (owner, 2026-12-21; niches with `format.cameraMoves`; `art/README.md` "Camera moves"):** paint each
     painting for its plan `move` as its brief says (low-angle-push from low, overhead from straight above, crane-down
     a wide high view); in the takes, write each painting's move for its timed part and give the `heroMove` painting
     its move in full. Never a skip-list move.
   - **Wardrobe sheet** (plans built before 2026-12-19 only; what they wear; no person): when the plan's `wear` names own items (bare ids) the
     character's `wardrobe/wardrobe.json` lacks (the plan validator lists them as "wardrobe items to
     make"), or when the owner asks for one. Template 1b, text2image 16:9 4k (20 credits): the
     missing items, plus a few more that suit the character and the sources. Own items are what identifies
     the character (a signature crown, weapon or cloak) or what the library lacks; check the library before
     making anything. **Every wardrobe holds
     at least two complete, clearly different attire sets** (owner, 2026-11-25; e.g. everyday or court
     dress and a battle or travel outfit, each with its own garments and, where it fits, armour and
     helmet), plus the character's signature weapon(s), jewellery and props shared by both. A
     wardrobe with only one set gets an add-on sheet with a second set. Tag every item's `set` in
     `wardrobe.json` (`"everyday"`, `"battle"`, ... or `"shared"`).
     Save with `save-image ... --character <name> --sub wardrobe` as `<name>-wardrobe-vN.png` + a
     preview. Cut it (`.venv/Scripts/python.exe ui/tools/cut_wardrobe.py <sheet> art/characters/<name>/wardrobe/cut-vN`),
     look at `items-contact.jpg`, name the pieces (`node ui/tools/studio-tool.mjs name-items <name> cut-vN 01=<id> ...`;
     ids as the plan uses them, kebab-case) and add each to `wardrobe.json` (kind, description,
     basis: the source line, or "design choice"; set). Items that touch on the sheet come out as one
     piece; say so and remake or edit the sheet.
   - **Supporting characters must not resemble the main character** in skin, face, hair, crown,
     jewellery or garment colours; their palette (and their wardrobe's) complements his.
   - Show me the sheets, the wardrobe and the named items, and **stop for my review** (a pre-step of gate 2:
     a bad sheet is fixed by editing it; there is no separate sheet approval).
5. **OpenArt place.** Personal Project; a folder named `<slug>` for this video (create it if it
   doesn't exist). Pass the project and folder on every generation.
6. **Scene paintings.** Template 2, image2image, **one reference per figure**. In Studio this is two runs (owner,
   2026-12-21): the art model writes every prompt into `art/videos/<slug>/prompts/paintings.json`, then a cheaper
   model uploads the references, submits exactly those prompts, saves and reviews. Fewest steps either way: all kit
   cards in one call (`node ui/tools/studio-tool.mjs kit-cards <slug> <plan ids>`; one card serves every painting with
   the same sheet and items, uploaded once), `file-info` and `upload` for several files in one call, and
   `save-images <slug> <file>=<url> ...` for every finished painting:
   - **The opener (pipeline v3.1, owner 2026-12-16; new videos only):** when the first plan item has `opener`
     (`face`, `eye` or `object`), painting 1 is composed close on that subject, large and sharp in the upper-middle
     of the frame, readable at phone size: it is the video's first frame and its cover, with the screen hook over
     the middle (keep the subject's eyes clear of the centre band) and the captions' band below. The last painting's
     `loopShift` needs nothing from you: the renderer makes it in code.
   - a figure with `wear` in the plan: a **kit card**, the character sheet plus only the items
     listed for this painting, in that order:
     `.venv/Scripts/python.exe ui/tools/kit_card.py art/videos/<slug>/kits/scene-<plan id>-<name>.png <sheet> <items...> --character <name>`
     with the items exactly as `wear` names them (a library `<mythology>/<id>` is found in `art/wardrobes/`, a pair
     adds both pieces; a bare id is the character's own item);
     upload it (`openart_upload_sign` with image/png and its size, then
     `node ui/tools/studio-tool.mjs upload <signURL> <kit card>`, then `openart_upload_metadata_get`)
     and pass its visualReference. The prompt takes the face, hair and body from the sheet at the
     top of the card, dresses the figure ONLY in the items below it (named by their place on the
     card), says the sheet's base garment must not appear, and names what the figure must not
     wear or hold in this scene. **Battle dress (owner, 2026-12-23; storyboard skill "Battle dress"):** a warrior
     fighting on a battlefield wears armour; if the plan's `wear` leaves one unarmoured (and he is not a
     non-combatant, away from the fight, or said by the source to fight without it), do not write "no armour" for
     him: stop before submitting and flag it in your report so the plan is fixed (`plan-update`) first. Figures
     without a reference who fight (soldiers, onlookers in the ranks) get simple armour or leather jerkins in words;
   - a figure without `wear`: their sheet as `resource:<id>`.
   Name each reference for its own character only; describe every figure without a reference in
   full. Indian settings: say "ancient South Indian temple architecture". Faces and key
   figures above the bottom fifth. **Action, fact-checked (owner, 2026-11-29, `art/README.md`):**
   check the brief against the cited verse and its neighbours (`scripts/sources/show.mjs`) before
   writing the prompt; paint the event in action, not a figure thinking about it; if the brief
   shows a still or reflective moment where the text has action, tell me before spending credits.
   **Facts first, never assume (owner, 2026-12-24; CLAUDE.md):** every concrete detail in the prompt
   (objects and how they work, wounds, positions, clothes) matches the fact sheet and the verse read
   literally; a brief that departs from the text (Bhishma's planted "bed" instead of the arrows through
   him) is flagged and fixed before submitting, not painted.
   State heads and arms per figure ("exactly ten heads, exactly two arms"). Add the HANDS AND OBJECTS block
   (template 2; owner, 2026-12-21): where each figure's every hand is and what it holds, every countable thing as an
   exact number, where each key prop rests, and "nothing else" (no extra or stray hands, limbs, figures or objects).
   When reviewing, count hands, limbs and the counted things against the prompt. Submit in rounds of at most 4. Save each as
   `art/videos/<slug>/scene-<plan id>.png` (e.g. `scene-5-jar.png`); make `scenes-contact.jpg`; log prompts, history IDs,
   costs and verdicts in `art-notes.md`.
7. **Review.** Look at every painting yourself: likeness to the sheets, characters kept apart,
   the beat's action, architecture, anything cropped. Tell me hits and misses honestly with a
   recommendation, and **stop at gate 2 (scenes)**: I approve all the paintings in one grid, after setting
   aside, repaint-noting or editing any of them. Repaints are saved as `-v2` (never overwrite) and count
   against the cap.
   **Edits** (I ask to change something in an existing sheet or painting, in chat or with Studio's
   Edit button / Request art changes): change only the images I name. One new version each, made
   with image2image from the current image (its `resource:<id>`), keeping everything else and
   changing only what I asked; same settings as the original; price checked first; saved as the
   next `-vN` with its notes updated. Never rerun the other steps or remake other images.
   An image edited in code has no matching resource: upload the file (`studio-tool.mjs file-info`,
   `openart_upload_sign`, `studio-tool.mjs upload`, `openart_upload_metadata_get`).
   **Plans follow the paintings (owner, 2026-11-29):** when a repaint or edit shows a different scene
   from its plan's brief (setting, action, figures, outfits, composition), update that plan in the
   same run: `art/videos/<slug>/edits/plan-<id>.json` with a `reason` and the fields that change
   (`brief`, `figures`, `wear`, `animate`, `setting`), then
   `node ui/tools/studio-tool.mjs plan-update <slug> <id> <that file>`. Narration, titles and
   captions never change this way. I see the change at gate 2.
8. **AI clips, one per beat (after gate 2).** Each painting's motion brief is its
   plan `animate` (write one from the brief when it is missing, and show it). Turn the brief into a
   detailed image-to-video prompt and log it in `art-notes.md`. **The prompt opens with the lore**
   (`art/README.md`, owner 2026-11-27): two or three sentences from the fact sheet and the
   scene's script line (where we are in the story, what just happened, who each figure is, the
   emotion), then the motion. Anyone dead, asleep or unconscious is named and stays completely still
   (no breathing, no head or limb movement). **Objects behave as objects** (`art/README.md`, owner
   2026-12-07): each key prop gets its behaviour in words (where it rests, whether it stays put, who moves
   it and how); a set-down object never moves, a held tool moves only with the hand holding it, nothing
   floats or glides on its own unless the lore says so. **The lore always wins:** when the fact sheet says an
   object moves by itself or carries someone, follow it over every Studio rule, cite the line, say how it
   moves and who rides it, and flag it in your summary ("lore: she rides the mortar [S1]"). **Every clip is a living scene**
   (`art/README.md`, owner 2026-11-25): a start-middle-end sequence of what happens at that moment in
   the lore and its script line; every visible character moves with the whole body (a hand gesture
   alone is never enough) and the others react; at least two setting motions where they fit (wind
   in hair, cloaks, manes, grass; fire, smoke, embers; rain, snow, mist; water; clouds; birds; dust;
   light); one camera move. Name only what must not change (faces, costumes, figure count,
   architecture), never a long "stays still" list (the dead, sleeping or unconscious excepted); keep
   the painting's style. Submit the clips in rounds of at most 8 videos (OpenArt's limit on this plan, counting
   any still running), each round in one `openart_generate_video_batch` call; a "Too many generations running"
   refusal just waits for the next round. A clip that fails on OpenArt's side (a timeout, refunded) is resubmitted
   as written once; after a second failure it is not retried: say "NEEDS THE OWNER: <clip> failed twice" (owner,
   2026-12-23). Submit every round before checking any, then pause with `node ui/tools/studio-tool.mjs wait 100` between rounds of status
   checks (each check is a paid step). Every beat gets a clip (the plan's
   `"clip": true` on every painting, at most `format.maxClips`), unless the budget trim (step 1b) dropped one.
   Default: PixVerse V6, image2video, 720p, no audio, 5 s (70 credits; covers up to about 8 s of
   scenes, since the renderer slows a clip to 0.6x); check the price with `openart_model_cost`
   at the exact settings and say it first. Start frame = the approved painting's OpenArt
   resource (`resource:<id>`, no upload). The motion prompt describes only actions the source
   text supports (no strikes, deaths or events the lore doesn't have at that moment), keeps the
   painting's style, faces and clothes, and asks for no morphing, no text. Same OpenArt folder.
   Fetch each result with `node scripts/art/fetch_clip.mjs <url> <slug> clip-<painting-name>`
   (the painting's name without extension, e.g. `clip-scene-5-jar`; keyframes fixed, copied to
   the assets, prints the `clip` visual). Review frames yourself
   (faces at full size, characters kept apart, style drift, layout changes), log prompts,
   history IDs and costs in `art-notes.md` and `docs/credits-ledger.json`, and **stop at gate 3 (clips)**: I
   approve all the clips in one grid. A bad clip is regenerated on its own (70 credits, within the cap)
   without re-approving the others. A retry is a new name (`-v2`).
   **One take (the video's camera `"one-take"`, owner 2026-12-12; every niche from 2026-12-15):** each clip is a **transition**: PixVerse V6
   image2video with `startFrame` = painting k's resource and `endFrame` = painting k+1's resource (for the
   last painting, painting 1: the loop), 720p, no audio, 5 s or 10 s as the plan says. The prompt opens with
   the lore at that moment (as above), then the plan's `animate` in order, cause before effect ("first the
   chain snaps, then Fenrir lunges"), how the camera travels (the plan's `transition`: through the doorway,
   into the eye, pull back, the shape that becomes the next thing), then **the bridge** (the plan's `bridge`,
   owner 2026-12-15): in the last second and a half, `from` fills the whole frame, and in it the second
   picture's `to` appears, large, before the camera opens out onto the second picture ("then the camera
   slides along the raised blade until its gleam fills the frame, and the gleam becomes a blade of grass in a
   clenched fist, arriving exactly on the second picture"). Say what moves the bridge into the lens (the
   camera's push, the sword's swing, the robe streaming upward) and that the thing stays what it is until the
   change. Then that it arrives exactly on the second picture. When painting the pair (step 7), check that
   painting k+1 really shows the `to` thing large in frame; if it came out without it, repaint or change the
   bridge (plan-update) before any clip is made. At gate 3, a clip that jumps instead of passing through its
   bridge is a bad transition, redone alone. Both paintings carry the character references, so faces stay on model; say which figures
   are in each. Keep the caption band (just above the bottom fifth) calm at key moments. Name the file
   `clip-scene-<id>` as usual (Studio finds clips by that name and pairs each with its next painting from
   the plan); note the end painting in `art-notes.md`. A bad transition is redone alone (same two paintings,
   `-v2`); the others stay approved. At gate 3, show each clip with its two paintings.
   **Quick transitions with the takes (owner, 2026-12-21; `docs/prd-quick-transitions.md` part J; niches with
   `format.transitions`).** When the plan has quick hand-overs (storyboard `transitions`), the take write step also
   writes `prompts/transitions.json` (sheet prompt, one clip prompt each), and a take that ends at a quick hand-over
   holds its own last painting (no landing, no morph). The making step paints the sheet
   (`ui/tools/transition_sheet.mjs save-sheet`, `crop`), picks a panel each (`pick`; the owner may change it at gate 3),
   makes the end frames from the next takes' approved paintings (`end-frame`), and submits the transition clips with
   the takes (Vivix W1 image2video, 5 s; fetched as `transition-<after>`). After Fill, Studio adds them (`apply`), then
   re-runs the voice and the joins. Rules: `art/README.md` "Quick transitions".
   **Transitions anywhere (part L, owner 2026-12-22; `format.transitions.anywhere`).** After gate 2 the transitions
   storyboard comes first: propose where transitions go between any two paintings (up to 6, for drama, never two kinds
   alike in a row, at least 4 s apart; `transition_sheet.mjs handover <slug> <after> quick --kind= --motion=`, `over` or
   `pause`), write `prompts/transitions.json` and paint the sheet. Then every painting is its own Vivix image2video clip
   (`clip-scene-<id>`): start frame its painting, end frame the next painting, or the panel of the transition after it,
   or clip 1's first frame for the loop; `takes.json` records `startFrame`, `endFrame`, `intoTransition`. Rules:
   `art/README.md` "Quick transitions", `docs/prd-quick-transitions.md` part L.

   **Takes (camera-led; the video's `format.takes`, owner 2026-12-16; every new one-take video).** This replaces
   the clip-per-painting steps above. Read `art/README.md` "Camera-led takes" first. In short:
   - **Groups:** the plan's paintings in order, `format.takes.paintings` (2) per take; an odd last painting is a take
     of its own. Each take lands on the next take's first painting, the last on painting 1 (the loop). Studio's plan
     status lists them (`take`: ids, lands, name). Name the file after the take's first painting:
     `clip-scene-<first id>` (a retry `-v2`).
   - **The loop (owner, 2026-12-21):** the last take lands on **take 1's real first frame**, cut with
     `node ui/tools/studio-tool.mjs first-frame <slug> <take 1 clip>` (wait for take 1 when it is remade in the same
     run), never on an invented close-up.
   - **Seamless joins (owner, 2026-12-21; `docs/seamless-joins.md`, read part 1 before writing prompts):** frame 0 is
     exactly Image 1 (same framing, distance and pose) with the camera already moving (owner, 2026-12-24,
     `docs/prd-takes-first-joins.md` part C1); a quick transition ends still moving (part C3); the bridge ends about 3 s before the end and the last 2.5-3 s
     hold the landing image's framing and pose; keep the images' light. After fetching, run
     `.venv/Scripts/python.exe -I scripts/art/check_takes.py <slug>` and report each FAIL to the owner (never remake on
     your own; Studio runs the check itself after a Studio take run).
   - **In Studio, two steps (owner, 2026-12-21):** the art model writes every take prompt into
     `art/videos/<slug>/prompts/takes.json`, a second run submits exactly those. In chat, write the same file first.
   - **Hard cuts (no niche uses them now; mahabharata turned them off 2026-12-21. The rule as it was, niche config
     `format.hardCuts`):** a painting with plan
     `transition: "cut"` ends its take (so a take may hold one painting), and Studio's take shows `cut: true`. That
     take has **no landing**: no landing painting among the references, no morph, the camera settling on its own last
     painting ("the shot ends on this painting; no transition"). The take after a cut opens on its own first painting
     at full composition ("opens directly on Image 1, no transition in"). Every other take lands as below.
   - **Model:** `vivix-w1`, **element2video**, 720p, 9:16, `visualReferences` = the take's paintings, then the one
     it lands on, as `Image 1`, `Image 2`, `Image 3` (`{type: "image", id: <resource id>, url: <its OpenArt URL>,
     label: "Image N"}`; the URL from `openart_creation_get` on the painting's history). Quote the price first.
   - **Length and time marks:** from the scenes' planned `durationSec`: the morph into painting 2 at about the first
     scene's length, the landing at about the two scenes' total, then about a second settled on the landing painting;
     seconds = that total rounded up, at most `format.takes.seconds` (15). Too long a take for its scenes fails the
     fill check (a part can only speed up to 1.2x).
   - **Prompt:** the lore at that moment (as above), then per timed part: the **camera move** (push-in, crane, arc,
     tracking, parallax drift, rack focus; **brisk**: an arc is a quarter-orbit in about 3 s), **the world alive**
     (owner, 2026-12-21; `art/README.md` "Camera leads, the world is alive"): everyone alive breathes, blinks and
     moves a little, the people around react, at least three things in the surroundings keep moving, the camera never
     stops (no hold over about a second, no frozen ending); never "almost still" about a living figure; the dead stay
     completely still. **The characters act the moment** (owner, 2026-12-22; `art/README.md`): the main figure
     performs the action its painting and words show over about the first two thirds of the clip, the people around
     answer it, the camera moving with it; only the source's actions, no blow lands, no lip movement. Then the
     objects' behaviour, and the
     **hand-over: one continuous camera move through the plan's bridge that subtly morphs into the next painting,
     "no cut, one continuous shot"** (owner: never a hard cut). Then "smooth, weighty, like a crane and dolly on a
     film set", the paintings' STYLE block, "not a 3D render, no smooth CGI shading, no glow or starburst effects",
     "exactly two arms, no morphing of faces, no new figures, no text". **Both ends hold the paintings' pose**
     (owner, 2026-12-17): the first second opens on Image 1's exact pose and the last (settled) second on the landing
     image's exact pose: same head angle, same gaze, no turn or nod, so the takes cut together on a match. **The bridge fills the whole frame for about a
     third of a second** (the flash fully white, the robe across the whole lens): the takes are cut there and
     superimposed (owner, 2026-12-17). **The last take** stays on the last painting through its scene and makes the
     loop's bridge into painting 1 only in its final second, at the very end (owner, 2026-12-17).
     The full prompt goes in `art-notes.md`.
   - **Fetch:** `node scripts/art/fetch_clip.mjs <url> <slug> clip-scene-<first id>` (accepts up to 15 s; removes
     the soundtrack and keeps the download with it in `clips/originals/`). Review the frames: the camera moves,
     **no hard cut at a hand-over**, figures on model and alive (nobody frozen, the surroundings moving, no frozen hold), the painted 2D look kept to the end, nothing
     floating apart (a blade leaving its hilt). A bad take is redone alone (`-v2`); the others stay approved.
   - **Joins, before gate 3:** `.venv/Scripts/python.exe scripts/art/match_takes.py storyboards/<slug>.storyboard.json`
     (no `--write`). It prints each cut with its score and each scene's speed. Show the owner, next to the clips: a
     **poor match**, a next take that starts more than about 1.5 s in (its opening pose differs from the landing:
     compare the head and gaze in frame sheets of both sides), or a scene outside 0.75-1.35x. Those are redo
     candidates; say which take and why.
9. When I approve the clips (gate 3), fill runs automatically (`/storyboard fill $0`; Studio starts it, no
   button): it puts the approved paintings and clips into the planned scenes (copies them into `renderer/public/assets/<slug>/`,
   makes depth maps, sets the camera).
