> **Archived 2026-11-24.** Kept for history. The current manual is `docs/pipeline-flow.md`; its pre-publish checklist, lessons and "decided against" list came from here.

# Faceless video pipeline: findings, execution and workflow playbook

Last updated: 2026-11-20. Covers the work done on 2026-11-15 (Hanuman shorts and style research).
Companion files: `docs/project-status.md` (running status log), `docs/gilded-style-prompt.md`
(the master image prompt), `CLAUDE.md` (standing orders), `README.md` (setup).

---

## Contents

1. Summary
2. Scope and ground rules
3. Tool stack
4. The core pipeline (script to finished video)
5. Audio-first timing: how the voiceover drives the animation
6. What was built and tested (chronological)
7. Key findings and lessons
8. Recommended production workflow from here
9. Cost model
10. Rendering, checks and QA
11. Risks, rights and compliance
12. Open decisions and next steps
13. Appendix: file map, commands, compositions, outputs, glossary

---

## 1. Summary

**Goal.** Turn a niche idea into finished vertical shorts (1080x1920, 30 fps, 35-55 s) with no
on-camera presenter: narration, visuals, word-by-word captions. The first real subject is a
54-second Hanuman voiceover ("Why Hanuman is the symbol of devotion").

**What exists now.**

| Output | What it is | Status |
|---|---|---|
| `out/experiments/hanuman-2d-preview.mp4` | 55 s shadow-theatre animated short, all code, built from the voiceover | Preview approved by the owner ("looks amazing"); full-resolution final not yet rendered |
| `out/experiments/gilded-facet-pilot.mp4` | 5 s motion pilot, faceted "papercraft" style, all code | Reviewed: not the target look |
| `out/experiments/angular-facet-pilot.mp4` | 5 s motion pilot, angular planar style v2, all code | Reviewed: "slightly better but not what I want" |
| `renderer/public/assets/gilded-ai/hanuman-master.webp` | AI-generated master character image (OpenArt) in the target style | Strong match to the target style; carries an OpenArt watermark (Free plan) |

**The main finding.** Two problems sit behind "making it look like the reference":

1. **Character design quality** (shapes, proportions, charm). Hand-coding coordinates cannot
   reach the target look. An AI image model reached it on the first attempt.
2. **Motion, timing and finish** (lighting, blinks, sway, camera, captions, sync). Code
   (Remotion) is excellent at this, free to re-render, and exact to the word.

**The recommended workflow** is a hybrid: AI-generated stills for the character art, code for
the motion and edit, and AI video only for the two or three action moments a story depends on
(section 8).

---

## 2. Scope and ground rules

These come from `CLAUDE.md` and were followed throughout.

- **Personal project.** Not a Covenant House project. No CHI branding, templates, storage,
  GitHub org or email identity. Nothing from this project goes to CHI locations.
- **Everything stays in `c:\projects\Z_pipeline`.** Notes in `docs/`; no global memory, cheat
  sheet or glossary entries.
- **Local dependencies only.** Never `npm -g`, system pip or global installers.
  - Node packages: `renderer/node_modules`; npm cache `.cache/npm` (set in `renderer/.npmrc`)
  - Python: `.venv` (Python 3.13); pip cache `.cache/pip`
  - Models: Kokoro in `models/`; Whisper / Hugging Face cache in `.cache/huggingface`
- **Approval gates.** Never skip: script, storyboard, preview each wait for an explicit OK.
- **Facts.** No invented facts, stats, quotes, links or image paths. The lore niche requires
  sources; popular retellings are labelled as tradition.
- **Narration integrity.** Storyboard narration matches the approved script word for word.
  Never hand-edit `durationSec` or `captions` in a `.voiced` storyboard.
- **Assets.** Only own, licensed or royalty-free material. Never copy another creator's
  footage, wording or branding. Style inspiration is described in our own words.
- **Never delete or overwrite rendered videos.** Each new render gets a new name or `-vN`.
- **Pipeline code** (`renderer/src/`, `scripts/`, `schema/`) changes only when the owner asks
  for a pipeline change. New visual types are proposed before they are built.

---

## 3. Tool stack

### Installed and in use

