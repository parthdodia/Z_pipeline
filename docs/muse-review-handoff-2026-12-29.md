# Muse review handoff, 2026-12-29

For Muse, reviewing `parthdodia/Z_pipeline` from GitHub, branch `muse-review/2026-12-29`. The base is commit `62db33c`
(2026-12-28); this branch adds the work that was uncommitted on 2026-12-29. Statements come from files in the repo unless
marked **BRIEF** (told by the owner, not recorded in the repo) or **UNSURE**.

## Read this first

1. **The Amba rap does not exist in the repo.** There is no lyric, shot sheet, beat, rap or backlog row for it, and
   "Kaun wapas aayi", "Amba aayi" and "Durga" (as a reference track) appear in no plan. What exists is an older, narrated,
   English Amba video, stopped after its character sheets (section 4).
2. **The repo's rules contradict the pivot.** `niches/cinematic/rap-style.md` and `docs/prd-cinematic-niche.md` say
   Hinglish is "on hold until the reviews of the first upload are in". The niche is set to English, 120 bpm, 38-44 s,
   16-18 lines and a male rapper.
3. **`ui/tools/` is not on GitHub.** The `.gitignore` line `tools/`, commented as being for third-party binaries, also
   matches `ui/tools/`: 13 first-party files. They include `cinematic_tool.mjs`, which saves every beat, rap, board and
   prologue. A fresh clone cannot complete those steps, and you cannot review that code here.
4. **No media is on GitHub** from recent videos: no audio, paintings, boards, clips or finals. You see the prompts,
   timings and notes.

## 1. Current pipeline in one page

LoreScroll Studios (`ui/`) is a local web app. It starts headless Claude runs with a fixed tool list per stage, runs the
checks and renders, and records the owner's approvals in `ideas/<niche>/<slug>.status.json`. Claude never approves or posts.

There are two routes, both with five owner gates.

| Gate | Narrated video (`mahabharata` and others) | Rap reel (`cinematic`) |
|---|---|---|
| before 1 | Idea, fact sheet (`/research`) | Idea, fact sheet |
| **1** | Script | Shot sheet: the lyrics and shots, each with a verse or marked as a design choice |
| after 1 | Name check, storyboard plan, narration take, length check, character sheets | Beat, then the rap on it; shots timed to the rap; boards |
| **2** | Paintings | Boards (one panel per clip) and the rap pick |
| **3** | Clips (Vivix takes, transitions) | Clips (Vivix, 5 s each) |
| after 3 | Fill, voice, captions, music, sounds | Assembly in Python, not the Remotion renderer |
| **4** | Preview | Preview |
| **5** | Upload kit | Upload kit |
| after 5 | Owner publishes; day-7 results by hand | The same |

**Where money is spent**

| Spend | When | Guard in code |
|---|---|---|
| Claude usage | Research, drafting, plans, art runs, kit | Recorded in the ledger; I found no cap |
| ElevenLabs narration and music (narrated) | After gate 1 (narration), after voice (music) | Owner button with an estimate |
| ElevenLabs beat and rap | After gate 1, before boards | Shot sheet approved and error-free, estimate confirmed. The OpenArt cap does not apply |
| OpenArt boards or paintings | Before gate 2 | Estimate confirmed; refused past 1,200 credits per video. Boards also need a current rap |
| OpenArt clips (most of the spend) | After gate 2 | Same, plus gate 2 approved |

For rap reels these guards are in `ui/server/cinematicRuns.mjs` (`needCredits` and the two `check` functions). The cap uses
the **estimate** plus recorded spend; the run itself is told to compare real prices first. **Force approve**
(`ui/src/components/force.tsx`) lets the owner pass any gate despite failed checks; it is marked `forced`.

