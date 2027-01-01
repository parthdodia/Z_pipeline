// The one channel (docs/prd-hindu-epics-single-niche.md): which niche takes new videos, which video names are free,
// what each video is (epic, hook type, send mode), and how the 30-video run is doing against the pass bar.
import { exists, readText, readJsonSafe, listDir, listNiches, openNiches, niche, backlog, ideaRel, scriptRel, dossierRel, finalFor, saveWithBackup, scan } from "./files.mjs";
import { EPICS, HOOK_TYPES, SEND_MODES, sendModeFor } from "../../scripts/paradox.mjs";
import { loadStatus, updateStatus, event } from "./status.mjs";
import { slugsIn } from "./board.mjs";
import { HttpError } from "./security.mjs";
import { resultsRel, judge, likeRatePct, PLATFORMS, WINDOWS, BASELINE } from "../../scripts/results.mjs";

export { EPICS, HOOK_TYPES };

/** The niche new videos go to. */
export const channel = () => openNiches()[0] ?? listNiches()[0];

/** Closed means: no new idea, no "Get more ideas", no start from the backlog. Videos already there keep every step. */
export function assertOpen(n) {
  if (niche(n).cfg?.archived) throw new HttpError(409, `${n} is closed: new videos are made only in ${channel()}. Videos already in ${n} can still be finished.`);
}

// ---------- names ----------
const isDir = (d) => d.isDirectory();
/**
 * What already uses a video name, or null. Art, storyboards and finals are stored by name alone, so a name used in any
 * niche, or by a discarded video, would mix two videos' files.
 */
export function takenBy(slug) {
  for (const n of listDir("ideas", isDir)) if (listDir(`ideas/${n}`, () => true).some((f) => f.startsWith(`${slug}.`))) return `a video in ${n}`;
  const fin = finalFor(slug);
  if (fin || listDir("FinalCut", isDir).some((d) => d.replace(/^\d+-/, "") === slug)) return `a finished video (${fin?.folder ?? "FinalCut"})`;
  if (listDir("storyboards", () => true).some((f) => f.startsWith(`${slug}.`))) return "a storyboard";
  for (const d of [`art/videos/${slug}`, `renderer/public/assets/${slug}`, `archive/renderer-assets/${slug}`]) if (exists(d)) return `files in ${d}`;
  for (const n of listDir("archive/discarded", isDir))
    if (listDir(`archive/discarded/${n}`, isDir).some((d) => d.replace(/-\d{4}-\d{2}-\d{2}T[\dZ-]+$/, "") === slug)) return `a discarded video in ${n}`;
  return null;
}
export function nameCheck(slug) {
  const taken = takenBy(slug);
  let suggest = slug;
  for (let k = 2; taken && takenBy(suggest); k++) suggest = `${slug}-${k}`;
  return { slug, taken, suggest };
}

// ---------- what a video is ----------
const OLD_EPIC = { ramayan: "ramayana", mahabharata: "mahabharata" };
/** Epic, hook type, send-to, send mode and run number: as saved at upload; before it, the script's Notes, the idea file, the
 * backlog row, and what Studio set when the draft started (run, send mode). */