| Tool | Version | Role | Where it lives | Cost |
|---|---|---|---|---|
| Node.js | 24.20.0 | Runs Remotion and the check scripts | System | Free |
| Remotion (`remotion`, `@remotion/cli`) | 4.0.539 | Video written as React components; renders MP4 with a bundled headless Chrome and FFmpeg | `renderer/node_modules` | Free for individuals and small teams; companies above its threshold need a licence |
| React / React DOM | 18.3.1 | UI layer Remotion uses | `renderer/node_modules` | Free |
| TypeScript | 5.6.3 | Type checking (`npm run typecheck`) | `renderer/node_modules` | Free |
| ajv | 8.17.1 | JSON-schema validation of storyboards and niche configs | `renderer/node_modules` | Free |
| `@remotion/noise` | 4.0.539 | Smooth, repeatable noise for organic motion (sway, flicker, head drift) | `renderer/node_modules` | Free |
| `@remotion/paths` | 4.0.539 | Shape morphing (`interpolatePath`) for eye and eyelid changes | `renderer/node_modules` | Free |
| `@remotion/three` + `three` + `@react-three/fiber` (+ `@types/three`) | 4.0.539 / 0.169.0 / 8.17.10 | 3D / WebGL inside Remotion: shaders, depth parallax, mesh warping | `renderer/node_modules` | Free. **Installed, not used yet** |
| Python | 3.13 (venv) | Voice and caption tools | `.venv` | Free |
| Kokoro TTS (`kokoro-onnx`) | 0.6.1, model v1.0 | Local text-to-speech voiceover (lore: `af_nicole` at speed 1.15, set in `niches/lore/config.json`) | `models/` (325 MB model + 28 MB voices) | Free |
| faster-whisper | 1.2.1, model `base.en` | Word-level timings from the voiceover | `.cache/huggingface` | Free |
| numpy, soundfile | 2.5.4, 0.14.0 | Loudness envelope from the voice file | `.venv` | Free |
| Cinzel font | (SIL OFL) | Title and caption font | `renderer/public/fonts/cinzel` | Free, licence included |

### External services

| Service | Use | Account state | Notes |
|---|---|---|---|
| OpenArt (connector) | AI images (10-44 credits) and AI video (50-600 credits per clip) | Free plan; 40 credits at start, **30 left** after one image | Free-plan output is watermarked |
| Higgsfield (connector) | Can import media; cannot generate | Not used | - |

### Considered but not adopted (yet)

| Tool | Why considered | Decision |
|---|---|---|
| HyperFrames | Second video engine in the setup guide | Skipped: conflicts with the single-storyboard design; Remotion covers it |
| Rive (`@remotion/rive`) | Rigged character acting | Needs hand-drawn, hand-rigged art in a visual editor; not "written in code" |
| Lottie (`@remotion/lottie`) | Ready-made animations | Needs After Effects for custom work |
| Spine | 2D skeletal animation | Paid licence, no Remotion package |
| Rhubarb Lip Sync | Mouth shapes from audio | Only needed if a character speaks on screen |
| Depth Anything (local model) | Depth map from one image, for parallax and relighting | **Planned** for the next test; check the licence of the exact model size first (some sizes are non-commercial) |
| Blender (portable, Python-scripted) | Full 3D toon-shaded production, full-body acting | Bigger project; worth it only once the channel is proven and a 3D model exists |
| yt-dlp | Downloading reference reels (setup guide) | Not used: downloading other people's reels generally breaks Instagram's terms |

---

## 4. The core pipeline (script to finished video)

One skill per stage. Each ends by waiting for the owner's approval.

| # | Stage | Command | Reads | Writes | Gate |
|---|---|---|---|---|---|
| 1 | Niche | `/new-niche <name>` | Interview | `niches/<name>/niche.md`, `style-sheet.md`, `config.json` | Owner approves the brief |
| 2 | Script | `/draft <niche> <idea>` | Niche files, opened sources | `ideas/<niche>/<slug>.script.md` (3 hooks + script + sources; no intro/outro lines; status `draft` -> `approved`) | **Script approval** |
| 2a | Voice test (optional, before approval) | test storyboard in `experiments/voice-test/<slug>/` + `make_voice.py` | Draft script | Test voice + report | Owner listens |
| 2b | Pronunciations (any time) | `scripts/voice/pronounce.py <niche> test / add / approve` | Names in the script | `niches/<niche>/pronunciations.json`, clips in `out/pronunciation/` | **Owner approves each one** |
| 3 | Storyboard | `/storyboard <script>` | Approved script, niche `bookends` | `storyboards/<slug>.storyboard.json` (intro scene, script scenes, pause scenes, outro scene) | **Storyboard approval** |
| 4 | Voice + captions | `/produce <storyboard>` | Storyboard, approved pronunciations, bookend clips | Voice WAVs in `renderer/public/assets/<slug>/`, `<slug>.voiced.storyboard.json`, `<slug>.voice-report.md` | Owner listens; flagged words checked |
| 5 | Preview | `npm run render -- <voiced> --preview` | Voiced storyboard | `out/<slug>-preview.mp4` (half resolution) | **Preview approval** |
| 6 | Final | `npm run render -- <voiced>` | Voiced storyboard | `FinalCut/<NN>-<name>/<slug>-vN.mp4` (never overwrites) | Owner publishes |

### Key files

- `niches/<name>/config.json`: rules code enforces (length 35-55 s, words per second, banned
  phrases, required sources, colours, voice, allowed visual types). `niche.md` and
  `style-sheet.md` are the human brief and must agree with it.
- `schema/storyboard.schema.json`, `schema/niche-config.schema.json`: the contracts.
- Visual types: `text`, `stat`, `bars`, `image`, `figure` (renderer-drawn character), `scene`
  (full-screen animated illustration). New types need a proposal first.
