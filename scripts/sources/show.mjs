// Print passages from the local source library, for reading and quoting.
//
//   node scripts/sources/show.mjs <id> <ref>[-<ref>]     e.g. ovid-met-more 6.216-221, apollodorus-frazer 1.7.1
//
// A ref between numbered lines shows the passage it falls in. At most 60 passages at once.
import { loadCatalog, readPassages, refIndex } from "../lib.mjs";

const [id, range] = process.argv.slice(2);
if (!id || !range) { console.error("Usage: node scripts/sources/show.mjs <id> <ref>[-<ref>]"); process.exit(1); }
const w = loadCatalog().find((x) => x.id === id);
if (!w) { console.error(`ERROR ${id}: not in sources/catalog.json`); process.exit(1); }
const ps = readPassages(id);
if (!ps) { console.error(`ERROR ${id}: not downloaded (node scripts/sources/fetch.mjs ${id})`); process.exit(1); }
const [a, b0] = range.split("-");
// "6.216-221" means 6.216 to 6.221
const b = b0 && !b0.includes(".") && a.includes(".") ? a.split(".").slice(0, -1).concat(b0).join(".") : b0 ?? a;
const i = refIndex(ps, a), j = refIndex(ps, b);
if (i < 0) { console.error(`ERROR ${id}: no passage at ${a} (refs run ${ps[0].ref} to ${ps.at(-1).ref}; numbering: ${w.refs})`); process.exit(1); }
const end = Math.min(Math.max(i, j), i + 59);
console.log(`${w.author}, ${w.work}, tr. ${w.translator} (${w.year}) — ${w.link}`);
for (let k = i; k <= end; k++) console.log(`${ps[k].ref}  ${ps[k].text}`);
