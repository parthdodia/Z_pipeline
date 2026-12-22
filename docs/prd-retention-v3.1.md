# PRD: Retention update (pipeline v3.1), from the 2026-12-16 retention playbook (approved by the owner 2026-12-16)

## Context

Instagram numbers checked on 2026-12-16 show the recent Slavic and doomsday reels (68-92 s) getting 59-270 plays,
against 1,115-1,462 for the Ramayana run (57-69 s, question captions). The playbook puts the leak down to
**length, title-first packaging and no send/loop design**. The pipeline currently allows 130-190-word scripts
(maxSec 180), has no length stop before art spend, forbids on-screen hook text, leads most Instagram captions with
the title, never writes the comment prompt `/draft` promises, and fades the music out at the end.

Goal: new videos land at **45-55 s**, open on a hook made to stop the scroll (spoken + on-screen + first frame), loop
seamlessly in picture and sound, and carry a send line and a question-first caption. Decisions come from the
owner's grill answers (2026-12-16). **Out of scope for now:** new results fields, day-2 logging, experiment
tracking, a results digest (owner: skip).

## Scope rule (like v3.0)

v3.1 applies to **scripts drafted from adoption onward**. A v3.1 script is recognised by its `## Screen hook`
section (new `isRetentionScript()` in `scripts/lib.mjs`, next to `isLegacyScript`). Scripts without it keep their
v3.0 limits, which move into config `format.v30` (wordsMin, wordsMax, maxSec, maxHookWords, hookStartsWith,
bookends). `lib.mjs` `videoFormat()` / `legacyView()` picks the right set. Never rewrite an existing video.

## Decisions → requirements

### A. Length
| # | Requirement |
|---|---|
| A1 | Target band 45-55 s. New config `format.targetSec: 50`, `maxSec: 55`, `minSec: 40`. Word bands derived per niche: **gods-doomsday 100-120, lore 105-130, slavic 105-130, ramayan 115-140**, `_template` 105-130. |
| A2 | **Long cut (55-60 s), approved at gate 1.** `/draft` writes the short version by default and may offer a long one. A script declares `Cut: long` in `## Notes`, which unlocks `format.longCut` (`maxSec: 60`, `wordsMax` +15) and **requires** a named reversal (B3). The gate 1 approval covers it (the status hash covers the script). |
| A3 | **Measured length before art spend.** New `make_voice.py --measure` speaks the narration with Kokoro (`--align estimate`, no Whisper), including the scene pauses, and writes only `storyboards/<slug>.length.json` `{seconds, words, scriptHash, at}`. No voiced storyboard, no assets. Studio runs it automatically right after the storyboard plan is built (no gate). |
| A4 | **Art block.** In `ui/server/claude.mjs`, next to the budget-cap check (~line 364), refuse any art run (409) when `length.json` is missing or stale (scriptHash ≠ approved script) or `seconds > targetSec + 5` (55 s; long cut 60 s). Studio's Storyboard/Art card shows the measured length and a **Suggest trims** Claude run (draft skill tools: edit only `## Narration` of the script). It sets the script back to `draft`, so the trims come back to **gate 1**. |
| A5 | `validate-storyboard.mjs` and `check-script-v3.mjs` read the v3.1 band. The over-length warning becomes an error for v3.1 videos. |

### B. Script (story format, `/draft` + `check-script-v3.mjs`)
| # | Requirement | Check |
|---|---|---|
| B1 | Hook = first sentence, **max 12 words**, a choice/paradox/stakes line. Formula given in the skill: "[Person] had [two bad options / one impossible fact]. He chose [the worse one]." | error > 12 words (`maxHookWords: 12`) |
| B2 | **Re-hook in paragraph 2:** hints at the payoff with one concrete detail. `## Notes` → `Re-hook: "<words>"` | error if missing or not found in ¶2 |
| B3 | **Reversal** named in Notes `Reversal: ¶N`, N ≤ 65% of the paragraphs | error if missing or too late |
| B4 | **Present tense** for new scripts | warn when past-tense verbs dominate (simple -ed / irregular-list heuristic) |
| B5 | **Send line** in the last two paragraphs: identity/debate line, fact-sheet based, never a CTA. Notes `Send: "<words>"` | error if missing or not in the last 2 ¶ |
| B6 | **Loop always.** The 7 ending shapes become the payoff *before* the loop line. The payoff lands before the loop. | existing Loop note check kept |
| B7 | **`## Screen hook`**: 3-6 words, a paradox, not the title, no words repeated from the spoken hook (≥3 consecutive shared words = error), label rules (no sources) | new `hookTextProblems()` in `lib.mjs` |
| B8 | Ramayan: drop `hookStartsWith: "Why"` for new videos (kept in `format.v30`). | |
| B9 | Escalation guidance: the shortest sentences come just before the payoff (skill text only). | |

