# Niche brief: lore

## One-line description
Bite-sized shorts on gods, heroes and monsters from world mythology, told with weight and respect.

## Audience
- Who: mythology fans and the curious, 16-40, scrolling Shorts
- What they already know: the famous names, not the stories behind them
- What they want from a 45-second video: one memorable story and one takeaway

## Content pillars
- Why a god is worshipped the way they are
- The story behind a famous symbol or ritual
- Lesser-known episodes from the great epics
- Monsters and creatures, and what they stood for

## Tone and voice
- Measured, cinematic, reverent. A narrator, not a hype man.
- Religious figures are treated with respect: no jokes at their expense, no "ranking" gods.

## Accuracy rules
- Sources required: yes. Scripture and tradition are kept separate on screen and in narration
  ("in the Ramayana" vs "a popular story says").
- Never claim a date, number or quote without a source.

## Format defaults
- **Retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`), new videos:** 45-55 s (96-118 words; a 55-60 s long cut, up to 128 words, only for a story with a second reversal, approved at gate 1); present tense; a hook of at most 12 words; a re-hook in paragraph 2; a reversal by the middle; a send line in the payoff; the loop; a 3-6 word screen hook on the first frame; painting 1 opens close on a face, an eye or an impossible object. The length is measured after the plan and art waits until it fits (`/draft` skill).
- Videos made before v3.1: 35-180 seconds, 130-190 words, in the story format (owner, 2026-12-12; see the Script blueprint).
- Hook: the strangest true moment of the story, with a person and a danger (not a question about the legend).
- Thumbnails: the griffy-fire lettering, like slavic (config `thumbnail.style`, owner 2026-12-12).
- Visual mix: figure scenes for the deity, text scenes for the story beats, a stat for any number

## Off-limits topics
- Comparing religions as better or worse; current religious politics

## Sister niche
- From 2026-11-26, Ramayana topics go to the `ramayan` niche ("Ramayan: the Why", same channel):
  `niches/ramayan/`, backlog `ideas/ramayan/backlog.md`. Lore's own Ramayana videos (Kumbhakarna #11)
  stay here.
- From 2026-12-05, Slavic folklore (and the plan's one Celtic bridge, Aos Si) goes to the `slavic` niche
  ("Forgotten Beings" test): `niches/slavic/`, backlog `ideas/slavic/backlog.md`.

## Script blueprint: "Every myth hides a reason" (approved 2026-11-21)
Full writing guide (beats, hook patterns, sources, checklist, worksheet): `script-guide.md`.
Idea backlog: `ideas/lore/backlog.md`.
Taken from the channel's best shorts (Fenrir, Medusa, Jörmungandr, Odin); worked example in
`experiments/channel-review/scripts/fenrir-original.md`, full notes in
`experiments/channel-review/script-blueprint.md`.

Theme: each short answers one "why" about a famous figure and overturns the common belief. The
figure is reconsidered, never mocked. The ending gives one line people can quote.

**The story format (owner, 2026-12-12; the slavic niche's rules, config `format.style` `"story"`; full rules in `niches/slavic/script-guide.md` section 0 and `/draft` step 4):** no fixed beats. The true story from the fact sheet, told straight: the strangest true moment first, a named person in trouble early, something new every few lines, no sources or questions in the voice, an ending that pays off the hook, and a last line that loops back into the first. One paragraph per scene, at most 10; 130-190 words; 35-180 s. **No intro or outro** on new videos: the hook is the first sound, the loop line the last. Videos made before 2026-12-12 keep their old format and intro/outro (config `format.legacy`, `legacyBookends`).

*Before 2026-12-12:* **The 10-beat format (v3.0, 2026-12-08; details and the Maricha example in `script-guide.md` section 2):** 10 beats of about 14 words, 130-160 words, about 48-56 s (config `beats`, `wordsMin`, `wordsMax`). Beat 1 is the hook, the first spoken line; present tense; one timeline; one direct quote (or `no-quote-survives`); a second reversal at the midpoint (beats 5-7); a "you" beat (9-10); the comment question spoken; the last line closes the loop. One beat = one painting = one clip.
0. **Intro** (automatic): question-mark video starts; "Have you ever wondered why?", 0.4 s pause.
1-10. **The 10 beats** (script).
11. **Outro** (automatic)8. **Outro** (automatic): 1.0 s pause, then the logo video with "Every myth hides a reason, and every reason tells a story."

Writing rules: short declarative sentences; at least one "not X, but Y" reversal; interpretations
sound like interpretations; later traditions are named as such; tragic moments told with restraint.

Visual plan (living illustration): one painted image per beat (up to 10 per video, config `maxPaintings`), planned in the storyboard and approved before any art is made, in the channel style, one main camera
move per image, and the beat's key word cues the motion (push in, light or colour shift, glow).
The hook opens on the strongest image, never a generic card; the ending returns to the opening
image, changed.

## Intro and outro (bookends, 2026-11-21 to 2026-12-12; videos made before 2026-12-12 only)
New videos have no intro or outro (story format, owner 2026-12-12). For older videos they are kept in
`config.json` under `legacyBookends`; the voice step plays them on those videos' intro/outro scenes, so their
scripts never write these lines.
- `voice/intro.wav`: "Have you ever wondered why?" (1.59 s of speech), then 0.4 s before the hook.
- `voice/outro.wav`: 1.0 s after the last line, then "Every myth hides a reason, and every reason
  tells a story." (4.41 s). Cut from the Kumbhakarna voice test's scene s11
  (`voice/outro-source-s11.wav`).
- Both were made with af_nicole at speed 1.15. The lore speed is 1.2 from 2026-11-24, so they are due
  to be remade at 1.2 to match (not done yet). If the lore voice or speed changes, remake them.
- Videos (`video/`, owner's channel branding):
  - `video/intro.mp4`: glowing question mark over ruins, 5.0 s, silent. Starts at 0 s with the
    intro voice and is cut at the end of the intro scene (line + 0.4 s) with a short fade
    (`videoEndsWithScene`, from 2026-11-24), so the hook opens on scene 1's picture.
  - `video/outro.mp4`: The Lore Scroll logo on a scroll, 5.0 s, with its own sound at 35% under
    the sign-off. The file is 1920x1080 with the portrait picture in the middle; the renderer
    crops it to fill the phone frame.
  - Both are shown full-screen at 1080x1920 (scaled/cropped to fill); no captions over either.
  - Sources are low resolution (intro 480x864), so they look softer than the rest; a 1080x1920
    export would fix it.

## Pronunciations
Names are spelled correctly in scripts. How the voice says them lives in `pronunciations.json`.
Every Hindu or Sanskrit name (and any other non-English name) is checked with `/pronounce` before
the voice step: approved respelling, or kept as written. Default English voices read Sanskrit
names the English way (Ravana as "ra-VAH-na"); Hindi usage drops most final short "a" sounds
(Ravana -> "RAA-vun", Indrasana -> "in-DRAA-sun").
