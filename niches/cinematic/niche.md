# Niche brief: cinematic

## One-line description
Cinematic rap reels: one fight or one deed from the epics in about 41 seconds, told by an Indian war rap, with every
picture cut to its line and the lyrics on screen.

Same channel as the other niches (The Lore Scroll) and the same painted bronze-gold world. Set up 2026-12-26 (owner)
after the Abhimanyu test reel. The full plan: `docs/prd-cinematic-niche.md`. Mahabharata first (owner, 2026-12-26).

## Audience
- Anyone scrolling with the sound on or off (the lyrics are on screen). The reel must be understood without knowing the epic.
- Indian and diaspora viewers who know the names, and want to see the moment at full size.

## Content pillars
- Duels and last stands (Karna and Arjuna, Abhimanyu, Ghatotkacha)
- Impossible deeds (Garuda and the nectar, the fish-eye shot, the churning of the ocean)
- One unbearable moment (the dice game, the dead rising from the river, the drowning of Dwarka)

## Tone and voice
- No narrator: the rap tells it, in 16-18 rhyming lines. An instrumental with 4-6 text cards only when the owner asks.
- Grand, never gory. A blow is shown as light, a flash or its result, never as a wound.
- Living scripture for many viewers: every figure is treated with respect.
- Words and phrases to avoid: the config's `bannedPhrases`.

## Accuracy rules
- Facts first, as in every niche: the fact sheet comes before the shot sheet, and every shot names its verse. What the
  text does not say is written down as a design choice.
- Ganguli's Mahabharata is the baseline (`config.json` → `accuracy.acceptableSources`).
- A reel leaves a lot out. The shot sheet lists what was moved or left out, and the caption tells the whole story,
  including anything whose absence makes a side look better than the text does.

## Format defaults
- Config `format.style: "cinematic"`, `format.cinematic.track: "rap"`, numbers in `format.cinematic.rap`: 38-44 s, 120 beats
  a minute, 16-18 lines, 22-32 shots, at most 19 clips.
- The shape: four beats of build-up, first verse, drop, second verse, finale with the outcome.
- The song is made first and the picture is cut to it. Styles: `rap-style.md`.
- Full screen 9:16 only (owner, 2026-12-28), with the lower third left calm for the lyrics.
- Instrumental reels (40-48 s, a quiet breath, text cards) stay possible: `script-guide.md` section 6.
- This niche reverses two house rules on purpose: hard cuts are on, and the figures fight at full speed.
- Five gates: shot sheet with the lyrics, boards and rap, clips, preview, upload kit.

## What success looks like
- Four videos, then judge (PRD section K): continue if the median beats the narrated videos on average percentage
  viewed and on shares or views; stop if average percentage viewed is no better.
