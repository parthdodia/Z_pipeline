// Readers for the pipeline's files, plus safe writes (atomic, with backups).
// Pipeline logic (parsing scripts, names, estimates) comes from scripts/lib.mjs; nothing here
// reimplements a check.
import {
  readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, renameSync, copyFileSync, unlinkSync,
} from "node:fs";
import { join, dirname, basename } from "node:path";
import { createHash } from "node:crypto";
import {
  ROOT, parseScript, loadNiche, allNames, addedNames, textHasWord, wordCount, estimateSeconds, bookendSeconds, words, planOf, itemsToMake, characterFolder, parseDossier, isLegacyScript, legacyView,
  videoFormat, takesOf, takeGroups, joinsOf, retentionOf, notesKeys, lengthCapSec, isLibraryRef, missingLibraryItems,
  wardrobeMake, makeFiled, WARDROBE_SHEET_MAX, sharedPronunciations, locationsMake, locationsOf, locationItem,
} from "../../scripts/lib.mjs";
import { itemPrompt, sheetPrompt, sheetGrid } from "./itemPrompt.mjs";
import { toRel } from "./security.mjs";

export const abs = (rel) => join(ROOT, rel);
export const exists = (rel) => existsSync(abs(rel));
export const readText = (rel) => readFileSync(abs(rel), "utf8");
export const mtime = (rel) => (exists(rel) ? statSync(abs(rel)).mtimeMs : 0);
export function readJsonSafe(rel) {
  try { return JSON.parse(readText(rel)); } catch { return null; }
}
export const sha1 = (s) => "sha1:" + createHash("sha1").update(s).digest("hex");
export const fileHash = (rel) => (exists(rel) ? sha1(readFileSync(abs(rel))) : null);
export const listDir = (rel, filter = () => true) => {
  if (!exists(rel)) return [];
  return readdirSync(abs(rel), { withFileTypes: true }).filter(filter).map((d) => d.name).sort();
};
/**
 * One look over the videos (owner, 2027-01-01: Studio was slow). Inside scan(fn), lists that every video asks for (the
 * FinalCut folders, which niche each storyboard belongs to) are read once and shared; they are forgotten when fn ends, so
 * the next look reads the files again. Only for synchronous code that doesn't change those folders itself.
 */
let scanned = null;
export function scan(fn) {
  if (scanned) return fn();
  scanned = new Map();
  try { return fn(); } finally { scanned = null; }
}
const once = (key, read) => {
  if (!scanned) return read();
  if (!scanned.has(key)) scanned.set(key, read());
  return scanned.get(key);
};
const isFile = (d) => d.isFile();
const isDir = (d) => d.isDirectory();

// ---------- writing ----------
const BACKUPS = "ui/state/backups";
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Temp file + rename, retried briefly (Windows can hold a file open for a moment). */
export function atomicWrite(rel, content) {
  const target = abs(rel);
  mkdirSync(dirname(target), { recursive: true });
  const tmp = `${target}.studio-tmp-${process.pid}`;
  writeFileSync(tmp, content);
  for (let i = 0; ; i++) {
    try { renameSync(tmp, target); return; } catch (e) {
      if (i >= 8) { try { unlinkSync(tmp); } catch { /* ignore */ } throw e; }
      sleepSync(60);
    }
  }
}

/** Copy the current file to ui/state/backups/<path>/<timestamp>, keeping the last 20. */
export function backup(rel) {
  if (!exists(rel)) return null;
  const dir = join(ROOT, BACKUPS, rel);
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  copyFileSync(abs(rel), join(dir, stamp));
  const all = readdirSync(dir).sort();
  for (const old of all.slice(0, Math.max(0, all.length - 20))) unlinkSync(join(dir, old));
  return `${BACKUPS}/${rel}/${stamp}`;
}

export function saveWithBackup(rel, content) {
  backup(rel);
  atomicWrite(rel, content);
}

// ---------- niches ----------
export const listNiches = () => listDir("niches", (d) => d.isDirectory() && !d.name.startsWith("_"));
/**
 * loadNiche() re-reads and schema-checks config.json (compiling the schema again each call): about 40 ms, called many
 * times per board. Cached until config.json or the schema changes; each caller gets its own copy.
 */
const nicheCache = new Map();
function loadNicheCached(name) {
  const key = `${mtime(`niches/${name}/config.json`)}:${mtime("schema/niche-config.schema.json")}`;
  let hit = nicheCache.get(name);
  if (!hit || hit.key !== key) { hit = { key, value: loadNiche(name) }; nicheCache.set(name, hit); }
  return structuredClone(hit.value);
}
/** The intro + outro seconds a niche adds (reads the clips' headers): cached until the config or a bookend file changes. */
const bookendCache = new Map();
function bookendSecondsCached(name, cfg) {
  const be = cfg.bookends ?? {};
  const files = [be.intro?.file, be.outro?.file, be.outro?.video].filter(Boolean);
  const key = [mtime(`niches/${name}/config.json`), ...files.map((f) => `${f}@${mtime(f)}`)].join("|");
  const id = `${name}|${files.join(",")}`; // the current and the old (legacyView) intro/outro are cached apart
  let hit = bookendCache.get(id);
  if (!hit || hit.key !== key) { hit = { key, value: safe(() => bookendSeconds(cfg), 0) }; bookendCache.set(id, hit); }
  return hit.value;
}
export function niche(name) {
  const { cfg, error } = loadNicheCached(name);
  return {
    name, cfg: cfg ?? null, error: error ?? null,
    painted: !!cfg?.format?.visualTypes?.includes("painting"),
    color: cfg?.theme?.accent ?? "#888",
  };
}

/** The niches that take new videos (owner, 2027-01-01; docs/prd-hindu-epics-single-niche.md 4.2). listNiches() still has
 * the closed ones (config archived: true), so their videos, names and music keep working. */
export const openNiches = () => listNiches().filter((n) => !niche(n).cfg?.archived);

// ---------- markdown sections (raw, line-preserving) ----------
/** Split a markdown file into the part before the first "## " and its "## " sections. */
export function splitSections(md) {
  const lines = md.split(/\r?\n/);
  const out = { head: [], sections: [] };
  let cur = null;
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+?)\s*$/);
    if (h2) { cur = { name: h2[1].trim().toLowerCase(), heading: line, lines: [] }; out.sections.push(cur); continue; }
    (cur ? cur.lines : out.head).push(line);
  }
  return out;
}
export const joinSections = (s) =>
  [...s.head, ...s.sections.flatMap((x) => [x.heading, ...x.lines])].join("\n");
export const sectionBody = (s, name) => {
  const sec = s.sections.find((x) => x.name === name);
  return sec ? sec.lines.join("\n").trim() : null;
};

/** Replace one section's body (keeps a blank line before the next heading). */
export function setSection(md, name, body, headingText) {
  const s = splitSections(md);
  let sec = s.sections.find((x) => x.name === name);
  if (!sec) {
    sec = { name, heading: `## ${headingText ?? name[0].toUpperCase() + name.slice(1)}`, lines: [] };
    // keep Status last
    const iStatus = s.sections.findIndex((x) => x.name === "status");
    if (iStatus >= 0 && name !== "status") s.sections.splice(iStatus, 0, sec); else s.sections.push(sec);
  }
  sec.lines = [...body.trim().split(/\r?\n/), ""];
  if (s.sections[s.sections.length - 1] === sec) sec.lines = [...body.trim().split(/\r?\n/)];
  let text = joinSections(s);
  if (!text.endsWith("\n")) text += "\n";
  return text;
}

