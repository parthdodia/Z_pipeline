// Download primary sources into the local library and turn them into numbered passages.
//
//   node scripts/sources/fetch.mjs <id> [<id> ...]    one or more works from sources/catalog.json
//   node scripts/sources/fetch.mjs --all               every work not downloaded yet
//   node scripts/sources/fetch.mjs <id> --refresh      download again; the old copy moves to sources/<id>/old/<date>/
//   node scripts/sources/fetch.mjs <id> --rebuild      no download: re-read the saved raw file(s) after a reading-rule change
//   node scripts/sources/fetch.mjs <id> --dry          download and read, print counts and samples, write nothing
//
// Writes sources/<id>/raw.<ext> (the file as downloaded), passages.jsonl ({"ref","text"} per line, in order)
// and meta.json (when, licence statement, counts). Never overwrites a download without --refresh.
import { existsSync, mkdirSync, writeFileSync, renameSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SOURCES, loadCatalog } from "../lib.mjs";

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const rebuild = args.includes("--rebuild"); // re-read the saved download after a change to the catalog's reading rules
const dry = args.includes("--dry"); // read and report only; nothing is written
const catalog = loadCatalog();
const ids = args.includes("--all") ? catalog.filter((w) => !existsSync(join(SOURCES, w.id, "passages.jsonl"))).map((w) => w.id) : args.filter((a) => !a.startsWith("--"));
if (!ids.length) { console.log(args.includes("--all") ? "Every work in the catalog is downloaded." : "Usage: node scripts/sources/fetch.mjs <id> [...] | --all [--refresh]"); process.exit(0); }

const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/**
 * Perseus TEI: book / chapter / section divisions, numbered lines (<l n>) or line milestones inside prose.
 * The ref is whatever of book.chapter.section.line the text has; notes, headings and bibliography are left out.
 */
function readPerseus(xml) {
  const lic = (xml.match(/<licence[^>]*>([\s\S]*?)<\/licence>/) ?? [])[1]?.replace(/\s+/g, " ").trim() ?? null;
  let body = (xml.match(/<body[\s\S]*?<\/body>/) ?? [""])[0];
  body = body.replace(/<note\b[\s\S]*?<\/note>/g, " ").replace(/<head\b[\s\S]*?<\/head>/g, " ").replace(/<bibl\b[\s\S]*?<\/bibl>/g, " ");
  const at = { book: null, chapter: null, section: null, line: null };
  const out = [];
  let buf = "";
  const ref = () => [at.book, at.chapter, at.section, at.line].filter((x) => x != null).join(".");
  let cur = null;
  const flush = () => {
    const t = decode(buf).replace(/\s+/g, " ").trim();
    if (t && cur) {
      if (out.length && out[out.length - 1].ref === cur) out[out.length - 1].text += " " + t;
      else out.push({ ref: cur, text: t });
    }
    buf = "";
  };
  for (const tok of body.match(/<[^>]+>|[^<]+/g) ?? []) {
    if (tok[0] !== "<") { buf += tok; continue; }
    const n = (tok.match(/\bn="([^"]+)"/) ?? [])[1];
    const sub = (tok.match(/\bsubtype="([^"]+)"/) ?? [])[1]?.toLowerCase(); // Ovid's book 3 is subtype="BOOK"
    if (/^<div\b/.test(tok) && n && ["book", "chapter", "section"].includes(sub)) {
      flush();
      if (sub === "book") Object.assign(at, { book: n, chapter: null, section: null, line: null });
      if (sub === "chapter") Object.assign(at, { chapter: n, section: null, line: null });
      if (sub === "section") Object.assign(at, { section: n, line: null });
      cur = ref();
    } else if ((/^<l\b/.test(tok) && n) || (/^<milestone\b/.test(tok) && /unit="line"/.test(tok) && n)) {
      flush();
      at.line = n;
      cur = ref();
    } else if (/^<(p|l|lg)\b/.test(tok) || /^<\/(p|l|lg)>/.test(tok)) buf += " ";
  }
  flush();
  // every ref is unique: a line number the edition repeats becomes 825, 825b
  const used = new Set();
  for (const p of out) { const base = p.ref; for (let k = 0; used.has(p.ref); k++) p.ref = base + "bcdefghijk"[k]; used.add(p.ref); }
  return { passages: out.filter((p) => p.ref), licence: lic };
}

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const roman = (s) => [...s.toUpperCase()].reduce((a, c, i, arr) => (ROMAN[c] < (ROMAN[arr[i + 1]] ?? 0) ? a - ROMAN[c] : a + ROMAN[c]), 0);

