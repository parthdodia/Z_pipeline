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

## Workflow (pipeline v3.0, 2026-12-08: five gates, everything else runs without asking)
Full step-by-step flow, settings and commands: `docs/pipeline-flow.md`.

**v3.0 is for new videos only (owner, 2026-12-08).** A video made before it (its script has `## Hooks` hook options,
or, before it has a script, its `.sources.md` is the long lore dossier) keeps the rules it was made under: the old
script checks (`scripts/check-script-v2.mjs`, picked by `check-script.mjs`), the config's hook and ending fields,
the dossier, names, plan and per-item art approvals in Studio, no credit cap, and the skills' `legacy-v2.md` (with
`niches/<niche>/legacy-v2/` for lore and ramayan). Never rewrite an old video in the v3.0 format.

**v3.1, the retention rules (owner, 2026-12-16; `docs/prd-retention-v3.1.md`, summary in `docs/pipeline-flow.md`).**
New scripts only (config `format.retention`; videos made before carry `retention: null` in `format.videoLimits`, or
`format.legacy`, and keep their rules): 45-55 s (a 55-60 s long cut only for a second reversal, `Cut: long`, approved
at gate 1), present tense, a hook of at most 12 words, a re-hook in paragraph 2, a reversal by the middle, a send line
in the payoff, the loop, a `## Screen hook` (3-6 words on the first frame). After the plan, `make_voice.py --measure`
writes `storyboards/<slug>.length.json` and Studio refuses art until the video fits its cap plus `retention.toleranceSec` (3 s, owner 2026-12-16: 58 s, long cut 63 s) (Suggest trims sends the
script back to gate 1). The default score is a loop at that length (`make_score.py --loop`, `audio.musicLoop`);
painting 1 has `plan.opener`, the last painting `plan.loopShift`; the kit leads Instagram with the hook as a question,
a binary comment choice, the YouTube title as the hook question with a pinned comment (the same choice line, also the last line of the YouTube description before its hashtags; owner 2026-12-17; I post and pin it; I pick it from the kit run's options, `FinalCut/<NN>-<slug>/comment-options.json`, in two dropdowns on the Upload kit card before approving the kit), and 5-8 hashtags. New ramayan
videos have no outro.

Stages: idea -> fact sheet -> script [GATE 1] -> storyboard plan (automatic) -> character sheets -> scenes [GATE 2]
-> clips [GATE 3] -> fill (automatic) -> voice -> captions/music -> preview [GATE 4] -> final -> kit [GATE 5]
-> I upload (or press Publish in Studio) -> day-7 results logged.

**The five gates (the only steps that wait for me):**
1. **Script**: the 10-beat script, or in story-format niches the story told straight. "This story, in this order, is right."
2. **Scenes**: all the paintings in one grid (any can be set aside, repaint-noted or edited first; character
   sheets are a pre-step inside this gate). "Make clips from these."
3. **Clips**: all the clips in one grid; a bad clip is regenerated on its own without re-approving the others.
4. **Final preview**: the rendered preview at full resolution. "This is the video."
5. **Upload kit**: title, description, tags, captions, thumbnails. Claude never posts anything. After this gate Studio
   may upload to YouTube, only when I press **Publish** and confirm (owner, 2026-12-17; `docs/publishing-automation.md`;
   Instagram still by hand).

Gates are approved in batches by type across the week's videos (all scripts in one sitting, all scene sets in
one, and so on); target 4-5 videos a week.

1. `/new-niche <name>`   interview me, write `niches/<name>/` (niche.md, style-sheet.md, config.json) on v3.0
   defaults (10 beats, fact sheet, five gates, 1,200-credit cap, max 10 paintings and 10 clips).
2. `/research <niche> <idea>`  the **1-page fact sheet** (no gate) -> `ideas/<niche>/<slug>.sources.md`: (1) the
   story in 8-12 short fact lines, each with its [S#] source; (2) the sources list (primary texts first, with
   translator/year/licence); (3) what survives vs what is a reconstruction; (4) the quotable line with its exact
   citation, or "No quotable line survives in any source"; (5) a candidate hook line; (6) what the text says about
   each character, two lines each. Checked by `check-dossier`. Videos made before v3.0 keep their long dossiers.
