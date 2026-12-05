# Channel revamp: logo, banner, description (proposal)

Status: **paused 2026-12-01.** Decisions made 2026-11-30 (see Open decisions). Next step: the owner
generates the logo and banner from [`channel-revamp/art-prompts.md`](channel-revamp/art-prompts.md), then
the lettering, device previews and upload files are made here. Nothing changed on the channel yet.
Written 2026-11-27. Files: [`channel-revamp/`](channel-revamp/).

Channel: The Lore Scroll (YouTube; Instagram uses the same look). Covers the `lore` niche (Norse, Greek,
Egyptian, Hindu) and its sister series `ramayan` ("Ramayan: the Why").

## The idea

Build everything around the line every video already ends on: **"Every myth hides a reason, and every
reason tells a story."** That is the channel's promise: the reason behind a famous myth, taken from the
oldest sources. Logo, banner and description should all say it, in the videos' own look: painted, warm
gold light, violet-indigo shadows, gold Cinzel type (`niches/lore/style-sheet.md`).

## Logo (profile picture)

The current logo is a purple tribal eye with lightning on parchment
([`current-logo-outro-frame.jpg`](channel-revamp/current-logo-outro-frame.jpg), from the outro video).
It reads as fantasy gaming, not the painted look the videos have now. YouTube shows it as a small circle,
so its "The Lore Scroll" lettering can't be read there.

| # | Direction | Notes |
|---|---|---|
| 1 | **Scroll and eye** (recommended) | A golden scroll curled into a ring, an open eye at its centre, painted style on deep indigo. Keeps the eye from the current logo, so regular viewers still recognise it, and it reads at small sizes. |
| 2 | **Question-mark scroll** | A scroll unrolling into a "?". Ties to the intro line, "Have you ever wondered why?" |
| 3 | **"LS" monogram** | Gold Cinzel letters on an indigo seal. Made locally, no credits. |

Specs: 800 x 800 upload, shown as a circle (keep the design inside the central circle). The same mark
can serve as the video watermark (150 x 150).

## Banner (cover image)

Specs: 2560 x 1440, under 6 MB. YouTube shows the whole banner on TVs, a full-width strip (the centre
423 px of height) on desktop, and only the centre **1546 x 423** on phones. Name and tagline go there.

- **Option A: built from the channel's own paintings (free).** Mock-up:
  [`banner-mock-2560x1440.jpg`](channel-revamp/banner-mock-2560x1440.jpg), with the device crops in
  [`banner-devices.png`](channel-revamp/banner-devices.png) and
  [`banner-mobile-view.png`](channel-revamp/banner-mobile-view.png) (made by
  [`banner_mock.py`](channel-revamp/banner_mock.py) from published paintings: Kumbhakarna, Pandora,
  Sleipnir, Arachne, the giant and Thor, Zeus). Shows exactly what the videos look like, and can be
  refreshed as new ones come out. Weakness: the faces sit above the strip desktop and phones show, so
  there you mostly see bodies.
- **Option B: one painting made for the banner (recommended, OpenArt credits).** A wide painting of the
  four mythologies with a lit scroll in the centre: Odin and Sleipnir, Medusa or Pandora's jar, Anubis,
  Shiva or Hanuman, with the faces in the strip every device shows. Check the credit cost first and log
  it in `docs/credits-ledger.json`.

For both the logo and the banner, the AI art has **no lettering** (AI garbles text); the words are added
locally in Cinzel, as `scripts/publish/make_thumbnail.py` does. Then check everything at real size: the
profile circle and the TV, desktop and phone crops.

## Description (695 characters; YouTube's limit is 1,000)

Revised 2026-12-01: removed "longer videos for the full story" (every video so far is a Short) and changed
"named in every description" to "New videos name their sources" (only videos 11 onward have upload kits
with sources). Then made general on the owner's request: no story names, only what the channel does. Then the owner asked for the best-known world mythologies (only Norse, Greek,
Egyptian and Hindu have videos so far; each new one needs its sources in `niches/lore/config.json` first).

Ready to paste; also in [`channel-description.txt`](channel-revamp/channel-description.txt).

```
Every myth hides a reason, and every reason tells a story.

The Lore Scroll tells the stories behind the most famous moments in world mythology: why the gods did what they did, and what the oldest texts really say.

Each video starts with what most people believe, then goes back to the original sources (the Eddas, Hesiod, Ovid, Valmiki's Ramayana and more, read in published translations) to find the reason the story itself gives. New videos name their sources in the description.

🏛️ Greek · ⚡ Norse · ☥ Egyptian · 🕉️ Hindu · 🦅 Roman · ⛩️ Japanese · 🐉 Chinese · 🍀 Celtic
📜 Plus our series "Ramayan: the Why"

Gods, heroes and monsters, told with respect. Subscribe and unroll the next story.
```

No upload schedule is given; if
there is one, add a line such as "New stories every week".

Previous description, for reference:

```
Welcome to The Lore Scroll, your quick guide to the most incredible gods, and lores from global mythology!

Subscribe and unroll the secrets of the ancient world!
```

## Worth doing at the same time

- **Outro video:** `niches/lore/video/outro.mp4` shows the old purple logo. Once a new logo is chosen,
  remake the outro to match (it must keep a keyframe on every frame: `scripts/video/make_seekable.mjs`).
  Logo direction 1 stays closest to the old one in the meantime.
- **Home tab:** playlists by mythology (Norse, Greek, Egyptian, Hindu, Ramayan: the Why) as sections,
  so new visitors can binge one world at a time.
- **Channel keywords** (YouTube Studio > Settings > Channel): mythology, Norse mythology, Greek
  mythology, Egyptian mythology, Hindu mythology, Ramayana, myths explained, gods and monsters,
  The Lore Scroll.
- **Instagram:** the same profile picture, and a short bio built on the first line (Instagram bios
  allow 150 characters), e.g. "Every myth hides a reason, and every reason tells a story. Norse ·
  Greek · Egyptian · Hindu myths, from the sources."

## Open decisions

Decided by the owner 2026-11-30:

- [x] Logo direction: **1, scroll and eye**
- [x] Banner: **option B, one painting made for the banner**
- [x] Upload schedule line in the description: **no** (the description above stays as written)
- [x] Remake the outro with the new logo: **not now** (revisit later)
- [x] Art: the owner generates the logo and banner in another tool (no OpenArt credits spent here) from the
  prompts in [`channel-revamp/art-prompts.md`](channel-revamp/art-prompts.md).