- `theme` and `audio.tts` are copied from the niche config, never improvised.

### Checks (run from the project root)

```
node scripts/check-niche.mjs <niche>
node scripts/check-script.mjs ideas/<niche>/<slug>.script.md
node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json
```

### Script stage details (free)

- Claude writes the script inside the Claude Code session (`/draft`); no separate AI service
  or API cost.
- Output: 3 hooks in different styles, the chosen one and why, narration that opens with that
  hook word for word, and a Sources list (required for `lore`).
- Target words: about `(target seconds - 0.45 x scenes) x wordsPerSecond`. For lore at 2.3
  words a second, 45-55 s is about 105-125 words.
- `check-script.mjs` enforces hook length, hook-opens-narration, estimated length, sentence
  length, banned phrases and sources. Status goes `draft` -> `approved` only after the owner's OK.

### Voice stage details (free, local)

- `scripts/voice/make_voice.py` reads `audio.tts` (copied from the niche config) and, per scene:
  1. speaks the narration with Kokoro (`scripts/voice/tts.py`, model in `models/`);
  2. sizes the scene to the audio: 0.12 s lead-in + speech + 0.30 s tail, minimum 1.2 s;
  3. runs faster-whisper `base.en` on CPU for word timings (`scripts/voice/align.py`). Captions
     always show the script's words; Whisper supplies only the timing and flags words it heard
     differently. If Whisper can't load, timings are estimated and the report says ESTIMATED.
- Then it joins the scene clips, normalises to about -1 dBFS and writes
  `renderer/public/assets/<slug>/voice.wav` (+ `scene-<id>.wav`),
  `storyboards/<slug>.voiced.storyboard.json` (real `durationSec`, `captions`) and
  `storyboards/<slug>.voice-report.md`. The original storyboard is never changed.
- The report prints the measured words per second and warns when it is more than 0.25 away
  from the niche's `wordsPerSecond`.
- Changing the voice or speed: edit `tts` in the niche's `config.json` (never the storyboard by
  hand). Hear options with `scripts/voice/sample_voices.py` or `make_voice.py --list-voices`.
- Pronunciation fixes do not touch the script. Respellings go in
  `niches/<niche>/pronunciations.json` via `/pronounce` or `scripts/voice/pronounce.py` (test
  versions in one compare.wav, listen, approve the pick). A respelling is turned into exact
  phonemes with one stress (hyphens split syllables, CAPITALS mark the stress, /…/ = raw phonemes). Only approved entries are spoken; captions keep the real spelling, and Whisper is not
  asked to flag a word that was respelled on purpose. The voice report lists the respellings used
  and any still in testing.
- Intro/outro: a niche's `bookends` (config.json) are fixed clips in `niches/<niche>/voice/`.
  Storyboard scenes with `"clip": "intro"` / `"outro"` play them with the configured pause
  (lore: 0.5 s each side, measured 0.5-0.6 s). Scripts leave those lines out; `check-script`
  adds their length to its estimate (lore: about 7.6 s).
- Intro/outro videos: each bookend may name an MP4 (`niches/<niche>/video/`). They are layered
  on the timeline (`overlays` in the voiced storyboard, written by make_voice.py), full-screen and
  cropped to fill 1080x1920. Lore: question-mark intro (5.0 s, silent) from 0 s, running under the
  hook; logo outro (5.0 s, its sound at 35%) under the sign-off. No captions over either.
- Current lore voice: Kokoro `af_nicole` at speed 1.15 (raised from 1.1 on 2026-11-21; expected
  about 2.4 words a second, to be confirmed by the first voiced test).
- Earlier reference, the Hanuman voiceover: Kokoro `am_michael`, 54.2 s, 2.84 words/second,
  138 words. One flag: "Chalisa" heard as "chalice".

---

## 5. Audio-first timing: how the voiceover drives the animation

Used for the shadow-theatre short; the same method applies to any code-animated short.

**Script:** `renderer/src/shorts/hanuman2d/analyze_audio.py`
**Run:** `.venv/Scripts/python.exe renderer/src/shorts/hanuman2d/analyze_audio.py`
**Output:** `renderer/src/shorts/hanuman2d/audio-data.json`

It reads only the voice file and produces:

1. **Word timings**: a fresh faster-whisper pass (`base.en`, word timestamps).
2. **Loudness envelope**: RMS per frame at 30 fps, smoothed and scaled 0..1
   (-50 dB maps to 0, -10 dB to 1). Used to make lamp light and glows react to the voice.
3. **Pauses**: silent runs of 0.35 s or longer (20 found), used to place cuts.

How the code uses it (`renderer/src/shorts/hanuman2d/kit.ts`):

- **Spelling fixes for display only:** Whisper wrote "Ceda" (Sita), "chalice" (Chalisa) and
  "40" (forty). A small map corrects captions; timings are untouched.
- **Zero-length word repair:** Whisper gave "devotion" a 0 s length; its start is moved to the
  end of the preceding pause.
