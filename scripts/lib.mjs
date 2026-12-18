// Shared helpers for the check scripts. No dependencies beyond ajv (from renderer/).
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const requireFromRenderer = createRequire(join(ROOT, "renderer/package.json"));

export function loadAjv() {
  try {
    const Ajv = requireFromRenderer("ajv");
    return new Ajv({ allErrors: true, strict: false });
  } catch {
    console.error("ajv not found. Run `npm install` inside renderer/ first.");
    process.exit(1);
  }
}

export const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

export function schemaErrors(schemaFile, data) {
  const ajv = loadAjv();
  const schema = readJson(join(ROOT, "schema", schemaFile));
  return ajv.validate(schema, data) ? [] : ajv.errors.map((e) => `${e.instancePath || "/"} ${e.message}`);
}

export function loadNiche(name) {
  const file = join(ROOT, "niches", name, "config.json");
  if (!existsSync(file)) return { error: `niches/${name}/config.json not found` };
  let cfg;
  try { cfg = readJson(file); } catch (e) { return { error: `niches/${name}/config.json is not valid JSON: ${e.message}` }; }
  const errs = schemaErrors("niche-config.schema.json", cfg);
  if (errs.length) return { error: `niches/${name}/config.json: ${errs.join("; ")}` };
  const f = cfg.format;
  cfg.format = {
    wordsPerSecond: 3.6, maxHookWords: 12, maxOnScreenWords: 8, maxSentenceWords: 22,
    visualTypes: ["text", "stat", "bars", "image", "figure", "scene"], ...f,
  };
  cfg.language = { bannedPhrases: [], blockedTopics: [], ...(cfg.language || {}) };
  return { cfg };
}

/**
 * The niche config as a video made before the niche's current rules sees it (owner, 2026-12-12: lore and ramayan
 * moved to the slavic story format; old videos keep the rules they were made under): format.legacy's values over
 * the format, and the old intro/outro (legacyBookends) as bookends. A config without them is returned as it is.
 */
export function legacyView(cfg) {
  if (!cfg) return cfg;
  const out = structuredClone(cfg);
  if (out.format?.legacy) out.format = { ...out.format, ...out.format.legacy };
  if (!out.bookends && out.legacyBookends) out.bookends = out.legacyBookends;
  return out;
}

/** The format for one video: format.videoLimits[slug] (older videos' own length limits, owner 2026-12-14, and camera, owner 2026-12-15) over it. */
export function videoFormat(F, slug) {
  const v = F?.videoLimits?.[slug];
  if (!v) return F;
  const { note, ...lim } = v;
  return { ...F, ...lim };
}

/**
 * Pipeline v3.1, the retention rules (owner, 2026-12-16; docs/prd-retention-v3.1.md): the video's retention settings
 * ({ targetSec, maxHookWords, longCut }) or null for a video made before them (videoLimits[slug].retention: null,
 * format.legacy). F is the video's format (videoFormat(cfg.format, slug), or a legacyView's format).
 */
export const retentionOf = (F) => F?.retention ?? null;

/** The longest measured length a v3.1 video may have before art: targetSec + 5, or longCut.maxSec for a long cut. */
// toleranceSec (owner, 2026-12-16): the measured voice may run a few seconds past the cap before art is refused.
export const lengthCapSec = (R, long = false) => (long && R?.longCut ? R.longCut.maxSec : (R?.targetSec ?? 50) + 5) + (R?.toleranceSec ?? 0);

/**
 * The script's Notes lines the retention checks read ("Key: value", one per line): Re-hook, Reversal, Send, Cut, Loop.
 * Values in quotation marks lose them ("Send: \"...\"" -> ...); Reversal accepts "¶6", "6" or "paragraph 6".
 */
