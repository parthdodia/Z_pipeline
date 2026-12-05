# Faceless video pipeline: standing orders

This project turns a niche description into finished vertical shorts. Everything
niche-specific lives in `niches/<name>/`; the code never changes per niche.

## Scope: personal project, not Covenant House
- This is a personal project. It is not a Covenant House (CHI) project.
- Keep every file this project needs inside `c:\projects\Z_pipeline`: notes, .md files, Claude
  settings, skills and memory. Do not write project notes to the global `~/.claude` memory, the
  personal cheat sheet or glossary, or any CHI location (covtemplates, CHI SharePoint/Teams/Drive).
- Do not apply covtemplates or CHI branding or standards here.
- Dependencies stay local to the project. Never install anything globally (`npm -g`, system pip,
  global tools).
  - Node packages: `renderer/node_modules`; npm cache: `.cache/npm` (set in `renderer/.npmrc`).
  - Python: `.venv` at the project root, created with Python 3.13 (`py -3.13 -m venv .venv`);
    pip cache: `.cache/pip` (set in `.venv/pip.ini`).
  - Models: Kokoro in `models/`; Whisper / Hugging Face cache in `.cache/huggingface`
    (set inside `scripts/voice/make_voice.py`).
- Git: if this becomes a repo, set the author with a local `git config user.name/user.email`
  using a personal identity the owner provides, never a CHI email. Do not push to the
  CovenantHouseInternational GitHub org or any CHI remote.
- Project notes and status live in `docs/`.

