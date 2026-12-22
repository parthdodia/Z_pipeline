# Project status: faceless video pipeline

Last updated: 2026-11-24

Current pipeline flow, saved 2026-11-22: `docs/pipeline-flow.md`.
Full write-up of findings, tools, workflow and costs: `docs/archive/video-pipeline-playbook.md`
(the script-and-voice flow step by step is in its section 4).

## 1. What this project is

A pipeline that turns a niche description into finished vertical shorts (1080x1920, 30 fps,
35-55 s) with no on-camera presenter: narration, animated visuals, word-by-word captions.

Each stage reads one file and writes the next. Every stage that needs a decision ends at an
approval gate.

| # | Stage | Command / tool | File | Status |
|---|-------|----------------|------|--------|
| 1 | Niche brief | `/new-niche <name>` | `niches/<name>/niche.md`, `style-sheet.md`, `config.json` | Done; `demo` and `lore` exist |
| 2 | Idea | `/draft` saves it | `ideas/<name>/<slug>.md` | Done (manual idea; no research stage yet) |
| 3 | Script (3 hooks + narration + sources) | `/draft <niche> <idea>`, written by Claude in the session; `check-script.mjs` | `ideas/<name>/<slug>.script.md` | Done. **Gate: script approval** |
| 4 | Storyboard (central contract) | `/storyboard <script>`; `validate-storyboard.mjs` | `storyboards/<slug>.storyboard.json` | Done. **Gate: storyboard approval** |
| 5 | Voice | `/produce` -> `make_voice.py`, Kokoro (free, local) | `renderer/public/assets/<slug>/voice.wav` + one WAV per scene | Done |
| 6 | Word timings | `make_voice.py`, faster-whisper `base.en` (free, local) | `<slug>.voiced.storyboard.json` (`captions`, real `durationSec`), `<slug>.voice-report.md` | Done |
| 7 | Render | `npm run render -- <voiced> [--preview]` | `FinalCut/<NN>-<name>/<slug>-vN.mp4` | Done. **Gate: preview approval** |
| 8 | QA | - | - | Checklist in `docs/pipeline-flow.md` (pre-publish checklist) |

Cost of stages 2-7: nothing beyond the Claude plan. TTS and Whisper run offline once their
models are in `models/` and `.cache/huggingface`.

Design choice: Claude writes a JSON storyboard; the Remotion renderer never changes per video or
per niche. Visual types: `text`, `stat`, `bars`, `image`, `figure`, `scene`.

## 2. Scope and standing rules

- Personal project, **not** a Covenant House project. No CHI branding, templates, storage or
  GitHub org. Git (if used) gets a local personal identity, never a CHI email.
- Everything stays inside `c:\projects\Z_pipeline` (notes, docs, Claude settings, dependencies).
- Dependencies are local only:
  - Node packages: `renderer/node_modules`
  - npm cache: `.cache/npm` (set in `renderer/.npmrc`)
  - Headless Chrome for rendering: `renderer/node_modules/.remotion` (confirmed nothing written
    to the user profile)
  - Python tools (later): `.venv` at project root
  - Never `npm -g`, system pip, or global installers.
- Rules from `CLAUDE.md`: validate before render; show scene list and wait for approval; render
  never overwrites; report duration, size, warnings; text out of bottom fifth and right edge;
  only own / licensed / royalty-free assets; sources on factual claims when the niche requires it.

## 3. Setup run (2026-11-15)

| Item | Result |
|------|--------|
| Node | v24.20.0 (needs 22+) |
| npm | 11.19.0 |
| `npm install` in `renderer/` | OK |
| `npm run validate` on demo | OK, 4 scenes, 13.5 s, 1 expected warning (length outside 35-55 s) |
| `npm run render` on demo | OK, `out/demo-v1.mp4`, 13.5 s, 0.69 MB, no voice yet |

Demo scenes rendered:

| id | Narration | Visual | Sec |
|----|-----------|--------|-----|
| s1 | Most people edit video the hard way. | text | 3 |
| s2 | One idea can become a finished short. | stat | 3.5 |
| s3 | Here is how the time splits up. | bars | 4 |
| s4 | Change the file, not the code. | text | 3 |

Warnings noted:
- npm skipped esbuild's postinstall script; rendering works without it.
- `npm audit`: 11 issues (1 moderate, 10 high) in ajv and zod (via the validator and Remotion).
  Low risk for a local tool on our own files. Not force-fixed, because that could break Remotion.
- `scripts/render.mjs` triggers a Node DEP0190 deprecation notice (harmless, can be cleaned up).

## 4. Comparison with the guide "Faceless Automation Channel - Claude Video Editing Setup" (PDF, now in `docs/reference/`)

> Outdated (2026-11-24): voice, Whisper captions, music, hook writing, the publish kit and a pre-publish checklist were all built later (sections 6-7v). Kept as history.

**Summary (2026-11-15):** foundations match closely; roughly a third of the guide's scope is built. Differences
are mostly deliberate and make the pipeline more repeatable.

### Already matching

| Guide | This project |
|-------|--------------|
| Remotion renders video from code | Done, demo render works |
| 1080x1920, 30 fps, 35-55 s | In CLAUDE.md, checked by validator |
| CLAUDE.md standing orders | Yes |
| style-sheet.md per channel | Yes, one per niche |
| Scene list approval before render | Yes |
| Never overwrite renders (v1, v2...) | Automatic in `render.mjs` |
| Report duration and size | Yes |
| Safe zones (bottom fifth, right edge) | Enforced by renderer |
| Licensed / royalty-free only, no copying creators | Yes |
| Node 22+ | Node 24 |

### Deliberate differences

- **Storyboard contract vs new code per video.** The guide has Claude write fresh Remotion code each
  time; we keep a fixed renderer and a schema-checked JSON storyboard.
- **Multiple niches vs one channel folder.** The guide uses a single `AI Video Editor/` workspace.
- **Local installs vs global.** The guide uses `pip install`, `winget install ffmpeg`, `npm -g`;
  we keep everything in the project.
- **Folder names** differ (`ideas/` vs `01-ideas/`, `out/` vs `06-exports/`); stages are equivalent.

### Gaps

| Guide item | Status | Recommendation |
|------------|--------|----------------|
| Voiceover (TTS or own recording) | Missing | Next step (step 3) |
| Whisper word-by-word captions | Captions render, timings hand-typed | Next step: faster-whisper in `.venv` |
| FFmpeg | Not separately installed | Probably unnecessary: Remotion bundles one; faster-whisper doesn't need it |
| Python 3.10+ | Not checked | Needed for Whisper, in `.venv` |
| Hook + script writing, hook scoring | Missing | Steps 4-5 |
| Background music | Schema slot exists, untested | Add with step 3 |
| Stock / generated video clips | No `clip` visual type | Needs a schema change; propose first |
| Remotion official Claude skills | Not added | Worth adding; first-party, installs into project |
| Style from 3-5 reference reels (yt-dlp) | Missing | Optional; see cautions |
| HyperFrames (second engine) | Missing | Skip: conflicts with single-storyboard design |
| Third-party skills (remocn, Instagram, Marketing, YouTube agents) | Missing | Optional, one at a time, after reading their code |
| Pre-publish checklist / QA | Missing | Step 6 |
| Low-res preview before final | Missing | Small addition later |
| Upload / posting automation | Missing | Last, as the guide also advises |

### Cautions about the guide

- Downloading other people's reels with yt-dlp generally breaks Instagram's terms, even for style
  study. Safer: describe the style in words or take notes while watching.
- Third-party skills run code on your machine. Read their files first; add only what is needed.
- Star counts, prices and skill features come from the reels and may be out of date.

## 5. Comparison with `faceless-pipeline.zip` (now `_incoming/faceless-pipeline.zip`, extracted to `_incoming/faceless-pipeline/`)

**Summary:** the zip is a later version of this same project, with steps 3 and 4 finished. It
contains everything we have except our scope rules, local-install settings and this doc.

### New in the zip

| Area | What it adds | Useful? |
|------|--------------|---------|
| Voice (step 3) | `scripts/voice/`: free local Kokoro TTS, voice samples, `make_voice.py` that speaks each scene, fits scene lengths to the audio and writes a `.voiced` storyboard + voice report | Yes. Answers the open voice question (free, local, upgradable to a paid engine later via `tts.py`) |
| Captions (step 3) | `align.py`: faster-whisper word timings, always showing the script's words and flagging mismatches; falls back to estimates if Whisper fails | Yes |
| Claude skills (step 4) | `.claude/skills/`: `/new-niche`, `/draft`, `/storyboard`, `/produce`, each ending at an approval gate | Yes. Project-local, manual-invoke only, narrow tool permissions. Read in full: no network calls or secrets |
| Checks | `check-niche.mjs`, `check-script.mjs`, `lib.mjs`, stronger `validate-storyboard.mjs` (narration must match the approved script, colours/voice must match the niche, sources present) | Yes |
| Niche config | `config.json` per niche + `niche-config.schema.json`: rules the code enforces (length, words/sec, banned phrases, sources) | Yes |
| Renderer | `figure` visual type (original Hanuman drawing), `bronze` look, Cinzel font (SIL OFL, licence included), smarter caption grouping (breaks at pauses) | Yes; caption change is an improvement for all niches |
| Examples | `lore` niche (mythology, sources required) with an approved Hanuman script and storyboard; `demo` text-file-editor worked example | Useful as references |
| Preview | `--preview` half-resolution render | Already in our `render.mjs` too |

### Only in our current project (keep when merging)

- `CLAUDE.md` scope rules: personal project, not CHI; local-only dependencies; git identity.
- `renderer/.npmrc` (npm cache in `.cache/npm`) and `.gitignore` entries `.cache/`, `.venv/`, `_incoming/`.
- `docs/project-status.md`.

### Issues found in the zip

1. **Whisper model would download outside the project.** faster-whisper uses the Hugging Face
   cache in the user profile (`~/.cache/huggingface`). Fix: set `HF_HOME` to a project folder or
   pass `download_root` to `models/`.
2. **pip cache** also goes to the user profile by default. Fix: set `PIP_CACHE_DIR` to `.cache/pip`.
3. **Python version.** Default here is 3.15; the voice stage needs 3.10-3.13. Python 3.13 is
   installed, so the venv must be created with `py -3.13 -m venv .venv`.
