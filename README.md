# Faceless video pipeline

The current end-to-end flow, step by step: [docs/pipeline-flow.md](docs/pipeline-flow.md).

Niche description in, vertical short out. Built backwards: the renderer works first,
then each upstream stage is added on top.

## Status
| Step | Stage | Status |
|------|-------|--------|
| 1 | Folder layout, storyboard schema, CLAUDE.md | done |
| 2 | Renderer: storyboard JSON -> MP4 | done |
| 3 | Voice (free local Kokoro) + Whisper word timings | done |
| 4 | Script + storyboard generation (Claude Code skills + checks) | done |
| 5 | Idea / research stage | next |
| 6 | QA pass | later |
| 7 | Two-niche generality test | later |

## Layout
```
CLAUDE.md                    standing orders Claude reads automatically
README.md                    this file
.claude/skills/              /new-niche, /draft, /pronounce, /art, /storyboard, /produce, /publish

FinalCut/<NN>-<name>/        ONE FOLDER PER FINISHED VIDEO (channel number): final MP4,
                               upload-details.txt, thumbnails, video.json; index in FinalCut/README.md

niches/<name>/               everything niche-specific (the code never changes per niche)
  niche.md, style-sheet.md     the human brief and the look
  config.json                  rules the code enforces (length, voice, colours, intro/outro, music...)
  pronunciations.json          how the voice says names (/pronounce)
  voice/, video/               intro and outro voice clips and videos
  music/                       background music for every video of the niche
niches/_template/            copy this to start a niche (or run /new-niche)
ideas/<niche>/               <slug>.md ideas and <slug>.script.md scripts;
                               <slug>.status.json = the owner's approvals (LoreScroll Studios)
art/                         painted art (rules: art/README.md, prompts: art/prompt-templates.md)
  characters/<name>/           reusable character sheets (Kumbhakarna, Ravana)
  videos/<slug>/               one video's paintings + art-notes.md; replaced versions in old/;
                               OpenArt folder of the same name
storyboards/                 <slug>.storyboard.json (+ .voiced and voice reports, generated)
out/                         work in progress, never overwritten except the preview
  <slug>-preview.mp4           the latest half-resolution preview
  experiments/                 pilots, test renders, demo videos, superseded previews
  pronunciation/               name tests from /pronounce

schema/                      storyboard and niche-config contracts
scripts/                     checks + render helper (Node)
scripts/voice/               voice, captions, pronunciation (Python)
scripts/art/                 make_depth.py: depth maps for painting scenes
scripts/music/               make_ambience.py (niche default track), make_score.py (a video's score in
                               the style of its mythology, real instrument samples via FluidSynth);
                               make_theme.py (older synthesized loops)
scripts/publish/             make_thumbnail.py: vertical + 16:9 thumbnails with text
scripts/video/               make_seekable.mjs: re-encode intro/outro clips with a keyframe on every frame
renderer/                    Remotion project (niche-agnostic)
  src/                         the storyboard renderer; src/shorts/ custom compositions
  public/assets/<slug>/        per-video voice, images and copied intro/outro videos
  experiments/                 renderer experiments (Ramayan rig)
models/                      Kokoro voice + depth model (downloaded, not in git)
ui/                          LoreScroll Studios: local web app (server/, src/, schema/; state/ not in git)
start-studio.bat             double-click to start LoreScroll Studios

docs/                        how-to, status log, findings (see docs/README.md)
experiments/                 research and tests outside the pipeline
_incoming/                   imported originals and backups (not in git)
```

## LoreScroll Studios (local web app)
Double-click `start-studio.bat`. The first run installs `ui/node_modules` and builds `ui/dist`;
then it starts the server and opens http://127.0.0.1:4000 (this PC only, no login). Close the
window to stop it. Design: [docs/ui-app-design.md](docs/ui-app-design.md).

- **Board**: every video of the niche by stage (Idea → Uploaded), with Needs you / Out of date /
  Running / Failed badges and the backlog in the Idea column. The Archive toggle shows old work.
- **Video page**: one tab per stage. Buttons run the existing scripts (checks, pronounce.py,
  make_voice.py, render.mjs, make_depth.py, make_thumbnail.py, Remotion Studio); every gate
  is an Approve click. Edits follow the rules in the design doc (narration read-only in the
  storyboard, voiced storyboards never written, a backup of every save in `ui/state/backups/`).
