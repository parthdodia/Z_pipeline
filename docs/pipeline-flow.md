# Pipeline flow: v3.0 (2026-12-08)

How a niche becomes finished vertical shorts. This is the one manual; `project-status.md` is the log
of how it got here. Claude writes (in chat or from LoreScroll Studios), OpenArt (GPT Image 2.5 Flare,
Vivix W1 camera-led takes from 2026-12-16, PixVerse V6 before; paid credits) paints and animates, and everything else is free and runs on this machine:
Kokoro speaks, faster-whisper times the captions, Depth Anything makes depth maps, the music is made
in code, Remotion renders. From 2026-12-20 ElevenLabs (paid credits) can give a niche its narration, music and
missing sound effects instead (mahabharata first); see "ElevenLabs audio" below.

A one-page view of this manual (private Artifact): https://claude.ai/artifact/JxcEPvBc2SqvB8RBHquQks.
When this file changes, update that page too.

Studio app design (post-revamp): `docs/ui-app-design.md` v0.2.

**Pipeline v3.1, the retention rules (owner, 2026-12-16; `docs/prd-retention-v3.1.md`).** For scripts drafted from
2026-12-16 (config `format.retention`; every video made before is listed in `format.videoLimits` with
`retention: null`, or covered by `format.legacy`, and keeps its rules). Same gates, same flow, plus:
- **Script (gate 1):** 45-55 s (gods-doomsday 90-108 words, lore and slavic 96-118, ramayan 104-126); a long cut
  (55-60 s, `Cut: long` in the Notes) only for a second reversal. Present tense; a hook of at most 12 words; a
  re-hook in paragraph 2; a reversal by the middle; a send line in the last two paragraphs; the loop; a
  `## Screen hook` (3-6 words for the first frame, approved with the script). `check-script` enforces them.
- **Measured length (after the plan, automatic):** `make_voice.py --measure` writes `storyboards/<slug>.length.json`.
  Studio refuses every art run until it is measured, up to date and within the cap plus the tolerance (`retention.toleranceSec`, 3 s, owner 2026-12-16: 58 s; long cut 63 s; the script word band stays the writing target); over it,
  the Scene Planning card offers **Suggest trims** (a Claude run on the script, back to gate 1, then Update the words,
  which measures again).
- **Music: ElevenLabs only** (owner, 2026-12-23; every niche): after the first voice run, **Make the music** on the Sound
  card (two 70 s takes, each looped at the voiced length), pick a loop, run voice again; the board's Sound step waits for
  it and highlights the button. The code-made score (`make_score.py`), series tunes and `make_fusion.py` are retired;
  older videos keep their music. The storyboard's `audio.musicLoop` makes the renderer play a loop with 50 ms declicks
  instead of fades.
- **Picture:** the first scene shows the screen hook for 3 s from frame 0 (captions and its label start after it);
  painting 1 opens close on a face, an eye or an object (`plan.opener`); the last painting's `plan.loopShift`
  brings painting 1 back at the loop with one change made in code (`renderer/src/LoopShift.tsx`).
- **Kit (gate 5):** Instagram line 1 is the hook as a question, then the title line, then a binary comment choice;
  YouTube title = the hook question, a `PINNED COMMENT:` line, 3 description hashtags; the choice line is also the
  first comment and the YouTube description's last line before its hashtags (owner, 2026-12-17; I post and pin it); the kit run
  writes 6-8 options in different ending styles (`comment-options.json`) and I pick one on the Upload kit card (two
  dropdowns: ending style, then the line) before Approve kit, which stays off until I do; 5-8 hashtags elsewhere; the
  vertical thumbnail is painting 1 with the screen hook's words.
- **Ramayan:** no outro and no "Why" hook rule for new videos (`legacyBookends`, `format.legacy`).

**ElevenLabs audio (owner, 2026-12-20; `docs/prd-elevenlabs.md`).** Narration, music and missing sound effects come
from ElevenLabs (Creator plan, 131k credits a month) through its MCP. Narration and music are **Studio buttons**
(owner, 2026-12-21), like the art runs: the owner confirms the ElevenLabs credits, a headless Claude run (the `audio`
model, Sonnet) starts the generation through the MCP and polls it; Studio records the finished result from the run's
own output (`ui/state/eleven/<job id>.json`: links, word timings, prices) and `ui/tools/eleven_tool.mjs` saves from
that record, so no timing or link is retyped. Sound effects are still made in a chat. Niches on it: **mahabharata** (voice Cedric K,
`aeRRtStOTA4yfgjsd8Bd`, eleven_v4, 1.05x). Other niches keep Kokoro for the voice; their music is ElevenLabs too (owner, 2026-12-23). Same five
gates; the whole flow for such a video (✋ owner, 🤖 automatic, 🔘 Studio button (a Claude run), 💬 Claude in chat, 🔊 ElevenLabs):

| # | Step | Who | What happens |
|---|---|---|---|
| 1 | Idea → fact sheet | 🤖 `/research` | One page: the story in 8-12 sourced lines, sources, quotable line, candidate hook |
| 2 | Script | 🤖 `/draft` → ✋ **gate 1** | The story told straight, 45-55 s, hook, re-hook, reversal, loop |
| 3 | Names check | 🤖 Studio | Web check of each unfamiliar name; confident respellings applied |
| 4 | Storyboard plan | 🤖 `/storyboard` | One painting per scene: briefs, figures, wardrobe, transitions, clip briefs |
| 5 | 🔊 **Narration take** | 🔘 Studio: **Record the narration** (Scene Planning card, length line) | The voice reads the **whole approved script in one take**; saved with its word timings in `art/videos/<slug>/voice/` (`.mp3` + `.json`, the `.json` checked word for word against the script). ~350 credits. After the names check, because a name cannot be fixed once recorded (a fix = a new take with the respelling in its text). `eleven_tool.mjs save-take` checks every word against the storyboard's narration; when it matches, Studio sets the storyboard's `audio.tts` (`engine: "elevenlabs-take"`, `take`) and measures the length. A mismatch is reported, never used. The plan does not measure on its own until the take exists. Until the take is recorded and the length fits, the board keeps Scene Planning amber ("Next: Record the narration") and Scenes grey (waiting), and the Art card shows the same narration line at the top (owner, 2026-12-21) |
| 6 | Length check | 🤖 `make_voice --measure` | Within 58 s; if over, raise `speed` (1.05-1.15x, a pitch-kept stretch of the take), only then Suggest trims (back to gate 1) |
| 7 | 🔊 **Sound library top-up** | 💬 MCP → ✋ by ear | From the plan's pictures, the sounds the library lacks, 2 versions each (~50-170 credits), in `sfx-sources/generated/<date>-<slug>/` with a `manifest.json`; the owner listens; approved ones are cut and levelled (`prep_generated.py <batch>`), adopted (`adopt.py`, a second take as `<id>-2 --like <id>`) and measured (`measure.py`). Runs alongside the art. Goal (owner, 2026-12-20): a wide library of our own generated sounds, in the end only those |
| 8 | Character and wardrobe sheets | 🤖 OpenArt | Library items first; one combined wardrobe sheet for what is new |
| 9 | Paintings | 🤖 OpenArt → ✋ **gate 2** | All scenes in one grid |
| 10 | Clips | 🤖 Vivix takes → ✋ **gate 3** | One take per two paintings, joins checked; a bad clip remade on its own |
| 11 | Fill | 🤖 `/storyboard fill` | Depth, camera, seams, inserts, **sound cues** from the library (beds across scenes, one-shots on their words, no repeats) |
| 12 | 🔊 **Made-to-measure sounds** (only if needed) | 💬 MCP → ✋ by ear | A sound sized to a clip's action where the library has none; approved ones join the library |
| 13 | Voice stage | 🤖 `make_voice` | Cuts the take into the scenes, Whisper checks every word, captions, scene lengths. Free (reuses the take) |
| 14 | 🔊 **Music** | 🔘 Studio: **Make the music** (Music card, after voice) + 🤖 `eleven_loop.py` | Two **70 s instrumental** takes (Music v2.5, `instrumental: true`), the prompt describing the sound and a loose arc (never second-by-second cues: they are not followed), ~1,050 credits; `eleven_loop.py --start auto` picks the best window at the video's exact length (level, tone and, since 2026-12-22, the same notes second by second through the join), crossfades its end into its opening over 3 s (the loop) and dips 1.5-4 kHz for the voice; takes in `art/videos/<slug>/music/`, loops in the assets (`eleven_tool.mjs save-music` does both); the first loop goes in use only when the video has none of its own, the owner picks on the Music card; run the voice stage again (free). **The loop always fits** (owner, 2026-12-22): after every voice run and before every render Studio remakes a loop whose length no longer matches the video (`fit_loop.py`, Fit the music loop: the same take or score seed, only `audio.music` changes), and validate-storyboard refuses a loop of another length. No code score is made on these niches |
| 15 | Separate files | 🤖 | Narration and music as aligned WAVs in `art/videos/<slug>/stems/` (kept after upload) |
| 16 | Preview | 🤖 → ✋ **gate 4** | Music level slider and Sounds panel live on the Preview card |
| 17 | Final | 🤖 | `FinalCut/<NN>-<slug>/<slug>-vN.mp4` |
| 18 | Upload kit | 🤖 `/publish` → ✋ **gate 5** | Title, description, tags, captions, thumbnails, comment choice |
| 19 | Upload | ✋ (or **Publish** in Studio) | Marking uploaded cleans the preview files; art, stems and finals are kept |
| 20 | Day-7 results | ✋ | On the Uploaded page |