- **Cue lookups:** `at("leaps")`, `at("hanuman", 3)` return the start time of a word (or its
  nth occurrence). Every action is keyed to a word, for example the leap starts on "leaps",
  the chest opens on "tore", and the lamp count reaches 40 by "praise".
- **Beats:** nine story beats, each starting on a named first word; each cut sits in the
  middle of the pause before that word.

**Lesson:** sentence detection alone is unreliable (it found 10 sentences, not 9, because
"His strength was never for himself." and "It was love..." are separate sentences). Name the
first word of each beat explicitly, and use explicit occurrence numbers for repeated words
("it", "love", "rama").

---

## 6. What was built and tested (chronological)

### 6.1 Earlier: bronze storyboard pipeline (before this session)

- `storyboards/hanuman-devotion.storyboard.json` (9 scenes) with the `scene` visual type and
  a jointed bronze Hanuman figure. Preview: `out/hanuman-devotion-preview.mp4`.
- Superseded by the request to build the short "solely based on the audio".

### 6.2 Shadow-theatre 2D short ("Hanuman2D")

**Request:** turn the Hanuman voiceover into a 2D animated short written entirely in code,
style chosen by Claude.

**Style chosen:** lamp-lit shadow theatre, inspired by South Indian leather shadow puppetry
(Tholu Bommalata), which traditionally tells the Ramayana. Translucent coloured puppets with
punched-hole ornaments, riveted joints and visible control rods, drawn in profile, on a
glowing cloth screen with a flickering oil lamp, a carved arch at the top and footlight lamps
along the bottom. All drawings original.

**Architecture** (`renderer/src/shorts/hanuman2d/`, composition `Hanuman2D`):

| File | Contents |
|---|---|
| `analyze_audio.py`, `audio-data.json` | Audio analysis (section 5) |
| `kit.ts` | Timing helpers, cue lookups, beats, easing, noise, 2D matrix maths |
| `Puppet.tsx` | Hanuman as a jointed puppet: forward kinematics (shoulders, elbows, hips, knees, waist, head, tail, eyes), 16 named poses with blending, mace, chest "doors" that open to a heart with two lamp flames |
| `Props.tsx` | Waves, rock, Lanka fort, herb mountain, Lakshmana, clouds, sun, oil lamps, banners on rods, devotees, halo, petals and embers |
| `Hanuman2D.tsx` | Stage (screen, flicker, lamp dips between beats, frame), the nine beats, captions (reuses `renderer/src/Captions.tsx`), audio |

**The nine beats:**

