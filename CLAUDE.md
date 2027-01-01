# Faceless video pipeline: standing orders

This project turns a niche description into finished vertical shorts. Everything niche-specific lives in
`niches/<name>/`; the code never changes per niche. The full manual (every stage, setting and command) is
`docs/pipeline-flow.md`; read the part you need there. Videos made under older rules keep them:
`docs/legacy-rules.md` (all of them are uploaded; only for a re-render or remake). The longer CLAUDE.md this replaced
(2026-12-21): `docs/archive/CLAUDE-full-2026-12-20.md`.

## One channel: The Epic Paradox (owner, 2027-01-01; `docs/prd-hindu-epics-single-niche.md`)
- **New videos are made only in the niche `hindu-epics`:** narrated Ramayana and Mahabharata shorts, one known figure, one
  paradox, the reason the text gives. Rules: `niches/hindu-epics/` (`niche.md`, `script-guide.md`, `style-sheet.md`,
  `config.json`); topics: `ideas/hindu-epics/backlog.md` (two Ramayana for each Mahabharata).
- **Closed niches** (config `archived: true`): ramayan, mahabharata, lore, slavic, gods-doomsday, cinematic. Never start a
  video or add ideas there. Their existing videos keep their own rules and every step still works (Abhimanyu and Amba
  finish in mahabharata). Don't move or delete those folders: old videos, shared names and shared music read them.
- Where a rule below names a niche, it describes that niche's own videos. `hindu-epics` uses mahabharata's features (takes,
  quick transitions, camera moves, locations, ElevenLabs voice and music) and differs where its own files say so: a
  **carry line** and a **send line** for one kind of person (spoken in half the videos), 7-9 paragraphs, sparse sound
  effects, no source on screen except the folk-tale label.
- **Studio:** no niche choice. New ideas and "Get more ideas" are refused in a closed niche, and a video name used in any
  niche, or by a discarded video, is refused (`ui/server/channel.mjs`). Uploaded shows the results table, judged by
  `publish.passBar`; the owner enters the numbers, and only the owner retires a hook type (`ideas/hindu-epics/channel.json`).
- **Script checks** (`scripts/paradox.mjs`, config `format.paradox`): Notes lines Epic, Hook type, Carry, Send to, Send, Send
  mode. The draft step gives each video its run number (odd: send line spoken; even: caption only); never change either.
- **Look and sound:** `theme.lettering: "cream-gold"` (`renderer/src/lettering.ts`): screen hook in Yatra One in the bottom third,
  the character in the top two thirds of painting 1,
  its *starred* word gold; labels in Shirorekha Mandir. One sound a scene, the first 3 s silent unless the hook is bodily
  (`sfx.maxPerScene`, `sfx.openingSec`; `sfxLimitProblems` in scripts/lib.mjs). Only new config fields switch these on.
- All phases are built (PRD section 11); the 30-video run can start. No new niches.
- Before and after any pipeline change: `node experiments/hindu-epics-baseline/checks.mjs compare`.

## Scope: personal project, not Covenant House
- This is a personal project. It is not a Covenant House (CHI) project.
- Keep every file this project needs inside `c:\projects\Z_pipeline`: notes, .md files, Claude settings, skills and
  memory. Do not write project notes to the global `~/.claude` memory, the personal cheat sheet or glossary, or any
  CHI location (covtemplates, CHI SharePoint/Teams/Drive).
- Do not apply covtemplates or CHI branding or standards here.
- Dependencies stay local to the project. Never install anything globally (`npm -g`, system pip, global tools).
  - Node packages: `renderer/node_modules`; npm cache: `.cache/npm` (set in `renderer/.npmrc`).
  - Python: `.venv` at the project root, created with Python 3.13 (`py -3.13 -m venv .venv`); pip cache:
    `.cache/pip` (set in `.venv/pip.ini`).
  - Models: Kokoro in `models/`; Whisper / Hugging Face cache in `.cache/huggingface` (set in
    `scripts/voice/make_voice.py`).
