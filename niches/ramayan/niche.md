# Niche brief: ramayan

## One-line description
"Ramayan: the Why". The reason behind the Ramayana's famous events and choices, taken from
Valmiki's own text and told with weight and respect.

Same channel as the lore niche (The Lore Scroll): same look, same intro, same voice, same FinalCut
numbering. Set up 2026-11-26. Full writing guide: `script-guide.md`. Topic backlog:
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
- Length: 35-70 seconds in total (intro included); about 90-135 words of script.
- Hook: a "Why did...?" question, or a contrast, that names the character, 16 words or fewer.
- Visual mix: full-screen paintings in the channel's painted style, one per beat (up to 10). For
  Hanuman topics, the built-in `hanuman` figure and the `leap`, `mountain` and `shore` scenes are
  free extra visuals.
- Intro: the lore intro, reused ("Have you ever wondered why?" over the question-mark video).
- **No outro for now** (owner, 2026-11-26): videos end on the last story line. A Ramayan sign-off
  may be added later under `bookends.outro`.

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
- **It goes in the upload kit, not the video:** the YouTube and lore descriptions open with it
  (Devanagari, transliteration, ref, Griffith's lines, what it means); the Instagram caption has it
  after its first line. The video itself is unchanged.
- No verse that clearly carries the reason: the dossier says "none" and the kit has no verse block.
  Never a verse from memory.

## Publishing
- Titles: a "Why did...?" question under 60 characters. Playlist: "Ramayan: the Why".
- Sources line: also "Sanskrit text: Wikisource" when the kit has a verse.
- Hashtags: `#Ramayana #Ramayan` plus the characters' names (with the channel's own tags from `/publish`).

## Pronunciations
Names are spelled correctly in scripts. How the voice says them lives in `pronunciations.json` (this
niche's own copy). It was seeded on 2026-11-26 with the owner-approved Hindu names from the lore
niche (Brahma, Indra, Indrasana, Kumbhakarna, Nidrasana, Rama, Ravana, Saraswati), copied with the
owner's OK. Every other name (Sita, Lakshmana, Hanuman, Kaikeyi...) goes through `/pronounce`
before a voice step. Hindi usage drops most final short "a" sounds (Ravana → "RAA-vun").