export function videoFacts(n, slug, rows = null) {
  const st = loadStatus(n, slug);
  if (st?.uploaded && st.paradox) return { epic: null, hookType: null, sendTo: null, sendMode: null, run: null, ...st.paradox };
  const notes = exists(scriptRel(n, slug)) ? readText(scriptRel(n, slug)).split(/^##\s+Notes\b.*$/m)[1]?.split(/^##\s/m)[0] ?? "" : "";
  const idea = exists(ideaRel(n, slug)) ? readText(ideaRel(n, slug)).split(/^##\s/m)[0] : "";
  const row = (rows ?? backlog(n).cards).find((c) => c.started === slug);
  const line = (key) => { for (const t of [notes, idea]) { const m = t.match(new RegExp(`^\\s*(?:[-*]\\s*)?${key}:[ \\t]*(\\S.*)$`, "im")); if (m) return m[1].trim(); } return null; };
  const one = (x, allowed) => { const v = x?.toLowerCase().replace(/[.\s]+$/, ""); return allowed.includes(v) ? v : null; };
  return {
    epic: one(line("Epic"), EPICS) ?? one(row?.epic, EPICS) ?? OLD_EPIC[n] ?? null,
    hookType: one(line("Hook type"), HOOK_TYPES) ?? one(row?.hookType, HOOK_TYPES),
    sendTo: line("Send to"), sendMode: one(line("Send mode"), SEND_MODES) ?? st?.paradox?.sendMode ?? null, run: st?.paradox?.run ?? null,
  };
}

/**
 * A video's place in the run, and with it whether its send line is spoken: set once, when its draft starts, and kept. The
 * lowest free number, so a discarded video's place is used again and spoken and caption stay even.
 */
export function assignRun(n, slug) {
  if (!niche(n).cfg?.format?.paradox) return null;
  const had = loadStatus(n, slug)?.paradox;
  if (had?.run) return had;
  const used = new Set(slugsIn(n).map((s) => loadStatus(n, s)?.paradox?.run).filter(Boolean));
  let run = 1;
  while (used.has(run)) run++;
  const sendMode = sendModeFor(run);
  updateStatus(n, slug, (st) => { st.paradox = { ...st.paradox, run, sendMode }; event(st, `video ${run} of the run: send line ${sendMode === "spoken" ? "spoken" : "in the caption only"}`, "studio"); });
  return { run, sendMode };
}

/** Which epic comes next, at two Ramayana videos for each Mahabharata one. Counts videos with a fact sheet or a script. */
export function epicMix(n) {
  const rows = backlog(n).cards, count = { ramayana: 0, mahabharata: 0 };
  for (const slug of slugsIn(n)) {
    if (loadStatus(n, slug)?.archived || (!exists(dossierRel(n, slug)) && !exists(scriptRel(n, slug)))) continue;
    const e = videoFacts(n, slug, rows).epic;
    if (e) count[e]++;
  }
  return { ...count, next: count.ramayana >= 2 * (count.mahabharata + 1) ? "mahabharata" : "ramayana" };
}

// ---------- the run against the pass bar ----------
const choicesRel = (n) => `ideas/${n}/channel.json`;
const choices = (n) => {
  const c = readJsonSafe(choicesRel(n));
  if (!c && exists(choicesRel(n))) throw new HttpError(409, `${choicesRel(n)} can't be read; fix the file first`);
  return { hookTypes: {}, reviews: {}, ...c };
};
const mean = (xs) => { const v = xs.filter((x) => x != null); return { n: v.length, avg: v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null }; };
const read = (rec, p, w) => { const x = rec?.platforms?.[p]?.[w]; return x?.views == null && x?.skipRatePct == null && x?.avgWatchSec == null ? null : { ...x, likeRatePct: likeRatePct(x) }; };
const summary = (key, readings, verdicts = []) => ({
  key, videos: readings.length, judged: verdicts.filter((v) => v !== "no data").length, passed: verdicts.filter((v) => v === "pass").length,
  ...Object.fromEntries(["views", "skipRatePct", "avgWatchSec", "shares", "likeRatePct"].map((k) => [k, mean(readings.map((r) => r?.[k]))])),
});

/** Pure: rows in posting order + the bar + the owner's choices -> averages, hook-type warnings, sequels, review. */
export function analyse(rows, bar, mine = { hookTypes: {}, reviews: {} }) {
  const main = (r) => r.readings[bar.platform]?.[bar.window] ?? null;
  const by = (k, keys) => keys.map((x) => { const g = rows.filter((r) => r[k] === x); return summary(x, g.map(main), g.map((r) => r.verdict)); }).filter((g) => g.videos);
  const hookTypes = HOOK_TYPES.map((type) => {
    const judged = rows.filter((r) => r.hookType === type && r.verdict !== "no data");
    const last = judged.at(-1)?.slug ?? null, failing = judged.length >= bar.failsInARow && judged.slice(-bar.failsInARow).every((r) => r.verdict === "fail");
    const choice = mine.hookTypes[type] ?? null, retired = choice?.choice === "retired";
    // "Keep using" silences the warning until another video of this type is judged
    return { type, last, retired, warn: failing && !retired && !(choice?.choice === "keep" && choice.after === last), fails: bar.failsInARow };
  });
  const sequels = rows.flatMap((r) => {
    const hit = PLATFORMS.flatMap((p) => WINDOWS.map((w) => ({ p, ...r.readings[p]?.[w] }))).filter((x) => x.views > bar.sequelViews && x.date).sort((a, b) => a.date.localeCompare(b.date))[0];
    return hit ? [{ slug: r.slug, title: r.title, platform: hit.p, views: hit.views, due: new Date(Date.parse(`${hit.date}T00:00:00Z`) + bar.sequelHours * 36e5).toISOString().slice(0, 10) }] : [];
  });
  const judged = rows.filter((r) => r.verdict !== "no data"), passed = judged.filter((r) => r.verdict === "pass").length;
  const at = [...bar.reviewAt].reverse().find((x) => rows.length >= x) ?? null;
  return {
    averages: { epic: by("epic", EPICS), hookType: by("hookType", HOOK_TYPES), sendMode: by("sendMode", ["spoken", "caption"]) },
    hookTypes, sequels,
    review: at && !mine.reviews[at] ? { at, uploaded: rows.length, judged: judged.length, passed, goOn: judged.length ? passed * 2 >= judged.length : null } : null,
  };
}

/** The results table of the Uploaded page: the channel's uploaded videos, and the older epics' videos as the baseline. */
export const runResults = () => scan(readRunResults);
function readRunResults() {
  const n = channel(), bar = niche(n).cfg?.publish?.passBar ?? null;
  const uploaded = (x) => slugsIn(x).map((slug) => ({ slug, st: loadStatus(x, slug) })).filter((v) => v.st?.uploaded);
  const rowsOf = backlog(n).cards;
  const rows = uploaded(n).map(({ slug, st }) => {
    const rec = readJsonSafe(resultsRel(n, slug));
    const readings = Object.fromEntries(PLATFORMS.map((p) => [p, Object.fromEntries(WINDOWS.map((w) => [w, read(rec, p, w)]))]));
    return { niche: n, slug, title: st.title || slug, date: st.uploaded.date, ...videoFacts(n, slug, rowsOf), readings, verdict: bar ? judge(readings[bar.platform][bar.window], bar) : "no data" };
  }).sort((a, b) => (a.run ?? Infinity) - (b.run ?? Infinity) || a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  const base = Object.keys(OLD_EPIC).filter((x) => x !== n && listNiches().includes(x)).flatMap((x) => uploaded(x).map(({ slug, st }) => {
    const rec = readJsonSafe(resultsRel(x, slug));
    return { niche: x, slug, title: st.title || slug, epic: OLD_EPIC[x], readings: Object.fromEntries(PLATFORMS.map((p) => [p, read(rec, p, BASELINE)])) };
  }));
  const baseline = {
    videos: base.length, missing: base.filter((b) => PLATFORMS.some((p) => !b.readings[p])).map(({ niche: x, slug, title, readings }) => ({ niche: x, slug, title, needs: PLATFORMS.filter((p) => !readings[p]) })),
    averages: EPICS.flatMap((e) => PLATFORMS.map((p) => ({ platform: p, ...summary(e, base.filter((b) => b.epic === e && b.readings[p]).map((b) => b.readings[p])) }))).filter((g) => g.videos),
  };
  // shown by run number, judged in the order they were posted: a draft's number says nothing about when it went out
  const posted = [...rows].sort((a, b) => a.date.localeCompare(b.date) || (a.run ?? Infinity) - (b.run ?? Infinity));
  return { niche: n, bar, rows, baseline, ...(bar ? analyse(posted, bar, choices(n)) : { averages: null, hookTypes: [], sequels: [], review: null }) };
}

/** The owner's answers on the results table: retire or keep a hook type (or use it again), and a review seen. */
export function channelChoice(body) {
  const n = channel(), c = choices(n), at = new Date().toISOString(), r = runResults();
  if (body?.hookType !== undefined) {
    if (!HOOK_TYPES.includes(body.hookType)) throw new HttpError(400, `hookType: ${HOOK_TYPES.join(", ")}`);
    if (!["retired", "keep", "clear"].includes(body.choice)) throw new HttpError(400, "choice: retired, keep or clear");
    if (body.choice === "clear") delete c.hookTypes[body.hookType];
    else c.hookTypes[body.hookType] = { choice: body.choice, at, after: r.hookTypes.find((h) => h.type === body.hookType)?.last ?? null };
  } else if (body?.reviewed !== undefined) {
    if (r.review?.at !== body.reviewed) throw new HttpError(409, "That review is not open.");
    c.reviews[body.reviewed] = at;
  } else throw new HttpError(400, "hookType or reviewed is required");
  saveWithBackup(choicesRel(n), JSON.stringify(c, null, 2) + "\n");
  return runResults();
}
