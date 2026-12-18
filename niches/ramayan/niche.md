# Niche brief: ramayan

## One-line description
"Ramayan: the Why". The reason behind the Ramayana's famous events and choices, taken from
Valmiki's own text and told with weight and respect.

Same channel as the lore niche (The Lore Scroll): same look, same voice, same FinalCut numbering. From
2026-12-12 new videos follow the slavic story format (owner): no intro, the hook is the first sound. Every video,
old and new, ends with the fixed tag "This is Ramayan: The Why." over the Ramayan logo video (owner, 2026-11-28;
kept for new videos, owner 2026-12-12). Set up 2026-11-26. Full writing guide: `script-guide.md`. Topic backlog:
`ideas/ramayan/backlog.md`.

## Audience
- Who: viewers who know the Ramayana from childhood, TV or the current film, plus mythology fans
  who know the famous names. Shorts and Reels.
- What they already know: the events (the exile, the golden deer, the kidnapping, the burning of
  Lanka, the mountain).
- What they rarely know: **why** it happened, and the reason the text itself gives for a
  character's choice.
- What they want from one short: one famous moment, the reason behind it, and one line to remember.

## Content pillars
- Why a character made a famous choice (Kaikeyi, Bharata, Vibhishana, Maricha, Ravana)
- Why a famous event happened the way it did (the mountain, the fire, the curse)
- What Valmiki says vs what later tellings added (the stone, the line, the squirrel)
- The story behind a famous name or symbol (why "Hanuman")

## Tone and voice
- Measured, cinematic, reverent. A narrator, not a hype man.
- For many viewers this is living scripture. Rama, Sita, Hanuman and every tradition are treated
  with respect: no jokes, no ranking, no mocking a version people hold dear.
- Villains and grey characters get a fair hearing: the series explains them, it never excuses or
  condemns them.

## Series rules (every video)
1. **The why must be in the text.** It is the reason a speech or the narration gives, with its ref
   in the dossier. If the text gives no reason, the video says so, or the topic is dropped. Never
   invent a motive or a thought.
2. **Name every version.** Valmiki is the baseline. When a later telling differs, give both, each
   named: "In Valmiki's telling...", "In Tulsidas's Ramcharitmanas...", "A later tradition says...".
   No version is called wrong; the difference is the surprise.
3. **Explain, don't excuse or condemn.** End on the choice and what it meant, not on a judgment of
   the person.
4. **Beat 3, "The choice", is the heart of the script.** It says whose choice it was and gives the
   reason in their own (paraphrased) words.
