# Niche brief: gods-doomsday

Set up 2026-12-12 with `/new-niche` (owner's interview). A series, **The Gods' Doomsday**: true
end-of-the-world myths from many mythologies, timed to the release of a big "doomsday" film (announced
for 18 December 2026). Series plan and episode ideas: `ideas/gods-doomsday/backlog.md`.

## One-line description
How the gods' worlds end: true doomsday myths (Ragnarök, Ra's Eye, Deucalion's flood, Markandeya's
dissolution and more), told straight from their primary texts as dark, cinematic shorts.

## Audience
- Who: film fans new to myth, arriving from searches around the doomsday film (owner, 2026-12-12).
- What they already know: Thor and Loki from the films, maybe the word "Ragnarök"; not the real myths,
  and nothing of the Egyptian, Greek or Indian end-of-world stories.
- What they want: one whole, true myth in under a minute or two. Every god or place gets its context in
  a line or an on-screen label; never assume they know who anyone is.

## Content pillars
- The Norse end: Ragnarök, Fimbulwinter, Loki's binding (release week)
- Gods who tried to end mankind: Ra's Eye (Sekhmet), Zeus's flood (Deucalion)
- Prophecies of our own end: Hesiod's Iron Age
- The cosmic end in the Indian epics: Markandeya's dissolution, the fall of Dwarka
- Later, once their texts are in the library: Koschei, Gilgamesh's flood, the Five Suns, the Zoroastrian renewal

## The film link (subtle only)
- Each video tells one myth from its text. The link to the film is only in the framing: the series name,
  titles, thumbnail lettering, the hashtag #TheGodsDoomsday, tags.
- The narration and on-screen text never name the film, its studio, its characters or the multiverse
  (config `bannedPhrases`). No film footage, logos, posters or likenesses; gods are painted from the texts.
  Titles and thumbnails must never look like official film material.
- "Doom" or "the end of the world" only where the source supports it. Never claim the film is based on a myth.
- **The film's name in the kit (owner, 2026-12-14), Norse episodes only** (config `publish.filmLink.episodes`:
  Ragnarök, Loki's binding, Fimbulwinter; the film features Thor and Loki, real Norse gods): one context line in
  the YouTube description and the Instagram caption that ties the myth to the film without claiming the film
  is based on it (Ragnarök: "Before Avengers: Doomsday, the original doomsday: how the Norse texts say Thor,
  Odin and Loki meet their end."; every god named must be in that video's fact sheet), plus `#AvengersDoomsday`
  after the main hashtags (never in the first three) and "Avengers Doomsday" in the tags. Every episode gets
  `#Doomsday` and `#NorseDoomsday`-type hashtags (the mythology's own). Egyptian, Greek and Indian episodes never
  name the film (it has no link to them; that would be misleading metadata). Narration, on-screen text, titles
  and thumbnails still never name it.

## Tone and voice
- Ominous, epic, restrained (owner): a prophecy being told. No hype words, no jokes; the source's own
  images carry the dread.
- Narrator: af_nicole at speed 1.1 (owner picked from samples, 2026-12-12), a touch slower than lore.
- Words to avoid in the narration and on screen (config `bannedPhrases`): the template's list, plus film and franchise names (Avengers,
  Marvel, MCU, Doctor Doom, multiverse), hype doom words ("apocalypse is coming", "the end is near",
  "mind-blowing", "terrifying truth") and modern prophecy talk ("predicted", "came true", "2012",
  "scientists say").

## Accuracy rules
- Sources required: yes. Primary texts in published translations, from the local library first
  (config `acceptableSources`). Episodes whose texts are not in `sources/` wait until they are added from
  official sources.
- A myth is told as the text tells it. Where versions differ (Ovid and Apollodorus on the flood), the
  script tells one and the fact sheet says which. Prophecy is told as prophecy, never as fact about our world.
- Never claim: that a myth predicted a real event; that the film is based on a myth.

## Format defaults
- **Retention rules (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`), new videos:** 45-55 s (90-108 words; a 55-60 s long cut, up to 118 words, only for a story with a second reversal, approved at gate 1); present tense; a hook of at most 12 words; a re-hook in paragraph 2; a reversal by the middle; a send line in the payoff; the loop; a 3-6 word screen hook on the first frame; painting 1 opens close on a face, an eye or an impossible object. The length is measured after the plan and art waits until it fits (`/draft` skill).
- Videos made before v3.1 (config `videoLimits`): 35-70 seconds, 100-140 words (owner, 2026-12-14: at most 70 s, never a 90 s script, so the video holds
  up to 10 clips): up to 10 scenes of about 12-15 words (6-7.5 s) each, never under 12 words (a scene needs about
  5.5 s for its clip's turn and the one before it). Each 5 s clip turns into the next painting on the next scene's
  first word, with a short dolly hold on the painting between. Ragnarok (92 s) was made before this cap., in the story format (config `format.style` `"story"`; slavic's
  `script-guide.md` section 0, with this niche's differences in `script-guide.md`). No intro or outro.
- Hook: **the doom itself** (owner): open on the most ominous true image from the source ("The wolf will
  swallow the sun."), then tell how it came to this.
- The loop: the last line leads back into the first.
- Visual mix: full-screen paintings, one per scene (at most 10), and AI clips (at most 10); short
  chapter-tag labels for names, places and time.
- Music: a score per episode in its mythology's style (owner): Studio makes it with the plan (make_score.py,
  style from the video's mythology: norse, greek, egyptian, hindu). The config's `music.file` is only a placeholder.

## Thumbnail and title
- Config `thumbnail.style` `griffy-fire` (owner): Griffy lettering, the starred word in fire.
- Thumbnail text: the doom image in 2-4 words from the fact sheet, in the source's own verb (e.g.
  `THE WOLF|SWALLOWS THE|*SUN*`); never the title's words again. Only the caption: no series name, title or other
  line on the thumbnail (owner, 2026-12-14). Approved captions: `ideas/gods-doomsday/backlog.md`.
- Title (owner, 2026-12-14): **"<Name>: The <...> Doomsday"** or **"<Name>: The Doomsday <...>"**: the myth's best-known
  name first (what people search; Shorts cut titles from the end), then a short episode name with "Doomsday" in it,
  the hint at the doomsday film. Write "Ragnarok" without the ö in titles (the description may use Ragnarök).
  Approved titles: `ideas/gods-doomsday/backlog.md` (Titles). Never the film's name or logo in the title or
  thumbnail. The film's name may go in the tags.
- Hashtag #TheGodsDoomsday in every description.

## Off-limits topics (owner, 2026-12-12)
- **Living religions' end times:** no Christian Revelation, Islamic or other present-day scripture's end
  times told as "myth" (config `blockedTopics`). The Indian episodes stay with the epic stories as the
  Mahabharata tells them, with respect.
- **Real disasters:** no linking a myth to real wars, pandemics, climate events or dates.
- **Gore beyond the text:** deaths told with restraint; nothing more graphic than the source.

## Names
- No names gate (v3.0): Studio's web check applies high-confidence respellings; the owner reviews them on
  the Script card. Norse, Greek, Egyptian and Sanskrit names all need checking (Völuspá, Jörmungandr,
  Sekhmet, Deucalion, Markandeya, Dwarka).