- **Cost a video:** about 1,400-1,600 ElevenLabs credits (narration ~350, music ~1,050, sounds 0-170): about $0.28 at the
  MCP launch price, $0.56 at full price. Every spend gets a `kind: "elevenlabs"` entry in `docs/credits-ledger.json`
  (Studio's runs add it themselves from the generations' prices; Credit usage shows it as ElevenLabs).
- **A script change after step 5 needs a new take:** the voice stage refuses narration that is not in the take.
- `/pronounce` on such a niche tests respellings with Kokoro (a take cannot say new words); listen to names at gate 4.
- **Before the first upload with ElevenLabs audio:** confirm ElevenLabs' terms for commercial use of voice, music and
  sound effects, and whether the description needs a credit line.

**New videos only (owner, 2026-12-08).** This flow is for videos started from 2026-12-08. Videos made before
it keep their old flow, unchanged: hook and ending options in the script (`check-script.mjs` hands those scripts to
`check-script-v2.mjs`, the checker as it was), the long lore dossier approved before the script, the names gate
(ramayan: every name waits for the owner), the storyboard plan approval, each character, painting and clip approved
and then the art set, Fill clicked by the owner, the niche's voice speed and no credit cap. Studio tells them apart
by the script (or, before a script, by the dossier) and marks them `legacy`; their Claude runs follow each skill's
`legacy-v2.md`. Preview, final and kit are the same for both.

```
idea ─► fact sheet ─► script ─► [1 SCRIPT] ─► storyboard plan (automatic)
     ─► character sheets ─► scenes ─► [2 SCENES] ─► clips ─► [3 CLIPS]
     ─► fill (automatic) ─► voice ─► captions + music ─► preview ─► [4 PREVIEW] ─► final MP4
     ─► upload kit ─► [5 KIT] ─► the owner uploads ─► day-7 results logged
```

The five gates in [brackets] wait for the owner's explicit OK; no other step waits for the owner, and no
Claude run ever approves anything. Gates are approved **in batches by type** across the week's videos
(all scripts in one sitting, all scene sets in one, all clip sets in one, previews and kits as each video
finishes): about five sessions a week for 4-5 videos.

## At a glance

| # | Stage | Chat command | Studio | Output | Gate |
|---|---|---|---|---|---|
| 0 | Niche (retired 2027-01-01: one channel, `hindu-epics`) | - | - | `niches/<name>/` | - |
| 1a | Fact sheet | `/research <niche> <idea>` | Fact sheet card | `ideas/<niche>/<slug>.sources.md` | - |
| 1 | Script (10 beats) | `/draft <niche> <idea>` | Script card | `ideas/<niche>/<slug>.script.md` | **1 script** |
| 1b | Names (web check) | `/pronounce` | Script card, review line | `niches/<niche>/pronunciations.json` | - |
| 2 | Storyboard plan | `/storyboard <script>` (automatic) | Storyboard card | `storyboards/<slug>.storyboard.json` | - |
| 3 | Art: sheets, scenes, clips | `/art <script>` | Art card | `art/characters/`, `art/videos/<slug>/` | **2 scenes**, **3 clips** |
| 3b | Fill | `/storyboard fill <script>` (automatic after gate 3) | - | the storyboard, filled | - |
| 4 | Sound, preview, final | `/produce <storyboard>` | Sound, Preview cards | `out/<slug>-preview.mp4`, `FinalCut/<NN>-<name>/<slug>-vN.mp4` | **4 preview** |
| 5 | Kit, upload, results | `/publish <voiced storyboard>` | Final Kit card, Uploaded page | `upload-details.txt`, two thumbnails | **5 kit** |

### Rap reels (niche `cinematic`, `format.style: "cinematic"`; owner, 2026-12-26, rap by default 2026-12-28)

No script, narration or renderer: a reel of 38-44 s cut to a rap that tells the story. Plan and reasons:
[prd-cinematic-niche.md](prd-cinematic-niche.md), section L. An instrumental with text cards only when the owner asks. Everything runs from Studio's cards; the same stages and gates:

| Step | Studio card | Files | Gate |
|---|---|---|---|
| Fact sheet | Fact sheet | `ideas/cinematic/<slug>.sources.md` | - |
| Shot sheet with the lyrics, a verse for every line (Claude, `scripts/cinematic/check-shots.mjs`) | Shot sheet | `ideas/cinematic/<slug>.shots.json` | **1** |
| **Make the rap**: the beat first, then one ElevenLabs rap on that beat (more only when asked), before the boards; checked against the lyrics, the shots timed to it (`rap_take.py`); missing last lines: **Make the ending and join it** | Music and boards | `art/videos/<slug>/music/rap-N.mp3`, `.wav`, `.json` | - |
| Optional prologue: its words on the Shot sheet card (gate 1), then **Record the prologue**, one ElevenLabs take; `scripts/cinematic/prologue.py` adds the drone and drums and times the words, `assemble.py` starts the rap under its last words | Shot sheet; Music and boards | `art/videos/<slug>/voice/prologue-N.mp3`, `.wav`, `.json` | - |
| Instrumental instead: edited to the shot times (`edit_music.py`) | Music and boards | `take-N.mp3`, `edit-N.wav` | - |
| Boards: six panels a picture, one panel a clip (`ui/tools/cinematic_tool.mjs save-board`); a slideshow follows by itself | Music and boards | `art/videos/<slug>/boards/`, `panels/C1.png` | **2** (with the music pick) |
| Clips: Vivix W1, 5 s each; **Reverse** plays one backwards for free (`reverse_clip.py`) | Clips | `art/videos/<slug>/clips/c1.mp4` (`c1-v2.mp4` a remake) | **3** |
| Preview, full 9:16, the lyrics as captions (`assemble.py`) | Preview | `out/<slug>-preview.mp4` | **4** |
| Final and kit | Final Kit | `FinalCut/<NN>-<slug>/` | **5** |

---

## 0. Niche (once per channel)

`niches/<name>/`: `niche.md` and `style-sheet.md` (the human brief and feel), `config.json` (what the
code enforces), `pronunciations.json`, `voice/` and `video/` (intro and outro), `music/`. Keep
`niche.md`, `style-sheet.md` and `config.json` in agreement. Check: `node scripts/check-niche.mjs <name>`.

**From 2027-01-01 there is one open niche, `hindu-epics` ("The Epic Paradox")**, for every new video
(`docs/prd-hindu-epics-single-niche.md`). The others are closed (config `archived: true`): no new videos, but every step
of an existing one still works. Their settings below are kept for those videos.

**Hindu Epics settings** (`niches/hindu-epics/config.json`):

