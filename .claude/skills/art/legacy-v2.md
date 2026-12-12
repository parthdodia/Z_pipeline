<!-- Pre-v3.0 version of this skill, kept for videos made before 2026-12-08 (owner, 2026-12-08: v3.0 is for
new videos only; old videos keep the rules they were made under). This is SKILL.md exactly as it was before the
v3.0 revamp (git HEAD 585bd26). Use it only for a video whose script has hook options (## Hooks) or, before it
has a script, whose ideas/<niche>/<slug>.sources.md is the long lore dossier (not a 1-page fact sheet). Do not
change it. Where its config fields are named (maxHookWords, hookStartsWith, endingShapes, maxEndingWords,
names.autoApprove), they are still in the niche config for these videos. Where it points to
niches/<niche>/niche.md or script-guide.md, read niches/<niche>/legacy-v2/ instead when that folder exists (lore,
ramayan); the slavic niche has no pre-v3.0 copy (its files were never in git), so use its current files. -->
<!-- 2026-12-12 (owner): lore and ramayan now follow the slavic story format (lore without intro/outro; ramayan keeps its outro in bookends). For an old video of those niches, the config's old values are in format.legacy (style, minSec, maxSec, wordsMin, wordsMax) and lore's old intro/outro in legacyBookends: read them wherever this file says format or bookends. The scripts apply them themselves (scripts/lib.mjs legacyView). -->


---
name: art
description: Make the painted art for an approved storyboard plan - character sheets, then exactly the planned scene paintings - in the Rama style on OpenArt, with an approval after each step.
argument-hint: <ideas/niche/slug.script.md>
disable-model-invocation: true
---

Script: `$0`

Read `art/README.md` (folders, character rules) and `art/prompt-templates.md` (exact prompt
wording) first. Paid credits are spent here, so say the cost before every generation round.

1. **Check.** The script's status must be `approved`, and the storyboard plan
   `storyboards/<slug>.storyboard.json` must exist and be approved by me (in Studio, or I say so
   in chat); otherwise stop and say `/storyboard <script>` comes first. Slug = the script's file
   name. Folder `art/videos/<slug>/` with an `art-notes.md`.
2. **Plan.** The approved storyboard plan decides the paintings: every distinct `visual.plan`
   (id, brief, figures, clip candidate, the scenes it covers). Paint **exactly** those, one per
   id; do not add, drop or merge paintings. If a brief cannot work (it contradicts the source, or
   cannot be painted as described), say so and stop: a plan change goes back to `/storyboard` and
   needs my approval. Copy the plan into `art-notes.md` as the beats table (id | scenes | brief |
   figures | wears | sheets). List the characters: the main character, the ones who recur, and one-off
   figures.
3. **Research.** For each character, start from the lore dossier's Characters section
   (`ideas/<niche>/<slug>.sources.md`, approved before the script): what the text states, with its
   [S#] source. Only when it lacks something the art needs, read the primary text (lore: Valmiki on
   wisdomlib, Shastri translation; Ovid on Perseus) and record quotes and links. Anything not stated
   (skin colour, garment colours, beard) is a design choice, listed for me.
4. **Character sheets and wardrobes** (main character, and anyone who recurs or appears beside
   him in more than one beat). See `art/README.md` "Character sheet and wardrobe".
   - **Character sheet** (who they are; never changes): reuse an approved sheet from
     `art/characters/` when one fits. A character the plan dresses with `wear` needs a **neutral**
     sheet (template 1a: plain base garment, no helmet, armour, weapon or jewellery, empty hands).
     New: text2image (never pass another character's sheet as a reference). From an existing sheet
     with an outfit: image2image from it, changing only the costume (34 credits). Saved as
     `art/characters/<name>/<name>-sheet-vN.png` + a preview JPG + `<name>-sheet.md` (prompt,
     sources, design choices, result).
   - **Wardrobe sheet** (what they wear; no person): when the plan's `wear` names items the
     character's `wardrobe/wardrobe.json` lacks (the plan validator lists them as "wardrobe items to
     make"), or when the owner asks for one. Template 1b, text2image 16:9 4k (20 credits): the
     missing items, plus a few more that suit the character and the sources. **Every wardrobe holds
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
   - Show me the sheets, the wardrobe and the named items, and **wait for my approval.**
5. **OpenArt place.** Personal Project; a folder named `<slug>` for this video (create it if it
   doesn't exist). Pass the project and folder on every generation.
6. **Scene paintings.** Template 2, image2image, **one reference per figure**:
   - a figure with `wear` in the plan: a **kit card**, the character sheet plus only the items
     listed for this painting, in that order:
     `.venv/Scripts/python.exe ui/tools/kit_card.py art/videos/<slug>/kits/scene-<plan id>-<name>.png <sheet> <items...>`;
     upload it (`openart_upload_sign` with image/png and its size, then
     `node ui/tools/studio-tool.mjs upload <signURL> <kit card>`, then `openart_upload_metadata_get`)
     and pass its visualReference. The prompt takes the face, hair and body from the sheet at the
     top of the card, dresses the figure ONLY in the items below it (named by their place on the
     card), says the sheet's base garment must not appear, and names what the figure must not
     wear or hold in this scene;
   - a figure without `wear`: their sheet as `resource:<id>`.
   Name each reference for its own character only; describe every figure without a reference in
   full. Indian settings: say "ancient South Indian temple architecture". Faces and key
   figures above the bottom fifth. **Action, fact-checked (owner, 2026-11-29, `art/README.md`):**
   check the brief against the cited verse and its neighbours (`scripts/sources/show.mjs`) before
   writing the prompt; paint the event in action, not a figure thinking about it; if the brief
   shows a still or reflective moment where the text has action, tell me before spending credits.
   State heads and arms per figure ("exactly ten heads, exactly two arms"). Submit in rounds of at most 4. Save each as
   `art/videos/<slug>/scene-<plan id>.png` (e.g. `scene-5-jar.png`); make `scenes-contact.jpg`; log prompts, history IDs,
   costs and verdicts in `art-notes.md`.
7. **Review.** Look at every painting yourself: likeness to the sheets, characters kept apart,
   the beat's action, architecture, anything cropped. Tell me hits and misses honestly with a
   recommendation, and **wait.** Repaints are saved as `-v2` (never overwrite).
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
   captions never change this way. Tell me the storyboard plan needs my approval again.
8. **AI clips (optional, after the paintings are approved).** Each painting's motion brief is its
   plan `animate` (write one from the brief when it is missing, and show it). Turn the brief into a
   detailed image-to-video prompt and log it in `art-notes.md`. **The prompt opens with the lore**
   (`art/README.md`, owner 2026-11-27): two or three sentences from the approved dossier and the
   scene's script line (where we are in the story, what just happened, who each figure is, the
   emotion), then the motion. Anyone dead, asleep or unconscious is named and stays completely still
   (no breathing, no head or limb movement). **Every clip is a living scene**
   (`art/README.md`, owner 2026-11-25): a start-middle-end sequence of what happens at that moment in
   the lore and its script line; every visible character moves with the whole body (a hand gesture
   alone is never enough) and the others react; at least two setting motions where they fit (wind
   in hair, cloaks, manes, grass; fire, smoke, embers; rain, snow, mist; water; clouds; birds; dust;
   light); one camera move. Name only what must not change (faces, costumes, figure count,
   architecture), never a long "stays still" list (the dead, sleeping or unconscious excepted); keep
   the painting's style. Submit all
   the clips first, then pause with `node ui/tools/studio-tool.mjs wait 100` between rounds of status
   checks (each check is a paid step). The candidates are the plan's
   `"clip": true` paintings; I pick which to make (the rest stay paintings with camera moves).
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
   history IDs and costs in `art-notes.md` and `docs/credits-ledger.json`, and **wait** for my
   approval of each clip. A retry is a new name (`-v2`).
9. When I approve the art set, the next step is `/storyboard fill $0`, which puts the approved
   paintings and clips into the planned scenes (copies them into `renderer/public/assets/<slug>/`,
   makes depth maps, sets the camera).
