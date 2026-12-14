# The Gods' Doomsday: series plan

Started 2026-12-12 (owner): a series of true end-of-the-world myths, timed to the release of a big
"doomsday" film (announced for 18 December 2026; confirm the date). Its own niche, `gods-doomsday`
(owner's choice), set up with `/new-niche gods-doomsday`.

Everything below is a lead, not a fact. Each episode's facts come only from its `/research` fact sheet.

## Series rules (proposed, settle in the /new-niche interview)
- Each video tells one myth straight from its primary text. The doomsday link is only in the framing:
  the series name, titles, thumbnail lettering, the hashtag #TheGodsDoomsday, tags.
- The narration never mentions the film, its studio, its characters or the multiverse. No film footage,
  logos, posters or likenesses; gods are painted from the texts. Titles must not look like official
  film material.
- "Doom", "the end of the world" only where the source supports it.
- Order: release week first (Norse), then the other mythologies after release.

## Titles (owner, 2026-12-14: approved for now; each is checked against its fact sheet at /research)
1. Ragnarok: The Gods' Doomsday
2. Loki: The Doomsday Prisoner
3. Fimbulwinter: The Doomsday Winter
4. Sekhmet: The Doomsday Goddess (the fact sheet decides Sekhmet or Hathor-Sekhmet)
5. Zeus: The Doomsday Flood
6. Hesiod: The Doomsday Prophecy
7. Markandeya: The Doomsday Witness
8. Dwarka: The Doomsday City

## Thumbnail captions (owner, 2026-12-14; `make_thumbnail.py --lines`; each checked against its fact sheet)
Only the caption on the thumbnail: no series name or title line (owner, 2026-12-14). The fire word is a whole line of
at most about 5 letters (Griffy is wide); all eight fit the standard sizes (tested 2026-12-14).
1. Ragnarok: `THE WOLF|SWALLOWS THE|*SUN*`
2. Loki: `BOUND|UNTIL THE|*END*`
3. Fimbulwinter: `*THREE*|WINTERS|NO SUMMER`
4. Sekhmet: `*SENT*|TO DESTROY|MANKIND`
5. Zeus: `*ZEUS*|DROWNED THE|WORLD`
6. Hesiod: `WE ARE THE|*LAST*|RACE`
7. Markandeya: `HE SAW|THE|*END*`
8. Dwarka: `THE SEA|TOOK THE|*CITY*`

## Episodes

| # | Episode | Idea file | Primary text (local library) | Status |
|---|---|---|---|---|
| 1 | Ragnarök: the gods' last battle | [ragnarok.md](ragnarok.md) | Völuspá; Prose Edda, Gylfaginning | idea |
| 2 | Loki's binding | [loki-binding.md](loki-binding.md) | Lokasenna prose; Gylfaginning | idea |
| 3 | Fimbulwinter | [fimbulwinter.md](fimbulwinter.md) | Prose Edda 1.16.1; Völuspá; Vafþrúðnismál | idea |
| 4 | Ra sends his Eye (Sekhmet) | [sekhmet-destruction.md](sekhmet-destruction.md) | Budge, Destruction of Mankind | idea |
| 5 | Deucalion's flood | [deucalion-flood.md](deucalion-flood.md) | Ovid, Met. 1; Apollodorus 1.7.2 | idea |
| 6 | The Iron Age prophecy | [iron-age.md](iron-age.md) | Hesiod, Works and Days 109-201 | idea |
| 7 | Markandeya sees the end | [markandeya-pralaya.md](markandeya-pralaya.md) | Mahabharata, Vana Parva 3.187+ | idea |
| 8 | The fall of Dwarka | [fall-of-dwarka.md](fall-of-dwarka.md) | Mahabharata, Mausala Parva 16.x | idea |

## Later (sources must be added to `sources/` first, official sources only)
| Episode | Text to add |
|---|---|
| Koschei the Deathless (the armoured sorcerer whose death is hidden) | Afanasyev's Russian folk tales, a published public-domain translation |
| The Gilgamesh flood (Utnapishtim) | Epic of Gilgamesh, tablet XI, public-domain translation |
| The Five Suns (Aztec) | a primary source in public-domain translation (e.g. Legend of the Suns) |
| The Zoroastrian renewal (Frashokereti) | Bundahishn, public-domain translation (e.g. West, Sacred Books of the East) |

## Overlaps with other niches
- Lore has already uploaded Odin, Fenrir and Jörmungandr: Ragnarök must not retell those videos.
- The lore backlog's "Earthquakes" (Loki bound) and "Sekhmet" ideas move here (episodes 2 and 4).
- Reusable character sheets in `art/characters/`: Zeus, Pandora (episode 5).
- Hindu names (episodes 7, 8): seed `niches/gods-doomsday/pronunciations.json` from lore's and
  ramayan's approved entries.