export function notesKeys(notes) {
  const out = {};
  for (const line of String(notes ?? "").split(/\r?\n/)) {
    const m = line.replace(/^\s*[-*]\s*/, "").match(/^(Re-hook|Reversal|Send|Cut|Loop)\s*:\s*(.+)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = fixQuotes(m[2]).trim();
    out[key] = val.replace(/^"(.*)"$/, "$1").trim();
  }
  if (out.reversal) { const n = out.reversal.match(/(\d+)/); out.reversalAt = n ? parseInt(n[1], 10) : null; }
  out.long = /^long\b/i.test(out.cut ?? "");
  return out;
}

/** Whether `needle` (a quoted line from the Notes) is in `text`, ignoring case and punctuation. */
export const containsLine = (text, needle) => !!needle && normalizeForQuote(text).includes(normalizeForQuote(needle));

/**
 * The on-screen hook (v3.1, owner 2026-12-16): 3-6 words, shown on the first frame for about 3 s, a paradox, not the
 * title, not the spoken hook again, and a label in every other way (no sources). [{ level, msg }].
 */
export const HOOK_TEXT_WORDS = [3, 6];
export function hookTextProblems(text, { spokenHook = "", title = "" } = {}) {
  const out = [];
  const t = fixQuotes(String(text ?? "")).trim();
  if (!t) return [{ level: "error", msg: "no screen hook: write 3-6 words for the first frame (a paradox, not the title)" }];
  const n = wordCount(t);
  if (n < HOOK_TEXT_WORDS[0] || n > HOOK_TEXT_WORDS[1]) out.push({ level: "error", msg: `screen hook "${t}" is ${n} word(s); it holds ${HOOK_TEXT_WORDS[0]}-${HOOK_TEXT_WORDS[1]}` });
  if (SOURCE_TERMS.test(t) || CITATION.test(t)) out.push({ level: "error", msg: `screen hook "${t}" looks like a source; sources go in the description, never on screen` });
  if (title && normalizeForQuote(t) === normalizeForQuote(title)) out.push({ level: "error", msg: `screen hook "${t}" is the title; it is a 3-6 word paradox, not the title` });
  const sw = words(spokenHook), hw = words(t);
  for (let i = 0; i + 3 <= hw.length; i++) {
    const run = hw.slice(i, i + 3).join(" ");
    if (sw.join(" ").includes(run)) { out.push({ level: "error", msg: `screen hook "${t}" repeats the spoken hook ("${run}"); the screen and the voice say different words at the same moment` }); break; }
  }
  return out;
}

// Past-tense heuristic for the present-tense rule (v3.1): the share of verbs-looking words in the past tense.
const PAST_IRREGULAR = new Set("was were had did said went came saw took made gave knew thought told found left felt became began brought held kept stood ran fell rose sent spoke struck threw wept won wore broke chose drove flew forgot froze grew hid lay led lost meant met paid rode rang sang sank sat slept slew sought sold swore swam tore understood woke wrote bore bound built burnt caught dug drew drank ate fought fled hung heard hurt knelt lit".split(" "));
const PRESENT_COMMON = new Set("is are has does says goes comes sees takes makes gives knows thinks tells finds leaves feels becomes begins brings holds keeps stands runs falls rises sends speaks strikes throws weeps wins wears breaks chooses drives flies forgets freezes grows hides lies leads loses means meets pays rides rings sings sinks sits sleeps slays seeks sells swears swims tears understands wakes writes bears binds builds burns catches digs draws drinks eats fights flees hangs hears hurts kneels lights".split(" "));
export function pastTenseShare(text) {
  let past = 0, present = 0;
  for (const w of words(text)) {
    if (PAST_IRREGULAR.has(w) || (/^[a-z]{4,}ed$/.test(w) && !/(?:need|feed|seed|speed|breed|bleed|proceed|exceed|succeed|bed|red|shed)$/.test(w))) past++;
    else if (PRESENT_COMMON.has(w)) present++;
  }
  return past + present ? past / (past + present) : 0;
}

/**
 * Whether a storyboard belongs to a video made before its niche's current rules: its script has hook options
 * (pre-v3.0), or it has no script and no v3.0 fact sheet (an old test or a long-dossier video).
 */
export function isLegacyStoryboard(niche, slug) {
  const sc = join(ROOT, "ideas", niche, `${slug}.script.md`);
  if (existsSync(sc)) return isLegacyScript(parseScript(sc));
  const ds = join(ROOT, "ideas", niche, `${slug}.sources.md`);
  return !(existsSync(ds) && parseDossier(ds).factSheet);
}

// ---------- text helpers ----------
export const fixQuotes = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
export const words = (text) =>
  fixQuotes(text).toLowerCase().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}'%$&+]/gu, "")).filter(Boolean);
export const wordCount = (text) => words(text).length;
export const sentences = (text) => fixQuotes(text).split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);

export const PAUSE_PER_SCENE = 0.45; // lead-in + tail that make_voice.py adds to every scene