## Workflow (one skill per stage, each ends by waiting for my approval)
Full step-by-step flow, settings and commands: `docs/pipeline-flow.md`.
1. `/new-niche <name>`   interview me, write `niches/<name>/` (niche.md, style-sheet.md, config.json)
2. `/research <niche> <idea>`  the lore dossier: the whole story from the primary sources (in published
   translation), each line with its [S#] source, versions, believed-vs-sources, what the text says about the
   characters -> `ideas/<niche>/<slug>.sources.md`. I approve it before the script (Studio: Lore card).
3. `/draft <niche> <idea>`  3 hooks + script, written only from the approved dossier (no new research; Sources cite
   its [S#] ids) -> `ideas/<niche>/<slug>.script.md` (status draft -> approved). In niches with
   `format.endingShapes` (ramayan and lore, 2026-12-01) it also offers one ending in each of the 7 shapes; I pick the
   opening and the ending on the Script card ("Use this"; Studio rewrites the narration's opening or close). When I approve the
   script, Studio looks up each unchecked name on the web (Claude "names" run: respelling, IPA, sources ->
   `ideas/<niche>/<slug>.names.json`; no test clips, 2026-11-27: I test by hand only when a name reads
   wrong). Studio then approves the high-confidence ones by
   default (two opened sources agree, or fine as written), except in niches whose config sets
   `names.autoApprove: false` (ramayan): there every name waits for me. I approve the rest on the Script
   card (one line per name: "Valmiki says “vaal-MEE-kee” [Approve]", or Approve all). Names the scanner
   missed I add by hand there (`ideas/<niche>/<slug>.names-added.json`, written only by Studio); they join
   the names gate like the others. **Names gate** (2026-11-26): the storyboard plan is locked until every
   name is approved or kept as written; when I approve the last one, Studio starts the storyboard plan run.
   Videos made before dossiers keep their old scripts.
4. `/storyboard <script>`   the storyboard plan: scenes + visuals; for painted niches each painting is a
   planned placeholder (`visual.plan`: id, brief, figures, clip candidate; at most `format.maxPaintings`)
   -> `storyboards/<slug>.storyboard.json`. I approve the plan before any art is made.
5. `/art <script>`          character sheets, then exactly the planned paintings (`art/videos/<slug>/scene-<id>.png`),
   then optional AI clips for the plan's 2-3 clip candidates -> `art/` (painted niches; paid OpenArt credits);
   then `/storyboard fill <script>` (Studio: Art tab, box 6) puts the approved paintings in (depth maps, camera; no new gate).
6. `/produce <storyboard>`  voice, captions, intro/outro, music, preview, then final -> `FinalCut/<NN>-<name>/<slug>-vN.mp4`
7. `/publish <voiced>`      upload kit in the same folder: `upload-details.txt` (lore description = the whole
   story with title and hashtags; YouTube title, a brief description based on the script in fresh words, tags,
   settings; a brief Instagram caption with hashtags) + two thumbnails
   (`scripts/publish/make_thumbnail.py`). I upload; never post anything for me.

## Files
- `niches/<name>/config.json`: rules code enforces (length, colours, voice, sources, banned phrases).
  `niche.md` and `style-sheet.md`: the human brief and feel. Keep them in agreement.
- `schema/`: storyboard and niche-config schemas. Visual types: `text`, `stat`, `bars`, `image`,
  `figure` (a character drawn by the renderer; currently `hanuman`), `scene` (a full-screen
  animated illustration from `renderer/src/illustrations/`: shore, leap, mountain, temple, heart,
  devotee, service, chalisa, finale; optional `title` and `caption`), `painting` (a full-screen
  painted scene from `art/`, copied to `renderer/public/assets/<slug>/`, brought to life in
  `renderer/src/paintings/`: camera `motion`, depth parallax from a `.depth.png` made by
  `scripts/art/make_depth.py`, optional `flicker`, `sweep`, `ripple` (flowing motion where a mask from
`scripts/art/make_mask.py` is white; the mask's shapes live in `art/videos/<slug>/<name>.mask.json`),
`title`, `caption`), `clip` (an approved AI image-to-video clip made from a painting, fetched with
`scripts/art/fetch_clip.mjs` into `art/videos/<slug>/clips/` and the assets; `src`, `clipSec`,
optional `fit`, `title`, `caption`; used for 2-3 key action beats per video). `painting` and `clip`
also take `textPosition` (`top`, the default, or `middle`: where the title and caption sit; owner
2026-11-27; a Devanagari title or caption is set in Nirmala UI) and `keep: true` (the owner picked that
scene's picture in Studio: `/storyboard fill` leaves the whole visual alone, and Studio restores kept
scenes after a Fill run). `painting` and `clip`
carry a `plan` (id, brief, figures, clip) from the storyboard plan; without `src` they are placeholders
(`validate-storyboard.mjs --plan` allows them, everything after art refuses them). The storyboard
approval covers the plan, not the on-screen text (title, caption, text position; edited freely, owner
2026-11-30) or the filled-in picture settings. Do not invent new types,
  figures or scenes; propose a change first.
- `theme.look` (`flat` or `bronze`) sets the rendering style for figures and backgrounds. It comes
  from the niche config like the colours.
- `scripts/`: `check-niche.mjs`, `check-script.mjs`, `validate-storyboard.mjs`, `voice/`, `render.mjs`.
  Run checks from the project root with `node scripts/<name>.mjs ...`.
- `niches/<name>/pronunciations.json`: how the voice says names (respellings), managed with
  `/pronounce` (or `scripts/voice/pronounce.py` test / approve / list / scan). Only `approved`
  entries are spoken; the script and captions keep the real spelling.
- `bookends` in `niches/<name>/config.json`: fixed intro/outro voice clips (files in
  `niches/<name>/voice/`) with their pauses. Storyboard scenes with `"clip": "intro"` / `"outro"`
  play them; scripts do not include their words. Intro and outro scenes have no `visual` (no painting,
  clip or plan): the bookend video plays over them, and Studio shows it as their thumbnail. Bookends may add a `video` (in
  `niches/<name>/video/`); make_voice.py writes it into the voiced storyboard's `overlays`
  (never hand-edit those). All videos render at 1080x1920 portrait. Bookend (and any overlay) videos must
  have a keyframe on every frame, or the renderer fails at random ("No frame found at position"):
  fix a clip with `node scripts/video/make_seekable.mjs <clip.mp4>` (keeps the original in `originals/`);
  check-niche and validate-storyboard refuse clips that are not. The same error also comes at random when
  free memory is low (many clips decoding at once): render.mjs then uses fewer render tabs (one per 2 GB
  free) and retries a failed render with 1 tab (2026-11-30); closing other programs makes it faster.
- `music` in `niches/<name>/config.json`: background music for every video (`file`, `volume`,
  `license`). make_voice.py copies it into the assets and sets `audio.music`; the renderer loops
  it with fades. Our own tracks come from `scripts/music/make_ambience.py`; any other track must
  be licensed for the channel and its licence noted in `license`.
- `scripts/` also has `art/make_depth.py` (depth maps for paintings), `music/make_ambience.py` (the lore
  niche's default track) and `music/make_score.py` (a video's score in the style of its mythology:
  hindu, greek, norse, egyptian, japanese, celtic). It composes in code (theme, chords, sections that
  follow the story, climax on the plan's key action beat) and plays it with the GeneralUser GS
  soundfont (`models/soundfonts/`, licensed for commercial music) through FluidSynth
  (`tools/fluidsynth/v2.6.2/`), so the music is ours; a sidecar `.json` records its settings and licence.
  Studio makes one by default when the storyboard plan is approved; the owner approves it or
  regenerates on the Music card (approval in the status file's `music.approved`). A niche can instead
  have **one series tune** (owner, 2026-11-28; ramayan): config `music.style` (`ramayan`: sitar, bansuri,
  santoor, strings, choir; ragas Yaman, Bhupali, Desh, Shivaranjani, Hamsadhwani, never Bhairav;
  `make_score.py --mode <raga>`) and `music.perVideo: false` (no automatic tune per video); its tunes
  live in `niches/<niche>/music/` and the owner picks or generates one in Library > Music. The older
  `music/make_theme.py` (synthesized loops) is kept for old tracks. **Trial (owner, 2026-11-30): a
  mood-following fusion score**, `music/make_fusion.py` (sitar and tabla lead, continuous piano, synth pad; per-scene
  moods tension/action/sorrow/gravity/calm/resolve from `ideas/<niche>/<slug>.moods.json`; real tabla from
  `models/samples/tabla-deolekar/` (CC BY 4.0: its credit line goes in every description, the sidecar's `credit`,
  publish step 7b), hits synthesized in code). First made for dasharatha-curse; waiting for the owner's verdict
  before it replaces the series tune. A video's own tune lives in
  `renderer/public/assets/<slug>/music-*.wav` and is named in the storyboard's `audio.music`, which
  make_voice.py keeps instead of the niche default.
- `ui/`: **LoreScroll Studios**, a local web app (127.0.0.1, started with `start-studio.bat`) that shows the
  board and runs the same scripts from a fixed command list. Design: `docs/ui-app-design.md`. Its own
  state is in `ui/state/` (not in git); dependencies in `ui/node_modules`. Its Claude runs are headless
  `claude -p` runs of the stage skills with a fixed tool list per stage; when running that way, stop at the
  skill's gate and never approve anything. `ui/tools/` holds the narrow helpers those runs use (save an
  image into a video's art folder, copy paintings into its assets, contact sheets); they never overwrite.
- `archive/renderer-assets/`: asset folders moved out of `renderer/public/assets/` (old tests and
  uploaded videos; Remotion copies all of `public/` on every render). Move one back to re-render it
  (`archive/README.md`).
- `docs/credits-ledger.json`: where OpenArt credits and Claude usage went (per video, per test), shown in
  Studio under Settings > Credit usage. Studio adds its own runs; when credits are spent in chat (art,
  tests), add an entry with the amount and the note it is written in, so the balance keeps reconciling.
- `sources/`: the local library of public-domain primary texts (`catalog.json`, numbered passages per work;
  `sources/README.md`). `/research` searches it first (`scripts/sources/search.mjs`, `show.mjs`) and uses the web
  only for what it lacks; quotes from it are checked word for word by `check-dossier`. Add works only from
  official sources (Perseus TEI, Project Gutenberg via its mirror, the Wikisource API), after confirming
  translator, year and licence; OCR scans only with a check that asks for the page image.
- `ideas/<niche>/<slug>.sources.md`: the lore dossier (checked by `node scripts/check-dossier.mjs`). Every later step
  (script, storyboard briefs, art research, clip briefs, kit description) takes its facts from it; changing it after
  the script was approved marks the script out of date.
- `ideas/<niche>/<slug>.status.json`: the owner's approvals for one video (gates with hashes of what
  was approved, final, uploaded, history), schema `ui/schema/status.schema.json`. Written by Studio;
  never record an approval in it for the owner. Keep it and the script's `## Status` in step.

## Rules
- Never skip an approval gate. Wait for my explicit OK after the script, the storyboard and the preview.
- Never invent facts, statistics, studies, quotes, links or image paths. Unverifiable means cut it or ask.
- Scripts tell the lore as a captivating story (owner, 2026-11-30): fresh words, the scene, the stakes and
  the feelings the text states, the source's own vivid details; never the dossier's lines copied in a row.
  The words may change, the facts never: no swapped terms, added titles or numbers, moved times or places,
  or invented feelings or speeches. Every sentence is matched to its dossier line before the script is
  shown. Details: `.claude/skills/draft/SKILL.md` step 5 and each niche's `script-guide.md`.
- A storyboard's narration must match the approved script word for word. To change wording,
  change the script, get my approval, then update the storyboard.
- Never hand-edit `durationSec` or `captions` in a `.voiced` storyboard; rerun make_voice.py. The one
  exception is the music level (`audio.musicVolume`, `musicGapVolume`), which Studio's Preview card writes
  to both storyboards after the owner sets it live; the final renders with it. Visual-only storyboard
  changes (pictures, camera, on-screen text) need no new voice run (owner, 2026-11-30): Studio copies them
  into the voiced storyboard itself, keeping the voice run's durations, captions, overlays and audio
  (`syncVoiced`, ui/server/files.mjs). Only narration, scene or music-choice changes need make_voice.py again.
- Fix a mispronounced name in pronunciations.json, never by respelling the script. I approve each
  pronunciation after listening; never approve one for me. The one exception (my choice, 2026-11-26):
  after Studio's web check, Studio itself approves the high-confidence suggestions and records it in the
  video's history, except in niches with `names.autoApprove: false` (ramayan), where I approve every name.
  Claude (in chat or a Studio run) still never approves or keeps a pronunciation.
- Whenever a script has Hindu or Sanskrit names (or any non-English names), always check their
  pronunciation with `/pronounce` right after the script is approved; every name must end up `approved`
  or `as-written` before the storyboard plan (the names gate) and any voice step. The checks warn about
  names that are not.
- Copy `theme` and `audio.tts` from the niche's config.json; never improvise them.
- Never copy another creator's footage, wording or branding. Only assets that are mine, licensed
  or royalty-free.
- Never delete or overwrite rendered videos.
- Painted art follows `art/README.md`. A character whose outfit or props change between scenes has a neutral
  character sheet plus a wardrobe sheet (items only); the plan's `wear` picks the items per painting and the
  art run paints from a kit card (sheet + only those items), so props appear only where the story has them. Supporting characters must never resemble the main
  character (skin, face, hair, crown, jewellery, garment colours); their colours complement his
  and keep him the focus. Describe every other figure fully in the prompt, since the model copies
  the main character's sheet onto everyone.
- Every painting shows action (owner, 2026-11-29): the most dramatic moment the source gives for its
  beat, figures in action, never a character just thinking or remembering it (paint the event behind
  the thought) unless I ask for a quiet scene. Fact-check each brief and prompt in the primary text
  (the cited verse and its neighbours, `scripts/sources/show.mjs`) and flag where the script and the text
  disagree. Details in `art/README.md`.
- On-screen text gives context (owner, 2026-11-30): about two thirds of the scenes carry a short label in gold
  capitals (the moment, time, place or who: "THE CONFESSION", "YEARS EARLIER", "THE SARJU, IN THE RAINS"), true to
  the dossier; the hook, the climax line and the verse scene stay clean. Storyboard skill (title/caption) and each
  style sheet; validate-storyboard warns when under half of the picture scenes have any. **Names first (owner,
  2026-12-01):** a person or place the narration gives only by role ("a hermit's son", "that kingdom") gets its
  dossier name on screen where it first appears (title = the name, caption = who or where: "RISHYASRINGA" / "THE
  HERMIT'S SON", "ANGA" / "KING LOMAPADA'S LAND"), so viewers get the context the short has no time to say.
- Plans follow the paintings (owner, 2026-11-29): when a repaint or edit shows a different scene from its
  plan's brief, update that plan (brief, figures, wear, animate) in the same step with
  `node ui/tools/studio-tool.mjs plan-update <slug> <plan id> <art/videos/<slug>/edits/plan-<id>.json>`; it never
  touches narration, titles or captions. The storyboard approval then needs the owner again.
- Every image-to-video (clip) prompt opens with the lore at that moment (owner, 2026-11-27): two or
  three sentences from the approved dossier and the scene's script line (what just happened, who is
  who, the emotion), then the motion. Anyone dead, asleep or unconscious is named and stays completely
  still. Details in `art/README.md`.
- Do not change `renderer/src/`, `scripts/` or `schema/` unless I ask for a pipeline change.