export function setTitle(md, title) {
  const lines = md.split(/\r?\n/);
  const i = lines.findIndex((l) => /^#\s+/.test(l));
  if (i >= 0) lines[i] = `# ${title.trim()}`; else lines.unshift(`# ${title.trim()}`, "");
  return lines.join("\n");
}

// ---------- scripts ----------
export const scriptRel = (n, slug) => `ideas/${n}/${slug}.script.md`;
export const ideaRel = (n, slug) => `ideas/${n}/${slug}.md`;
/** The fact sheet (v3.0; older videos: the long lore dossier): the video's facts with their sources (/research). No gate. */
export const dossierRel = (n, slug) => `ideas/${n}/${slug}.sources.md`;
/**
 * A video made before v3.0 (owner, 2026-12-08: v3.0 is for new videos only; old videos keep the rules they were
 * made under): its script has hook options, or, before it has a script, its facts are an older long lore
 * dossier rather than a 1-page fact sheet. Pass the readScript / readDossier results (or null).
 */
export const isLegacyVideo = (sc, ds) => (sc ? !!sc.legacy : ds ? !ds.factSheet : false);

export function readDossier(n, slug) {
  const rel = dossierRel(n, slug);
  const d = parseDossier(abs(rel));
  const { has, ...rest } = d;
  return { ...rest, path: rel, text: readText(rel) };
}

/**
 * What an approval of the script covers: hooks, chosen hook, narration and sources, plus the ending options
 * and the chosen ending when the script has them (left out otherwise, so older approvals still match).
 */
export const scriptHash = (p) => sha1(JSON.stringify({
  hooks: p.hooks, chosen: p.chosen, narration: p.narration, sources: p.sources,
  ...(p.endings?.length ? { endings: p.endings, chosenEnding: p.chosenEnding } : {}),
  // v3.0 10-beat scripts (no hooks section): the beats as split and the quote are covered too
  ...(!p.hooks?.length && p.beats?.length ? { beats: p.beats, quote: p.quote ?? "" } : {}),
  // v3.1 (owner, 2026-12-16): the screen hook is approved with the script (left out when absent, so older approvals still match)
  ...(p.screenHook ? { screenHook: p.screenHook } : {}),
}));

/**
 * Pipeline v3.1 (owner, 2026-12-16; docs/prd-retention-v3.1.md): the measured length of a new video against its cap,
 * from storyboards/<slug>.length.json (make_voice.py --measure). null for a video made before the retention rules.
 * stale: the storyboard's narration or the voice speed changed since it was measured. Art is refused unless it is
 * measured, fresh and within the cap (claude.mjs art check).
 */
export const lengthRel = (slug) => `storyboards/${slug}.length.json`;
export const narrationHash = (sb) => sha1((sb?.scenes ?? []).filter((s) => !s.clip).map((s) => String(s.narration ?? "").trim()).join("\n"));
export function lengthInfo(n, slug, speedOverride = null) {
  const rel = scriptRel(n, slug);
  if (!exists(rel)) return null;
  const p = parseScript(abs(rel));
  if (isLegacyScript(p)) return null;
  const cfg = loadNicheCached(n)?.cfg;
  const R = retentionOf(videoFormat(cfg?.format, slug));
  if (!R) return null;
  const N = notesKeys(p.notes);
  const cap = lengthCapSec(R, N.long);
  const m = readJsonSafe(lengthRel(slug));
  const sb = readJsonSafe(`storyboards/${slug}.storyboard.json`);
  const speed = speedOverride ?? cfg?.tts?.speed ?? null;
  const stale = !!m && (!sb || m.narrationHash !== narrationHash(sb) || (speed != null && m.speed !== speed));
  const seconds = m?.seconds ?? null;
  const over = seconds != null && seconds > cap;
  // about how many words to cut: the measured pace, plus a second of margin
  const wps = seconds && m?.words ? m.words / seconds : null;
  const trimWords = over && wps ? Math.ceil((seconds - cap + 1) * wps) : 0;
  // quick transitions (docs/prd-quick-transitions.md): seconds is the narration; totalSec adds the transition pauses
  const transitionsSec = m?.transitionsSec ?? 0;
  const totalSec = m?.totalSec ?? seconds;
  // Force approve (owner, 2026-12-24): the owner let this video run past its cap (status lengthOverride); it still
  // has to be measured and current, but being over no longer holds anything up
  const forced = !!readJsonSafe(`ideas/${n}/${slug}.status.json`)?.lengthOverride;
  return { slug, seconds, transitionsSec, totalSec, words: m?.words ?? null, at: m?.at ?? null, cap, target: R.targetSec, long: N.long, missing: !m, stale, over, forced, trimWords, ok: !!m && !stale && (!over || forced) };
}

/** The Request changes message Studio sends for "Suggest trims" (a draft run; the trims come back to gate 1). */
export function trimMessage(L) {
  return [
    `The measured voice runs ${L.seconds.toFixed(1)} s; this video's cap is ${L.cap} s (${L.long ? "the long cut" : `target ${L.target} s`}). Cut about ${L.trimWords} words from ## Narration.`,
    "Cut repeats, footnotes and answers with no new question after them first. Keep the hook (first sentence), the Re-hook in paragraph 2, the reversal, the Carry line (when the Notes have one), the Send line and the loop line word for word, and keep their Notes lines true; keep the Screen hook.",
    "Write only from the fact sheet, change no facts, and keep one paragraph per scene, the same number of paragraphs as now, so the owner can use Update the words instead of remaking the scene plan. Prefer tightening a sentence to dropping a beat.",
    `Update the ## Sources lines (and Notes) that quote a changed sentence. Set ## Status to draft and run check-script until it passes. Then measure it: node ui/tools/studio-tool.mjs measure-script ${L.slug} (it speaks the new narration with the real voice and pauses). If it is still over the cap, cut more and measure again; aim for the target, but never cut a beat to reach it. Stop at gate 1.`,
    "In your Summary give the measured length before and after, then a table with one row per changed paragraph (old words | new words | words saved), and anything the cuts lost (a detail, an image) so the owner can choose.",
  ].join(" ");
}

export function readScript(n, slug) {
  const rel = scriptRel(n, slug);
  if (!exists(rel)) return null;
  const md = readText(rel);
  const p = parseScript(abs(rel));
  const s = splitSections(md);
  // a script made before its niche's current rules sees the old format and intro/outro (owner, 2026-12-12)
  const cfg = isLegacyScript(p) ? legacyView(loadNicheCached(n).cfg) : loadNicheCached(n).cfg;
  const wps = cfg?.format?.wordsPerSecond ?? 3.6;
  const be = cfg ? bookendSecondsCached(n, cfg) : 0;
  return {
    path: rel, md, title: p.title, hooks: p.hooks, chosen: p.chosen, narration: p.narration,
    sources: p.sources, status: p.status,
    // made before v3.0 (hook options): keeps its old rules and its old Script card (owner, 2026-12-08)
    legacy: isLegacyScript(p),
    // v3.0: the 10 beats (blank-line paragraphs of ## Narration), the three title options and the quote line
    beats: (p.beats ?? []).map((t, i) => ({ n: i + 1, text: t, words: wordCount(t) })),
    titles: p.titles ?? [], quote: p.quote ?? "",
    format: cfg ? { style: cfg.format.style ?? "beats", maxPaintings: cfg.format.maxPaintings ?? null, beats: cfg.format.beats ?? null, wordsMin: cfg.format.wordsMin ?? null, wordsMax: cfg.format.wordsMax ?? null, maxSentenceWords: cfg.format.maxSentenceWords ?? null } : null,
    // ending options (niches with format.endingShapes; owner 2026-12-01): shapes offered, the pick, the length with each
    endingShapes: cfg?.format?.endingShapes ?? null,
    endings: p.endings, chosenEnding: p.chosenEnding,
    endingSec: optionSeconds(p, "ending", sectionBody(s, "narration") ?? "", wps, be),
    hookSec: optionSeconds(p, "hook", sectionBody(s, "narration") ?? "", wps, be),
    raw: {
      hooks: sectionBody(s, "hooks") ?? "", chosen: sectionBody(s, "chosen hook") ?? "",
      endings: sectionBody(s, "endings") ?? "", chosenEnding: sectionBody(s, "chosen ending") ?? "",
      narration: sectionBody(s, "narration") ?? "", sources: sectionBody(s, "sources") ?? "",
      notes: sectionBody(s, "notes") ?? "",
      titles: sectionBody(s, "titles") ?? "", quote: sectionBody(s, "quote") ?? "",
    },
    words: wordCount(p.narration),
    estimateSec: p.narration ? estimateSeconds(p.narration, wps) + be : 0,
    bookendSec: be,
    limits: cfg ? { minSec: cfg.format.minSec, maxSec: cfg.format.maxSec } : null,
    // the scanner's names plus the ones the owner added by hand on the Names card
    names: allNames(p.narration, n, slug),
    added: addedNames(n, slug, p.narration),
    hash: scriptHash(p),
    hookFix: hookFix(p.hooks, p.chosen, sectionBody(s, "narration") ?? ""),
    endingFix: endingFix(p.endings, p.chosenEnding, sectionBody(s, "narration") ?? ""),
  };
}

/** The estimated length with each hook or ending option in place of the current one (null when it can't be placed). */
function optionSeconds(p, kind, narration, wps, be) {
  const list = kind === "hook" ? p.hooks : p.endings;
  if (!list?.length || !narration.trim()) return null;
  return list.map((_, i) => {
    const fix = kind === "hook" ? hookFix(p.hooks, i + 1, narration) : endingFix(p.endings, i + 1, narration);
    const text = fix ? fix.narration : narration;
    return Math.round(estimateSeconds(text.replace(/\s+/g, " "), wps) + be);
  });
}

/** A token that ends a sentence: "box?", "world.", "him!\"" */
const ENDS_SENTENCE = /[.!?]["'”’)\]]*$/;
const splitSentences = (line) => line.trim().split(/(?<=[.!?]["'”’)\]]*)\s+/).filter(Boolean);

/**
 * check-script requires the narration to open with the chosen hook word for word. When it doesn't
 * (usually after the owner changed or reworded the hook), propose a narration that does, touching
 * only the opening:
 * - if the narration opens with one of the listed hooks, ending on a sentence boundary, that hook is
 *   swapped for the chosen one (the longest such hook);
 * - otherwise as many opening sentences as the chosen hook has are replaced (a reworded hook usually
 *   keeps its sentence count). Never more than that, so a one-line narration keeps the rest.
 * Studio shows before/after and saves nothing until the owner clicks.
 */
export function hookFix(hooks, chosen, narration) {
  const hook = hooks?.[chosen - 1];
  if (!hook || !narration.trim()) return null;
  const hw = words(hook);
  if (words(narration).slice(0, hw.length).join(" ") === hw.join(" ")) return null;
  const lines = narration.split("\n");
  const i = lines.findIndex((l) => l.trim());
  const tokens = lines[i].trim().split(/\s+/);
  // tokens needed to cover `n` words (tokens with no letters, like "—", count for nothing)
  const tokensFor = (n) => { let used = 0, k = 0; while (k < tokens.length && used < n) { used += words(tokens[k]).length; k++; } return k; };
  const firstWords = words(lines[i]);
  const opener = hooks
    .map((h) => words(h))
    .filter((w) => w.length && firstWords.slice(0, w.length).join(" ") === w.join(" "))
    .map((w) => tokensFor(w.length))
    .filter((k) => k === tokens.length || ENDS_SENTENCE.test(tokens[k - 1]))
    .sort((a, b) => b - a)[0];
  let rest, replaced;
  if (opener) {
    rest = tokens.slice(opener).join(" ");
    replaced = "old hook";
  } else {
    const n = Math.max(1, splitSentences(hook).length);
    const sents = splitSentences(lines[i]);
    rest = sents.slice(n).join(" ");
    replaced = n === 1 ? "first sentence" : `first ${n} sentences`;
  }
  lines[i] = rest ? `${hook} ${rest}` : hook;
  return { hook, replaced, narration: lines.join("\n") };
}
/**
 * The mirror of hookFix for the ending options (owner, 2026-12-01): check-script requires the narration to end
 * with the chosen ending word for word. Proposes a narration that does, touching only the end:
 * - if the narration ends with one of the listed endings, starting on a sentence boundary, it is swapped
 *   (the longest such ending);
 * - otherwise as many closing sentences as the chosen ending has are replaced.
 */
export function endingFix(endings, chosen, narration) {
  const ending = endings?.[chosen - 1]?.text;
  if (!ending || !narration.trim()) return null;
  const ew = words(ending);
  const all = words(narration);
  if (all.slice(all.length - ew.length).join(" ") === ew.join(" ")) return null;
  const lines = narration.split("\n");
  let i = lines.length - 1;
  while (i > 0 && !lines[i].trim()) i--;
  const tokens = lines[i].trim().split(/\s+/);
  const lastWords = words(lines[i]);
  // tokens (from the end) needed to cover `n` words
  const tokensFor = (n) => { let used = 0, k = 0; while (k < tokens.length && used < n) { used += words(tokens[tokens.length - 1 - k]).length; k++; } return k; };
  const closer = endings
    .map((e) => words(e.text))
    .filter((w) => w.length && lastWords.slice(lastWords.length - w.length).join(" ") === w.join(" "))
    .map((w) => tokensFor(w.length))
    .filter((k) => k === tokens.length || ENDS_SENTENCE.test(tokens[tokens.length - 1 - k]))
    .sort((a, b) => b - a)[0];
  let rest, replaced;
  if (closer) {
    rest = tokens.slice(0, tokens.length - closer).join(" ");
    replaced = "old ending";
  } else {
    const n = Math.max(1, splitSentences(ending).length);
    const sents = splitSentences(lines[i]);
    rest = sents.slice(0, Math.max(0, sents.length - n)).join(" ");
    replaced = n === 1 ? "last sentence" : `last ${n} sentences`;
  }
  lines[i] = rest ? `${rest} ${ending}` : ending;
  return { ending, replaced, narration: lines.join("\n") };
}
const safe = (f, d) => { try { return f(); } catch { return d; } };

// ---------- pronunciations ----------
/** The niche's own pronunciations.json (what Library > Pronunciations edits). */
export function pronunciations(n) {
  return readJsonSafe(`niches/${n}/pronunciations.json`)?.words ?? {};
}
/** What the niche's voice uses: its own entries plus every other niche's checked ones (owner, 2026-12-19). */
export const pronunciationsAll = (n) => sharedPronunciations(n);
export const wordSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x";
const entryOf = (pron, w) => Object.entries(pron).find(([k]) => k.toLowerCase() === w.toLowerCase())?.[1] ?? null;
/** Names in the script's narration that are not approved or kept as written yet. */
export function openNames(n, slug) {
  const pron = pronunciationsAll(n);
  return (readScript(n, slug)?.names ?? []).filter((w) => !["approved", "as-written"].includes(entryOf(pron, w)?.status));
}
/**
 * The web check of a video's names (Claude "names" run, after the script is approved):
 * { checkedAt, names: { <Word>: { say, ipa, asWritten, confidence, note, sources: [{ title, url }] } } }.
 * Suggestions only: pronunciations.json changes only when the owner approves.
 */
export const namesRel = (n, slug) => `ideas/${n}/${slug}.names.json`;
/** Names the owner added by hand on the Names card: { added: [{ word, say? }] }. Only Studio writes it. */
export { addedNamesFile as addedRel } from "../../scripts/lib.mjs";
export function handAdded(n, slug) {
  const added = readJsonSafe(`ideas/${n}/${slug}.names-added.json`)?.added;
  return (Array.isArray(added) ? added : []).map((a) => (typeof a === "string" ? { word: a } : a)).filter((a) => typeof a?.word === "string" && a.word.trim());
}
export function nameResearch(n, slug) {
  const words = readJsonSafe(namesRel(n, slug))?.names;
  return words && typeof words === "object" ? words : {};
}
export const researchFor = (research, w) => entryOf(research, w);
/**
 * Names already checked are never looked up again (owner, 2026-12-10: editing an approved script re-ran the web
 * check on names it had already checked). A name counts as checked when this video's web check has an entry
 * for it, or another video's in any niche does (owner, 2026-12-19; that entry is reused: reuseNicheNameResearch).
 * Returns the open names (not yet approved or kept) that no web check in the niche has looked up.
 */
export function namesToLookUp(n, slug) {
  const mine = nameResearch(n, slug);
  const others = nicheNameResearch(n, slug);
  return openNames(n, slug).filter((w) => !entryOf(mine, w) && !others.some((o) => entryOf(o.names, w)));
}
/** The other videos' web checks, in every niche (owner, 2026-12-19: shared by all niches; this niche's first):
 * [{ niche, slug, checkedAt, names }]. */
export function nicheNameResearch(n, exceptSlug) {
  const order = [n, ...listNiches().filter((x) => x !== n)];
  return order.flatMap((niche) => {
    const dir = `ideas/${niche}`;
    return listDir(dir, isFile).filter((f) => f.endsWith(".names.json") && !(niche === n && f === `${exceptSlug}.names.json`)).map((f) => {
      const j = readJsonSafe(`${dir}/${f}`);
      return { niche, slug: f.replace(/.names.json$/, ""), checkedAt: j?.checkedAt ?? null, names: j?.names && typeof j.names === "object" ? j.names : {} };
    });
  });
}
/**
 * Copies into this video's names.json the entries another video's web check already has for its open names,
 * so the Script card shows them without a new web run. Never overwrites an entry; returns the words copied.
 */
export function reuseNicheNameResearch(n, slug) {
  const rel = namesRel(n, slug);
  const data = readJsonSafe(rel) ?? {};
  const names = data.names && typeof data.names === "object" ? { ...data.names } : {};
  const others = nicheNameResearch(n, slug);
  const copied = [];
  for (const w of openNames(n, slug)) {
    if (entryOf(names, w)) continue;
    const src = others.find((o) => entryOf(o.names, w));
    if (!src) continue;
    const e = entryOf(src.names, w);
    names[w] = { ...e, note: `(reused from the ${src.niche === n ? "" : `${src.niche} `}${src.slug} check${src.checkedAt ? `, ${src.checkedAt}` : ""}) ${e.note ?? ""}`.trim() };
    copied.push(w);
  }
  if (copied.length) atomicWrite(rel, JSON.stringify({ checkedAt: data.checkedAt ?? new Date().toISOString().slice(0, 10), names }, null, 2) + "\n");
  return copied;
}
export function pronunciationClips(n, word) {
  const dir = `out/pronunciation/${n}/${wordSlug(word)}`;
  return listDir(dir, isFile).filter((f) => f.endsWith(".wav")).map((f) => ({
    file: f, path: `${dir}/${f}`, mtime: mtime(`${dir}/${f}`),
    say: f === "compare.wav" ? null : f.replace(/^\d+-/, "").replace(/\.wav$/, ""),
    version: f === "compare.wav" ? null : parseInt(f, 10),
  }));
}

// ---------- art ----------
export const artDir = (slug) => `art/videos/${slug}`;
export function paintings(slug) {
  const dir = artDir(slug);
  // leave out helper images that share a painting's name (ripple masks and their previews)
  const files = listDir(dir, isFile).filter((f) => /^scene-.*\.(png|jpe?g|webp)$/i.test(f) && !/\.mask[.-]/i.test(f));
  const order = (f) => parseInt(f.match(/^scene-(\d+)/)?.[1] ?? "999", 10);
  return files.sort((a, b) => order(a) - order(b) || a.localeCompare(b)).map((f) => ({ file: f, path: `${dir}/${f}` }));
}
/** AI clips made from approved paintings (scripts/art/fetch_clip.mjs): art/videos/<slug>/clips/*.mp4,
 * with the frame sheet fetch_clip writes beside each one. originals/ and old/ are left out. */
export function clips(slug) {
  const dir = `${artDir(slug)}/clips`;
  return listDir(dir, isFile).filter((f) => /^[\w.-]+\.mp4$/i.test(f)).sort().map((f) => {
    const frames = `${dir}/${f.replace(/\.mp4$/i, "")}-frames.jpg`;
    return { file: f, path: `${dir}/${f}`, frames: exists(frames) ? frames : null, inAssets: exists(`renderer/public/assets/${slug}/${f}`) };
  });
}
/**
 * Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): the plan in prompts/transitions.json, the newest
 * sheet and its panels, each transition's newest clip, and what the storyboard has applied. Null before any plan.
 */
export function transitionsInfo(slug) {
  const dir = artDir(slug);
  const plan = readJsonSafe(`${dir}/prompts/transitions.json`);
  const tdir = `${dir}/transitions`;
  const sheets = listDir(tdir, isFile).filter((f) => /^sheet-v\d+\.(png|jpe?g|webp)$/i.test(f)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  const sheet = sheets.at(-1) ?? null;
  const pre = sheet ? sheet.replace(/\.(png|jpe?g|webp)$/i, "") : null;
  const panels = pre ? [1, 2, 3, 4, 5, 6].map((k) => `${tdir}/${pre}-panel-${k}.png`).filter(exists) : [];
  if (!plan && !sheet) return null;
  const cdir = `${dir}/clips`;
  const made = listDir(cdir, isFile).filter((f) => /^transition-.+\.mp4$/i.test(f));
  const sb = readJsonSafe(`storyboards/${slug}.storyboard.json`);
  const applied = Object.fromEntries((sb?.transitions ?? []).map((t) => [t.after, t.src ?? null]));
  return {
    made: plan?.made ?? null, sheet: sheet ? { path: `${tdir}/${sheet}`, mtime: mtime(`${tdir}/${sheet}`) } : null,
    panels: panels.map((p) => ({ path: p, n: Number(p.match(/-panel-(\d)\.png$/)[1]), mtime: mtime(p) })),
    items: (plan?.transitions ?? []).map((t) => {
      const mine = made.filter((f) => f === `${t.name}.mp4` || new RegExp(`^${t.name}-v\\d+\\.mp4$`).test(f)).sort((a, b) => mtime(`${cdir}/${b}`) - mtime(`${cdir}/${a}`));
      return { name: t.name, after: t.after, next: t.next ?? null, options: t.options ?? [], panel: t.panel ?? null, motion: t.motion ?? null, reason: t.reason ?? null,
        sfx: t.sfx ?? null, prompt: t.prompt ?? null, endFrame: t.endFrame && exists(t.endFrame) ? t.endFrame : null, clip: mine[0] ? `${cdir}/${mine[0]}` : null,
        applied: t.after in applied };
    }),
    appliedCount: Object.keys(applied).length,
  };
}
/**
 * The transitions storyboard (owner, 2026-12-22; docs/prd-quick-transitions.md part K): every join between two takes,
 * quick or continuous, with what is planned there, its sheet panel and clip; the length against the caps. The owner
 * switches joins here after gate 2 and before Make the clips. Null when the video has no transitions or no takes.
 */
export function transitionsBoard(n, slug) {
  const sb = readJsonSafe(`storyboards/${slug}.storyboard.json`);
  const F = videoFormat(loadNicheCached(n)?.cfg?.format, slug);
  const T = F?.transitions, TK = takesOf(F);
  if (!sb || !T || !TK) return null;
  const R = retentionOf(F) ?? {};
  const plan = planOf(sb);
  // takes first (owner, 2026-12-24; docs/prd-takes-first-joins.md part A): every hand-over between two paintings is a
  // join the owner can switch; a quick one splits the take there, so the takes are grouped with the real hand-overs
  const groups = takeGroups(plan, TK);
  const doc = readJsonSafe(`${artDir(slug)}/prompts/transitions.json`);
  const info = transitionsInfo(slug);
  const clipsMade = listDir(`${artDir(slug)}/clips`, isFile);
  const made = (name) => clipsMade.some((f) => f === `${name}.mp4` || f.startsWith(`${name}-v`));
  const list = sb.transitions ?? [];
  const joins = joinsOf(plan, TK).map((jn) => {
    const { after } = jn;
    const e = list.find((t) => t.after === after);
    const d = (doc?.transitions ?? []).find((t) => t.after === after) ?? (doc?.dropped ?? []).find((t) => t.after === after);
    const it = info?.items.find((t) => t.after === after);
    return {
      after, take: jn.take, nextTake: jn.nextTake, ids: jn.ids, nextIds: jn.nextIds, inTake: jn.inTake, planId: jn.planId, nextPlanId: jn.nextPlanId,
      kind: e ? "quick" : "continuous", mode: e ? (e.mode === "over" ? "over" : "pause") : null, look: e?.kind ?? d?.kind ?? null, reason: sb.scenes.find((s) => s.id === after)?.visual?.plan?.handoverReason ?? null,
      motion: d?.motion ?? e?.motion ?? null, planReason: e?.reason ?? null, panel: d?.panel ?? null, options: d?.options ?? [],
      why: d?.reason ?? null, prompt: d?.prompt ?? null, sfx: d?.sfx ?? e?.sfx ?? null,
      endFrame: it?.endFrame ?? null, clip: it?.clip ?? null, inVideo: !!e?.src,
      locked: made(jn.take) || made(jn.nextTake),
    };
  });
  const lf = readJsonSafe(`storyboards/${slug}.length.json`);
  const sec = T.sec ?? 2.5;
  return {
    joins, loopTake: groups.at(-1)?.name ?? null, sec, rate: T.rate ?? 2, max: T.max ?? 4,
    transitionsMaxSec: R.transitionsMaxSec ?? null, maxTotalSec: R.maxTotalSec ?? null,
    narrationSec: lf?.seconds ?? null, measuredTransitionsSec: lf?.transitionsSec ?? 0, plannedSec: list.filter((t) => t.mode !== "over").length * sec,
    // part L (owner, 2026-12-22): joins between any two paintings, each clip its own; new ones play over the words.
    // Takes first (owner, 2026-12-24, docs/prd-takes-first-joins.md part B): between takes too, by the niche's mode
    anywhere: !!T.anywhere, defaultMode: T.mode ?? (T.anywhere ? "over" : "pause"), minGapSec: T.minGapSec ?? null,
    sheet: info?.sheet ?? null, panels: info?.panels ?? [], boardMade: !!(doc?.sheet?.file || info?.sheet),
    // every sheet painted for this video (owner, 2026-12-22: "see what scenes are created in them"), newest first,
    // each panel with the transition that uses it
    sheets: boardSheets(slug, joins),
  };
}
function boardSheets(slug, joins) {
  const tdir = `${artDir(slug)}/transitions`;
  const num = (f) => Number(f.match(/sheet-v(\d+)/)[1]);
  // what each panel was painted to show: the "Panel N (...): ..." lines of that sheet's prompt
  const doc = readJsonSafe(`${artDir(slug)}/prompts/transitions.json`);
  const promptOf = (path) => [doc?.sheet, ...(doc?.previousSheets ?? [])].find((x) => x?.file === path)?.prompt ?? "";
  const descs = (prompt) => Object.fromEntries([...String(prompt).matchAll(/^Panel (\d)\s*(?:\([^)]*\))?\s*:\s*(.+)$/gm)].map((m) => [Number(m[1]), m[2].trim()]));
  return listDir(tdir, isFile).filter((f) => /^sheet-v\d+\.(png|jpe?g|webp)$/i.test(f)).sort((a, b) => num(b) - num(a)).map((f) => {
    const pre = `${tdir}/${f.replace(/\.(png|jpe?g|webp)$/i, "")}-panel-`;
    const desc = descs(promptOf(`${tdir}/${f}`));
    return {
      path: `${tdir}/${f}`, mtime: mtime(`${tdir}/${f}`), v: num(f),
      panels: [1, 2, 3, 4, 5, 6].filter((k) => exists(`${pre}${k}.png`)).map((k) => ({
        n: k, path: `${pre}${k}.png`, mtime: mtime(`${pre}${k}.png`), desc: desc[k] ?? null,
        usedBy: joins.filter((j) => j.kind === "quick" && j.panel === `${pre}${k}.png`).map((j) => j.after),
      })),
    };
  });
}
/**
 * The Clips grid in playing order (PRD quick transitions part J): each take, then the transition after its last
 * scene. A clip that fits nowhere keeps its place at the end (alphabetical, as before).
 */
export function clipPlayOrder(slug, list) {
  const sb = readJsonSafe(`storyboards/${slug}.storyboard.json`);
  if (!sb?.scenes) return list;
  const after = new Set((sb.transitions ?? []).map((t) => t.after));
  const order = [];
  for (const s of sb.scenes) {
    const src = s.visual?.src ? String(s.visual.src).split("/").pop().replace(/(-v\d+)*\.mp4$/i, "") : null;
    const pid = s.visual?.plan?.id;
    for (const name of [src, pid ? `clip-scene-${pid}` : null]) if (name && !order.includes(name)) order.push(name);
    if (after.has(s.id)) order.push(`transition-${s.id}`);
  }
  const key = (f) => { const i = order.indexOf(f.replace(/(-v\d+)*\.mp4$/i, "")); return i < 0 ? 1e6 : i; };
  return [...list].sort((a, b) => key(a.file) - key(b.file) || a.file.localeCompare(b.file));
}
export function artExtras(slug) {
  const dir = artDir(slug);
  return {
    backgrounds: listDir(dir, isFile).filter((f) => /^bg-.*\.(png|jpe?g|webp)$/i.test(f)).map((f) => `${dir}/${f}`),
    contacts: listDir(dir, isFile).filter((f) => /contact.*\.(jpe?g|png)$/i.test(f)).map((f) => `${dir}/${f}`),
    old: listDir(`${dir}/old`, isFile).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => `${dir}/old/${f}`),
    notes: exists(`${dir}/art-notes.md`) ? `${dir}/art-notes.md` : null,
  };
}

/** Character sheets: art/characters/<name>/, status from the art/README.md table. */
export function characters() {
  const readme = exists("art/README.md") ? readText("art/README.md") : "";
  const table = parseTables(readme).find((t) => t.headers.some((h) => /character/i.test(h)));
  return listDir("art/characters", isDir).map((name) => {
    const dir = `art/characters/${name}`;
    const files = listDir(dir, isFile);
    // newest version by number (v10 after v9); its own preview if there is one
    const ver = (f) => Number(f.match(/-v(\d+)/)?.[1] ?? 0);
    const sheet = files.filter((f) => /-sheet-v\d+\.png$/.test(f)).sort((a, b) => ver(a) - ver(b)).pop() ?? null;
    const previews = files.filter((f) => /-preview\.(jpe?g|png)$/.test(f));
    const preview = (sheet && previews.find((f) => f.startsWith(sheet.replace(/\.png$/, "")))) ?? previews.sort((a, b) => ver(a) - ver(b)).pop() ?? null;
    const row = table?.rows.find((r) => (r[0] ?? "").toLowerCase().includes(name.toLowerCase()));
    return {
      // no preview copy (a sheet saved without one): show the full sheet instead of only its file name
      name, dir, sheet: sheet && `${dir}/${sheet}`, preview: preview ? `${dir}/${preview}` : sheet && `${dir}/${sheet}`, file: sheet,
      versions: files.filter((f) => /-sheet-v\d+\.png$/.test(f)).sort((a, b) => ver(a) - ver(b)).map((f) => `${dir}/${f}`),
      older: listDir(`${dir}/old`, isFile).filter((f) => /-sheet-v\d+.*\.png$/.test(f)).map((f) => `${dir}/old/${f}`),
      notes: files.includes(`${name}-sheet.md`) ? `${dir}/${name}-sheet.md` : null,
      status: row ? stripMd(row[row.length - 1]) : "not in art/README.md",
      wardrobe: wardrobeFor(name),
    };
  });
}

/**
 * A character's wardrobe: art/characters/<name>/wardrobe/ holds the wardrobe sheet(s) (<name>-wardrobe-vN.png,
 * items only, no person), the cut items (items/<id>.png) and wardrobe.json (id -> kind, description, basis).
 */
export function wardrobeFor(name) {
  const dir = `art/characters/${name}/wardrobe`;
  if (!exists(dir)) return null;
  const files = listDir(dir, isFile);
  const ver = (f) => Number(f.match(/-v(\d+)/)?.[1] ?? 0);
  const sheets = files.filter((f) => /-wardrobe-v\d+\.png$/.test(f)).sort((a, b) => ver(a) - ver(b));
  const sheet = sheets.at(-1) ?? null;
  const preview = !sheet ? null : files.includes(sheet.replace(/\.png$/, "-preview.jpg")) ? `${dir}/${sheet.replace(/\.png$/, "-preview.jpg")}` : `${dir}/${sheet}`;
  const meta = readJsonSafe(`${dir}/wardrobe.json`) ?? {};
  const onDisk = listDir(`${dir}/items`, isFile).filter((f) => /\.png$/i.test(f));
  const items = onDisk.map((f) => {
    const id = f.replace(/\.png$/i, "");
    const m = meta.items?.[id] ?? {};
    return { id, path: `${dir}/items/${f}`, kind: m.kind ?? null, description: m.description ?? null, basis: m.basis ?? null, set: m.set ?? null, mtime: mtime(`${dir}/items/${f}`) };
  });
  // attire sets: the distinct "set" tags other than "shared" (owner's rule: at least two per wardrobe);
  // items without a tag (wardrobes made before the rule) count as one set
  const tags = new Set(items.map((i) => i.set ?? "untagged").filter((s) => s !== "shared"));
  return {
    dir, sheet: sheet && `${dir}/${sheet}`, file: sheet, preview, sheets: sheets.map((f) => `${dir}/${f}`),
    older: listDir(`${dir}/old`, isFile).filter((f) => /-wardrobe-v\d+.*\.png$/.test(f)).map((f) => `${dir}/old/${f}`),
    items, listed: Object.keys(meta.items ?? {}).length, sets: [...tags],
  };
}
/**
 * Where a video's art stands, box by box on the Art tab (character sheets -> planned paintings -> clips),
 * from the storyboard plan and this video's art approvals. null when the storyboard plans no paintings.
 * The cast is every figure who is the main character or appears in two or more paintings, plus anyone
 * who already has a folder in art/characters/.
 */
export function artReadiness(slug, gates = {}) {
  const plan = planStatus(slug, gates.art);
  if (!plan) return null;
  const a = gates.art ?? {};
  // characters the owner approved as they are (art.waived): a missing sheet or missing wardrobe items
  // no longer block the paintings; the painting prompt describes what is missing instead
  const waived = new Set(Object.keys(a.waived ?? {}));
  const byFolder = new Map(characters().map((c) => [c.name, c]));
  const count = new Map();
  for (const i of plan.items) for (const f of new Set(i.figures)) count.set(f, (count.get(f) ?? 0) + 1);
  const main = plan.items[0]?.figures?.[0] ?? null;
  const cast = [...count.keys()].filter((f) => f === main || count.get(f) >= 2 || byFolder.has(characterFolder(f))).map((f) => {
    const folder = characterFolder(f);
    const c = byFolder.get(folder);
    // only the figure's own wardrobe items need a wardrobe; library items ("<mythology>/<id>", owner 2026-12-17) don't
    // a combined-wardrobe plan (owner, 2026-12-19) has no per-character wardrobe to make or approve
    const wears = !plan.videoWardrobe && plan.items.some((i) => (i.wear?.[f] ?? []).some((it) => !isLibraryRef(it)));
    const sheetOk = !!c?.file && (a.sheets?.[folder] === c.file || (a.sheets?.[folder] === "approved" && /-sheet-v1\.png$/.test(c.file)));
    const wardrobeOk = !wears || (!!c?.wardrobe?.file && a.wardrobes?.[folder] === c.wardrobe.file);
    return { figure: f, folder, hasSheet: !!c?.file, sheetOk, wears, hasWardrobe: !!c?.wardrobe?.file, wardrobeOk };
  });
  // Every character the plan paints, in order of first appearance, for the Art tab's pick list: who
  // already has a sheet (reused from art/characters/, made for an earlier video or this one), who
  // needs one (main character or 2+ paintings), and who appears once (a sheet is the owner's choice).
  const figures = [...count.keys()].map((f) => {
    const folder = characterFolder(f);
    const c = byFolder.get(folder);
    const inCast = cast.find((x) => x.figure === f);
    const items = plan.itemsToMake.filter((t) => t.startsWith(`${folder}/`)).map((t) => t.split("/")[1]);
    return {
      figure: f, folder, main: f === main, paintings: plan.items.filter((i) => i.figures.includes(f)).map((i) => i.id),
      needsSheet: f === main || count.get(f) >= 2, hasSheet: !!c?.file, sheet: c?.sheet ?? null, preview: c?.preview ?? null,
      sheetOk: inCast?.sheetOk ?? false, wears: inCast?.wears ?? false, hasWardrobe: !!c?.wardrobe?.file,
      wardrobeOk: inCast?.wardrobeOk ?? true, itemsToMake: items,
      // a sheet when there is none; a wardrobe when there is none, the plan's wear lacks items, or it
      // has fewer than two attire sets (an add-on sheet with the second set)
      wardrobeSets: c?.wardrobe?.sets ?? [],
      // a combined-wardrobe plan (owner, 2026-12-19): no per-character wardrobes and no two-outfit rule
      canSheet: !c?.file, canWardrobe: plan.videoWardrobe ? false : !c?.wardrobe?.file || items.length > 0 || (c?.wardrobe?.sets?.length ?? 0) < 2,
      canMake: plan.videoWardrobe ? !c?.file : !c?.file || !c?.wardrobe?.file || items.length > 0 || (c?.wardrobe?.sets?.length ?? 0) < 2,
      waived: waived.has(folder),
      // the Approve column: the sheet (or approved without one) and the wardrobe (or approved without it)
      approved: (c?.file ? !!inCast?.sheetOk || (!inCast && a.sheets?.[folder] === c.file) : waived.has(folder))
        && (c?.wardrobe?.file ? a.wardrobes?.[folder] === c.wardrobe.file && (!items.length || waived.has(folder)) : !(inCast?.wears) || waived.has(folder)),
    };
  });
  const sheetsUnapproved = cast.filter((c) => c.hasSheet && !c.sheetOk).map((c) => c.folder);
  const wardrobesUnapproved = cast.filter((c) => c.wears && c.hasWardrobe && !c.wardrobeOk).map((c) => c.folder);
  const sheetsToMake = plan.sheetsNeeded.filter((f) => !waived.has(f));
  const itemsToMake = plan.itemsToMake.filter((t) => !waived.has(t.split("/")[0]));
  const wardrobeSheets = plan.wardrobeSheets.filter((f) => !waived.has(f));
  const videoWardrobe = plan.videoWardrobe;
  const sheetsReady = !sheetsToMake.length && !wardrobeSheets.length && !itemsToMake.length && !sheetsUnapproved.length && !wardrobesUnapproved.length
    && !(videoWardrobe?.toMake.length) && !(plan.videoLocations?.toMake.length);
  const videoLocations = plan.videoLocations;
  const pics = paintings(slug);
  const paintingsToMake = plan.items.filter((i) => !i.files.length).map((i) => i.id);
  const paintingsToReview = pics.filter((p) => a.paintings?.[p.file] !== "approved").map((p) => p.file);
  const clipsToReview = clips(slug).filter((c) => a.clips?.[c.file] !== "approved").map((c) => c.file);
  return {
    cast, figures, sheetsToMake, wardrobeSheets, itemsToMake, videoWardrobe, videoLocations, waived: [...waived],
    sheetsUnapproved, wardrobesUnapproved, sheetsReady,
    paintingsToMake, paintingsToReview, paintingsReady: !paintingsToMake.length && !paintingsToReview.length && plan.items.every((i) => i.approved),
    clipsToReview, artApproved: !!a.approvedAt,
  };
}

/** Characters a video's art-notes mention (by folder name). */
export function charactersFor(slug) {
  const notes = artExtras(slug).notes;
  const text = notes ? readText(notes).toLowerCase() : "";
  return characters().filter((c) => text.includes(c.name.toLowerCase()));
}

// ---------- storyboards ----------
export const sbRel = (slug) => `storyboards/${slug}.storyboard.json`;
export const voicedRel = (slug) => `storyboards/${slug}.voiced.storyboard.json`;
export const reportRel = (slug) => `storyboards/${slug}.voice-report.md`;
export const previewRel = (slug) => `out/${slug}-preview.mp4`;
/** Written by scripts/render.mjs --preview when the music is rendered on its own (out/<slug>-preview-music.wav). */
export const previewMixRel = (slug) => `out/${slug}-preview.json`;
/**
 * The voiced storyboard's hash without its music level (audio.musicVolume / musicGapVolume), which the
 * owner sets on the Preview card without a new render. Same computation as scripts/render.mjs.
 */
export function voicedMixHash(slug) {
  const v = readJsonSafe(voicedRel(slug));
  if (!v) return null;
  if (v.audio) { delete v.audio.musicVolume; delete v.audio.musicGapVolume; }
  return sha1(JSON.stringify(v));
}
/**
 * The voiced storyboard's hash without what changes over a preview without a new video render: the music level
 * and, when the preview's sound effects have their own track (render.mjs sfxSplit), the sfx cues and sfxVolume.
 * Same computation as scripts/render.mjs videoHash.
 */
export function voicedVideoHash(slug, noSfx) {
  const v = readJsonSafe(voicedRel(slug));
  if (!v) return null;
  if (v.audio) { delete v.audio.musicVolume; delete v.audio.musicGapVolume; if (noSfx) delete v.audio.sfxVolume; }
  if (noSfx) for (const s of v.scenes ?? []) if (s.visual) delete s.visual.sfx;
  return sha1(JSON.stringify(v));
}
/** The sound cues of a storyboard object (scene id -> cues), as render.mjs sfxHash. */
export const sfxHashOf = (sb) => sha1(JSON.stringify((sb?.scenes ?? []).map((s) => [s.id, s.visual?.sfx ?? null])));
/** The preview's description (render.mjs --preview), when the preview exists. */
export function previewInfo(slug) {
  const m = readJsonSafe(previewMixRel(slug));
  return m && exists(previewRel(slug)) ? m : null;
}
/** The preview's separate music track, when it has one and it still matches the voiced storyboard. */
export function previewMix(slug) {
  const m = previewInfo(slug);
  if (!m?.stem || !exists(m.stem)) return null;
  return m;
}
/** The preview still shows the voiced storyboard (a music level or sound cues saved since need no new video render). */
export function previewCurrent(slug) {
  if (!exists(previewRel(slug)) || !exists(voicedRel(slug))) return false;
  const m = previewInfo(slug);
  if (m?.voiced) return m.voiced === voicedVideoHash(slug, !!m.sfxSplit);
  return mtime(previewRel(slug)) >= mtime(voicedRel(slug));
}
/**
 * Where the storyboard's narration stops matching the script (the same comparison as validate-storyboard's
 * "script drift"): { word, storyboard, script } with a few words of context, or null when they match.
 * The bookend scenes (intro/outro clips) are not part of the script.
 */
export function storyboardDrift(n, slug) {
  const sb = readJsonSafe(sbRel(slug));
  if (!sb || !exists(scriptRel(n, slug))) return null;
  const spoken = (sb.scenes ?? []).filter((s) => !s.clip).map((s) => s.narration ?? "").join(" ");
  const sc = readScript(n, slug);
  const said = sc?.narration ?? "";
  // story format: one paragraph is one scene, so the paragraphs map straight onto the scenes
  const parsed = parseScript(abs(scriptRel(n, slug)));
  const fmt = (isLegacyScript(parsed) ? legacyView(loadNicheCached(n)?.cfg) : loadNicheCached(n)?.cfg)?.format;
  const paras = fmt?.style === "story" ? parsed.beats : null;
  const a = words(spoken), b = words(said);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const ctx = (arr) => arr.slice(Math.max(0, i - 3), i + 4).join(" ") || "(end)";
  if (i < a.length || i < b.length) return { word: i + 1, storyboard: ctx(a), script: ctx(b), words: wordsSyncPlan(sb, said, paras) };
  // the same words, but punctuation or capitals changed: the voice reads the storyboard's text, so it matters too
  // (owner, 2026-12-11)
  const ra = rawTokens(spoken), rb = rawTokens(said);
  i = 0;
  while (i < ra.length && i < rb.length && ra[i] === rb[i]) i++;
  if (i >= ra.length && i >= rb.length) return null;
  return { word: i + 1, storyboard: ctx(ra), script: ctx(rb), punctuation: true, words: wordsSyncPlan(sb, said, paras) };
}

const rawTokens = (t) => fixQuotesText(t).split(/\s+/).filter(Boolean);
const fixQuotesText = (s) => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

/**
 * "Update the words" (owner, 2026-12-11): put the changed script's words into the storyboard's existing scenes,
 * without a Claude run and without touching anything but the narration. Each word keeps the scene it was in;
 * a new word joins the scene of the word before it (or the next one at the very start). Words are matched on
 * their letters, so punctuation and capitals come from the script. Returns { ok, scenes: [{ id, narration }],
 * changed: [ids] } or { ok: false, reason } when the change is too large for this (a scene would lose all its
 * words, or under half of the old words are still there): then the scene plan should be remade.
 */
export function wordsSyncPlan(sb, scriptNarration, paragraphs = null) {
  const scenes = (sb.scenes ?? []).filter((s) => !s.clip);
  if (paragraphs && paragraphs.length === scenes.length) {
    const out = scenes.map((s, k) => ({ id: s.id, narration: rawTokens(paragraphs[k]).join(" ") }));
    return { ok: true, scenes: out, changed: out.filter((s, k) => s.narration !== (scenes[k].narration ?? "").trim()).map((s) => s.id) };
  }
  const old = scenes.flatMap((s, k) => rawTokens(s.narration ?? "").map((t) => ({ t, k })));
  const neu = rawTokens(scriptNarration);
  const key = (t) => words(t).join(" ");
  // longest common subsequence on the words' letters
  const n = old.length, m = neu.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i][j] = key(old[i].t) === key(neu[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const owner = new Array(m).fill(-1);
  let i = 0, j = 0, kept = 0;
  while (i < n && j < m) {
    if (key(old[i].t) === key(neu[j])) { owner[j] = old[i].k; kept++; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  if (n && kept < n / 2) return { ok: false, reason: `only ${kept} of the ${n} old words are still in the script: remake the scene plan instead` };
  // new words take the scene of the word before them; at the very start, the scene of the first kept word
  let last = owner.find((k) => k >= 0) ?? 0;
  for (let x = 0; x < m; x++) { if (owner[x] >= 0) last = owner[x]; else owner[x] = last; }
  const out = scenes.map((s, k) => ({ id: s.id, narration: neu.filter((_, x) => owner[x] === k).join(" ") }));
  const empty = out.filter((s) => !s.narration);
  if (empty.length) return { ok: false, reason: `scene${empty.length > 1 ? "s" : ""} ${empty.map((s) => `"${s.id}"`).join(", ")} would have no words left: remake the scene plan instead` };
  const changed = out.filter((s, k) => s.narration !== (scenes[k].narration ?? "").trim()).map((s) => s.id);
  return { ok: true, scenes: out, changed };
}
/**
 * What a storyboard approval covers: everything except its background music choice
 * (audio.music / audio.musicVolume), which is heard and approved at the preview, and, for planned
 * pictures (visual.plan), everything but the plan and the on-screen text: filling in the painting
 * (src, depth, camera, or a clip) after the art is approved keeps the approval; changing a brief does not.
 * Storyboards without plans hash exactly as before.
 */
export function storyboardHash(slug, { withText = false } = {}) {
  const sb = readJsonSafe(sbRel(slug));
  if (!sb) return null;
  if (sb.audio) { delete sb.audio.music; delete sb.audio.musicVolume; delete sb.audio.musicGapVolume; }
  for (const s of sb.scenes ?? []) {
    const v = s.visual;
    if (v?.plan && (v.type === "painting" || v.type === "clip")) {
      const { animate, ...plan } = v.plan; // the clip brief can be edited without a new plan approval
      s.visual = withText ? { plan, title: v.title ?? null, caption: v.caption ?? null } : { plan };
    } else if (v && !withText) {
      // on-screen text is edited freely, without a new approval (owner, 2026-11-30)
      for (const k of ON_SCREEN_TEXT) delete v[k];
    }
  }
  return sha1(JSON.stringify(sb));
}
/** The on-screen text of a visual: edited in Studio without clearing the storyboard approval (owner, 2026-11-30). */
export const ON_SCREEN_TEXT = ["title", "caption", "textPosition", "text"];

/**
 * The storyboard's planned paintings and how far the art is: per plan id, its files in
 * art/videos/<slug>/ (scene-<id>.png, repaints scene-<id>-vN.png), the newest approved one, clips made
 * from it (clip-scene-<id>*.mp4), and the files the storyboard uses. null when nothing is planned.
 */
export function planStatus(slug, artGate = {}) {
  const sbJson = readJsonSafe(sbRel(slug));
  const plan = planOf(sbJson);
  if (!plan.length) return null;
  const pics = paintings(slug);
  const vids = clips(slug);
  // the owner's own picks ("keep" scenes, owner 2026-11-27) may show another painting's clip or picture: they
  // are not out of date for showing something other than their plan's newest art, only if it isn't approved
  const fileOf = (src) => String(src ?? "").split("/").pop();
  const keptSrcs = (id) => (sbJson?.scenes ?? []).filter((s) => s.visual?.plan?.id === id && s.visual?.keep && s.visual?.src).map((s) => fileOf(s.visual.src));
  const planSrcs = (id) => (sbJson?.scenes ?? []).filter((s) => s.visual?.plan?.id === id && !s.visual?.keep && s.visual?.src).map((s) => fileOf(s.visual.src));
  const approvedArt = (f) => (/\.mp4$/i.test(f) ? artGate?.clips?.[f] === "approved" : artGate?.paintings?.[f] === "approved");
  const items = plan.map((p) => {
    const re = new RegExp(`^scene-${escRe(p.id)}(?:-v(\\d+))?\\.(png|jpe?g|webp)$`, "i");
    const files = pics.filter((f) => re.test(f.file))
      .map((f) => ({ file: f.file, path: f.path, version: Number(f.file.match(re)[1] ?? 1), approved: artGate?.paintings?.[f.file] === "approved" }))
      .sort((a, b) => a.version - b.version);
    const best = [...files].reverse().find((f) => f.approved) ?? null;
    const clipRe = new RegExp(`^clip-scene-${escRe(p.id)}(?:-v\\d+)*\\.mp4$`, "i");
    const madeClips = vids.filter((c) => clipRe.test(c.file)).map((c) => ({ file: c.file, approved: artGate?.clips?.[c.file] === "approved" }));
    const used = p.srcs.map((x) => x.split("/").pop());
    // out of date: the storyboard shows an older painting than the newest approved one, or a clip not approved;
    // kept scenes only need their picture to be approved art (any painting's)
    const stale = planSrcs(p.id).some((u) => (/\.mp4$/i.test(u) ? !madeClips.some((c) => c.file === u && c.approved) : !!best && u !== best.file))
      || keptSrcs(p.id).some((u) => !approvedArt(u));
    return {
      id: p.id, brief: p.brief, figures: p.figures, wear: p.wear, animate: p.animate, setting: p.setting, clip: p.clip, scenes: p.scenes,
      location: p.location, move: p.move, heroMove: p.heroMove, seconds: Math.round(p.seconds * 10) / 10,
      placeholders: p.placeholders, files, approved: best?.file ?? null, clips: madeClips, used, stale,
      // a planned clip the owner replaced with an animated painting (owner, 2026-12-12): its preview render, shown with the clips
      animated: existsSync(join(ROOT, "art/videos", slug, "animated", `scene-${p.id}.mp4`)) ? `art/videos/${slug}/animated/scene-${p.id}.mp4` : null,
      // one take (owner, 2026-12-12): how this painting hands over to the next, and which painting its clip lands on
      transition: (sbJson?.scenes ?? []).find((s) => s.visual?.plan?.id === p.id)?.visual.plan.transition ?? null,
      // quick transitions (PRD part J): "quick" ends this painting's take; a transition clip plays before the next take
      handover: (sbJson?.scenes ?? []).find((s) => s.visual?.plan?.id === p.id)?.visual.plan.handover ?? null,
      next: null, nextApproved: null,
    };
  });
  items.forEach((it, i) => {
    if (!it.transition) return;
    const nx = items[i + 1] ?? (it.transition === "loop" ? items[0] : null);
    if (nx) { it.next = nx.id; it.nextApproved = nx.approved; }
  });
  // camera-led takes (owner, 2026-12-16): one take covers takes.paintings paintings and lands on the next take's first
  // painting. Its clip belongs to its first painting (clip-scene-<first id>.mp4); the others are "in" that take and
  // need no clip of their own.
  const nicheName = sbJson?.meta?.niche;
  const nr = nicheName ? loadNicheCached(nicheName) : null;
  const takes = nr?.cfg ? takesOf(videoFormat(nr.cfg.format, slug)) : null;
  if (takes) {
    const byId = new Map(items.map((it) => [it.id, it]));
    for (const g of takeGroups(items, takes)) {
      const head = byId.get(g.first), land = byId.get(g.lands);
      head.take = { ids: g.ids, lands: g.lands, name: g.name, ...(g.cut ? { cut: true } : {}), ...(g.quick ? { quick: true } : {}) };
      head.next = g.lands; head.nextApproved = land?.approved ?? null;
      // a quick take ends on its own last painting; the storyboard's transition entry after it says what plays next
      if (g.quick) {
        const lastScenes = byId.get(g.ids.at(-1))?.scenes ?? [];
        const t = (sbJson?.transitions ?? []).find((x) => lastScenes.includes(x.after));
        head.take.quickAfter = t ? { after: t.after, motion: t.motion ?? null, made: !!t.src } : null;
      }
      for (const id of g.ids.slice(1)) {
        const it = byId.get(id);
        it.inTake = g.first;
        it.clip = false;
        it.clips = head.clips;
        // its scenes show the take's file: out of date only when that clip isn't approved (or its painting is old)
        it.stale = planSrcs(id).some((u) => (/\.mp4$/i.test(u) ? !head.clips.some((c) => c.file === u && c.approved) : !!it.approved && u !== it.approved))
          || keptSrcs(id).some((u) => !approvedArt(u));
      }
    }
  }
  // Character sheets the plan needs and art/characters/ lacks: the main character (first figure of the
  // first painting) and anyone in two or more paintings (art skill step 4), for the credit estimate.
  // the same folder name as everywhere else ("Poseidon's bull" -> poseidon-s-bull)
  const folder = characterFolder;
  const have = new Set(listDir("art/characters", isDir));
  const count = new Map();
  for (const i of items) for (const f of new Set(i.figures)) count.set(folder(f), (count.get(folder(f)) ?? 0) + 1);
  const main = items[0]?.figures?.[0] ? folder(items[0].figures[0]) : null;
  const sheetsNeeded = [...count.keys()].filter((f) => (f === main || count.get(f) >= 2) && !have.has(f));
  // Wardrobe items the plan asks for that don't exist yet; a figure with no wardrobe at all needs a new
  // wardrobe sheet, one whose wardrobe lacks some items needs an add-on sheet (20 credits each).
  // One combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md): a plan with
  // wardrobe.make paints every missing item on one sheet in art/videos/<slug>/wardrobe/ (no per-character wardrobes)
  const make = wardrobeMake(sbJson);
  const listedOwn = new Set((make ?? []).filter((m) => !isLibraryRef(m.ref)).map((m) => `${folder(m.for ?? "")}/${m.ref}`));
  const toMake = itemsToMake(plan).filter((t) => !listedOwn.has(`${t.folder}/${t.item}`));
  const wardrobeSheets = make ? [] : [...new Set(toMake.map((t) => t.folder))];
  const vwDir = `art/videos/${slug}/wardrobe`;
  const vwVer = (f) => Number(f.match(/-v(\d+)\.png$/)?.[1] ?? 0);
  const vwSheets = make ? listDir(vwDir, isFile).filter((f) => /-wardrobe-v\d+\.png$/.test(f)).sort((a, b) => vwVer(a) - vwVer(b)) : [];
  // each item still to make carries a complete one-item prompt, for the owner to generate it alone and upload it (2026-12-21)
  const wornBy = (m) => [...new Set(plan.flatMap((p) => Object.entries(p.wear ?? {}).filter(([f, w]) => w.includes(m.ref) && (isLibraryRef(m.ref) || folder(f) === folder(m.for ?? ""))).map(([f]) => f)))].join(" and ");
  const MYTH_NAME = { hindu: "the world of the Hindu epics", greek: "Greek myth", norse: "Norse myth", egyptian: "Egyptian myth", slavic: "Slavic folklore", celtic: "Celtic myth", japanese: "Japanese myth" };
  const vwItems = make ? make.map((m) => {
    const filed = makeFiled(m);
    const myth = isLibraryRef(m.ref) ? m.ref.split("/")[0] : (make.find((x) => isLibraryRef(x.ref))?.ref.split("/")[0] ?? null);
    return { ...m, label: isLibraryRef(m.ref) ? m.ref : `${folder(m.for ?? "")}:${m.ref}`, filed, prompt: filed ? null : itemPrompt(m, m.for || wornBy(m), MYTH_NAME[myth] ?? null) };
  }) : [];
  const vwTodo = vwItems.filter((m) => !m.filed);
  // one prompt for every item still to make, laid out in a numbered grid; the owner generates it and uploads the sheet (2026-12-22)
  const vwMyth = (make ?? []).find((x) => isLibraryRef(x.ref))?.ref.split("/")[0] ?? null;
  const vwSheet = vwTodo.length ? {
    ...sheetGrid(vwTodo.length),
    items: vwTodo.map((m) => ({ label: m.label, pair: !!m.pair })),
    prompt: sheetPrompt(vwTodo.map((m) => ({ ...m, wornBy: m.for || wornBy(m) })), MYTH_NAME[vwMyth] ?? null),
  } : null;
  const videoWardrobe = make ? {
    dir: vwDir, items: vwItems, toMake: vwTodo.map((m) => m.label), sheet: vwSheet,
    sheetsNeeded: Math.ceil(vwTodo.length / WARDROBE_SHEET_MAX),
    sheets: vwSheets.map((f) => ({ file: f, path: `${vwDir}/${f}`, preview: exists(`${vwDir}/${f.replace(/\.png$/, "-preview.jpg")}`) ? `${vwDir}/${f.replace(/\.png$/, "-preview.jpg")}` : `${vwDir}/${f}` })),
  } : null;
  // location sheets (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md part B): a plan with a locations object
  // names its recurring places; the ones the library lacks are painted one sheet each before the paintings
  const lmake = locationsMake(sbJson);
  let videoLocations = null;
  if (lmake) {
    const nr = sbJson?.meta?.niche ? loadNicheCached(sbJson.meta.niche) : null;
    const LO = nr && !nr.error ? locationsOf(videoFormat(nr.cfg.format, slug)) : null;
    const dir = `art/videos/${slug}/locations`;
    const refs = [...new Set([...lmake.map((m) => m.ref), ...plan.filter((p) => p.location).map((p) => p.location)])];
    const locItems = refs.map((ref) => {
      const m = lmake.find((x) => x.ref === ref);
      const lib = locationItem(ref);
      return {
        ref, name: lib?.name ?? m?.name ?? ref, description: lib?.description ?? m?.description ?? "", filed: !!lib, toMake: !lib && !!m,
        review: lib?.review ?? null, preview: lib ? `art/locations/${lib.mythology}/${lib.preview ?? lib.file}` : null,
        usedBy: plan.filter((p) => p.location === ref).map((p) => p.id),
      };
    });
    const maxRefs = LO?.maxRefs ?? 3;
    videoLocations = {
      dir, maxRefs, items: locItems,
      toMake: locItems.filter((x) => x.toMake).map((x) => x.ref),
      sheetsNeeded: locItems.filter((x) => x.toMake).length,
      // paintings still to paint at a known place: at most maxRefs of them take its sheet as a reference (14 credits)
      refsPlanned: Math.min(maxRefs, items.filter((i) => i.location && !i.files.length).length),
      // sheets painted for this video (filed or waiting to be filed)
      sheets: listDir(dir, isFile).filter((f) => /\.png$/i.test(f)).map((f) => ({ file: f, path: `${dir}/${f}` })),
    };
  }
  return {
    items,
    takes,
    sheetsNeeded,
    videoLocations,
    itemsToMake: toMake.map((t) => `${t.folder}/${t.item}`),
    // wear refs to the wardrobe library that it lacks (the plan is refused until they are fixed)
    libraryMissing: missingLibraryItems(plan, make).map((m) => `${m.plan}: ${m.figure} ${m.ref}`),
    wardrobeSheets,
    videoWardrobe,
    placeholders: items.reduce((n, i) => n + i.placeholders, 0),
    made: items.filter((i) => i.files.length).length,
    approved: items.filter((i) => i.approved).length,
    stale: items.filter((i) => i.stale).map((i) => i.id),
  };
}
/**
 * A storyboard gate still matches: today's hash (on-screen text left out), the hash approvals stored up
 * to 2026-11-29 (with the text; it still matches while nothing it covered has changed), or the whole-file
 * hash older approvals stored.
 */
export const storyboardGateMatches = (slug, gateHash) => !!gateHash
  && (gateHash === storyboardHash(slug) || gateHash === storyboardHash(slug, { withText: true }) || gateHash === fileHash(sbRel(slug)));

// ---------- the voiced storyboard follows visual-only changes (owner, 2026-11-30) ----------
// make_voice.py reads only the narration and the scene list (ids, bookend clips) and the music choice; it copies
// every visual, the on-screen text and the rest verbatim, and adds durations, captions, overlays and audio.
// So a change to pictures, camera or on-screen text needs no new voice run: Studio copies it into the voiced
// storyboard and keeps the voice run's own fields. Narration or scene changes still need the voice step.
const canon = (x) => JSON.stringify(x, (_k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));
const voiceInputs = (o) => canon((o.scenes ?? []).map(({ visual, source, durationSec, ...rest }) => rest));

/** Whether the voiced storyboard was made from the storyboard's current narration, scenes and music choice. */
export function voiceCurrent(slug) {
  const sb = readJsonSafe(sbRel(slug));
  const v = readJsonSafe(voicedRel(slug));
  if (!sb || !v) return false;
  if (voiceInputs(sb) !== voiceInputs(v)) return false;
  const own = sb.audio?.music ?? null;
  const used = v.audio?.music ?? null;
  // the storyboard names its own tune, or none (then the voice run copied the niche default as music.<ext>)
  return own ? own === used : !used || /\/music\.\w+$/.test(used);
}

/**
 * Bring the voiced storyboard in line with visual-only storyboard changes: the storyboard as it is now, with
 * the voice run's durations, captions, overlays and audio kept. Writes only when something differs (a
 * backup is kept); returns true when it wrote. Never runs when the narration, scenes or music choice changed.
 */
export function syncVoiced(slug) {
  if (!voiceCurrent(slug)) return false;
  const sb = readJsonSafe(sbRel(slug));
  const v = readJsonSafe(voicedRel(slug));
  const next = structuredClone(sb);
  next.scenes.forEach((s, i) => { s.durationSec = v.scenes[i].durationSec; });
  next.audio = { ...(sb.audio ?? {}), ...(v.audio ?? {}) };
  next.captions = v.captions;
  if (v.overlays) next.overlays = v.overlays; else delete next.overlays;
  if (canon(next) === canon(v)) return false;
  backup(voicedRel(slug));
  atomicWrite(voicedRel(slug), JSON.stringify(next, null, 2) + "\n");
  return true;
}

// ---------- music (per-video scores made by scripts/music/make_score.py) ----------
export const MUSIC_KEYS = { G2: 98.0, A2: 110.0, Bb2: 116.54, B2: 123.47, C3: 130.81, Db3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0 };
export const MUSIC_STYLES = {
  hindu: { label: "Hindu", instruments: "bansuri flute theme, sitar drone and fills, slow strings, hand drums" },
  ramayan: { label: "Ramayan", instruments: "sitar intro, bansuri theme, santoor ostinato, slow strings and soft choir, hand drums, horn at the climax",
    modes: { yaman: "Yaman (serene, devotional)", bhupali: "Bhupali (auspicious)", desh: "Desh (warm longing)", shivaranjani: "Shivaranjani (pathos)", hamsadhwani: "Hamsadhwani (bright)" } },
  greek: { label: "Greek", instruments: "oboe (aulos) theme, pan flute, harp (lyre), strings, frame drums, brass at the climax" },
  norse: { label: "Norse", instruments: "fiddle theme (cello intro), choir and slow strings, low drone, pizzicato, taiko and timpani, French horn at the climax" },
  egyptian: { label: "Egyptian", instruments: "shanai (mizmar) theme, nylon guitar (oud) ostinato, strings, doum-tek drums, horn at the climax" },
  japanese: { label: "Japanese", instruments: "shakuhachi theme, koto, soft strings, taiko and wood block" },
  celtic: { label: "Celtic", instruments: "whistle theme, harp, strings, bodhran, horn at the climax" },
  slavic: { label: "Slavic (dark folk)", instruments: "harp (gusli) intro, breathy pan-flute theme, slow strings, low wordless choir, contrabass drone, creeping pizzicato, low taiko heartbeat, timpani at the climax; minor modes, slow" },
};
export const MUSIC_SCRIPT = "scripts/music/make_score.py";
/**
 * Where a video's score peaks: the first scene of a planned clip candidate (the plan's key action
 * beats) that starts after 30% of the video, through the following clip-candidate scenes while they
 * end before 75% of it (at least two scenes). null without a plan or candidates (the score then
 * puts its climax at about two thirds).
 */
export function autoClimax(slug) {
  const sb = readJsonSafe(sbRel(slug));
  const scenes = sb?.scenes ?? [];
  const total = scenes.reduce((s, x) => s + Number(x.durationSec ?? 0), 0);
  if (!total) return null;
  let t = 0;
  const rows = scenes.map((s) => { const r = { id: s.id, start: t, end: t + Number(s.durationSec ?? 0), clip: !!s.visual?.plan?.clip }; t = r.end; return r; });
  const first = rows.findIndex((r) => r.clip && r.start >= 0.3 * total);
  if (first < 0) return null;
  let n = 1;
  while (first + n < rows.length && rows[first + n].clip && rows[first + n].end <= 0.75 * total) n++;
  return { scene: rows[first].id, scenes: Math.max(2, Math.min(n, rows.length - first)) };
}
// Words that point to a mythology. Names of 3 letters or fewer are matched case-sensitively.
const MYTH_WORDS = {
  greek: ["Zeus", "Hera", "Athena", "Apollo", "Hades", "Poseidon", "Prometheus", "Epimetheus", "Pandora", "Hesiod", "Homer", "Ovid", "Olympus", "Titan", "Medusa", "Perseus", "Minotaur", "Minos", "Arachne", "Theogony", "Iliad", "Odyssey", "Metamorphoses", "Apollodorus", "Achilles", "Midas", "Icarus", "Daedalus", "Narcissus", "Persephone", "Sisyphus", "Theoi", "Greek"],
  norse: ["Odin", "Thor", "Loki", "Freya", "Freyja", "Baldr", "Edda", "Asgard", "Valhalla", "Fenrir", "Jörmungandr", "Jormungandr", "Sleipnir", "Ragnarök", "Ragnarok", "Yggdrasil", "Gylfaginning", "Skáldskaparmál", "Mjölnir", "Norse"],
  egyptian: ["Osiris", "Isis", "Horus", "Anubis", "Sekhmet", "Hathor", "Thoth", "Ptah", "Amun", "Egypt", "Egyptian", "Pharaoh", "Nile", "Duat", "Heavenly Cow", "Ra", "Set"],
  hindu: ["Ramayana", "Mahabharata", "Valmiki", "Vishnu", "Shiva", "Brahma", "Rama", "Ravana", "Hanuman", "Krishna", "Arjuna", "Karna", "Ganesha", "Parvati", "Lakshmi", "Saraswati", "Indra", "Purana", "Veda", "Lanka", "Kumbhakarna", "Vibhishana", "Garuda", "Duryodhana", "Chalisa", "Ramcharitmanas", "Sita", "Hindu"],
  japanese: ["Amaterasu", "Susanoo", "Izanagi", "Izanami", "Kojiki", "Nihon Shoki", "Shinto", "Tsukuyomi", "Orochi", "Kitsune", "Raijin", "Fujin", "Japan", "Japanese"],
  slavic: ["Slavic", "Slavs", "Russian", "Leshy", "Lyeshy", "Baba Yaga", "Vasilissa", "Koschei", "Veles", "Volos", "Perun", "Mokosh", "Domovoy", "Chernobog", "Belobog", "Rusalka", "Kikimora", "Afanasyev", "Helmold", "Paraskeva"],
  celtic: ["Cú Chulainn", "Cu Chulainn", "Morrígan", "Morrigan", "Mabinogion", "Dagda", "Brigid", "Tuatha", "Lugh", "Fionn", "Selkie", "Banshee", "Celtic", "Irish", "Welsh"],
};
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Which mythology a video is about, from its idea, script and backlog row; null if nothing matches. */
export function detectMythology(n, slug) {
  const parts = [];
  if (exists(ideaRel(n, slug))) parts.push(readText(ideaRel(n, slug)));
  if (exists(scriptRel(n, slug))) parts.push(readText(scriptRel(n, slug)));
  const score = Object.fromEntries(Object.keys(MYTH_WORDS).map((k) => [k, 0]));
  const hits = {};
  const card = backlog(n).cards.find((c) => c.started === slug);
  if (card?.myth) {
    const k = Object.keys(MYTH_WORDS).find((m) => card.myth.toLowerCase().startsWith(m.slice(0, 4)));
    if (k) { score[k] += 20; hits[k] = [`backlog: ${card.myth}`]; }
  }
  const text = parts.join("\n");
  for (const [k, words] of Object.entries(MYTH_WORDS)) for (const w of words) {
    const re = new RegExp(`(?<!\\p{L})${escRe(w)}(?!\\p{L})`, w.length <= 3 ? "gu" : "giu");
    const c = (text.match(re) ?? []).length;
    if (c) { score[k] += c; (hits[k] ??= []).push(w); }
  }
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  if (!best || best[1] === 0) return null;
  return { style: best[0], because: (hits[best[0]] ?? []).slice(0, 4) };
}
/** This video's own tracks: renderer/public/assets/<slug>/music-*.wav (music.wav is the copied niche default). */
export function musicTracks(slug) {
  const dir = `renderer/public/assets/${slug}`;
  return listDir(dir, isFile).filter((f) => /^music-.+\.(wav|mp3|ogg)$/i.test(f)).map((f) => {
    const m = f.match(/^music-([a-z]+)-([a-z0-9]+)(?:-b(\d+))?-s(\d+)(?:-(\d+)s)?\./i);
    // a score (make_score.py) has "score" in the key's place and a sidecar <name>.json with its settings
    const side = m?.[2] === "score" ? readJsonSafe(`${dir}/${f.replace(/\.\w+$/, ".json")}`) : null;
    return { file: f, path: `${dir}/${f}`, src: `assets/${slug}/${f}`, mtime: mtime(`${dir}/${f}`),
      kind: m?.[2] === "score" ? "score" : "loop",
      score: side ? { mode: side.mode ?? null, key: side.key ?? null, bpm: side.bpm ?? null, climax: side.climax ?? null, sections: side.sections ?? [], license: side.license ?? null } : null,
      style: m?.[1] ?? null, key: m ? (m[2] === "auto" ? "auto" : Object.keys(MUSIC_KEYS).find((k) => k.toLowerCase() === m[2]) ?? m[2]) : null,
      bells: m?.[3] ? +m[3] : null, seed: m ? +m[4] : null, seconds: m?.[5] ? +m[5] : null };
  });
}

export function storyboardSlugs() {
  return listDir("storyboards", isFile).filter((f) => f.endsWith(".storyboard.json") && !f.endsWith(".voiced.storyboard.json"))
    .map((f) => f.replace(/\.storyboard\.json$/, ""));
}
/** Storyboard slug -> its niche (read once per scan). */
export const storyboardNiches = () => once("storyboardNiches", () =>
  new Map(storyboardSlugs().map((s) => [s, readJsonSafe(`storyboards/${s}.storyboard.json`)?.meta?.niche ?? null])));

// ---------- FinalCut ----------
/**
 * Every video's final folder. A remake's folder may hold the video it replaced in `first-version/` (owner,
 * 2026-12-17: baba-yaga in 27-baba-yaga-2, aos-si in 29-aos-si-2, chernobog in 28-chernobog-2): that is the
 * replaced video's own final, listed under the remake's number (`name` is the top folder).
 */
export const finalFolders = () => once("finalFolders", readFinalFolders);
function readFinalFolders() {
  const one = (d, name) => {
    const meta = readJsonSafe(`FinalCut/${d}/video.json`) ?? {};
    const files = listDir(`FinalCut/${d}`, isFile);
    const versions = files.map((f) => f.match(/^(.+)-v(\d+)\.mp4$/)).filter((m) => m && m[1] === meta.slug)
      .map((m) => ({ file: m[0], n: +m[2], path: `FinalCut/${d}/${m[0]}`, mtime: mtime(`FinalCut/${d}/${m[0]}`) }))
      .sort((a, b) => a.n - b.n);
    return {
      folder: `FinalCut/${d}`, name, meta, versions,
      details: files.includes("upload-details.txt") ? `FinalCut/${d}/upload-details.txt` : null,
      thumbs: ["thumbnail-vertical-1080x1920.jpg", "thumbnail-16x9-1280x720.jpg"].filter((t) => files.includes(t)).map((t) => `FinalCut/${d}/${t}`),
    };
  };
  return listDir("FinalCut", isDir).flatMap((d) => [one(d, d),
    ...(exists(`FinalCut/${d}/first-version/video.json`) ? [one(`${d}/first-version`, d)] : [])]);
}
export const finalFor = (slug) => finalFolders().find((f) => f.meta.slug === slug) ?? null;

// ---------- markdown tables ----------
export const stripMd = (s) => (s ?? "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/`(.+?)`/g, "$1").trim();
const cells = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
/** Every pipe table in a markdown file, with the line number of each row (0-based). */
export function parseTables(md) {
  const lines = md.split(/\r?\n/);
  const tables = [];
  let heading = "";
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^#{1,6}\s+(.+)/);
    if (h) heading = h[1].trim();
    if (/^\s*\|/.test(lines[i]) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? "")) {
      const t = { heading, headers: cells(lines[i]), rows: [], lines: [] };
      i += 2;
      while (i < lines.length && /^\s*\|/.test(lines[i])) { t.rows.push(cells(lines[i])); t.lines.push(i); i++; }
      tables.push(t);
      i--;
    }
  }
  return tables;
}

// ---------- backlog ----------
const col = (headers, re) => headers.findIndex((h) => re.test(h));
export function backlog(n) {
  const rel = `ideas/${n}/backlog.md`;
  if (!exists(rel)) return { path: null, cards: [], groups: [] };
  const md = readText(rel);
  const cards = [];
  // every backlog table's heading, even one whose rows were all discarded ("Get more ideas" refills it)
  const groups = [];
  for (const t of parseTables(md)) {
    const h = t.headers;
    const iTopic = col(h, /^topic$/i);
    if (iTopic < 0) continue;
    if (!groups.includes(t.heading)) groups.push(t.heading);
    const pick = (re) => { const i = col(h, re); return i; };
    const idx = {
      known: pick(/everyone knows/i), reason: pick(/reason/i), source: pick(/source/i),
      hook: pick(/hook(?! type)/i), hookType: pick(/^hook type$/i), epic: pick(/^epic$/i), myth: pick(/^myth/i), watch: pick(/watch out/i),
    };
    t.rows.forEach((r, k) => {
      const rawTopic = r[iTopic] ?? "";
      const started = rawTopic.match(/→ started ([a-z0-9-]+)/)?.[1] ?? null;
      const get = (i) => (i >= 0 ? stripMd(r[i]) : "");
      cards.push({
        line: t.lines[k], group: t.heading,
        topic: stripMd(rawTopic.replace(/→ started [a-z0-9-]+/, "")),
        everyoneKnows: get(idx.known), reason: get(idx.reason), source: get(idx.source),
        hook: get(idx.hook), myth: get(idx.myth), watch: get(idx.watch), epic: get(idx.epic), hookType: get(idx.hookType), started,
      });
    });
  }
  return { path: rel, cards, groups };
}

/** Topics discarded from a backlog (its "## Discarded ideas" list), so "Get more ideas" skips them. */
export const DISCARDED_HEADING = "## Discarded ideas";

/** The worksheet code block from niches/<n>/script-guide.md ("## <n>. Worksheet"). */
export function worksheet(n) {
  const rel = `niches/${n}/script-guide.md`;
  if (!exists(rel)) return null;
  const md = readText(rel);
  const m = md.match(/^##\s+\d*\.?\s*Worksheet[^\n]*\n[\s\S]*?```[^\n]*\n([\s\S]*?)```/m);
  return m ? m[1].replace(/\s+$/, "") : null;
}

// ---------- upload-details.txt ----------
/**
 * Sections people copy: the lore description (optional; kits from 2026-11-26 on), YouTube title,
 * description, tags, Instagram caption. Each has the line range of its body so it can be replaced on
 * edit, and a `group` (lore / youtube / instagram) for the Kit screen. Returns null if the layout is unknown.
 */
export function parseUploadDetails(text) {
  const lines = text.split(/\r?\n/);
  const find = (re, from = 0) => { for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i; return -1; };
  const untilBlank = (start) => { let e = start; while (e < lines.length && lines[e].trim() !== "") e++; return e; };
  const banner = /^={10,}\s*$/;
  const iLore = find(/^LORE DESCRIPTION\b/);
  const iYt = find(/^YOUTUBE\b/, Math.max(0, iLore + 1));
  const from = Math.max(0, iYt);
  const iTitle = find(/^TITLE\b/, from);
  const iDesc = find(/^DESCRIPTION\s*$/, from);
  const iTags = find(/^TAGS\b/, from);
  const iIg = find(/^INSTAGRAM\b/, from);
  const iCap = find(/^CAPTION\s*$/, Math.max(0, iIg));
  if ([iTitle, iDesc, iTags, iCap].some((i) => i < 0)) return null;
  let descEnd = iTags;
  while (descEnd > iDesc + 1 && lines[descEnd - 1].trim() === "") descEnd--;
  let capEnd = lines.length;
  while (capEnd > iCap + 1 && lines[capEnd - 1].trim() === "") capEnd--;
  const sec = (key, label, group, s, e) => ({ key, label, group, start: s, end: e, text: lines.slice(s, e).join("\n") });
  const out = [];
  if (iLore >= 0 && iLore < iTitle) {
    // body: after the banner under the heading, up to the banner above YOUTUBE
    let s = iLore + 1;
    if (banner.test(lines[s] ?? "")) s++;
    while (s < lines.length && lines[s].trim() === "") s++;
    let e = s;
    while (e < iTitle && !banner.test(lines[e])) e++;
    while (e > s && lines[e - 1].trim() === "") e--;
    out.push(sec("lore", "Lore description", "lore", s, e));
  }
  return [
    ...out,
    sec("title", "YouTube title", "youtube", iTitle + 1, untilBlank(iTitle + 1)),
    sec("description", "YouTube description", "youtube", iDesc + 1, descEnd),
    sec("tags", "YouTube tags", "youtube", iTags + 1, untilBlank(iTags + 1)),
    sec("caption", "Instagram caption", "instagram", iCap + 1, capEnd),
  ];
}
export function setUploadSection(text, key, body) {
  const secs = parseUploadDetails(text);
  if (!secs) throw new Error("upload-details.txt layout not recognised");
  const s = secs.find((x) => x.key === key);
  if (!s) throw new Error(`unknown section ${key}`);
  const lines = text.split(/\r?\n/);
  lines.splice(s.start, s.end - s.start, ...body.replace(/\s+$/, "").split(/\r?\n/));
  if (key === "title") {
    const i = s.start - 1;
    const len = [...body.trim().split(/\r?\n/)[0]].length;
    lines[i] = lines[i].replace(/\(\d+ characters\)/, `(${len} characters)`);
  }
  return lines.join("\n");
}

/**
 * The first-comment options of a kit (owner, 2026-12-17): FinalCut/<NN>-<slug>/comment-options.json, written by the
 * publish run: { current, options: [{ id, style, text, from }], chosen?: { id, at } }. `current` is the line the kit
 * carries now (Instagram line 3, the YouTube description's last line before its hashtags, PINNED COMMENT). Kits made
 * before have no file and need no pick.
 */
export function commentOptionsRel(slug) {
  const fin = finalFor(slug);
  return fin ? `${fin.folder}/comment-options.json` : null;
}
export function readCommentOptions(slug) {
  const rel = commentOptionsRel(slug);
  const j = rel && exists(rel) ? readJsonSafe(rel) : null;
  if (!j || !Array.isArray(j.options) || !j.options.length) return null;
  return { path: rel, current: String(j.current ?? ""), options: j.options, chosen: j.chosen ?? null };
}

// ---------- misc ----------
export function nicheMusicTracks() {
  return listNiches().flatMap((n) => listDir(`niches/${n}/music`, isFile).filter((f) => /\.(wav|mp3|ogg)$/i.test(f))
    .map((f) => ({ niche: n, path: `niches/${n}/music/${f}` })));
}
/**
 * Every video's own tunes (music-*.wav made by make_theme.py), in renderer/public/assets/<slug>/ or, once a
 * video is archived, archive/renderer-assets/<slug>/. `used` marks the take its storyboard plays.
 */
export function videoMusicTracks() {
  return storyboardSlugs().flatMap((slug) => {
    const sb = readJsonSafe(sbRel(slug));
    const used = sb?.audio?.music ? sb.audio.music.split("/").pop() : null;
    return ["renderer/public/assets", "archive/renderer-assets"].flatMap((root) =>
      listDir(`${root}/${slug}`, isFile).filter((f) => /^music-.+\.(wav|mp3|ogg)$/i.test(f)).map((f) => ({
        slug, niche: sb?.meta?.niche ?? null, title: sb?.meta?.title ?? slug, file: f, path: `${root}/${slug}/${f}`,
        archived: root.startsWith("archive"), used: f === used, mtime: mtime(`${root}/${slug}/${f}`),
      })));
  }).sort((a, b) => (a.slug === b.slug ? Number(b.used) - Number(a.used) || b.mtime - a.mtime : a.slug.localeCompare(b.slug)));
}
export function testRenders() {
  return listDir("out/experiments", isFile).filter((f) => f.endsWith(".mp4")).map((f) => ({ path: `out/experiments/${f}`, mtime: mtime(`out/experiments/${f}`) }));
}
export { toRel, basename };

// ---------- sound effects (owner, 2026-12-14: the Sounds panel under the Preview card) ----------
export const SFX_DIR = "renderer/public/sfx";
const SFX_CAND = "sfx-sources/candidates";
/** The library (renderer/public/sfx/catalog.json): id, bed or one-shot, what it is, recorded or made in code. */
export function sfxLibrary() {
  const c = readJsonSafe(`${SFX_DIR}/catalog.json`)?.sounds ?? {};
  return Object.entries(c).map(([id, e]) => ({
    id, loop: !!e.loop, seconds: e.seconds, what: e.what, use: e.use ?? "", recorded: !!e.recorded, license: e.license ?? "",
    file: `renderer/public/${e.file}`, mtime: exists(`renderer/public/${e.file}`) ? mtime(`renderer/public/${e.file}`) : null,
  }));
}
/** The base sound a per-video variant was adopted for (war-horn-2 -> war-horn). */
export const sfxBase = (id) => String(id).replace(/-\d+$/, "");
/** Recorded candidates (sfx-sources/candidates/<target>/, prep_candidates.py), CC0 or public domain only, by target. */
export function sfxCandidates() {
  const out = {};
  if (!exists(SFX_CAND)) return out;
  for (const t of listDir(SFX_CAND)) {
    for (const f of listDir(`${SFX_CAND}/${t}`).filter((x) => x.endsWith(".json"))) {
      const r = readJsonSafe(`${SFX_CAND}/${t}/${f}`);
      const s = r?.source;
      if (!r?.candidate || !exists(r.candidate) || !["cc0", "pd"].includes(s?.licence)) continue;
      (out[t] ??= []).push({ path: r.candidate, kind: r.kind, seconds: r.seconds, title: String(s.title ?? "").replace(/^(File:|Freesound \d+: )/, ""),
        author: s.author ?? null, page: s.page ?? null, licence: s.licenceName ?? s.licence });
    }
  }
  return out;
}
/** Everything the Sounds panel shows: the voiced storyboard's scenes and cues, the library, the preview's sound track. */
export function sfxPanel(slug, nicheCfg) {
  const v = readJsonSafe(voicedRel(slug));
  if (!v) return null;
  let t = 0;
  const scenes = v.scenes.map((s) => {
    const d = Number(s.durationSec ?? 0);
    const r = { id: s.id, start: Math.round(t * 100) / 100, durationSec: d, narration: s.narration ?? "",
      picture: !s.clip && ["painting", "clip"].includes(s.visual?.type), sfx: s.visual?.sfx ?? [] };
    t += d;
    return r;
  });
  const info = previewInfo(slug);
  const stem = info?.sfxSplit && info.sfx?.stem && exists(info.sfx.stem) ? { path: info.sfx.stem, mtime: mtime(info.sfx.stem), ref: info.sfx.ref ?? 1 } : null;
  return {
    auto: !!nicheCfg?.sfx?.auto, level: v.audio?.sfxVolume ?? 1, scenes, library: sfxLibrary(), candidates: sfxCandidates(),
    split: !!info?.sfxSplit, stem, stemCurrent: !!info?.sfxSplit && info.sfx?.hash === sfxHashOf(v),
  };
}