// ---------- names and pronunciation (same rules as scripts/voice/lexicon.py) ----------
// Proper names: capitalised words inside a sentence, plus sentence-opening words that are
// also capitalised mid-sentence elsewhere. Possessives dropped.
export function namesIn(text) {
  const t = fixQuotes(text);
  const found = [], mid = new Set(), starts = [];
  for (const sent of t.split(/(?<=[.!?])\s+/)) {
    const toks = [...sent.matchAll(/[A-Za-z][\w'-]*/g)].map((m) => m[0].replace(/'s$/, ""));
    toks.forEach((w, i) => {
      if (!/^[A-Z]/.test(w) || w === "I") return;
      if (i > 0) { mid.add(w); if (!found.includes(w)) found.push(w); } else starts.push(w);
    });
  }
  for (const w of starts) if (mid.has(w) && !found.includes(w)) found.push(w);
  return found;
}

// Whole word, any case, like lexicon.py's _pattern (a possessive 's still matches).
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordPattern = (w) => new RegExp("(?<![\\w-])" + escapeRe(w) + "(?![\\w-])", "i");
export const textHasWord = (text, w) => wordPattern(w).test(fixQuotes(text));

// Names the owner added by hand on Studio's Names card (the scanner missed them: lower-case words,
// a name only at the start of sentences). Kept in ideas/<niche>/<slug>.names-added.json as
// { "added": [{ word, say? }] }, a file only Studio writes (not the Claude web check's names.json).
// Only the ones still in the narration count.
export const addedNamesFile = (niche, slug) => `ideas/${niche}/${slug}.names-added.json`;
export function addedNames(niche, slug, text = null) {
  const p = join(ROOT, addedNamesFile(niche, slug));
  let added = [];
  try { added = existsSync(p) ? (readJson(p).added ?? []) : []; } catch { added = []; }
  const words = (Array.isArray(added) ? added : []).map((a) => (typeof a === "string" ? a : a?.word)).filter((w) => typeof w === "string" && w.trim());
  return text == null ? words : words.filter((w) => textHasWord(text, w));
}

// Every name in a narration: the scanner's plus the ones the owner added for this video.
export function allNames(text, niche, slug) {
  const found = namesIn(text);
  const seen = new Set(found.map((w) => w.toLowerCase()));
  for (const w of slug ? addedNames(niche, slug, text) : []) if (!seen.has(w.toLowerCase())) { seen.add(w.toLowerCase()); found.push(w); }
  return found;
}

// Names the owner has not checked yet (no "approved" or "as-written" entry in the niche's
// pronunciations.json). Check them with /pronounce before the voice step. With a slug, the
// names the owner added by hand for that video count too.
export function uncheckedNames(text, niche, slug = null) {
  const p = join(ROOT, "niches", niche, "pronunciations.json");
  const words = existsSync(p) ? (readJson(p).words ?? {}) : {};
  const done = new Set(Object.entries(words).filter(([, e]) => ["approved", "as-written"].includes(e?.status)).map(([k]) => k.toLowerCase()));
  return allNames(text, niche, slug).filter((n) => !done.has(n.toLowerCase()));
}

// ---------- intro / outro clips ----------
export function wavSeconds(path) {
  const b = readFileSync(path);
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") throw new Error(`${path} is not a WAV file`);
  let off = 12, byteRate = 0;
  while (off + 8 <= b.length) {
    const id = b.toString("ascii", off, off + 4), size = b.readUInt32LE(off + 4);
    if (id === "fmt ") byteRate = b.readUInt32LE(off + 16);
    if (id === "data" && byteRate) return size / byteRate;
    off += 8 + size + (size % 2);
  }
  throw new Error(`${path}: no audio data found`);
}

// Length of an MP4 from its movie header (mvhd box).
export function mp4Seconds(path) {
  const b = readFileSync(path);
  const p = b.indexOf("mvhd");
  if (p < 4) throw new Error(`${path}: no MP4 header found`);
  const v1 = b[p + 4] === 1;
  const scale = b.readUInt32BE(p + (v1 ? 24 : 16));
  const dur = v1 ? Number(b.readBigUInt64BE(p + 28)) : b.readUInt32BE(p + 20);
  return dur / scale;
}

// Keyframes of an MP4's video track, from its sample tables (stsz = frame count, stss = keyframes;
// no stss means every frame is a keyframe). Remotion reads overlay videos frame by frame from
// many tabs at once; a clip with one keyframe at the start makes that fail at random with
// "No frame found at position". Fix such clips with scripts/video/make_seekable.mjs.
export function mp4Keyframes(path) {
  const b = readFileSync(path);
  const boxes = (start, end) => {
    const out = [];
    for (let o = start; o + 8 <= end;) {
      let size = b.readUInt32BE(o), hdr = 8;
      const type = b.toString("ascii", o + 4, o + 8);
      if (size === 1) { size = Number(b.readBigUInt64BE(o + 8)); hdr = 16; } else if (size === 0) size = end - o;
      if (size < hdr) break;
      out.push({ type, start: o + hdr, end: o + size });
      o += size;
    }
    return out;
  };
  const find = (list, t) => list.find((x) => x.type === t);
  const moov = find(boxes(0, b.length), "moov");
  if (!moov) throw new Error(`${path}: no MP4 movie header`);
  for (const trak of boxes(moov.start, moov.end).filter((x) => x.type === "trak")) {
    const mdia = find(boxes(trak.start, trak.end), "mdia");
    if (!mdia) continue;
    const mb = boxes(mdia.start, mdia.end);
    const hdlr = find(mb, "hdlr");
    if (!hdlr || b.toString("ascii", hdlr.start + 8, hdlr.start + 12) !== "vide") continue;
    const minf = find(mb, "minf");
    const stbl = minf && find(boxes(minf.start, minf.end), "stbl");
    if (!stbl) continue;
    const sb = boxes(stbl.start, stbl.end);
    const stsz = find(sb, "stsz");
    const frames = stsz ? b.readUInt32BE(stsz.start + 8) : 0;
    const stss = find(sb, "stss");
    if (!stss) return { frames, keyframes: frames, maxGap: 1 };
    const n = b.readUInt32BE(stss.start + 4);
    const ks = Array.from({ length: n }, (_, i) => b.readUInt32BE(stss.start + 8 + 4 * i));
    let maxGap = 0;
    ks.forEach((k, i) => { maxGap = Math.max(maxGap, (i + 1 < ks.length ? ks[i + 1] : frames + 1) - k); });
    return { frames, keyframes: n, maxGap };
  }
  throw new Error(`${path}: no video track`);
}
/** Problem text if an overlay video can't be read reliably by the renderer, else null. */
export function seekProblem(path) {
  const k = mp4Keyframes(path);
  if (k.maxGap <= 1) return null;
  return `only ${k.keyframes} keyframe${k.keyframes === 1 ? "" : "s"} in ${k.frames} frames; the renderer can fail on it ("No frame found at position")`;
}

// Seconds the niche's intro + outro add to every video, or 0. Clips are stored trimmed to
// speech, so this is close to what make_voice.py plays. The intro video runs on under the hook,
// so it adds nothing; the outro scene lasts at least as long as its video.
export function bookendSeconds(cfg) {
  let s = 0;
  const be = cfg.bookends ?? {};
  const has = (f) => f && existsSync(join(ROOT, f));
  if (be.intro && has(be.intro.file)) s += wavSeconds(join(ROOT, be.intro.file)) + (be.intro.pauseAfterSec ?? 0.5);
  if (be.outro && has(be.outro.file)) {
    const voice = wavSeconds(join(ROOT, be.outro.file)) + 0.3; // + make_voice.py's tail
    const video = has(be.outro.video) ? mp4Seconds(join(ROOT, be.outro.video)) : 0;
    s += (be.outro.pauseBeforeSec ?? 0.5) + Math.max(voice, video);
  }
  return s;
}
export function estimateSeconds(text, wps, scenes) {
  const n = wordCount(text);
  const sceneCount = scenes ?? Math.max(1, Math.round(n / 9));
  return n / wps + sceneCount * PAUSE_PER_SCENE;
}

/** A painting or clip visual that is planned (visual.plan) but has no file yet. */
export const isPlaceholder = (v) => (v?.type === "painting" || v?.type === "clip") && !v.src;

/**
 * The pictures a storyboard plans (visual.plan), in order of first appearance. Scenes with the same
 * plan id share one painting (art/videos/<slug>/scene-<id>.png). `runs` are the stretches of
 * consecutive scenes it covers; `conflicts` lists scenes whose brief or figures differ for the same id.
 */
export function planOf(sb) {
  const map = new Map();
  let prevId = null;
  for (const s of sb?.scenes ?? []) {
    const v = s.visual, p = v?.plan;
    if (!p || (v.type !== "painting" && v.type !== "clip")) { prevId = null; continue; }
    let e = map.get(p.id);
    const figures = p.figures ?? [];
    if (!e) {
      e = { id: p.id, brief: p.brief, figures, wear: p.wear ?? {}, animate: p.animate ?? null, setting: p.setting ?? null, clip: false, scenes: [], seconds: 0, runs: [], placeholders: 0, srcs: [], conflicts: [] };
      map.set(p.id, e);
    } else if (e.brief !== p.brief || JSON.stringify(e.figures) !== JSON.stringify(figures) || JSON.stringify(e.wear) !== JSON.stringify(p.wear ?? {})) e.conflicts.push(s.id);
    if (p.clip) e.clip = true;
    e.scenes.push(s.id);
    e.seconds += s.durationSec || 0;
    if (prevId === p.id) e.runs[e.runs.length - 1] += s.durationSec || 0; else e.runs.push(s.durationSec || 0);
    prevId = p.id;
    if (!v.src) e.placeholders++; else if (!e.srcs.includes(v.src)) e.srcs.push(v.src);
  }
  return [...map.values()];
}

/**
 * Camera-led takes (owner, 2026-12-16): the video's take settings, or null when its clips are one per painting.
 * Takes apply only to one-take videos whose format has `takes` (a video made before keeps `takes: null` in
 * format.videoLimits). F is the video's format (videoFormat(cfg.format, slug)).
 */
export function takesOf(F) {
  if (F?.camera !== "one-take" || !F?.takes) return null;
  return { model: "vivix-w1", mode: "element2video", resolution: "720p", paintings: 2, seconds: 15, credits: 90, ...F.takes };
}

/**
 * The plan's paintings grouped into takes, in order: each take covers `paintings` plan ids (the last one may
 * cover fewer) and lands on the first painting of the next take (the last take on painting 1: the loop).
 * The take's clip is named after its first painting: clip-scene-<first id>.mp4.
 */
export function takeGroups(plan, T) {
  if (!T || !plan?.length) return [];
  const per = Math.max(1, T.paintings ?? 2);
  const out = [];
  for (let i = 0; i < plan.length; i += per) out.push({ ids: plan.slice(i, i + per).map((p) => p.id) });
  out.forEach((g, k) => {
    g.first = g.ids[0];
    g.lands = (out[k + 1] ?? out[0]).ids[0];
    g.loop = k === out.length - 1;
    g.name = `clip-scene-${g.first}`;
  });
  return out;
}

/**
 * What a hand-over looks like to the viewer (owner, 2026-12-17: no two transitions in a row alike), from a plan
 * item's transition and bridge: "eye push" (a push into a face or eyes), "light" (a glow, flare, flash or glare
 * fills the frame), "fire", "water", "wind" (smoke, dust, cloud, snow), or the bridge kind (swing, cloth, shape).
 * Null when the item has neither.
 */
export function transitionLook(p) {
  const b = p?.bridge, t = p?.transition;
  const from = String(b?.from ?? "").toLowerCase();
  if (b?.kind === "face" || t === "push-eye" || /\beyes?\b/.test(from)) return "eye push";
  if (!b?.kind) return null;
  if ((b.kind === "element" || b.kind === "shape") && /glow|flare|glare|flash|blaz|white-hot|\blight\b/.test(from)) return "light";
  if (b.kind === "element") {
    if (/flame|fire|ember|spark/.test(from)) return "fire";
    if (/wave|water|sea|flood|spray|foam|river/.test(from)) return "water";
    if (/wind|gust|smoke|dust|cloud|snow|mist|ash|fog/.test(from)) return "wind";
  }
  return b.kind;
}

/** A character's folder name under art/characters/ ("Athena" -> "athena"). */
export const characterFolder = (name) => String(name).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A character's wardrobe (art/characters/<name>/wardrobe/wardrobe.json), or null when there is none. */
export function wardrobeOf(name) {
  const f = join(ROOT, "art", "characters", characterFolder(name), "wardrobe", "wardrobe.json");
  if (!existsSync(f)) return null;
  try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; }
}

