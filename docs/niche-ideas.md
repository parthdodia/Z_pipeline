# Niche ideas for The Lore Scroll

Status: ideas only, nothing built yet (2026-11-25). Each niche becomes real with `/new-niche <name>`,
which writes `niches/<name>/` and follows the usual pipeline (research, draft, storyboard, art, produce, publish).
Example hooks below are **unverified candidates**: `/research` confirms or cuts each one from the sources.

## One channel, many niches
- Everything publishes on **one channel: The Lore Scroll**. No second channel.
- The thread that ties every niche together is the channel's line: *"Every myth hides a reason, and every
  reason tells a story."* Every video tells **one story that answers one "why"**, from real sources, with a
  twist on what people believe.
- Use the same script structure as lore (`niches/lore/niche.md`): hook (belief vs truth), origin, the choice,
  escalation, climax, reframe, verdict, quotable moral.
- Gods & Myths stay the core: about half of all uploads, so the channel keeps its identity.

Long-form videos (whole stories, 16:9, illustrated audiobook) are a format for these niches, not a niche of
their own: see [long-form-videos.md](long-form-videos.md).

## The niches

| # | Niche (working name) | Idea | Example hooks (unverified) | Fit | Status |
|---|---|---|---|---|---|
| 1 | Gods & Myths (`lore`) | Gods, heroes, monsters | (current videos) | Core | Live |
| 2 | Turning Points (`turning-points`) | The decisions that made or broke civilizations; also covers historical events of any era | Why did Athens execute the generals who had just won? (Arginusae, Xenophon *Hellenica*); Why did India's most brutal conqueror give up war? (Ashoka, Rock Edict XIII); Hannibal won Cannae, so why did he lose? (Polybius, Livy); Did Caligula make his horse a consul? (Suetonius says only that he was "said" to plan it); What really killed the Library of Alexandria?; Why did the Bronze Age world collapse? (Medinet Habu, archaeology) | Strong | Next: `/new-niche` |
| 3 | Myth vs Science (`myth-vs-science`) | How ancient people explained nature, and what science found | Rahu swallowing the sun (eclipses); Namazu, Japan's earthquake catfish; Persephone and the seasons (Homeric Hymn to Demeter); Thor and thunder | Strongest fit (links the myth audience to science) | Idea |
| 4 | Minds That Changed the World (`minds`) | Scientists and doctors: the story and the price of one discovery | Semmelweis, mocked for asking doctors to wash their hands; John Snow and the Broad Street pump (1854); Jenner and cowpox (1796); Sushruta's surgery; Ibn al-Haytham's *Book of Optics* | Strong | Idea |
| 5 | Relics (`relics`) | The story behind one object | Rosetta Stone; Antikythera mechanism; Terracotta Army | Strong, often cheaper (see below) | Idea |
| 6 | Word Origins (`word-origins`) | Everyday words and customs that come from myth | Wednesday is Woden's day, Thursday is Thor's; "panic" comes from Pan; January from Janus | Good quick filler | Idea |
| 7 | Sacred Places (`sacred-places`) | Why a temple or site was built the way it was | Konark Sun Temple built as a stone chariot | Good, close to the core | Idea |

Suggested order: Turning Points, then Myth vs Science, then Minds; Word Origins as low-cost filler between
bigger videos.

## What does not fit
- "Fact" listicles ("5 facts about the Moon"): no story, no "why".
- Living or recently dead people.
- Current events and politics, modern territorial or nationalist disputes.
- True crime.
- Pseudo-history and conspiracy (ancient aliens, Atlantis, "lost advanced races").

## Notes per niche (to carry into `/new-niche`)

### Turning Points
- Ancient numbers are claims, not facts: "Herodotus says..." before his army sizes. Use BCE/CE and "about"
  for uncertain dates.
- Three layers in the dossier: what people believe, what the ancient writer says, what archaeology shows.
- Start with ancient history (before about 500 CE): the primary texts are public domain and close to the
  lore audience. Medieval later.
- Cover the whole world, not only Greece and Rome: Persia, Maurya, Carthage, Aksum, Maya. Some (Indus Valley)
  have only archaeology, which suits "mystery" episodes.
- Respect for real peoples, many with living descendants; never repeat the bias of old colonial-era translators.
- Art: image models mix up armour, dress and buildings across eras. Each painting brief needs period
  reference notes.
- Sources to add to `sources/` (check translator, year and licence first): Herodotus, Thucydides, Xenophon,
  Polybius, Livy, Plutarch, Tacitus, Suetonius (old English translations on Perseus, same TEI format).
- Music: `make_score.py` has hindu, greek, norse, egyptian, japanese, celtic. A Roman or Persian style would
  be a pipeline change (ask first).

### Myth vs Science
- Two kinds of sources: the myth from primary texts (already in `sources/` for several myths), the science
  from modern sources (university, museum, NASA). The config's accuracy rules say which counts for which.
- Myth is told with respect, never as "those silly ancients". The point is that both are attempts to explain.

### Minds That Changed the World
- Public-domain primary texts exist: Jenner's *Inquiry* (1798), Snow's *On the Mode of Communication of
  Cholera* (1855), Darwin, Faraday, Nightingale, the Bhishagratna translation of the *Sushruta Samhita*.
- Real people: paint only figures who died long ago, based on public-domain portraits. Laws on using a dead
  person's likeness vary by country; "no one who died after about 1950" is a cautious default, not legal
  advice.

### Relics
- Open-access museum photos (for example the Met's CC0 collection) fit the existing `image` visual type, so
  fewer paid OpenArt paintings. Check each image's licence item by item.

### Word Origins
- Short, cheap, quick to make. Needs an etymology source per word (a dictionary, not a blog).

## Channel-wide decisions

### Bookends: keep both lines on every niche (decided 2026-11-25)
- Intro "Have you ever wondered why?" works for every niche and is what makes them one series.
- Outro "Every myth hides a reason, and every reason tells a story." stays on every niche too. "Myth" also
  reads as "a common belief that turns out wrong", and every video in the plan overturns one, so the line is
  the channel's promise, not only a mythology tagline. No per-niche variants.
- **To watch:** the intro takes about 2 s before the real hook, and most Shorts swipes happen in the first
  second or two. Check each Short's "Viewed vs swiped away" in YouTube Studio. Healthy: change nothing. Weak:
  test the hook first. That changes the bookend setup, so plan it before touching anything.

### Playlists (decided 2026-11-25)
- **"Have You Ever Wondered Why?"** stays as is, as the master playlist with every Short. Do not rename it:
  it does not mention gods or myths, so it already fits every niche, and it matches the spoken hook.
- While every video is gods and myths, the one playlist is enough.
- **When the first video from another niche goes up:**
  1. Keep adding every new Short to the master playlist.
  2. Create a **"Gods & Myths"** playlist and add all the existing videos to it (it starts full).
  3. Start each new niche's playlist (e.g. *Turning Points*, *Myth vs Science*) once it has 3-4 videos, so it
     does not look empty. A Short can be in several playlists at once.

### Still open
- **Shared pronunciations.** `pronunciations.json` is per niche, so a name approved in `lore` (e.g. Rahu)
  must be approved again in another niche. Sharing them would be a pipeline change (ask first).
- **Bookends and music.** New niches can point their `bookends` at the lore files so every video opens and
  closes the same way; each niche can have its own default music.
