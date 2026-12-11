// Usage: node scripts/check-dossier.mjs ideas/<niche>/<slug>.sources.md
//
// Checks a fact sheet (v3.0, 2026-12-08; written by /research before the script, no gate) or an older video's
// lore dossier. Fact sheet: the six sections, 8-12 story lines each citing a listed source, every source with an
// [S#] id and a link, the quote word for word at its cited lines (library sources) or the line "No quotable line
// survives in any source", the reconstruction lines labelled, nothing uncited. Exit 1 on errors.
import { existsSync } from "node:fs";
import { resolve, basename, dirname } from "node:path";
import { parseDossier, loadNiche, report, loadCatalog, readPassages, refIndex, normalizeForQuote } from "./lib.mjs";

const file = process.argv[2];
if (!file || !existsSync(resolve(file)) || !file.endsWith(".sources.md")) {
  console.error("Usage: node scripts/check-dossier.mjs ideas/<niche>/<slug>.sources.md");
  process.exit(1);
}
const d = parseDossier(resolve(file));
const niche = basename(dirname(resolve(file)));
const slug = basename(file).replace(/\.sources\.md$/, "");
const errors = [], warnings = [];
const { error } = loadNiche(niche);
if (error) errors.push(`${error} (a dossier lives in ideas/<niche>/ for a niche that exists)`);

if (!d.title) errors.push("missing '# <topic>' title line");
const SECTIONS = d.factSheet
  ? ["the story", "sources", "what survives vs reconstruction", "the quote", "hook candidate", "characters"]
  : ["sources", "the story", "versions that disagree", "what people believe vs what the sources say", "characters", "not in the sources", "status"];
for (const k of SECTIONS)
  if (!d.has(k)) errors.push(`missing '## ${k[0].toUpperCase() + k.slice(1)}' section`);

if (!d.sources.length) errors.push("no sources listed");
d.sources.forEach((src) => {
  if (!src.id) errors.push(`source without an [S#] id: "${src.text.slice(0, 60)}"`);
  if (!src.url) warnings.push(`source has no link: "${src.text.slice(0, 60)}"`);
});
const dupes = d.ids.filter((id, i) => d.ids.indexOf(id) !== i);
if (dupes.length) errors.push(`duplicate source ids: ${[...new Set(dupes)].join(", ")}`);

if (!d.story.length) errors.push("'The story' has no numbered lines");
if (d.factSheet && d.story.length && (d.story.length < 8 || d.story.length > 12))
  warnings.push(`'The story' has ${d.story.length} fact lines; a fact sheet tells the story in 8-12 short lines`);
d.story.forEach((line, i) => {
  const ids = [...line.matchAll(/\[(S\d+)[^\]]*\]/g)].map((m) => m[1]);
  if (!ids.length) errors.push(`story line ${i + 1} cites no source ([S1 6.5-23]): "${line.slice(0, 60)}"`);
  for (const id of ids) if (!d.ids.includes(id)) errors.push(`story line ${i + 1} cites ${id}, which is not under Sources`);
  for (const q of line.match(/"[^"]+"/g) ?? []) {
    const n = q.split(/\s+/).length;
    if (n > 25) warnings.push(`story line ${i + 1}: a ${n}-word quote; keep quotes to 25 words or fewer`);
  }
});

// Quotes from a library source (a Sources line with "(library: <id>)") must appear word for word in that
// work near the cited ref; punctuation, dashes and case are ignored, "..." splits a quote into parts.
const catalog = loadCatalog();
const libOf = Object.fromEntries(d.sources.filter((x) => x.id && x.library).map((x) => [x.id, x.library]));
for (const [sid, lib] of Object.entries(libOf)) {
  if (!catalog.some((w) => w.id === lib)) errors.push(`${sid} names library work "${lib}", which is not in sources/catalog.json`);
  else if (!readPassages(lib)) errors.push(`${sid}: library work "${lib}" is not downloaded (node scripts/sources/fetch.mjs ${lib})`);
}
let quotesChecked = 0;
/** Check every "quote" in `lines` against the library work its [S# ref] names (label: "story line", "verse line"). */
function checkLibraryQuotes(lines, label) {
  lines.forEach((line, n) => {
    const quotes = [...line.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    if (!quotes.length) return;
    for (const c of line.matchAll(/\[(S\d+)\s*([^\]]*)\]/g)) {
      const lib = libOf[c[1]];
      const ps = lib ? readPassages(lib) : null;
      if (!ps) continue;
      const range = c[2].trim().split(/[\s,;]/)[0];
      if (!range) { errors.push(`${label} ${n + 1}: ${c[1]} is a library source; cite where (e.g. [${c[1]} 6.216-221])`); continue; }
      const [a, b0] = range.split("-");
      const b = b0 && !b0.includes(".") && a.includes(".") ? a.split(".").slice(0, -1).concat(b0).join(".") : b0 ?? a;
      const i = refIndex(ps, a), j = Math.max(i, refIndex(ps, b));
      if (i < 0) { errors.push(`${label} ${n + 1}: ${c[1]} ${range} is not a ref in ${lib} (it runs ${ps[0].ref} to ${ps.at(-1).ref})`); continue; }
      const near = normalizeForQuote(ps.slice(Math.max(0, i - 2), j + 3).map((p) => p.text).join(" "));
      for (const q of quotes) for (const part of q.split(/\.\.\.|…/).map((x) => x.trim()).filter((x) => x.split(/\s+/).length >= 3)) {
        quotesChecked++;
        const nq = normalizeForQuote(part);
        if (near.includes(nq)) continue;
        // where is it, if anywhere?
        let at = null;
        const has = (k) => normalizeForQuote(ps.slice(k, k + 6).map((p) => p.text).join(" ")).includes(nq);
        for (let k = 0; k < ps.length && !at; k++) if (has(k)) { while (k + 1 < ps.length && has(k + 1)) k++; at = ps[k].ref; }
        errors.push(`${label} ${n + 1}: the quote "${part.slice(0, 50)}" is not in ${lib} at ${range}${at ? `; it is at ${at}` : "; it is not in that work at all (check the words)"}`);
      }
    }
  });
}
checkLibraryQuotes(d.story, "story line");