/**
 * The shared wardrobe library (owner, 2026-12-17; art/README.md "Wardrobe library"): art/wardrobes/<mythology>/
 * catalog.json. A plan's wear names a library item as "<mythology>/<id>"; a bare id is the figure's own wardrobe item.
 */
export const isLibraryRef = (item) => /^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*$/.test(String(item));
const libCatalogs = new Map();
export function libraryCatalog(mythology) {
  // cached by the file's change time, so a long-running Studio sees items added later
  const f = join(ROOT, "art", "wardrobes", mythology, "catalog.json");
  const t = existsSync(f) ? statSync(f).mtimeMs : 0;
  const hit = libCatalogs.get(mythology);
  if (hit && hit.t === t) return hit.cat;
  let cat = null;
  try { cat = t ? JSON.parse(readFileSync(f, "utf8")) : null; } catch { cat = null; }
  libCatalogs.set(mythology, { t, cat });
  return cat;
}
/** A library item by its ref, with its image paths from the project root (a pair has two), or null. */
export function libraryItem(ref) {
  if (!isLibraryRef(ref)) return null;
  const [m, id] = ref.split("/");
  const it = libraryCatalog(m)?.items?.[id];
  return it ? { ref, mythology: m, id, ...it, paths: it.files.map((f) => `art/wardrobes/${m}/${f}`) } : null;
}
/** Library refs in a plan's wear that are not in the library: [{ plan, figure, ref }]. */
export function missingLibraryItems(plan) {
  const out = [];
  for (const p of plan) for (const [figure, items] of Object.entries(p.wear ?? {}))
    for (const ref of items) if (isLibraryRef(ref) && !libraryItem(ref)) out.push({ plan: p.id, figure, ref });
  return out;
}

