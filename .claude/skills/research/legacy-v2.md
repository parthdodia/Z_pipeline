<!-- Pre-v3.0 version of this skill, kept for videos made before 2026-12-08 (owner, 2026-12-08: v3.0 is for
new videos only; old videos keep the rules they were made under). This is SKILL.md exactly as it was before the
v3.0 revamp (git HEAD 585bd26). Use it only for a video whose script has hook options (## Hooks) or, before it
has a script, whose ideas/<niche>/<slug>.sources.md is the long lore dossier (not a 1-page fact sheet). Do not
change it. Where its config fields are named (maxHookWords, hookStartsWith, endingShapes, maxEndingWords,
names.autoApprove), they are still in the niche config for these videos. Where it points to
niches/<niche>/niche.md or script-guide.md, read niches/<niche>/legacy-v2/ instead when that folder exists (lore,
ramayan); the slavic niche has no pre-v3.0 copy (its files were never in git), so use its current files. -->
<!-- 2026-12-12 (owner): lore and ramayan now follow the slavic story format (lore without intro/outro; ramayan keeps its outro in bookends). For an old video of those niches, the config's old values are in format.legacy (style, minSec, maxSec, wordsMin, wordsMax) and lore's old intro/outro in legacyBookends: read them wherever this file says format or bookends. The scripts apply them themselves (scripts/lib.mjs legacyView). -->


---
name: research
description: Research one video's lore from its primary sources into a dossier (the story in the source's order, versions, what people believe vs what the sources say, what the text says about the characters), before any script is written; then wait for approval.
argument-hint: <niche> <ideas/niche/slug.md>
disable-model-invocation: true
allowed-tools: Read WebSearch WebFetch Bash(node scripts/sources/search.mjs *) Bash(node scripts/sources/show.mjs *) Bash(node scripts/check-dossier.mjs *) Bash(node scripts/check-niche.mjs *)
---

Niche: `$0`. Idea file: `$1`. The dossier is `ideas/$0/<slug>.sources.md` (same slug as the idea).

The dossier is the video's facts. The script, the storyboard plan, the art and the upload kit are all
written from it, so it holds only what the sources say, and the owner approves it before anything else.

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
3. Write `ideas/$0/<slug>.sources.md` in exactly this format:

   ```
   # Lore: <topic>

   ## Sources
   - [S1] <author, work, book/chapter and lines>, tr. <translator> (<year>, public domain or not), <site> — <URL> (library: <id>)   or   (opened <date>; web, not in the library)

   ## The story
   1. <what happens, in the source's own order> — [S1 <book.lines>] "<short exact quote, 25 words or fewer>"

   ## Versions that disagree
   - <other version> — [S#]; <which is older; later retellings labelled as such> (or "- none found in the texts opened")

   ## What people believe vs what the sources say
   - Believed: <common belief> / The sources: <what the text actually says> — [S#]

   ## Characters
   - <Name>: <what the text says about looks, clothes, props, age> — [S#]; not stated: <...> (these become design choices)

   ## Not in the sources
   - <popular details the texts don't have; open questions>

   ## Status
   draft
   ```

   - The story covers the whole myth, beginning to end, not only what a 60-second video can hold,
     usually 8-15 lines. Every line cites `[S#]` with book and lines (or chapter and verse).
   - Quotes are exact and short (25 words or fewer each), only from pages opened in this session.
     Paraphrase the rest; never copy long passages of a modern translation.
   - Anything you could not verify goes under "Not in the sources" or is left out.
   - The "believed vs sources" list is where the video's hook and its ending (the remembered version
     against the reason) come from: keep each pair precise.
   - Characters: only what the text states; everything else is listed as not stated.
   - **The verse** (only when `niches/$0/niche.md` asks for it, as the ramayan niche does): add this
     section after "The story". It is the original verse that opens the upload kit's descriptions:
     ```
     ## The verse
     - Verse: "<Devanagari, exactly as show.mjs printed it: one shloka, at most two>" — [S# <kanda.sarga.shloka>]
     - Transliteration: <the same verse in IAST>
     - Translation: "<the matching lines of Griffith, exact>" — [S# <book.canto.block>] (tr. Griffith)
     - Meaning: <one or two plain sentences: what the verse says and how it answers the video's why>
     - Beat: <the script beat it supports, usually The choice>
     - Checked against: <a second edition you opened, e.g. valmiki.iitk.ac.in, its URL and verse number>: same / <differences>
     ```
     Pick the verse where the reason is spoken: the character's own words when possible. Find it in
     `ramayana-sanskrit` by sarga (the sarga numbers mostly match Griffith's cantos; the shloka
     numbers don't match his passage numbers, so match by content) and read it with `show.mjs`. Cite
     both sources as library sources; `check-dossier` checks the verse letter for letter and Griffith's
     lines word for word. Write the transliteration yourself from the Devanagari, letter by letter. If
     the second edition differs, say so under "Checked against" and let the owner decide. If no verse
     clearly carries the reason, write "- none: <why>" instead of forcing one.
4. Run `node scripts/check-dossier.mjs ideas/$0/<slug>.sources.md` and fix until it passes.
5. Show the owner the dossier: sources (with links), the story, the believed-vs-sources pairs, the
   verse (if any), and anything uncertain. Ask them to approve it or request changes. **Stop and wait.** Never set the
   Status to approved yourself.
6. After approval (the owner does it in Studio, or tells you in chat), the next step is
   `/draft $0 $1`: the script is written only from this dossier.