/**
 * Plain text (Project Gutenberg, Wikisource export), shaped by the catalog entry:
 *   start / startOccurrence / end   where the text runs (regexes on whole lines; Gutenberg header and licence cut)
 *   levels  [{name, re, roman?, sequential?, optional?}]  heading lines; re's first filled group is the number
 *           (digits kept, roman converted), a named group "title" the heading's title; a sequential level counts
 *           its headings (a repeated running head does not count again; one right under another heading is its title)
 *   drop    heading regexes whose text is skipped up to the next level heading (footnotes, introductions)
 *   dropPara, markers   paragraphs to skip, and inline markers to delete (footnote numbers)
 *   stanzas paragraphs opening "12. " keep that number; short speaker lines ("Odin.") join the next stanza;
 *           prose between stanzas is "<stanza>p" (12p, 12p2; 0p before stanza 1)
 * Passages are paragraphs (long ones split near 800 characters); ref = the level numbers + the paragraph number.
 */
// a Project Gutenberg file's terms of use, from its header ("This eBook is for the use of anyone ...")
const plainLicence = (t) => (t.match(/This (?:e|E)[Bb]ook is for the use of anyone[\s\S]*?(?:\n\s*\n|$)/) ?? [])[0]?.replace(/\s+/g, " ").trim() || null;