/** Wardrobe items a plan asks for that don't exist yet: [{ figure, folder, item, wardrobe: bool }]. Library refs never
 * count here (they come from art/wardrobes/; a missing one is a plan error, missingLibraryItems). */
export function itemsToMake(plan) {
  const out = [];
  const seen = new Set();
  for (const p of plan) for (const [figure, items] of Object.entries(p.wear ?? {})) {
    const w = wardrobeOf(figure);
    for (const item of items) {
      if (isLibraryRef(item)) continue;
      const key = `${characterFolder(figure)}/${item}`;
      if (seen.has(key) || w?.items?.[item]) continue;
      seen.add(key);
      out.push({ figure, folder: characterFolder(figure), item, wardrobe: !!w });
    }
  }
  return out;
}

export function findPhrases(text, phrases) {
  const t = " " + words(text).join(" ") + " ";
  return phrases.filter((p) => t.includes(" " + words(p).join(" ") + " "));
}

const CLAIM = /\d|\b(percent|million|billion|trillion|thousand|study|studies|research|researchers|scientists|according|survey|statistic|statistics|proven|data shows)\b/i;
export const hasClaim = (text) => CLAIM.test(text);

// ---------- script files ----------
/** One ending option: "[Mirror] In his youth..." -> { shape: "Mirror", text: "In his youth..." }. */
export function parseEnding(item) {
  const m = String(item).match(/^\[([^\]]+)\]\s*(.*)$/);
  return m ? { shape: m[1].trim(), text: m[2].trim() } : { shape: "", text: String(item).trim() };
}

