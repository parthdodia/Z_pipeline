# Source library

Public-domain primary texts, downloaded once and searched on this PC by the lore research step
(`/research`), before any web search. Quotes taken from them are checked word for word by
`scripts/check-dossier.mjs`.

## What is here
14 works, about 79,000 passages (`catalog.json` lists each with translator, year and rights):

| Mythology | Works (id) | From |
|---|---|---|
| Greek | Ovid, Metamorphoses, More 1922 (`ovid-met-more`); Apollodorus, Frazer 1921; Hesiod, Theogony and Works and Days, Evelyn-White 1914; Homer, Iliad and Odyssey, Murray | Perseus TEI (GitHub) |
| Indian | Mahabharata, Ganguli 1883-96, all 18 books (`mahabharata-ganguli`); Valmiki's Rámáyan, Griffith 1870-74 (`ramayan-griffith`) | Project Gutenberg |
| Indian, original | Valmiki's Rāmāyaṇa in Sanskrit, all seven kandas, 23,762 shlokas (`ramayana-sanskrit`) | Sanskrit Wikisource |
| Egyptian | Budge, Legends of the Gods 1912 (`budge-legends`) | Project Gutenberg |
| Norse | Poetic Edda, Bellows 1923 (`poetic-edda-bellows`); Prose Edda, Brodeur 1916 (`prose-edda-brodeur`) | Wikisource |
| Norse | Elder and Younger Eddas, Thorpe and Blackwell 1866 (`eddas-thorpe`); Prose Edda, Anderson 1880 (`prose-edda-anderson`) | Project Gutenberg |

Per work, in `sources/<id>/`:
- the download, unchanged: `raw.xml` (Perseus), `raw.txt` or `raw-1.txt`... (Gutenberg, one per volume),
  `raw.json` (Wikisource: each page's rendered HTML as the site served it);
- `passages.jsonl`: the text as numbered passages, one per line: `{"ref": "6.219", "text": "...", "in": "<title>"}`;
- `meta.json`: when it was downloaded (and rebuilt), the licence statement, counts, first and last ref;
- `old/<date>/`: an earlier copy, after a `--refresh`.

## Use
```bash
node scripts/sources/search.mjs "boxwood shuttle"                 # all works
node scripts/sources/search.mjs "Arachne" --work ovid-met-more   # one work
node scripts/sources/search.mjs "Sleipnir" --myth norse
node scripts/sources/show.mjs ovid-met-more 6.216-221            # read (and quote) passages
node scripts/sources/fetch.mjs --all                             # download what is missing
node scripts/sources/fetch.mjs <id> --dry                        # download and read, print samples, write nothing
node scripts/sources/fetch.mjs <id> --rebuild                    # re-read the saved download (after a rule change)
node scripts/sources/fetch.mjs <id> --refresh                    # download again (old copy kept in old/)
```
Search ignores case and accents ("Kumbhakarna" finds Griffith's "Kumbhakarṇa"); so does the quote check.
In a dossier, a library source carries `(library: <id>)` and cites the library's refs, e.g.
`[S1 6.216-221]`. Studio: Library › Sources lists the catalog, with **Download** for missing works.

## Refs
Each work keeps its own numbering, described in its catalog `refs`:
- Ovid in More's translation uses More's English line numbers (the boxwood shuttle is 6.219), not the Latin
  lines; Homer and Hesiod use the Greek line numbers; Apollodorus uses book.chapter.section.
- Mahabharata: book.section.paragraph (books 8-11 and 16-18 number their sections in plain numbers).
  Ramayan: book.canto.block. Sanskrit Ramayana: kanda.sarga.shloka (2.9.2), one passage per shloka; search it
  in Devanagari. Its sarga numbers mostly match Griffith's cantos, its shloka numbers do not match his blocks. Budge: text.chapter.paragraph. Brodeur: part.chapter.paragraph.
- Eddas with stanzas (Bellows, Thorpe): poem.stanza. Prose between stanzas is named after the stanza
  before it: `4.0p` is the prose before Grimnismol's first stanza, `8.57p2` the second prose paragraph
  after stanza 57. Where the book itself numbers two stanzas alike, the second is `33b`.
- Every ref is unique within a work. `show.mjs` prints the poem, canto or chapter title (`in`).

What is left out: translators' introductions, notes and indexes (Bellows' "Introductory Note" before each
poem, Ganguli's footnotes, Griffith's appendix), Gutenberg's licence pages, Wikisource's headers.

## Adding a work
1. Only from an official source: Perseus's published TEI files (PerseusDL on GitHub), Project Gutenberg
   plain text (the official mirror gutenberg.pglaf.org when the main site is down), or the Wikisource API
   (rendered pages, `action=parse`; it rate-limits, so `fetch.mjs` reads one page every 1.5 s and waits when
   asked). No scraping of reading sites (Theoi, sacred-texts, wisdomlib); they stay as web sources and links.
2. Open the work's page first and confirm the translator, year and licence; leave it out if unsure.
3. Add the entry to `catalog.json` with its `format` (`perseus-tei`, `plain-text`, `wikisource`) and its
   reading rules (`read`: where the text starts and ends, heading levels, what to drop; documented at the top
   of each reader in `scripts/sources/fetch.mjs`). Try it with `--dry`, then download, then check the counts,
   the first and last refs, that refs are unique, and a few known passages with `search.mjs` and `show.mjs`.
4. **Another language's Wikisource** (the Sanskrit Ramayana, 2026-11-27): the catalog's `origin` names that
   site's API. A verse text (`read.verses`, with `kandas`) is fetched as wikitext, 50 pages per request (the
   site rate-limits page-by-page reads hard), saved to `raw.json` **before** it is read, and read one shloka
   per passage. Sanskrit Wikisource's pages are typed in several styles (verses in `<poem>`, in an unclosed
   `<pre>`, or bare; the double danda as `॥` or `।।`; numbers as `॥ १२॥`, `॥२-९-१२॥`, `।। २.९२.१२ ।।`); the
   reader handles all of them. Where a page repeats or jumbles its shloka numbers (227 cases, e.g. Bala 29
   marks 23 shlokas "२५"), the shloka is numbered in order and the download says so. 11 sargas skip one to
   four numbers where the page does. About 300 sargas (Ayodhya 48 onward, Aranya, Kishkindha, Sundara, part
   of Yuddha) are typed with the words split apart (padapāṭha-style: *न च आहृष्यन्*); quotes must match
   that spelling. The page doesn't say which printed edition it follows: check a verse against a second
   edition before using it.
5. Scanned books (Internet Archive OCR) are not added yet: the quote check would accept a quote with the
   scan's errors. `next` in the catalog lists the two candidates (Growse's Ramcharitmanas, Wilson's Vishnu
   Purana) and why.

These files are for research on this PC. Quotes in videos and descriptions stay short; the files are
not republished.