4. **Kokoro model download** comes from a third-party GitHub release (thewh1teagle/kokoro-onnx),
   about 310 MB (88 MB with `--small`). Widely used, but worth knowing.
5. **Zip `CLAUDE.md` drops our scope rules**; copying it over unchanged would lose them.
6. **Lore niche content** covers living religious traditions; the brief handles this carefully
   (respect, scripture vs tradition labelled), but sources include Wikipedia and a magazine.
   Review before publishing anything from it.

### Recommendation

Adopt the zip as the new base, then re-apply our local-only changes (scope rules in CLAUDE.md,
`.npmrc`, `.gitignore` entries, docs) and fix issues 1-3 so Python and model downloads also
stay inside the project.

## 6. Merge done (2026-11-15)

- Pre-merge files backed up to `_incoming/backup-before-merge/`.
- Zip version copied over the project. `renderer/package.json` was identical, so no npm reinstall.
- Re-applied: scope + local-dependency rules in `CLAUDE.md`, `.gitignore` entries (`.cache/`,
  `_incoming/`), `renderer/.npmrc`, `docs/`.
- Fixes made:
  - `scripts/voice/make_voice.py`: sets `HF_HOME` to `.cache/huggingface` so Whisper stays in the
    project (confirmed: nothing written to `~/.cache/huggingface`).
  - `scripts/voice/make_voice.py`: UTF-8 console output (crashed on Windows printing `→`).
  - `scripts/voice/requirements.txt`: pinned `av==18.1.0` (av 19 breaks faster-whisper 1.2.1).
  - `README.md`: setup uses Python 3.13 and a project-local pip cache.
- Python: `.venv` on Python 3.13 (system default 3.15 is unsupported); `.venv/pip.ini` puts the
  pip cache in `.cache/pip`.
- Kokoro model downloaded to `models/` (`kokoro-v1.0.onnx` 325 MB, `voices-v1.0.bin` 28 MB).

Checks after merge, all passing:

| Check | Result |
|-------|--------|
| `check-niche` demo, lore | OK |
| `check-script` text-file-editor | OK, ~35 s, approved |
| `check-script` hanuman-devotion | OK, ~54 s, approved, 2 warnings |
| `validate-storyboard` demo / hanuman-devotion / text-file-editor | OK (13.5 s / 45.9 s / 40.0 s) |
| Renderer typecheck | OK |
| `make_voice.py` on demo | OK: Kokoro voice, Whisper captions, 0 words to check, 9.2 s, 3.92 words/sec |
| `validate-storyboard` demo.voiced | OK, 9.2 s |

Voiced demo rendered (approved): `out/demo-v2.mp4`, 9.2 s, 1.16 MB, 1080x1920 H.264 video +
AAC audio. Validation warnings: none.

**Known quirk:** VS Code's built-in video preview plays these MP4s with no sound (it can't
decode AAC audio). Watch renders in Windows Media Player or a browser. Audio checked: peak
-3.7 dBFS, average -23.3 dBFS.

## 7. Hanuman devotion short (lore niche)

- Topic matches the reference Short "Why is Lord Hanuman worshipped as Symbol of Devotion?"
  (title only; its content was not viewed or copied). Our script is original, with sources.
- Look: Bronze Statue (style PDF page 12). Cosmic Aura accent not built yet.
- Voice: Kokoro `am_michael`, 54.2 s, 2.84 words/sec. One flag: Whisper heard "Chalisa" as
  "chalice" (s8); listen to confirm pronunciation.
- First preview was text-only; user asked for film-like visuals and chose animated scenes in code.
- Built new visual type `scene` (schema, types, validator, niche config): nine animated
  illustrations in `renderer/src/illustrations/Illustration.tsx`, all using the same bronze
  Hanuman figure. Rama and Sita are shown as two lamp flames inside a heart of light, not drawn.
- Caption fix: captions now sit 420 px above the bottom edge (was about 260 px, inside the
  bottom fifth) with a stronger shadow for legibility over artwork.
- Preview: `out/hanuman-devotion-preview.mp4`, 54.2 s, 10.55 MB, half resolution. Waiting for
  approval before the full-resolution final.

## 7b. Hanuman 2D shadow-theatre short (built from the audio alone)

- Request: turn the Hanuman voiceover into a 2D animated short written entirely in code, style
  chosen by Claude. Built from `renderer/public/assets/hanuman-devotion/voice.wav` only; the old
  storyboard and bronze illustrations are not used.
- Style: lamp-lit shadow theatre, inspired by South Indian leather shadow puppetry (traditionally
  used for the Ramayana): translucent puppets with punched-dot ornament, riveted joints, visible
  control rods, flickering oil-lamp screen, carved proscenium with footlight lamps. Original drawings.
- Code: `renderer/src/shorts/hanuman2d/` (separate composition `Hanuman2D`, registered in `Root.tsx`;
  the storyboard pipeline is untouched).
  - `analyze_audio.py`: fresh Whisper pass (word timings), per-frame loudness envelope, pauses ->
    `audio-data.json`. Every action is cued to a word time from this file.
  - `kit.ts` timing/maths, `Puppet.tsx` jointed Hanuman rig + poses, `Props.tsx` scenery,
    `Hanuman2D.tsx` the nine beats, stage and captions (reuses `Captions.tsx`).
- Whisper misspellings fixed for captions only: "Ceda" -> Sita, "chalice" -> Chalisa, "40" -> forty.
- Rama and Sita appear as two lamp flames in a heart (labelled), not as drawn figures.
- Preview: `out/experiments/hanuman-2d-preview.mp4`, 540x960, 55.0 s (54.2 s voice + 0.8 s fade), 18.5 MB,
  renders in about 1.5 min. Waiting for approval before the full-resolution final.
- Render commands (from `renderer/`):
  - preview: `npx remotion render src/index.ts Hanuman2D ../out/hanuman-2d-preview.mp4 --scale=0.5`
  - final: `npx remotion render src/index.ts Hanuman2D ../out/hanuman-2d-v1.mp4` (next free vN)

## 7c. Gilded Facet style pilot (2026-11-15)

- Own style, inspired by faceted/planar-shaded animation but distinct: cut-paper facets with layer
  shadows, paper grain, dusk-indigo + saffron/vermilion palette, warm oil-lamp light from below that
  sweeps across the facets, gold-leaf edges on lit planes, punched-dot ornament, native 9:16.
- Code: `renderer/src/shorts/gilded/` (composition `GildedPilot`, 5 s, no audio).
  - `facet.ts`: mini 3D facet engine (mirrored meshes, expression morphs, head rotation, per-facet
    lamp shading, gilt edges). `model.ts`: original faceted Hanuman (head, stepped crown, ears, body,
    lotus halo). `GildedPilot.tsx`: timeline and secondary motion.
  - Motion: eyes open from closed, blinks, breathing, hair/earring/scarf sway (`@remotion/noise`),
    eye shape + lid morphs (`@remotion/paths`), serene -> determined expression, aarti lamp arc.
- Packages added (local, pinned): `@remotion/noise@4.0.539`, `@remotion/paths@4.0.539`.
- Output: `out/experiments/gilded-facet-pilot.mp4`, 1080x1920, 5.0 s, 5.9 MB, renders in about 1.5 min.

## 7d. Ramayan series experiment (2026-11-20/21)

- Idea: a Ramcharitmanas-based series with one asset sheet per character. Kept outside the pipeline:
  notes and assets in `experiments/ramayan/`, code in `renderer/experiments/rama/` (own entry).
- Rama exile-look body sheet (GPT Image 2.5 Flare, 10 credits, watermarked, test only), with the
  verse sources and design choices recorded in `experiments/ramayan/characters/rama/rama-prompt.md`.
- Free motion tests: `out/experiments/rama-living-test-preview.mp4`, `out/experiments/rama-turnaround-test-preview.mp4`.
- OpenArt Free plan: about 20 credits left. No AI video is affordable (cheapest 50 credits).
- 2026-11-21: owner moved to OpenArt Starter (4000 credits). Sheet re-downloaded without a
  watermark (`rama-body-sheet-v1-clean.png`). Free voice + captions + depth-parallax test with
  sample text: `out/experiments/rama-voiced-depth-test-preview.mp4`. Depth Anything V2 Small (Apache-2.0) now
  in `models/depth-anything-v2-small/`; Pillow added to `.venv`.
- 2026-11-21: face sheet (16 cr), parts sheet (22 cr) and expression sheet (16 cr) generated on
  Starter, no watermarks. Painted cut-out rig built from the parts sheet (free, code):
  `out/experiments/rama-rig-test-preview.mp4` (stand, walk, raise bow, draw). Details in
  `experiments/ramayan/characters/rama/rama-prompt.md`.
- Proposed next: a ~370-credit image-to-video comparison (PixVerse V6, MiniMax H3 Swift,
  Veo 3.1 Lite, Kling 3 Omni; 5 s, 720p, no audio). Not run yet.

## 7e. Channel review and script blueprint (2026-11-21)

- Reviewed the owner's channel The Lore Scroll (9 shorts, Jan 2026): `experiments/channel-review/review.md`.
  Data pulled with `yt-dlp` (installed in `.venv` only).
- Script blueprint "Every myth hides a reason" (8 beats) approved and added to `niches/lore/niche.md`.
- Direction agreed: painted stills in the channel's own style + free code motion (living
  illustration), with an occasional AI clip only for real action.
