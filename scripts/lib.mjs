// Shared helpers for the check scripts. No dependencies beyond ajv (from renderer/).
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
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
 * The script's Notes lines the retention checks read ("Key: value", one per line): Re-hook, Reversal, Send, Cut, Loop;
 * and for The Epic Paradox (scripts/paradox.mjs) Epic, Hook type, Carry, Send to, Send mode.
 * Values in quotation marks lose them ("Send: \"...\"" -> ...); Reversal accepts "¶6", "6" or "paragraph 6".
 */
export function notesKeys(notes) {
  const out = {};
  for (const line of String(notes ?? "").split(/\r?\n/)) {
    const m = line.replace(/^\s*[-*]\s*/, "").match(/^(Re-hook|Reversal|Send to|Send mode|Send|Cut|Loop|Epic|Hook type|Carry)\s*:\s*(.+)$/i);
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
 * The Epic Paradox's sound limits (niche config sfx.maxPerScene and sfx.openingSec; owner, 2027-01-01): problems as
 * strings. A quick transition's whoosh counts for the scene it follows. sounds: the catalog's entries by id. A cue on a
 * word is timed from the captions, before the voice run from the word's place in the scene.
 */
export function sfxLimitProblems(sb, S, { hookType = "", sounds = {} } = {}) {
  const out = [], nw = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, ""), opening = [];
  let start = 0;
  for (const s of sb.scenes ?? []) {
    const cues = s.visual?.sfx ?? [], whoosh = (sb.transitions ?? []).find((t) => t.after === s.id && t.sfx), dur = s.durationSec || 0;
    const n = cues.length + (whoosh ? 1 : 0);
    if (S?.maxPerScene && n > S.maxPerScene) out.push(`scene ${s.id}: ${n} sounds (${[...cues.map((c) => c.sound), ...(whoosh ? [`${whoosh.sfx} on its transition`] : [])].join(", ")}); this niche has at most ${S.maxPerScene} a scene`);
    for (const c of cues) {
      let at = start + (c.at ?? 0);
      if (c.word) {
        const cap = (sb.captions ?? []).find((x) => x.start >= start - 0.05 && x.start < start + dur && nw(x.text) === nw(c.word));
        const ws = String(s.narration ?? "").split(/\s+/), k = ws.findIndex((w) => nw(w) === nw(c.word));
        at += cap ? cap.start - start : Math.max(0, k) / Math.max(1, ws.length) * dur;
      }
      if (S?.openingSec && at < S.openingSec) opening.push(c.sound);
    }
    if (whoosh && S?.openingSec && start + dur - (whoosh.sec ?? 0) < S.openingSec) opening.push(whoosh.sfx);
    start += dur;
  }
  if (opening.length && hookType.toLowerCase() !== "bodily") out.push(`${opening.join(", ")} in the first ${S.openingSec} s: only a bodily hook gets a sound there (this script's hook type is ${hookType || "not set"})`);
  else if (opening.length > 1) out.push(`${opening.join(", ")} in the first ${S.openingSec} s: one impact at most`);
  else if (opening.length && sounds[opening[0]]?.loop) out.push(`${opening[0]} in the first ${S.openingSec} s is a bed; only one impact (a one-shot) goes there`);
  return out;
}

/**
 * The on-screen hook (v3.1, owner 2026-12-16): 3-6 words, shown on the first frame for about 3 s, a paradox, not the
 * title, not the spoken hook again, and a label in every other way (no sources). [{ level, msg }].
 */
export const HOOK_TEXT_WORDS = [3, 6];
// lettering (theme.lettering, The Epic Paradox): one word is marked *LIKE THIS* and drawn in gold.
export function hookTextProblems(text, { spokenHook = "", title = "", lettering = null } = {}) {
  const out = [];
  const t = fixQuotes(String(text ?? "")).trim();
  if (!t) return [{ level: "error", msg: "no screen hook: write 3-6 words for the first frame (a paradox, not the title)" }];
  const n = wordCount(t);
  if (n < HOOK_TEXT_WORDS[0] || n > HOOK_TEXT_WORDS[1]) out.push({ level: "error", msg: `screen hook "${t}" is ${n} word(s); it holds ${HOOK_TEXT_WORDS[0]}-${HOOK_TEXT_WORDS[1]}` });
  if (SOURCE_TERMS.test(t) || CITATION.test(t)) out.push({ level: "error", msg: `screen hook "${t}" looks like a source; sources go in the description, never on screen` });
  if (title && normalizeForQuote(t) === normalizeForQuote(title)) out.push({ level: "error", msg: `screen hook "${t}" is the title; it is a 3-6 word paradox, not the title` });
  if (lettering && ((t.match(/\*/g) ?? []).length !== 2 || !/(^|\s)\*[^*\s]+\*(?=$|[\s.,!?])/.test(t))) out.push({ level: "error", msg: `screen hook "${t}": put exactly one word in stars, the noun drawn in gold (HE REFUSED THE *THRONE*)` });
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

/**
 * Pronunciations are shared by every niche (owner, 2026-12-19; the same rule as scripts/voice/lexicon.py load_shared):
 * the niche's own entries, plus every other niche's checked ones ("approved" or "as-written"). The niche's own entry
 * always wins; among other niches an approved respelling beats "as written", then the first niche alphabetically.
 * A borrowed entry carries `from`. `differs` lists the other niches that say a name another way (for the Library).
 */
const PRON_CHECKED = ["approved", "as-written"];
export const pronunciationNiches = () => readdirSync(join(ROOT, "niches"), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name).sort();
function ownPronunciations(niche) {
  const p = join(ROOT, "niches", niche, "pronunciations.json");
  try { return existsSync(p) ? (readJson(p).words ?? {}) : {}; } catch { return {}; }
}
export function sharedPronunciations(niche) {
  const own = ownPronunciations(niche);
  const out = { ...own };
  const have = new Set(Object.keys(own).map((k) => k.toLowerCase()));
  const picked = new Map();
  const all = new Map();   // lower word -> [{ niche, key, e }] of every niche's checked entries
  for (const other of pronunciationNiches()) {
    for (const [k, e] of Object.entries(other === niche ? own : ownPronunciations(other))) {
      if (!PRON_CHECKED.includes(e?.status)) continue;
      const lk = k.toLowerCase();
      if (!all.has(lk)) all.set(lk, []);
      all.get(lk).push({ niche: other, key: k, e });
      if (other === niche || have.has(lk)) continue;
      const cur = picked.get(lk);
      if (!cur || (cur.e.status !== "approved" && e.status === "approved")) picked.set(lk, { niche: other, key: k, e });
    }
  }
  for (const { niche: from, key, e } of picked.values()) out[key] = { ...e, from };
  const sayOf = (e) => (e.status === "as-written" ? "(as written)" : String(e.say ?? "").toLowerCase());
  for (const [key, e] of Object.entries(out)) {
    const others = (all.get(key.toLowerCase()) ?? []).filter((x) => x.niche !== (e.from ?? niche) && sayOf(x.e) !== sayOf(e));
    if (others.length) out[key] = { ...e, differs: others.map((x) => ({ niche: x.niche, say: x.e.say ?? null, status: x.e.status })) };
  }
  return out;
}

// Names the owner has not checked yet (no "approved" or "as-written" entry in the niche's
// pronunciations.json). Check them with /pronounce before the voice step. With a slug, the
// names the owner added by hand for that video count too.
export function uncheckedNames(text, niche, slug = null) {
  const words = sharedPronunciations(niche);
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
      e = { id: p.id, brief: p.brief, figures, wear: p.wear ?? {}, animate: p.animate ?? null, setting: p.setting ?? null, transition: p.transition ?? null, location: p.location ?? null, move: p.move ?? null, heroMove: p.heroMove === true, clipBrief: p.animate, handover: p.handover ?? null, clip: false, scenes: [], seconds: 0, runs: [], placeholders: 0, srcs: [], conflicts: [] };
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
  // hard cuts (owner, 2026-12-19; docs/prd-mahabharata-niche.md section B): only niches with format.hardCuts
  const hardCuts = Array.isArray(F.hardCuts) && F.hardCuts.length ? F.hardCuts : null;
  // part L (owner, 2026-12-22; docs/prd-quick-transitions.md): transitions anywhere make every painting its own clip,
  // a Vivix image2video clip from its painting to the next painting or to a transition's sheet panel (a chain)
  if (F.transitions?.anywhere) return { model: "vivix-w1", resolution: "720p", seconds: 15, ...F.takes, mode: "image2video", paintings: 1, chain: true,
    creditsPerSec: F.transitions.clipCreditsPerSec ?? 5, credits: 8 * (F.transitions.clipCreditsPerSec ?? 5), hardCuts };
  return { model: "vivix-w1", mode: "element2video", resolution: "720p", paintings: 2, seconds: 15, credits: 90, ...F.takes, hardCuts };
}

/** Part L: a transition that stops the narration (a pause; the default for entries made before part L) or plays over it. */
export const isPauseTransition = (t) => t?.mode !== "over";

/**
 * The plan's paintings grouped into takes, in order: each take covers `paintings` plan ids (the last one may
 * cover fewer) and lands on the first painting of the next take (the last take on painting 1: the loop).
 * The take's clip is named after its first painting: clip-scene-<first id>.mp4. With hard cuts (T.hardCuts) a take
 * also ends after a painting whose transition is "cut" (`cut: true`): it ends on its own painting, with no landing.
 */
export function takeGroups(plan, T) {
  if (!T || !plan?.length) return [];
  const per = Math.max(1, T.paintings ?? 2);
  const out = [];
  // hard cuts (owner, 2026-12-19; niche format.hardCuts): a painting with transition "cut" ends its take, so the next
  // painting (the reversal or payoff scene) starts a new one; without hardCuts the takes are fixed runs of `per`
  let cur = null;
  plan.forEach((p, i) => {
    if (!cur || cur.ids.length >= per) out.push((cur = { ids: [] }));
    cur.ids.push(p.id);
    if (T.hardCuts && p.transition === "cut" && i < plan.length - 1) { cur.cut = true; cur = null; }
    // quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): a painting handed over "quick" ends its take;
    // the transition clip plays between it and the next take
    else if (p.handover === "quick" && i < plan.length - 1 && cur) { cur.quick = true; cur = null; }
  });
  out.forEach((g, k) => {
    g.first = g.ids[0];
    g.lands = (out[k + 1] ?? out[0]).ids[0];
    g.loop = k === out.length - 1;
    g.cut = !!g.cut && !g.loop;
    g.name = `clip-scene-${g.first}`;
  });
  return out;
}

/**
 * Where a quick transition may go (owner, 2026-12-24; docs/prd-takes-first-joins.md part A): every hand-over between
 * two paintings, never after the last (the loop stays continuous). A quick mark splits the take there (takeGroups), so
 * each join names the takes on either side as they are now, with the plan's real hand-overs: `take` and `nextTake` are
 * the same clip when the join is inside a take today. Replaces the fixed pairs the transitions storyboard and
 * `transition_sheet.mjs handover` used before (a quick mark only ended a take where one already ended).
 */
export function joinsOf(plan, T) {
  if (!T || !plan?.length) return [];
  const groups = takeGroups(plan, T);
  const groupOf = (id) => groups.find((g) => g.ids.includes(id));
  return plan.slice(0, -1).map((p, i) => {
    const g = groupOf(p.id), h = groupOf(plan[i + 1].id);
    return { planId: p.id, nextPlanId: plan[i + 1].id, after: p.scenes.at(-1), take: g.name, nextTake: h.name, ids: g.ids, nextIds: h.ids, inTake: g === h };
  });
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
/** Library refs in a plan's wear that are not in the library: [{ plan, figure, ref }]. Refs the video's combined
 * wardrobe sheet will make (`make`, the storyboard's wardrobe.make) are not missing. */
export function missingLibraryItems(plan, make = null) {
  const listed = new Set((make ?? []).map((m) => m.ref));
  const out = [];
  for (const p of plan) for (const [figure, items] of Object.entries(p.wear ?? {}))
    for (const ref of items) if (isLibraryRef(ref) && !libraryItem(ref) && !listed.has(ref)) out.push({ plan: p.id, figure, ref });
  return out;
}

/**
 * One combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md). A plan with a
 * storyboard-level `wardrobe` object lists every item no library or character wardrobe has yet in wardrobe.make:
 * { ref: "<mythology>/<id>" (a new library item) or "<id>" (a signature item of `for`), for, folder, pair,
 * description, basis }. All of them are painted on one sheet (at most WARDROBE_SHEET_MAX items; more make a second)
 * and filed by `wardrobe_library.mjs file`. Returns the list, or null for a plan made before (per-character wardrobes).
 */
export const WARDROBE_SHEET_MAX = 12;
export const LIBRARY_FOLDERS = ["clothing", "armour", "weapons", "jewellery", "headwear", "footwear", "props", "tack"];
export const wardrobeMake = (sb) => (sb && typeof sb.wardrobe === "object" && sb.wardrobe ? (Array.isArray(sb.wardrobe.make) ? sb.wardrobe.make : []) : null);
/** Is a make entry filed yet (in the library, or in its figure's own wardrobe)? */
export function makeFiled(m) {
  if (isLibraryRef(m.ref)) return !!libraryItem(m.ref);
  return !!(m.for && wardrobeOf(m.for)?.items?.[m.ref]);
}
/** The make entries still to paint and file. */
export const makeToDo = (make) => (make ?? []).filter((m) => !makeFiled(m));
/** Problems with a combined-wardrobe plan: { errors, warnings }. */
export function makeProblems(plan, make) {
  const errors = [], warnings = [];
  if (!make) return { errors, warnings };
  const seen = new Set();
  for (const m of make) {
    const ref = String(m?.ref ?? "");
    const name = ref || "(no ref)";
    if (!ref || !(isLibraryRef(ref) || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(ref))) errors.push(`wardrobe.make ${name}: ref must be "<mythology>/<id>" (library) or a kebab-case id (a signature item)`);
    if (seen.has(`${m?.for ?? ""}|${ref}`)) errors.push(`wardrobe.make ${name}: listed twice`);
    seen.add(`${m?.for ?? ""}|${ref}`);
    if (!String(m?.description ?? "").trim()) errors.push(`wardrobe.make ${name}: no description (the sheet is painted from it)`);
    if (!LIBRARY_FOLDERS.includes(m?.folder)) errors.push(`wardrobe.make ${name}: folder must be one of ${LIBRARY_FOLDERS.join(", ")}`);
    if (!isLibraryRef(ref) && !m?.for) errors.push(`wardrobe.make ${name}: a signature item needs "for" (the figure it belongs to)`);
    if (!isLibraryRef(ref) && m?.pair) errors.push(`wardrobe.make ${name}: only library items are pairs (name a signature pair as two ids)`);
    const used = plan.some((p) => Object.entries(p.wear ?? {}).some(([f, items]) => items.includes(ref) && (isLibraryRef(ref) || characterFolder(f) === characterFolder(m?.for ?? ""))));
    if (ref && !used) warnings.push(`wardrobe.make ${name}: no painting's wear uses it`);
  }
  // every worn item must exist somewhere or be on the list
  const listedLib = new Set(make.filter((m) => isLibraryRef(m.ref)).map((m) => m.ref));
  const listedOwn = new Set(make.filter((m) => !isLibraryRef(m.ref)).map((m) => `${characterFolder(m.for ?? "")}/${m.ref}`));
  const told = new Set();
  for (const p of plan) for (const [figure, items] of Object.entries(p.wear ?? {})) for (const it of items) {
    if (isLibraryRef(it)) continue; // a library ref that exists nowhere is missingLibraryItems' error
    const key = `${characterFolder(figure)}/${it}`;
    if (wardrobeOf(figure)?.items?.[it] || listedOwn.has(key) || told.has(key)) continue;
    told.add(key);
    errors.push(`painting ${p.id}: ${figure} wears "${it}", which ${figure} has no wardrobe item for and wardrobe.make does not list (add it to wardrobe.make with for "${figure}", or pick a library item)`);
  }
  const todo = makeToDo(make).length;
  if (todo > WARDROBE_SHEET_MAX) warnings.push(`wardrobe.make: ${todo} items to make, more than ${WARDROBE_SHEET_MAX} on one sheet: the art run makes ${Math.ceil(todo / WARDROBE_SHEET_MAX)} sheets (20 credits each); check the library again for close matches`);
  void listedLib;
  return { errors, warnings };
}

// ---------- camera moves and location sheets (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md) ----------
// Both are niche format flags (mahabharata only for now): format.cameraMoves and format.locations. A video made before
// keeps them off through format.videoLimits[slug] (cameraMoves: null, locations: null).
/** The six named moves (A1). "push" is today's default (push, track, parallax); the other five can be the hero move. */
export const CAMERA_MOVES = ["push", "low-angle-push", "crane-down", "pull-back", "short-arc", "overhead"];
export const HERO_MOVES = CAMERA_MOVES.filter((m) => m !== "push");
export const cameraMovesOf = (F) => !!F?.cameraMoves;
/** The video's location settings ({ maxRefs, sheetCredits, refCredits, recurring }) or null. */
export const locationsOf = (F) => (F?.locations ? { maxRefs: 3, sheetCredits: 20, refCredits: 14, recurring: [], ...F.locations } : null);
// moves never written in a clip brief or take prompt (A2); "quarter-orbit" (the allowed arc) is not one
const SKIP_MOVES = [
  [/\b360\b|full (orbit|circle)|backward orbit|orbits? (all the way )?around/i, "a 360 or backward orbit"],
  [/\bfpv\b|\bdrone\b|fly-?through/i, "an FPV or drone fly-through"],
  [/\bspiral/i, "a spiral"],
  [/\bpendulum/i, "a pendulum swing"],
  [/vertical arc/i, "a vertical arc"],
  [/(walk|walking|walks|strides?|striding) (alongside|beside|with the camera)|tracks? (him|her|them) (as|while) (he|she|they) (walks?|runs?)/i, "tracking a walking figure"],
  [/\b(lips?|mouths?) (move|moving|speak|speaking)|lip[- ]sync|(he|she|they) (says|speaks|shouts) /i, "lip movement or speech"],
];
/** Skip-list moves a text names: [label]. */
export const skipMoves = (text) => SKIP_MOVES.filter(([re]) => re.test(String(text ?? ""))).map(([, label]) => label);
// the angle a move needs in its painting's brief (A3)
const ANGLE_NEEDS = {
  "low-angle-push": [/\blow\b|from below|looking up|low[- ]angle|worm'?s[- ]eye/i, "seen from low"],
  overhead: [/overhead|from (high )?above|high above|top[- ]down|bird'?s[- ]eye|looking down/i, "seen from overhead"],
  "crane-down": [/from (high )?above|high (up|view|angle)|overhead|wide|vast|whole (field|hall|city|court)/i, "a wide or high view to come down from"],
};
/**
 * Camera-move problems in a new plan (warnings only, A5). plan = planOf(sb). heroAllowed = the plan ids the hero move
 * may sit on (the reversal and payoff scenes' paintings), or null when they can't be told.
 */
export function cameraMoveProblems(plan, heroAllowed) {
  const warnings = [], errors = [];
  for (const p of plan) {
    if (!p.move) warnings.push(`painting ${p.id}: no camera move (plan.move: ${CAMERA_MOVES.join(", ")})`);
    else if (!CAMERA_MOVES.includes(p.move)) errors.push(`painting ${p.id}: move "${p.move}" is not one of ${CAMERA_MOVES.join(", ")}`);
    const need = ANGLE_NEEDS[p.move];
    if (need && !need[0].test(p.brief ?? "")) warnings.push(`painting ${p.id}: move ${p.move} but the brief doesn't compose it (${need[1]}); a ${p.move} on an eye-level painting is just a zoom`);
    for (const s of skipMoves(p.clipBrief)) warnings.push(`painting ${p.id}: the clip brief asks for ${s}, which is on the skip list`);
  }
  const heroes = plan.filter((p) => p.heroMove);
  if (!heroes.length) warnings.push("no hero move: give the reversal or payoff painting heroMove: true and one of " + HERO_MOVES.join(", "));
  if (heroes.length > 1) warnings.push(`${heroes.length} hero moves (paintings ${heroes.map((p) => p.id).join(", ")}); at most one a video`);
  for (const h of heroes) {
    if (!HERO_MOVES.includes(h.move)) warnings.push(`painting ${h.id}: the hero move needs one of ${HERO_MOVES.join(", ")} (it has ${h.move ?? "none"})`);
    if (heroAllowed && !heroAllowed.includes(h.id)) warnings.push(`painting ${h.id}: the hero move is not on the reversal or payoff painting (${heroAllowed.join(", ")})`);
  }
  for (let i = 2; i < plan.length; i++) {
    const m = plan[i].move;
    if (m && m !== "push" && plan[i - 1].move === m && plan[i - 2].move === m) warnings.push(`paintings ${plan[i - 2].id}, ${plan[i - 1].id}, ${plan[i].id}: the same move (${m}) three in a row`);
  }
  return { errors, warnings };
}

/** Location library refs look like wardrobe refs: "<mythology>/<id>". */
export const isLocationRef = (ref) => /^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*$/.test(String(ref ?? ""));
const locCatalogs = new Map();
/** art/locations/<mythology>/catalog.json ({ mythology, note, places: { id: { name, file, description, basis, ... } } }). */
export function locationCatalog(mythology) {
  const f = join(ROOT, "art", "locations", mythology, "catalog.json");
  const t = existsSync(f) ? statSync(f).mtimeMs : 0;
  const hit = locCatalogs.get(mythology);
  if (hit && hit.t === t) return hit.cat;
  let cat = null;
  try { cat = t ? JSON.parse(readFileSync(f, "utf8")) : null; } catch { cat = null; }
  locCatalogs.set(mythology, { t, cat });
  return cat;
}
/** One place in the library, with its sheet's path, or null. */
export function locationItem(ref) {
  if (!isLocationRef(ref)) return null;
  const [m, id] = ref.split("/");
  const it = locationCatalog(m)?.places?.[id];
  return it ? { ref, mythology: m, id, ...it, path: `art/locations/${m}/${it.file}` } : null;
}
/** The storyboard's locations.make list ([] when the plan has a locations object without one), or null. */
export const locationsMake = (sb) => (sb && typeof sb.locations === "object" && sb.locations ? (Array.isArray(sb.locations.make) ? sb.locations.make : []) : null);
/** The make entries not in the library yet. */
export const locationsToDo = (make) => (make ?? []).filter((m) => !locationItem(m.ref));
/** Location problems in a new plan (B8): { errors, warnings }. LO = locationsOf(F). */
export function locationProblems(plan, make, LO) {
  const errors = [], warnings = [];
  if (!LO) return { errors, warnings };
  const list = make ?? [];
  const listed = new Set();
  for (const m of list) {
    const name = m?.ref || "(no ref)";
    if (!isLocationRef(m?.ref)) errors.push(`locations.make ${name}: ref must be "<mythology>/<id>"`);
    if (listed.has(m?.ref)) errors.push(`locations.make ${name}: listed twice`);
    listed.add(m?.ref);
    if (!String(m?.name ?? "").trim()) errors.push(`locations.make ${name}: no name`);
    if (!String(m?.description ?? "").trim()) errors.push(`locations.make ${name}: no description (the sheet is painted from it)`);
    if (!String(m?.basis ?? "").trim()) errors.push(`locations.make ${name}: no basis (the fact-sheet lines or source behind it, or "design choice")`);
    if (m?.ref && !plan.some((p) => p.location === m.ref)) warnings.push(`locations.make ${name}: no painting is set there`);
  }
  const uses = new Map();
  for (const p of plan) {
    if (!p.location) continue;
    if (!isLocationRef(p.location)) { errors.push(`painting ${p.id}: location "${p.location}" must be "<mythology>/<id>"`); continue; }
    uses.set(p.location, (uses.get(p.location) ?? 0) + 1);
    if (!locationItem(p.location) && !listed.has(p.location)) errors.push(`painting ${p.id}: location ${p.location} is not in the location library (node ui/tools/location_library.mjs find ${p.location.split("/")[0]}) and locations.make does not list it`);
  }
  for (const [ref, n] of uses) if (n < 2 && listed.has(ref) && !locationItem(ref) && !(LO.recurring ?? []).includes(ref)) warnings.push(`location ${ref}: a new sheet for one painting, and not on the niche's recurring places; keep it as words in the plan's setting instead`);
  return { errors, warnings };
}
/** Location sheet references in a paintings prompt file (B5): [{ id, location }]. */
export function locationRefsIn(promptsFile) {
  const out = [];
  for (const p of promptsFile?.paintings ?? []) for (const r of p.references ?? []) if (r?.location) out.push({ id: p.id, location: r.location });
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
    screenHook: body("screen hook").replace(/^\s*(?:-\s*|\*\s+)/, "").replace(/^"(.*)"$/, "$1").trim(), // a *starred* first word is not a bullet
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
  // the folk-tale label (owner, 2027-01-01): these two texts are the only exception to "never a source on screen"
  const tradition = (x) => /^TRADITION, NOT (VYASA|VALMIKI)$/i.test(x);
  for (const [field, text] of [["title", t], ["caption", c]]) {
    if (!text) continue;
    const max = LABEL_MAX[field];
    if (text.length > max) out.push({ level: "error", field, msg: `${field} "${text}" is ${text.length} characters; one row holds ${max}: ${field === "title" ? "shorten it (a name, place or time)" : "shorten it, or leave it out"}` });
    if (tradition(text)) continue;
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