- Git: set the author with a local `git config user.name/user.email` using a personal identity the owner provides,
  never a CHI email. Do not push to the CovenantHouseInternational GitHub org or any CHI remote.
- **GitHub account: always `parthdodia`, for every GitHub operation in this project** (owner, 2027-01-01), never `pdodia98`
  or `developer-CHI`. Git gets its GitHub sign-in from `gh`, whose active account on this PC may be another one, so give
  each `git push`/`fetch`/`pull` and `gh` command the right account for that command only, in Git Bash:
  `GH_TOKEN="$(gh auth token --user parthdodia)" git push`. Never print the token or switch the PC's active account. The
  local setting `credential.https://github.com.username` is `parthdodia`, so a command without it fails instead of using
  the wrong account.
- Project notes and status live in `docs/`.

## Workflow: pipeline v3.0 + v3.1 (five gates; everything else runs without asking)
idea -> fact sheet -> script **[1]** -> storyboard plan + length measure (automatic) -> character sheets -> scenes
**[2]** -> clips **[3]** -> fill (automatic) -> voice -> captions/music/sounds -> preview **[4]** -> final -> kit
**[5]** -> I upload (or press Publish in Studio) -> day-7 results logged.

**The five gates, the only steps that wait for me:** (1) script: "this story, in this order, is right"; (2) scenes:
all paintings in one grid (character sheets are a pre-step inside it); (3) clips: all clips in one grid, a bad one
remade on its own; (4) the final preview at full resolution; (5) the upload kit. Gates are approved in batches by
type across the week's videos; target 4-5 videos a week. Claude never posts.

**v3.1 retention rules (owner, 2026-12-16; `docs/prd-retention-v3.1.md`; new scripts, config `format.retention`):**
45-55 s (a 55-60 s long cut only for a second reversal, `Cut: long`, approved at gate 1); present tense; a hook of at
most 12 words; a re-hook in paragraph 2; a reversal by the middle; a send line in the payoff; the loop; a
`## Screen hook` (3-6 words on the first frame). After the plan, `make_voice.py --measure` writes
`storyboards/<slug>.length.json`; Studio refuses art until the video fits its cap plus `retention.toleranceSec` (58 s;
long cut 63 s); Suggest trims sends the script back to gate 1. The music is an ElevenLabs loop at the voiced length
(owner, 2026-12-23: the code-made score is retired). Painting 1 has `plan.opener`, the last painting `plan.loopShift`. The kit leads Instagram
with the hook as a question and a binary comment choice; the YouTube title is the hook question; the pinned comment
is the same choice line, also the last line of the YouTube description before its hashtags. I pick it from the kit
run's options (`FinalCut/<NN>-<slug>/comment-options.json`) on the Upload kit card before approving; I post and pin
it. 5-8 hashtags. New ramayan videos have no outro.

**ElevenLabs audio (owner, 2026-12-20; `docs/prd-elevenlabs.md`; mahabharata first):** narration (one take of the
whole approved script, `engine: "elevenlabs-take"`), music (two 70 s takes, looped with `scripts/music/eleven_loop.py`)
and missing sound effects come from ElevenLabs through its MCP. Narration and music are Studio buttons (owner,
2026-12-21: **Record the narration** on the Scene Planning card, **Make the music** on the Music card), headless runs like
art; Studio saves and checks the result (`ui/tools/eleven_tool.mjs`). Sound effects are still made in a chat. The step-by-step flow is in `docs/pipeline-flow.md` "ElevenLabs audio". Every spend gets a
`kind: "elevenlabs"` entry in `docs/credits-ledger.json`.

### Stages and commands
1. `/new-niche <name>` (retired 2027-01-01: one channel, no new niches): interview me, write `niches/<name>/` (niche.md, style-sheet.md, config.json) from
   `_template` (10 beats or story format, fact sheet, five gates, 1,200-credit cap, at most 10 paintings and 10 clips).