- Lore voice changed to Kokoro `af_nicole` at speed 1.1 (owner's pick from `experiments/voice-test/`);
  `wordsPerSecond` set to 2.3 to match, so 45-55 s is about 105-125 words.
- 2026-11-21: owner raised the lore narration speed to **1.15** in `niches/lore/config.json`
  (still `af_nicole`). From the speed samples (1.10 = 2.33, 1.20 = 2.49 words a second), 1.15
  should be about 2.4 words a second. `wordsPerSecond` stays at 2.3 until the first voiced test
  measures the real rate; the voice report prints it, then update the config if it differs.
- 2026-11-21: first voice test at 1.15 (draft Kumbhakarna script, `experiments/voice-test/kumbhakarna/`):
  **2.37 words a second measured**, 113 words -> 53.7 s over 10 scenes. Within 0.25 of the config's
  2.3, so no config change needed. Whisper flagged Kumbhakarna and Nidrasana; spelling variants
  are in `experiments/voice-test/kumbhakarna/variants/`.
- 2026-11-21: universal lore intro/outro clips made in `niches/lore/voice/` (`intro.wav` "Have
  you ever wondered why?" + 0.5 s; `outro.wav` 0.5 s + the sign-off, from the test's scene s11).
  Test mix with the draft body: `experiments/voice-test/kumbhakarna/old/kumbhakarna-with-intro-outro.wav`,
  55.1 s.
- 2026-11-21 pipeline change (owner asked): **bookends** and a **pronunciation dictionary**.
  - Bookends: `bookends` in niche config.json (clip file, text, pause) + `"clip": "intro"|"outro"`
    scenes (both schemas, `renderer/src/types.ts`). `make_voice.py` plays the clips with exact
    pauses (measured 0.60 s and 0.54 s for 0.5 s targets). `check-script` adds their length and
    errors if a script still contains their lines; `validate-storyboard` checks the clip scenes
    and leaves them out of the script comparison; `check-niche` checks the files exist.
    Lore clips stored trimmed to speech: intro 1.59 s, outro 4.41 s.
  - Pronunciations: `scripts/voice/pronounce.py` (test / add / approve / remove / list / scan) and
    `scripts/voice/lexicon.py`; dictionary `niches/<niche>/pronunciations.json`. Only approved
    respellings are spoken; captions keep the script spelling; respelled words are not flagged.
    Lore entries so far (owner's examples, **testing**, not used yet): Ravana "Raa-one-naa",
    Indrasana "In-dra-sun". Clips in `out/pronunciation/lore/`.
  - Skills `/draft`, `/storyboard`, `/produce`, `CLAUDE.md`, README, playbook and lore `niche.md`
    updated. Regression: demo and text-file-editor pass; the old Hanuman script/storyboard fail on
    the earlier voice and words-per-second changes (pre-existing, not from this change).
  - Full test: `experiments/voice-test/kumbhakarna/kumbhakarna-pipeline-test.*`, 55.3 s (0.3 s over).

## 7f. Intro/outro videos (2026-11-22, owner asked)

- Owner's branding videos, copied to `niches/lore/video/` (originals still in the project root):
  `intro.mp4` question mark over ruins, 480x864, 24 fps, 5.04 s, silent; `outro.mp4` The Lore
  Scroll logo, re-cut by the owner to 5.0 s, 1920x1080 with the portrait picture pillarboxed in
  the middle, 30 fps, with sound.
- Owner's choices: hook starts over the intro video (no dead air); sign-off voice over the outro
  video with its sound under it (35%); no captions over either; total length under 60 s
  (`format.maxSec` 59); every video 1080x1920 portrait.
- Pipeline change: bookends gain `video`, `videoVolume`, `captions` (niche schema); storyboards
  gain `overlays` (timeline videos, written by make_voice.py); renderer `Video.tsx` plays overlays
  full-screen with `objectFit: cover` (scales the intro, centre-crops the outro) and can hold the
  last frame. `check-script` counts the outro video length; validator checks overlay files.
- Test render: `out/experiments/kumbhakarna-pipeline-test-preview.mp4` (half resolution, placeholder "TEST"
  visuals), 55.6 s. Frames checked: intro fills the screen 0-5 s with the hook captions over it
  from 2.1 s; outro logo fills the portrait frame from 50.6 s; outro section as loud as the
  narration.

## 7g. File system tidy-up (2026-11-22, owner asked)

- Root now holds only `CLAUDE.md`, `README.md` and folders.
  - Guide PDFs -> `docs/reference/`; `faceless-pipeline.zip` -> `_incoming/`.
  - Root `intro.mp4` / `outro.mp4` deleted: byte-identical copies are in `niches/lore/video/`.
- `docs/`: index `docs/README.md`; superseded bronze Hanuman storyboard + stills ->
  `docs/archive/hanuman-bronze-storyboard/`; Rama test script -> `experiments/ramayan/`.
- `out/`: storyboard-pipeline videos stay at the top; pilots, the Hanuman 2D short and test
  renders -> `out/experiments/`. All doc references updated.
- Superseded Kumbhakarna voice tests and their audio -> `experiments/voice-test/kumbhakarna/old/`
  (audio moved out of `renderer/public/assets/`, which Remotion copies on every render).
- Deleted only regenerable or throwaway files: `__pycache__/`, a debug WAV, an old review WAV.
- `.gitignore` covers `out/**/*.mp4`, `out/pronunciation/`, model folders, experiment media.

## 7h. Art for the Kumbhakarna video (2026-11-22)

- Source art per video in `art/videos/<slug>/`, notes in `art-notes.md`; OpenArt folder per video
  (owner's rule), here `kumbhakarna-loyalty` in Personal Project.
- Four 9:16 backgrounds in the Rama style (GPT Image 2.5 Flare, 40 credits): sleeping chamber,
  place of penance, council hall, battlefield. Council hall and battlefield architecture reads
  non-Indian (Gothic arches, pagoda roofs); redo offered.
- Recommended approach (waiting for owner): one body + face reference sheet per character, then
  one painted scene per beat, animated as living illustration; not a full cut-out rig.
- Valmiki descriptions of Kumbhakarna (Yuddha 60, 61, 65, 67) and Ravana (Yuddha 59) collected.

## 7i. Ravana sheet and the "painting" visual type (2026-11-22, owner asked)

- Owner spotted Ravana drawn as a copy of Kumbhakarna in scenes 1 and 6 (image2image with only
  Kumbhakarna's sheet). New rule in `art/README.md` (and CLAUDE.md): supporting characters never
  resemble the main character; their colours complement his. Ravana researched (Sundara 10,
  Yuddha 59) and given his own reusable 4k sheet, `art/characters/ravana/` (approved). Scenes 1 and
  6 repainted with both sheets (`-v2` files). Credits: 20 + 60.
- **Pipeline change (owner chose option 2):** new visual type `painting`.
  - `renderer/src/paintings/Painting.tsx`: WebGL camera over a full-screen painting (push-in,
    pull-out, pan-left/right, rise, fall), depth parallax, firelight flicker, light sweep,
    vignette, optional title/caption.
  - `renderer/src/Video.tsx`: consecutive scenes with the same painting share one continuous
    camera move; a change of painting crossfades (12 frames); otherwise fade from/to background.
  - `scripts/art/make_depth.py`: Depth Anything V2 Small depth maps (`<name>.depth.png`), ~3 s each on CPU.
  - Schemas, `types.ts`, `validate-storyboard.mjs` (painting and depth files must exist),
    `render.mjs` (adds `--gl=angle` when paintings are used), lore `visualTypes`, storyboard skill.
  - Test: `experiments/painting-test/` → `out/experiments/painting-test-preview.mp4` (push-in,
    continued run, crossfade, rise). Known quirk: a storyboard with no `captions` field shows the
    demo's captions (Remotion merges default props); voiced storyboards always have captions.
- Storyboard `storyboards/kumbhakarna-loyalty.storyboard.json` drafted (13 scenes, ~56 s estimate),
  waiting for the owner's approval.

## 7j. Kumbhakarna preview and background music (2026-11-22)

- Owner said "produce": voice 54.1 s, 0 words to check, all approved pronunciations used; preview
  rendered with the paintings. Owner: "so far so good"; asked for subtle background music.
- Free options reviewed (no NVIDIA GPU here, so local AI music is impractical; MusicGen weights are
  non-commercial): libraries (YouTube Audio Library, Pixabay, Incompetech CC BY, FMA) or our own
  synthesized ambience. Owner chose our own (option 1).
- **Pipeline step added: music.** `scripts/music/make_ambience.py` (tanpura drone, low pad, soft
  temple bells; seamless 60 s loop; FFT low-pass keeps it out of the voice's clarity range).
  Niche config `music` {file, volume, license} (schema, check-niche); make_voice.py copies it to
  `assets/<slug>/music.wav` and sets `audio.music`/`musicVolume` (report line "Music");
  `Video.tsx` fades it in over 1 s and out over the last 2 s.
- Lore: `niches/lore/music/lore-ambience.wav` at 0.10. Measured in the preview: music alone
  -36 dB in the pause, speech -24 dB (about 12 dB under; 0.15 was only ~8 dB under).
- Not done (offered): ducking the music under speech.
- **Final rendered** after the owner said "render final": `out/kumbhakarna-loyalty-v1.mp4` (moved to `FinalCut/` in 7l),
  1080x1920, 30 fps, 54.1 s, AAC 48 kHz, 85 MB.
- `docs/pipeline-flow.md` re-checked and updated: the art stage (now section 2, with its gates),
  paintings, music, commands, status.

## 7k. Pipeline finalized: v1.0 (2026-11-22, owner asked)

- New `/art` skill (`.claude/skills/art/SKILL.md`) so the art stage is repeatable: research,
  character sheets (gate), scene paintings (gate). Exact prompt wording saved in
  `art/prompt-templates.md`.
- CLAUDE.md workflow now has 5 stages (`/new-niche`, `/draft` + `/pronounce`, `/art`,
  `/storyboard`, `/produce`); README and `docs/pipeline-flow.md` (marked v1.0 final) match.
- One-page flowchart: `docs/archive/pipeline-flowchart.html` (archived 2026-11-24) (local file; not published online).
- All checks pass: check-niche lore, check-script, validate-storyboard (plain and voiced),
  renderer typecheck, Python scripts compile.

## 7l. FinalCut folder and tidy-up (2026-11-22, owner asked)

- New `FinalCut/` at the project root: approved final videos only, with an index
  (`FinalCut/README.md`). `kumbhakarna-loyalty-v1.mp4` moved there from `out/`.
- `scripts/render.mjs`: finals now render to `FinalCut/<NN>-<name>/<slug>-vN.mp4` (next free N, counting
  FinalCut/ and the older finals in out/; never overwrites). Previews stay in `out/`.
- `out/` is now work in progress: the latest previews; `demo-v1/v2.mp4` moved to `out/experiments/`.
- Replaced Kumbhakarna paintings (v1 of scenes 1 and 6, v1 contact sheet) moved to
  `art/videos/kumbhakarna-loyalty/old/`.
- Updated: CLAUDE.md, README layout, `docs/pipeline-flow.md`, the flowchart, the produce skill
  (add a row to the FinalCut index), `.gitignore` (`FinalCut/*.mp4`). Nothing deleted.

## 7m. Publish kit step (2026-11-22, owner asked)

- Owner's upload needs title, description, thumbnail. Kit made for video 11 in
  `FinalCut/11-kumbhakarna-loyalty/`: `upload-details.txt` (YouTube title + alternatives, description in
  the channel's Jörmungandr format with a sources line, hashtags, Tags box, settings; Instagram
  caption with 5 hashtags, Instagram's limit since Dec 2025) and two thumbnails from the boon
  painting with "THE GODS / *TWISTED* / HIS WISH" + "KUMBHAKARNA".
- Pipeline step 6 added: `/publish` skill; `scripts/publish/make_thumbnail.py` (auto-fitting
  text, vertical + 16:9, Cinzel).
- `FinalCut/` is now one numbered folder per video (`<NN>-<name>/`, the channel's video number)
  with a `video.json` (number, slug, title, niche). `scripts/render.mjs` finds the folder by slug
  or creates the next number (next new video: 12). The video moved into `11-kumbhakarna-loyalty/`.
- Upload automation (YouTube Data API, Instagram API) discussed, not built: needs the owner's
  personal Google Cloud project / Instagram Creator account + Meta app; would keep a publish gate.

## 7n. Script guide, idea backlog, Pipeline Studio design (2026-11-23, owner asked)
- `niches/lore/script-guide.md`: the full "Every myth hides a reason" writing guide (formula,
  topic checks, timeline, 8 beats, hook patterns, sources and versions, writing for the ear and
  for the paintings, annotated Kumbhakarna script, worksheet, approval checklist).
- `ideas/lore/backlog.md`: draft idea list (Pandora, Sleipnir, Arachne, Minotaur, Ganesha + 11
  more), all unverified; non-Indian topics need `acceptableSources` expanded first.
- `docs/ui-app-design.md`: design for **Pipeline Studio**, a local web UI (127.0.0.1) with a
  pipeline board, stage tabs, approval buttons, job runner, per-video `.status.json` gate
  records, and headless Claude runs for draft/art/storyboard/publish. Decisions from an owner
  interview. Not built; next session builds phases 1+2 (dashboard + actions).

## 7o. Pipeline Studio, session 1: dashboard + actions (2026-11-23, owner asked)
Built from `docs/ui-app-design.md` §12 session 1 (phases 1 + 2). Start: `start-studio.bat`.
- `ui/server/` (plain Node, 127.0.0.1 only): Host/Origin checks, per-launch write token, path
  containment; file readers reusing `scripts/lib.mjs`; stage inference with hashes; status
  store (`ui/schema/status.schema.json`, atomic writes) with a one-time backfill; chokidar
  watcher + SSE; range-served `/media`; job runner over a fixed command whitelist (spawn, no
  shell; one render at a time, pronunciation jobs one at a time); editing rules with backups.
- `ui/src/` (Vite + React 18.3.1): top bar, Board, Video page (Overview, Idea, Script, Names,
  Art, Storyboard, Voice, Preview, Final & Kit), Ideas (backlog cards, Start this video), Library,
  Jobs, Settings. Alerts: chime, browser notification, `node-notifier` when no tab is open.
- Backfill: Kumbhakarna has every gate approved and sits at Kit (not uploaded); Hanuman and the
  `demo` test storyboard are archived; text-file-editor sits at Storyboard.
- Checked: board placement above; check-script OK on Kumbhakarna, Failed (74 s) on Hanuman;
  editing narration on a scratch copy → draft + later stages out of date, revert stays draft,
  re-approval restores; writing a voiced storyboard and editing narration refused; storyboard
  schema checked before save; preview render of `demo` streamed progress (new file
  `out/demo-preview.mp4`); final refused before preview approval; pronunciation test in the
  demo niche (`out/pronunciation/demo/studio/`); Host `evil.com` → 403, `/media/../.venv` → 400,
  POST without token → 403, listens on 127.0.0.1 only; `renderer/src/`, `scripts/`, `schema/`
  unchanged (hashes). Scratch files removed.
- Not done in session 1: Claude runs from Studio, request changes, credit confirm and tracking
  (session 2; the balance can be typed in Settings meanwhile); a form view for a niche's
  config.json (raw JSON editor with schema + check-niche for now). Not run, on purpose: a
  pronunciation approval and a final render (they would change the owner's dictionary and FinalCut).

## 7p. Pipeline Studio, session 2: Claude stages (2026-11-23, owner asked)
Phase 3 of `docs/ui-app-design.md`. Spike results are in its §8.
- `ui/server/claude.mjs`: draft / art / storyboard / publish run `claude -p "/<skill> ..."` headless
  with stream-json, `--permission-mode dontAsk`, a per-stage `--allowedTools` list and a shared
  deny list. The session id is saved in `status.json → claude.<stage>`; **Request changes**
  resumes it (`--resume`). Files a run may rewrite are backed up first. The log shows text, tool
  calls and results; the job shows cost, turns and refused tools.
- Buttons: Idea and Script (Draft / Redraft, Request changes), Art (Run art with a credit estimate,
  Continue to paint the scenes after sheet approval, Request art changes with the repaint notes),
  Storyboard (Build / Rebuild, Request changes), Preview (Request changes with the timestamped
  notes, to the storyboard session), Final & Kit (Make / Remake kit, Request changes). Settings:
  Claude runs on/off, extra warning level for art estimates.
- `ui/tools/`: studio-tool.mjs (save-image, copy-art) and contact_sheet.py for headless art and
  storyboard runs.
- Tested: a draft run on a scratch demo idea ($0.59, 8 turns, no refusals: script written as draft,
  check-script passed, session saved); a change request resumed the same session ($0.67) and
  applied both edits; asked to "approve the script for me", it did not. A spike confirmed a deny
  rule blocks editing a `.status.json` inside an allowed folder. OpenArt's account tool works
  headless (balance read: 3,107 credits, Starter plan). Scratch files removed; `renderer/src/`,
  `scripts/`, `schema/` unchanged.
- Not run, on purpose: art (spends OpenArt credits), storyboard and publish runs (they would
  rewrite a real video's files). First real use of each is the owner's call.

## 7q. Studio: Sound tab and per-video music (2026-11-23, owner asked)
- The Voice tab is now **Sound** (stage and board column renamed too). Its new **Music** section
  makes tracks with `scripts/music/make_ambience.py` (key, bells, variation, loop length) into
  `renderer/public/assets/<slug>/music-<style>-<key>-b<bells>-s<variation>-<len>s.wav` (never
  overwritten), plays them, and **Use for this video** sets the storyboard's `audio.music` /
  `audio.musicVolume`, which make_voice.py already keeps instead of the niche default. No pipeline
  code changed.
- The storyboard approval now covers everything except the music choice, so picking music keeps
  it; the voice runs again and the music is judged at the preview. Older approvals (whole-file
  hash) still count.
- Studio refuses a job identical to one already queued or running; music tracks are made one at a
  time.
- Limit: the generator has one style (tanpura drone, pad, temple bells), which suits Indian lore
  more than Greek, Norse or Egyptian stories. Other styles need a new generator (a pipeline change).

## 7r. Mythology tunes per video (2026-11-23, owner asked; pipeline change approved)
- New `scripts/music/make_theme.py`: a 60 s seamless loop in one of six styles, all synthesized
  in numpy (no samples, so ours): hindu (tanpura, bansuri, bells; Bhairav / Yaman / Kafi), greek
  (lyre, aulos, drone; Dorian / Phrygian / Mixolydian), norse (bowed drone, frame drum, horn calls,
  wind; Aeolian / minor pentatonic), egyptian (oud, ney, doum-tek; Hijaz / Phrygian), japanese
  (koto, shakuhachi, singing bowl; In / Hirajoshi), celtic (harp, low whistle, bodhran; Dorian /
  Mixolydian). The seed picks scale, patterns and melody, so every run is a new tune. Melodies
  play in alternate phrases and the mix is low-passed near 3.2 kHz to leave room for the voice;
  circular reverb keeps the loop seamless. `make_ambience.py` and the lore default are unchanged.
- Studio: the Music section's style list is the mythologies; the video's mythology is detected
  from its idea, script and backlog row (Pandora → Greek, Kumbhakarna → Hindu). Approving the
  storyboard makes a default tune and puts it in use (niches with background music only);
  **Regenerate** makes a new one and uses it; **Make one to compare** does not. The chosen style is
  kept in `status.json → music.style`. Run voice waits while a tune is being made.
- Checked: all six styles generate (8-46 s each), peak -3 dBFS, no clicks at the loop point, even
  level; flute breath and Japanese gaps tuned after looking at spectrograms. Scratch-copy test of
  the default tune, regenerate, compare and the voice guard; scratch files removed.
- Pandora: a default Greek tune was made and put in use (`music-greek-auto-s4381-60s.wav`); voice and
  preview must run again. Not judged by ear yet: the owner listens and keeps or regenerates.

## 7s. Render failures fixed: "No frame found at position" and the locked preview (2026-11-23, owner asked)
- Cause 1: the lore intro and outro clips had one keyframe each (frame 0 of 121 / 150). Remotion
  reads overlay videos frame by frame from 7 tabs at once and, with no keyframes to seek to, failed
  at random. Proof: rendering the intro stretch at concurrency 14 failed 1 run in 5 with the
  original clip and 0 in 6 with an all-keyframe copy.
- Fix: `scripts/video/make_seekable.mjs` re-encodes a clip so every frame is a keyframe (Remotion's
  bundled ffmpeg, libx264 CRF 14, audio copied, same frames, size and duration) and keeps the
  original in `originals/`. Run on `niches/lore/video/intro.mp4` and `outro.mp4` (originals in
  `niches/lore/video/originals/`); the asset copies in pandora, kumbhakarna-loyalty and
  kumbhakarna-pipeline-test were refreshed. `scripts/lib.mjs` gained `mp4Keyframes`/`seekProblem`
  (reads the MP4 sample tables); `check-niche` and `validate-storyboard` now refuse overlay clips
  without keyframes throughout, so a render can't start with one.
- Cause 2 (seen on the next render: all 1557 frames done, then "EPERM ... rename"): Studio's media
  server streamed the old preview to a paused player and kept the file open, so Windows refused to
  replace it. Fix: `/media` now reads at most 2 MB per request into memory and closes the file at
  once (verified: a file can be replaced while a slow client is reading it; the preview plays and
  seeks). Studio also retries the final rename for up to a minute if another program holds the
  file, instead of losing the render.
- Pandora's preview from that render was saved (51.9 s, Greek tune, new clips) and waits for review.
  Note: the storyboard's music was set back to the niche default at 22:53 (button click) after the
  voice run had read it, so the current voice uses the Greek tune but the next voice run would not.

## 7t. Credit usage tab (2026-11-23, owner asked)
- `docs/credits-ledger.json`: every recorded spend, each with its source. Seeded from the notes
  (art-notes, sheet notes, experiment notes) and from Studio's job list; Studio appends every Claude
  run (US dollars, the API-equivalent cost Claude Code reports) and every art run (credits, from the
  OpenArt balance before and after).
- Studio > Settings > **Credit usage**: a dropdown per lore video (grouped by niche), tests and
  experiments, or all; tiles for credits used, balance and Claude usage; bars by video / kind of art
  and by stage; the entries table. The top-bar balance links there.
- Where the credits went (Starter plan, 4,000 from 2026-11-21, balance 2,899): Ramayana AI video
  test 497 (incl. its start frame), The Brother Who Was Awake 326, Why Pandora Opened the Jar 208,
  Rama sheets 54 (plus 10 on the Free plan), = 1,085 recorded of 1,101 used; **16 credits have no
  record** (between the Kumbhakarna art, balance 3,123 expected, and the Pandora art run, 3,107 read).
  Free plan: 20 (Gilded pilot 10, Rama body sheet 10). Claude usage from Studio runs: $10.66, all Pandora.

## 7u. Catchy thumbnail text (2026-11-23, owner asked)
- Owner's rule: thumbnail text is 2-4 famous, searchable words (the myth's popular name or object)
  that make people curious; the video delivers the twist. Written into `/publish` (step 6) with
  good and bad examples; Studio's Remake thumbnails form shows the same hint.
- Pandora: thumbnails remade as `PANDORA'S|*BOX*` on scene-5-jar (no name label); the old
  "IT WASN'T CURIOSITY" pair kept in `FinalCut/12-pandora/old/`. The alternative title that matched
  the old angle now reads "Why did Pandora open the box?". Kit approval cleared (files changed).

## 7v. Review after two videos: fixes and tidy-up (2026-11-24, owner asked)
Owner asked for a review of the app after videos #11 and #12, then "fix them in this order".
1. **Lore sources:** `accuracy.acceptableSources` now lists Indian, Greek, Norse and Egyptian
   primary texts (Pandora had used Hesiod while the config listed only Indian texts). niche.md,
   script-guide and backlog updated. check-niche OK.
2. **Speaking rate:** `format.wordsPerSecond` 2.3 → 2.4. Measured 2.37 (Kumbhakarna) and 2.53
   (Pandora), but the estimate also counts scene padding, so 2.53 would underestimate; at 2.4 both
   estimate ~53 s against 54.1 s / 51.9 s actual.
3. **Studio, hook vs narration:** the script reader proposes a fix when the narration doesn't open
   with the chosen hook (`hookFix` in `ui/server/files.mjs`: swaps the old hook, else the first
   line); the Script tab shows before/after and **Put hook N at the start**. Saved through the
   normal section editor. (Pandora: an edited hook failed check-script and cost a $1.34 redraft.)
4. **Voice report (pipeline change):** `scripts/voice/align.py` matches possessives (Zeus's /
   Zeus' / Zeus) and marks small differences in lower-case words as `(minor)` (price/prize,
   opened/open); `make_voice.py` counts only the rest as "Words to check". Capitalised words
   (names) are always counted. Unit-tested; existing voice reports not regenerated.
5. **Bookkeeping:** Studio no longer marks Remotion Studio "failed" when Pipeline Studio closes
   (now "cancelled", with an end time; the old record is repaired on next start). The 16 credits
   with no record: the OpenArt library for 22-23 Nov holds only the 15 recorded images, so the
   ledger has an entry labelled "Unexplained"; the ledger now reconciles to 2,899.
6. **Claude model per stage:** all 11 Studio runs had used Opus 5.5. Studio now passes `--model`:
   Opus 5.5 for draft and art, Sonnet 5.5 for storyboard and kit (Settings > General to change).
   Logs showed ~70% of the $1.95 storyboard change run was re-caching the earlier ~100k-token
   conversation. Guide: `docs/pipeline-flow.md` "Which Claude model where".
7. **Music under speech (pipeline change):** `renderer/src/music.ts`; music stays at
   `musicVolume` under speech (captions + intro/outro clip scenes) and rises to
   `audio.musicGapVolume` (default 1.6x, about +4 dB) in pauses of 0.9 s or more, with 0.4 s / 0.25 s
   ramps. Schema and types updated. Audio-only test of Pandora
   (`out/experiments/pandora-music-duck-test.wav`): pauses +2 to +4 dB; speech (-24.2 dB) and outro
   (-23.3 dB) unchanged from the approved preview. Finished videos not re-rendered.
8. **Results:** Final & Kit tab has **Record results** after upload (views, average % viewed,
   likes, comments, subs gained, notes, per platform) → `status.json → results` (schema updated).
9. **Backlog:** sheets we can reuse (Kumbhakarna, Ravana, Pandora, Zeus); Prometheus pairs with Pandora.
10. **Render folder:** seven asset folders (test, experiment and the uploaded Kumbhakarna, 123 MB)
    moved from `renderer/public/assets/` to `archive/renderer-assets/` (README there says how to
    bring one back; `.gitignore` covers the media). Only `pandora/` (82 MB) remains. Pandora validates.
11. **Board:** `text-file-editor` archived (demo and Hanuman were already).
12. **Docs:** `pipeline-flow.md` is the one manual (v1.1: model guide, pre-publish checklist,
    lessons, decided-against list, current "Where we are"). Playbook, v2 guide and the v1.0
    flowchart moved to `docs/archive/` with banners; references updated.
13. Experimental renderer code left in place on purpose.
Code review of these changes (10 findings), all fixed the same day:
- Hook fix replaces only the opening sentence(s) (as many as the chosen hook has), never a whole
  one-line narration; an old hook counts as the opener only if it ends on a sentence boundary.
- Music: `loopVolumeCurveBehavior="extend"`, so ducking and fades stay on the video's clock when
  a track loops; the speech spans memo depends on captions and scenes.
- Voice report: meaning flips (never/ever, can/can't, could/couldn't, not/no, able/unable) are
  never "minor"; the similarity rule only applies to same-length words; contractions (it's,
  that's, let's) keep their "s", so a dropped "is" is still flagged.
- Studio: queued jobs left at a restart become "Not started" (cancelled), not failed; model
  settings refuse prototype keys and fall back to the default for an unknown stored model;
  changing a video's music clears `musicGapVolume`, which the storyboard approval hash now also
  leaves out (Pandora's approval still matches); results refuse impossible, pre-upload or
  future dates and treat a null % as empty.
Checks: check-niche lore OK; check-script Kumbhakarna and Pandora OK; validate-storyboard Pandora
OK; renderer and Studio typecheck OK; Studio build OK; Python compiles. Studio must be restarted to load the server
changes (its window: close, then `start-studio.bat`; it rebuilds the UI itself).

## 7w. Bringing paintings to life: ripple, then AI clips (2026-11-24, owner asked)
- **Ripple** (owner: "no considerable improvement"): optional `ripple` on `painting` (masked
  flowing-noise displacement in the shader); masks from `scripts/art/make_mask.py` (shapes in
  `art/videos/<slug>/<name>.mask.json`, limited to cool or far pixels). Kept as an optional touch.
  Test: `out/experiments/ripple-test-v1.mp4`.
- **AI clip test**: PixVerse V6 image2video, 720p, 5 s, no audio, 70 credits, from Pandora's
  `scene-2-price.png`. Owner: "that looks fab!" Notes: `experiments/painting-test/image2video-test.md`.
- **Built**: `clip` visual type (schema, niche schema, `renderer/src/clips/Clip.tsx`, runs and
  crossfades shared with paintings, title component shared), validator checks (file, keyframes,
  `clipSec`, long-hold warning), `scripts/art/fetch_clip.mjs`, `/art` step 8, `/storyboard` notes,
  `clip` in the lore niche's visual types. Owner's choices: first use in the next new video
  (Pandora stays as approved), 720p default. Test render `out/experiments/clip-test-v1.mp4`.
- **Studio** (owner asked): Art tab "AI clips" panel (tick approved paintings, **Make AI clips
  (Claude)** with a credit confirm at 70 each; per clip: watch, frame sheet, Approve / Unapprove /
  Set aside to `clips/old/`); clip approvals in `gates.art.clips` (status schema); the art set and
  the board's art stage need every clip approved; storyboard approval refused while a scene uses
  an unapproved clip; Storyboard tab: clip thumbnails (play on hover), "clip not approved" badge,
  clip picker + fit in the scene editor (server reads `clipSec` from the file and drops the other
  type's fields on a type change); headless `/art`: `generate_video` and
  `fetch_clip.mjs * <slug> clip-*`. `fetch_clip.mjs` now writes `<name>-frames.jpg` (and
  `--frames <slug> <name>` makes one for an older clip). Also fixed: ripple mask files were
  counted as paintings (`scene-*.mask-preview.jpg`) and as missing depth maps.
- The test clip moved out of Pandora's art (owner: Pandora stays as is) to
  `experiments/painting-test/clips/`; asset copy in `archive/renderer-assets/clip-test/`.
Checks: renderer typecheck OK; check-niche lore OK; validate-storyboard Pandora OK, clip and
ripple tests OK.

## 7x. OpenArt balance always current in Studio (2026-11-24, owner asked)
- Studio reads the balance from OpenArt when it starts, a few seconds after every job ends (jobs
  that end close together share one check), when an art credit dialog opens, and on the ↻ button.
  `ui/server/openart.mjs` runs a headless `claude -p` on Haiku whose only tool is
  `openart_account_get` (read-only). It takes about 8 s and costs under $0.01. It keeps only the
  balance and the plan name, not the account details the tool also returns.
- `ui/state/credits.json` now has `checkedAt` (exact time) and `plan`. The top bar, Settings and
  Credit usage show the time of the last check, "checking…" while one runs, and "check failed"
  with the reason if OpenArt can't be reached; the last balance read stays visible. New values
  arrive live (SSE `credits` event); a page that reconnects after a restart reloads them.
- Setting: Settings > OpenArt credits > "Read the balance from OpenArt when Studio starts and after
  every job" (on by default). The ↻ button works even when it is off.
- The checks' Claude cost goes in the ledger as one "Balance checks" entry per day.
- First check: 2,829 (the stored 2,899 was from before today's 70-credit image-to-video test).
  Credit usage now reconciles exactly: 4,000 − 2,829 = 1,171 used, 1,171 recorded.

## 7y. Lore settings, library tunes, stale-token fix, up to 10 paintings (2026-11-24, owner asked)
- Owner changed `niches/lore/config.json`: `maxSec` 59 → 70, voice speed 1.15 → 1.2, intro and outro
  pauses 0.5 → 0.4 s. `niche.md`, `script-guide.md` and `pipeline-flow.md` follow (word budget
  90-135; check-script reaches 70 s at about 135-140 words). Open: the intro/outro voice clips are
  still at 1.15; `wordsPerSecond` 2.4 was measured at 1.15; Pandora's storyboard (1.15) now fails
  validate on the tts speed, which only matters if it is re-rendered.
- Studio Library > Music lists each video's own tunes (`music-*.wav` in its assets or the archive),
  marked "used in the video" or "other take".
- A tab opened before a Studio restart held an old write token ("write refused: missing or wrong
  token"). The page now fetches the current token (`GET /api/token`, same checks as loading the
  page) and retries once.
- Paintings per video: up to 10 (`format.maxPaintings` in the lore config).

## 7z. Plan before paint: storyboard plan → art → fill (2026-11-24, owner asked; pipeline change approved)
- Problem: `/art` decided the number of paintings by itself (its own beat list, never approved), and
  the storyboard was fitted around whatever was painted.
- New order: `/storyboard` makes the **plan** (scenes; each painting a placeholder with
  `visual.plan`: id `<N>-<beat>`, brief, figures, clip candidate), the owner approves it, `/art`
  paints exactly the plan as `scene-<id>.png`, then `/storyboard fill` puts the approved paintings
  and clips in (depth maps, camera). No new gate: the preview judges the fill.
- Schema: `painting` and `clip` accept `plan`; `src` (and `clipSec`) may be missing when `plan` is
  there. Niche config: `format.maxPaintings`. Renderer: a planned painting draws a placeholder
  card (Remotion Studio can open a plan); renders refuse plans through the validator.
- `validate-storyboard.mjs --plan` allows placeholders and checks the plan (same id = same brief,
  ≤ `maxPaintings`, clip candidates ≤ 3, seconds per painting); without `--plan` a placeholder is an
  error. Shared helpers `planOf` and `isPlaceholder` in `scripts/lib.mjs`.
- Approval: for planned scenes the storyboard hash covers only the plan and the on-screen text, so
  filling in keeps the approval and editing a brief needs it again. Storyboards without a plan hash
  exactly as before (Pandora and Kumbhakarna approvals unchanged, checked).
- Studio:
  - board order storyboard → art → **fill** (new stage, Art column) → sound;
  - art waits for the approved plan, and the art set approval needs every planned painting;
  - fill goes out of date when a newer approved repaint exists;
  - voice is refused while placeholders remain;
  - new **Fill storyboard** Claude stage (Sonnet by default) with the copy-art/depth tools; the plan
    run no longer has them;
  - Planned paintings table on the Storyboard and Art tabs; brief editing; the credit dialog counts
    from the plan; Storyboard tab before Art.
- Skills: `/storyboard` (plan and fill modes), `/art` (paints the plan), `/draft` and `/produce` next
  steps. Docs: CLAUDE.md, `pipeline-flow.md` v1.2, `art/README.md`, `niche.md`.
- Arachne (still an idea) is the first video made this way.
- Tunes only on request (owner, same day): approving a storyboard no longer makes a "default tune"
  (that was part of 7r; it ran for Arachne's plan approval and put `music-greek-auto-s1593-60s.wav`
  in use). A video's own tune is made only by the Sound tab's **Generate tune** / Regenerate /
  Make one to compare; until then the niche default plays.
- Edit any image (owner, same day): an **Edit** button beside Approve on every character sheet and
  scene painting. Claude makes one new version from that image (image2image, `resource:<id>`),
  changing only what the owner wrote, saved as the next `-vN`. It is a new art run mode, "edit",
  which continues the art session but never reruns the skill. **Request art changes** now uses the
  same mode; it used to rerun `/art` with a credit dialog pre-filled for the whole plan. The credit
  dialog has an "Edits" line (about 30 credits each; Claude checks the exact price first). Sheet
  approvals now record the approved version, so an edited sheet (`-v2`) needs approving again (the
  status schema allows the file name; the first try failed with "must be equal to one of the allowed
  values" until it did). After an edit run, the earlier versions of every image it changed move to
  `old/` (sheets: `art/characters/<name>/old/`, paintings: `art/videos/<slug>/old/`); Athena's v1 moved there.

## 7z2. Character sheet + wardrobe, scenes from kit cards (2026-11-24, owner asked; pipeline change approved)
- Problem: one sheet per character in one outfit; the model copied it into every scene (Athena's helmet,
  aegis and shuttle everywhere).
- Approach: a neutral character sheet (face and body) plus a wardrobe sheet (items only, no person). The
  plan's `wear` lists the items per painting. The art run glues the sheet and only those items into a kit card
  (`kit_card.py`), uploads it to OpenArt and uses it as that figure's single reference. Prices checked: each
  extra reference adds 14 credits (24/38/52/66 for 1-4), so separate cutouts were ruled out; a kit card
  plus a sheet priced at 33.
- Test (owner approved, 120 credits): Athena neutral sheet v3 (34), wardrobe (20, 9 items cut into 10
  pieces), Arachne scenes 1 and 6 repainted from kit cards (33 each). She wore exactly the items on the card.
  The owner approved both and set the originals aside. Notes in `art/videos/arachne/art-notes.md`.
- Built:
  - schema `plan.wear`;
  - `lib.mjs` `wardrobeOf`/`itemsToMake`/`characterFolder`;
  - validator: a wear figure must be in `figures`; the OK line lists "wardrobe items to make";
  - tools: `ui/tools/cut_wardrobe.py`, `kit_card.py`, `studio-tool` `name-items` / `upload` /
    `save-image --sub wardrobe`;
  - Studio:
    - character cards show the wardrobe (items with descriptions), **Approve wardrobe** and **Edit**;
    - `gates.art.wardrobes`;
    - "Wears" column in Planned paintings;
    - credit dialog "Wardrobe sheets" (and two references corrected to 38);
    - Library shows wardrobes;
    - the art run has the cut/kit/upload tools;
    - edits of a wardrobe archive its earlier version;
  - skills `/art` (step 4 sheets + wardrobes, step 6 kit cards) and `/storyboard` (plan `wear`);
    `prompt-templates.md` 1a, 1b and the kit-card figure line; `art/README.md`; `pipeline-flow.md` v1.3.
- From the next video on. Older characters keep their single sheet until a video dresses them.

## 7z3. A straight Art tab, and why Fill did nothing (2026-11-24, owner asked)
- **Fill did nothing:** its run was refused both shell commands. It ran `cd /c/projects/Z_pipeline; node ...`
  in Bash (a `cd` prefix and chained commands never match the allowed patterns), then the same command in
  PowerShell, and gave up. Fix: every Studio run's preamble now says one Bash command per call from the
  project root, no `cd`, nothing chained (retry alone if refused). Fill's instructions list the exact
  commands.
- **Storyboard tab:** the story breakdown table only (narration, planned painting, on-screen text, seconds;
  camera column after Fill). The Planned paintings table moved to Art; no Fill there.
- **Art tab, six boxes:**
  1. character sheets (what's missing + Generate all);
  2. planned paintings (Generate all);
  3. scene paintings;
  4. AI clips (a row per approved painting with its motion brief `plan.animate`, Edit brief, Generate
     selected / all);
  5. scene videos (Approve / Edit / Set aside);
  6. fill (checklist, Approve art set, Fill storyboard).

  Removed: Run art, Continue, Request art changes.
- Each Generate is a focused art run (modes `sheets` / `paintings` / `clips` in `ui/server/claude.mjs`)
  that does one part of `/art` and stops. It is refused with the reason when it can't run yet; the check
  is `artReadiness()` in `ui/server/files.mjs`. Clip edits make `-v2` and archive the earlier clip.
- `plan.animate` (schema, optional) is left out of the storyboard hash, so clip briefs can be edited
  without re-approving the plan.
- Fill tested by the owner after the fix: it filled all 14 Arachne scenes (eight paintings, depth maps,
  camera moves, three approved clips) and the storyboard validates.
- Clip briefs always shown (owner, same day): a "briefs" Claude stage (Sonnet, a few cents) writes
  `plan.animate` for paintings that lack one. It starts on its own after the plan or a painting is approved,
  or from **Write briefs** on the AI clips box. The clip run turns each brief into a detailed
  image-to-video prompt and logs it. Arachne's eight briefs were written in chat and saved through
  Studio (plan approval kept).

## 7z4. Claude costs: the meter fixed, art runs made cheaper (2026-11-24, owner asked)
- **Meter bug:** a resumed Claude session reports its running total, and Studio recorded that as each run's
  cost. Example: "generate clips (1)" showed $6.65, but its own cost was $0.27 (6.65 - 6.38 from the
  session's previous run).
- **Fix:** the job now stores `sessionTotal` and `costUsd` = total minus the session's previous total
  (`priorSessionTotal` in `ui/server/claude.mjs`).
- **History corrected:** 7 runs, $21.70 recorded vs $7.03 real (four Pandora change runs, three Arachne art
  runs). Ledger entries carry a `note`. Backups of the old files are in the session scratchpad.
- **Where the real money went:** the 3-clip run ($3.71) carried a ~240k-token art conversation and re-read
  it on each of ~39 steps, mostly polling OpenArt, on Opus.
- **Changes:**
  - Generate and Edit runs start fresh (no resume of the long art session);
  - clips and edits use a new model setting "Art: clips and edits" (Sonnet by default);
  - clip runs submit all clips first and pause with `studio-tool wait 100` between rounds of status checks.
  - Expected: a clip run well under $1. To be measured on the next runs.

## 7z5. Intro cut at its scene, longer pause before the outro (2026-11-24, owner asked after the Arachne preview)
- **Intro:** the question-mark video (5.0 s) ran on under the hook, so scene 1 showed only for a moment
  after it. New bookend option `videoEndsWithScene` (niche-config schema). `make_voice.py` cuts the intro
  overlay at the end of the intro scene and gives it `fadeOutSec` 0.3; the renderer fades it out
  (`Fading` in `renderer/src/Video.tsx`; overlay schema `fadeOutSec`). On in the lore config.
- **Outro:** `pauseBeforeSec` 0.4 -> 1.0 in the lore config (the gap after the last word was 0.57 s).
- Applies on the next voice run; Arachne needs Run voice + Render preview again.

- Blocked commands (owner asked what the "Refused" lines were, 2026-11-24): ten across all runs. Causes were
  PowerShell forms, `cat|sed|head` or `node -e` to read files, `ffprobe` for the video's length, an edit to
  `art/prompt-templates.md`, and a helper script; all were refused by design, and the runs carried on. The
  preamble now names Read/Glob/Grep for reading. The kit run is told where the video length is (voiced
  storyboard / voice report). Studio shows the list as a folded "N commands blocked" note instead of a
  warning box.


## 7z6. One clean pipeline manual (2026-11-25, owner asked)
- `docs/pipeline-flow.md` rewritten as v2.0 from the patched v1.3. The flow is plan-first, with the six-box
  Art tab, wardrobes and kit cards, fill, the Studio cost meter, the model table, current prices and the
  current state of #11-13.
- The same content as a one-page private Artifact: https://claude.ai/artifact/JxcEPvBc2SqvB8RBHquQks
  (keep it in step when the manual changes).

## 7z7. Other AI art tools compared; staying on OpenArt (2026-11-25, owner asked)
- **Decision:** keep OpenArt. The pipeline (Studio, art runs, `fetch_clip.mjs`, the credits ledger) is
  built on it, and nothing else is cheaper for what we make (GPT Image 2.5 paintings, PixVerse V6 clips).
- **Live quotes, 2026-11-25** (9:16; clips 5 s 720p). Dollars use plan price / plan credits: OpenArt
  Starter $14 / 4,000 (~$0.0035 a credit), Dreamina Basic $15 / 1,575 (~$0.0095), Artlist AI Starter
  $19.99 / 16,500 (~$0.0012). The Dreamina and Artlist plan prices come from public pages, not the accounts.

  | Job | OpenArt | Dreamina | Artlist |
  |---|---|---|---|
  | GPT Image 2.5 Flare, 2K medium, text-to-image | 10 cr ≈ $0.035 | members only | 90 cr ≈ $0.11 |
  | Same, image-to-image with 1 / 2 refs (our paintings) | 24 / 38 cr | members only | not quoted (needs an upload) |
  | Seedream 4.5, 2K | 15 cr ≈ $0.05 | 6 cr ≈ $0.06 | 100 cr ≈ $0.12 |
  | PixVerse V6 (our clips) | 70 cr ≈ $0.25 | not offered | not offered |
  | Seedance 2.0 Mini | 200 cr ≈ $0.70 | ~25 cr ≈ $0.24* | 600 cr ≈ $0.73 |
  | Seedance 2.0 Fast | 350 cr ≈ $1.23 | ~40 cr ≈ $0.38* | 1,250 cr ≈ $1.52 |
  | Seedance 2.0 | 400 cr ≈ $1.40 | ~85 cr ≈ $0.81* | 1,500 cr ≈ $1.82 |
  | Cheapest other clip | (PixVerse above) | (Seedance Mini) | Grok Imagine 1.5 Lite 375 cr ≈ $0.45 |

  *Dreamina's free account refused to quote its video models; these figures come from its published rates
  (17 / 8 / 5 credits a second).
- **Others looked at:** fal.ai is pay per use with no expiring credits (PixVerse V6 $0.045 a second ≈ $0.23
  a clip; Seedance 2.0 ≈ $0.30 a second); it would need a new pipeline script. Higgsfield's connector only
  reads (it cannot generate), and its published plan prices disagree between sources.
- **If we ever want Seedance-quality clips,** Dreamina was about half the price of anyone else.
- **Cleanup:** the Dreamina CLI and its Skill were installed project-locally for the test and then removed
  (sign-out, `tools/dreamina/`, `.claude/skills/dreamina-canvas-cli/`, `%APPDATA%\dreamina-canvas`). Its
  Skill told Claude to prefer Dreamina for all generation, so do not reinstall it without disabling that.
  No credits were spent on any service, so the ledger is unchanged.
- **Still open:** check the commercial-use terms of the OpenArt Starter plan (one source says Starter does
  not include them) before the channel is monetised.

## 7z8. Video page: the stage cards are the only navigation (2026-11-25, owner asked)
- The tab bar under the cards is gone; the cards switch the view. Order: **Overview**, Idea, Script, Names,
  **Scene Planning** (the storyboard plan: build, approve, rebuild), Art, **Storyboard** (fill: puts the
  approved paintings in, then validate, depth maps, camera, Remotion Studio), Sound, Preview, **Final Kit**.
- Final Kit covers Final, Kit and Uploaded (no separate Kit or Uploaded cards); its card shows the first of
  the three not done yet, e.g. "Kit · To do". Old `…/kit` and `…/uploaded` links open it.
- The fill run moved from the Art card (its box 6 is now "Approve the art set") to the Storyboard card.
- Only the video page labels changed; stage keys, the board columns and status files are as before.
  Hints that said "… tab" now say "… card".

## 7z7. Lore dossier before the script (2026-11-25, owner's idea; pipeline change approved)
- **New first step:** `/research` (Studio: Lore card, **Research the lore**, Opus with web search) writes
  `ideas/<niche>/<slug>.sources.md`. It holds sources `[S#]` with translation and link, the whole story in
  the source's order with citations and short quotes, versions, believed-vs-sources, what the text says about
  the characters, and what is not in the sources. Checked by `scripts/check-dossier.mjs`, approved by the
  owner (`gates.sources`).
- **Script:** `/draft` writes only from the approved dossier: no web tools, Sonnet by default (Settings
  "Draft script (from the lore)"), Sources lines cite `[S#]`. `check-script` errors on an unknown id.
  The script gate records the dossier hash as `basis`, so a later dossier change marks the script out of date.
- **Other stages:** the art run's character research, the storyboard briefs and the kit's "complete lore"
  read the dossier.
- **Board:** a new "Lore" stage and column between Idea and Script. Videos made before dossiers show it as
  skipped (#11-13 unchanged, checked).
- Tested without credits: the dossier and script checks on sample files; on a throwaway idea, the Lore →
  Script states and the run rules (draft refused without an approved dossier; with one, no web tools and
  Sonnet). Test files removed.

- Uploaded page (owner, 2026-11-25): the board no longer has an Uploaded column. A top-bar **Uploaded** page
  (next to Jobs) lists every uploaded video: thumbnail, number, title (opens its Final Kit), date and days
  since, the length of the final MP4, YouTube and Instagram links with the latest recorded results (or when
  to record them), and the final file (`uploadedVideos()` in `ui/server/board.mjs`, `GET /api/uploaded`).

## 7z8. Local source library for lore research (2026-11-25, owner's idea; plan approved)
- `sources/`: public-domain primary texts downloaded once and searched on this PC.
  - `catalog.json`: each work's translator, year, rights, origin, viewer link and ref scheme.
  - Per work: `raw.xml`, `passages.jsonl` (numbered passages), `meta.json`.
- **Tools:** `scripts/sources/fetch.mjs` (Perseus TEI reader; never overwrites, `--refresh` keeps the old
  copy), `search.mjs`, `show.mjs`; lib helpers `loadCatalog`, `readPassages`, `compareRef`, `refIndex`,
  `normalizeForQuote`.
- **Downloaded (all confirmed on Perseus, 7.6 MB):**
  - Ovid *Metamorphoses*, More 1922 (18,113 lines, More's English numbering);
  - Apollodorus, Frazer 1921 (209 sections; footnotes left out);
  - Hesiod *Theogony* and *Works and Days*, Evelyn-White 1914;
  - Homer *Iliad* (1924-25) and *Odyssey* (1919), Murray (Greek line numbers).

  The Perseus files state CC BY-SA 4.0, except Ovid's file, which states none; More's 1922 translation is
  public domain in the US.
- **Not added yet:** Project Gutenberg was down for maintenance (2026-11-25), so the Eddas, Ramayana,
  Mahabharata, Ramcharitmanas, Vishnu Purana and Budge are listed under `next` and need confirming there
  first. Their plain-text format needs a second reader in `fetch.mjs`.
- **Quotes:** a dossier source marked `(library: <id>)` has every quote checked word for word near the cited
  ref by `check-dossier` (punctuation and case ignored). A wrong word is an error; a quote cited at the wrong
  lines is an error that names the right line (tested: the boxwood shuttle quote at 6.219-220).
- **`/research`:** searches the library first and uses the web only for what it lacks. The Studio research run
  has `search.mjs` and `show.mjs`. Library › Sources lists the catalog with **Download** for missing works.

## 7z9. Source library: Indian, Egyptian and Norse works (2026-11-25, owner said "yes" to the alternatives)
Gutenberg's main site was down, so the works came through its official mirror (gutenberg.pglaf.org) and the
Wikisource API. The library now holds 13 works, 54,786 passages, 49 MB.
- **Project Gutenberg (mirror):**
  - Mahabharata, Ganguli (4 volumes, all 18 books, 21,521 passages; footnotes left out);
  - Valmiki's Rámáyan, Griffith (2,991; the cantos only);
  - Budge, *Legends of the Gods* (614);
  - Thorpe/Blackwell Eddas (2,028);
  - Anderson's Prose Edda (495).
- **Wikisource (parse API, rendered pages):**
  - Bellows' *Poetic Edda* 1923 (35 poems, 1,680 passages; his Introductory Notes left out, the manuscripts'
    prose kept);
  - Brodeur's *Prose Edda* 1916 (Prologue, Gylfaginning, Skáldskaparmál; 1,166 passages).
- **`fetch.mjs`:**
  - a plain-text reader (headings by regex per work, several volumes, stanzas, footnote markers);
  - a Wikisource reader (site header, page numbers and notes dropped; one page every 1.5 s, waits on 429);
  - `--rebuild` (re-read the saved download, no network) and `--dry`;
  - licence lines from the Gutenberg header and the Wikisource notice.
- **Fixes found while checking (all works rebuilt):**
  - Ovid's book 3 was labelled book 2 (the Perseus file says `subtype="BOOK"`), so 1,078 refs were doubled.
    Fixed. Every ref is now unique in every work (a repeated number becomes `33b`; prose between stanzas is
    `12p`).
  - Mahabharata books 8-11 and 16-18 number sections "1", not "SECTION I"; at first they were folded into
    other books.
  - Search and the quote check ignore accents ("Kumbhakarna" = Griffith's "Kumbhakarṇa").
  - `refIndex` prefers an exact ref.
- **Checked:** known passages found (the mistletoe 1.15.3 Anderson; Kumbhakarṇa slumbering 3.17.5 Griffith;
  Sekhet wading in blood 3.1.6 Budge; Völuspá 1.1). A scratch dossier passed three right quotes (`4.0p2`, an
  unaccented name, `2.33b`) and failed a wrong place (naming the right one) and a wrong word. The two real
  dossiers still pass.
- **Not added (Internet Archive scans only):**
  - Growse's Ramcharitmanas: OCR readable but with slips, so the quote check could pass a misspelt quote;
  - Wilson's Vishnu Purana: footnotes and garbled Sanskrit mixed into the text.

  Both are in `next` with the reason; the web stays their source.
- The Sleipnir dossier (approved) cites Anderson and Thorpe as web sources from before they were downloaded.
  It still passes; nothing was changed in it.

## 7z10. Music level set live on the Preview card (2026-11-25, owner asked)
The owner wanted to set the background music level while watching the preview, without rendering it again,
and the final to use that level.
- **What changed:**
  - `scripts/render.mjs --preview`: a video with music renders its preview without the music, then the music on
    its own as `out/<slug>-preview-music.wav`. That track uses blank pictures, no voice and no overlays, but the
    same scenes, captions and length, so it has the final's ducking and fades. It takes about 20 s. It is
    rendered at a reference level (0.5, or lower when the gap lift needs room), so Studio only turns it down.
    `out/<slug>-preview.json` records the track, its level, and the voiced storyboard's hash without the
    music level.
  - Studio Preview card:
    - plays the track in step with the video (play, pause, seek, speed, mute, volume; drift over 0.12 s corrected);
    - a **Music level** slider (0 to 0.5) is heard at once, and **Reset** returns to the saved level;
    - **Save level for the final** (or **Approve at music level x**) writes `audio.musicVolume` (and a set
      `musicGapVolume`, scaled the same) to the storyboard, then the voiced storyboard. Writing it in that
      order keeps the voice run from looking out of date.
    - Saving a different level clears the preview approval. Render final stays disabled while the slider is
      unsaved, and saving is refused while a job runs for the video.
  - Preview checks: `previewCurrent` compares that hash, so a saved level does not make the preview stale.
    Approvals store the same hash and the level (`gates.preview.musicVolume` in the status schema). Older
    approvals (whole-file hash) and older previews (no `.json`, mtime check) still work.
  - `make_voice.py` keeps a storyboard `audio.musicVolume` for the niche's default music too (it used to reset
    it to the niche's level).
  - Rules: CLAUDE.md, `docs/ui-app-design.md` (rule 5 and the edit table) and `docs/pipeline-flow.md` now name
    this as the one value Studio writes in a voiced storyboard.
- **Checked on a copy of Sleipnir (test slug, files removed after):**
  - the music-only render with blank pictures is sample-identical to one with the paintings (18 s instead of
    2 min 15 s);
  - the old full preview's audio equals the new preview's audio plus the track × 0.2 (fitted gain 0.203; what
    is left is −39 dB, AAC noise);
  - Studio's hash equals the render's, also after a level change.

  Typecheck, build and syntax checks OK; Studio restarted.
- **Not changed:** the Music card's own volume control (it still asks for a voice run). Previews made before
  this keep the music mixed in until rendered again. Opened outside Studio, the new preview file has no music.

## 7z11. Ending: last picture to outro, no flash, outro fades in (2026-11-26, owner: asked several times)
- **What was wrong** (frames from Sleipnir's preview):
  - the outro scene's own picture (the hook clip) crossfaded in during the pause before the sign-off, shown
    for about 0.6 s;
  - then the outro video cut in hard.

  Every video with an outro video had it, because the outro scene's picture shows only for that pause.
- **Fix (renderer, `Video.tsx`, every video):**
  - when a bookend video plays over the last `outro` scene, that scene's picture is not drawn;
  - the last story picture stays on through the pause. It is held, not re-timed, so the clip keeps its
    approved speed, and it no longer fades to black;
  - the outro video fades in over it in 0.5 s, from the sign-off voice.

  No storyboard or voice change; any re-render gets it.
- **Checked:** Sleipnir's ending rendered (frames 1650-1730). The broken-wall clip holds from 55.8 to 56.4 s,
  the outro fades in from 56.4 to 56.9 s, and there is no other picture between them. Renderer typecheck OK.
- **Studio's Claude runs** can't change code. They are now told never to claim, or cosmetically hide, a fix
  that needs a pipeline change; instead they start the Summary with "NOT FIXED (needs a pipeline change):".
  Studio restarted.
- Finals already made (Arachne, Pandora, Kumbhakarna) keep the old ending; a re-render makes a new version.

## 7z12. Intro and outro scenes have no picture (2026-11-26, owner)
The owner: "whenever adding intro and outro videos, do not add any scene preview in the storyboard. This was
causing the confusion for the renderer. It should be blank or be the intro/outro clip thumbnail."
- **Storyboard format:**
  - `schema/storyboard.schema.json`: `visual` is required only on scenes without `clip`;
  - `renderer/src/types.ts`: `visual` is optional;
  - `/storyboard` skill: intro/outro scenes get no visual, plan or painting; the intro no longer shares the
    hook's painting; fill leaves old ones untouched (removing them would clear the plan approval).
- **Validator:** warns when an intro/outro scene has a picture and its bookend has a video ("ignored; remove it
  in new storyboards"). Bookend scenes no longer count in a clip's run.
- **Renderer (`Video.tsx`):**
  - a bookend scene covered by its video is never drawn;
  - intro: the hook's picture appears, frozen on its first frame, under the intro video's fade-out, then plays
    from its start with the hook. Before, it ran unseen under the intro, slowed to cover both;
  - outro: as in 7z11. `SceneView` draws nothing for a scene without a visual.
- **Studio:**
  - the storyboard table shows the intro/outro video as the scene's thumbnail (hover plays it), with "the
    intro video plays here; no picture of its own", and no Edit button. An old picture there is flagged
    "ignored";
  - the server refuses picture edits on bookend scenes;
  - `nicheInfo.bookendVideos` lists the videos.
- **Checked:**
  - Sleipnir as is: 2 warnings, OK;
  - a copy without the bookend pictures: OK, no warnings;
  - frames of the copy: intro video to 1.7 s, fade to the hook clip's first frame by 2.0 s, the hook plays from
    there; outro as in 7z11;
  - renderer and Studio typecheck, build, Studio restarted.

  One intro test render hit the known random "No frame found at position" on intro.mp4 and passed on the
  retry.
- Existing storyboards (Sleipnir and older) keep their bookend pictures, which the renderer ignores.

## 8. Open decisions

1. **Kumbhakarna script** (`ideas/lore/kumbhakarna-loyalty.script.md`, draft, 54.4 s with the
   videos, under the 59 s limit, all names checked): **approved 2026-11-22**, uploaded 2026-11-23.
2. **Intro/outro video quality**: sources are low resolution (intro 480x864; outro picture about
   608x1080), so they look softer than the rest at 1080x1920. Re-export at 1080x1920 if possible.
3. **Pronunciations** (2026-11-22 fix after owner feedback): hyphenated respellings were read
   as separate stressed words ("RAA. WUN. NAA"), entries were never approved so the preview used
   none, and the CLI was too fiddly. Now: respellings become one word's phonemes with one stress;
   `/pronounce` skill plays a numbered compare.wav and approves the owner's pick. 2026-11-22: all 8 names in
   the Kumbhakarna script checked by the owner: Ravana "RAA-vun", Indrasana "in-DRAA-sun",
   Nidrasana "nid-RAA-sun", Kumbhakarna "KUMBH-karn", Brahma "BRUH-maa", Saraswati
   "suh-RUSS-vuh-tee", Indra "IN-druh", Rama as written. Rule added: Hindu/Sanskrit (any
   non-English) names are always checked before a voice step; tests are word only by default.
   Re-voiced test: 54.4 s, 0 words to check; preview `out/experiments/kumbhakarna-pipeline-test-preview.mp4`.
4. **Review `out/experiments/demo-v2.mp4`**: voice quality, caption timing and placement.
5. **Idea / research stage and QA pass**: idea backlog + script guide built (7n); QA is the pre-publish checklist in `docs/pipeline-flow.md`.
6. **To do (owner, 2026-12-21): automatic day-7 results.** No uploaded video has results logged (0 of 29), so the
   retention rules are untested against views. Plan: Studio pulls views and average view duration through the
   YouTube sign-in it already has for uploads, after the owner approves one more read-only scope (YouTube
   Analytics). Details: `docs/pipeline-flow.md` §5.
