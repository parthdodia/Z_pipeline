// Checks an upload kit's descriptions against the video's script (owner, 2026-12-14: "the description must be a
// story and not the same as the script"; publish skill steps 3, 4 and 6: never the script's sentences or phrasing).
// Usage: node scripts/publish/check_kit.mjs FinalCut/<NN>-<slug>/upload-details.txt
// Reads the kit's LORE DESCRIPTION, YouTube DESCRIPTION and Instagram CAPTION, and the script named by the kit
// folder's video.json (ideas/<niche>/<slug>.script.md). Refuses any run of 5 or more words in a row that is also in
// the narration, except in the quoted closing line (the video's message, quoted on purpose) and quoted source
// lines. Exit 1 when a section copies the script.
// Niche kit rules (owner, 2026-12-19; docs/prd-mahabharata-niche.md E1-E2; niche config publish): titleMustInclude
// (words the YouTube title must hold; "{mainCharacter}" = the first name in the fact sheet's ## Characters) and
// seriesLine (word for word as the closing line of the YouTube description, before the choice line and hashtags, and
// of the Instagram caption, before its hashtags).
// "{epic}" = the epic in the script's Notes (Ramayana or Mahabharata). In The Epic Paradox (format.paradox) the send line
// is in the Instagram caption and the pinned comment of every video, spoken or not: only the voice differs in the test.
// story (owner, 2026-12-29; rap reels): one story of a set length for YouTube and Instagram, no comment question, nothing
// about what the reel leaves out.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseScript, parseDossier, notesKeys } from "../lib.mjs";

const RUN = 5;
const file = process.argv[2];
if (!file || !existsSync(file)) { console.error("Usage: node scripts/publish/check_kit.mjs FinalCut/<NN>-<slug>/upload-details.txt"); process.exit(1); }
const ROOT = resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const meta = JSON.parse(readFileSync(join(dirname(file), "video.json"), "utf8"));
const scriptFile = join(ROOT, "ideas", meta.niche, `${meta.slug}.script.md`);
// a reel (niche cinematic) has a shot sheet instead: its words are the rap it plays, else its lyrics or text cards
const shotsFile = scriptFile.replace(/\.script\.md$/, ".shots.json");
if (!existsSync(scriptFile) && !existsSync(shotsFile)) { console.error(`no script at ${scriptFile}`); process.exit(1); }
const narration = existsSync(scriptFile) ? parseScript(scriptFile).narration ?? "" : reelWords();
function reelWords() {
  const read = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null), dir = join(ROOT, "art", "videos", meta.slug);
  const rap = read(join(dir, "cut.json"))?.music?.match(/^rap-\d+/)?.[0], words = rap && read(join(dir, "music", `${rap}.json`))?.words;
  const doc = read(shotsFile);
  return words?.length ? words.map((w) => w.text).join(" ") : (doc.lyrics ?? doc.cards ?? []).map((c) => c.text).join(". ");
}