5. **The story format (owner, 2026-12-12; the slavic niche's rules, config `format.style` `"story"`; full rules in `niches/slavic/script-guide.md` section 0 and `/draft` step 4):** no fixed beats. The true story from the fact sheet, told straight: the strangest true moment first, a named person in trouble early, something new every few lines, no sources or questions in the voice, an ending that pays off the hook, and a last line that loops back into the first. One paragraph per scene, at most 10; 130-190 words; 35-180 s. **No intro:** the hook is the first sound. **The outro stays** (owner, 2026-12-12): after the loop line, the tag "This is Ramayan: The Why." over the logo video, as on every Ramayan video. Videos made before 2026-12-12 keep their old format (config `format.legacy`).
   The Valmiki verse still goes on screen where it is spoken (config `verseOnScreen`).
   *Before 2026-12-12:* **The 10-beat format (v3.0, 2026-12-08; details and the Maricha example in `script-guide.md` section 2):** 10 beats of about 14 words, 130-160 words, about 48-56 s (config `beats`, `wordsMin`, `wordsMax`). Beat 1 is the hook, the first spoken line; present tense; one timeline; one direct quote (or `no-quote-survives`); a second reversal at the midpoint (beats 5-7); a "you" beat (9-10); the comment question spoken; the last line closes the loop. One beat = one painting = one clip.
   Then the fixed tag follows (added by the voice step, never written in the script). The three
   Why hooks and the seven ending shapes of 2026-12-01 are retired.

## Accuracy rules
- Sources required: yes (`config.json` → `accuracy.acceptableSources`). Research starts in the local
  library: `node scripts/sources/search.mjs "<words>" --work ramayan-griffith`.
- The library has Valmiki in English for books 1-6 only (Griffith), and the Sanskrit original for all
  seven kandas (`ramayana-sanskrit`, from 2026-11-26). Book 7 (Uttara Kanda: Ravana lifting Kailash,
  the ten heads, Sita's exile) still has no English translation in the library, and the
  Ramcharitmanas is not in it. Those topics wait until an English source is added (`sources/README.md`).
- Scripture and later tradition are kept apart on screen and in narration.
- Never claim a date, number or quote without a source.

## Format defaults
- **Retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`), new videos:** 45-55 s (104-126 words; a 55-60 s long cut, up to 138 words, only for a story with a second reversal, approved at gate 1); present tense; a hook of at most 12 words; a re-hook in paragraph 2; a reversal by the middle; a send line in the payoff; the loop; a 3-6 word screen hook on the first frame; painting 1 opens close on a face, an eye or an impossible object. The length is measured after the plan and art waits until it fits (`/draft` skill).
- Videos made before v3.1: story format, 130-190 words, 35-180 s (owner, 2026-12-12). Before: 10 beats, 130-160 words, 45-75 s with the tag.
- Hook: the strangest true moment, spoken first; not a Why question about the story (story format).
- Voice: bm_lewis at 0.94 (config); the next script tests 1.0 as a per-video setting on the Sound card.
- Visual mix: full-screen paintings in the channel's painted style, one per beat (up to 10). For
  Hanuman topics, the built-in `hanuman` figure and the `leap`, `mountain` and `shore` scenes are
  free extra visuals.
- **No intro.** The video opens on the hook over its first painting (owner, 2026-11-26).
- **No outro in new videos (owner, 2026-12-16, pipeline v3.1):** the last line loops straight into the hook; the series name lives in the caption and the profile (config `legacyBookends`). Older videos keep the ending below.
- **The ending of older videos (owner, 2026-11-28; kept for the story format, owner 2026-12-12; dropped for new videos 2026-12-16):** 1 s after the last story line, the Ramayan logo video
  (`video/outro.mp4`, from 2026-11-29: the title card, an ancient palm-leaf manuscript with रामायण, a
  bow-and-arrow wax seal, a diya and RAMAYAN / THE WHY, animated with PixVerse V6 from the owner's painted image;
  1080x1920, 5 s, a keyframe on every frame; the download is kept in `video/originals/`, the earlier code-made
  sun logo in `video/old/`) with the tag `voice/outro.wav`: "This is Ramayan: The Why." (bm_lewis 0.94;
  Ramayan = raa-MAA-yun, approved). Scripts never include these words; storyboards end with an `outro`
  scene. The script's last beat (the line that closes the loop) comes just before it (series rule 5).

## Off-limits topics
- Current religious and political disputes (the temple dispute, parties, elections). The words are
  blocked in `config.json` → `language.blockedTopics`. Story places (Ayodhya, Lanka, the bridge)
  are fine; claims about real-world sites are not.
- The trending film: never its title, stills, posters, music, cast or actors' likenesses in
  scripts, art, thumbnails, titles or tags.
- Calling any version of the Ramayana right or wrong; comparing religions.

## The verse (every video, owner 2026-11-26)
- **The fact sheet has a `## The verse` section** (`/research` adds it for this niche): the one Sanskrit
  shloka where the reason is spoken, from the library's `ramayana-sanskrit` (Sanskrit Wikisource), with
  its ref, a transliteration, Griffith's matching lines, a plain meaning, and a check against a second
  edition. `check-dossier` compares the verse letter for letter with the library. It is usually the
  script's one quote.
- **It goes in the upload kit:** the YouTube and lore descriptions open with it (Devanagari,
  transliteration, ref, Griffith's lines, what it means); the Instagram caption has it after its first
  line.
- **And on screen (owner, 2026-11-27):** the scene where the verse is spoken or named shows it as its
  title (first half) and caption (second half); see `style-sheet.md`. The narration is unchanged.
- No verse that clearly carries the reason: the fact sheet says "none" and the kit has no verse block.
  Never a verse from memory.

## Publishing
- Titles: the script's three options (claim, character, question), under 60 characters. Playlist: "Ramayan: the Why".
- Sources line: also "Sanskrit text: Wikisource" when the kit has a verse.
- Hashtags: `#Ramayana #Ramayan` plus the characters' names (with the channel's own tags from `/publish`).

## Music (owner, 2026-11-28)
- **One series tune** for every video (`config.json` → `music.file`), composed in code by
  `scripts/music/make_score.py --style ramayan`: sitar intro, bansuri theme, santoor ostinato, slow strings
  and soft choir, hand drums, a horn at the climax. Ragas: Yaman, Bhupali, Desh, Shivaranjani,
  Hamsadhwani; **never Bhairav**. Options in `music/`; pick or generate one in Studio, Library > Music.
- `music.perVideo: false`: Studio makes no tune of its own per video; a video can still get one on its
  Music card (in the ramayan style).

## Pronunciations
**Names (v3.0, 2026-12-08; no gate):** after the script is approved, Studio's web check finds each unchecked
name's pronunciation (respelling, IPA, sources) and applies the high-confidence ones, recording them in the
video's history. The owner reviews them on the Script card's non-blocking line and changes any by hand.
Nothing waits on names.

Names are spelled correctly in scripts. How the voice says them lives in `pronunciations.json` (this
niche's own copy). It was seeded on 2026-11-26 with the owner-approved Hindu names from the lore
niche (Brahma, Indra, Indrasana, Kumbhakarna, Nidrasana, Rama, Ravana, Saraswati), copied with the
owner's OK. Every other name (Sita, Lakshmana, Hanuman, Kaikeyi...) goes through `/pronounce`
before a voice step. Hindi usage drops most final short "a" sounds (Ravana → "RAA-vun").