// ideas/<niche>/<slug>.script.md with sections: Hooks, Chosen hook, [Endings, Chosen ending,] Narration, Sources, Status
export function parseScript(path) {
  const md = fixQuotes(readFileSync(path, "utf8"));
  const sections = {};
  let title = "";
  let current = null;
  for (const line of md.split(/\r?\n/)) {
    const h1 = line.match(/^#\s+(.+)/);
    const h2 = line.match(/^##\s+(.+)/);
    if (h2) { current = h2[1].trim().toLowerCase(); sections[current] = []; continue; }
    if (h1 && !title) { title = h1[1].trim(); continue; }
    if (current) sections[current].push(line);
  }
  const body = (k) => (sections[k] || []).join("\n").trim();
  const listItems = (k) =>
    (sections[k] || []).map((l) => l.match(/^\s*(?:\d+[.)]|[-*])\s+(.*)/)).filter(Boolean).map((m) => m[1].trim());
  const nicheDir = basename(dirname(resolve(path)));
  return {
    title,
    has: (k) => k in sections,
    hooks: listItems("hooks"),
    chosen: parseInt(body("chosen hook"), 10),
    // Ending options (niches whose config lists format.endingShapes; ramayan, owner 2026-12-01):
    // "1. [Mirror] <the spoken line(s)>"; the owner picks one, the narration ends with it word for word
    endings: listItems("endings").map(parseEnding),
    chosenEnding: parseInt(body("chosen ending"), 10),
    narration: body("narration").replace(/\s+/g, " ").trim(),
    // v3.0 (2026-12-08): the 10-beat format. Each beat is one paragraph of ## Narration (blank-line separated).
    beats: body("narration").split(/\n\s*\n/).map((p) => p.replace(/^\s*>\s?/gm, "").replace(/\s+/g, " ").trim()).filter(Boolean),
    // ## Titles: "1. [Claim] ...", "2. [Character] ...", "3. [Question] ..."
    titles: listItems("titles").map((t) => { const m = t.match(/^\[([^\]]+)\]\s*(.*)$/); return m ? { kind: m[1].trim(), text: m[2].trim() } : { kind: "", text: t }; }),
    // ## Quote: the quote line(s) with their [S#] citation, or "no-quote-survives" (Mokosh rule)
    quote: body("quote"),
    // v3.1 (owner, 2026-12-16): the 3-6 words on the first frame, and the Notes keys (Re-hook, Reversal, Send, Cut, Loop)
    screenHook: body("screen hook").replace(/^\s*[-*]\s*/, "").replace(/^"(.*)"$/, "$1").trim(),
    notes: body("notes"),
    sources: listItems("sources").filter((s) => !/^none\b/i.test(s)),
    status: body("status").toLowerCase().split(/\s/)[0] || "",
    niche: nicheDir,
    slug: basename(path).replace(/\.script\.md$/, ""),
  };
}

/**
 * A script made before v3.0 (2026-12-08): it has hook options (## Hooks / ## Chosen hook). Those videos keep the
 * rules they were made under (owner, 2026-12-08: v3.0 is for new videos only); check-script runs the old checks.
 */
export const isLegacyScript = (s) => s.has("hooks") || s.has("chosen hook");

// ---------- the source library (sources/: public-domain primary texts, searched locally) ----------
export const SOURCES = join(ROOT, "sources");
export function loadCatalog() {
  const f = join(SOURCES, "catalog.json");
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).works ?? [] : [];
}
/** One work's passages ([{ref, text}], in order), or null when it is not downloaded. */
export function readPassages(id) {
  const f = join(SOURCES, id, "passages.jsonl");
  if (!existsSync(f)) return null;
  return readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}
/** Compare refs part by part as numbers ("6.98" < "6.216"; "1.9.28" < "1.10.1"). */
export function compareRef(a, b) {
  const pa = String(a).split("."), pb = String(b).split(".");
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = parseInt(pa[i] ?? "0", 10), y = parseInt(pb[i] ?? "0", 10);
    if (x !== y) return x - y;
  }
  return 0;
}
/** Index of the passage holding a ref: the exact one (also "33b", "0p"), else the last passage that starts before it. */
export function refIndex(passages, ref) {
  const exact = passages.findIndex((p) => p.ref === ref);
  if (exact >= 0) return exact;
  let best = -1;
  for (let i = 0; i < passages.length; i++) {
    const c = compareRef(passages[i].ref, ref);
    if (c === 0) return i;
    if (c < 0) best = i; else if (best >= 0) break;
  }
  return best;
}
/**
 * Text for comparing quotes: lower case, no accents (Kumbhakarṇa = Kumbhakarna), plain quotes, no punctuation or dashes, single spaces.
 * Only Latin accents are dropped (U+0300-036F). Devanagari vowel signs and the virama are marks too, but they are letters'
 * spelling, so a Sanskrit verse is compared letter for letter (the dandas । ॥ are punctuation and ignored).
 */