3. `/draft <niche> <idea>`  the **10-beat script** (`docs/pipeline-flow.md` §1), or in niches with config `format.style`
   `"story"` (slavic, owner 2026-12-10; lore and ramayan too from 2026-12-12; new lore videos have no intro or outro, ramayan keeps its outro tag; their
   old videos keep their old format and intro/outro via config `format.legacy` and lore's `legacyBookends`) **the story format**: no fixed beats, the true story told straight, one paragraph
   per scene, no sources or questions in the voice (`/draft` step 4). Written only from the fact sheet (no
   new research; Sources cite its [S#] ids) -> `ideas/<niche>/<slug>.script.md` (status draft -> approved). The
   hook is beat 1, the first spoken line; the last line closes the loop. **Gate 1.** After I approve the script,
   Studio looks up each unchecked name on the web (Claude "names" run: respelling, IPA, sources ->
   `ideas/<niche>/<slug>.names.json`) and applies the high-confidence suggestions, recording them in the video's
   history. Names show on a non-blocking review line on the Script card, where I can change any respelling by
   hand or add names the scanner missed (`ideas/<niche>/<slug>.names-added.json`, written only by Studio).
   Nothing waits on names.
4. `/storyboard <script>`   the storyboard plan, built automatically after gate 1: scenes + visuals; one planned
   painting per beat (`visual.plan`: id, brief, figures, wear, clip brief; at most `format.maxPaintings`)
   -> `storyboards/<slug>.storyboard.json`. No plan approval: I can read it and ask for changes.
5. `/art <script>`          character sheets, then exactly the planned paintings (`art/videos/<slug>/scene-<id>.png`,
   max 10) **[gate 2]**, then AI clips for all the beats (max 10) **[gate 3]** -> `art/` (paid OpenArt credits).
   **Camera-led takes (owner, 2026-12-16; every new one-take video, niche config `format.takes`):** instead of a clip
   per painting, one Vivix W1 take (element2video, 720p, up to 15 s, ~90 credits) per two paintings, the take's
   paintings and its landing painting as references; the camera does the moving (brisk push-in, crane, arc,
   tracking, parallax), the figures hardly move (only what the story needs), every hand-over is one continuous
   camera move that morphs into the next painting, never a hard cut. Named `clip-scene-<first id>.mp4`; fill splits
   it over its two scenes (`from`/`to`, a seam each; `renderer/src/clips/OneTake.tsx`). **Continuous takes (owner,
   2026-12-17):** a take plays straight through its scenes, its speed eased so the middle seam lands on the next
   scene's first word, and cuts into the next take on the frame where the two match, pose included (`scripts/art/match_takes.py
   --write` finds it: whole frame and the figure's head and shoulders, up to 4 s into the next take, speeds kept
   within 0.6-1.5x; owner 2026-12-17, after a bowed head cut to a raised one; every take opens and lands holding its
   painting's exact pose, and the joins are checked before gate 3). **Superimposed at the bridge (owner, 2026-12-17:
   "much cleaner"):** a take is never played through its landing (that showed the next painting twice); it is cut at
   its bridge's peak (the white of a flash, a robe across the lens, the thick of the mist) and the next take fades in
   over 0.5 s on top while it keeps playing underneath (the incoming scene's `blend`; match_takes.py finds the peak
   and writes it); the last take bridges into painting 1 only at the very end of its scene (owner, 2026-12-17); **the fade ends at the peak (owner, 2026-12-17, sekhmet-destruction):** a join is cut half a second of playback before the peak, so the outgoing take never clears into its own landing under the fade (two framings of one painting), and at the loop take 1's opening frame fades in over the video's last 0.5 s, so the last frame is the first; no still-painting holds or dissolves inside or between takes (`TakeTrack`). **Hard cuts (owner, 2026-12-19; niche config `format.hardCuts`, mahabharata only;
   `docs/prd-mahabharata-niche.md`):** the reversal and payoff scenes each open a new take with a hard cut (plan
   `transition: "cut"` on the painting before; match_takes writes `cut: true`, no fade); every other join keeps its
   bridge, the loop never cuts. **Insert crops and pacing (owner, 2026-12-19; mahabharata, `format.inserts`,
   `format.maxStillSec`):** fill gives 2-3 clip scenes a `visual.insert` (a ~1 s close-up from an approved painting on
   its word, no credits; `renderer/src/clips/Insert.tsx`), and validate-storyboard warns on over 4 s with no visual change. Videos with a
   clip per painting keep the older track. Rules: `art/README.md`
   "Camera-led takes". Videos made before keep a clip per painting (`format.videoLimits[slug].takes: null`:
   ragnarok, fimbulwinter, loki-binding, fall-of-dwarka).
   **Budget:** hard cap `format.budgetCredits` (1,200) per video. Before any art spend the whole video is estimated
   (sheets + wardrobes + paintings + clips); over the cap it trims, without asking, (1) cheaper paintings (fewer
   references, 38 -> 24), (2) then 9 clips, (3) only then stops and asks me. A run that would push the video over
   the cap is refused. Spend is recorded per video in `docs/credits-ledger.json`. After gate 3, fill
   (`/storyboard fill`) runs automatically: it puts the approved pictures in (depth maps, camera).
6. `/produce <storyboard>`  voice (at the video's own speed when one is set), captions, intro/outro, music,
   preview **[gate 4]**; the final renders only after it -> `FinalCut/<NN>-<slug>/<slug>-vN.mp4`
7. `/publish <voiced>`      upload kit in the same folder **[gate 5]**: `upload-details.txt` (lore description = the whole
   story with title and hashtags; YouTube title, a brief description based on the script in fresh words, tags,
   settings; a brief Instagram caption with hashtags) + two thumbnails
   (`scripts/publish/make_thumbnail.py`; lettering per niche config `thumbnail.style`, slavic: Griffy fire, owner 2026-12-11/12; ramayan keeps Cinzel gold; **gods-doomsday and lore (owner, 2026-12-17): our own LoreScroll fonts (`fonts/`, built in code) picked by the video's mythology (`thumbnail.byMythology`: Norse rune, or rune-doom in gods-doomsday; Indian epic; Egyptian and Greek carved; any other doom; lore's Slavic stories keep Griffy), coloured gold-silver by default or silver-bronze (`thumbnail.palette`, `--palette`)**), plus empty day-7 results fields filled later on the Uploaded page.
   Claude never posts; I upload, or press Publish to YouTube on Studio's Final card after gate 5 (owner, 2026-12-17:
   `scripts/publish/youtube_upload.mjs`, sign-in once with `youtube_auth.mjs`, tokens in `.secrets/`; a video with
   `FinalCut/<NN>-<slug>/youtube-upload.json` is never uploaded again; Mark uploaded stays my own click). Niche config
   `publish` (owner, 2026-12-19; mahabharata): `titleMustInclude` and `seriesLine` are checked by
   `scripts/publish/check_kit.mjs`; `defaultTime` pre-fills the Publish dialog's schedule (changeable, clearable).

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
optional `fit`, `tail`, `title`, `caption`; v3.0: one per beat, at most `format.maxClips` (10) per video; a clip shorter than
its scene gets a `tail` (owner, 2026-12-10: no frozen pause, no extra scenes): its last frame, from `scripts/art/clip_tail.mjs`, keeps
moving like a painting until the scene ends). `painting` and `clip`
also take `sfx` (**trial, owner 2026-12-09**: up to 4 sound-effect cues per scene from the library in
`renderer/public/sfx/` (`catalog.json`), made in code by `scripts/sfx/make_sfx.py` until replaced; **owner, 2026-12-14; widened 2026-12-20: our own library only: real recordings under an open licence (CC0 or public domain; Freesound via `scripts/sfx/fetch_freesound.mjs`, Commons), or sounds we generated with ElevenLabs Sound Effects (through its MCP) that the owner approved by ear, each put in the library with `scripts/sfx/adopt.py` (source and licence in `sfx-sources/adopted.json`; a generated one records its prompt, generation id and plan and is adopted only after the owner's OK: `scripts/sfx/prep_generated.py <batch>` cuts and levels an approved batch like a recording, then `adopt.py`). **Direction (owner, 2026-12-20):** the library grows into a wide range of our own generated sounds for every video; the owner plans to keep only generated sounds in the end, but the recordings stay until the owner says to replace them. Generic sounds are made from the storyboard plan before the art (only for what the plan's pictures show); a sound a clip needs exactly (length, timing) is made after gate 3. No new sounds made in code. Each sound is measured with librosa (`scripts/sfx/measure.py`, owner 2026-12-15): the catalog's `gain` evens out loudness and a one-shot's `hit` makes it start early so it lands on its word. **No repeats (owner, 2026-12-15):** most sounds have variants (`wind`, `wind-2`...: other recordings, catalog `family` and `character`); each scene gets the recording that fits it, no bed plays longer than its loop and no one-shot recording twice in a video (`scripts/sfx/vary.py <slug>` checks); the renderer crossfades one bed into the next at a cut. Claude picks the recordings and the cues; the owner tweaks them after the preview**):
beds such as rain, river, fire that run on across scenes with the same bed, and one-shots such as
`arrow-release` cued on a narration `word`; mixed under the voice by `renderer/src/sfx.tsx`, overall level
`audio.sfxVolume`; sounds only for what is in the picture or its source; added by `/storyboard fill`
in every video of a niche whose config has `sfx.auto: true` (owner, 2026-12-14: every niche, and new niches from `_template`), otherwise only when I ask;
no gate: I tweak them in Studio's **Sounds panel under the Preview card** (sounds, levels, timing, other recordings
for one video as variants like `war-horn-2`), where the preview plays them from their own track
(`out/<slug>-preview-sfx.wav`; `render.mjs --sfx-stem` renders only that track again after a change)) and `textPosition` (`top`, the default, or `middle`: where the title and caption sit; owner
2026-11-27; a Devanagari title or caption is set in Nirmala UI) and `keep: true` (the owner picked that
scene's picture in Studio: `/storyboard fill` leaves the whole visual alone, and Studio restores kept
scenes after a Fill run). `painting` and `clip`
carry a `plan` (id, brief, figures, clip) from the storyboard plan; without `src` they are placeholders
(`validate-storyboard.mjs --plan` allows them, everything after art refuses them). The plan has no gate
(v3.0); on-screen text (title, caption, text position; owner 2026-11-30) and the filled-in picture settings
are edited freely. Do not invent new types,
  figures or scenes; propose a change first.
- `format.camera` `"one-take"` (owner, 2026-12-12, gods-doomsday; **every niche from 2026-12-15 (owner)** for videos planned
  from then on, and in `_template`; the lore, ramayan and slavic videos made before keep `drift` through config
  `format.videoLimits[slug].camera`, which Studio, the checks and the skills read; `docs/prd-gods-doomsday-camera-style.md`;
  gods-doomsday's scripts are at most 70 s / 140 words, up to 10 scenes of 12-15 words, so 10 clips fit (owner, 2026-12-14);
  a video made before a limit changed keeps its own in config `format.videoLimits`):
  every clip goes from its painting to the next (`endSrc`), the last back to the first (a seamless loop); clips
  `fit: "stretch"` to their scenes (0.5x-1.2x), and a clip too short for that opens on its own painting held live
  (`lead`, owner 2026-12-13) and plays at 0.8x in the scene's last part; the lead's `dolly` (owner 2026-12-13)
  makes that hold a slow one-way push toward the subject with depth parallax, and the clip eases in and out with frame
  blending, so it settles onto the next painting; **the seam (owner, 2026-12-14)**: every clip names where it
  turns into the next painting (`seam`, seconds; Fill picks it from `scripts/art/seam_sheet.py`'s sheets), and
  `renderer/src/clips/OneTake.tsx` draws the video as one track with each seam on the next scene's first word, so
  the picture changes with the narration (each scene: the previous clip arriving, a dolly hold, its own clip's
  action); the camera holds, snaps on a narration word (`snap`) and holds; a
  painting may cut once to a punch-in (`punch`); every plan item names its `transition` and, from 2026-12-15 (owner), its `bridge`: one thing fills the frame at the end of the clip (a face, a blade, a flame, a robe) and the next painting opens on its match, large in frame, so the change hides inside it instead of jumping (fall-of-dwarka clips 3 and 5); kinds face, swing, element, cloth, shape, varied (validate-storyboard warns). **No two transitions in a row alike (owner, 2026-12-17):** by what the viewer sees (an eye push, a light flash, fire, water, wind, a swing, a cloth sweep, a shape match), neither two neighbouring hand-overs nor two consecutive takes (the last take and take 1 too) share one; validate-storyboard refuses it in a new plan (`transitionLook`, scripts/lib.mjs) and warns on videos past their plan. Videos made before their niche switched keep `drift`.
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
  hindu, greek, norse, egyptian, japanese, celtic, slavic: dark folk, owner 2026-12-10). It composes in code (theme, chords, sections that
  follow the story, climax on the plan's key action beat) and plays it with the GeneralUser GS
  soundfont (`models/soundfonts/`, licensed for commercial music) through FluidSynth
  (`tools/fluidsynth/v2.6.2/`), so the music is ours; a sidecar `.json` records its settings and licence.
  Studio makes one by default when the storyboard plan is built (no gate, v3.0); the owner can
  regenerate it on the Music card, and hears it at the preview gate. A niche can instead
  have **one series tune** (owner, 2026-11-28; ramayan): config `music.style` (`ramayan`: sitar, bansuri,
  santoor, strings, choir; ragas Yaman, Bhupali, Desh, Shivaranjani, Hamsadhwani, never Bhairav;
  `make_score.py --mode <raga>`) and `music.perVideo: false` (no automatic tune per video); its tunes
  live in `niches/<niche>/music/` and the owner picks or generates one in Library > Music (any niche's tune can be
  picked, owner 2026-12-19: the Library is shared by all niches; a tune needs its licence sidecar). The older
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
  state is in `ui/state/` (not in git); dependencies in `ui/node_modules`. **Fixes from Studio (owner, 2026-12-17;
  `docs/prd-in-app-fixes.md`):** each card's "Something's wrong?" box starts a Claude `fix` run for that video and card
  (`ui/server/fixes.mjs`): it writes only that card's files (copied first for Undo, `ui/state/fix/<slug>/runs/`),
  never the words, timings, approvals, credits or code; Studio puts back a storyboard whose words or timings changed.
  What it cannot do it ends with `NEEDS CREDITS:` / `NEEDS THE SCRIPT:` / `NEEDS THE VOICE:` / `NEEDS A PIPELINE
  CHANGE:` lines, which Studio shows as buttons. A pipeline change is a proposal (copies in `proposals/<id>/`, not in
  git) that the owner applies in Studio (`ui/tools/proposal.mjs`: checks, and the old files back on a failure).
  Helpers: `ui/tools/fix_tool.mjs` (where / frames / render), `ui/tools/rules_check.mjs` (today's rules, tagged
  with their fix). Its Claude runs are headless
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
- `ideas/<niche>/<slug>.sources.md`: the fact sheet (v3.0; older videos keep their long lore dossier; both checked by
  `node scripts/check-dossier.mjs`). Every later step
  (script, storyboard briefs, art research, clip briefs, kit description) takes its facts from it; changing it after
  the script was approved marks the script out of date.
- `ideas/<niche>/<slug>.status.json`: the owner's approvals for one video (gates with hashes of what
  was approved, final, uploaded, history), schema `ui/schema/status.schema.json`. Written by Studio;
  never record an approval in it for the owner. Keep it and the script's `## Status` in step.

## Rules
- Never skip a gate. There are five, each my explicit OK: (1) script, (2) scenes, (3) clips, (4) final preview,
  (5) upload kit. No other step waits for the owner. Claude (in chat or a Studio run) stops at a gate and
  never approves anything for the owner.
- Never invent facts, statistics, studies, quotes, links or image paths. Unverifiable means cut it or ask.
- Scripts tell the lore as a captivating story (owner, 2026-11-30): fresh words, the scene, the stakes and
  the feelings the text states, the source's own vivid details; never the fact sheet's lines copied in a row.
  The words may change, the facts never: no swapped terms, added titles or numbers, moved times or places,
  or invented feelings or speeches. Every sentence is matched to its fact-sheet line before the script is
  shown. Details: `.claude/skills/draft/SKILL.md` step 5 and each niche's `script-guide.md`.
- A storyboard's narration must match the approved script word for word. To change wording,
  change the script, get my approval, then update the storyboard. Studio's Storyboard card offers two ways (owner,
  2026-12-11): **Update the words** (instant, no Claude run: the new words and punctuation go into the same scenes,
  nothing else changes; refused when a scene would lose all its words or under half the old words remain) and
  **Remake the scene plan** (the storyboard moves to `storyboards/old/` and a new plan is built from the script).
  Punctuation counts too: the voice reads the storyboard's text.
- Never hand-edit `durationSec` or `captions` in a `.voiced` storyboard; rerun make_voice.py. The one
  exception is the music level (`audio.musicVolume`, `musicGapVolume`), which Studio's Preview card writes
  to both storyboards after the owner sets it live; the final renders with it. Visual-only storyboard
  changes (pictures, camera, on-screen text) need no new voice run (owner, 2026-11-30): Studio copies them
  into the voiced storyboard itself, keeping the voice run's durations, captions, overlays and audio
  (`syncVoiced`, ui/server/files.mjs). Only narration, scene or music-choice changes need make_voice.py again.
- Years are written in digits and read as years (owner, 2026-12-11): make_voice.py (`lexicon.say_years`) says 1538
  "fifteen thirty-eight", the 1160s "the eleven sixties", 1500 "fifteen hundred", 1905 "nineteen oh five",
  1164-1168 "eleven sixty-four to eleven sixty-eight"; the captions keep the digits. A four-digit number followed by
  a count word ("1500 years", "1200 men") or written with a comma ("1,500") stays a number. Never spell years out
  in the script to fix the voice.
- Fix a mispronounced name in pronunciations.json, never by respelling the script. After the script gate,
  Studio's web check (`/pronounce` logic) looks up every Hindu, Sanskrit or other non-English name; Studio
  applies the high-confidence suggestions and records them in the video's history. I review names on the
  Script card's non-blocking line and can change any respelling by hand. Nothing blocks on names. Claude (in
  chat or a Studio run) never marks a pronunciation `approved` or `as-written` itself. **A name is looked up
  only once (owner, 2026-12-10; across all niches from 2026-12-19):** a name the video's own web check, or another
  video's check in any niche, already has is never sent to the web again, even when the script changes; Studio reuses
  that result (`namesToLookUp`, `reuseNicheNameResearch` in ui/server/files.mjs). Only names no check has seen are
  looked up. **Pronunciations are shared by every niche (owner, 2026-12-19):** the voice, the checks and Studio use the
  niche's own `pronunciations.json` first, then any other niche's approved or as-written entry (approved beats as
  written; `sharedPronunciations` in scripts/lib.mjs, `load_shared` in scripts/voice/lexicon.py). Approving a name
  writes only the niche's own file. Library > Pronunciations lists the shared names and flags where niches differ.
- Copy `theme` and `audio.tts` from the niche's config.json; never improvise them.
- Never copy another creator's footage, wording or branding. Only assets that are mine, licensed
  or royalty-free.
- Never delete or overwrite rendered videos. The one exception (owner, 2026-12-17): **when a video is marked uploaded,
  Studio cleans it up** (`cleanAfterUpload`, ui/server/edits.mjs): its preview renders (`out/<slug>-preview*`, render
  logs) and the media in `renderer/public/assets/<slug>/` (copies of the art, voice, music, depth maps) are deleted.
  Kept: `FinalCut/` (every final), all of `art/` (characters, paintings, clips) and every text file. Test renders and
  experiments are not kept either once they have served their purpose.
- Painted art follows `art/README.md`. A character whose outfit or props change between scenes has a neutral
  character sheet plus a wardrobe sheet (items only); the plan's `wear` picks the items per painting and the
  art run paints from a kit card (sheet + only those items), so props appear only where the story has them.
  **Wardrobe library (owner, 2026-12-17):** items anyone of a mythology could wear or hold live in
  `art/wardrobes/<mythology>/` (clothing, armour, weapons, jewellery, headwear, footwear, props, tack; index
  `catalog.json`, tool `ui/tools/wardrobe_library.mjs`). The plan's `wear` picks from it first as `"<mythology>/<id>"`
  (no wardrobe sheet, no credits); a bare id is the character's own item, kept for signature pieces (Mjolnir, Hathor's
  crown) or what the library lacks. Items are copied in, never moved; old videos keep their character wardrobes.
  **One combined wardrobe sheet per video (owner, 2026-12-19; `docs/prd-combined-wardrobe.md`; plans built from then on,
  marked by a storyboard `wardrobe` object):** the plan takes library items first (close matches count) and lists every
  item that exists nowhere yet in `wardrobe.make`; the art run paints them all on one sheet
  (`art/videos/<slug>/wardrobe/`, 20 credits, at most 12 items) and files each piece with `wardrobe_library.mjs file`:
  generic items join the library at once, marked `review: "new"` until the owner approves that video's scenes (gate 2),
  signature items go to their character. No per-character wardrobe sheets and no two-attire-set rule for these videos. Supporting characters must never resemble the main
  character (skin, face, hair, crown, jewellery, garment colours); their colours complement his
  and keep him the focus. Describe every other figure fully in the prompt, since the model copies
  the main character's sheet onto everyone.
