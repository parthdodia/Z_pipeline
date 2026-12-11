<!-- Pre-v3.0 copy of niches/lore/niche.md (git HEAD 585bd26), kept for videos made before 2026-12-08 (owner,
2026-12-08: old videos keep the rules they were made under). The skills' legacy-v2.md files read this copy. Do
not change it; the current niche.md is for new (v3.0) videos. -->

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
- Length: 35-55 seconds
- Hook style: a paradox or a surprising contrast in one line
- Visual mix: figure scenes for the deity, text scenes for the story beats, a stat for any number

## Off-limits topics
- Comparing religions as better or worse; current religious politics

## Sister niche
- From 2026-11-26, Ramayana topics go to the `ramayan` niche ("Ramayan: the Why", same channel):
  `niches/ramayan/`, backlog `ideas/ramayan/backlog.md`. Lore's own Ramayana videos (Kumbhakarna #11)
  stay here.

## Script blueprint: "Every myth hides a reason" (approved 2026-11-21)
Full writing guide (beats, hook patterns, sources, checklist, worksheet): `script-guide.md`.
Idea backlog: `ideas/lore/backlog.md`.
Taken from the channel's best shorts (Fenrir, Medusa, Jörmungandr, Odin); worked example in
`experiments/channel-review/scripts/fenrir-original.md`, full notes in
`experiments/channel-review/script-blueprint.md`.

Theme: each short answers one "why" about a famous figure and overturns the common belief. The
figure is reconsidered, never mocked. The ending gives one line people can quote.

Beats (35-70 s in total, config `minSec`/`maxSec`, raised from 59 s on 2026-11-24; the intro and
outro take about 7.4 s, so the script itself is about 90-135 words: ~100 words is about 50 s, and the
`check-script` estimate reaches 70 s at about 135-140 words. Voice af_nicole at speed 1.2 (from
2026-11-24); config `wordsPerSecond` 2.4, measured 2.37-2.53 at the old speed 1.15, so 1.2 should run
about 4% faster, not yet measured):
0. **Intro** (automatic): question-mark video starts; "Have you ever wondered why?", 0.4 s pause.
1. **Hook**: one question or contrast, 16 words or fewer, belief vs contradiction. It follows the
   intro, so it can start "Why ...".
2. **Origin**: who they are, one defining fact.
3. **The choice**: someone decides; the motive is the point.
4. **Escalation**: two or three concrete events from the source.
5. **Climax**: the famous moment, told plainly.
6. **Reframe**: what it really meant, as a mirrored pair of lines.
7. **Ending** (owner, 2026-12-01): seven options, one in each of the seven shapes (Mirror, Irony, Words come
   true, Short flip, What it set in motion, Last image, Question answered; script-guide beat 7, config
   `endingShapes`); `/draft` recommends one, the owner picks on the Script card, as with the hooks. One
   quotable line or two. The old verdict "They will say X. But the truth is Y." + moral is retired, so
   the videos don't all end the same way.
8. **Outro** (automatic): 1.0 s pause, then the logo video with "Every myth hides a reason, and every reason tells a story."

Writing rules: short declarative sentences; at least one "not X, but Y" reversal; interpretations
sound like interpretations; later traditions are named as such; tragic moments told with restraint.

Visual plan (living illustration): one painted image per beat (up to 10 per video, config `maxPaintings`), planned in the storyboard and approved before any art is made, in the channel style, one main camera
move per image, and the beat's key word cues the motion (push in, light or colour shift, glow).
The hook opens on the strongest image, never a generic card; the ending returns to the opening
image, changed.

## Intro and outro (bookends, in the pipeline since 2026-11-21)
Set in `config.json` under `bookends`; the voice step plays them on every lore short, so scripts
never write these lines.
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