// ---- fact sheet (v3.0) sections ----
const citesIn = (l) => [...l.matchAll(/\[(S\d+)[^\]]*\]/g)].map((m) => m[1]);
const checkCited = (lines, label, { allow = () => false } = {}) => lines.forEach((l, n) => {
  if (allow(l)) return;
  const ids = citesIn(l);
  if (!ids.length) errors.push(`${label} ${n + 1} cites no source ([S1 ...]): "${l.slice(0, 60)}"`);
  for (const id of ids) if (!d.ids.includes(id)) errors.push(`${label} ${n + 1} cites ${id}, which is not under Sources`);
});
if (d.factSheet) {
  // The quote: one quotable line with its exact citation, or the explicit line that none survives (Mokosh rule).
  const none = d.quote.some((l) => /no quotable line survives/i.test(l));
  if (!d.quote.length) errors.push("'The quote' is empty: give the quotable line with its citation, or '- No quotable line survives in any source'");
  else if (!none) {
    if (!d.quote.some((l) => /"[^"]+"/.test(l))) errors.push("'The quote': put the quotable line in double quotes so it can be checked");
    checkCited(d.quote, "quote line");
    checkLibraryQuotes(d.quote, "quote line");
    const fromLibrary = d.quote.some((l) => citesIn(l).some((id) => libOf[id]));
    if (!fromLibrary) warnings.push("'The quote' comes from a web source, not the library: check it word for word against the opened page");
  }
  // What survives vs reconstruction: every line labelled, and cited.
  if (!d.survives.length) errors.push("'What survives vs reconstruction' is empty (say '- Attested: ...' for each surviving piece, '- Reconstruction: ...' for what was rebuilt)");
  d.survives.forEach((l, n) => {
    if (!/^(?:attested|survives|later source|later|reconstruction|reconstructed|none)\b/i.test(l))
      errors.push(`'What survives vs reconstruction' line ${n + 1} is not labelled (start it with Attested:, Later source: or Reconstruction:): "${l.slice(0, 60)}"`);
  });
  checkCited(d.survives, "survives/reconstruction line", { allow: (l) => /^none\b/i.test(l) });
  // Characters: what the text says, cited.
  checkCited(d.characters, "character line");
  if (!d.hookCandidate) warnings.push("'Hook candidate' is empty: give the best first spoken line as a candidate");
  // One page: shorter, not looser.
  const total = Object.values(d.sections).join(" ").split(/\s+/).filter(Boolean).length;
  if (total > 900) warnings.push(`the fact sheet is ${total} words; it is meant to fit on one page (about 600-900)`);
}

// "## The verse" (optional): the original verse shown in the upload kit. Its "Verse:" line must quote a
// library source, so the words are checked letter for letter (Devanagari included) before anyone sees them.
if (d.has("the verse") && d.verse.some((l) => /^none\b/i.test(l))) warnings.push("'The verse': none chosen for this video (the kit opens without a verse)");
else if (d.has("the verse")) {
  const verseLine = d.verse.find((l) => /^verse:/i.test(l));
  if (!verseLine) errors.push("'The verse' has no '- Verse: \"<the verse>\" — [S# ref]' line, or '- none: <why>'");
  else if (!/"[^"]+"/.test(verseLine)) errors.push("'The verse': put the verse in double quotes so it can be checked");
  else if (![...verseLine.matchAll(/\[(S\d+)[^\]]*\]/g)].some((m) => libOf[m[1]])) errors.push("'The verse': the Verse line must cite a library source ([S# 2.9.2], a source marked (library: <id>)) so its words are checked");
  for (const l of d.verse) for (const id of [...l.matchAll(/\[(S\d+)[^\]]*\]/g)].map((m) => m[1]))
    if (!d.ids.includes(id)) errors.push(`'The verse' cites ${id}, which is not under Sources`);
  checkLibraryQuotes(d.verse, "verse line");
}

if (!d.factSheet) {
  // older dossiers kept their own approval (pre-v3.0); a fact sheet has no gate and no status
  if (!["draft", "approved"].includes(d.status)) errors.push(`'Status' must be draft or approved, found "${d.status}"`);
  else if (d.status === "draft") warnings.push("status is draft; it needs your approval before the script is written");
}

report(`${d.factSheet ? "fact sheet" : "dossier"} ${slug}`, errors, warnings, `${niche}/${slug}: ${d.sources.length} sources, ${d.story.length} story lines${quotesChecked ? `, ${quotesChecked} quote(s) checked against the library` : ""}${d.factSheet ? "" : `, status ${d.status}`}`);
