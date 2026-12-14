// Checks an upload kit's descriptions against the video's script (owner, 2026-12-14: "the description must be a
// story and not the same as the script"; publish skill steps 3, 4 and 6: never the script's sentences or phrasing).
// Usage: node scripts/publish/check_kit.mjs FinalCut/<NN>-<name>/upload-details.txt
// Reads the kit's LORE DESCRIPTION, YouTube DESCRIPTION and Instagram CAPTION, and the script named by the kit
// folder's video.json (ideas/<niche>/<slug>.script.md). Refuses any run of 5 or more words in a row that is also in
// the narration, except in the quoted closing line (the video's message, quoted on purpose) and quoted source
// lines. Exit 1 when a section copies the script.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseScript } from "../lib.mjs";

const RUN = 5;
const file = process.argv[2];
if (!file || !existsSync(file)) { console.error("Usage: node scripts/publish/check_kit.mjs FinalCut/<NN>-<name>/upload-details.txt"); process.exit(1); }
const ROOT = resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const meta = JSON.parse(readFileSync(join(dirname(file), "video.json"), "utf8"));
const scriptFile = join(ROOT, "ideas", meta.niche, `${meta.slug}.script.md`);
if (!existsSync(scriptFile)) { console.error(`no script at ${scriptFile}`); process.exit(1); }
const narration = parseScript(scriptFile).narration ?? "";

const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, " ").split(/\s+/).filter(Boolean)
  // tense changes do not make words fresh: "will snap" and "snaps" count as the same phrase
  .filter((w) => w !== "will").map((w) => w.replace(/(?<=\w{3})(es|s|ed)$/, ""));
const grams = (ws) => { const s = new Set(); for (let i = 0; i + RUN <= ws.length; i++) s.add(ws.slice(i, i + RUN).join(" ")); return s; };
const scriptGrams = grams(norm(narration));

const kit = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const section = (start, end) => {
  let i = kit.indexOf(start);
  if (i < 0) return null;
  i += start.length;
  // a heading underlined with ===== starts after its rule
  const rule = kit.slice(i).match(/^\s*\n=+\n/);
  if (rule) i += rule[0].length;
  const j = end ? kit.indexOf(end, i) : -1;
  return kit.slice(i, j < 0 ? undefined : j);
};
const parts = {
  "lore description": section("LORE DESCRIPTION", "\n====="),
  "YouTube description": section("\nDESCRIPTION\n", "\nTAGS"),
  "Instagram caption": section("\nCAPTION\n", null),
};

let bad = 0;
for (const [name, text] of Object.entries(parts)) {
  if (!text) {
    // niches without the long retelling (config publish.loreDescription false; owner, 2026-12-14)
    const noLore = name === "lore description" && (() => { try { return JSON.parse(readFileSync(join(ROOT, "niches", meta.niche, "config.json"), "utf8")).publish?.loreDescription === false; } catch { return false; } })();
    console.log(noLore ? `OK    ${name}: none (niche config publish.loreDescription false)` : `WARN  ${name}: section not found`);
    continue;
  }
  // quoted lines (the closing line, a source's words) are meant to be word for word
  // the title lines ("<emoji> <Name> — <title> | The Lore Scroll", the bare title) carry the title, not the story
  const title = (meta.title ?? "").toLowerCase();
  const body = text.split("\n").filter((l) => !/^\s*["“]/.test(l) && !/^\s*#/.test(l) && !/ — /.test(l)
    && !(title && l.trim().toLowerCase() === title)).join("\n");
  const hits = [];
  for (const sentence of body.split(/(?<=[.!?:;])\s+|\n+/)) {
    if (/^\s*["“]/.test(sentence)) continue; // a quote set into a sentence ("in her own words: "...")
    const ws = norm(sentence);
    for (let i = 0; i + RUN <= ws.length; i++) if (scriptGrams.has(ws.slice(i, i + RUN).join(" "))) { hits.push(sentence.trim()); break; }
  }
  if (hits.length) {
    bad++;
    console.log(`ERROR ${name}: ${hits.length} sentence(s) reuse the script's phrasing (${RUN}+ words in a row); retell them in fresh words:`);
    for (const h of hits) console.log(`      - ${h.length > 160 ? h.slice(0, 157) + "..." : h}`);
  } else console.log(`OK    ${name}: no ${RUN}-word run from the script`);
}
process.exit(bad ? 1 : 0);