export const normalizeForQuote = (t) => fixQuotes(String(t)).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[—–-]+/g, " ").replace(/[^\p{L}\p{M}\p{N}\s']/gu, " ").replace(/'/g, "").replace(/\s+/g, " ").trim();

// ---------- lore dossiers ----------
// ideas/<niche>/<slug>.sources.md, written by /research before the script: Sources ([S1] ...), The story,
// Versions that disagree, What people believe vs what the sources say, Characters, Not in the sources, Status.
export const dossierPathFor = (scriptOrIdeaPath) => scriptOrIdeaPath.replace(/(\.script)?\.md$/, ".sources.md");

/** Parse a lore dossier. `hash` covers everything but the Status section (approval does not change it). */
export function parseDossier(path) {
  const md = fixQuotes(readFileSync(path, "utf8"));
  const sections = {};
  let title = "";
  let current = null;
  const kept = [];
  for (const line of md.split(/\r?\n/)) {
    const h1 = line.match(/^#\s+(.+)/);
    const h2 = line.match(/^##\s+(.+)/);
    if (h2) current = h2[1].trim().toLowerCase();
    if (current !== "status") kept.push(line.replace(/\s+$/, ""));
    if (h2) { sections[current] = []; continue; }
    if (h1 && !title) { title = h1[1].trim(); continue; }
    if (current) sections[current].push(line);
  }
  const items = (k) => (sections[k] || []).map((l) => l.match(/^\s*(?:\d+[.)]|[-*])\s+(.*)/)).filter(Boolean).map((m) => m[1].trim());
  const sources = items("sources").map((s) => {
    const m = s.match(/^\[(S\d+)\]\s*(.*)$/);
    // "(library: ovid-met-more)" marks a source read from the local library (sources/), whose quotes are checked
    const library = (s.match(/\(library:\s*([a-z0-9-]+)\)/) ?? [])[1] ?? null;
    return m ? { id: m[1], text: m[2], url: (m[2].match(/https?:\/\/\S+/) ?? [null])[0]?.replace(/[).,;]+$/, "") ?? null, library } : { id: null, text: s, url: null, library };
  });
  const cited = (lines) => [...new Set(lines.flatMap((l) => [...l.matchAll(/\[(S\d+)[^\]]*\]/g)].map((m) => m[1])))];
  const story = items("the story");
  return {
    title,
    has: (k) => k in sections,
    sections: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.join("\n").trim()])),
    sources,
    ids: sources.map((s) => s.id).filter(Boolean),
    story,
    // optional "## The verse" (niches whose niche.md asks for it): the original-language verse for the kit
    verse: items("the verse"),
    // v3.0 (2026-12-08): the 1-page fact sheet (## The story, ## Sources, ## What survives vs reconstruction,
    // ## The quote, ## Hook candidate, ## Characters). Older videos keep the long dossier shape.
    factSheet: "the quote" in sections || "what survives vs reconstruction" in sections,
    quote: items("the quote"),
    survives: items("what survives vs reconstruction"),
    hookCandidate: (sections["hook candidate"] || []).join("\n").trim(),
    characters: items("characters"),
    storyCites: cited(story),
    status: (sections.status || []).join("\n").trim().toLowerCase().split(/\s/)[0] || "",
    hash: "sha1:" + createHash("sha1").update(kept.join("\n").trim()).digest("hex"),
  };
}

/** The [S#] ids a script's Sources line cites ("- <claim> — [S1 6.5-23] Ovid ..."). */
export const citedIds = (line) => [...new Set([...String(line).matchAll(/\[(S\d+)[^\]]*\]/g)].map((m) => m[1]))];