### C. Picture and sound
| # | Requirement |
|---|---|
| C1 | **Hook label.** New storyboard field `visual.hook` on scene 1 only (schema + `renderer/src/types.ts`). The storyboard skill copies it from `## Screen hook`; Studio's "Update the words" and "Remake the scene plan" keep it. The renderer shows it from frame 0 to about 3 s, larger and centred (new component beside `SceneTitle` in `renderer/src/paintings/Painting.tsx`, used by `Clip.tsx`/`OneTake.tsx`). `labelProblems` callers also run `hookTextProblems`. |
| C2 | **Captions start after the hook text.** `renderer/src/Captions.tsx` returns null while the hook label shows (`t < hookEndSec`). |
| C3 | **Opener.** Plan item 1 gets `opener: face \| eye \| object` (close subject that stops the scroll). `/storyboard` writes it; `/art` paints painting 1 to it; `validate-storyboard` warns when it's missing on v3.1 videos. |
| C4 | **Loop shift (code only, free).** The last plan item gets `loopShift: grade-night \| grade-ash \| grade-red \| flicker-off \| flicker-on \| ripple-mask \| darken` (Claude picks it in the plan; it must rest on the story's outcome). The renderer applies it to painting 1 only while the last clip lands, then eases it back within the final ~8 frames so frame N-1 ≈ frame 0 and the replay is seamless. Reuses the existing flicker/ripple/mask code in `renderer/src/paintings/`. |
| C5 | **Audio loop.** `make_score.py` gets a `--loop` ending: the coda resolves to the opening chord at full section level and is cut on the beat (no tail). In `renderer/src/Video.tsx` (~line 239), when the storyboard loops (one-take loop), the 1 s fade-in and 2 s fade-out become 50 ms declicks. Ramayan's series tune: if it can't loop-match, a short (0.3 s) fade is acceptable. |
| C6 | **Ramayan outro dropped** for new videos: `bookends.outro` → `legacyBookends` (the existing lore pattern in `lib.mjs:54` / `make_voice.py:152`). |

### D. Upload kit (`/publish`)
| # | Requirement |
|---|---|
| D1 | Instagram caption **line 1 = the hook as a question** in fresh words, in every niche (replaces the gods-doomsday-only `instagramHook`, which becomes the default). `<emoji> Name — title` moves to line 2. |
| D2 | **Comment line** right after: a binary choice from the story ("Arrow or curse — which would you pick?"). Fixes the dangling promise in `/draft`. |
| D3 | **Hashtags 5-8** in the Instagram caption, YouTube description and lore description, with the required tags (#TheLoreScroll, #Doomsday + the mythology's doomsday tag, `filmLink.hashtag`) counted inside the 8. |
| D4 | **Vertical thumbnail = frame 1:** painting 1 + the Screen hook words (`make_thumbnail.py --lines` from the hook). The 16:9 thumbnail keeps today's 2-4-word rule and painting choice. |

### E. YouTube Shorts (same video, its own packaging)
The video changes (A-C) apply as they are: Shorts also judges the first seconds (viewed vs swiped away) and the
average % viewed. Only the kit differs:
| # | Requirement |
|---|---|
| E1 | YouTube title = the hook question (about 40 characters show on a Short), with the title alternatives below it. |
| E2 | A new `PINNED COMMENT` line in the YOUTUBE section of `upload-details.txt`: the same binary choice line as D2. |
| E2b | (owner, 2026-12-17) The same choice line also ends the YouTube description, just before its 3 hashtags, so it is the first comment, in the Instagram caption (line 3) and in both descriptions. Posted and pinned by hand. |
| E3 | YouTube hashtags: 3, in the description (the same 5-8 rule as D3 for the full list in tags). |

**Out of scope (owner, 2026-12-16):** Studio UI improvements (retention timeline, seam check, phone preview, hook
lineup, gate checklists and so on). Studio only gets what A4 needs to work: the measured length on the card, the
art-block message and the Suggest trims button.

## Files to change

- **Config/schema:** `niches/{gods-doomsday,lore,slavic,ramayan,_template}/config.json` (A1, A2, B1, B8, C6, `format.v30`), `schema/niche-config.schema.json` (`targetSec`, `longCut`, `v30`), `schema/storyboard.schema.json` (`hook`, `opener`, `loopShift`).
- **Checks:** `scripts/lib.mjs` (`isRetentionScript`, `hookTextProblems`, format selection, parse new Notes keys), `scripts/check-script-v3.mjs` (B1-B7, long cut), `scripts/validate-storyboard.mjs` (A5, C3, C1 hook checks).
- **Voice/music:** `scripts/voice/make_voice.py` (`--measure`), `scripts/music/make_score.py` (`--loop`).
- **Renderer:** `renderer/src/types.ts`, `Captions.tsx`, `Video.tsx`, `paintings/Painting.tsx`, `clips/OneTake.tsx`, `clips/Clip.tsx`.
- **Studio:** `ui/server/claude.mjs` (length block + Suggest trims run), `ui/server/commands.mjs` (measure command after the plan), `ui/server/board.mjs` (show the measured length on the card), `ui/server/files.mjs` (`syncVoiced`/Update the words keep `hook`).
- **Skills/docs:** `.claude/skills/draft/SKILL.md`, `storyboard/SKILL.md`, `art/SKILL.md`, `publish/SKILL.md`, each niche's `script-guide.md`/`style-sheet.md`/`niche.md`, `docs/pipeline-flow.md`, `CLAUDE.md` (v3.1 summary), `art/README.md` (opener, loopShift). Save this PRD as `docs/prd-retention-v3.1.md`.

## Build order
1. Config + schema + `lib.mjs` format selection (old videos keep their v3.0 checks).
2. Script checks + `/draft` skill → test on one new idea.
3. `--measure` + Studio art block + Suggest trims.
4. Renderer: hook label, caption delay, loop shift, audio declick; `make_score --loop`.
5. `/storyboard`, `/art`, `/publish` skills; docs.

## Verification
- `node scripts/check-niche.mjs <niche>` passes for all five configs.
- **Old videos unchanged:** run `check-script.mjs` and `validate-storyboard.mjs` on every existing script/storyboard (e.g. `ideas/gods-doomsday/fall-of-dwarka.script.md`). The results match before and after.
- **New script:** draft one test script. check-script refuses: a 13-word hook, a missing Re-hook/Reversal/Send, a Screen hook that repeats the spoken hook, and 135 words in gods-doomsday. It accepts `Cut: long` at 60 s with a reversal.
- `make_voice.py --measure` on a plan storyboard writes `length.json` only (no `voice.wav`, no voiced storyboard). An art run in Studio is refused at 58 s and allowed at 52 s.
- Render a preview of the test video: hook text shows 0-3 s with no captions under it; captions start after; the last frames show the loop shift and frame N-1 matches frame 0 (compare stills with ffmpeg); the music has no audible fade at the seam (play the file on loop).
- `/publish` dry run: caption line 1 is a question, line 2 the title, then the choice line; 5-8 hashtags; the vertical thumbnail shows painting 1 with the hook words; the YOUTUBE section has the hook-question title, a PINNED COMMENT line and 3 description hashtags.

## As built (2026-12-16)

Implemented as above, with these differences (decided while building; the owner is told in the handover):
- **Scope mechanism:** instead of a `format.v30` block and detecting `## Screen hook`, the project's existing pattern:
  the new rules live in config `format.retention` ({targetSec 50, maxHookWords 12, longCut}); every existing video is
  listed in `format.videoLimits[slug]` with its old limits and `retention: null` (pre-v3.0 videos: `format.legacy`,
  which also gained `retention: null`; slavic got a `legacy` block for its two hook-format scripts). `retentionOf()`
  in `scripts/lib.mjs`. All 26 existing scripts and 51 storyboards check exactly as before (diffed).
- **Word bands corrected from measured voices.** The real pace (with pauses) is about 2.0 words/s in gods-doomsday,
  2.1-2.4 in slavic and lore, 2.5 in ramayan, so the A1 bands would have run 55-60 s. Built: gods-doomsday 90-108
  (long cut 118), lore and slavic 96-118 (128), ramayan 104-126 (138), `_template` 96-118 (128).
- **`ripple-mask` dropped** from `loopShift` (it needs the painting's own mask inside the one-take track); the
  shifts are `grade-night`, `grade-ash`, `grade-red`, `darken`, `flicker-off`, `flicker-on` (`renderer/src/LoopShift.tsx`).
- **The default score is made after the measurement**, not after the plan, so the loop score has the video's exact
  length (`make_score.py --loop --seconds`; whole bars, tempo nudged a few percent, last bar = the opening chord,
  30 ms declicks). Studio sets `audio.musicLoop` when a loop score is put in use; only then does the renderer use
  50 ms declicks instead of fades (old videos render unchanged; non-loop scores are byte-identical to before). A new
  measurement that changes the length remakes the default loop score, never the owner's own non-loop pick.
- **The screen hook** is its own overlay (`renderer/src/HookText.tsx`, 3 s from the first spoken scene), not a label;
  the first scene's label waits for it (`SceneTitle afterSec`). It is in the script's approval hash (only when present).
- **Suggest trims** is a draft "Request changes" run with a message Studio writes (`trimMessage`, `ui/server/files.mjs`).
- **Ramayan `hookStartsWith: "Why"`** stays in the config: only the pre-v3.0 checker reads it; new scripts are told not
  to open on "Why" (skill and script guide).
- **Verified:** check-script refuses a 13+ word hook, missing Re-hook/Reversal/Send/Loop, a late reversal, a screen
  hook that repeats the spoken hook, and over-length; accepts a long cut. `--measure` matched a real voiced length
  (70.17 s vs 70.2 s) and wrote only `length.json`. lengthInfo: missing / stale (narration or speed) / over / ok.
  Rendered stills: hook text on frame 0 with no captions, captions after 3 s, the night grade near the end, and the
  last frame matching frame 0. Not yet run end to end in Studio (the server needs a restart to load the changes) and no
  real v3.1 video has been made yet.
- Length tolerance (owner, 2026-12-16): config `format.retention.toleranceSec` (3 s in every niche). The measured length may run that far past its cap (58 s; long cut 63 s) before art is refused, and a voiced storyboard that far before validate-storyboard errors. The script word band and estimate are unchanged.