function readPlain(texts, cfg) {
  const levels = (cfg.levels ?? []).map((l) => ({ ...l, rx: new RegExp(l.re, "u") }));
  const drops = (cfg.drop ?? []).map((r) => new RegExp(r, "u"));
  const dropPara = cfg.dropPara ? new RegExp(cfg.dropPara, "u") : null;
  const markers = cfg.markers ? new RegExp(cfg.markers, "gu") : null;
  const at = Object.fromEntries(levels.map((l) => [l.name, null]));
  const titles = {};
  const counts = Object.fromEntries(levels.map((l) => [l.name, 0]));
  const out = [];
  let para = 0, prose = 0, dropping = false, speaker = "", lines = [], lastHead = -1;
  const clean = (s) => (markers ? s.replace(markers, "") : s).replace(/\s+/g, " ").trim();
  const ready = () => levels.every((l) => l.optional || at[l.name] != null);
  const refOf = (p) => [...levels.map((l) => at[l.name]).filter((v) => v != null), p].join(".");
  const title = () => levels.map((l) => titles[l.name]).filter(Boolean).at(-1) ?? null;
  // every ref is unique: a number the book itself repeats (two stanzas "33") becomes 33, 33b, 33c
  const used = new Set();
  const push = (ref, text) => {
    let r = ref;
    for (let k = 0; used.has(r); k++) r = ref + "bcdefghijk"[k];
    used.add(r);
    out.push({ ref: r, text, ...(title() ? { in: title() } : {}) });
  };
  const flush = () => {
    let t = lines.join(" ").replace(/\s+/g, " ").trim();
    lines = [];
    if (!t || dropping || !ready()) return;
    if (markers) t = t.replace(markers, "").replace(/\s+/g, " ").trim();
    t = t.replace(/_([^_]+)_/g, "$1");
    if (!t || (dropPara && dropPara.test(t))) return;
    if (cfg.stanzas && t.length < 40 && !/^\d+\.\s/.test(t) && /^[\p{Lu}][\p{L}\s'’-]*\.?$/u.test(t)) { speaker = t.replace(/\.$/, "") + ": "; return; }
    // a stanza: "12. ...", or with its speaker first, as Bellows prints it ("Thor spake: 59. ...")
    const m = cfg.stanzas ? t.match(/^(?:([^\d.:"“]{1,60}:)\s+)?(\d+)\.\s+(.*)$/s) : null;
    if (m) { para = +m[2]; prose = 0; push(refOf(para), speaker + (m[1] ? m[1] + " " : "") + m[3]); speaker = ""; return; }
    speaker = "";
    // long paragraphs (verse blocks, long prose) are split into pieces of about 800 characters, at sentence or line ends
    const pieces = [];
    while (t.length > 1100) { let k = t.lastIndexOf(". ", 800); if (k < 400) k = t.indexOf(" ", 800); pieces.push(t.slice(0, k + 1).trim()); t = t.slice(k + 1).trim(); }
    pieces.push(t);
    // between numbered stanzas, prose is named after the stanza before it ("33p", "33p2"; "0p" before the first),
    // so it never takes the number of a stanza
    for (const p of pieces) push(refOf(cfg.stanzas ? `${para}p${++prose > 1 ? prose : ""}` : ++para), p);
  };
  for (const raw of texts) {
    let all = raw.replace(/\r\n?/g, "\n").split("\n");
    const s = all.findIndex((l) => /^\*\*\* ?START OF/.test(l)), e = all.findIndex((l) => /^\*\*\* ?END OF/.test(l));
    if (s >= 0) all = all.slice(s + 1, e > s ? e : undefined);
    if (cfg.start) {
      const rx = new RegExp(cfg.start, "u");
      let k = -1, seen = 0;
      for (let i = 0; i < all.length; i++) if (rx.test(all[i].trim()) && ++seen === (cfg.startOccurrence ?? 1)) { k = i; break; }
      if (k < 0) throw new Error(`start line /${cfg.start}/ not found`);
      all = all.slice(k);
    }
    if (cfg.end) { const k = all.findIndex((l, i) => i > 0 && new RegExp(cfg.end, "u").test(l.trim())); if (k > 0) all = all.slice(0, k); }
    const foot = all.findIndex((l) => /^End of (the )?Project Gutenberg/i.test(l.trim())); // older files' closing line
    if (foot >= 0) all = all.slice(0, foot);
    // each volume starts afresh, so its front matter is not added to the previous volume's last section
    for (const l of levels) { at[l.name] = null; titles[l.name] = null; }
    lastHead = -1;
    for (const line of all) {
      const l = line.trim();
      if (!l) { flush(); continue; }
      const h = clean(l); // headings are matched without footnote markers ("THE HIGH ONE'S[14] LAY.")
      const lv = levels.findIndex((x) => x.rx.test(h));
      if (lv >= 0) {
        flush();
        const L = levels[lv], m = h.match(L.rx);
        const name = h.replace(/\.$/, "");
        // a caps line right under another heading is that heading's title ("CHAPTER I." / "GEFJUN'S PLOWING."),
        // or the rest of a heading that runs over several lines
        if (L.sequential && lastHead >= 0) { const P = levels[lastHead]; titles[P.name] = [titles[P.name], name].filter(Boolean).join(" "); continue; }
        if (L.sequential) { if (titles[L.name] === name) continue; at[L.name] = ++counts[L.name]; }
        else {
          const num = m.slice(1).find((v) => v != null); // the first filled group: "SECTION XII" or a bare "12"
          at[L.name] = /^\d+$/.test(num) ? String(+num) : L.roman ? roman(num) : num;
        }
        titles[L.name] = L.sequential ? name : clean(m.groups?.title ?? "") || null; // e.g. "Canto I. Nárad." -> "Nárad"
        for (const lower of levels.slice(lv + 1)) { at[lower.name] = null; titles[lower.name] = null; if (lower.sequential) counts[lower.name] = 0; }
        para = 0; prose = 0; dropping = false; speaker = ""; lastHead = lv;
        continue;
      }
      if (drops.some((r) => r.test(l))) { flush(); dropping = true; lastHead = -1; continue; }
      lines.push(l); lastHead = -1;
    }
    flush();
  }
  return { passages: out, licence: plainLicence(texts[0]) };
}

/**
 * Wikisource (the MediaWiki parse API: the rendered pages, as the site shows them). The catalog entry's `read`:
 *   book    the main page title; its licence notice is kept, its text is not used
 *   pages   the subpages to read, in the book's order (e.g. "Voluspo"); each becomes a numbered heading
 *   note    a heading (regex) for the editor's introduction on a page: from the page start to the first rule
 *           (<hr>) after it is left out, so his commentary never passes for the text
 *   and any readPlain option (stanzas, levels under the page, dropPara, ...)
 * Footnote marks and notes, page numbers and the site's header are left out.
 */
const WIKISOURCE_API = "https://en.wikisource.org/w/api.php";
// Devanagari digits (०-९) and ours, both ways: Sanskrit Wikisource numbers sargas and shlokas in Devanagari
const DEVA = "०१२३४५६७८९";
const toDeva = (n) => String(n).replace(/\d/g, (d) => DEVA[d]);
const fromDeva = (s) => Number(String(s).trim().replace(/[०-९]/g, (d) => DEVA.indexOf(d)));
/** The page titles of a "verses" work: <book>/<kanda>/सर्गः <n> for every sarga of every kanda (read.kandas). */
const versePages = (r) => (r.kandas ?? []).flatMap(([kanda, sargas]) =>
  Array.from({ length: sargas }, (_, i) => `${kanda}/${r.sargaPrefix ?? "सर्गः "}${toDeva(i + 1)}`));
// a work on another language's Wikisource names that site's API as its origin (e.g. sa.wikisource.org)
const wsApi = (w) => (/^https:\/\/[a-z-]+\.wikisource\.org\/w\/api\.php$/.test(w.origin ?? "") ? w.origin : WIKISOURCE_API);
const UA = "lore-pipeline-library/1.0 (personal research; local use)";
const pause = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
/**
 * The wikitext of many pages, 50 per request (POST action=query): about 15 requests for a whole epic
 * instead of one per page, which the site rate-limits hard. Waits when asked (429) and retries network
 * errors, so one dropped connection does not lose the whole download.
 */
async function wikitextPages(api, titles) {
  const got = new Map();
  for (let i = 0; i < titles.length; i += 50) {
    if (i) await pause(3);
    const batch = titles.slice(i, i + 50);
    const body = new URLSearchParams({ action: "query", prop: "revisions", rvprop: "content", rvslots: "main", format: "json", formatversion: "2", redirects: "1", titles: batch.join("|") });
    let j = null;
    for (let tries = 1; !j; tries++) {
      let r;
      try { r = await fetch(api, { method: "POST", body, headers: { "User-Agent": UA }, signal: AbortSignal.timeout(240000) }); }
      catch (e) {
        if (tries >= 6) throw new Error(`download failed after ${tries} tries: ${e.cause?.code ?? e.message}`);
        console.log(`      network error (${e.cause?.code ?? e.message}): trying again in ${15 * tries}s`);
        await pause(15 * tries); continue;
      }
      if (r.status === 429 && tries < 6) {
        const s = Math.min(120, Number(r.headers.get("retry-after")) || 30 * tries);
        console.log(`      busy (429): waiting ${s}s before trying again`);
        await pause(s); continue;
      }
      if (!r.ok) throw new Error(`download failed: ${r.status} ${r.statusText}`);
      j = await r.json();
    }
    // the API may normalise or redirect a title: map each page back to the title asked for
    const from = (list) => Object.fromEntries((list ?? []).map((x) => [x.to, x.from]));
    const norm = from(j.query?.normalized), redir = from(j.query?.redirects);
    for (const p of j.query?.pages ?? []) {
      const viaRedirect = redir[p.title] ?? p.title;
      const asked = norm[viaRedirect] ?? viaRedirect;
      if (p.missing || !p.revisions) throw new Error(`Wikisource page not found: ${asked}`);
      got.set(asked, p.revisions[0].slots.main.content);
    }
    console.log(`      ${Math.min(i + 50, titles.length)} of ${titles.length} pages`);
  }
  const missing = titles.filter((t) => !got.has(t));
  if (missing.length) throw new Error(`pages missing from the download: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ` and ${missing.length - 5} more` : ""}`);
  return titles.map((t) => ({ title: t, wikitext: got.get(t) }));
}
function wikisourceUrls(w) {
  const r = w.read ?? {};
  const api = wsApi(w);
  const pages = r.verses ? versePages(r) : r.pages ?? [];
  return [r.book, ...pages.map((p) => `${r.book}/${p}`)].map((t) =>
    `${api}?action=parse&format=json&formatversion=2&prop=text&redirects=1&disablelimitreport=1&disableeditsection=1&page=${encodeURIComponent(t)}`);
}
/**
 * A verse text in the original (read.verses): each page is one sarga whose shlokas sit in <div class="poem">,
 * each ending with its number (॥ १२॥). One passage per shloka, ref = kanda.sarga.shloka (2.9.2); the bold
 * colophon line is left out. A shloka numbered as a pair (॥ २०-२१॥) takes its first number.
 */
function readVerses(raw, cfg) {
  // the download is either the pages' wikitext ({format:"wikitext", pages:[{title, wikitext}]}, fetched 50 at a
  // time) or rendered HTML ([main page, ...pages] with html, one page per request)
  const j = JSON.parse(raw);
  const pages = Array.isArray(j) ? j.slice(1) : j.pages;
  const kandaNo = Object.fromEntries((cfg.kandas ?? []).map(([k], i) => [k, i + 1]));
  const prefix = cfg.sargaPrefix ?? "सर्गः ";
  const out = [];
  const used = new Set();
  const verseFixes = [];
  const jumpsKept = [];
  for (const p of pages) {
    const [, kanda, sargaTitle] = p.title.split("/");
    const k = kandaNo[kanda], s = fromDeva((sargaTitle ?? "").replace(prefix.trim(), ""));
    if (!k || !s) throw new Error(`unexpected page title "${p.title}" (expected <book>/<kanda>/${prefix}<n>)`);
    const poems = p.wikitext != null
      // verses sit in <poem> on some pages and in <div class="verse"><pre> on others (296 sargas, typed with
      // the words split apart, padapāṭha-style)
      // (some leave <pre> unclosed: the block then runs to the next </div>, section heading or the page's end)
      ? [...p.wikitext.matchAll(/<(poem|pre)[^>]*>([\s\S]*?)(?:<\/\1>|<\/div>|\n==|$)/g)].map((m) => m[2])
      : [...p.html.matchAll(/<div class="poem">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
    // a page with no block at all (Ayodhya 86): the verses follow its bold title line, up to the next section
    if (!poems.length && p.wikitext != null) {
      const at = p.wikitext.search(/'''[^'\n]*॥[^'\n]*'''/);
      if (at >= 0) poems.push(p.wikitext.slice(at).split(/\n==/)[0]);
    }
    if (!poems.length) throw new Error(`"${p.title}": no poem block; check the page before reading it`);
    const t = (p.wikitext != null
      // wikitext: bold colophons ('''...'''), comments, templates, footnotes and link markup out; link text kept
      ? decode(poems.join("\n")).replace(/'''[\s\S]*?'''/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "")
        .replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/<[^>]+>/g, "").replace(/''/g, "")
      : decode(poems.join("\n").replace(/<b>[\s\S]*?<\/b>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")))
      .replace(/&nbsp;/g, " ").replace(/​/g, "");
    // a shloka ends with its number: ॥ १२॥, a pair ॥ २०-२१॥ (first number), or kanda-sarga-shloka ॥१-२-१२॥
    // (some kandas' pages; last number). A bare ॥<kanda>-<sarga>॥ is a heading, not a shloka.
    // find the numbers first, then take the text between them: one pass (a lazy "anything, then a number"
    // pattern backtracks over long stretches without a number and hung for minutes on some pages)
    // the pages write the double danda as ॥ or as two singles (।।), and separate numbers with - or .:
    // ॥ १२॥, ॥२-९-१२॥, ।। २.९२.१२ ।।, ॥ ३.१२ ॥ (sarga.shloka), ॥ २०-२१॥ (a pair)
    const re = /(?:॥|।।|\|\|)\s*([०-९0-9]+(?:\s*[-–.]\s*[०-९0-9]+){0,3})\s*(?:॥|।।|\|\|)/g;
    // the shloka's own number, and the last number it covers (a pair ॥२०-२१॥ covers 20 and 21)
    const readNum = (mark) => {
      const nums = mark.split(/[-–.]/).map(fromDeva);
      const three = nums.length >= 3;
      const sargaFirst = nums.length === 2 && mark.includes(".") && nums[0] === s; // ॥ ३.१२ ॥ = sarga 3, shloka 12
      const v = three ? nums[2] : sargaFirst ? nums[1] : nums[0];
      const end = three ? (nums[3] ?? v) : !sargaFirst && nums.length === 2 && nums[1] === nums[0] + 1 ? nums[1] : v;
      return { nums, v, end };
    };
    // first every numbered stretch of text on the page, then their numbers (a jump is checked against the next one)
    const marks = [];
    let m, n = 0, from = 0, last = 0;
    while ((m = re.exec(t))) {
      const text = t.slice(from, m.index).replace(/\s+/g, " ").trim();
      from = m.index + m[0].length;
      if (/\p{L}/u.test(text)) marks.push({ text, mark: m[1].trim(), ...readNum(m[1].trim()) });
    }
    for (let i = 0; i < marks.length; i++) {
      const { text, mark, nums } = marks[i];
      let { v, end } = marks[i];
      // a bare ॥<kanda>-<sarga>॥ is a heading or the closing colophon (its text names the sarga: "... सर्गः"),
      // unless it is the next shloka in order with verse text (Bala 2 opens with the pair ॥ १-२॥, Aranya 3's
      // shloka 3 can be marked ॥ ३.३ ॥)
      if (nums.length === 2 && nums[0] === k && nums[1] === s && (/सर्ग/.test(text) || v !== last + 1)) continue;
      // a number the page repeats or jumps to (typos on the site: Bala 29 marks 23 shlokas "२५") is replaced by
      // the next number in order, and reported; the text is untouched. A jump the next shloka continues from
      // (॥ १०॥ then ॥ १८॥ ॥ १९॥: verses missing from the page) is real and keeps the page's numbers.
      const next = marks.slice(i + 1).find((x) => !(x.nums.length === 2 && x.nums[0] === k && x.nums[1] === s));
      const jumpIsReal = v > last + 5 && next && next.v > end && next.v <= end + 3;
      if (jumpIsReal) jumpsKept.push(`${k}.${s}: ${last} to "${mark}"`);
      else if (used.has(`${k}.${s}.${v}`) || v > last + 5 || v < 1) {
        verseFixes.push(`${k}.${s}: "${mark}" read as ${last + 1}`);
        v = last + 1; end = v;
      }
      last = Math.max(last, end);
      let ref = `${k}.${s}.${v}`;
      for (let x = 0; used.has(ref); x++) ref = `${k}.${s}.${v}${x < 10 ? "bcdefghijk"[x] : `x${x}`}`;
      used.add(ref);
      out.push({ ref, text: `${text}॥`, in: `${kanda} ${sargaTitle}` });
      n++;
    }
    if (!n) throw new Error(`"${p.title}": no numbered shlokas found`);
  }
  if (jumpsKept.length) console.log(`      ${jumpsKept.length} jump(s) in the shloka numbers kept as the pages have them (the next shloka continues from each; verses missing from the page): ${jumpsKept.slice(0, 8).join("; ")}${jumpsKept.length > 8 ? `; and ${jumpsKept.length - 8} more` : ""}`);
  if (verseFixes.length) console.log(`      ${verseFixes.length} shloka number(s) on the pages repeated or out of order, numbered in order instead: ${verseFixes.slice(0, 8).join("; ")}${verseFixes.length > 8 ? `; and ${verseFixes.length - 8} more` : ""}`);
  return { passages: out, licence: null };
}
// walks <div>/<dl> tags with their nesting: drops whole divs whose class matches `drop` (the site's header,
// navigation), and turns only a verse's outermost <dl> into a paragraph break (indented lines are nested <dl>s)
function wsBlocks(h, drop) {
  let out = "", i = 0, skip = 0, dl = 0;
  const divs = [];
  for (const m of h.matchAll(/<(\/?)(div|dl)\b[^>]*>/g)) {
    if (!skip) out += h.slice(i, m.index);
    i = m.index + m[0].length;
    const [tag, close, name] = [m[0], m[1], m[2]];
    if (name === "div" && !close) {
      const dropIt = skip > 0 || drop.test((tag.match(/\bclass="([^"]*)"/) ?? [])[1] ?? "");
      divs.push(dropIt); if (dropIt) skip++;
      if (!dropIt) out += "\n\n";
    } else if (name === "div") {
      if (divs.pop()) skip--; else if (!skip) out += "\n\n";
    } else if (!skip) {
      if (close) dl--;
      out += dl === 0 ? "\n\n" : " ";
      if (!close) dl++;
    }
  }
  return skip ? out : out + h.slice(i);
}
function wsText(html, cfg, title) {
  let h = wsBlocks(html, /\bws-noexport\b|\bwst-header\b/);
  h = h.replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<sup[^>]*class="reference"[^>]*>[\s\S]*?<\/sup>/g, "")
    .replace(/<ol class="references">[\s\S]*?<\/ol>/g, "")
    .replace(/<span[^>]*class="[^"]*ws-noexport[^"]*"[^>]*>[\s\S]*?<\/span>/g, "")
    .replace(/<b>\s*([IVXLC]+)\.\s*<\/b>/g, "\n\n$1.\n\n") // a chapter number in bold (Brodeur), even after a page break
    .replace(/<hr\b[^>]*>/g, "\n\n@@RULE@@\n\n")
    .replace(/<br\s*\/?>/g, " ")
    .replace(/<\/?dd\b[^>]*>/g, " ") // the lines of a quoted verse stay one passage
    .replace(/<\/?(p|h[1-6]|li|ol|ul|table|tr|blockquote)\b[^>]*>/g, "\n\n")
    .replace(/<[^>]+>/g, "");
  let t = decode(h).replace(/&nbsp;/g, " ").replace(/​/g, "").replace(/[ \t  - ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/^Layout \d+$/gm, "") // the site's layout switcher
    .replace(/^[^\p{L}\p{N}\n]+$/gmu, "") // lines with no words: "* * *" dividers, arrows
    .replace(/\n{3,}/g, "\n\n").trim();
  if (cfg.note) {
    const n = t.search(new RegExp(cfg.note, "mu"));
    if (n >= 0) {
      const r = t.indexOf("@@RULE@@", n);
      if (r < 0) throw new Error(`"${title}": the introduction has no rule after it; check the page before reading it`);
      t = t.slice(r);
    }
  }
  return t.replace(/@@RULE@@/g, "");
}
function readWikisource(raw, cfg) {
  const [main, ...pages] = JSON.parse(raw);
  const text = pages.map((p, i) => `@@ ${i + 1} ${p.title.split("/").pop()}\n\n${wsText(p.html, cfg, p.title)}`).join("\n\n");
  const res = readPlain([text], { ...cfg, levels: [{ name: "page", re: "^@@ (\\d+) (?<title>.+)$" }, ...(cfg.levels ?? [])] });
  // the licence notice on the main page, e.g. "This work ... is in the public domain in the United States ..."
  const plain = decode(main.html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
  // a translation's notice has "Original: ..." and "Translation: ..."; the translation's is the one that matters here
  const lic = plain.match(/Translation: ([^.]*\bpublic domain\b[^.]*\.)/)?.[1].trim()
    ?? plain.match(/This work [^.]*\bpublic domain\b[^.]*\./)?.[0].trim()
    ?? (plain.match(/[^.]*\bpublic domain\b[^.]*\./g)?.slice(0, 2).join(" ").trim() || null);
  return { passages: res.passages, licence: lic };
}

for (const id of ids) {
  const w = catalog.find((x) => x.id === id);
  if (!w) { console.error(`ERROR ${id}: not in sources/catalog.json`); process.exitCode = 1; continue; }
  const dir = join(SOURCES, id);
  const urls = w.format === "wikisource" ? wikisourceUrls(w) : w.origins ?? [w.origin];
  const rawNames = w.format === "perseus-tei" ? ["raw.xml"] : w.format === "wikisource" ? ["raw.json"]
    : urls.length > 1 ? urls.map((_, i) => `raw-${i + 1}.txt`) : ["raw.txt"];
  const raws = [];
  // a download kept from an earlier try that could not be read (raw files, no passages yet)
  let useSaved = false;
  if (rebuild) {
    if (!rawNames.every((f) => existsSync(join(dir, f)))) { console.error(`ERROR ${id}: not downloaded yet, nothing to rebuild`); process.exitCode = 1; continue; }
    for (const f of rawNames) raws.push(readFileSync(join(dir, f), "utf8"));
  } else {
    const hasPassages = existsSync(join(dir, "passages.jsonl"));
    const savedRaws = rawNames.filter((f) => existsSync(join(dir, f)));
    if (!dry && hasPassages && !refresh) { console.log(`SKIP  ${id}: already downloaded (use --refresh to download again, --rebuild to re-read the saved copy)`); continue; }
    if (refresh) {
      // download again: what is there now moves to old/<date>/ (a dry run moves nothing and downloads afresh)
      if (!dry && (hasPassages || savedRaws.length)) {
        const old = join(dir, "old", new Date().toISOString().slice(0, 10));
        mkdirSync(old, { recursive: true });
        for (const f of readdirSync(dir)) if (f !== "old") renameSync(join(dir, f), join(old, f));
      }
    } else if (!hasPassages && savedRaws.length) {
      if (savedRaws.length < rawNames.length) { console.error(`ERROR ${id}: only part of an earlier download is saved in sources/${id}/; use --refresh to download it again`); process.exitCode = 1; continue; }
      // read that copy (a dry run too), don't fetch again
      console.log(`      using the download already saved in sources/${id}/ (use --refresh to download again)`);
      for (const f of rawNames) raws.push(readFileSync(join(dir, f), "utf8"));
      useSaved = true;
    }
  }
  let failed = false;
  const pages = [];
  // a verse text (read.verses): the pages' wikitext, 50 at a time, instead of one rendered page per request
  const batched = w.format === "wikisource" && !!w.read?.verses;
  if (batched && !rebuild && !useSaved) {
    try {
      const titles = versePages(w.read).map((p) => `${w.read.book}/${p}`);
      raws.push(JSON.stringify({ format: "wikitext", pages: await wikitextPages(wsApi(w), titles) }));
    } catch (e) { console.error(`ERROR ${id}: ${e.message}`); process.exitCode = 1; continue; }
    // keep it on disk before reading it, so a reading problem never costs the download
    if (!dry) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, rawNames[0]), raws[0], { flag: "wx" }); }
  }
  for (const u of rebuild || batched || useSaved ? [] : urls) {
    const wait = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
    if (pages.length) await wait(1.5); // Wikisource: one page at a time, gently
    let r;
    for (let tries = 1; ; tries++) {
      r = await fetch(u, { headers: { "User-Agent": "lore-pipeline-library/1.0 (personal research; local use)" }, signal: AbortSignal.timeout(240000) });
      if (r.status !== 429 || tries >= 4) break;
      const s = Math.min(60, Number(r.headers.get("retry-after")) || 15 * tries); // the site asked us to slow down
      console.log(`      busy (429): waiting ${s}s before trying again`);
      await wait(s);
    }
    if (!r.ok) { console.error(`ERROR ${id}: download failed (${u}): ${r.status} ${r.statusText}`); failed = true; break; }
    if (w.format !== "wikisource") { raws.push(await r.text()); continue; }
    const j = await r.json();
    if (j.error || !j.parse?.text) { console.error(`ERROR ${id}: Wikisource page not found (${u}): ${j.error?.info ?? "no text"}`); failed = true; break; }
    pages.push({ title: j.parse.title, html: j.parse.text });
  }
  if (failed) { process.exitCode = 1; continue; }
  if (w.format === "wikisource" && !rebuild && !batched && !useSaved) raws.push(JSON.stringify(pages));
  let res;
  try {
    if (w.format === "perseus-tei") res = readPerseus(raws[0]);
    else if (w.format === "plain-text") res = readPlain(raws, w.read ?? {});
    else if (w.format === "wikisource") res = w.read?.verses ? readVerses(raws[0], w.read) : readWikisource(raws[0], w.read ?? {});
    else throw new Error(`no reader for format "${w.format}"`);
  } catch (e) {
    console.error(`ERROR ${id}: ${e.message}`); process.exitCode = 1;
    // keep a fresh download that could not be read, so a fix to the reading rules can re-read it (--rebuild)
    // instead of downloading everything again
    if (!rebuild && !dry && raws.length && !rawNames.some((f) => existsSync(join(dir, f)))) {
      mkdirSync(dir, { recursive: true });
      raws.forEach((t, i) => writeFileSync(join(dir, rawNames[i]), t, { flag: "wx" }));
      console.error(`      the download is saved in sources/${id}/; after fixing the reader: node scripts/sources/fetch.mjs ${id} --rebuild`);
    }
    continue;
  }
  if (!res.passages.length) { console.error(`ERROR ${id}: no passages found; the file's layout may have changed`); process.exitCode = 1; continue; }
  if (dry) {
    const ps = res.passages, pick = (k) => ps[Math.min(ps.length - 1, Math.floor(ps.length * k))];
    console.log(`DRY   ${id}: ${ps.length} passages, ${ps[0].ref} to ${ps.at(-1).ref}, ${(ps.reduce((a, p) => a + p.text.length, 0) / 1000).toFixed(0)}k characters`);
    for (const p of [ps[0], pick(0.33), pick(0.66), ps.at(-1)]) console.log(`      ${p.ref}${p.in ? ` [${p.in}]` : ""}  ${p.text.slice(0, 110)}`);
    continue;
  }
  mkdirSync(dir, { recursive: true });
  // a rebuild re-reads the saved download and replaces only the files made from it (passages, meta)
  const flag = rebuild ? "w" : "wx";
  // (a batched verse download, or a copy saved after a failed read, is already on disk)
  if (!rebuild) raws.forEach((t, i) => { if (!existsSync(join(dir, rawNames[i]))) writeFileSync(join(dir, rawNames[i]), t, { flag: "wx" }); });
  // (a download saved after a failed read has no meta.json yet)
  const prev = rebuild && existsSync(join(dir, "meta.json")) ? JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")) : null;
  writeFileSync(join(dir, "passages.jsonl"), res.passages.map((p) => JSON.stringify(p)).join("\n") + "\n", { flag });
  const meta = {
    id, downloaded: prev?.downloaded ?? new Date().toISOString(), ...(rebuild ? { rebuilt: new Date().toISOString() } : {}),
    origin: w.origins ?? w.origin, licence: res.licence,
    passages: res.passages.length, firstRef: res.passages[0].ref, lastRef: res.passages.at(-1).ref,
    characters: res.passages.reduce((a, p) => a + p.text.length, 0),
  };
  writeFileSync(join(dir, "meta.json"), JSON.stringify(meta, null, 2) + "\n", { flag });
  console.log(`${rebuild ? "REBUILT" : "OK   "} ${id}:${meta.passages} passages, ${meta.firstRef} to ${meta.lastRef}, ${(meta.characters / 1000).toFixed(0)}k characters; licence: ${meta.licence ?? "not stated in the file"}`);
}
