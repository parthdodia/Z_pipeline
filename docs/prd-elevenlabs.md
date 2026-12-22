# PRD: ElevenLabs for narration and music

**Status: proposal, 2026-12-19. Not approved, nothing built.** This is a pipeline change (`scripts/`, `ui/`,
`schema/`), so nothing here is built until the owner approves it, phase by phase.

## Why

- **Narration.** Kokoro (local, free) is serviceable but flat; the voice is the one thing every second of a
  short depends on. ElevenLabs gives more expressive, more human narration and character-level timings.
- **Music.** `make_score.py` composes in code through a General MIDI soundfont: legal and ours, but it sounds
  like MIDI. ElevenLabs Music can make a real-sounding instrumental score to a section plan.
- Both stay **optional per niche**. Kokoro and `make_score.py` remain the free fallback and keep working for
  every video made before.

## What we know about the service (read 2026-12-19, verify before building)

Facts below come from ElevenLabs' own docs and pricing page. Items marked *(check)* conflicted between pages
or were not stated.

| Area | Fact |
|---|---|
| TTS endpoint | `POST /v1/text-to-speech/{voice_id}/with-timestamps`: returns `audio_base64` plus `alignment` (characters, start and end times per character) |
| TTS options | `model_id`, `voice_settings` (stability, similarity_boost, style, speed), `seed` (best effort), `previous_text` / `next_text` (continuity across separate requests), `pronunciation_dictionary_locators` (up to 3), `apply_text_normalization`, `output_format` |
| Output formats | `pcm_24000` and `wav_24000` on any plan; PCM/WAV at 44.1 kHz needs **Pro** |
| Models | v4, v3, Multilingual v2: $0.08 per 1k characters; Flash v2.5 / v4 Turbo: half that. v3 limit 5,000 characters per request (we send about 100-200 per scene) |
| Pronunciation | Dictionaries with **alias** rules (respell) or **phoneme** rules (IPA / CMU). Inline phoneme tags only on `eleven_flash_v2`; Multilingual v2 has no phoneme support (alias only); v4 accepts inline IPA in slashes *(check whether dictionaries' phoneme rules work on v3/v4)* |
| Music endpoint | `POST /v1/music`; set `model_id` to `music_v2_5` (the default `music_v1` is deprecated, removed 2027-01-31). A `composition_plan` of chunks (3-120 s each, styles, negative styles), or a `prompt` with `force_instrumental` and `music_length_ms`. `seed` only with a plan. Output up to 48 kHz. Song id in the response headers *(length limit: 5 or 10 min, check; irrelevant for shorts)* |
| Music price | $0.15 per minute |
| Plans | Starter $6/mo (75k v4 characters), Creator $22/mo (275k), Pro $99/mo (1.24M). Music commercial use is stated as **Starter and above** *(the TTS commercial licence per plan was not stated on the pricing page: check the terms before the first upload)* |

## Cost at our volume

A 50 s short is about 130 words, about 750 characters. With the cache (below), a video is voiced roughly
2-4 times in full over its life (measure, final, a script change or two): about **3,000 characters, $0.25**.
At 20 videos a month that is about 60k characters: **Starter covers narration.** Music at 2-3 one-minute takes a
video is 40-60 minutes a month: at the edge of Starter's included minutes, inside Creator's *(the included music
minutes per tier were read from an unlabelled table: check)*. **Recommendation: start on Creator for one month,
read the real usage in the ledger, then drop to Starter if it fits.**

## Principles

1. **No new gates.** The voice is still judged at gate 4 (final preview) and the score with it.
2. **The engine travels with the storyboard.** make_voice.py already reads `audio.tts` from the storyboard,
   which is copied from the niche config when the plan is made, so old videos keep Kokoro without any extra flag.
3. **Never pay twice for the same audio.** Every request is cached by a hash of what was asked.
4. **The key never leaves `.secrets/`.** Not in configs, logs, storyboards, Studio state or git.
5. **Spend is recorded** in `docs/credits-ledger.json` like OpenArt credits and Claude runs.
6. **The fallback always works.** No key, no quota or an API error stops the run with a clear message and
   suggests `--engine kokoro` or `make_score.py`. It never falls back silently (the owner would hear a different
   voice at gate 4 without knowing why).

---

## Part A: Narration

### A1. The engine (`scripts/voice/tts.py`)

`tts.py` was written for this ("To add a paid service later, write another class with the same
synthesize() signature"). Add `ElevenLabsEngine` to `ENGINES`:

- `synthesize(text, voice, speed, lang)` calls the with-timestamps endpoint, `output_format=pcm_24000` (the same
  rate as Kokoro, so bookend clips and the mixed-rate check keep working; 44.1 kHz only if we move to Pro).
- Extra settings come from `audio.tts`: `model` (default `eleven_v3`, decided in the trial), `stability`,
  `similarity`, `style`, `seed`.
- **Continuity:** make_voice.py synthesizes one scene at a time. Pass the previous and next scene's narration as
  `previous_text` / `next_text`, so the scenes sound like one read, not ten separate ones.
- **Timings:** keep the returned character alignment beside the audio (`last_alignment`) for A4.
- **Cache:** `.cache/elevenlabs/tts/<sha256 of model, voice, settings, text, neighbours, dictionary version>.wav`
  plus `.json` (alignment, date, characters). A hit costs nothing. This matters because v3.1 runs
  `make_voice.py --measure` before art and the full run after it: same text, so the second is free.
- HTTP with `requests` (already in the venv, or added to `scripts/voice/requirements.txt`, installed only in
  `.venv`). No SDK needed.
- Key: `.secrets/elevenlabs.json` (`{"apiKey": "..."}`), already gitignored. If the ElevenLabs dashboard offers
  per-key permissions and a credit limit, make a key limited to text-to-speech, music, voices (read) and
  pronunciation dictionaries, with a monthly limit.

Config shape (niche `config.json`, schema updated):

```json
"tts": { "engine": "elevenlabs", "voice": "<voice id>", "voiceName": "<label for humans>",
         "model": "eleven_v3", "speed": 1.0, "stability": 0.5, "similarity": 0.75, "style": 0.0,
         "lang": "en", "align": "elevenlabs" }
```

### A2. Choosing the voices (one-time, per niche)

- Extend `scripts/voice/sample_voices.py`: read one fixed hook + one paragraph from a real approved script
  with 6-8 candidate voices from the Voice Library and our model choice, write numbered WAVs and a contact page.
  About 6k characters for a round, a few dollars.
- The owner picks a voice per niche (or one channel voice). **Check the voice's licence terms** in the Voice
  Library before using it commercially; some library voices have their own conditions.
- **Speed.** Kokoro speeds (lore 1.2, mahabharata 0.94) do not carry over. The ElevenLabs speed range is narrow
  *(believed about 0.7-1.2; check)*. Pick the speed by ear in the sample round.
- **Pacing.** `format.wordsPerSecond` and the retention caps (`retention.targetSec`, `toleranceSec`) were tuned on
  Kokoro. After the trial, measure the new voice's real words per second and update each switched niche's
  `wordsPerSecond`, so `/draft` keeps writing scripts that fit.

### A3. Pronunciations

Today names reach Kokoro as exact phonemes (`lexicon.apply_phonemes`). ElevenLabs has no `phonemize`, so
make_voice.py already falls through to `lexicon.apply` (plain respelled text). That works on day one, but:

- A respelling tuned for Kokoro (`KRISH-nuh`) may sound wrong on another voice. Plan:
  1. **Phase 1:** use the respellings as written (alias behaviour), and listen to the names at gate 4.
  2. **Phase 2:** build one ElevenLabs **pronunciation dictionary** from the shared pronunciations
     (`lexicon.load_shared`): phoneme rules from the IPA the names check already records in
     `ideas/<niche>/<slug>.names.json` where the model supports them, alias rules from `say` otherwise. Upload or
     update it when an entry changes (`scripts/voice/eleven_dictionary.py sync`), store its id and version in
     `.cache/elevenlabs/dictionary.json`, and pass it on every request.
- `pronunciations.json` entries may get an optional engine override: `"elevenlabs": {"say": "...", "ipa": "..."}`,
  used only when the engine is elevenlabs. Owner approves it in `/pronounce` exactly as today; Claude never marks
  it approved.
- `/pronounce test` gets `--engine elevenlabs` (a few hundred characters per test, cached).
- Years: `lexicon.say_years` runs before the engine, so nothing changes.

### A4. Timings and the word check

- Today Whisper both times the captions and checks what was said (`whisper_heard`, the "Words to check" report).
- ElevenLabs returns exact character timings, so captions can use them directly (`align: "elevenlabs"`): group
  characters into the script's words, then the existing `reconcile` path.
- **Keep Whisper as the listener.** It is the only check that the voice said each word (paid voices still skip
  or slur names). Phase 1 keeps Whisper for both jobs (no code change in `align.py`); phase 2 switches timings to
  the alignment and keeps Whisper for the check only.

### A5. Bookends

- New lore videos have no intro or outro. **Ramayan keeps its outro tag**, recorded in a Kokoro voice. If ramayan
  switches, re-record `niches/ramayan/voice/outro.wav` in the new voice (the old one stays in `voice/old/`) at
  24 kHz, so the mixed-rate check passes and the voice does not change in the last second.

### A6. Studio

- Voice card: shows the engine, voice name and model; "Re-voice" as today (the cache makes unchanged scenes free).
- Settings > Credit usage: a new `kind: "elevenlabs"` with characters and dollars per run, per video. make_voice.py
  writes the ledger entry for paid (non-cached) requests only.
- Settings: whether a key is present (never its value) and the month's characters left (`GET /v1/user/subscription`).
- Library > Voices (later): the sample-round pages from A2.

---

## Part B: Music

### B1. The generator (`scripts/music/make_eleven_music.py`)

Same interface as `make_score.py`, so Studio's Music card and `audio.music` need no new concepts:

```
.venv/Scripts/python.exe scripts/music/make_eleven_music.py <out.wav> --style hindu
    --storyboard storyboards/<slug>.storyboard.json [--climax <scene-id>] [--loop] [--seed 7] [--takes 2]
```

- Builds a **composition plan** (model `music_v2_5`, `seed` set) from the storyboard, using the same section logic
  as `make_score.py` (intro on the hook, setup, rising, climax on the plan's key action beat, resolve, coda),
  each chunk's length set from the scene cuts.
- **Style per mythology** in one table (`scripts/music/eleven_styles.json`), from the same traditions as
  `make_score.py`: hindu (bansuri, sitar, tanpura drone, tabla, slow strings), norse (fiddle, low choir, taiko,
  drone), greek, egyptian, japanese, celtic, slavic (dark folk). The ramayan series ragas go in as text
  ("raga Yaman feel"); **never Bhairav** for ramayan, as today.
- Negative styles on every chunk: vocals, lyrics, singing, EDM, modern drums, anything that fights the voice.
- **Under the voice:** after download, apply `make_score.py`'s 1.5-4 kHz dip and peak at about -3 dBFS, write
  48 kHz 16-bit stereo WAV. Never overwrite a file.
- **`--takes 2`:** two candidates per video (about $0.30 for a minute each); the owner picks on the Music card.

### B2. The loop (v3.1 `audio.musicLoop`)

`make_score.py --loop` writes a whole number of bars that ends on the opening chord. A generated track will not
loop by itself. Plan:

1. Generate the video's length plus about 4 s.
2. Find the cut point in the last 4 s whose sound best matches the opening (spectral and beat match, librosa,
   already in the venv) and cross-fade 0.5-1 s of the tail into the head.
3. A seam score in the sidecar; under a threshold, warn and offer another take or the `make_score.py --loop`
   fallback. The owner hears it at gate 4 as now.

### B3. Licence and records

- The sidecar `.json` records: model, composition plan, seed, song id, date, the plan tier at the time, and the
  licence line, e.g. "ElevenLabs Music, generated 2026-12-xx on the Creator plan; commercial use under the
  ElevenLabs Music Terms". This satisfies the rule that every non-own track names its licence.
- **Before the first upload with ElevenLabs music:** read the Music Terms, confirm YouTube and Instagram
  monetized use on our tier, and check whether YouTube Content ID claims have been reported on ElevenLabs music.
  Upload one video first and wait for any claim before switching a whole niche.
- Keep the subscription active while videos made under it are live, if the terms tie the licence to the plan
  at generation time *(check)*.

### B4. Studio

- Music card: an engine choice, "Our score (free)" or "ElevenLabs (about $0.15/min)", and "Make 2 takes".
- Library > Music (series tunes, ramayan): the same choice; a tune still needs its licence sidecar.
- Niche config `music.engine`: `"score"` (default) or `"elevenlabs"`, read when the plan is built.

---

## Out of scope

- ~~Sound effects.~~ Now in scope (owner, 2026-12-20): generated sounds join our own library after the owner's OK; see CLAUDE.md. Old note: ElevenLabs makes them, but the owner's rule (2026-12-14) is real recordings only, under an
  open licence. Not proposed unless the owner changes that rule.
- Voice cloning of a real person, Instagram changes, long-form videos.

## Phases

| Phase | What | Cost | Done when |
|---|---|---|---|
| 0. Account | Subscribe (Creator, monthly). Key in `.secrets/elevenlabs.json` with limits. Read the TTS and Music terms for commercial YouTube/Instagram use | $22 | Terms confirmed and noted here |
| 1. Voice trial | A1 engine (with cache, ledger) + A2 sample round. Re-voice **one** video already past gate 4 into a new preview (never overwriting its final). Kokoro vs ElevenLabs side by side | ~$5 | Owner picks voice, model and speed per niche, or rejects |
| 2. Music trial | B1 + B2 on the same video: 2 takes vs its `make_score.py` loop | ~$1 | Owner verdict on the sound and the loop seam |
| 3. Switch a niche | Niche config `tts` / `music.engine`, measured `wordsPerSecond`, schema, Studio cards, docs (`pipeline-flow.md`, CLAUDE.md). One niche first (suggest mahabharata: newest, no bookends). Next new video goes through all five gates | per video ~$0.50 | First video uploaded; no Content ID claim after 7 days |
| 4. Names | A3 phase 2: pronunciation dictionary sync, `/pronounce --engine elevenlabs` | small | Names in the first switched video all heard right |
| 5. Timings | A4 phase 2: captions from the alignment, Whisper kept as the word check | none | Captions match as well as Whisper's or better |
| 6. Roll out | Other niches, one at a time, by owner decision | | |

## Decided so far

- 2026-12-21 (owner): **narration and music are Studio buttons**, like the art runs ("i want to build the voice/music the
  same way we are generating art"): Record the narration (Scene Planning card) and Make the music (Music card) start
  a headless Claude run with the ElevenLabs MCP tools (model setting `audio`, Sonnet) after the owner confirms the
  credits. Studio records the finished generations from the run's output (`ui/state/eleven/`); `ui/tools/eleven_tool.mjs`
  saves the take (checked word for word) or the music take and its loop. Studio sets the take, measures the length,
  writes a `kind: "elevenlabs"` ledger entry from the generations' prices. No API key is used. Sound effects stay in chat.
- 2026-12-20 (owner): **all 16 sounds of the first batch kept** ("keep all the generated sounds in our library"):
  wailing, vulture-cry, iron-clash, brawl, pot-shatter, flood-surge, elephant-trumpet, cart-creak, each with a `-2`
  variant; the library has 109 sounds. Direction: build a wide range of our own generated sounds for all videos and in
  the end keep only those (the recordings stay until the owner says to replace them). Tools: `prep_generated.py`,
  `adopt.py` (accepts a generated sound only with the owner's approval in its batch manifest).
- 2026-12-20 (owner): MCP connected (`.mcp.json`, OAuth, Creator plan, 131k credits a month).
- 2026-12-20 (owner): **mahabharata voice: Cedric K** (`aeRRtStOTA4yfgjsd8Bd`, British, "Soothing Midnight
  Storyteller"), chosen from an 8-voice audition of the gandhari-curse hook (`experiments/voice-elevenlabs-2026-12-20/`).
  Pace at default speed: about 2.0 words per second (Kokoro bm_lewis at 0.94: 2.5), so gandhari-curse's 124 words run
  about 61 s of speech before scene pauses: it needs about 1.1-1.15x to fit its cap.
- 2026-12-20 (owner): **narration through the MCP, no API key for now.** Built: engine `elevenlabs-take` in
  `scripts/voice/tts.py` (one take of the whole script, cut into scenes by its word timings, `speed` = a pitch-kept
  ffmpeg time-stretch); make_voice.py passes it the plain text; `/pronounce` tests with Kokoro for such niches;
  `audio.tts` gains `voiceName`, `model`, `take` in both schemas. mahabharata's config uses it (Cedric, 1.05x).
  A take lives in `art/videos/<slug>/voice/` (`.mp3` + `.json` with text, word timings and how it was made); a script
  change needs a new take, and a name fix means a new take with the respelling in its text.
  First use, gandhari-curse: one 55.3 s take (343 credits), 58.3 s at 1.0x (over the 58 s cap by 0.3 s), 55.7 s at
  1.05x; Whisper heard "kinsman sees" for "kinsmen seize" and "Dwarka" for "Dwaraka".
- 2026-12-20 (owner): **gandhari music from ElevenLabs.** Built `scripts/music/eleven_loop.py` (a take -> the video's
  exact length, a 2 s equal-power crossfade into the opening for the loop, make_score.py's voice-dip mastering,
  `--start auto` picks the best window of a longer take, a licence sidecar). Lessons: a prompt with second-by-second
  cues is NOT followed (60 s takes: one went near-silent from 26 s on, one was near-silent under the hook); a prompt
  asking for continuous music with a gentle arc, 70 s long, then the best 55.7 s window, gave two usable loops (seam
  steps 2.2 and 0.3 dB). So: ask for 10-15 s more than the video, describe the arc loosely, let the window search pick.
  Takes in `art/videos/gandhari-curse/music/`; storyboard uses take 3. 1,950 credits for 4 takes.
- MCP limits found 2026-12-20: its speech tool takes only voice, stability and similarity (no speed, no
  previous/next text, no seed, no pronunciation dictionary); its music tool takes a prompt, a duration and
  instrumental (no composition plan or seed); its sound-effects tool takes a prompt, a duration (0.5-30 s), a loop
  flag and prompt influence.

## Decisions for the owner

1. Plan tier to start on (recommended: Creator for one month, then review).
2. Model: Eleven v3 vs v4 vs Multilingual v2, decided by ear in phase 1 (same price per character).
3. One channel voice, or a voice per niche?
4. Which niche switches first (recommended: mahabharata).
5. Music: ElevenLabs for every new video, or only where our score falls short?