| Setting | Value |
|---|---|
| Length | 45-55 s, 104-126 words (aim for 104-120), 7-9 paragraphs; long cut 60 s / 138 words |
| Voice | ElevenLabs Cedric K, speed 1.05, one take of the whole script |
| Art | 7-9 paintings, two-painting takes, at most 3 quick transitions, camera moves, location sheets; 1,200-credit cap |
| Sources | Griffith for the Ramayana, Ganguli for the Mahabharata; later tellings named |
| Lettering | `theme.lettering: "cream-gold"`: screen hook in Yatra One, bottom third (the character stays in the top two thirds of painting 1), one *starred* word in gold; labels in Shirorekha Mandir; no glow. Captions stay Cinzel. Thumbnails: Yatra One, palette `cream-gold` |
| Music and sound | an ElevenLabs loop per video at 0.126 (-18 dB), asked to swell at the reversal; our own sound effects, one a scene at most (a transition's whoosh counts), none in the first 3 s except one impact under a bodily hook |
| Script checks | `format.paradox` (`scripts/paradox.mjs`): the hook is a statement naming a fact-sheet figure; Notes lines Epic, Hook type, Carry, Send to, Send, Send mode; a folk tale needs its on-screen label |
| Run number | set once when the draft starts (`assignRun`; in a chat `studio-tool run-number`): odd videos speak the send line, even ones don't. It is in every Instagram caption and pinned comment |
| Kit checks | the title names the main character and the epic (`{epic}`); the send line is in the caption and the pinned comment |
| The verse | Ramayana videos only, when the fact sheet has one |
| Topics | `ideas/hindu-epics/backlog.md`, two Ramayana for each Mahabharata |

Lore settings (`niches/lore/config.json`):

| Setting | Value |
|---|---|
| Length | 35-70 s in total; about 90-135 words of script (`check-script` reaches 70 s at about 135-140) |
| Voice | Kokoro `af_nicole`, speed 1.2; `wordsPerSecond` 2.4 (measured at the old speed 1.15) |
| Script | 10 beats, 130-160 words (`format.beats`, `wordsMin`, `wordsMax`); the hook is beat 1; sources required; scripture and later tradition kept apart |
| Art | at most 10 paintings and 10 clips per video (`maxPaintings`, `maxClips`); hard cap 1,200 OpenArt credits (`budgetCredits`) |
| Intro | `video/intro.mp4` (question mark) + "Have you ever wondered why?", then 0.4 s. The video is cut at the end of the intro scene with a 0.3 s fade (`videoEndsWithScene`), so the hook opens on scene 1 |
| Outro | 1.0 s after the last line (`pauseBeforeSec`), then `video/outro.mp4` (logo, sound at 35%) + "Every myth hides a reason, and every reason tells a story." The last story picture stays on through the pause and the outro video fades in over it (0.5 s, from the sign-off voice); the outro scene's own picture is never shown. |
| Captions | on for the script, off over the intro and outro |
| Music | a video's own score (`make_score.py`), made by default when the storyboard plan is built (no gate); the owner can regenerate it (Music card) and hears it at the preview gate. Until then the niche default `music/lore-ambience.wav` (ours). 0.10 under speech, about +4 dB in pauses of 0.9 s or more, 1 s fade in, 2 s fade out |
| Sources | Indian, Greek, Norse and Egyptian primary texts in published translation (`accuracy.acceptableSources`) |
| Output | 1080x1920 portrait, 30 fps |

**Ramayan settings** (`niches/ramayan/`, from 2026-11-26): the "Ramayan: the Why" series on the same
channel. Every Ramayana topic now goes here: the reason the text gives for a famous event or choice.

| Setting | Value |
|---|---|
| Same as lore | `theme` (so thumbnails and captions match), 10 beats / 130-160 words, ≤10 paintings and ≤10 clips, the 1,200-credit cap, the default music (lore's, by path), FinalCut numbering |
| Voice | **Kokoro `bm_lewis`** (British male; owner, 2026-11-28), speed 0.94, `en-gb`, about 2.7 words a second; `wordsPerSecond` 2.6 (from the samples, to check on the first voice run). Name respellings carry over; re-listened in Lewis via `out/pronunciation/ramayan/review.wav` |
| Length | `check-script` allows 45-75 s in total; a 10-beat script (130-160 words) lands at about 48-56 s |
| Different | its own `niche.md` with the series rules (the why must be in the text; every version named; explain, don't excuse), `script-guide.md`, backlog `ideas/ramayan/backlog.md`, `pronunciations.json` (seeded from lore's approved Hindu names) |
| Intro and outro | no intro: the video opens on the hook. **Its own ending** (owner, 2026-11-28): 1 s after the last line, `niches/ramayan/video/outro.mp4` (from 2026-11-29: the title card, a palm-leaf manuscript with रामायण, a bow-and-arrow seal, a diya and RAMAYAN / THE WHY, animated with PixVerse V6 from the owner's painted image; 1080x1920, 5 s, made seekable; the download in `video/originals/`, the earlier code-made sun logo in `video/old/`) with the tag "This is Ramayan: The Why." (`voice/outro.wav`, bm_lewis 0.94, Ramayan = raa-MAA-yun). Just before it, the script's last beat closes the loop the hook opened (v3.0; the seven ending shapes of 2026-12-01 are retired) |
| Names | as in every niche (v3.0): Studio approves every name after the web check (its respelling, or as written) and records them; the owner reviews them on the Script card's non-blocking line. **Pace test:** the next Ramayan script is voiced at 1.0 as a per-video setting (Sound card); the config stays 0.94 unless the owner changes it |
| Sources | Valmiki as the baseline (`ramayan-griffith`, books 1-6); later tellings named. Book 7 and the Ramcharitmanas are not in the library yet |
| Blocked words | current-politics words (`language.blockedTopics`); never the trending film's title or cast |
| Music | **one series tune** (owner, 2026-11-28): `make_score.py --style ramayan --mode <raga>` (sitar, bansuri, santoor, strings, choir, hand drums; Yaman, Bhupali, Desh, Shivaranjani or Hamsadhwani; never Bhairav), 80 s, in `niches/ramayan/music/`; picked or generated in Library > Music; `music.perVideo: false` (no automatic tune per video) |
| The verse | the fact sheet's `## The verse` (older videos: the dossier's): the Sanskrit shloka where the reason is spoken, from `ramayana-sanskrit` (Sanskrit Wikisource, all seven kandas), checked letter for letter by `check-dossier`, part of the fact sheet's quotable line. It opens the YouTube and lore descriptions (Devanagari, transliteration, ref, Griffith's lines, meaning), and appears on screen in the scene where it is spoken or named: title = first half, caption = second (the renderer sets Devanagari in Nirmala UI, 46 px) |
| Slugs | plain and unique across all niches (`kaikeyi-exile`); the FinalCut folder is `<NN>-<slug>` (the whole slug, owner 2026-12-17). In Studio, pick `ramayan` in the niche dropdown |

**Slavic settings** (`niches/slavic/`, from 2026-12-05): "Forgotten Beings", the owner's 7-video test
(six Slavic beings and one Celtic bridge; the plan's rules in `niches/slavic/niche.md`, the videos and the
plan's per-video notes in `ideas/slavic/backlog.md`).

| Setting | Value |
|---|---|
| Same as lore | `af_nicole` 1.2, 10 beats / 130-160 words, ≤10 paintings and ≤10 clips, the 1,200-credit cap, `theme`, the intro and outro (lore's files, by path), the default music (lore's, by path), FinalCut numbering |
| Different | Slavic and Irish sources (`accuracy.acceptableSources`); reconstructions labelled every time (Veles, Mokosh, Chernobog); current regional politics blocked (`language.blockedTopics`) |
| Length | no upper limit (owner, 2026-12-05): `maxSec` 180, the Shorts and Reels ceiling (the schema needs a number); minimum 35 s. The plan's scripts run 134-142 words, about 63-67 s |
| Sources | no Slavic or Irish texts in the local library yet, so the fact sheets are web-led |
| Music | no Slavic style in `make_score.py` yet: pick a style on the Music card (Aos Si is detected as celtic) |
| Comment question | spoken in the last beats (v3.0, as in every niche); also in the upload kit |
| Slugs | `baba-yaga`, `aos-si`, `leshy`, `veles`, `mokosh`, `domovoy`, `chernobog`. In Studio, pick `slavic` in the niche dropdown |

## 1. Fact sheet, then the script

**Idea:** Studio's Ideas screen (backlog card → **Start this video**) writes `ideas/<niche>/<slug>.md`
with a worksheet. Its "to verify" lines are leads, not facts.

**Fact sheet** (`/research`; Studio: Fact sheet card, **Research the lore**, Opus; **no gate**): Claude searches
the **local source library** first (`sources/`: public-domain primary texts with their book and line numbers;
`scripts/sources/search.mjs`, `show.mjs`), quotes only from it, and uses the web only for what it lacks.
It writes one page, `ideas/<niche>/<slug>.sources.md`:

| Section | What it holds |
|---|---|
| `## The story` | 8-12 short fact lines, each citing `[S# book.lines]` |
| `## Sources` | `[S1]` author, work, book and lines, translator and year, licence, site, link, date opened; primary texts first |
| `## What survives vs reconstruction` | what is attested and what is rebuilt later (for Slavic: the Veles 1974 and Mokosh / Paraskeva notes) |
| `## The quote` | the quotable line with its exact citation, or the line "No quotable line survives in any source" |
| `## Hook candidate` | the best first spoken line, as a candidate (the script decides) |
| `## Characters` | what the text says about each character, two lines each |

Check: `node scripts/check-dossier.mjs <fact sheet>` (the six sections, every fact line cited, every source with
an id and link, the quote word for word at its cited lines when it comes from the library, the reconstruction
labelled, nothing uncited). Older videos keep their long dossiers; the check still reads that shape.

**Auto-draft and flags (owner, 2026-12-21):** in Studio a research run that leaves a fact sheet runs this check by
itself, and a passing check on a video with no script yet starts the draft (`draftAfterResearch`, ui/server/edits.mjs).
A failing check stops there for the owner. At gate 1 the Script card shows the fact sheet's flags above the script:
every "What survives" line that is not plainly attested (later sources, folk records, uncertain readings,
reconstructions), a missing quote, what was left out, and (folded) what the text never says about each character.

**The library** (`sources/README.md`; Studio: Library › Sources), 13 works:
- Greek (Perseus): Ovid's *Metamorphoses* (More 1922), Apollodorus (Frazer 1921), Hesiod's *Theogony* and
  *Works and Days* (Evelyn-White 1914), Homer's *Iliad* and *Odyssey* (Murray).
- Indian (Project Gutenberg): the *Mahabharata* (Ganguli, all 18 books), Valmiki's *Rámáyan* (Griffith).
- Egyptian (Project Gutenberg): Budge's *Legends of the Gods* (the Destruction of Mankind, Isis and Ra, ...).
- Norse: the *Poetic Edda* (Bellows 1923) and the *Prose Edda* (Brodeur 1916) from Wikisource; the older
  Thorpe (1866) and Anderson (1880) translations from Project Gutenberg.

Not in it (web instead): the Ramcharitmanas (Growse) and the Vishnu Purana (Wilson) exist only as scans
with OCR errors.
Every later step takes its facts from the fact sheet: the script, the storyboard briefs, the art research, the clip
briefs and the kit's "complete lore". Editing it after the script was approved marks the script out of date.

**Script** (`/draft`; Studio: Script card, **Draft script**, Sonnet, no web tools): the **10-beat format**.

**Story format (owner, 2026-12-10; niches with config `format.style` `"story"`: slavic, and lore and ramayan from 2026-12-12; new lore videos have no intro or outro, ramayan keeps its outro tag "This is Ramayan: The Why."; their old videos keep the old format and intro/outro via `format.legacy` and lore's `legacyBookends`):** instead of the 10 beats
below, the true story from the fact sheet told straight: the strangest true moment first, a named person in trouble
early, something new every few lines, no footnotes and no questions to the viewer in the voice, an ending that pays
off the hook. One paragraph = one scene = one painting = one clip, at most 10; 130-190 words. `check-script` warns
on footnote phrases and mid-story questions. Rules: `/draft` step 4; model: `niches/slavic/script-guide.md` section 0.
Mahabharata (owner, 2026-12-19): told like a thriller, true to the text (short hard sentences at the turns, a gap in
the hook, a clock in the re-hook, speech paraphrased in the characters' mouths, the prophecy paid off on screen, an
ironic last line, then the loop); model: the Gandhari script in `niches/mahabharata/script-guide.md`.

1. **Facts:** only from the fact sheet; every Sources line cites its `[S#]` ids; no new research. A
   fact the sheet lacks goes back to `/research`. (Videos made before v3.0 keep their old scripts.)
2. **The format:**
   - 10 beats, ~14 words each, 130-160 words in total, ~48-56 seconds. One beat = one painting = one clip.
     In the script file each beat is one paragraph (blank-line separated) under `## Narration`.
   - Beat 1 is the hook, as the first spoken line: the strangest or most impossible line in the story.
   - Present tense, spoken lines; a verse or oath is quoted, not paraphrased.
   - One timeline: backstory is one line at most, the one that explains the choice.
   - One direct quote from a source (its citation on the source card, not in the voice); if none survives
     (Mokosh), no quote beat: the fact sheet says so and the script carries `no-quote-survives`.
   - A second reversal at the midpoint (beats 5-7).
   - One "you" beat (beats 9-10): the story turns to the viewer.
   - The loop closes only in the last beat: the last line answers the opening line.
   - The comment question is spoken in the voiceover and asks for a story, not a yes/no.
   - Footnotes (scholars, dates, disputed reconstructions) live on the on-screen source card, not in the voice,
     except a date that is itself the evidence.
   - Three title options: a claim title, a character title, a question title.
   Worked example (Maricha) and the worksheet: each niche's `script-guide.md`.
3. Check: `node scripts/check-script.mjs <script>` (10 beats, 130-160 words, each beat ≤ 22 words, the hook,
   the quote or the `no-quote-survives` marker, the "you" beat, the last beat different from the hook, the spoken
   comment question, length incl. intro/outro, banned phrases; with a fact sheet, every `[S#]` must exist in it).

**▶ Gate 1: script** (Status `approved`).

**Names** (after gate 1, no gate): Studio's web check (Claude "names" run) suggests a respelling for each
unchecked Hindu, Sanskrit or other non-English name, with IPA and sources, and Studio then approves every name
(owner, 2026-12-21; `approveAllNames`, ui/server/edits.mjs): the check's respelling, or as written when it has none,
recorded in the video's history. Names every earlier check already covered are approved at once. A wrong one is
fixed in Library > Pronunciations. The Script card shows a **non-blocking review line** per name
("Valmiki says “vaal-MEE-kee”"), editable by hand; names the scanner missed are added there
(`ideas/<niche>/<slug>.names-added.json`, Studio writes it). Nothing waits on names; a wrong name is heard at the
preview gate and fixed with a free re-voice. Respellings: hyphens split syllables (`RAA-vun`), CAPITALS mark the
stress, pieces are read as English words, exact phonemes go between slashes. The script and captions keep the
real spelling; only the voice hears the respelling.

## 2. Storyboard plan

Built automatically after gate 1 (Sonnet; **no gate**): the owner can read it and ask for changes, but no art
run waits for a click. It plans **exactly one painting per beat** (10 for a 10-beat script) and a clip brief for
every beat.

- Scenes: `intro` (`"clip": "intro"`, the intro text), the hook alone, pauses from the Notes
  (`"narration": ""`), script lines (1-2 sentences, words copied exactly), `outro`.
- The `intro` and `outro` scenes have **no picture** (no `visual`; owner, 2026-11-26): their bookend video
  plays over them. Studio shows the bookend video as their thumbnail; the validator warns if one has a
  picture, and the renderer ignores it (older storyboards). The hook's picture appears under the intro
  video's fade-out and plays from its start with the hook; the last story picture holds under the outro
  video's fade-in.
- `theme` and `audio.tts` copied from the niche config.
- Each picture is a **planned painting**: a `painting` visual with a `plan` and no file yet.

```json
"visual": { "type": "painting", "title": "A great jar",
  "plan": { "id": "5-jar", "brief": "Pandora alone in a dim storeroom, both hands on the lid of a huge clay jar, lamp light",
            "figures": ["Pandora"], "wear": { "Pandora": ["bridal-veil"] }, "clip": false,
            "animate": "Pandora lifts the lid; a dark mist curls out; slow push in." } }
```

| Field | Meaning |
|---|---|
| `id` | `<N>-<beat>`; also the file the art run makes: `art/videos/<slug>/scene-<id>.png` |
| `brief` | what the painting shows: who, the action, the place, camera, mood |
| `figures` | named figures, main character first |
| `wear` | per figure, the wardrobe items they wear in this painting (props only where the story has them; battle dress, owner 2026-12-23: every warrior fighting on a battlefield wears armour even when the passage never names it, except non-combatants, scenes away from the fight, or a source saying otherwise; no two figures in a painting share armour; a warrior keeps his across the video; storyboard skill "Battle dress"): `"<mythology>/<id>"` from the wardrobe library, or a bare id from the character's own wardrobe |
| `wardrobe.make` | (storyboard level, plans from 2026-12-19) every worn item that exists nowhere yet, for this video's one wardrobe sheet: `ref`, `for` (signature items), `folder`, `pair`, `description`, `basis` |
| `move` | (niches with `format.cameraMoves`, 2026-12-21) the painting's camera move: push, low-angle-push, crane-down, pull-back, short-arc, overhead; a move that needs an angle has it in the brief |
| `heroMove` | (same) true on the video's one hero move: the reversal or payoff painting, a move other than push |
| `location` | (niches with `format.locations`, 2026-12-21) the recurring place, `"<mythology>/<id>"` from `art/locations/` |
| `locations.make` | (storyboard level, same) the recurring places the location library lacks: `ref`, `name`, `description`, `basis`; one sheet each |
| `clip` | this beat gets a clip (v3.0: every beat does) |
| `animate` | one or two sentences on what the beat's AI clip shows |

Rules: one painting per beat (about 5-6 s); intro and hook share the hook's painting; at most `maxPaintings`.
On-screen text (reworked 2026-12-11): one-row labels (title at most 18 characters, caption at most 30) that show
for about 3 seconds and fade out, only for names, places, times and the moment, never source citations, no quota;
**label rules** (owner, 2026-12-12): never a source (book, author, chronicle, scholar, verse or page number), one
idea per row, at most two names in a row, no full stops; checked when typed in Studio, before the voice and at the render;
**names first** (owner, 2026-12-01): a
person or place the narration gives only by role ("a hermit's son", "that kingdom") shows its fact-sheet name
where it first appears (title = name, caption = who or where: "RISHYASRINGA" / "THE HERMIT'S SON",
"ANGA" / "KING LOMAPADA'S LAND").
Check: `node scripts/validate-storyboard.mjs <storyboard> --plan` (adds the plan checks; without
`--plan` a planned painting is an error).

Studio's Storyboard card is the **story breakdown**: line by line, narration, planned painting with its
brief, on-screen text and seconds (the camera column appears after Fill). Edit a scene to change a brief or
on-screen text. **Update scene plan from script** syncs the plan when the script changed (only the scenes
whose words changed); it is a sync tool, not a gate.

## 3. Art (painted niches)

Rules and folders: `art/README.md`; prompt wording: `art/prompt-templates.md`. Style: the Rama style
(angular planes like carved wood, dry-brush texture, warm golden key light, violet-indigo shadows).
One OpenArt folder per video (Personal Project / `<slug>`); every file is also saved in the project.

**Budget (hard cap, v3.0):** at most `format.budgetCredits` (1,200) OpenArt credits per video, 10 paintings
(`maxPaintings`) and 10 clips (`maxClips`). Prices (Studio's `COST`, `ui/src/components/claude.tsx`):

| Item | Credits |
|---|---|
| Character sheet | 20 |
| Wardrobe sheet | 20 |
| Scene painting, 1 reference | 24 |
| Scene painting, 2 references | 38 |
| AI clip (720p, 5 s) | 70 |
| Edit of an existing image | ~30 |

10 clips = 700; two sheets = 40; ten 1-reference paintings = 240 (980 in all); ten 2-reference paintings = 380
(1,120 in all). **Estimate first:** before any art spend, the whole video (sheets + wardrobes + paintings + clips)
is estimated against the cap. Over 1,200 it trims, without asking: (1) cheaper paintings first (fewer references,
38 → 24); (2) then 9 clips (saves 70); (3) only then stops and asks the owner. A run that would push the video
over the cap is refused. Spend is recorded per video in `docs/credits-ledger.json`; Studio shows a budget bar per
video (estimate, spent, remaining) and the week's total (4-5 videos ≈ 4,800-6,000 credits).

Studio's **Art card** has the two gates at the top and the Characters / Scenes / Clips / Resources ribbon for
browsing. Each **Generate** button shows the video's running total against the cap first, then makes only that
part and stops for review:

1. **Character sheets** (a pre-step inside gate 2; a bad sheet is fixed by editing it, not approved separately).
   - *Character sheet* (`characters/<name>/<name>-sheet-vN.png`): who they are, four full bodies (front, 3/4
     front, side, back) + two face close-ups (front, 3/4) (owner, 2026-12-12; older sheets keep their layout). A character the plan dresses with `wear` has a **neutral** sheet (plain base garment, no
     props, empty hands).
   - *Wardrobe sheet* (`characters/<name>/wardrobe/<name>-wardrobe-vN.png`): no person, only their
     items (garments, armour, helmets, weapons, jewellery), cut into `wardrobe/items/<id>.png` and
     listed in `wardrobe.json` (kind, description, source or design choice). Plans built before 2026-12-19 only.
   - *This video's wardrobe sheet* (owner, 2026-12-19; plans with a storyboard `wardrobe` object;
     `docs/prd-combined-wardrobe.md`): every item the plan's `wardrobe.make` lists, on one sheet in
     `art/videos/<slug>/wardrobe/` (20 credits, at most 12 items), cut and filed by `wardrobe_library.mjs file`:
     generic items into the library (marked new until gate 2), signature items into their character's wardrobe.
   - *Location sheets* (owner, 2026-12-21; niches with `format.locations`; `docs/prd-camera-moves-and-locations.md`):
     one per place on `locations.make`, no people, 16:9 (about 20 credits), filed into the shared library
     `art/locations/<mythology>/` by `location_library.mjs file` (marked new until gate 2). Paintings reuse each
     place's description in words; at most 3 a video take the sheet as a reference (about 14 credits each).
   - Supporting characters never resemble the main character (skin, face, hair, crown, jewellery,
     garment colours); their colours complement his.
2. **Scene paintings** (exactly the planned ones, max 10).
   - One reference per figure: the character sheet, or for a figure with `wear` a **kit card**
     (`videos/<slug>/kits/`): the sheet plus only that painting's items, uploaded to OpenArt. So a
     weapon or helmet appears only where the plan lists it. Items come from the shared wardrobe library
     (`art/wardrobes/<mythology>/`, named `"<mythology>/<id>"` in `wear`; owner 2026-12-17) first, and from the
     character's own wardrobe for signature pieces; library items need no wardrobe sheet.
   - Every figure without a reference is described in full; faces above the bottom fifth (captions).
   - Any painting can be **Set aside**, given a **Repaint note**, or **Edited** before the gate.

**▶ Gate 2: scenes** (all the paintings in one grid, one button: "Make clips from these").

3. **AI clips** for every beat (max 10), from the approved paintings. Each row has its brief (`animate`; written by
   the plan, or by a small "Write clip briefs" run when one is missing) and **Edit brief**. The run turns each
   brief into a detailed image-to-video prompt (PixVerse V6, 720p, 5 s, no audio) and logs it. A bad clip is
   regenerated on its own (70 credits) without re-approving the others.
   **Camera-led takes (owner, 2026-12-16; new one-take videos, niche config `format.takes`):** instead of a clip per
   painting, one **Vivix W1** take (element2video, 720p, up to 15 s, about 90 credits) per two paintings, with the
   take's paintings and the one it lands on as references (Image 1..n), so the painted 2D look holds. The **camera
   does the moving** (push-in, crane, arc, tracking, parallax; brisk), the figures hardly move (only what the story
   needs), and every hand-over is **one continuous camera move that morphs into the next painting, never a hard
   cut**. Each take lands on the next take's first painting; the last on painting 1 (the loop). A 10-painting video
   is 5 takes, about 450 credits (630 with PixVerse clips). One row per take on the Art card; a bad take is redone
   alone. Rules: `art/README.md` "Camera-led takes"; fill puts each take into its two scenes and plays it straight
   through (continuous takes, owner 2026-12-17), cutting into the next take where the two match, pose included
   (`scripts/art/match_takes.py --write`: whole frame and head and shoulders, scene speeds kept within 0.6-1.5x).
   **Seamless joins (owner, 2026-12-21; `docs/seamless-joins.md`):** Studio checks every take after a take run
   (`scripts/art/check_takes.py`, Clips grid; failed takes are remade only by the owner), fades each join 0.5-1 s with
   matched brightness, re-times stale joins before any render, and scans every preview for pops
   (`scripts/video/check_cuts.py`, Preview card), giving a popping join the longest fade and one new render.
   **Quick transitions (owner, 2026-12-21; `docs/prd-quick-transitions.md`; mahabharata, niche config
   `format.transitions`):** up to 4 joins between takes can become a 2.5 s narration pause filled by a 5 s
   background-only Vivix clip at 2x (storyboard `transitions`). New videos (PRD part J): the scene plan marks each
   hand-over continuous or quick and lists the quick ones; after gate 2 the transitions storyboard (PRD part K, owner
   2026-12-22: a strip on the Clips card; switch joins between takes, re-measured free; Make the transition storyboard
   paints the sheet of opening frames, about 22 credits, no clip) is reviewed; then Make the clips writes the take
   prompts and one making run makes takes and transitions together (painting the sheet itself only when no board
   was made); gate 3 shows
   them in playing order; after Fill Studio adds them (`ui/tools/transition_sheet.mjs apply`), then voice and joins.
   Older videos add them after their takes from the Clips card's Quick transitions panel. `make_voice.py` adds the pauses and
   writes `totalSec` to `length.json`; the music loop is cut at that total. Rules: `art/README.md` "Quick transitions".
   **Takes first (owner, 2026-12-24; `docs/prd-takes-first-joins.md`; mahabharata default):** two-painting takes;
   at most 3 quick transitions, only where the story jumps in time or place, playing over the words (`mode: "over"`,
   no time added; "pause" on request); the videos made with part L keep it through `format.videoLimits`. Takes move
   from frame 0, transitions end moving (`until`, written by `match_takes.py`), and every preview check also lists
   stalls at joins (`scripts/video/check_stalls.py`, Preview card; report only).
   **Hard cuts (owner, 2026-12-19; mahabharata only, niche config `format.hardCuts`):** the reversal and payoff scenes
   each open a new take with a hard cut. The take before ends on its own painting, the next opens on its own, with no
   fade (`transition: "cut"` in the plan, `cut: true` from match_takes; `art/README.md` "Camera-led takes").
   **Insert crops and pacing (owner, 2026-12-19; mahabharata, niche config `format.inserts`, `format.maxStillSec`):**
   fill gives 2-3 clip scenes a `visual.insert`, a ~1 s close-up cut from an approved painting on the word that names
   it (no credits; `renderer/src/clips/Insert.tsx`; editable on the Storyboard card), and validate-storyboard warns on
   any stretch over 4 s with no visual change (Studio's rules check lists it with a fix run).
   Every take opens and lands holding its painting's exact pose, and the joins are checked before gate 3. Each take
   is cut at its bridge's peak (the flash at its whitest, the robe across the lens) and the next take fades in over
   it for 0.5 s (superimposed, owner 2026-12-17), so the next painting never shows twice. Videos made before keep their clips per painting (`format.videoLimits[slug].takes: null`).

**▶ Gate 3: clips** (all the clips in one grid, one button: "These move right").

**Edit** on any sheet, wardrobe, painting or clip makes one new version from that item (image to
image, or a remade clip) and changes only what was asked; when the run ends, the earlier versions move
to `old/` (never deleted).

### Fill (automatic after gate 3)
Puts the approved art into the planned scenes; no button, no gate. Scenes marked `keep` (the owner's picks)
are left alone.
- The newest approved painting per plan id is copied to `renderer/public/assets/<slug>/` and gets a
  depth map (`scripts/art/make_depth.py`).
- Painting scenes get `src`, `depth`, a camera `motion` (push-in, pull-out, pan-left, pan-right, rise,
  fall), a `focus` point, and optionally `flicker` / `sweep`. Scenes in a row with the same painting
  continue one camera move; a new painting crossfades in.
- A beat with an approved clip becomes a `clip` scene; scenes in a row with the same clip
  play it once, slowed to fit (down to 0.6x), then hold the last frame.
- **One-take videos (every niche for videos planned from 2026-12-15, owner; gods-doomsday from 2026-12-12; older lore, ramayan and slavic videos keep drift through config `format.videoLimits[slug].camera`):** every clip gets `endSrc` (the next painting), `lead` (its own painting,
  depth map, `dolly` point) and, since 2026-12-14 (owner), a `seam`: the seconds into the clip where it turns
  into the next painting, picked from the sheets of `scripts/art/seam_sheet.py storyboards/<slug>.storyboard.json`
  (`art/videos/<slug>/clips/seams/`). The renderer (`renderer/src/clips/OneTake.tsx`) then puts each seam on the
  next scene's first word, so the picture changes with the narration; between seams it holds each painting with a
  slow dolly. A seam can be changed in Studio's scene editor (visual only, no new voice run).
- **Sound effects (2026-12-09; a feature since 2026-12-14):** Fill adds them to every video of a niche with config
  `sfx.auto: true` (every niche since 2026-12-14, and `_template`), otherwise only when the owner asks. No gate: the owner tweaks them in Studio's
  **Sounds panel under the Preview card** (sound, level, word and offset, add or remove, "Other recordings" adopted for
  that video only as `<id>-2`...; overall level live). The preview renders without them and they get their own track,
  `out/<slug>-preview-sfx.wav` (like the music); after a change only that track is rendered again
  (`node scripts/render.mjs <voiced> --sfx-stem`, seconds). Saving writes both storyboards (no voice run) and clears a
  preview approval. Up to 4 `sfx` cues
  per picture scene from the library in `renderer/public/sfx/`. **Since 2026-12-21 (owner) the library is only our own
  ElevenLabs sounds: 211 sounds x 4 versions from `sfx-sources/library-plan.json`, made with
  `scripts/sfx/fetch_generated.py` and filed by `scripts/sfx/build_library.py`; the code-made sounds and the
  recordings below are retired (`archive/sfx-old/`); `make_sfx.py --list` lists the library and makes nothing.**
  History: 33 sounds were first made in code by `scripts/sfx/make_sfx.py`; **owner, 2026-12-14: real recordings only from now on, CC0 or public domain; widened 2026-12-20 (owner): or sounds generated with ElevenLabs Sound Effects that the owner approved by ear, with their prompt and generation id recorded (docs/prd-elevenlabs.md); no new sounds made in code; Claude picks the recording and adopts it with `scripts/sfx/adopt.py` (source and licence in `sfx-sources/adopted.json`, which make_sfx.py never overwrites), the owner tweaks after the preview; the code-made ones are replaced as recordings are adopted (12 so far, for Fimbulwinter)**); **owner, 2026-12-15: every sound is measured with librosa (`scripts/sfx/measure.py`, run by make_sfx.py when it writes the catalog): `gain` evens out loudness (LUFS) within beds and within one-shots, and a one-shot's `hit` (its lead-in before it is heard) makes the renderer start it that much early, so it lands on its word; `measure.py` alone prints the table). **Owner, 2026-12-15: variants, no repeats:** 59 more recordings adopted as variants (`wind-2`, `waves-3`, `sword-clash-4`...; catalog `family`, librosa `character`: brightness, motion, low end, words); Fill gives each scene the recording that fits it and checks with `scripts/sfx/vary.py <slug>` (no bed longer than its loop, no one-shot recording twice); the renderer crossfades a bed into the next scene's bed (equal-power fades) instead of dipping at the cut. Beds (rain, river, fire, wind, night,
  birds, room-night, chariot...) loop under a scene and run on through the next scenes with the same bed;
  one-shots (arrow-release, thunder, pitcher-fill...) are cued on a narration `word`, so they follow the voice.
  The renderer (`renderer/src/sfx.tsx`) dips them under speech; `audio.sfxVolume` sets the overall level.
  Visual-only, so no new voice run: Studio copies them into the voiced storyboard. Heard at gate 4. Trial
  render: `out/trials/dasharatha-curse-sfx/` (a copy; the uploaded video and its storyboards are unchanged).
  **Recorded sounds (2026-12-10):** `node scripts/sfx/fetch_commons.mjs` searches Wikimedia Commons and keeps
  only CC0 and public-domain audio (licence and PD template recorded per file); `--download-only` fetches the
  hand picks in `sfx-sources/picks.json` into `sfx-sources/incoming/`; `scripts/sfx/prep_candidates.py` cuts
  them into candidate loops and one-shots and writes `sfx-sources/compare.html` (candidates next to the
  code-made sounds). A recording enters the library only after the owner picks it by ear, with its source and
  licence in the catalog. **Freesound (2026-12-14):** `node scripts/sfx/fetch_freesound.mjs` searches CC0 only (owner's API key in
  `.secrets/freesound.json`, git-ignored), skips sounds tagged synthesized; `--download-only` fetches the hand picks in
  `sfx-sources/freesound-picks.json` (HQ OGG previews) into `sfx-sources/incoming/`, then the same prep and compare page.
- Check: `validate-storyboard` without `--plan` (it also refuses sfx cues with unknown sounds or words the
  scene does not say). A repaint after the fill marks it out of date.

## 4. Sound, preview, final

1. **Voice** (`scripts/voice/make_voice.py`; Studio: Sound card, **Run voice**; refused while a tune is being
   made or a planned painting is still unfilled; names never block it):
   - Speed: the video's own speed when one is set on the Sound card (status file `voice.speed`, passed as
     `make_voice.py --speed`; the storyboard's `audio.tts` stays the niche config's), else the config's. **Ramayan pace test:** the next Ramayan script is
     voiced at 1.0 as a per-video setting; the config stays 0.94 unless the owner changes it.
   - Kokoro speaks each scene; approved respellings go in as exact phonemes. On an ElevenLabs niche
     (`engine: "elevenlabs-take"`, owner 2026-12-20) the scenes are cut from the video's narration take instead,
     time-stretched by `speed`; see "ElevenLabs audio" at the top.
   - Intro and outro play their saved clips with the configured pauses; their videos are timed as
     overlays (the intro cut at its scene, the outro held to its end).
   - Scene length = 0.12 s lead-in + speech + 0.30 s tail (at least 1.2 s).
   - faster-whisper times every word; captions show the script's words. The voice report lists real
     differences as "Words to check" (small ones in ordinary words are marked minor; names and
     meaning flips like never/ever always count).
   - Writes `voice.wav` + one WAV per scene, `<slug>.voiced.storyboard.json`, `<slug>.voice-report.md`.
2. **Music:** the video's own score, made by default when the storyboard plan is built (Music card:
   Regenerate, Make one to compare, pick the climax scene, pick or set the volume; no gate, heard at the preview).
   Run voice again after a change. On an ElevenLabs niche the music is made with **Make the music** on the Music
   card after the voice (step 14 of "ElevenLabs audio" at the top); no code score is made by default.
3. **Preview** (half resolution): `npm run render -- ../storyboards/<slug>.voiced.storyboard.json --preview`
   from `renderer/` → `out/<slug>-preview.mp4`. Studio: Preview tab, timestamped notes.
   - **Music level, live:** a video with music gets its preview without the music, plus the music on its own
     (`out/<slug>-preview-music.wav`, same ducking and fades as the final; described by `out/<slug>-preview.json`;
     about 20 s extra). On the Preview card a **Music level** slider changes it while the video plays, with no
     new render; **Reset** goes back to the saved level. **Save level for the final** (or **Approve at music
     level x**) writes `audio.musicVolume` (and `musicGapVolume`, scaled) to the storyboard and the voiced
     storyboard; the next voice run keeps it and the final renders with it. Saving a different level clears gate 4. Opened outside Studio, the preview file has no music. Older previews (music mixed in)
     need one new render to get the slider.

**▶ Gate 4: final preview** (at full resolution, at the level shown on the card). The final renders only after it.

4. **Final:** the same without `--preview` → `FinalCut/<NN>-<name>/<slug>-vN.mp4` (1080x1920; never
   overwrites; a new video gets the next number, a re-render the next version). Watch renders in a
   browser or Windows Media Player (VS Code plays them without sound).

## 5. Kit, upload, results

In the video's FinalCut folder:

| File | Contents |
|---|---|
| `upload-details.txt` | Lore description: the whole story told fresh from the fact sheet, with the title and ~20-25 hashtags (for the long-form video or a pinned comment). YouTube: title (< ~60 characters) + 2 alternatives, a brief description based on the script in fresh words (format of `12-pandora`, `📜 Sources` line, hashtags), Tags (~15), settings (incl. Related video). Instagram: a brief caption from the script with ~15-20 hashtags, under 2,200 characters. Studio shows the three boxes with copy, edit and Rewrite (Claude, that box only) |
| `thumbnail-vertical-1080x1920.jpg`, `thumbnail-16x9-1280x720.jpg` | `scripts/publish/make_thumbnail.py`: the painting that sells the story; 2-4 catchy words true to the video, one key word large in `*stars*`, at one fixed size on every thumbnail (too-long text is refused, not shrunk; owner 2026-12-11); the niche's `thumbnail.style` (Yatra One in silver-bronze by default since 2026-12-24, owner; Cinzel gold before; slavic and lore: Griffy with a fire-gradient big word, owner 2026-12-11/12; ramayan: Cinzel gold), a thick dark outline, placed between about 55% and 79% of the height so the phone grids show it (old thumbnails move to the folder's `old/`); Studio's Kit card previews it at grid size |

**▶ Gate 5: upload kit.** Claude never posts. After the kit is approved the owner uploads by hand or presses
**Publish to YouTube** on the Final card and confirms (owner, 2026-12-17; setup and limits in
[publishing-automation.md](publishing-automation.md)), and **Post to Instagram** the same way (owner, 2026-12-22; posts
at once). Studio: **Mark uploaded** (date and links; both links are filled in after a Studio upload).

**After upload (owner, 2026-12-17):** marking a video uploaded in Studio deletes its preview renders and the media
in its renderer asset folder; only its `FinalCut/` folder, its art (`art/videos/<slug>/`, the characters) and its text
files stay. A re-render needs the paintings and clips copied back from `art/` and the depth maps, voice and music made
again (`archive/README.md`).

**To do (owner, 2026-12-21): automatic day-7 results.** No uploaded video has results logged yet (0 of 29 on
2026-12-21), so the retention rules have never been checked against views. Plan: Studio pulls views and average view
duration with the YouTube sign-in it already has for uploads, after the owner approves one more read-only scope
(YouTube Analytics). Not built yet.

**Day-7 results log** (Uploaded page, by hand; no YouTube API, no new auth): about 7 days after upload, record
YouTube views, average view duration (or viewed-vs-swiped), Instagram likes, and a **weakest beat** note (status
file `results`). The next script draft reads the weakest-beat notes: that is the retention loop.
**The results table** (Uploaded page, 2027-01-01; `publish.passBar`): a new video passes on Instagram at 48 hours with a skip
rate under 40%, an average watch of 18 s or more and 2 shares or more; a missing number is "no data". It warns after two
fails in a row of one hook type, gives a sequel date past 1,000 views, and asks for a review at 10 and 30 videos. The older
Ramayana and Mahabharata videos take a third reading, `baseline`, to compare with; it is never judged.

**48 hours and 7 days** (2026-12-29): every uploaded video has a record, `ideas/<niche>/<slug>.results.json`, with views,
average watch seconds, skip rate, likes, shares, saves and follows for each platform and reading; `null` = not written down.
**Log results** on the Uploaded page (or Final Kit) fills it; it can also be edited by hand. `node scripts/results.mjs` checks
the records and counts what is filled in (`--create` writes a missing empty one). Nothing is fetched.
Uploaded videos leave the board and are listed on the **Uploaded** page (top bar, next to Jobs): number,
title, upload date, length, YouTube and Instagram links with the latest results, and the final file.
After upload, move `renderer/public/assets/<slug>/` to `archive/renderer-assets/` (faster renders).

---

## LoreScroll Studios

`start-studio.bat` opens http://127.0.0.1:4000 (this PC only). It runs the same scripts as the chat
commands, on the same files; use either.

- **Home: the Week view** (removed 2026-12-20, owner: not needed for now; Studio opens on the Board). "This week": the 4-5 videos in flight, one row each (gate status, cost so far vs
  the 1,200 cap), the week's total vs ~6,000, and batch-approve buttons per gate. The **Board** stays as the
  all-videos view, in six columns: Idea · Script · Scenes · Clips · Sound & Preview · Final Kit (the fact sheet
  and the storyboard plan are steps on the video page, not columns). Uploaded videos have their own page.
- **Needs you** groups by gate across videos ("5 scripts to approve", "3 scene sets to approve"), each group
  stepping through its videos one after another.
- **Gates** live in `ideas/<niche>/<slug>.status.json` (`gates`: `script`, `scenes`, `clips`, `preview`, `kit`,
  with hashes of what was approved) and the script's `## Status`. Studio records them only when the owner
  clicks. Status files from before v3.0 keep their old gate records as history.
- **Claude runs** are headless `claude -p` runs with a fixed tool list per stage. Commands outside it
  are blocked; Studio shows them as a folded "N commands blocked" note, and the run carries on. Runs
  use Read/Glob/Grep to read, and one plain Bash command per call (no `cd`, nothing chained).
- **Generate and Edit runs start fresh** (they don't carry the long art conversation), and say exactly
  what to make. Clip runs submit all clips first and pause ~100 s between status checks.
- **Costs:** each job shows its own Claude cost (a resumed session's running total minus its previous
  total) and OpenArt credits; Settings > Credit usage reconciles everything with the OpenArt balance,
  read automatically after every job (`docs/credits-ledger.json`).
- Writes need Studio's token; a tab opened before a restart picks up the new one by itself.
- **Fixes without chat** (2026-12-17, [prd-in-app-fixes.md](prd-in-app-fixes.md)): every card has a **Something's
  wrong?** box (Preview: click a time or a note's **Fix this**). A Claude fix run for that card only finds the cause,
  changes only that card's files (copied first: **Undo this fix**), checks itself with frames from the preview and a
  fresh render of the spot, and hands over a button for what it may not do: **needs credits** (the Art card),
  **needs the script** (gate 1), **needs the voice**, **needs a pipeline change** (Write a proposal). Free buttons:
  **Recheck joins** (match_takes.py --write), **Check sound repeats**, **Fix render files** (make_seekable),
  **Check** on a painting or clip, **Fix these failures** (script checks), **Check kit**, **Diagnose** on a failed
  job, **Check against today's rules** (Overview; on the Board for every video, with a badge per card).
  **Proposals** (top bar): pipeline code changes a fix run wrote as copies in `proposals/`; **Apply** checks the code
  and puts the old files back if a check fails; **Revert** undoes an applied one.

### Which Claude model where (Settings > General)

| Studio setting | Default | Why |
|---|---|---|
| Lore research (fact sheet) | Opus 5.5 | finds and reads the primary sources; every later step relies on it |
| Draft script (from the fact sheet) | Sonnet 5.5 | writes from the fact sheet, no research (older videos without one: Opus) |
| Art: sheets and painting prompts | Opus 5.5 | its prompts spend OpenArt credits; likeness rules need judgement. A paintings run is two steps (owner, 2026-12-21): this model writes the prompts (`art/videos/<slug>/prompts/paintings.json`), then Studio starts the next row's model to paint them |
| Art: painting, clips and edits | Sonnet 5.5 | uploads, submits the written prompts as they are, waits, saves, reviews; clips and edits: mostly mechanical |
| Storyboard plan, Fill, Clip briefs, Kit | Sonnet 5.5 | structured work the validator and your gates check |
| Fixes: text (script, plan, sounds, kit, failed jobs) | Sonnet 5.5 | reads the checks and changes a few lines |
| Fixes: pictures (preview, storyboard, art) | Opus 5.5 | looks at frames and judges what is wrong |
| Pipeline proposals | Opus 5.5 | code changes, applied only by your button |

Prices per million tokens in/out: Sonnet 5.5 $2/$10, Opus 5.5 $4/$20, Fable 5.2 $8/$40 (for hard
one-offs in chat only). For a one-word fix, edit the field in Studio instead of asking Claude (free).

### OpenArt prices (GPT Image 2.5 Flare, medium; checked 2026-11-24; Studio's `COST` agrees, 2026-12-08)

| Image | Credits |
|---|---|
| Character or wardrobe sheet, new (text2image 16:9 4k) | 20 |
| Sheet made from an existing one (image2image 16:9 4k) | 34 |
| Scene painting, 9:16 2k: 1 / 2 / 3 / 4 references | 24 / 38 / 52 / 66 (two with a kit card measured 33) |
| AI clip, PixVerse V6 720p 5 s (videos before 2026-12-16) | 70 |
| Camera-led take, Vivix W1 element2video 720p 9:16, 15 s / 5 s (2026-12-16) | 90 / 40 |

Always check with `openart_model_cost` at the exact settings first.

## Rules (from CLAUDE.md, in short)
- Five gates, each the owner's click: script, scenes, clips, final preview, upload kit. No other step waits for
  the owner; never record an approval for the owner; the owner uploads.
- Never invent facts, statistics, quotes, links or image paths; unverifiable means cut or ask.
- A storyboard's narration matches the approved script word for word; voiced storyboards' lengths and
  captions are never hand-edited (rerun the voice).
- Fix a mispronounced name in `pronunciations.json`, never by respelling the script; names never block.
- At most 1,200 OpenArt credits per video, estimated before any spend.
- Only our own, licensed or royalty-free assets; never another creator's footage, wording or branding.
- Never delete or overwrite rendered videos; set-aside files go to `old/`.
- `renderer/src/`, `scripts/`, `schema/` change only when the owner asks for a pipeline change.

## Pre-publish checklist
- [ ] Script is 10 beats, 130-160 words; the hook is the first spoken line
- [ ] The quote is real, word for word from a named source (or the fact sheet says none survives)
- [ ] The comment question is spoken in the voiceover
- [ ] Budget estimate ≤ 1,200 credits (and the spend in the ledger)
- [ ] Hook lands in the first 3 seconds, with the sound off as well as on
- [ ] Every caption word matches the voice (voice report: 0 words to check, or each one listened to)
- [ ] Captions above the bottom fifth; nothing important near the right edge
- [ ] 1080x1920, 30 fps, within the niche's length (lore 35-70 s)
- [ ] Voice clear on headphones and a phone speaker; music low underneath
- [ ] Sources for every factual claim; tradition labelled as tradition
- [ ] All visuals ours or licensed for commercial use; no watermarks
- [ ] AI-content disclosure set where YouTube or Instagram asks
- [ ] Depictions of deities reviewed for respect
- [ ] The file uploaded is the approved `-vN` in `FinalCut/`

## Lessons that shaped this pipeline
1. **The voiceover is the timeline.** Word timings drive scene lengths and captions.
2. **Plan before paint.** The storyboard plan decides every painting before credits are spent (since v3.0
   built automatically; the scenes gate comes before any clip).
3. **AI paints, code moves.** Painted stills + camera moves, parallax and light in code look best for
   the money. (v3.0 gives every beat a clip, within the 1,200-credit cap; the camera moves stay for holds.)
4. **Who and what they wear are separate.** A neutral character sheet + a wardrobe, combined per scene
   on a kit card: props only where the story has them, one reference per figure.
5. **Facts first, once.** The fact sheet is researched from the primary sources before any writing;
   everything after it takes its facts from there.
6. **Check costs at the exact settings**, and keep Claude runs fresh and short; a long resumed
   conversation re-read on every step is the expensive part.
7. **Supporting characters get their own sheet and a full description**, or the model copies the main
   character onto them. Describe a style, never a creator.
8. **Previews before finals**; overlay clips need a keyframe on every frame (`make_seekable.mjs`).

## Decided against (needs a new proposal to revive)
- A second video engine (HyperFrames); full-AI-video as the default route; a code-only painted look
- Downloading other creators' reels (yt-dlp only on the owner's own channel)
- Third-party Claude skills and posting automation
- Anything made automatically beyond the v3.0 automatic steps (fact sheet, names check, plan, fill, voice,
  music, final, kit)
- Replacing Kokoro with a heavier open voice model (owner, 2026-12-19: "taking way too much time"). A bake-off
  on this laptop's CPU (no NVIDIA GPU; Intel Core Ultra 7 155U, 16 GB) timed, against Kokoro at about real
  time: Qwen3-TTS 0.6B (Apache-2.0) about 13x slower (a 50 s script ~11 minutes; some lines slow and drawn out,
  12.4 s for 15 words) and Chatterbox (MIT, archived by Resemble AI, watermarked; needed `setuptools<81` to
  load) about 25-45x slower (20-40 minutes a script). Not tried: Orpheus 3B (needs a 6-12 GB GPU) and Qwen's
  1.7B voice-design model. Licences ruled out F5-TTS and XTTS-v2 (non-commercial weights). Revisit only with a
  GPU (local or rented), and then re-test names, `--measure` lengths and Whisper timings before switching.
  The test folder and its models were deleted after the verdict.

## Commands at a glance

```bash
# checks (project root)
node scripts/check-niche.mjs lore
node scripts/check-dossier.mjs ideas/lore/<slug>.sources.md   # fact sheet (v3.0) or an older dossier

# the source library
node scripts/sources/search.mjs "<words>" [--work <id>] [--myth greek]
node scripts/sources/show.mjs <id> <ref>[-<ref>]
node scripts/sources/fetch.mjs --all                 # download what is missing
node scripts/sources/fetch.mjs <id> --rebuild        # re-read a saved download after a catalog rule change
node scripts/check-script.mjs ideas/lore/<slug>.script.md     # 10-beat checks (a pre-v3.0 script fails on the beat count, as expected)
node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json --plan   # a plan
node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json          # filled in

# names
.venv/Scripts/python.exe scripts/voice/pronounce.py lore scan ideas/lore/<slug>.script.md
.venv/Scripts/python.exe scripts/voice/pronounce.py lore test <Word> "<v1>" "<v2>"
.venv/Scripts/python.exe scripts/voice/pronounce.py lore approve <Word> "<picked>"   # owner only (by hand; nothing waits on names)
.venv/Scripts/python.exe scripts/voice/pronounce.py lore keep <Word>                 # owner only

# art helpers
.venv/Scripts/python.exe ui/tools/cut_wardrobe.py art/characters/<name>/wardrobe/<name>-wardrobe-vN.png art/characters/<name>/wardrobe/cut-vN
node ui/tools/studio-tool.mjs name-items <name> cut-vN 01=<item-id> 02=<item-id>
.venv/Scripts/python.exe ui/tools/kit_card.py art/videos/<slug>/kits/scene-<id>-<name>.png <sheet> <item.png> ...
node ui/tools/studio-tool.mjs upload <signed-url> <kit card>
node ui/tools/studio-tool.mjs copy-art <slug> <file.png> ...
.venv/Scripts/python.exe scripts/art/make_depth.py renderer/public/assets/<slug>/<file.png>
node scripts/art/fetch_clip.mjs <video-url> <slug> clip-scene-<id>

# music and bookends
.venv/Scripts/python.exe scripts/music/make_score.py renderer/public/assets/<slug>/music-<style>-score-s<N>-<secs>s.wav --style norse --storyboard storyboards/<slug>.storyboard.json --climax <scene-id> --climax-scenes 3 --seed <N>
node scripts/video/make_seekable.mjs niches/<name>/video/intro.mp4
# ElevenLabs music take -> the video's looped score (owner, 2026-12-20)
.venv/Scripts/python.exe scripts/music/eleven_loop.py art/videos/<slug>/music/eleven-take<N>.mp3 renderer/public/assets/<slug>/music-eleven-take<N>-<secs>s-loop.wav --storyboard storyboards/<slug>.voiced.storyboard.json --start auto --meta art/videos/<slug>/music/eleven-take<N>.json
# a looping score cut for another length -> remade at the video's length (owner, 2026-12-22; Studio runs it by itself)
.venv/Scripts/python.exe -I scripts/music/fit_loop.py <slug>

# voice, render, thumbnails
.venv/Scripts/python.exe scripts/voice/make_voice.py storyboards/<slug>.storyboard.json [--speed 1.0]   # per-video speed
npm run render -- ../storyboards/<slug>.voiced.storyboard.json --preview   # from renderer/
npm run render -- ../storyboards/<slug>.voiced.storyboard.json
.venv/Scripts/python.exe scripts/publish/make_thumbnail.py <painting.png> FinalCut/<NN>-<name> --lines "LINE|*BIG*|LINE" --name <NAME>
```

## Where things live

| Path | Contents |
|---|---|
| `niches/<name>/` | brief, config, pronunciations, intro/outro voice and video, music |
| `ideas/<niche>/` | backlog, ideas, fact sheets (`<slug>.sources.md`; older videos: dossiers), scripts, `<slug>.status.json` (gates, results) |
| `storyboards/` | storyboards, voiced storyboards, voice reports |
| `art/characters/<name>/` | character sheet(s), `<name>-sheet.md`, `wardrobe/` (sheet, `items/`, `wardrobe.json`), `old/` |
| `art/wardrobes/<mythology>/` | the shared wardrobe library (owner, 2026-12-17): `clothing/`, `armour/`, `weapons/`, `jewellery/`, `headwear/`, `footwear/`, `props/`, `tack/`, `catalog.json` |
| `art/videos/<slug>/` | paintings, `art-notes.md`, `kits/`, `clips/`, `old/` |
| `renderer/public/assets/<slug>/` | the video's voice, music, paintings, depth maps, clips (moved to `archive/` after upload) |
| `FinalCut/<NN>-<name>/` | the final MP4(s), `upload-details.txt`, thumbnails, `video.json`; index `FinalCut/README.md` |
| `out/` | previews (`<slug>-preview.mp4`, its music `<slug>-preview-music.wav` and `.json`); `out/experiments/` tests; `out/pronunciation/` name tests |
| `sources/` | the local library of primary texts: `catalog.json`, per work the download (`raw.xml`, `raw.txt`, `raw-1.txt`..., `raw.json`), `passages.jsonl`, `meta.json` |
| `docs/` | this manual, `project-status.md` (log), `credits-ledger.json`, references |
| `scripts/`, `schema/`, `renderer/src/` | pipeline code (changed only on request) |
| `ui/`, `start-studio.bat` | LoreScroll Studios; its state in `ui/state/` |
| `.claude/skills/` | `/research`, `/draft`, `/pronounce`, `/storyboard` (plan; `fill`), `/art`, `/produce`, `/publish` |

## Where we are (2026-12-08): v3.0

v3.0 (2026-12-08, `lorescroll-studio-revamp-v3.md`; review notes in `docs/revamp-v3-review-notes.md`) cut the
gates from about 15 (lore dossier, script, every name, plan, sheets, each painting, each clip, art set, preview,
kit) to **five** (script, scenes, clips, final preview, upload kit), so 4-5 videos a week can be approved in
batches by gate. The long lore dossier became a **1-page fact sheet** (shorter, still sourced), the 3 hooks and
7 ending shapes became the **10-beat script** (proven on Maricha, Veles, Mokosh and Domovoy), every beat gets a
painting and a clip, and every video has a **hard cap of 1,200 OpenArt credits**, estimated before any spend.
Studio's home screen is now the Week view, and day-7 results are logged on the Uploaded page.

The table below is the state as of 2026-11-25 (history).

| # | Video | State |
|---|---|---|
| 11 | The Brother Who Was Awake (Kumbhakarna) | uploaded 2026-11-23; record results from 2026-11-30 |
| 12 | Why Pandora Opened the Jar | uploaded 2026-11-24; record results from 2026-12-01 |
| 13 | Why Athena Punished Arachne | final `FinalCut/13-arachne/arachne-v1.mp4` and kit made; kit approval and upload pending. First video made plan-first; scenes 1 and 6 from Athena's wardrobe |

Next ideas: `ideas/lore/backlog.md`. From the next video on, recurring characters who change outfit
get a neutral sheet and a wardrobe.

New niche `ramayan` set up 2026-11-26 (`check-niche` passes). Backlog in `ideas/ramayan/backlog.md`,
produced by cluster (Ayodhya, Lanka, Kishkindha and Hanuman); first video planned: `kaikeyi-exile`.
Before wave 2 (Ravana and Kailash, the ten heads, Sita's exile, the Lakshman rekha), book 7 and the
Ramcharitmanas must be added to `sources/`.

## Reference details (moved from CLAUDE.md, 2026-12-21)

Kept here when CLAUDE.md was shortened (the full old text: `docs/archive/CLAUDE-full-2026-12-20.md`).

- **Visual types** (`schema/storyboard.schema.json`): `figure` is a character drawn by the renderer (currently
  `hanuman`); `scene` is a full-screen animated illustration from `renderer/src/illustrations/` (shore, leap,
  mountain, temple, heart, devotee, service, chalisa, finale; optional `title`, `caption`); `painting` is a painted
  scene from `art/`, copied to `renderer/public/assets/<slug>/` and brought to life in `renderer/src/paintings/`:
  camera `motion`, depth parallax from a `.depth.png` (`scripts/art/make_depth.py`), optional `flicker`, `sweep`,
  `ripple` (flowing motion where a mask from `scripts/art/make_mask.py` is white; its shapes in
  `art/videos/<slug>/<name>.mask.json`), `title`, `caption`; `clip` is an approved AI clip fetched with
  `scripts/art/fetch_clip.mjs` into `art/videos/<slug>/clips/` and the assets (`src`, `clipSec`, optional `fit`,
  `tail`, `title`, `caption`).
- **Sounds panel:** the preview plays the sound effects from their own track (`out/<slug>-preview-sfx.wav`);
  `render.mjs --sfx-stem` renders only that track again after a change. Other recordings for one video are adopted as
  variants (`war-horn-2 --like war-horn`).
- **Music tools:** `scripts/music/make_score.py` plays its scores with the GeneralUser GS soundfont
  (`models/soundfonts/`, licensed for commercial music) through FluidSynth (`tools/fluidsynth/v2.6.2/`). Ramayan's
  series tunes: `make_score.py --style ramayan --mode <raga>`, kept in `niches/<niche>/music/`.
  `scripts/music/make_ambience.py` makes lore's default track; the older `scripts/music/make_theme.py` (synthesized
  loops) is kept for old tracks. The fusion trial (`scripts/music/make_fusion.py`) reads per-scene moods from
  `ideas/<niche>/<slug>.moods.json` and real tabla from `models/samples/tabla-deolekar/` (CC BY 4.0; its credit
  line goes in every description that uses it, the sidecar's `credit`, publish step 7b).
- **Bookend voice clips** live in `niches/<name>/voice/`.
- **Thumbnail lettering:** our own LoreScroll fonts (`fonts/`, built in code), or Yatra One (`yatra`, Google Fonts,
  SIL OFL; owner, 2026-12-23), coloured silver-bronze by default (owner, 2026-12-23) or gold-silver
  (`thumbnail.palette`, `make_thumbnail.py --palette`).
- **Fix runs** copy every file they may change to `ui/state/fix/<slug>/runs/` (Undo). Helpers: `ui/tools/fix_tool.mjs`
  (where / frames / render), `ui/tools/rules_check.mjs` (today's rules, tagged with their fix),
  `ui/tools/proposal.mjs` (applies a proposal, with checks, and puts the old files back on a failure).
- **Status files** follow `ui/schema/status.schema.json`. Studio's own dependencies are in `ui/node_modules`.
