---
name: research
description: Research one video's lore from its primary sources into a 1-page fact sheet (the story in 8-12 cited fact lines, the sources, what survives vs what is a reconstruction, the quotable line or the line that none survives, a hook candidate, what the text says about each character), before any script is written. No gate: the script follows.
argument-hint: <niche> <ideas/niche/slug.md>
disable-model-invocation: true
allowed-tools: Read WebSearch WebFetch Bash(node scripts/sources/search.mjs *) Bash(node scripts/sources/show.mjs *) Bash(node scripts/check-dossier.mjs *) Bash(node scripts/check-niche.mjs *)
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Niche: `$0`. Idea file: `$1`. The fact sheet is `ideas/$0/<slug>.sources.md` (same slug as the idea).

The fact sheet is the video's facts (v3.0, 2026-12-08: it replaces the long lore dossier; shorter, not looser:
it still carries the sources). The script, the storyboard plan, the art and the upload kit are all written from
it, so it holds only what the sources say. It has **no gate**: the owner may read it, nothing waits for him.

1. Run `node scripts/check-niche.mjs $0`. Read `niches/$0/config.json` (`accuracy.acceptableSources`),
   `niches/$0/niche.md` and the idea file. Its worksheet's lines (especially those marked "to verify")
   are **leads to check, not facts**.
2. **The local library first** (`sources/`, see `sources/catalog.json`): public-domain primary texts
   with their book and line numbers, searched on this machine (much cheaper than web pages).
   - Find passages: `node scripts/sources/search.mjs "<words>" [--work <id>] [--myth greek]`
     (try names and key objects; Ovid calls Athena Minerva; accents don't matter: Kumbhakarna finds
     Griffith's Kumbhakarṇa). It holds Greek (Ovid, Apollodorus, Hesiod, Homer), Indian (Mahabharata,
     Valmiki's Ramayan in Griffith's English, and the Sanskrit Ramayana `ramayana-sanskrit`, all seven
     kandas, one passage per shloka, refs kanda.sarga.shloka; search it in Devanagari), Egyptian (Budge's
     Legends of the Gods) and Norse (both Eddas, two translations each).
   - Read them in full: `node scripts/sources/show.mjs <id> <ref>[-<ref>]`. Quote only from what
     `show.mjs` printed, and cite the library's refs exactly as printed (e.g. `[S1 6.216-221]`; in the
     Eddas `4.0p` is prose before stanza 1 and `2.33b` a second stanza the book also numbers 33).
   - Mark each library source in Sources with `(library: <id>)` and its `link` from the catalog;
     `check-dossier` then checks every quote word for word against the text.
   **The web only for what the library lacks** (another work, another mythology, a later version):
   the texts the niche accepts, in published translation (e.g. Valmiki on wisdomlib, Theoi, Perseus).
   Prefer public-domain translations and say which translation and year. Open every page you cite in
   this session; never cite from memory. Note such a source as "(web, not in the library)".
   Encyclopedias or museum pages may help find the passage, but the story is taken from the primary
   text. Blogs, fan wikis and AI summaries never count.
3. Write `ideas/$0/<slug>.sources.md` in exactly this format (one page, about 600-900 words):

   ```
   # <topic>

   ## The story
   1. <one short fact line, in the source's own order> — [S1 <book.lines>]
   (8-12 lines in all)

   ## Sources
   - [S1] <author, work, book/chapter and lines>, tr. <translator> (<year>, <licence: public domain / in copyright, quoted briefly>), <site> — <URL> (library: <id>)   or   (opened <date>; web, not in the library)
   (primary texts first)

   ## What survives vs reconstruction
   - Attested: <what the sources actually record> — [S#]
   - Later source: <what a later writer adds, named and dated> — [S#]
   - Reconstruction: <what scholars rebuilt, who and when> — [S#]
   (or "- None: the story is attested as told" when nothing is rebuilt)

   ## The quote
   - "<the quotable line, word for word>" — [S# <exact ref>]
   (or exactly: "- No quotable line survives in any source")

   ## Hook candidate
   <the best first spoken line, usually from the idea's leads; a candidate, not a decision>

   ## Characters
   - <Name>: <what the text says, two lines at most> — [S#]; not stated: <...> (design choices)
   ```

   - The story is 8-12 short lines, each citing `[S#]` with book and lines (or chapter and verse).
   - **The quote** is the one line the script may quote: a verse, an oath, a recorded name, exact and short,
     only from a page opened in this session (from the library when possible, so `check-dossier` checks it word
     for word). If no quotable line survives in any source (Mokosh: no oath, no verse), say so in exactly those
     words; the script then has no quote beat.
   - **What survives vs reconstruction** is where the Slavic notes live (Veles 1974, Mokosh / Paraskeva,
     Chernobog / Belobog): every line labelled Attested, Later source or Reconstruction, and cited.
   - Anything you could not verify is left out. Never copy long passages of a modern translation.
   - Characters: only what the text states; everything else is listed as not stated.
   - **The Epic Paradox** (niche `hindu-epics`): the fact sheet must carry the **reason the text gives** as its own story
     line, with the passage where it is said. If no passage states it, say so plainly in your message: the topic fails its
     own test and the owner decides. The **main character comes first** under Characters, spelled as viewers know the name
     (Eklavya, with the text's Ekalavya in brackets): the script's hook and the YouTube title are checked against these
     names. A folk tale or later telling is a `Later source` line, never mixed into the epic's own story lines.
   - **The verse** (only when `niches/$0/niche.md` asks for it, as the ramayan niche does, and `hindu-epics` for its Ramayana videos only): add this
     section after "The quote" (the verse is usually also the quote):
     ```
     ## The verse
     - Verse: "<Devanagari, exactly as show.mjs printed it: one shloka, at most two>" — [S# <kanda.sarga.shloka>]
     - Transliteration: <the same verse in IAST>
     - Translation: "<the matching lines of Griffith, exact>" — [S# <book.canto.block>] (tr. Griffith)
     - Meaning: <one or two plain sentences: what the verse says and how it answers the video's why>
     - Beat: <the script beat it supports>
     - Checked against: <a second edition you opened, e.g. valmiki.iitk.ac.in, its URL and verse number>: same / <differences>
     ```
     Pick the verse where the reason is spoken: the character's own words when possible. Find it in
     `ramayana-sanskrit` by sarga (the sarga numbers mostly match Griffith's cantos; the shloka
     numbers don't match his passage numbers, so match by content) and read it with `show.mjs`. Cite
     both sources as library sources; `check-dossier` checks the verse letter for letter and Griffith's
     lines word for word. Write the transliteration yourself from the Devanagari, letter by letter. If
     the second edition differs, say so under "Checked against". If no verse clearly carries the reason,
     write "- none: <why>" instead of forcing one.
4. Run `node scripts/check-dossier.mjs ideas/$0/<slug>.sources.md` and fix until it passes (six sections,
   every fact line cited, the quote word for word, the reconstruction labelled, nothing uncited).
5. Tell the owner in one short message that the fact sheet is written (the quote, or that none survives, and
   anything uncertain). There is no approval: the next step is `/draft $0 $1`, written only from this fact
   sheet. Never record an approval for the owner.
