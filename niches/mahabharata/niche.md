# Niche brief: mahabharata

## One-line description
"Mahabharata: Curses and Choices". The curses and choices that decided Kurukshetra long before the war, told from
Vyasa's text.

Same channel as the lore and ramayan niches (The Lore Scroll): same voice, same bronze-gold painted look, same
FinalCut numbering. Set up 2026-12-19 (owner). Series line, used in descriptions and the playlist: **"One curse. One
choice. Kurukshetra was decided long before the war."** Series plan and order: `ideas/mahabharata/backlog.md`. The
new features this niche needs (hard cuts, insert crops, a pacing check, a default publish time, a title rule):
`docs/prd-mahabharata-niche.md` (built 2026-12-19).

## Audience
- Who (owner, 2026-12-19): Indian viewers who grew up with the Mahabharata; diaspora viewers who know it loosely;
  global mythology fans who know Norse and Greek myths but not this one; and the viewers who came for the Ramayan
  run.
- What they already know: the famous names and the war (Krishna, Arjuna, Karna, Draupadi, Bhishma, the dice game).
- What they rarely know: the curse or choice, often decades earlier, that made a famous moment happen, and what
  Vyasa's text actually says.
- What they want from one short: one curse or choice, its price, and a question to argue about in the comments.

## Content pillars
- Curses and what they set in motion (Gandhari, Parashurama, Amba)
- Impossible choices (Karna's loyalty, Eklavya's thumb, Yudhishthira's half-truth)
- Boons and bargains (Bhishma's chosen death, Indra and Karna's armour, the Vasavi Shakti)
- Unanswered questions (Draupadi's question in the court, Yudhishthira and the dog)

## Tone and voice
- Measured, cinematic, reverent. A narrator, not a hype man.
- For many viewers this is living scripture. Krishna and every figure are treated with respect: no jokes, no
  ranking, no mocking a version people hold dear.
- **The script stays neutral; the comment asks (owner, 2026-12-19).** The narration gives the text's own reasons
  and never a verdict. Only the pinned binary question invites viewers to judge ("Was she wrong?").
- Statement hooks, not questions (the series plan's hooks are starting points, each checked at `/draft`).
- Words and phrases to avoid: the config's `bannedPhrases`, including hype ("dark truth", "nobody tells you",
  "hidden secret") and moral lessons ("the lesson here", "this teaches us", "karma will").

## Accuracy rules
- Sources required: yes (`config.json` → `accuracy.acceptableSources`). Research starts in the local library:
  `node scripts/sources/search.mjs "<words>" --work mahabharata-ganguli`.
- **Ganguli is the baseline (owner, 2026-12-19).** Every fact comes from Ganguli's translation. Other translations
  are used only to flag disagreements, and are named when used.
- **Name every version.** A later telling is named in the script ("A later tradition says..."), never presented
  as Vyasa.
- **Folk tales** (Barbarika, Shakuni's bone dice, Gandhari's gaze) are not part of the first 15. A later "not in
  the text" sub-series may cover them, with an on-screen `TRADITION, NOT VYASA` label and the named source, added
  to `sources/` first.
- No Sanskrit verse on screen for now: the library has no Sanskrit Mahabharata. At most one English quote from
  Ganguli per video. Revisit if a Sanskrit text is added.
- Never claim a date, number or quote without a source. Each video's traps (`ideas/mahabharata/backlog.md`) are
  checked in the text at `/research`.

## Format defaults
- **Retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`):**
  - 45-55 s, 104-126 words. A 55-60 s long cut, up to 138 words, only for a story with a second reversal, approved
    at gate 1.
  - Present tense. A hook of at most 12 words, a re-hook in paragraph 2, a reversal by the middle, a send line in
    the payoff, and the loop.
  - A 3-6 word screen hook on the first frame. Painting 1 opens close on a face, an eye or an object.
- Story format (config `format.style` `"story"`; `niches/slavic/script-guide.md` section 0). **No intro, no
  outro.**
- **Hybrid editing (series plan; built 2026-12-19, `docs/prd-mahabharata-niche.md`):**
  - 7-9 paintings and about 4 Vivix takes.
  - A visual change every 2-4 s.
  - Hard cuts and insert crops: **turned off** (owner, 2026-12-21, after Gandhari's preview: they felt sudden, and
    an insert framed empty sky). Every hand-over is one continuous camera move, the loop included.
- Visual mix: full-screen paintings in the channel's bronze-gold painted style, brought to life by camera-led takes.

## Off-limits topics
- Current religious and political disputes (temples, parties, elections). Blocked in
  `config.json` → `language.blockedTopics`.
- **Caste arguments (owner, 2026-12-19):** Eklavya and Karna touch caste. Tell what the text says; no modern caste
  politics or commentary.
- **TV serial and film looks:** no B.R. Chopra or Star Plus costumes, faces, music or stills, in scripts, art,
  thumbnails, titles or tags.
- **The Gita as preaching:** no Gita sermons or life-lesson framing.
- **Real-world claims:** no archaeology or "proof it happened" claims about Dwarka or Kurukshetra.
- Calling any version of the Mahabharata right or wrong; comparing religions.
- **Video 10 (Draupadi):** the angle is her legal question in the court. No disrobing imagery as the hook, the first
  frame or the thumbnail.

## Series plan and the test
- 15 videos (`ideas/mahabharata/backlog.md`), posted in that order, with 13 (Indra's bargain) before 12
  (Ghatotkacha).
- **Kill rule (owner, 2026-12-19):** after video 5 the owner reviews the day-7 numbers. If watch % is flat, stop
  and review before spending on videos 6-15. Studio blocks nothing.
- A video over 1,000 plays gets its sequel within 72 hours, ahead of the queue.

## Publishing
- Playlist: "Mahabharata: Curses and Choices". The owner pastes the series line into its description.
- Title: the v3.1 hook question plus "Mahabharata" and the main character's name, e.g. "Why Did Gandhari Curse
  Krishna? | Mahabharata".
- The series line closes the YouTube description (before the choice line and hashtags) and the Instagram caption.
- Posting time: 9:00 ET (7:30 pm IST).
- Hashtags: `#Mahabharata` plus the characters' names (with the channel's own tags from `/publish`).

## Music
- A score for each video in the hindu style, looped (`make_score.py --loop`, v3.1), with its climax on the
  reversal. `config.json` → `music.style` `hindu`, `perVideo: true`. The niche file is only a placeholder.

## Characters
- Sheets are made when a video first needs them, then reused: Krishna (videos 1, 3, 5, 11, 12, 14), Karna (4, 8,
  12, 13), Bhishma (7, 9, 10), Arjuna, Yudhishthira. Wardrobe comes from `art/wardrobes/hindu/` first.

## Pronunciations
Names are spelled correctly in scripts. How the voice says them lives in `pronunciations.json` (this niche's own
copy, created by the first name check). After gate 1, Studio's web check looks up each unchecked name and reuses
any check already in the niche. The owner reviews names on the Script card. Nothing waits on names.