| # | Narration (start) | Visual |
|---|---|---|
| 1 | "Hanuman could cross an ocean..." | Hanuman on a rock by the sea; heart glows on "devotion" |
| 2 | "In the Ramayana..." | "Ramayana" banner, crouch, leap toward Lanka, flight with राम (Rama's name) floating ahead |
| 3 | "When Lakshmana falls wounded..." | Lakshmana lying wounded; herb mountain with question marks; lift and flight to the battlefield |
| 4 | "Asked what he wants in return..." | Kneeling before a radiant sun; bows on "keep serving" |
| 5 | "A popular story says..." | Doubting silhouettes; chest doors open; heart with two flames labelled RAMA and SITA |
| 6 | "That is why Hanuman..." | Meditation with halo and falling petals; "The Perfect Devotee" banner |
| 7 | "His strength was never for himself..." | Mace raised for "strength"; offers a lit lamp for "service" |
| 8 | "Today millions recite..." | Crowd for "millions"; "Hanuman Chalisa" banner; 40 lamps light as the count rises; Tuesday and Saturday banners |
| 9 | "The lesson is simple..." | Sun rises behind his head; blessing palm; "DEVOTION / strength with a purpose"; fade to black |

**Respectful depiction choices:** Rama and Sita appear as two lamp flames, not drawn figures.
The chest opening is shown as puppet doors and light, never graphic.

**Development loop:** typecheck, then render stills at about 20 key moments at one-third
scale, look at each, fix, re-render. Problems found and fixed this way:

- Beat detection off by one (10 sentences); later beats rendered the wrong scene.
- Cue lookups pointing at the wrong occurrence of repeated words.
- Leap arc too high (Hanuman left the frame); fixed with a lower arc and a camera that follows.
- राम clipped at the right edge, then overlapping the face; moved to float ahead of him.
- Mountain clipping the top arch during the flight; battlefield hidden behind captions.
- Lakshmana read as a grey blob; redrawn as a warrior lying on his back with a bow.
- Banners colliding with the arch; Tuesday/Saturday banners overlapping each other and the
  right edge; crowd clipped at the edge; final title colliding with the feet.

**Result:** `out/experiments/hanuman-2d-preview.mp4`, 540x960, 55.0 s (54.2 s voice + 0.8 s fade),
18.5 MB, H.264 + AAC, rendered in about 1.5 minutes. Owner verdict: "absolutely amazing".
**The full-resolution final has not been rendered yet** (needs the owner's OK).

### 6.3 Reference study: the Instagram reel

- Reel by the account "toaidanh_" (labelled an AI-generated profile), caption "THE HEART OF
  DEVOTION", credited to Seedance 2.5 on Dreamina (ByteDance's AI video model).
- Only the page text was read; the video itself was not downloaded or copied. The owner
  supplied three screenshots for style analysis.
- **Style name:** angular, planar-shaded 2D, also called faceted painterly or a stylised
  geometric look (the territory of Genndy Tartakovsky's angular character design, rendered
  with a painterly film finish).
- **Defining traits:** few large hard-edged planes; 2-3 tones per surface; designed shadow
  shapes; dry-brush texture with ragged edges; exaggerated proportions (huge jaw and muzzle,
  small features); muted sage and teal palette with gold accents; hard diagonal light shafts;
  16:9 letterboxed inside a vertical frame (wasting about 40% of a phone screen).
- **Boundary set:** adopt the general style; never their specific characters (blue-grey
  Hanuman with topknot, box muzzle, orange hoop earrings), shots or branding. Prompts never
  name the creator or the reel.

### 6.4 "Gilded Facet" v1 pilot (code)

**Own style definition:** cut-paper facets with soft layer shadows, paper grain, dusk indigo
with saffron and vermilion, warm oil-lamp light from below sweeping across the facets,
gold-leaf edges on lit planes, punched-dot ornaments, lotus halo, native 9:16.

**Technique** (`renderer/src/shorts/gilded/facet.ts`, `model.ts`, `GildedPilot.tsx`):

- A small 3D facet engine: the character is a set of named 3D points; the right half is
  defined and mirrored. Faces (polygons) get a normal (Newell's method), are rotated with the
  head (yaw, pitch, roll), projected with mild perspective and depth-sorted.
- Each facet's colour is computed every frame from a moving point light (the lamp), a soft
  warm key and a cool sky fill, so light genuinely travels across the planes.
- Expressions are vertex offsets blended by weight (serene, determined).
- Eyes: shapes and eyelids morph with `@remotion/paths`; blinks on a fixed schedule.
- Secondary motion with `@remotion/noise`: breathing, hair locks, earrings (pendulum),
  scarf, gaze, lamp flicker; dust motes in the light.

**Result:** `out/experiments/gilded-facet-pilot.mp4`, 1080x1920, 5 s, 5.9 MB, about 1.5 minutes to render.
**Verdict:** reads as low-poly papercraft, not the reference style.

### 6.5 Angular planar v2 pilot (code)

**Changes:** fewer, larger designed planes with pushed proportions (heavy brow shelf, deep-set
eyes, tall shield-shaped muzzle mask, puffed jaw); stepped 3-tone shading (`shade2` with soft
band steps); a directional key light sweeping upper-left to upper-right; cast-shadow shapes
under nose, brows and chin that move opposite the light; diagonal dry-brush SVG filter
(turbulence texture, multiply, slight edge displacement); a black graphic hair mass with
jagged ends; a pointed temple-arch niche.

**Result:** `out/experiments/angular-facet-pilot.mp4`, 1080x1920, 5 s, 4.2 MB.
**Verdict:** "slightly better but not what I want."

**Why code fell short:** the remaining gap is design and paint quality (rich variation inside
planes, hand-made brushwork, charming shapes and faces), not motion or lighting.

### 6.6 Framework and library research

| Option | What it adds | Verdict |
|---|---|---|
| Three.js via `@remotion/three` | Real 3D, toon shading in hard bands, custom shaders, deterministic rendering in Remotion | Strong for rendering and motion; needs good art or a 3D model as input |
| Custom GLSL shaders | Brush texture, oil-paint (Kuwahara) filter, edge wobble, light sweeps | Use for the painterly finish |
| Depth Anything (local) | Depth map from one image: parallax camera moves and relighting | Use with AI stills |
| Mesh warping in Three.js | Live2D-like deformation: breathing, hair and cloth sway, head tilts | Use with layered stills |
| Blender + Python | Full 3D toon production and full-body acting | Later, if the channel grows |
| Rive, Lottie, PixiJS, Spine | Vector/2D playback or rigging | Need hand-made art; do not solve the design problem |

**Conclusion:** libraries solve rendering and motion, not character design. Combine AI art
(design) with Three.js and Remotion (motion, timing, finish).

### 6.7 OpenArt AI image test

**Account checks (no credits spent):** Free plan, 40 credits. Image models cost 10-44 credits
per image at default settings; video 50-600 credits per clip; no video model affordable.
Prices change with settings: GPT Image 2.5 Flare at 9:16, 2K costs 10 credits at medium
quality but 35 at high; Seedream 5.5 at 9:16 costs 32 at 2K and 12 at 1K.

**Generation:** GPT Image 2.5 Flare, text-to-image, 9:16, 2K, medium quality, PNG, 1 image,
**10 credits**. History id `lKQtFOTPcYjJ4GWzJ78r`. Prompt in `docs/gilded-style-prompt.md`
(style described in our own words; no artist or creator names).

**Result:** 1296x2304 image saved to `renderer/public/assets/gilded-ai/hanuman-master.webp`.

- **Hit:** large flat planes like carved wood; visible dry-brush texture; warm upper-left key
  light with violet shadows; saffron skin; cream shield muzzle; stepped gold crown with rubies
  and side flares; tilak; ruby earrings; bead necklace with hexagonal pendant; red sash;
  temple arch.
- **Softer than asked:** jaw less exaggerated; eyes and brows read fairly human.
- **Blocker for publishing:** a large OpenArt watermark across the face (Free plan). It must
  not be removed or painted out; a clean version needs a plan that allows unwatermarked
  downloads.

Technical notes: the file is WebP. Remotion's bundled FFmpeg has no WebP decoder (and no
`select`/`volumedetect` filters), but Chrome (and therefore Remotion's `<Img>`) displays WebP
fine.

### 6.8 AI video generation (how it works)

**Modes:**

| Mode | Input | Output |
|---|---|---|
| Image to video | A start image (optionally an end image) | That picture comes to life, same framing |
| Element to video | An image as character reference | New footage of that character in a new scene or action |
| Text to video | A prompt | A clip from scratch; the character will not match ours |

**Per-clip settings** (from the model forms): motion prompt (what moves, camera); duration
(Seedance 2.5: 4-30 s; PixVerse V6: 1-15 s; default 5 s); resolution (360p to 4K; higher
costs more); optional generated audio (switch off; use our voiceover); optional end frame;
seed; count.

**Process:** asynchronous job, about 1-5 minutes, returns an MP4 to download into the project.

**Default prices per 5 s clip:** PixVerse V6 50, MiniMax H3 Max Turbo 75, Wan 3.0 100,
Veo 3.1 120, Kling 3 175, Seedance 2.5 300 (the reference reel's model), up to 600.

**Limits:** character and costume drift between clips; artefacts in hands and crowns; motion
cannot be forced onto an exact syllable; re-generations cost credits; free-plan output is
probably watermarked; platforms require AI disclosure.

---

## 7. Key findings and lessons

1. **The voiceover is the timeline.** Word-level timings plus a loudness envelope make every
   action land on its word and let light react to the voice. This works for any style.
2. **Design quality is the bottleneck, not tooling.** Two code pilots improved lighting and
   motion but could not produce the target character design. One AI image did.
3. **Code wins on control and cost.** Exact sync, deterministic re-renders, free iterations,
   reusable rigs (the puppet, the facet engine).
4. **AI wins on art quality.** Painterly finish, facial detail and charm, at 10-27 credits per
   image.
5. **AI video is the most expensive and least controllable layer.** Reserve it for the few
   action beats where nothing else works.
6. **Review stills before rendering video.** Rendering 15-20 one-third-scale stills at key
   moments caught every layout bug (clipping, overlaps, collisions with captions or the
   frame) cheaply.
7. **Name beats and cues explicitly.** Never rely on automatic sentence splitting or the first
   occurrence of a repeated word.
8. **Keep text out of platform zones.** Captions at least 420 px above the bottom (bottom
   fifth is 384 px); nothing important within about 130 px of the right edge; banners and
   titles below the top decoration.
9. **Check generation costs at the exact settings.** Aspect ratio, resolution and quality can
   triple an image's price.
10. **Free-plan AI output is not publishable.** It is watermarked; plan the budget for a paid
    plan before production.
11. **Describe a style, never a creator.** Prompts and style sheets list visual traits only.

---

## 8. Recommended production workflow from here

A hybrid: AI stills for art, code for motion and edit, AI video for 2-3 key beats.

### Stage A: Lock the look (once per character or style)

1. Generate the master character image on a plan without watermarks, using
   `docs/gilded-style-prompt.md` (push the jaw and monkey brow harder if wanted).
2. Owner approves the master. Save it under `renderer/public/assets/<series>/`.
3. Generate expression and pose variants with image-to-image from the master (eyes closed,
   determined, kneeling, and so on). About 12-27 credits each.
4. Write the approved look into the niche's `style-sheet.md` and the prompt file so every
   future image matches.

### Stage B: Script and voice (existing pipeline)

5. `/draft <niche> <idea>`: hooks and script, with sources. **Gate: script approval.**
6. Voice with Kokoro (`make_voice.py`), Whisper word timings, voice report.
   Listen to flagged words.

### Stage C: Storyboard with a shot type per beat

7. `/storyboard`: for each beat choose one shot type:
   - **Living illustration** (default): an AI still animated in code.
   - **AI clip** (2-3 per short): image-to-video from a still, for action beats.
   - **Graphic** (existing types): text, stat, banner, count-up.
8. List every image and clip to generate with its prompt, model, settings and credit cost.
   **Gate: storyboard approval, including the credit budget.**

### Stage D: Generate assets

9. Generate stills (image-to-image from the master for consistency). Review each.
10. Generate the AI clips for the key beats; re-generate weak ones within the agreed budget.
11. Make a depth map per still locally (Depth Anything, after the licence check).
12. Optionally split stills into layers (hair, head, body, background) for mesh warping.

### Stage E: Animate and assemble in code (Remotion + Three.js)

13. Living illustrations: depth-based parallax push-ins, light sweeps over the painted planes,
    breathing and hair sway via mesh warping, blinks and expression changes by blending image
    variants, lamp flicker, dust, painterly shader finish.
14. AI clips: trimmed and timed to word cues; colour matched.
15. Captions, titles, transitions, voice, music (licensed, quiet), all timed from
    `audio-data.json`-style word timings.

### Stage F: Review and render

16. Render key-moment stills; fix layout. Render a half-resolution preview.
    **Gate: preview approval.**
17. Render the full-resolution final to `FinalCut/<NN>-<name>/<slug>-vN.mp4`. Report duration, size and any
    uncertain caption words.
18. Pre-publish checks (section 10), AI disclosure set on the platform.

**Pipeline changes this needs (to be proposed and approved first):**
- A `clip` visual type in `schema/storyboard.schema.json` for AI video clips.
- A "living illustration" visual type (still + depth map + motion settings).
- Moving the still-preview helper (used from a temp folder during development) into
  `scripts/` as a supported tool.

---

## 9. Cost model

OpenArt credits at the settings checked on 2026-11-15. Prices change with settings and over
time; re-check with the model-cost tool before generating.

| Item | Credits |
|---|---|
| Master image (GPT Image 2.5 Flare, 9:16, 2K, medium) | 10 |
| Variant image (image-to-image, same settings) | 12 |
| Variant image (Seedream 5.5, 9:16, 1K) | 12 |
| AI video clip, 5 s, cheapest (PixVerse V6) | 50 |
| AI video clip, 5 s, Seedance 2.5 | 300 |

**Per 54-second short (about 10 shots), rough estimates:**

| Route | Credits | Notes |
|---|---|---|
| A. AI stills + code motion | About 120-270 | Cheapest; word-exact sync |
| B. Full AI video | About 750-5,000 | Includes about 1.5x for re-generations |
| C. Hybrid (A + 2-3 AI clips) | About 300-1,000 | Recommended |
| Shadow-theatre style (all code) | 0 | Proven; different look |

Rendering, voice and captions cost nothing (all local). Remotion is free for individuals; a
company operation may need a licence. OpenArt plan prices are on its pricing page and were not
checked.

---

## 10. Rendering, checks and QA

### Commands

```
# from renderer/
npx tsc --noEmit                                   # typecheck
npm run studio                                     # live preview in the browser

# storyboard pipeline
npm run render -- ../storyboards/<slug>.voiced.storyboard.json --preview
npm run render -- ../storyboards/<slug>.voiced.storyboard.json

# custom compositions
npx remotion render src/index.ts Hanuman2D ../out/hanuman-2d-preview.mp4 --scale=0.5
npx remotion render src/index.ts Hanuman2D ../out/hanuman-2d-v1.mp4
npx remotion render src/index.ts GildedPilot ../out/gilded-facet-pilot.mp4
npx remotion render src/index.ts AngularPilot ../out/angular-facet-pilot.mp4

# probe an output (Remotion's bundled tools)
node_modules/@remotion/compositor-win32-x64-msvc/ffprobe -v error \
  -show_entries format=duration:stream=codec_name,width,height -of compact ../out/<file>.mp4
```

Note: `npm run render -- ... --preview` writes `out/<slug>-preview.mp4` and overwrites the
previous preview of the same slug. For custom compositions, always give a new file name.

### Render times observed

| Render | Time |
|---|---|
| 55 s short at half resolution | About 1.5 min |
| 5 s pilot at full resolution | About 1.5 min |
| 20 stills at one-third scale | About 1-2 min |

### Pre-publish checklist

- [ ] Hook lands in the first 3 seconds, with sound off as well as on
- [ ] Every caption word matches the voice, especially names and numbers
      (Sita, Chalisa, forty in the Hanuman short)
- [ ] Captions above the bottom fifth; nothing key near the right edge
- [ ] 1080x1920, 30 fps, H.264 video, AAC audio, 35-55 s
- [ ] Voice clear on headphones and a phone speaker; music low
- [ ] Sources recorded for factual claims (lore niche)
- [ ] All visuals own, licensed or generated on a plan that permits commercial use;
      no watermarks
- [ ] AI-content disclosure set where the platform asks
- [ ] Depiction of deities reviewed for respect before publishing
- [ ] Final file is the approved `-vN` version

**Known quirk:** VS Code's built-in video preview plays these MP4s with no sound (it can't
decode AAC). Watch in a browser or Windows Media Player.

---

## 11. Risks, rights and compliance

| Risk | Mitigation |
|---|---|
| Copying another creator's look or characters | Describe traits, never names; original character designs; no downloads of their video |
| Watermarked AI output | Generate production assets on a plan that permits unwatermarked, commercial use; never remove watermarks |
| AI tool terms | Check OpenArt's commercial-use terms for the plan used (not yet verified) |
| Model licences | Check Depth Anything's licence for the exact model size before use; Remotion licence if the channel becomes a company |
| Platform rules | Disclose AI-generated content on YouTube and Instagram |
| Religious sensitivity | Respectful depictions (for example Rama and Sita as flames); no graphic imagery; human review before publishing |
| Factual accuracy | Lore niche requires sources; tradition labelled as tradition; nothing invented |
| Lost work | Never overwrite renders; keep `CLAUDE.md`, style sheets, scripts and `out/` backed up |
| Third-party skills or code | Read before installing; one at a time; nothing that needs passwords or payment details |

---

## 12. Open decisions and next steps

1. **Shadow-theatre short:** approve rendering the full-resolution final
   (`out/hanuman-2d-v1.mp4`, about 3-5 minutes).
2. **Master image:** stay on the Free plan for testing, or upgrade for unwatermarked output;
   optionally refine the prompt (bigger jaw, more monkey-like brow).
3. **Motion test with the master image** (about 12 credits for an eyes-closed variant):
   depth parallax, light sweep, breathing, hair sway, blink. Needs the Depth Anything licence
   check and a local install.
4. **AI video comparison:** one PixVerse V6 clip from the master (about 50 credits; needs more
   credits).
5. **Pipeline changes to propose:** `clip` and "living illustration" visual types; a stills
   preview script in `scripts/`.
6. **Choose the channel's house style:** shadow theatre (all code, free) or the gilded angular
   style (AI art + code), or both for different series.

---

## 13. Appendix

### File map (what was added in this work)

```
renderer/src/shorts/hanuman2d/     shadow-theatre short (composition Hanuman2D)
  analyze_audio.py                 Whisper + envelope + pauses -> audio-data.json
  audio-data.json                  word timings, pauses, per-frame loudness
  kit.ts                           timing, cues, beats, maths
  Puppet.tsx                       jointed Hanuman puppet, poses, mace, heart
  Props.tsx                        scenery and props
  Hanuman2D.tsx                    the nine beats, stage, captions, audio
renderer/src/shorts/gilded/        style pilots
  facet.ts                         facet engine (v1 lamp shading, v2 stepped shading)
  model.ts                         v1 faceted Hanuman, body, lotus halo
  model2.ts                        v2 angular Hanuman and body
  GildedPilot.tsx                  v1 pilot (composition GildedPilot)
  AngularPilot.tsx                 v2 pilot (composition AngularPilot)
renderer/src/Root.tsx              registers Hanuman2D, GildedPilot, AngularPilot
renderer/public/assets/gilded-ai/hanuman-master.webp   AI master image (watermarked)
docs/gilded-style-prompt.md        master prompt, settings, notes
docs/video-pipeline-playbook.md    this document
```

### Compositions

| Id | Size | Length | Source |
|---|---|---|---|
| `Short` | from storyboard | from storyboard | Storyboard pipeline |
| `Hanuman2D` | 1080x1920 | 55.0 s (1651 frames) | `shorts/hanuman2d` |
| `GildedPilot` | 1080x1920 | 5 s (150 frames) | `shorts/gilded` |
| `AngularPilot` | 1080x1920 | 5 s (150 frames) | `shorts/gilded` |
| `PoseSheet` | 1500x2100 | 2 s | Bronze figure pose sheet |

### Outputs in `out/` (pilots, custom shorts and tests are in `out/experiments/` since 2026-11-22)

| File | Size | Notes |
|---|---|---|
| `demo-v1.mp4` | 0.7 MB | Demo, no voice |
| `demo-v2.mp4` | 1.2 MB | Demo with voice and captions |
| `hanuman-devotion-preview.mp4` | 11.1 MB | Bronze storyboard preview |
| `hanuman-2d-preview.mp4` | 18.5 MB | Shadow-theatre preview (approved look) |
| `gilded-facet-pilot.mp4` | 5.9 MB | Style pilot v1 |
| `angular-facet-pilot.mp4` | 4.2 MB | Style pilot v2 |

### Glossary

- **Beat:** one story moment in the narration, usually one sentence.
- **Cue:** the start time of a specific word, used to trigger an action.
- **Envelope:** how loud the voice is at each frame.
- **Planar shading:** forms drawn as a few flat planes, each one tone, with hard edges.
- **Stepped (banded) shading:** light snaps between 2-3 tones instead of smooth gradients.
- **Key light:** the main light source that defines light and shadow sides.
- **Cast shadow:** a shadow one shape throws onto another (nose onto lip).
- **Image to video:** AI animation of a given image as the first frame.
- **Element to video:** AI footage of a referenced character in a new scene.
- **Depth map:** a greyscale image where brightness means distance; enables parallax.
- **Parallax:** near layers move more than far ones, giving depth to a camera move.
- **Mesh warping:** bending parts of an image (hair, chest) to fake movement.
- **Living illustration:** a still image animated with camera, light and small motions.
