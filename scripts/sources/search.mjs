// Search the local source library.
//
//   node scripts/sources/search.mjs "<words>" [--work <id>] [--myth greek] [--limit 8]
//
// Finds passages (with the few that follow, so a short verse line comes with its sentence) containing all
// the words, best matches first; if none has them all, the ones with the most. Prints "<id> <ref>" and a
// snippet; read a passage in full with scripts/sources/show.mjs.
import { loadCatalog, readPassages } from "../lib.mjs";

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const query = args.find((a, i) => !a.startsWith("--") && !["--work", "--myth", "--limit"].includes(args[i - 1]));
if (!query) { console.error('Usage: node scripts/sources/search.mjs "<words>" [--work <id>] [--myth greek] [--limit 8]'); process.exit(1); }
const limit = Math.max(1, Math.min(30, Number(opt("--limit") ?? 8)));
// lower case without accents, one character for one, so "Kumbhakarna" finds Griffith's "Kumbhakarṇa" and a
// position in the folded text is the same position in the original
const norm = (s) => [...s].map((c) => { const f = c.normalize("NFD").replace(/\p{M}/gu, ""); return f.length === c.length ? f : c; }).join("").toLowerCase();
const terms = norm(query).split(/\s+/).filter((t) => t.length > 1);

const works = loadCatalog().filter((w) => (!opt("--work") || w.id === opt("--work")) && (!opt("--myth") || w.myth === opt("--myth")));
const hits = [];
let searched = 0;
for (const w of works) {
  const ps = readPassages(w.id);
  if (!ps) continue;
  searched++;
  for (let i = 0; i < ps.length; i++) {
    // a window: this passage and the following ones up to ~300 characters
    let j = i, text = ps[i].text;
    while (text.length < 300 && j + 1 < ps.length) text += " " + ps[++j].text;
    const t = norm(text);
    const found = terms.filter((x) => t.includes(x));
    if (!found.length) continue;
    const count = terms.reduce((a, x) => a + t.split(x).length - 1, 0);
    hits.push({ id: w.id, i, j, from: ps[i].ref, to: ps[j].ref, all: found.length === terms.length, n: found.length, count, text });
  }
}
if (!searched) { console.log("No works downloaded yet (node scripts/sources/fetch.mjs --all)."); process.exit(0); }
const best = hits.some((h) => h.all) ? hits.filter((h) => h.all) : hits;
best.sort((a, b) => b.n - a.n || b.count - a.count);
// one hit per region: skip windows that overlap one already shown from the same work
const shown = [];
for (const h of best) {
  if (shown.some((s) => s.id === h.id && h.i <= s.j && h.j >= s.i)) continue;
  shown.push(h);
  if (shown.length >= limit) break;
}
if (!shown.length) { console.log(`No passage mentions ${terms.join(", ")} in ${searched} work(s).`); process.exit(0); }
console.log(hits.some((h) => h.all) ? `Best ${shown.length} place(s) with all the words:` : "No passage has all the words; closest:");
for (const h of shown) {
  const t = h.text;
  const k = Math.max(0, norm(t).indexOf(terms.find((x) => norm(t).includes(x))) - 80);
  console.log(`\n${h.id} ${h.from}${h.to !== h.from ? `-${h.to}` : ""}\n  ${k ? "…" : ""}${t.slice(k, k + 280)}${t.length > k + 280 ? "…" : ""}`);
}