const ncfg = (() => { try { return JSON.parse(readFileSync(join(ROOT, "niches", meta.niche, "config.json"), "utf8")); } catch { return {}; } })();
const N = existsSync(scriptFile) ? notesKeys(parseScript(scriptFile).notes) : {};
const sendLine = ncfg.format?.paradox ? N.send ?? "" : "";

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
    && !(title && l.trim().toLowerCase() === title) && !(sendLine && l.trim() === sendLine)).join("\n");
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
// ---------- niche kit rules ----------
const PUB = ncfg.publish ?? {};
const low = (s) => String(s).toLowerCase().replace(/[‘’]/g, "'");
if (PUB.titleMustInclude?.length) {
  const m = kit.match(/\nTITLE\b[^\n]*\n+([^\n]+)/);
  const ytTitle = m ? m[1].trim() : null;
  if (!ytTitle) { bad++; console.log("ERROR YouTube title: no TITLE section found"); }
  else {
    const missing = [];
    for (const want of PUB.titleMustInclude) {
      if (want === "{mainCharacter}") {
        const sheet = join(ROOT, "ideas", meta.niche, `${meta.slug}.sources.md`);
        const first = existsSync(sheet) ? (parseDossier(sheet).characters ?? [])[0] : null;
        // "Gandhari: ..." or "Maricha (in his prime): ..." or "The Eye / Hathor / Sekhet: ..." (any of those names)
        const names = first ? first.replace(/^[-*]\s*/, "").split(":")[0].replace(/\([^)]*\)/g, "").split("/").map((x) => x.trim()).filter(Boolean) : [];
        if (!names.length) missing.push("the main character (no ## Characters in the fact sheet)");
        else if (!names.some((nm) => low(ytTitle).includes(low(nm)))) missing.push(`the main character (${names.join(" or ")})`);
      } else if (want === "{epic}") {
        if (!N.epic) missing.push("the epic (no 'Epic:' line in the script's Notes)");
        else if (!low(ytTitle).includes(low(N.epic))) missing.push(`the epic (${N.epic[0].toUpperCase() + N.epic.slice(1)})`);
      } else if (!low(ytTitle).includes(low(want))) missing.push(`"${want}"`);
    }
    if (missing.length) { bad++; console.log(`ERROR YouTube title "${ytTitle}" lacks ${missing.join(" and ")} (niche config publish.titleMustInclude: searchable titles)`); }
    else console.log(`OK    YouTube title: has ${PUB.titleMustInclude.map((w) => (w === "{mainCharacter}" ? "the main character" : w === "{epic}" ? "the epic" : `"${w}"`)).join(" and ")}`);
  }
}
if (PUB.seriesLine) {
  const tail = (text, extra) => {
    // after the series line: only hashtag lines (and, in the YouTube description, the one choice line)
    const ls = (text ?? "").split("\n").map((l) => l.trim());
    const i = ls.findIndex((l) => l === PUB.seriesLine.trim());
    if (i < 0) return "missing";
    const after = ls.slice(i + 1).filter(Boolean);
    return after.filter((l) => !/^#/.test(l)).length <= extra ? "ok" : "not last";
  };
  for (const [name, text, extra, where] of [["YouTube description", parts["YouTube description"], 1, "before the choice line and the hashtags"], ["Instagram caption", parts["Instagram caption"], 0, "before the hashtags"]]) {
    const r = tail(text, extra);
    if (r === "ok") console.log(`OK    ${name}: closes with the series line`);
    else { bad++; console.log(`ERROR ${name}: ${r === "missing" ? "the series line is missing" : "the series line is not the closing line"}; put "${PUB.seriesLine}" on its own line ${where} (niche config publish.seriesLine)`); }
  }
}
if (ncfg.format?.paradox) {
  const pinned = kit.match(/\nPINNED COMMENT\b[^\n]*\n+((?:[^\n]+\n?)+)/)?.[1] ?? "";
  if (!sendLine) { bad++; console.log("ERROR send line: the script's Notes have no 'Send:' line"); }
  else for (const [name, text] of [["Instagram caption", parts["Instagram caption"]], ["pinned comment", pinned]]) {
    if ((text ?? "").split("\n").some((l) => l.trim() === sendLine)) console.log(`OK    ${name}: has the send line`);
    else { bad++; console.log(`ERROR ${name}: the send line is missing; put "${sendLine}" on its own line, word for word`); }
  }
}
if (PUB.story) { // rap reels (owner, 2026-12-29; docs/prd-cinematic-niche.md L16)
  const err = (m) => { bad++; console.log(`ERROR ${m} (niche config publish.story)`); };
  const [least, most] = PUB.story.words, before = bad;
  const choice = kit.match(/\nPINNED COMMENT\b[^\n]*\n+([^\n]+)/)?.[1].trim();
  // the story: what is left without the hook question, title, quote, source, series line and hashtags
  const story = (t) => (t ?? "").split("\n").map((l) => l.trim()).filter((l, i, a) => l && !/^(["“#]|lore:$)/i.test(l) && !/ — |📜/.test(l)
    && l !== PUB.seriesLine?.trim() && l !== choice && !(/\?$/.test(l) && i === a.findIndex(Boolean)));
  for (const [name, text] of Object.entries(parts)) {
    if (!text) continue;
    if (choice && low(text).includes(low(choice))) err(`${name}: holds the comment question; it goes only under PINNED COMMENT`);
    const m = text.match(/\bleft out\b|\bleaves? (?:it |this |that )?out\b|\bretelling note\b|\bthe reel\b|\bnot shown\b/i);
    if (m) err(`${name}: "${m[0]}"; tell only the story, never what the reel shows, changes or leaves out`);
  }
  const yt = story(parts["YouTube description"]), ig = story(parts["Instagram caption"]);
  for (const [name, ls] of [["YouTube description", yt], ["Instagram caption", ig]]) {
    const n = ls.join(" ").split(/\s+/).filter(Boolean).length;
    if (n < least || n > most) err(`${name}: the story has ${n} words; ${least}-${most} wanted`);
  }
  if (yt.join("\n") !== ig.join("\n")) err("the YouTube description and the Instagram caption tell the story in different words; use the same paragraphs");
  if (bad === before) console.log(`OK    story: the same on YouTube and Instagram, ${yt.join(" ").split(/\s+/).length} words, no comment question or "left out" remarks`);
}
process.exit(bad ? 1 : 0);
