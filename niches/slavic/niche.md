# Niche brief: slavic

Set up 2026-12-05 from the owner's plan "7-Video Slavic Test Plan" (The Lore Scroll, Forgotten Beings,
Test 01; rebuilt for pipeline v2.2). Same channel as `lore` and `ramayan`: same theme and voice (no bookends since 2026-12-10)
as lore, so the series reads as The Lore Scroll.

## One-line description
The dark original behind a familiar name: standalone shorts on Slavic (and one Celtic) folklore beings,
where the twist is what the sources actually say.

## Audience
- Who: mythology fans and the curious, scrolling Shorts and Reels (the lore niche's audience).
- What they already know: the famous names (Baba Yaga, fairies, Chernobog), mostly from games, films
  and modern retellings, not the stories behind them.
- What they want: one whole story in under a minute, from a video that works without any other video.

## This is a test (owner's plan)
- Seven standalone videos, posted near-daily in this order: Baba Yaga, Fairies / Aos Si, Leshy, Veles,
  Mokosh, Domovoy, Chernobog. No "part 2", no "continued from"; if a script needs another video, rewrite it.
- The same final file goes to YouTube Shorts and Instagram Reels, the same day.
- Judge after all seven: average over 300 YouTube views, extend this lane to 20 videos; 150-300, keep the
  lane and retest hooks on the two best beings; under 150, close the test (next: Japanese yokai, same format).
- Results at 48 hours and at 7 days, in Studio (Final & Kit tab; one dated entry each time).
- Backlog with the plan's per-video notes: `ideas/slavic/backlog.md`.

## Content pillars
- Witches and spirits of the forest and the house (Baba Yaga, Leshy, Domovoy)
- Gods with a real name and almost no surviving story (Veles, Mokosh, Chernobog)
- What modern retellings added: the reconstruction, the later layer, the Victorian fairy

## Tone and voice
- Measured, cinematic, a little eerie. A narrator, not a hype man (lore's tone).
- Folk belief is told with respect: no mocking the people who held it, no "ranking" gods.

## Accuracy rules (the honesty rule)
- Sources required: yes. Slavic material is thin, and that is the point of three of these videos.
- Where a famous story is a modern reconstruction rather than a surviving tale (Veles and Perun, Mokosh's
  later cult, Chernobog and Belobog), the script says so ("scholars rebuilt", "scholars connect", "a later
  source adds"). On this channel the fact card is the twist. Never present a reconstruction as an
  ancient story, and never say "she became" where the sources only allow "scholars connect".
- Four kinds of line, each sounding like its kind: what the source says; what a later source or
  scholar adds (named); what is reconstruction (labelled); the narrator's reading (sounds like one).
- Most of these fact sheets are web-led (the local library has no Slavic or Irish texts yet), so the fact
  sheet's citations and the script gate are the real fact check. The plan's scripts, facts and source lists are leads for `/research`,
  not facts. **`/research` reads the video's section in `ideas/slavic/backlog.md`** (the plan's draft
  script, hooks, twist, source line and the "Watch out" column) as leads to check, and its fact sheet says
  where the plan's lines and the sources disagree.

## Format defaults
- **Retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`), new videos:** 45-55 s (96-118 words; a 55-60 s long cut, up to 128 words, only for a story with a second reversal, approved at gate 1); present tense; a hook of at most 12 words; a re-hook in paragraph 2; a reversal by the middle; a send line in the payoff; the loop; a 3-6 word screen hook on the first frame; painting 1 opens close on a face, an eye or an impossible object. The length is measured after the plan and art waits until it fits (`/draft` skill).
- Videos made before v3.1 (config `videoLimits` and `legacy`): no upper limit (owner, 2026-12-05; `maxSec` 180),
  minimum 35 s, 130-190 words.
- No intro or outro (owner, 2026-12-10): config has no `bookends`; the hook is the first sound of the video and the
  last story line is the last. Videos voiced before this keep theirs.
- Hook in the first 3 seconds, naming the being where it can.
- **The loop (owner, 2026-12-10):** the last line leads straight back into the first, so the end flows into the
  replay without a seam and the video is watched to its end (see `script-guide.md` section 0).
- No source citations on screen (owner, 2026-12-11): short one-row labels for names, places and time jumps only,
  shown for about 3 seconds (style sheet).
- The ending pays off the hook with what the source says happened.
- No comment question in the narration (story format, owner 2026-12-10): the upload kit carries it, at the end
  of the YouTube description and the Instagram caption, and as the first comment.

## Opening emoji (owner, 2026-12-07)
The scroll 📜 is the ramayan niche's. Here each video's kit opens its title lines (lore description, YouTube
description, Instagram caption) with one emoji for that tale's key image, true to its dossier; the
`📜 Sources:` line keeps the scroll. Starting points, each checked against the video's approved dossier when
its kit is made (the twist decides, not the cliché):

| Video | Emoji | Why |
|---|---|---|
| Baba Yaga | 🔥 | the fire she gives Vasilissa (the hook's question) |
| Fairies / Aos Sí | ⛰️ | the sídhe, the mounds they live in (no wings, no 🧚) |
| Leshy | 🌲 | the forest master |
| Veles | 🐂 | "god of cattle" in the 971 treaty (no dragon) |
| Mokosh | 🧵 | spinning, only if the dossier supports it; else ✨ |
| Domovoy | 🏠 | the house spirit |
| Chernobog | 🌑 | the "black god" in Helmold (no horns, no 😈) |

## Thumbnail and title (owner, 2026-12-11; this niche only)
Story-format videos sell the story, not a famous name. This replaces the publish skill's "catchy, famous,
clickable" rule here; every other niche keeps that rule.
- **Thumbnail text:** the strangest true moment of the story in 2-4 words, taken from the fact sheet, such as
  `SHE CAME HOME|WITH A|*SKULL*` (Baba Yaga) or `NOT HER|*BABY*` (Aos Sí). It may give the hook's twist away,
  because the video tells it in its first line. It must never promise anything the video does not show.
- **Title:** adds the name the thumbnail leaves out, and never repeats the thumbnail's words, for example
  "Sent to Baba Yaga for Fire" with the skull thumbnail.
- **Picture:** the creature or the twist, never ordinary people (publish skill step 7). Leshy: scene 2, the
  spirit filling the frame between the firs, not the traveller-and-friend hook painting.
- **Look:** config `thumbnail.style` `griffy-fire` (owner, 2026-12-11): Griffy lettering, the starred word in
  a fire gradient with a warm glow, cream lines; 16:9 text on a dark warm panel. Fixed sizes: one starred
  word of up to about 6 letters, other lines up to about 13.

## Off-limits topics
- Current politics of Russia, Ukraine, Belarus or the region (config `blockedTopics`); no modern
  neopagan movements as sources or as targets.
- Comparing religions as better or worse.

## Names
- No names gate (v3.0, 2026-12-08): Studio applies the web check's high-confidence respellings and records
  them; the owner reviews them on the Script card's non-blocking line.
- Names in the plan: Baba Yaga, Vasilisa, Afanasyev; Aos Si, Sidhe, Samhain; Leshy, Nikiforovsky; Veles,
  Volos, Perun, Sviatoslav; Mokosh, Paraskeva, Dazhbog, Simargl; Domovoy; Chernobog, Zcerneboch, Belobog.

## Script blueprint
**The story format (owner, 2026-12-10; config `format.style` `"story"`; `script-guide.md` section 0):** no fixed beats. The true story from the fact sheet, told straight: the strangest true moment first, a named person in trouble early, something new every few lines, no sources or questions in the voice, an ending that pays off the hook. One paragraph per scene, at most 10; 130-190 words. It replaced the 10-beat format here after the first uploads got few views.
*Before 2026-12-10:* **The 10-beat format (v3.0, 2026-12-08; details and the Maricha example in lore's `script-guide.md` section 2):** 10 beats of about 14 words, 130-160 words, about 48-56 s (config `beats`, `wordsMin`, `wordsMax`). Beat 1 is the hook, the first spoken line; present tense; one timeline; one direct quote (or `no-quote-survives`); a second reversal at the midpoint (beats 5-7); a "you" beat (9-10); the comment question spoken; the last line closes the loop. One beat = one painting = one clip.
The nine-beat Baba Yaga template (`script-guide.md` section 3c) stays as the voice reference. Lore's guide
covers everything else.