2. `/research <niche> <idea>`: the 1-page fact sheet (no gate) -> `ideas/<niche>/<slug>.sources.md`: the story in
   8-12 short fact lines with their [S#] sources; the sources (primary texts first, translator/year/licence); what
   survives vs what is a reconstruction; the quotable line with its citation, or "No quotable line survives in any
   source"; a candidate hook; two lines on each character. Checked by `check-dossier`. In Studio (owner, 2026-12-21) a
   fact sheet that passes the check starts the script draft by itself; the owner never has to read it: the Script card
   shows its flags at gate 1 (not plainly attested, later sources, no quote, what the text never says).
3. `/draft <niche> <idea>`: the script, written only from the fact sheet (Sources cite its [S#] ids) ->
   `ideas/<niche>/<slug>.script.md`. In story-format niches (config `format.style: "story"`: every niche today) the
   true story told straight, one paragraph per scene, no sources or questions in the voice; otherwise 10 beats. The
   hook is the first spoken line; the last line closes the loop. **Gate 1.** Then Studio looks up each unchecked name
   on the web (`ideas/<niche>/<slug>.names.json`) and approves every name (owner, 2026-12-21: the check's respelling,
   or as written when it has none); a name that sounds wrong I change in Library > Pronunciations or on the Script
   card's names line (and add missed names, `names-added.json`, written only by Studio).
4. `/storyboard <script>`: the plan, built automatically after gate 1 (no plan gate): one painting per scene
   (`visual.plan`: id, brief, figures, wear, clip brief, transition, bridge; at most `format.maxPaintings`) ->
   `storyboards/<slug>.storyboard.json`.
5. `/art <script>`: character sheets, then the planned paintings (`art/videos/<slug>/scene-<id>.png`) **[gate 2]**,
   then the clips **[gate 3]**. In Studio a paintings run is two steps (owner, 2026-12-21): the art model (Opus) writes
   every prompt into `art/videos/<slug>/prompts/paintings.json`, then Studio starts the artQuick model (Sonnet), which
   uploads the references, submits exactly those prompts, saves and reviews. Then fill (`/storyboard fill`) runs by
   itself: depth maps, camera, joins, inserts, sound cues.
6. `/produce <storyboard>`: voice, captions, music, preview **[gate 4]**; the final renders only after it ->
   `FinalCut/<NN>-<slug>/<slug>-vN.mp4`.
7. `/publish <voiced>`: the upload kit in the same folder **[gate 5]**: `upload-details.txt` (YouTube title, a brief
   description in fresh words, tags, settings; Instagram caption; lore: the whole story) and two thumbnails
   (`scripts/publish/make_thumbnail.py`, lettering per niche config `thumbnail.style` / `thumbnail.byMythology`,
   palette `thumbnail.palette`). Niche config `publish` rules (`titleMustInclude`, `seriesLine`) are checked by
   `scripts/publish/check_kit.mjs`; `defaultTime` pre-fills the Publish dialog. After gate 5 Studio uploads to
   YouTube only when I press **Publish** and confirm (`docs/publishing-automation.md`; a video with
   `youtube-upload.json` is never uploaded again); Instagram the same way with **Post to Instagram** (owner, 2026-12-22;
   Instagram Login, posts at once, cover = first frame; `instagram-upload.json` blocks a second post). Claude never
   posts. Mark uploaded stays my own click.

### Art and clips (new videos; details in `art/README.md` and `docs/pipeline-flow.md` §3)
- **Budget:** hard cap `format.budgetCredits` (1,200) per video, estimated before any art spend (sheets, wardrobe,
  paintings, clips). Over the cap it trims without asking: (1) cheaper paintings (fewer references), (2) 9 clips,
  (3) only then stops and asks me. A run that would push the video over the cap is refused. Spend goes in
  `docs/credits-ledger.json`.
  Rap reels also have an ElevenLabs cap of 1,500 credits (`format.cinematic.rap.elevenBudget`, 2026-12-29); tests made in a
  chat count too, so they go in the ledger under the video's slug.
- **Camera-led takes** (niche config `format.takes`): one Vivix W1 take (element2video, 720p, up to 15 s, ~90
  credits) per two paintings, the take's paintings and its landing painting as references, named
  `clip-scene-<first id>.mp4`. The camera does the moving (brisk push-in, crane, arc, tracking, parallax), the world
  stays alive (see "Camera leads" below), every hand-over is one continuous move that morphs into the next painting, never a hard cut.
- **Joins:** a take plays through its scenes, eased so its middle seam lands on the next scene's first word; it is
  cut half a second before its bridge's peak and the next take fades in over 0.5 s on top
  (`scripts/art/match_takes.py --write` finds the matching frame, pose included, and writes it; every take opens and
  lands holding its painting's exact pose; Studio runs it after every voice run and every Fill of a voiced video). The last take lands on take 1's real
  first frame (`studio-tool first-frame`), and at the loop that frame fades in over the last 0.5 s. Take prompts are
  written to `art/videos/<slug>/prompts/takes.json` first, then submitted as written; Studio shows them on the Clips grid. No still-painting holds or dissolves inside or between takes (`TakeTrack`).
- **Seamless joins** (owner, 2026-12-21; `docs/seamless-joins.md`): takes open exactly on Image 1 and hold their
  landing for the last 2.5-3 s; Studio checks every take when it arrives (`scripts/art/check_takes.py`; a failed take is
  remade only by me), fades each join 0.5-1 s with matched brightness, re-times stale joins before any render, and scans
  every preview for pops (`scripts/video/check_cuts.py`), giving a popping join the longest fade and one new render.
  After fetching takes in a chat, run the take check.
- **Quick transitions** (owner, 2026-12-21; `docs/prd-quick-transitions.md`; niche `format.transitions`, mahabharata
  only): short Vivix clips at 2x from one 6-panel sheet (one board per video, owner 2026-12-22); part L (owner, 2026-12-22): up to 6, between any two paintings,
  for drama, over the words (no pauses, owner 2026-12-22), every painting its own image2video clip landing on the next painting or
  the transition's panel (Eklavya keeps the older takes);
  total at most 65 s (owner, 2026-12-22: room for the transitions only; the narration keeps its cap). New videos: the scene plan suggests each hand-over continuous or quick; after gate 2 the
  **transitions storyboard** on the Clips card (PRD part K, owner 2026-12-22) shows the strip, lets me switch joins
  between takes and paints the sheet for review (about 22 credits); then one Make the clips run makes takes and
  transition clips together from it; gate 3 shows them in playing
  order; after Fill they are added and the voice and joins re-time by themselves. Rules: `art/README.md` "Quick transitions".
- **Hard cuts and inserts: off in every niche** (mahabharata turned them off, owner 2026-12-21: they felt sudden; the
  rules stay in `art/README.md` for a niche that turns `format.hardCuts` / `format.inserts` back on). validate-storyboard warns past `format.maxStillSec` (4 s) with no
  visual change.
- **Transitions:** every plan item names its `transition` and `bridge` (one thing fills the frame and the next
  painting opens on its match). No two transitions in a row look alike (neighbouring hand-overs, consecutive takes,
  the last take and take 1); validate-storyboard refuses it in a new plan.
- **Wardrobes:** library items first (`art/wardrobes/<mythology>/`, `"<mythology>/<id>"` in `wear`, no credits); a
  bare id is the character's own signature item. Every item that exists nowhere yet goes on **one combined wardrobe
  sheet per video** (`wardrobe.make`, 20 credits, at most 12 items), filed with `ui/tools/wardrobe_library.mjs file`
  (library items marked `review: "new"` until gate 2). Items are copied in, never moved.
- **Battle dress** (owner, 2026-12-23): on a battlefield every fighting warrior wears armour, even when the passage
  never names it (not non-combatants such as Krishna as charioteer, not away from the fight); no two figures in a
  painting share armour; a warrior keeps his across the video. Storyboard skill "Battle dress", `art/README.md`.
- **Camera moves and location sheets** (owner, 2026-12-21; `docs/prd-camera-moves-and-locations.md`; niche config
  `format.cameraMoves` / `format.locations`, **mahabharata only** for now): every plan item names its `move` (push,
  low-angle-push, crane-down, pull-back, short-arc, overhead), the angle composed in its brief, one `heroMove` on the
  reversal or payoff, never a skip-list move (360 or backward orbit, FPV/drone, spiral, pendulum, vertical arc,
  tracking a walking figure, lip movement). Recurring places get a sheet in the shared library `art/locations/`
  (`plan.location`, new ones in `locations.make`, painted by the sheets step, filed by `ui/tools/location_library.mjs`,
  marked new until gate 2); paintings reuse the description in words, at most 3 a video take the sheet as a reference.
  Rules: `art/README.md` "Camera moves" and "Location sheets".

### Rap reels (closed 2027-01-01, kept for the uploaded reels; niche `cinematic`; owner, 2026-12-26 and 2026-12-28; `docs/prd-cinematic-niche.md`, section L)
`format.style: "cinematic"`, `format.cinematic.track: "rap"`: 38-44 s, no narration; an ElevenLabs rap tells the story and the
picture is cut to it (an instrumental with text cards only when I ask). Same five gates, other contents: (1) the **shot sheet**
`ideas/<niche>/<slug>.shots.json`: 16-18 rhyming lines, each with its verse, and the shots of each line
(`niches/cinematic/script-guide.md`), (2) six-panel boards and the rap pick; **the rap is made before the boards**, the beat
first and then the rap on that beat (owner, 2026-12-29), one of each (another only when I ask), default style `epic` (`rap-styles.json`), (3) clips of 5 s, (4) the preview, full screen only,
(5) the kit, whose descriptions tell the story that answers the title question (owner, 2026-12-29; `niches/cinematic/niche.md` "Descriptions"). A rap may open with a spoken **prologue** (owner, 2026-12-28, PRD L15): its words are in the shot sheet, **Record the prologue** makes it,
and the rap starts under its last words. The outcome and every change of clothes or armour are always shown. Code: `scripts/cinematic/`
(`rap_take.py` checks the lyrics and times the shots), `ui/server/cinematic.mjs`, `cinematicRuns.mjs`. The rules on takes,
joins, holds, voice, captions, labels and retention do not apply to it; facts, battle dress, credits, gates and "never invent"
do. Studio only: no `/draft`, `/storyboard`, `/art` or `/produce`. Settings > Channel describes the channel and every older niche from its own files
(`ui/server/nicheGuide.mjs`).

## Files
- `niches/<name>/config.json`: rules the code enforces (length, colours, voice, sources, banned phrases, format,
  publish). `niche.md` and `style-sheet.md`: the human brief and feel. Keep the three in agreement.
- `schema/`: storyboard and niche-config schemas. Visual types: `text`, `stat`, `bars`, `image`, `figure`, `scene`,
  `painting`, `clip` (described in the schema and `docs/pipeline-flow.md`). Do not invent new types, figures or
  scenes; propose a change first. `painting` and `clip` carry a `plan`; without `src` they are placeholders (allowed
  only by `validate-storyboard.mjs --plan`). `keep: true` = the owner picked that scene's picture: Fill leaves it alone.
  `textPosition` `top` (default) or `middle`; a Devanagari title or caption is set in Nirmala UI.
- **Sound effects** (`sfx` cues on painting and clip scenes, up to 4 a scene, from `renderer/public/sfx/catalog.json`;
  owner, 2026-12-21): **only our own ElevenLabs sounds**, 4 versions of each (`<id>`, `<id>-2..4`), from
  `sfx-sources/library-plan.json` (211 sounds; `scripts/sfx/fetch_generated.py`, then `scripts/sfx/build_library.py`).
  The code-made sounds and the CC0 recordings are retired (files in `archive/sfx-old/`). The owner approved the
  generations in advance and judges them in the previews; a sound they dislike is remade on their word. No sounds made
  in code, no recordings fetched; a sound the library lacks is added to the plan and generated (4 versions).
  `make_sfx.py --list` lists the library (one line per sound) and only rewrites the catalog. Wordless human sounds (wailing, crowds,
  a battle cry, a gasp) are allowed where the picture or story has them; never speech (owner, 2026-12-22). Retention sounds (owner,
  2026-12-22; library category `Retention`) mark the hook, the reversal, each quick transition and the loop, once each
  (storyboard skill, "Retention sounds"). Each sound is measured (`scripts/sfx/measure.py`: `gain`, `hit`).
  No repeats: variants (`wind`, `wind-2`, catalog `family`), no bed longer than its loop, no one-shot recording twice
  in a video (`scripts/sfx/vary.py <slug>`). Fill adds cues where the niche has `sfx.auto: true` (every niche); I tweak
  them in Studio's Sounds panel under the Preview card.
- `theme` (incl. `theme.look`) and `audio.tts` come from the niche config; never improvise them.
- `scripts/`: the checks (`check-niche.mjs`, `check-script.mjs`, `check-dossier.mjs`, `validate-storyboard.mjs`),
  `voice/`, `art/`, `music/`, `sfx/`, `publish/`, `render.mjs`. Run from the project root: `node scripts/<name>.mjs`.
- `niches/<name>/pronunciations.json`: how the voice says names, managed with `/pronounce`. Only `approved` entries
  are spoken; the script and captions keep the real spelling. Shared by every niche (owner, 2026-12-19): the niche's
  own file first, then any other niche's approved or as-written entry (`sharedPronunciations` in scripts/lib.mjs,
  `load_shared` in scripts/voice/lexicon.py); approving writes only the niche's own file.
- `bookends` in the niche config: fixed intro/outro voice clips (and videos, `niches/<name>/video/`) for niches that
  still have them; scenes with `"clip": "intro"`/`"outro"` play them and have no `visual`. Overlay videos need a
  keyframe on every frame (`node scripts/video/make_seekable.mjs <clip.mp4>`), or the renderer fails at random ("No
  frame found at position"); the same error also comes when memory is low (render.mjs then uses fewer tabs). All
  videos render at 1080x1920.
- **Music: ElevenLabs only** (owner, 2026-12-23), in every niche: **Make the music** on the Sound card's Music panel
  (two 70 s takes, each looped at the voiced length by `scripts/music/eleven_loop.py`); run voice once first, pick a
  loop, run voice again. The board's Sound step waits for an ElevenLabs loop on every new video. The code-made score
  (`scripts/music/make_score.py`), series tunes and `make_fusion.py` are retired: Studio no longer makes them, by
  default or on request; never use them for a new video. Older videos keep the music they have (its files stay).
  A video's music lives in `renderer/public/assets/<slug>/music-*.wav`, named in `audio.music`; a sidecar `.json`
  records its settings and licence. A loop is always exactly as long as the video (owner, 2026-12-22): Studio remakes
  it after every voice run and before every render (`scripts/music/fit_loop.py`), and validate-storyboard refuses a
  loop of another length.
- `ui/`: **LoreScroll Studios** (`start-studio.bat`, 127.0.0.1; design `docs/ui-app-design.md`; state in
  `ui/state/`). Its Claude runs are headless `claude -p` runs of the stage skills with a fixed tool list per stage;
  when running that way, stop at the skill's gate and never approve anything. `ui/tools/` holds the narrow helpers
  those runs use; they never overwrite. **Fixes from Studio** (`docs/prd-in-app-fixes.md`): a card's "Something's
  wrong?" box starts a fix run that writes only that card's files (copied first for Undo), never the words, timings,
  approvals, credits or code, and ends with `NEEDS CREDITS:` / `NEEDS THE SCRIPT:` / `NEEDS THE VOICE:` / `NEEDS A
  PIPELINE CHANGE:` lines; a pipeline change is a proposal (`proposals/<id>/`) the owner applies in Studio. **Render doctor**
  (owner, 2026-12-22, `ui/server/renderDoctor.mjs`): a failed preview or final fixes itself: a stale voice, stale joins
  or an unseekable video file is redone and the render runs again (up to 2 rounds); anything else starts a pipeline fix
  run by itself, whose code change waits for the owner's Apply on the Proposals page.
- `archive/renderer-assets/`: asset folders moved out of `renderer/public/assets/` (`archive/README.md`).
- `docs/credits-ledger.json`: OpenArt credits, Claude usage and ElevenLabs spend per video and test (Settings >
  Credit usage). When credits are spent in chat, add an entry with the amount and a note.
- `sources/`: the local library of public-domain primary texts (`sources/README.md`). `/research` searches it first
  (`scripts/sources/search.mjs`, `show.mjs`); quotes from it are checked word for word. Add works only from official
  sources (Perseus TEI, Project Gutenberg, the Wikisource API) after confirming translator, year and licence.
- `ideas/<niche>/<slug>.sources.md`: the fact sheet; every later step takes its facts from it. Changing it after the
  script was approved marks the script out of date.
- `ideas/<niche>/<slug>.status.json`: the owner's approvals (gates with hashes), final, uploaded, history. Written
  by Studio; never record an approval in it for the owner. Keep it and the script's `## Status` in step.

## Rules
- **Never skip a gate.** Five, each my explicit OK: script, scenes, clips, final preview, upload kit. Claude (in chat
  or a Studio run) stops at a gate and never approves anything for the owner.
- **Force approve** (owner, 2026-12-24): every gate card has my own **Force approve** button, which approves past the
  checks (check-script errors, a stale voice or preview, missing thumbnails or comment pick) and is marked `forced`
  in the status file with what it overrode. Forcing the script, or **Force: let it run long** on the length line, sets
  `lengthOverride`: art, voice and render (`validate-storyboard`) stop refusing the video for length. It is my click
  only; Claude never sends `force` or writes `lengthOverride`.
- **Never invent** facts, statistics, studies, quotes, links or image paths. Unverifiable means cut it or ask.
- **Scripts tell the lore as a captivating story** (owner, 2026-11-30): fresh words, the scene, the stakes and the
  feelings the text states, the source's own vivid details; never the fact sheet's lines copied in a row. The words
  may change, the facts never: no swapped terms, added titles or numbers, moved times or places, invented feelings or
  speeches. Every sentence is matched to its fact-sheet line before the script is shown (`/draft` step 5, each
  niche's `script-guide.md`).
- **Narration matches the approved script word for word**, punctuation included (the voice reads the storyboard).
  To change wording: change the script, get my approval, then Studio's Storyboard card: **Update the words**
  (instant, same scenes) or **Remake the scene plan** (old storyboard to `storyboards/old/`).
- **Never hand-edit `durationSec` or `captions` in a `.voiced` storyboard**; rerun make_voice.py. Exceptions: the
  music level (`audio.musicVolume`, `musicGapVolume`), which Studio's Preview card writes; visual-only changes
  (pictures, camera, on-screen text), which Studio copies into the voiced storyboard (`syncVoiced`). Narration, scene
  or music-choice changes need make_voice.py again.
- **Years** are written in digits and spoken as years (`lexicon.say_years`); a number followed by a count word, or
  written with a comma, stays a number. Never spell years out in the script.
- **Names:** fix a mispronunciation in pronunciations.json, never by respelling the script. Nothing blocks on names.
  Claude never marks a pronunciation `approved` or `as-written` itself (Studio's
  automatic approval after the web check is the owner's own standing choice, 2026-12-21). A name is looked up on the web only once
  across all niches (`namesToLookUp`, `reuseNicheNameResearch` in ui/server/files.mjs).
- **Only our own, licensed or royalty-free assets**; never another creator's footage, wording or branding.
- **Never delete or overwrite rendered videos.** The one exception: when a video is marked uploaded, Studio deletes
  its preview renders and its `renderer/public/assets/<slug>/` media (`cleanAfterUpload`); `FinalCut/`, all of `art/`
  and every text file stay. Test renders and experiments are not kept once they have served their purpose.
- **Painted art** follows `art/README.md`. Supporting characters never resemble the main character (skin, face,
  hair, crown, jewellery, garment colours); describe every other figure fully in the prompt.
- **Every painting shows action** (owner, 2026-11-29): the most dramatic moment the source gives for its beat, never
  a character just thinking about it, unless I ask for a quiet scene. Fact-check each brief and prompt in the cited
  verse and its neighbours (`scripts/sources/show.mjs`) and flag where the script and the text disagree.
- **Facts first, never assume a scene** (owner, 2026-12-24, after Bhishma's bed of arrows was painted as a planted
  bed instead of the arrows through his body, costing a repaint): every concrete detail in a brief or prompt (what an
  object is and how it works, wounds, positions, clothes, who is present) comes from the fact sheet and the cited
  verse, read literally. A softening rule ("violence by its moment") softens only by leaving out blood and open
  wounds, never by changing what the text describes. Where the text is silent, the brief says "a design choice".
  Before any art spend, re-read each brief against the text for the story's signature image; flag any departure.
- **On-screen labels** (owner, 2026-12-11/12): a one-row chapter tag in gold capitals (title at most 18 characters,
  caption at most 30) for about 3 s; only a name, place, time or moment; never a source; one idea per row; at most
  two names in a row; no full stops; no quota. A person or place the narration names only by role gets its
  fact-sheet name on screen where it first appears. One check (`labelProblems`, scripts/lib.mjs) is used by
  validate-storyboard, the voice step and Studio's scene editor.
- **Plans follow the paintings:** when a repaint or edit shows a different scene from its plan's brief, update that
  plan in the same step (`node ui/tools/studio-tool.mjs plan-update <slug> <plan id> <edits/plan-<id>.json>`); it
  never touches narration, titles or captions.
- **Camera leads, the world is alive** (owner, 2026-12-21; replaces "figures stay almost still", 2026-12-16): the camera
  tells the story with brisk moves and never stops; nobody does big actions the story lacks, but everyone alive breathes
  and moves a little, the people around react, at least three things in the surroundings keep moving; the dead stay still.
  **The characters act the moment** (owner, 2026-12-22): the main figure performs the action its painting and words
  show over most of the clip (the bow drawn and loosed, the weapon hurled, the gem held out), the people around answer
  it, the camera moving with it; then the move into the end frame. Only the source's actions; no blow lands, no lips.
- **Clip prompts open with the lore** (owner, 2026-11-27): two or three sentences from the fact sheet and the scene's
  script line, then the motion. Anyone dead, asleep or unconscious is named and stays completely still. **Objects
  behave as objects** (2026-12-07): say where each key prop rests, whether it stays put, and who moves it and how;
  nothing floats or slides on its own. **The lore always wins:** when the source says an object moves by itself,
  follow the source, cite it, say how it moves, and flag it for me.
- **Do not change `renderer/src/`, `scripts/` or `schema/`** unless I ask for a pipeline change.
