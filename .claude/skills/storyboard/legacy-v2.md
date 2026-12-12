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
name: storyboard
description: Turn an approved script into a storyboard JSON. Plan mode (default) cuts the scenes and plans the paintings before any art is made; fill mode puts the approved paintings in afterwards.
argument-hint: [fill] <ideas/niche/slug.script.md>
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/check-script.mjs *) Bash(node scripts/validate-storyboard.mjs *) Bash(node ui/tools/studio-tool.mjs copy-art *) Bash(.venv/Scripts/python.exe scripts/art/make_depth.py *)
---

Arguments: `$ARGUMENTS`. If the first word is `fill`, this is **fill mode** and the script is the
second argument; otherwise it is **plan mode** and the script is the first argument.

Order for a painted niche: script approved → **storyboard plan** (this skill, plan mode; I approve)
→ `/art` paints exactly the planned paintings (I approve) → **fill** (this skill, fill mode) →
`/produce`. For a niche without paintings there is no art and no fill: plan mode is the whole job.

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
   - The hook is alone in its own scene.
   - A pause asked for in the script's Notes is a scene with `"narration": ""` (about 1.6 s).
   - Each later scene is 1-2 sentences, about 6-15 words (2-5 seconds).
   - Scene ids are short beat words (`hook`, `price`, `jar`, `verdict-1`); they also name the
     paintings.