- **Approvals** live in `ideas/<niche>/<slug>.status.json` (with hashes of what was approved, so a
  later change marks the following stages out of date). Chat commands keep working alongside.
- **Claude stages** (draft, art, storyboard, publish) run headless from their tabs with this PC's
  Claude Code login. Each stage may use only its own tools (`--permission-mode dontAsk`), Claude
  stops at the skill's gate, and you approve in Studio. **Request changes** continues the same
  Claude session. Art runs ask you to confirm a credit estimate first. Turn them off in Settings.
- Manual start: `cd ui && npm install` once, then `node ui/server/launch.mjs --open` from the
  project root (add `--port=4010` for another port).

## First run
Needs Node 22+. FFmpeg is not required for this step because Remotion bundles its own.

```bash
cd renderer
npm install
npm run validate -- ../storyboards/demo.storyboard.json
npm run studio                      # live preview in the browser
npm run render -- ../storyboards/demo.storyboard.json
```
The final render lands in `FinalCut/demo-vN.mp4` (the next free N; earlier demo renders are in `out/experiments/`). Run it again and you get the next version; nothing is overwritten.

The first render downloads a headless Chrome build (a few hundred MB). That is normal.

## Adding a visual type
1. Add it to `schema/storyboard.schema.json`.
2. Add it to `renderer/src/types.ts`.
3. Draw it in `renderer/src/scenes/SceneView.tsx`.
4. Add a scene using it to `storyboards/demo.storyboard.json` and render.

## Voice and captions (step 3)
Needs Python 3.10-3.13 (not 3.14+) and about 1 GB free for the voice and Whisper models.
Everything stays inside the project: packages in `.venv`, pip cache in `.cache/pip`, Kokoro in
`models/`, Whisper in `.cache/huggingface` (set by `make_voice.py`).

One-time setup, from the project folder:
```bash
# macOS / Linux
python3.13 -m venv .venv
printf '[global]\ncache-dir = %s\n' "$PWD/.cache/pip" > .venv/pip.conf
source .venv/bin/activate

# Windows PowerShell
py -3.13 -m venv .venv
"[global]`ncache-dir = $PWD\.cache\pip" | Set-Content .venv\pip.ini
.venv\Scripts\Activate.ps1

