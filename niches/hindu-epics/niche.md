# Niche brief: hindu-epics

## One-line description
"The Epic Paradox". One known figure from the Ramayana or the Mahabharata, one paradox, and the reason the text itself
gives for it.

The one format of The Lore Scroll for new videos (owner, 2027-01-01; `docs/prd-hindu-epics-single-niche.md`). It replaces
ramayan, mahabharata, lore, slavic, gods-doomsday and cinematic, which are closed to new videos. Series line, used in
descriptions, captions and the playlist: **"Ramayana and Mahabharata: one choice, one price, and the reason the text
gives."** Writing guide: `script-guide.md`. Look: `style-sheet.md`. Topics: `ideas/hindu-epics/backlog.md`.

## Audience
- Who: Indian viewers who know these figures from home; viewers in the diaspora; then mythology fans anywhere.
- Family stories (mothers, brothers, wives and husbands) are how the audience widens beyond young men.
- What they already know: the famous names and events.
- What they rarely know: why it happened, in the text's own words.
- What they want from one short: one paradox, its reason, and one line worth sending to family.

## Content pillars
- Impossible choices (Bharata and the throne, Karna's loyalty, Vibhishana leaving his brother)
- Promises, boons and curses that turn on their owner (Dasharatha's two boons, Krishna's promise to a mother)
- Refusals that are really loyalty (Sita refusing rescue, Yudhishthira refusing heaven)
- What the text says against what everyone remembers (the stone, the line, the squirrel)

## Tone and voice
- Measured, cinematic, reverent. A narrator, not a hype man.
- For many viewers this is living scripture. Every figure and every tradition is treated with respect: no jokes, no
  ranking, no mocking, no version called wrong.
- The script stays neutral. It explains a choice and never excuses or condemns the person. Only the pinned comment asks
  the viewer to judge.
- Grey characters (Kaikeyi, Ravana, Vali, Karna) get the same fair hearing as heroes.
- No moral lesson. The carry line states the paradox as a fact.

## Series rules (every video)
1. **The why must be in the text:** a speech or the narration, with its reference in the fact sheet. If the text gives no
   reason, the topic is dropped. A motive is never invented.
2. **One paradox per video.** Never two curses in one hook.
3. **Name every version.** Valmiki and Vyasa are the baselines. A later telling is named in the script ("A later
   tradition says...").
4. **Someone to send it to.** Each script names one kind of person who should receive it. If nobody comes to mind, the
   topic isn't ready.
5. **Mix:** two Ramayana videos for each Mahabharata video, until 30 videos have results.

## Accuracy rules
- Sources required: yes (`config.json` → `accuracy.acceptableSources`). Start in the local library:
  `node scripts/sources/search.mjs "<words>" --work ramayan-griffith` or `--work mahabharata-ganguli`.
- **Ramayana:** Griffith covers books 1-6 and shortens some passages, so check a second translation before saying
  "Valmiki never...". Book 7 (Uttara Kanda) has no English translation in the library; those topics wait.
- **Mahabharata:** every fact comes from Ganguli. Other translations only flag disagreements, and are named.
- **Folk tales** (Barbarika, Shakuni's bone dice, Gandhari's gaze, the squirrel) only with the on-screen label
  `TRADITION, NOT VYASA` or `TRADITION, NOT VALMIKI`, and a named source added to `sources/` first.
- Never claim a date, number or quote without a source. Counts people repeat ("a hundred insults", "five days") are
  checked in the text before they reach a hook.

## The verse (Ramayana videos)
- The fact sheet has a `## The verse` section: the one Sanskrit shloka where the reason is spoken, from
  `ramayana-sanskrit`, with its reference, a transliteration, Griffith's matching lines, a plain meaning and a check
  against a second edition. If no verse clearly carries the reason, it says "none". Never a verse from memory.
- When there is one, it opens the YouTube description, and it shows on screen in the scene where it is spoken.
- Mahabharata videos have no verse: the library has no Sanskrit Mahabharata. Leave the section out.

## Format defaults
- 45-55 s, 104-126 words (aim for 104-120), present tense, 7 paragraphs by default (7-9). A 55-60 s long cut, up to 138
  words, only for a second reversal, approved at gate 1.
- No intro and no outro: the last line loops into the hook.
- Voice: Cedric K (ElevenLabs), speed 1.05, one take of the whole script.
- 7-9 paintings in one bronze-gold look, about 4-5 camera-led takes, at most 3 quick transitions.

## Off-limits topics
- Current religious and political disputes (temples, parties, elections). Blocked in `config.json` →
  `language.blockedTopics`.
- Caste arguments: tell what the text says about Karna or Eklavya; no modern politics or commentary.
- TV serial and film looks, names, music, cast or stills, anywhere.
- The Gita as preaching or life lessons.
- "Proof it happened" claims about real places.
- Calling any version right or wrong; comparing religions.
- Disrobing imagery of Draupadi in any painting, clip or thumbnail. Her angle is the question she asks the court.

## Publishing
- Playlist: "The Epic Paradox".
- Title: the hook as a question, then the epic and the main character, e.g. "Why Did Gandhari Curse Krishna? |
  Mahabharata".
- Instagram caption: the hook question first, then a two-way comment choice, which is also the pinned comment.
- The series line closes the YouTube description and the Instagram caption. 5-8 hashtags: `#Ramayana` or `#Mahabharata`
  plus the characters.
- 9:00 AM New York time (7:30 PM in India, 6:30 PM during US summer time), 4-5 days a week.
- A video past 1,000 views gets its sequel within 72 hours.
- Judged at 48 hours and 7 days. Pass: skip rate under 40%, average watch at least 18 s, at least 2 shares. Reviews after
  videos 10 and 30.

## Music and sound
- An ElevenLabs loop for each video, hindu style, low under the voice, swelling at the reversal. No lyrics, no
  recognisable film or serial themes.
- Sound effects from our own library, sparsely: one cue per scene, and nothing in the first 3 seconds except one impact
  when the hook is bodily.

## Characters
Sheets, wardrobes and locations are shared by both epics and reused: `art/characters/`, `art/wardrobes/hindu/`,
`art/locations/hindu/`.

## Pronunciations
Names are spelled correctly in scripts. How the voice says them lives in `pronunciations.json`, which starts with every
checked name from ramayan and mahabharata. Nothing waits on names.