4. **Planned paintings** (painted niches). No paintings exist yet: every `painting` scene is a
   placeholder with a `plan` and no `src`:
   `{"type": "painting", "plan": {"id": "5-jar", "brief": "...", "figures": ["Pandora"], "clip": false}, "title": "...", "caption": "..."}`
   - **One painting covers 1-3 consecutive scenes, about 4-8 seconds.** Scenes that show the
     same painting share the same `plan` (same id, brief and figures). The hook and the pause
     usually share the hook's painting, which must be the strongest image (the intro scene has no
     picture). The verdict
     may return to an earlier painting (reuse its id). Distinct paintings: at most the niche's
     `format.maxPaintings`.
   - `id` is `<N>-<beat>`: N counts paintings in order of first appearance, beat is a short word
     (`1-hook-jar`, `2-price`). The art run saves it as `art/videos/<slug>/scene-<id>.png`.
   - `brief` (keep to the approved lore dossier, `ideas/<niche>/<slug>.sources.md`, when there is one):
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
   - `figures`: the named figures in it, main character first. Supporting characters must never
     resemble the main character (`art/README.md`); if the beat needs someone who is not on an
     existing sheet in `art/characters/`, the brief describes them fully.
   - `clip: true` on the 2-3 strongest action beats only: the candidates for an AI image-to-video
     clip (made after the paintings are approved; the rest stay paintings with camera moves).
   - `animate`: what happens in a 5 s AI clip of this painting (only what the source has at that
     moment), for every painting, under 400 characters; shown on the Art tab's AI clips table. A
     living scene, not one gesture (`art/README.md`, owner 2026-11-25): what happens as the script
     line plays out, every visible character moving with the whole body and the others reacting,
     at least two setting motions where they fit (wind, fire, smoke, rain, snow, mist, water,
     clouds, birds, dust, light), and one camera move.
   - `wear` (recurring characters whose outfit or props change by scene): figure name -> the
     wardrobe items they wear in this painting, e.g. `{"Athena": ["peplos-olive", "mantle-blue"]}`.
     Use the ids in `art/characters/<name>/wardrobe/wardrobe.json` when the character has a
     wardrobe; name new items in kebab-case (the art run makes them). Props and armour only where
     the story and its source have them at that moment (a weapon only in the scene that uses it).
     A figure left out of `wear` uses their character sheet as it is. Same id = same wear.
   - `title`/`caption`: **context labels (owner, 2026-11-30).** Most scenes (about two thirds) get a
     short label in gold capitals that tells a viewer with the sound off where they are in the story:
     the moment ("THE CONFESSION", "THE CURSE"), the time ("YEARS EARLIER", "SIXTH NIGHT OF RAMA'S
     EXILE"), the place ("THE SARJU, IN THE RAINS") or who ("A HERMIT'S SON", "THE BLIND FATHER");
     ending scenes may echo their key words ("A BROKEN HEART?", "A SOUND IN THE DARK").
     **Names first (owner, 2026-12-01):** a one-minute short can't fit every name, so the narration often
     says "a hermit's son", "his counsellor", "a saint", "that kingdom". The screen gives the name the viewer
     may remember: on the scene where that role or place is first said (or first seen), the label names it
     from the dossier: `title` = the name, `caption` = who or where it is ("RISHYASRINGA" / "THE HERMIT'S
     SON"; "ANGA" / "KING LOMAPADA'S LAND"; "SUMANTRA" / "THE KING'S COUNSELLOR"; "SANATKUMARA" / "THE
     SAINT WHO FORETOLD IT"). Do a names pass before the other labels: list every person or place the
     narration names only by role or leaves out, find its name in the dossier (its Characters and story
     lines), and label its first scene. Spell it as the script and pronunciations do (no diacritics);
     for a disputed identity, the version's name with its label ("IN THE SANSKRIT: ROMAPADA"). A name
     the narration already says needs a label only when the viewer needs its role. These name labels
     come before moment/time labels when a scene could take either.
     `title` is the label (1-5 words); `caption` is optional, a second short line of context. Within
     `maxOnScreenWords` for both together; never a full narration sentence. Every label is true to the
     dossier (a time, place or name it gives; a later tradition labelled as such: "LATER TRADITION:
     SHRAVAN"), never a new claim. Leave some scenes clean: the hook (the strongest painting speaks
     alone), the death or climax line, and any scene where text would cover a face. A label can change
     when a painting returns (the verdict sees the same picture differently). One exception: when the
     niche's style sheet asks for the verse on screen (ramayan) and the approved dossier has a `## The
     verse` with a verse, the scene of its beat (usually the moment the words are spoken or named)
     shows it, copied exactly from the dossier: `title` = the first half-verse ending `।`, `caption` =
     the second ending `॥`. The renderer sets Devanagari in its own font and size.
   - Do not set `src`, `depth`, `motion` or `focus` now: fill mode sets them once the painting
     exists, because the camera depends on how it came out.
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
11. If the validator warns about names not checked for pronunciation, tell me and run the
    `/pronounce` flow for them (it can happen in parallel with my review).
12. Show me two tables:
    - scenes: scene | narration | painting id (or visual type) | on-screen text | seconds;
    - paintings: id | what it shows | figures | wears | scenes | seconds on screen | clip candidate,
      with the count against `maxPaintings`, which character sheets exist or are new, and the
      wardrobe items to make.
    Ask me to approve the plan or request changes. **Stop and wait.** After approval, the next
    step is `/art <script>` (painted niches) or `/produce storyboards/<slug>.storyboard.json`.

# Fill mode (`/storyboard fill <script>`)

Only after I approved the art set. Change nothing that the plan approval covers: never touch
narration, scene ids, `durationSec`, `title`, `caption`, `source` or `plan`.

**A scene whose visual has `"keep": true` is my own pick** (I chose its clip or painting, or its camera,
in Studio; owner, 2026-11-27). Leave that scene's whole `visual` exactly as it is, even when its
plan id would give a different picture, and say in the table that it was kept. Studio restores kept
scenes after a fill run anyway.

1. Read the storyboard and `art/videos/<slug>/art-notes.md`. For each plan id, the painting is
   the newest approved version of `art/videos/<slug>/scene-<id>.png` (`-v2`, `-v3` are repaints;
   approvals are in Studio, or I name them in chat). If an id has no approved painting, stop and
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
   - **Any planned painting with an approved AI clip** (`art/videos/<slug>/clips/clip-scene-<id>*.mp4`,
     already copied to the assets by `fetch_clip.mjs`), whether or not the plan marked it
     `"clip": true` (owner, 2026-11-25: a clip that was paid for and approved is always used): make
     every scene of that plan id `"type": "clip"` with `src` (the newest approved version) and
     `clipSec` exactly as `fetch_clip.mjs` printed (`fit` only if needed); drop the painting-only
     fields (`depth`, `motion`, `focus`, `flicker`, `sweep`, `ripple`), keep `plan`, `title`, `caption`.
     The painting is used only where no clip of it is approved. Consecutive scenes
     with the same `src` play the clip once across them, slowed to fit (down to 0.6x, so a 5 s
     clip covers about 8 s); if the validator warns about a long hold, use the painting for part
     of the beat. Never invent a clip.
   - The `intro` and `outro` scenes get no picture. Older storyboards that still have one there keep
     it untouched (removing it would clear the plan approval); the renderer ignores it.
4. Run `node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json` (no `--plan`: every
   planned picture must now be filled) and fix until it passes.
5. Show me the scenes table with the file, motion and focus per scene. No approval is needed:
   the plan approval still holds, and I judge the result in the preview. The next step is
   `/produce storyboards/<slug>.storyboard.json`.
