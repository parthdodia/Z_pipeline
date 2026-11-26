# Long-form videos: the illustrated audiobook

Status: idea only, nothing built (2026-11-25). Needs the owner's OK before any pipeline change.
Related: [niche-ideas.md](niche-ideas.md) (the channel's niches; long-form is a format for them, not a new niche).

## The idea
A long video that tells one whole story, start to finish, like listening to an audiobook, with paintings that
show what is happening. The story itself is the focus: narration first, pictures there to help the listener
see it.

It builds on what the pipeline already makes: the lore dossier (`ideas/<niche>/<slug>.sources.md`) already
holds the whole story from the primary sources, and a Short uses only about 100 words of it. The long video
tells the rest.

## Why it is worth doing
- **Shorts and long videos feed each other.** The Short is the trailer ("the full story is on the channel");
  the long video is where viewers stay and get to know the channel.
- **Long videos usually earn much more per view than Shorts**, and watch time builds a returning audience.
- **It suits the topics.** The Ramayana, the Odyssey, Ragnarok are long stories people want told properly.
  Each can be a series (Part 1, Part 2...).
- **It reuses what exists:** dossiers, character and wardrobe sheets, painted art with depth and camera
  motion, the voice, and `make_score.py` music that follows the story's sections.

## Proposed format
- **Landscape 16:9 (1920x1080), 8-15 minutes.** Long videos are watched on TVs and desktops; vertical looks
  wrong there.
- **Story first.** Told from beginning to end like an audiobook, not in the Shorts "why" structure. Keep the
  channel intro and outro so it is clearly The Lore Scroll.
- **One painting per story moment, held 15-30 s** with a slow camera move. Calmer than Shorts, like turning
  the pages of an illustrated book.
- **Chapters** in the description (YouTube shows them on the progress bar), with a small cliffhanger before
  each chapter.
- **Subtitles as a YouTube subtitle file**, not burned into the picture, so the paintings stay clean and
  viewers can turn them on. The voice step already times every word, so the file can come from that.
- **Narration speed 1.2** (owner's pick, 2026-11-26, after hearing af_nicole at 1.0, 1.1, 1.2 and 1.25 on the
  Pandora test; the same as Shorts). Can be changed later. Test files: `out/longform/pandora/`.
- **One telling, no interruptions (owner's rule, 2026-11-25).** The narration tells one version of the story
  straight through, in the story's own voice. No corrections, no "in another telling", no "a later writer
  says", no "the source never says" in the middle of the story: they break the listener's attention.
  Parts from different sources may be joined only where they do not contradict each other. Other versions
  and believed-vs-sources stay in the dossier.
- **Sources:** only public-domain translations may be read word for word (the `sources/` library is built from
  those). Everything else is retold in our own words, from the dossier, as for Shorts.

## Risks
1. **Voice fatigue.** A TTS voice that is fine for 50 s can sound flat over 10 minutes. Biggest risk, cheapest
   to test.
2. **Art cost.** About 25-35 paintings per 10 minutes, against up to 10 now: roughly three times the OpenArt
   credits. Shorts paintings are vertical, so they cannot simply be reused in landscape.
3. **Character consistency** across 30 images is harder than across 10. Character and wardrobe sheets help;
   expect more regenerations.
4. **Competition.** Story-narration channels are established. Our edge is real sources, original art and
   original music, but the storytelling has to hold attention for 10 minutes.
5. **Translations.** Modern copyrighted translations can never be read aloud word for word.

## Pipeline changes it would need (ask first; none made)
Today every video renders at 1080x1920 portrait and the script checks expect 35-70 s.
- Landscape rendering (1920x1080) in the renderer and schema.
- A long-form config: longer `minSec`/`maxSec`, far more `maxPaintings`, no hook-word limits, its own script
  rules (a long-form script guide).
- Chapters: storyboard sections that become chapter timestamps in the upload kit.
- A subtitle file (SRT/VTT) written by the voice step from the word timings.
- 16:9 thumbnails in `scripts/publish/make_thumbnail.py`.
- Longer render times; check memory and disk for a 10-15 minute Remotion render.

## Open decisions
- **Art: landscape-first or separate sets?** Paint landscape for the long video and crop for Shorts, or keep
  separate art per format. Cropping 16:9 to 9:16 loses most of the picture, so this needs a test.
- **Which comes first:** the long video (Shorts cut from its story) or the Short (long video expands it)?
- **Series or single episodes** for the big epics, and how long each part should be.
- **Voice:** same voice as Shorts (brand) or a different storyteller voice for long-form.

## First steps (cheap, before building anything)
1. **Voice test:** narrate about 3 minutes from an existing dossier (`ideas/lore/achilles-heel.sources.md`
   or `ideas/lore/sleipnir.sources.md`) at a calmer speed and listen. If it does not hold attention, stop
   here before spending anything.
2. If the voice works: **one pilot** of about 8 minutes, then decide whether it becomes a regular format.