- Every painting shows action (owner, 2026-11-29): the most dramatic moment the source gives for its
  beat, figures in action, never a character just thinking or remembering it (paint the event behind
  the thought) unless I ask for a quiet scene. Fact-check each brief and prompt in the primary text
  (the cited verse and its neighbours, `scripts/sources/show.mjs`) and flag where the script and the text
  disagree. Details in `art/README.md`.
- On-screen text gives context (owner, 2026-11-30; reworked 2026-12-11): a label is a one-row "chapter tag" in
  gold capitals (title at most 18 characters, caption at most 30; validate-storyboard refuses longer ones on videos
  not yet uploaded) that shows for about 3 seconds and then fades out. Labels only where they help: names, places,
  time jumps ("YEARS EARLIER"), sometimes the moment; never source citations (they go in the description); no
  quota. **Label rules (owner, 2026-12-12):** only a name, place, time or moment; never a source (book, author,
  chronicle, scholar, verse or page number); one idea per row; at most two names in a row; no full stops. One check
  (`labelProblems` in `scripts/lib.mjs`) is used by validate-storyboard, the voice step (it refuses to start) and
  Studio's scene editor (live count; a bad label is refused on save); the Storyboard card lists problems with a
  **Shorten labels** Claude run that may change only titles and captions. True to the fact sheet; the hook and the climax line stay clean; a Devanagari verse keeps its own larger
  setting for the whole scene. Storyboard skill (title/caption) and each style sheet. **Names first (owner,
  2026-12-01):** a person or place the narration gives only by role ("a hermit's son", "that kingdom") gets its
  fact-sheet name on screen where it first appears (title = the name, caption = who or where: "RISHYASRINGA" / "THE
  HERMIT'S SON", "ANGA" / "KING LOMAPADA'S LAND"), so viewers get the context the short has no time to say.
- Plans follow the paintings (owner, 2026-11-29): when a repaint or edit shows a different scene from its
  plan's brief, update that plan (brief, figures, wear, animate) in the same step with
  `node ui/tools/studio-tool.mjs plan-update <slug> <plan id> <art/videos/<slug>/edits/plan-<id>.json>`; it never
  touches narration, titles or captions. The owner sees the change at the scenes gate.
- **Camera over characters (owner, 2026-12-16):** in camera-led takes the camera tells the story and the figures
  stay almost still; big character motion was making viewers leave. Movement only where the story needs it. Never a
  hard cut between paintings: the camera morphs into the next one. Camera moves are brisk, never sluggish.
- Every image-to-video (clip) prompt opens with the lore at that moment (owner, 2026-11-27): two or
  three sentences from the fact sheet (or an older video's dossier) and the scene's script line (what just happened, who is
  who, the emotion), then the motion. Anyone dead, asleep or unconscious is named and stays completely
  still. Objects behave as objects (owner, 2026-12-07): every clip brief and prompt says where each key
  prop rests, whether it stays put, and who moves it and how ("the cauldron stands on the fire; only
  the ladle moves, in his hand"); nothing floats, glides or slides on its own unless the lore says
  so. **The lore always wins** (owner, 2026-12-07): when the source says an object moves by itself or carries
  someone (Baba Yaga rides her mortar), the prompt follows the source over these rules, cites it, says how it
  moves and who is in it, and flags it for me. Details in `art/README.md`.
- Do not change `renderer/src/`, `scripts/` or `schema/` unless I ask for a pipeline change.