export function report(label, errors, warnings, okLine) {
  for (const w of warnings) console.log(`WARN  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  if (errors.length) { console.log(`\n${label}: ${errors.length} error(s). Fix before continuing.`); process.exit(1); }
  console.log(`\nOK  ${okLine}${warnings.length ? `, ${warnings.length} warning(s)` : ""}`);
}

// ---------- on-screen labels (owner, 2026-12-11 length; 2026-12-12 rules) ----------
// A label is a one-row chapter tag (title, optional caption) shown ~3 s: a name, a place, a time or the moment.
// Never a source (book, author, chronicle, scholar, verse number); no lists of more than two names; no sentences.
// A Sanskrit verse (Devanagari) has its own setting and is not a label. Used by validate-storyboard.mjs, the voice
// step's pre-check and Studio's scene editor, so a label is refused when it is typed, not at the render.
export const LABEL_MAX = { title: 18, caption: 30 };
const LABEL_TYPES = ["painting", "clip", "scene", "image", "figure"];
const SOURCE_TERMS = /\b(chronicles?|chronicler'?s?|chronica|scholars?'?s?|translat\w*|edition|manuscripts?|according to|the text|sources?|codex|folio|quoted|wrote|writes)\b/i;
const CITATION = /\b[IVXLC]+\.\d+\b|\b\d+\.\d+\b|\bPP?\.\s?\d+|§/i;
const ABBREV = /\b(MRS?|MS|ST|DR|MT|C)\.$/i;
export const isLabelScene = (s) => !s.clip && LABEL_TYPES.includes(s.visual?.type);
export const isDevanagari = (t) => /[ऀ-ॿ]/.test(t);

/**
 * Problems with one scene's title and caption: [{ level: "error"|"warn", field, msg }].
 * `sourceOnly`: words that appear in the fact sheet's Sources list but nowhere in the story (author and
 * translator names, book titles); a label using one is probably a citation (a warning: it may be a real name).
 */
export function labelProblems(visual, { sourceOnly = new Set() } = {}) {
  const out = [];
  const t = String(visual?.title ?? "").trim(), c = String(visual?.caption ?? "").trim();
  if (isDevanagari(t + c)) return out;
  for (const [field, text] of [["title", t], ["caption", c]]) {
    if (!text) continue;
    const max = LABEL_MAX[field];
    if (text.length > max) out.push({ level: "error", field, msg: `${field} "${text}" is ${text.length} characters; one row holds ${max}: ${field === "title" ? "shorten it (a name, place or time)" : "shorten it, or leave it out"}` });
    if (SOURCE_TERMS.test(text) || CITATION.test(text))
      out.push({ level: "error", field, msg: `${field} "${text}" looks like a source citation; sources go in the description, never on screen (a label is a name, place, time or moment)` });
    else {
      const hit = (text.match(/[A-Za-z][A-Za-z'-]{3,}/g) ?? []).find((w) => sourceOnly.has(w.toLowerCase().replace(/'s$/, "")));
      if (hit) out.push({ level: "warn", field, msg: `${field} "${text}": "${hit}" appears only in the fact sheet's Sources (an author or book?); a label is a name, place, time or moment, never a source` });
    }
    const items = text.split(/\s*(?:,|;|&|\bAND\b)\s*/i).filter(Boolean);
    if (items.length >= 3) out.push({ level: "error", field, msg: `${field} "${text}" lists ${items.length} things; at most two in a row (split them over title and caption, or name the one the picture shows)` });
    if (/[.!]$/.test(text) && !ABBREV.test(text) || /[.!?]\s+\S/.test(text.replace(/\b(MRS?|MS|ST|DR|MT|C)\.\s/gi, "")))
      out.push({ level: "warn", field, msg: `${field} "${text}" reads like a sentence; a label is a tag (no full stops)` });
  }
  return out;
}

/** Words in a fact sheet's Sources list that its story and the narration never use (author names, book titles). */
export function sourceOnlyWords(dossierPath, narration = "") {
  if (!dossierPath || !existsSync(dossierPath)) return new Set();
  const d = parseDossier(dossierPath);
  const story = `${d.title} ${d.story.join(" ")} ${(d.characters ?? []).join(" ")} ${narration}`.toLowerCase();
  const out = new Set();
  for (const s of d.sources) for (const w of String(s.text).replace(/https?:\/\/\S+/g, "").match(/\b[A-Z][A-Za-z'-]{3,}/g) ?? []) {
    const k = w.toLowerCase().replace(/'s$/, "");
    if (!story.includes(k)) out.add(k);
  }
  return out;
}

/** A video already uploaded keeps its labels (they only warn). */
export function isUploaded(niche, slug) {
  try {
    const st = join(ROOT, "ideas", niche ?? "", `${slug}.status.json`);
    return existsSync(st) && !!JSON.parse(readFileSync(st, "utf8")).uploaded;
  } catch { return false; }
}

/** Every label problem in a storyboard: [{ scene, level, field, msg }]; errors become warnings once uploaded. */
export function storyboardLabelProblems(sb) {
  const n = sb?.meta?.niche, slug = sb?.meta?.slug;
  const narration = (sb?.scenes ?? []).map((s) => s.narration ?? "").join(" ");
  const sourceOnly = n && slug ? sourceOnlyWords(join(ROOT, "ideas", n, `${slug}.sources.md`), narration) : new Set();
  const uploaded = n && slug ? isUploaded(n, slug) : false;
  return (sb?.scenes ?? []).filter(isLabelScene).flatMap((s) => labelProblems(s.visual, { sourceOnly })
    .map((p) => ({ scene: s.id, ...p, level: uploaded ? "warn" : p.level })));
}