pip install -r scripts/voice/requirements.txt
python scripts/voice/setup_models.py          # add --small for the 88 MB version
```

Every video (activate the venv first):
```bash
python scripts/voice/make_voice.py storyboards/demo.storyboard.json
cd renderer
npm run render -- ../storyboards/demo.voiced.storyboard.json
```

`make_voice.py` speaks each scene's narration, stretches or shrinks each scene to fit its
line, writes word-by-word captions, and saves `demo.voiced.storyboard.json` plus
`demo.voice-report.md`. The original storyboard is not touched.

- Pick a voice: `python scripts/voice/make_voice.py --list-voices`, then set `tts.voice`
  (and `tts.speed`) in the niche's `config.json`; `/storyboard` copies it into the storyboard.
  For a one-off test, pass `--voice am_michael --speed 1.2`. Lore currently uses `af_nicole`
  at 1.15. Voice names starting
  `a` are American English, `b` British; `f`/`m` is female/male.
- The first run downloads the Whisper model (`base.en`, about 150 MB). If Whisper can't
  load, captions fall back to estimated timings and the report says so in its second line.
- Captions always use the script's words. The report lists any word the voice may have
  mispronounced or Whisper misheard. Listen to those scenes before publishing.

### Pronunciation dictionary
Fix how the voice says a name without changing the script. Respellings live in
`niches/<niche>/pronunciations.json`; only approved ones reach the voice, and captions keep
the real spelling.

Easiest: in Claude Code type `/pronounce Ravana "RAA-vuh-naa" "Raa-vun"`. Claude plays a
comparison, you say which version is right, and it is approved for every later voice run.

Writing a respelling (it is spoken as ONE word):
- hyphens split syllables: `Raa-vuh-naa` (stress on the first syllable)
- CAPITALS mark the stressed syllable: `raa-VUH-naa`
- pieces are read as English words, so `one` sounds like "wun"
- exact phonemes between slashes: `/ɹˈɑːvənə/` (advanced)

By hand:
```bash
python scripts/voice/pronounce.py lore test Ravana "RAA-vuh-naa" "Raa-vun" --play  # compare.wav, word only: Version 0 = as written, then 1, 2... (--sentence adds context)
python scripts/voice/pronounce.py lore approve Ravana "RAA-vuh-naa"                # the one you picked
python scripts/voice/pronounce.py lore list
python scripts/voice/pronounce.py lore scan ideas/lore/<slug>.script.md            # names with/without one
```
Names nobody has checked are listed by `check-script`, `validate-storyboard` and the voice
report; `scan` shows them for one script, `keep <Word>` marks one as fine as written, and
`review <Word> ...` joins several tests into one file to listen to.
Clips go to `out/pronunciation/<niche>/<word>/`. Approved respellings are turned into exact
phonemes for Kokoro, so the rest of the sentence is spoken exactly as before. Rerun
`make_voice.py` after approving.

### Intro and outro clips (bookends)
A niche can play the same voice clip before and after every video. Set `bookends` in its
`config.json` (clip file, its exact text, and the pause) and keep the clips in
`niches/<niche>/voice/`. The storyboard gets a first scene with `"clip": "intro"` and a last
scene with `"clip": "outro"`; `make_voice.py` plays the files instead of speaking, and the
script leaves those lines out. `check-script` counts their seconds in its length estimate.

Each bookend can also have a `video` (MP4 under `niches/<niche>/video/`), `videoVolume` and
`captions`. `make_voice.py` copies the videos into the video's assets and writes their timing
into the voiced storyboard's `overlays`; the renderer shows them full-screen, scaled or
centre-cropped to fill the 1080x1920 frame. The intro video starts at 0 s and may run on under
the hook; the outro video starts with the sign-off voice, and its scene lasts as long as the video.

## Making a video with Claude Code (step 4)
Start Claude Code in this folder (`claude`), then:

```
/new-niche <name>                      once per niche: interview -> niche files
/draft <niche> "<your idea>"           3 hooks + script, waits for your approval
/pronounce                             check every non-English name (before any voice step)
/art ideas/<niche>/<slug>.script.md    character sheets, then scene paintings (paid OpenArt credits), waits at each
/storyboard ideas/<niche>/<slug>.script.md   scenes + visuals (paintings + depth maps), waits for approval
/produce storyboards/<slug>.storyboard.json  voice, captions, intro/outro, music, preview, final
/publish storyboards/<slug>.voiced.storyboard.json  upload kit: YouTube + Instagram texts, thumbnails
```

The full step-by-step flow, with every gate and setting: `docs/pipeline-flow.md`.

Each stage is checked by a script, not just by Claude:

| Check | Catches |
|---|---|
| `node scripts/check-niche.mjs <niche>` | missing files, bad config values |
| `node scripts/check-script.mjs <script>` | hook not opening the narration, length outside the niche range, banned phrases, blocked topics, missing sources for claims |
| `node scripts/validate-storyboard.mjs <storyboard>` | narration drifting from the approved script, colours or voice not matching the niche, disallowed visuals, claims without sources, missing files |

`ideas/demo/text-file-editor.*` and `storyboards/text-file-editor.storyboard.json` are a
worked example of every file format.

Length estimates use `format.wordsPerSecond` in the niche config. After `/produce`, the
voice report prints the measured rate; copy it into the config if it differs.

## Looks and figures
`theme.look` in a niche config picks a rendering style: `flat` (default) or `bronze` (statue lit
by a moving light, dark background, gold serif type). A `figure` scene draws a character the
renderer knows (`renderer/src/figures/`, currently `hanuman`) in that look, with an optional
caption. The Cinzel typeface used by the bronze look ships in `renderer/public/fonts` (SIL OFL).

`niches/lore/` and `ideas/lore/hanuman-devotion.*` are a complete example: sources required,
bronze look, figure scenes.

Bronze renders are slower than flat ones because of the lighting filter: expect a few minutes
for a 50-second video on a laptop.

## What is in git
The repo holds code, docs, configs, the source library, the niche bookends and music, and the
painted art (PNG/JPG). It leaves out dependencies (`node_modules`, `.venv`), models, `tools/`
(FluidSynth 2.6.2 for win10-x64: download it again into `tools/fluidsynth/v2.6.2/`), Studio state,
and rendered or re-creatable media (videos, AI clips, audio, `out/`, `renderer/public/assets/`);
see `.gitignore`. Back up finished videos separately.

The Sleipnir video is kept in full as a reference: its media (final cuts, clips, audio, renderer
assets, music tests) is `sleipnir-reference.zip` on the GitHub release `sleipnir-reference`.
Unzip it at the project root to restore the files at their original paths.
