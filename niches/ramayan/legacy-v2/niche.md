<!-- Pre-v3.0 copy of niches/ramayan/niche.md (git HEAD 585bd26), kept for videos made before 2026-12-08 (owner,
2026-12-08: old videos keep the rules they were made under). The skills' legacy-v2.md files read this copy. Do
not change it; the current niche.md is for new (v3.0) videos. -->

# Niche brief: ramayan

## One-line description
"Ramayan: the Why". The reason behind the Ramayana's famous events and choices, taken from
Valmiki's own text and told with weight and respect.

Same channel as the lore niche (The Lore Scroll): same look, same voice, same FinalCut numbering. No
intro. Each video ends on its own callback line, then the fixed tag "This is Ramayan: The Why." over the
Ramayan logo video (owner, 2026-11-28). Set up 2026-11-26. Full writing guide: `script-guide.md`. Topic backlog:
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
5. **The owner picks the opening and the ending (owner, 2026-12-01).** Every script offers three hooks
   and **seven endings, one in each of the seven shapes**: Mirror, Irony, Words come true, Short flip, What it
   set in motion, Last image, Question answered (script-guide beat 7, config `endingShapes`). `/draft`
   recommends one (preferring a shape the last two videos didn't use); the owner switches on the Script
   card. Then the fixed tag follows (added by the voice step, never written in the script). The old
   fixed close (verdict "They will say X. The truth is Y." → "And that's how… began" callback) is
   retired, so the series doesn't end the same way every time. Like every line, an ending comes from the
   dossier: no new fact, image or motive.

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
- Length (owner, 2026-11-26): a little past a minute, so the story has room for one more beat; `check-script`
  allows 45-75 s in total. The ending adds about 6 s, so the script is about 130-155 words, ending
  included (its estimate with Lewis, ending included: 130 words ≈ 62 s, 140 ≈ 67 s, 150 ≈ 71 s, 160 ≈ 76 s).
- Hook: always one compelling Why question ("Why did...?"; owner, 2026-11-30: the series is "Ramayan:
  The Why"), naming the character, 16 words or fewer, so interesting the viewer stays for the answer
  (script-guide.md, beat 1). check-script enforces the "Why" (`format.hookStartsWith`).
- Visual mix: full-screen paintings in the channel's painted style, one per beat (up to 10). For
  Hanuman topics, the built-in `hanuman` figure and the `leap`, `mountain` and `shore` scenes are
  free extra visuals.
- **No intro.** The video opens on the hook over its first painting (owner, 2026-11-26).
- **The ending (owner, 2026-11-28):** 1 s after the last story line, the Ramayan logo video
  (`video/outro.mp4`, from 2026-11-29: the title card, an ancient palm-leaf manuscript with रामायण, a
  bow-and-arrow wax seal, a diya and RAMAYAN / THE WHY, animated with PixVerse V6 from the owner's painted image;
  1080x1920, 5 s, a keyframe on every frame; the download is kept in `video/originals/`, the earlier code-made
  sun logo in `video/old/`) with the tag `voice/outro.wav`: "This is Ramayan: The Why." (bm_lewis 0.94;
  Ramayan = raa-MAA-yun, approved). Scripts never include these words; storyboards end with an `outro`
  scene. The video's chosen ending comes just before it, as the script's last line(s) (series rule 5).

## Off-limits topics
- Current religious and political disputes (the temple dispute, parties, elections). The words are
  blocked in `config.json` → `language.blockedTopics`. Story places (Ayodhya, Lanka, the bridge)
  are fine; claims about real-world sites are not.
- The trending film: never its title, stills, posters, music, cast or actors' likenesses in
  scripts, art, thumbnails, titles or tags.
- Calling any version of the Ramayana right or wrong; comparing religions.

## The verse (every video, owner 2026-11-26)
- **The dossier has a `## The verse` section** (`/research` adds it for this niche): the one Sanskrit
  shloka where the reason is spoken, from the library's `ramayana-sanskrit` (Sanskrit Wikisource), with
  its ref, a transliteration, Griffith's matching lines, a plain meaning, and a check against a second
  edition. `check-dossier` compares the verse letter for letter with the library. The owner approves it
  with the lore.
- **It goes in the upload kit:** the YouTube and lore descriptions open with it (Devanagari,
  transliteration, ref, Griffith's lines, what it means); the Instagram caption has it after its first
  line.
- **And on screen (owner, 2026-11-27):** the scene where the verse is spoken or named shows it as its
  title (first half) and caption (second half); see `style-sheet.md`. The narration is unchanged.
- No verse that clearly carries the reason: the dossier says "none" and the kit has no verse block.
  Never a verse from memory.

## Publishing
- Titles: a "Why did...?" question under 60 characters. Playlist: "Ramayan: the Why".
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
**The names gate (owner, 2026-11-26):** after the script is approved, Studio's web check finds each
unchecked name's pronunciation (respelling, IPA, sources, test clips). In this niche nothing is approved
by itself (`config.json` → `names.autoApprove: false`): the owner listens and approves every name. Only
then is the storyboard plan built (Studio starts it when the last name is approved).

Names are spelled correctly in scripts. How the voice says them lives in `pronunciations.json` (this
niche's own copy). It was seeded on 2026-11-26 with the owner-approved Hindu names from the lore
niche (Brahma, Indra, Indrasana, Kumbhakarna, Nidrasana, Rama, Ravana, Saraswati), copied with the
owner's OK. Every other name (Sita, Lakshmana, Hanuman, Kaikeyi...) goes through `/pronounce`
before a voice step. Hindi usage drops most final short "a" sounds (Ravana → "RAA-vun").