**Retention checks** (`docs/prd-retention-v3.1.md`: hook of at most 12 words, re-hook, reversal by the middle, loop, screen
hook) are enforced on narrated scripts by `scripts/check-script.mjs`. They **do not apply to rap reels** (`CLAUDE.md`, "Rap
reels"). The rap check (`scripts/cinematic/lib.mjs`, `rapProblems`) has no test of the opening line as a hook.

## 2. What changed since commit 0c8af92 (2026-12-23)

Two commits, `2d78b9e` (2026-12-24) and `62db33c` (2026-12-28), plus the 2026-12-29 work on this branch. The code and rule
changes are explained here; **Appendix A lists every changed file**.

### Added on this branch (uncommitted until now)

| File | Change |
|---|---|
| `scripts/cinematic/beat_check.py` (new) | Checks an instrumental before the rap is paid for: tempo, length, no dropouts |
| `scripts/cinematic/rap_take.py` | New `full_grid` finds the beat grid from the instrumental; warns if the rap drifts from it |
| `scripts/cinematic/lib.mjs` | `captionMustSay` is now a note for the owner, not caption text |
| `scripts/publish/check_kit.mjs` | Checks that YouTube and Instagram tell the same 120-200 word story, without the comment question |
| `ui/server/cinematicRuns.mjs` | "Make the rap" is now two generations, beat then rap; new kit-writing rules |
| `ui/server/cinematic.mjs`, `ui/src/screens/video/Reel.tsx` | List and play beats, and show which raps used them |
| `ui/server/nicheGuide.mjs` | Wording of Settings > Niches |
| `niches/cinematic/config.json` | Rap 46 to 42 s; 345 to 615 credits; `publish.story`; shorter series line |
| `niches/cinematic/rap-styles.json` | Default `indian` to `epic`; separate beat and rap prompts |
| `niches/cinematic/niche.md`, `rap-style.md`, `script-guide.md` | The same changes for people |
| `schema/niche-config.schema.json` | Schema for `publish.story` |
| `CLAUDE.md`, `docs/pipeline-flow.md`, `docs/prd-cinematic-niche.md` | Documented as L16 (descriptions) and L17 (beat first) |
| `docs/credits-ledger.json`, `FinalCut/README.md`, `ideas/cinematic/*` | Spend, video index, approvals |
| `ideas/cinematic/fish-eye.*`, `art/videos/fish-eye/*` (new) | The third rap reel, at gate 2 |
| `art/videos/dice-game/art-notes.md` | Notes on its 18 clips |

### Committed since 0c8af92: code and rules

| File | Change |
|---|---|
| `scripts/cinematic/` (new, except `beat_check.py`) | `lib.mjs` rules and estimate; `check-shots.mjs` command; `rap_take.py` builds and times a track; `rap_words.py` word timing; `assemble.py` slideshow, preview, final; `prologue.py`; `edit_music.py` instrumentals; `reverse_clip.py`; `media.py` |
| `niches/cinematic/` (new) | The niche: brief, config, guides, rap styles, worked example |
| `ui/server/cinematic.mjs`, `cinematicRuns.mjs`, `ui/src/screens/video/Reel.tsx` (new) | Studio stages, runs and screens for reels |
| `ui/server/nicheGuide.mjs`, `ui/src/screens/NicheGuide.tsx` (new) | Settings > Niches |
| `ui/src/screens/TodoList.tsx`, `docs/todo.json` (new) | Settings > To do |
| `ui/src/components/force.tsx` (new), `ui/schema/status.schema.json`, `scripts/validate-storyboard.mjs` | Force approve and `lengthOverride` |
| `scripts/video/check_stalls.py` (new), `scripts/video/check_cuts.py` | Finds joins where the picture stands still; reports only |
| `scripts/lib.mjs` (`joinsOf`), `scripts/art/match_takes.py`, `renderer/src/clips/OneTake.tsx`, `renderer/src/types.ts`, `schema/storyboard.schema.json` | "Takes first": transitions play over the words, without a settled tail |
| `ui/server/board.mjs`, `claude.mjs`, `commands.mjs`, `edits.mjs`, `files.mjs`, `index.mjs`, `jobs.mjs`, `joins.mjs`, `router.mjs` | Changes to the shared Studio server, including routing cinematic videos to their own code |
| `ui/src/App.tsx`, `components/fix.tsx`, `screens/Settings.tsx`, `screens/Video.tsx`, `screens/video/{Art,Final,Overview,Script,Storyboard,VoicePreview}.tsx` | Changes to the shared Studio screens |
| `scripts/publish/check_kit.mjs`, `make_thumbnail.py` | Kits for reels; default thumbnail style `yatra` |
| `niches/mahabharata/config.json` | At most 3 transitions by default; older videos keep 6 |
| `niches/{_template,lore,gods-doomsday,ramayan,slavic}/config.json`, `niches/mahabharata/pronunciations.json` | Shared settings; approved names |
| `.claude/skills/{art,publish,storyboard}/SKILL.md`, `CLAUDE.md`, `art/README.md` | "Facts first, never assume a scene"; camera already moving in frame 0 |
| `docs/prd-cinematic-niche.md`, `docs/prd-takes-first-joins.md` (new), `docs/seamless-joins.md`, `docs/pipeline-flow.md`, `docs/README.md`, `docs/idea-cinematic-format.md` | Plans and manual |
| `experiments/cinematic-abhimanyu/` (new) | Scripts of the test reel that led to the niche |

The rest are per-video records (Abhimanyu, Amba, Bhishma, Drona, Ashvatthama, Karna, dice game) and kits: see Appendix A.

## 3. The cinematic/rap niche

**Files to read, in order:** `niches/cinematic/niche.md`, `script-guide.md`, `config.json`, `rap-styles.json`; then
`docs/prd-cinematic-niche.md` section L (it overrides the older sections B-J for raps); then `scripts/cinematic/lib.mjs`,
`rap_take.py`, `rap_words.py`, `assemble.py`; then `ui/server/cinematicRuns.mjs`.

**State of the three reels**

| Reel | State | Track |
|---|---|---|
| `karna-vs-arjuna` | Uploaded 2026-12-29 | `rap-5`, `indian` style, 43.5 s |
| `dice-game` | Gate 4 passed, final made, kit written, gate 5 open | `rap-6`, `epic` style, 40 s, with a spoken prologue |
| `fish-eye` | Gate 1 passed; boards made; `rap-2` chosen; gate 2 open; no clips | `rap-2`, `epic` style, 39.5 s |

**How a rap video flows**

1. The fact sheet, `<slug>.sources.md`.
2. The shot sheet, `<slug>.shots.json`: 16-18 lines in `verse1`, `drop`, `verse2`, `finale`; 22-32 shots; at most 19 clips.
   Each line needs a verse or a stated design choice. `check-shots.mjs` checks it. **Gate 1.**
3. **Make the rap** (next heading). The shots are then timed to the recording.
4. Boards of six panels, one panel per clip, and a slideshow cut to the rap. **Gate 2.**
5. Clips from Vivix W1: 720p, 5 s, played at up to 2.5x. **Gate 3.**
6. `assemble.py` cuts clips, sound effects and lyric captions together. **Gate 4**, the final, the kit, **gate 5**.

**How ElevenLabs audio enters** (model `eleven_music_v2_5`, through the ElevenLabs MCP server)

1. A run makes a 40 s instrumental from the style's `beatPrompt`, saved as `beat-N.mp3`. `beat_check.py` can stop the run here.
2. A second generation takes that beat as its audio input, with the approved lyrics and `rapPrompt`. It returns voice and
   music **mixed in one file**, so there is no separate vocal.
3. `rap_take.py` listens for every line, adds four beats of build-up, shortens long gaps by whole bars, adds a final hit
   and times the shots. It writes `rap-N.wav` and `rap-N.json`.
4. If only the last lines are missing, Studio offers a separate ending (about 120 credits). Otherwise a new take is needed.
5. The optional prologue is a separate speech take (`eleven_v4`).

Beat-first came from failures. Takes made in one generation skipped lines: `dice-game` `rap-1` to `rap-3`, and `fish-eye`
`rap-1` (12 of 18 lines rapped); `dice-game` `rap-5` had 16. One, `dice-game` `rap-4`, had all 18 after its lyrics were
simplified. Both beat-first raps, `dice-game` `rap-6` and `fish-eye` `rap-2`, had all 18.
**UNSURE:** both were made in a chat; I found no record of a complete beat-first run through the new Studio button.

**Caption timing** (`scripts/cinematic/rap_words.py`)

- Whisper `base.en` transcribes the finished mix, and the approved lyrics are aligned to what it heard. The displayed text
  is always the approved lyric; only the times come from Whisper.
- A word it missed shares the time between its neighbours. A line with under half its words recognised counts as not
  rapped and gets no caption.
- Captions appear in groups of up to four words, white, with the current word red (`format.cinematic.rap.text`).

**What the Amba brief would collide with** (read from the code; not run)

| Brief | What the repo does now | Where |
|---|---|---|
| Hinglish | `base.en` is an English-only model, and `plain()` removes every character except a-z and 0-9, so Devanagari words become empty. Romanised Hindi may be heard badly. This also decides which lines count as "missing" | `rap_words.py` |
| 140 bpm | The niche is 120. The prompts say "120 bpm" and "one line every two seconds", and `beat_check.py` assumes two seconds a line. At 140 bpm a four-beat line lasts 1.71 s | `config.json`, `rap-styles.json`, `beat_check.py` |
| 50-55 s | Planned length is 38-44 s (48 s with a prologue). By the repo's own formula, 18 lines last 41 s at 120 bpm and about 35.6 s at 140; 28 lines at 140 last about 52.7 s | `config.json`, `lib.mjs` `plannedTimes` |
| Repeated chorus | The rap prompts say "no repeated lines" and "no singing". There is no chorus section | `rap-styles.json`, `lib.mjs` |
| Two-word answer | A lyric line needs 5-12 words. "Amba aayi!" alone fails; question and answer together have 5 words | `lib.mjs` |
| Call and response | A line has no field for who is speaking, and captions have one style | `lib.mjs`, `assemble.py` |
| Female voice | All three styles ask for a male rapper | `rap-styles.json` |
| D minor | The prompts ask for a minor key or minor raga; no key is named or checked | `rap-styles.json` |
| Paintings | Rap reels use six-panel boards, not separate paintings | `script-guide.md` |

## 4. The Amba plan as it exists in the repo

This is the **narrated** video `amba-shikhandi` in the `mahabharata` niche: "Amba and Sikhandin: The Woman Who Walked Into
Fire for Bhishma". Nothing in it is written as a rap.

| Part | State | File |
|---|---|---|
| Fact sheet | Done; passes its check (1 source, 12 story lines, 8 quotes checked) | `ideas/mahabharata/amba-shikhandi.sources.md` |
| Script | Done, English, 126 words, **gate 1 approved** 2026-12-25 UTC. Screen hook: "SHE CAME BACK" | `ideas/mahabharata/amba-shikhandi.script.md` |
| Names | Done. Salwa was approved by default on low confidence, Amba on medium | `amba-shikhandi.names.json` |
| Narration | **Generated**: one take, voice Cedric K, measured at 53.3 s. The audio is local only | `art/videos/amba-shikhandi/voice/` |
| Storyboard | **Planned**: 7 scenes, 7 paintings, 2 quick transitions; passes the plan check | `storyboards/amba-shikhandi.storyboard.json` |
| Character sheets | **Generated**: Amba and Sikhandin. Bhishma and Arjuna are reused. Images are local only | `art/characters/amba/`, `sikhandin/` |
| Missing sheets | Salwa and Siva have none; two wardrobe items for Siva are not made | `art/videos/amba-shikhandi/art-notes.md` |
| Paintings, clips, music, preview, kit | **Only planned; none made** | - |

- **Spent:** 40 OpenArt credits, 350 ElevenLabs credits, and $6.65 of Claude usage as logged. The art notes estimate about
  752 OpenArt credits for the whole narrated version.
- **Could carry over to a rap:** the fact sheet and the character sheets. The narration and the 7-painting plan are
  shaped for the narrated format.
- **Fact risks for the lyrics:** the repo's source (Ganguli) spells the names "Amva" and "Sikhandin". The fact sheet has
  Siva's promise that she would slay Bhishma, while in the text Bhishma says the arrows that fell him are not
  Sikhandin's. "She came back and killed him" would contradict it.
- **BRIEF, in no plan file:** the chorus "Kaun wapas aayi? - Amba aayi!", 50-55 s, a female ElevenLabs rap vocal, 140 bpm,
  D minor, paintings/Vivix visuals, a sourced caption, and a structure inspired by a viral Durga rap.

## 5. Known problems, TODOs and half-finished parts

**Blocks this review or the Amba rap**
- `ui/tools/` is ignored by git ("Read this first", point 3).
- The Amba rap has no plan in the repo, and the niche's rules and code do not fit the brief (section 3).

**Data**
- **No performance numbers are in the repo files I searched.** `docs/pipeline-flow.md` said on 2026-12-21 that 0 of 29
  uploaded videos had day-7 results, and I found none logged since.
- **BRIEF:** Bhishma, Drona and Ashvatthama at about 1,355-1,430 Instagram views, a 0.6-0.7% like rate and near-zero
  shares; both Karna reels stalled near 130-150. These cannot be checked from the repo.
- **Timing caution:** the repo records `karna-vs-arjuna` as uploaded on **2026-12-29**, the day of this handoff, and
  `karna-forgets` on 2026-12-26. If "both Karna reels" means these two, the rap reel's number is less than a day old.
  **UNSURE** which two are meant.
- The niche set its own rule before launch (`docs/prd-cinematic-niche.md`, section K): make 4 videos, then compare them
  with the last 4 narrated ones. One is uploaded. The rule needs baseline numbers that are not in the repo.

**Rap reels**
- The `indian` and `war` beat-first prompts are untested (`rap-style.md`).
- `fish-eye` boards have faults noted before clips are paid for: bowstrings that never reach the lower tip (C8, C11), a
  misshapen bow (C10), and a C2 to C1 match cut that will not line up. See `art/videos/fish-eye/art-notes.md`.
- `dice-game` clip C14: a cloth appears on Dussasana from nowhere. Gate 3 was approved afterwards.
- `FinalCut/README.md` still says to confirm ElevenLabs' commercial-use terms "before the first upload". The first rap
  reel is uploaded; I found no note that this was confirmed. **UNSURE** whether it was done.
- `docs/prd-cinematic-niche.md` section J still says "None is built", though section L says it was.
- `FinalCut/README.md` calls the dice game's `rap-6` "Indian-style"; `rap-6.json` records the style as `epic`.
- The kits (`upload-details.txt`, `comment-options.json`) of videos 44 and 45 are finished output and were left off this branch,
  so the example that `niches/cinematic/niche.md` points to for descriptions is not here.

**Wider pipeline**
- Automatic day-7 results are planned, not built (`docs/publishing-automation.md`).
- The stall check only reports; it fixes nothing.
- `README.md` is out of date: it lists the research stage as "next" and local Kokoro as the voice.
- `docs/todo.json`: a reusable ElevenLabs audio library, waiting for the owner, due 2027-01-20.

**Checks run for this handoff, 2026-12-29 (no spend)**

| Check | Result |
|---|---|
| `check-niche` for `cinematic` and `mahabharata` | OK |
| `check-shots` for `fish-eye` and `dice-game` | OK |
| `check-shots` for `karna-vs-arjuna` | OK, 1 warning (two wide shots in a row) |
| Amba: `check-dossier`, `check-script`, `validate-storyboard --plan` | OK |
| `check_kit` for videos 44 and 45 | OK |
| Studio `npm run typecheck` | OK |
| Studio itself, renders, any generation | **Not run** |

## 6. How to run Studio and the checks

Windows, Node 24, and Python 3.13 in a local `.venv`. **From a clone of this branch**, the plain checks should work, but
stages that call `ui/tools/` cannot, and renders need the local media. **UNSURE:** I did not test a fresh clone. The one
Python package list I found is `scripts/voice/requirements.txt`; it does not list `scipy`, which the rap scripts import.

```bash
# Studio: http://127.0.0.1:4000 (installs ui/node_modules the first time)
start-studio.bat
# or, once installed:
node ui/server/launch.mjs --open

# rap reels (from the project root)
node scripts/check-niche.mjs cinematic
node scripts/check-dossier.mjs ideas/cinematic/fish-eye.sources.md
node scripts/cinematic/check-shots.mjs ideas/cinematic/fish-eye.shots.json
node scripts/publish/check_kit.mjs FinalCut/<NN>-<slug>/upload-details.txt

# rap reels, needing local media (no credits)
.venv/Scripts/python.exe scripts/cinematic/beat_check.py ideas/cinematic/<slug>.shots.json art/videos/<slug>/music/beat-1.mp3
.venv/Scripts/python.exe scripts/cinematic/assemble.py <slug> --niche cinematic --animatic   # or --preview, --final

# the narrated Amba video
node scripts/check-dossier.mjs ideas/mahabharata/amba-shikhandi.sources.md
node scripts/check-script.mjs ideas/mahabharata/amba-shikhandi.script.md
node scripts/validate-storyboard.mjs storyboards/amba-shikhandi.storyboard.json --plan

# look up a cited verse
node scripts/sources/show.mjs mahabharata-ganguli 5.190.4

# Studio's types
cd ui && npm run typecheck
```

## 7. Credits and cost per video

**What the repo estimates for a rap reel**

| Item | Estimate | Source |
|---|---|---|
| OpenArt, whole reel | 923 (`dice-game`), 949 (`karna-vs-arjuna`), 964 (`fish-eye`) credits | `check-shots`; includes 40 for sheets and 160 for remakes |
| OpenArt unit prices | Sheet 20, board 31, element2video clip 40, image2video clip 25 | `config.json` |
| OpenArt hard cap | 1,200 credits per video | `config.json` |
| ElevenLabs | 615 for a beat and rap; 120 for an ending; 70 for a prologue | `config.json` |

For a narrated video, the repo estimates about 1,400-1,600 ElevenLabs credits, with the same 1,200 OpenArt cap
(`docs/pipeline-flow.md`).

**What the ledger records so far** (`docs/credits-ledger.json`, summed on 2026-12-29)

| Video | Format | OpenArt credits | ElevenLabs credits | Claude usage (USD, as logged) |
|---|---|---|---|---|
| `karna-vs-arjuna` | Rap, first one, many test takes | 737 | 3,615 | 13.69 |
| `dice-game` | Rap | 704 | 2,897 | 14.44 |
| `fish-eye` | Rap, unfinished | 90 | 960 | 7.69 |
| `bhishma-arrows` | Narrated | 739 | 1,396 | 17.42 |
| `drona-half-truth` | Narrated | 678 | 1,838 | 18.94 |
| `karna-forgets` | Narrated | 725 | 1,409 | 17.69 |
| `ashvatthama-gem` | Narrated | 848 | 5,759 | 21.78 |
| `amba-shikhandi` | Narrated, unfinished | 40 | 350 | 6.65 |

- `karna-vs-arjuna`'s status file says 672 OpenArt credits and the ledger sums to 737. The difference equals one 65-credit
  entry, the remake of C12 plus the new C19.
- **UNSURE:** whether the Claude figures are money billed or usage value under a plan.
- **No estimate exists for the Amba rap.** A 50-55 s reel is longer than any the niche allows today.

## 8. Questions for Muse

1. **What to change first?** The BRIEF says conversion (likes, shares), not reach, is the ceiling. Does the repo support
   that, given that it has no performance data? What should be logged before more is spent?
2. **Is Amba a fair test?** It would change language, voice, tempo, length, structure and subject at once. Which changes
   belong in the first video, and which should wait?
3. **Four-video rule:** should the pivot replace the niche's own rule (section K) after one upload, or run beside it?
4. **Chorus and structure:** how should the shot sheet express a call-and-response chorus? Where should it fall in 50-55 s,
   and what is the shortest first line that works as a hook?
5. **Hook gate:** should rap reels get a hook check of their own at gate 1? What can code test, and what must the owner judge?
6. **Hinglish captions:** what should replace `base.en` timing? Should captions be in Roman script, Devanagari or both?
7. **Pronunciation and accuracy:** who checks the Hindi, and at which gate, before a rap is paid for?
8. **ElevenLabs:** is beat-first right for a chant, or should voice and music be made separately so that the chorus can
   repeat exactly? What should happen when a take drops a line?
9. **Originality:** the format is inspired by an existing viral rap. How close is too close in structure, melody and wording?
   The repo forbids using another creator's footage, wording or branding.
10. **Respect for the source:** can Amba's fire, and a chant in the style of a Durga song, be handled with dignity? Does the
    chorus claim more than the text does?
11. **Spend gates:** should ElevenLabs have a cap per video, as OpenArt does? Is it right that a rap can be made straight
    after gate 1?
12. **Studio flow:** five gates for a 40-55 s reel: which find real problems, and which could be merged?
13. **Repo hygiene:** should `ui/tools/` be tracked, so that the pipeline can be reviewed and restored?

## Appendix A. Every file changed since 0c8af92

From `git diff --name-status 0c8af92` with this branch's files staged. A = added, M = modified, D = deleted.

```text
M .claude/skills/art/SKILL.md
M .claude/skills/publish/SKILL.md
M .claude/skills/storyboard/SKILL.md
M CLAUDE.md
D FinalCut/11-kumbhakarna/thumbnail-16x9-1280x720.jpg
D FinalCut/11-kumbhakarna/thumbnail-vertical-1080x1920.jpg
M FinalCut/12-pandora/thumbnail-16x9-1280x720.jpg
M FinalCut/12-pandora/thumbnail-vertical-1080x1920.jpg
M FinalCut/13-arachne/thumbnail-16x9-1280x720.jpg
M FinalCut/13-arachne/thumbnail-vertical-1080x1920.jpg
M FinalCut/14-sleipnir/thumbnail-16x9-1280x720.jpg
M FinalCut/14-sleipnir/thumbnail-vertical-1080x1920.jpg
M FinalCut/40-ashvatthama-gem/comment-options.json
M FinalCut/40-ashvatthama-gem/upload-details.txt
A FinalCut/41-karna-forgets/comment-options.json
A FinalCut/41-karna-forgets/upload-details.txt
A FinalCut/42-drona-half-truth/comment-options.json
A FinalCut/42-drona-half-truth/upload-details.txt
A FinalCut/42-drona-half-truth/video.json
A FinalCut/42-drona-half-truth/youtube-upload.json
A FinalCut/43-bhishma-arrows/comment-options.json
A FinalCut/43-bhishma-arrows/upload-details.txt
A FinalCut/43-bhishma-arrows/video.json
A FinalCut/44-karna-vs-arjuna/video.json
M FinalCut/README.md
M art/README.md
A art/characters/abhimanyu/abhimanyu-sheet.md
A art/characters/amba/amba-sheet.md
A art/characters/bhishma/bhishma-sheet.md
A art/characters/sikhandin/sikhandin-sheet.md
A art/characters/the-fisherman-chief/the-fisherman-chief-sheet.md
A art/videos/abhimanyu-chakravyuha/art-notes.md
A art/videos/abhimanyu-chakravyuha/clips/take-check.json
A art/videos/abhimanyu-chakravyuha/joins-overrides.json
A art/videos/abhimanyu-chakravyuha/kits/scene-1-hook-face-abhimanyu.json
A art/videos/abhimanyu-chakravyuha/kits/scene-2-away-arjuna.json
A art/videos/abhimanyu-chakravyuha/kits/scene-2-away-krishna.json
A art/videos/abhimanyu-chakravyuha/kits/scene-3-vow-abhimanyu.json
A art/videos/abhimanyu-chakravyuha/kits/scene-3-vow-yudhishthira.json
A art/videos/abhimanyu-chakravyuha/kits/scene-5-bow-karna.json
A art/videos/abhimanyu-chakravyuha/kits/scene-6-mace-abhimanyu.json
A art/videos/abhimanyu-chakravyuha/music/eleven-take1.json
A art/videos/abhimanyu-chakravyuha/music/eleven-take2.json
A art/videos/abhimanyu-chakravyuha/prompts/paintings.json
A art/videos/abhimanyu-chakravyuha/prompts/takes.json
A art/videos/abhimanyu-chakravyuha/prompts/transitions.json
A art/videos/amba-shikhandi/art-notes.md
A art/videos/amba-shikhandi/voice/narration-cedric-take1.json
A art/videos/bhishma-arrows/art-notes.md
A art/videos/bhishma-arrows/clips/take-check.json
A art/videos/bhishma-arrows/edits/plan-1-hook-face-move.json
A art/videos/bhishma-arrows/edits/plan-1-hook-face.json
A art/videos/bhishma-arrows/edits/plan-5-bed.json
A art/videos/bhishma-arrows/edits/plan-6-breath.json
A art/videos/bhishma-arrows/joins-overrides.json
A art/videos/bhishma-arrows/kits/scene-1-hook-face-bhishma.json
A art/videos/bhishma-arrows/kits/scene-2-demand-the-fisherman-chief.json
A art/videos/bhishma-arrows/kits/scene-4-arrows-arjuna.json
A art/videos/bhishma-arrows/kits/scene-4-arrows-bhishma.json
A art/videos/bhishma-arrows/music/eleven-take1.json
A art/videos/bhishma-arrows/music/eleven-take2.json
A art/videos/bhishma-arrows/prompts/paintings.json
A art/videos/bhishma-arrows/prompts/paintings.v1-backup.json
A art/videos/bhishma-arrows/prompts/takes.json
A art/videos/bhishma-arrows/prompts/transitions.json
A art/videos/bhishma-arrows/voice/narration-cedric-take1.json
A art/videos/dice-game/art-notes.md
A art/videos/dice-game/cut.json
A art/videos/dice-game/music/beat-1.json
A art/videos/dice-game/music/rap-1.json
A art/videos/dice-game/music/rap-2.json
A art/videos/dice-game/music/rap-3.json
A art/videos/dice-game/music/rap-4.json
A art/videos/dice-game/music/rap-5.json
A art/videos/dice-game/music/rap-6.json
A art/videos/dice-game/prompts/boards.json
A art/videos/dice-game/prompts/clips.json
A art/videos/dice-game/voice/prologue-1.json
A art/videos/dice-game/voice/take-1.json
A art/videos/fish-eye/art-notes.md
A art/videos/fish-eye/cut.json
A art/videos/fish-eye/music/beat-1.json
A art/videos/fish-eye/music/rap-1.json
A art/videos/fish-eye/music/rap-2.json
A art/videos/fish-eye/prompts/boards.json
A art/videos/karna-vs-arjuna/art-notes.md
A art/videos/karna-vs-arjuna/cut.json
A art/videos/karna-vs-arjuna/music/edit-1.json
A art/videos/karna-vs-arjuna/music/edit-2.json
A art/videos/karna-vs-arjuna/music/edit-3.json
A art/videos/karna-vs-arjuna/music/rap-1.json
A art/videos/karna-vs-arjuna/music/rap-2.json
A art/videos/karna-vs-arjuna/music/rap-3.json
A art/videos/karna-vs-arjuna/music/rap-4.json
A art/videos/karna-vs-arjuna/music/rap-5.json
A art/videos/karna-vs-arjuna/music/take-1.json
A art/videos/karna-vs-arjuna/music/take-2.json
A art/videos/karna-vs-arjuna/music/take-3.json
A art/videos/karna-vs-arjuna/music/take-4.json
A art/videos/karna-vs-arjuna/prompts/boards.json
A art/videos/karna-vs-arjuna/prompts/clips.json
A art/videos/karna-vs-arjuna/rap-lyrics-2.txt
A art/videos/karna-vs-arjuna/rap-lyrics.txt
M art/wardrobes/hindu/catalog.json
M docs/README.md
M docs/credits-ledger.json
M docs/idea-cinematic-format.md
A docs/muse-review-handoff-2026-12-29.md
M docs/pipeline-flow.md
A docs/prd-cinematic-niche.md
A docs/prd-takes-first-joins.md
M docs/seamless-joins.md
A docs/todo.json
A experiments/cinematic-abhimanyu/build_storyboard.py
A experiments/cinematic-abhimanyu/make_cut.py
A experiments/cinematic-abhimanyu/prompts-v2.json
A experiments/cinematic-abhimanyu/prompts.json
A experiments/cinematic-abhimanyu/shots.py
A experiments/cinematic-abhimanyu/shots_v2.py
A ideas/cinematic/backlog.md
A ideas/cinematic/dice-game.md
A ideas/cinematic/dice-game.shots.json
A ideas/cinematic/dice-game.sources.md
A ideas/cinematic/dice-game.status.json
A ideas/cinematic/fish-eye.md
A ideas/cinematic/fish-eye.shots.json
A ideas/cinematic/fish-eye.sources.md
A ideas/cinematic/fish-eye.status.json
A ideas/cinematic/karna-vs-arjuna.md
A ideas/cinematic/karna-vs-arjuna.shots.json
A ideas/cinematic/karna-vs-arjuna.sources.md
A ideas/cinematic/karna-vs-arjuna.status.json
M ideas/mahabharata/abhimanyu-chakravyuha.script.md
M ideas/mahabharata/abhimanyu-chakravyuha.status.json
A ideas/mahabharata/amba-shikhandi.names.json
A ideas/mahabharata/amba-shikhandi.script.md
A ideas/mahabharata/amba-shikhandi.sources.md
M ideas/mahabharata/amba-shikhandi.status.json
M ideas/mahabharata/ashvatthama-gem.status.json
A ideas/mahabharata/bhishma-arrows.names.json
A ideas/mahabharata/bhishma-arrows.script.md
A ideas/mahabharata/bhishma-arrows.sources.md
M ideas/mahabharata/bhishma-arrows.status.json
M ideas/mahabharata/drona-half-truth.status.json
M ideas/mahabharata/karna-forgets.status.json
M niches/_template/config.json
A niches/cinematic/config.json
A niches/cinematic/niche.md
A niches/cinematic/rap-example.shots.json
A niches/cinematic/rap-style.md
A niches/cinematic/rap-styles.json
A niches/cinematic/script-guide.md
A niches/cinematic/style-sheet.md
M niches/gods-doomsday/config.json
M niches/lore/config.json
M niches/mahabharata/config.json
M niches/mahabharata/pronunciations.json
M niches/ramayan/config.json
M niches/slavic/config.json
M renderer/src/clips/OneTake.tsx
M renderer/src/types.ts
M schema/niche-config.schema.json
M schema/storyboard.schema.json
M scripts/art/match_takes.py
A scripts/cinematic/assemble.py
A scripts/cinematic/beat_check.py
A scripts/cinematic/check-shots.mjs
A scripts/cinematic/edit_music.py
A scripts/cinematic/lib.mjs
A scripts/cinematic/media.py
A scripts/cinematic/prologue.py
A scripts/cinematic/rap_take.py
A scripts/cinematic/rap_words.py
A scripts/cinematic/reverse_clip.py
M scripts/lib.mjs
M scripts/publish/check_kit.mjs
M scripts/publish/make_thumbnail.py
M scripts/validate-storyboard.mjs
M scripts/video/check_cuts.py
A scripts/video/check_stalls.py
M storyboards/abhimanyu-chakravyuha.length.json
M storyboards/abhimanyu-chakravyuha.storyboard.json
A storyboards/amba-shikhandi.length.json
A storyboards/amba-shikhandi.storyboard.json
A storyboards/bhishma-arrows.length.json
A storyboards/bhishma-arrows.storyboard.json
M storyboards/drona-half-truth.storyboard.json
M ui/schema/status.schema.json
M ui/server/board.mjs
A ui/server/cinematic.mjs
A ui/server/cinematicRuns.mjs
M ui/server/claude.mjs
M ui/server/commands.mjs
M ui/server/edits.mjs
M ui/server/files.mjs
M ui/server/index.mjs
M ui/server/jobs.mjs
M ui/server/joins.mjs
A ui/server/nicheGuide.mjs
M ui/server/router.mjs
M ui/src/App.tsx
M ui/src/components/fix.tsx
A ui/src/components/force.tsx
A ui/src/screens/NicheGuide.tsx
M ui/src/screens/Settings.tsx
A ui/src/screens/TodoList.tsx
M ui/src/screens/Video.tsx
M ui/src/screens/video/Art.tsx
M ui/src/screens/video/Final.tsx
M ui/src/screens/video/Overview.tsx
A ui/src/screens/video/Reel.tsx
M ui/src/screens/video/Script.tsx
M ui/src/screens/video/Storyboard.tsx
M ui/src/screens/video/VoicePreview.tsx
```
