// The performance record of an uploaded video: ideas/<niche>/<slug>.results.json, beside its status file (Muse review,
// 2026-12-29). For YouTube and Instagram, the numbers at 48 hours and at 7 days; null = not written down yet. The owner
// types them (Studio: Uploaded page or Final Kit card, or in the file); nothing is fetched and nothing is estimated.
//
//   node scripts/results.mjs            check every record; list the uploaded videos and what is still empty
//   node scripts/results.mjs --create   also write an empty record for each uploaded video that has none (never overwrites)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const PLATFORMS = ["youtube", "instagram"];
export const WINDOWS = ["48h", "7d"];
/** A third, optional reading (docs/prd-hindu-epics-single-niche.md 9.1): an older video's numbers as they stand on its
 * own date, to compare the new format with. Written only when the owner enters it; never judged against the pass bar. */
export const BASELINE = "baseline";
/** field: [what it is, lowest, highest, whole number] */
export const FIELDS = {
  views: ["views", 0, Infinity, true],
  avgWatchSec: ["average watch time, seconds", 0, 600, false],
  skipRatePct: ["skip rate, % (YouTube: 100 minus viewed vs swiped)", 0, 100, false],
  likes: ["likes", 0, Infinity, true],
  shares: ["shares (Instagram: sends too)", 0, Infinity, true],
  saves: ["saves", 0, Infinity, true],
  follows: ["follows or subscribers gained", -Infinity, Infinity, true],
};
export const resultsRel = (n, slug) => `ideas/${n}/${slug}.results.json`;
export const emptyWindow = () => ({ date: null, ...Object.fromEntries(Object.keys(FIELDS).map((k) => [k, null])) });

/** An empty record with what the status file knows: the upload date and the links. */
export const emptyRecord = (n, slug, uploaded) => ({
  slug, niche: n, uploaded: uploaded?.date ?? null,
  platforms: Object.fromEntries(PLATFORMS.map((p) => [p, { url: uploaded?.[p] ?? null, ...Object.fromEntries(WINDOWS.map((w) => [w, emptyWindow()])) }])),
});

/** Likes per 100 views, calculated, never typed; null without both numbers. */
export const likeRatePct = (x) => (x?.likes != null && x.views > 0 ? Math.round((x.likes / x.views) * 1000) / 10 : null);

/** One reading against the pass bar (config publish.passBar): all three are needed, and a missing number is never a fail. */
export function judge(x, bar) {
  if (x?.skipRatePct == null || x.avgWatchSec == null || x.shares == null) return "no data";
  return x.skipRatePct < bar.skipRatePctBelow && x.avgWatchSec >= bar.minAvgWatchSec && x.shares >= bar.minShares ? "pass" : "fail";
}

/** What is wrong with a record, as sentences; [] when it is right. */
export function recordProblems(r) {
  const out = [];
  for (const p of Object.keys(r?.platforms ?? {})) if (!PLATFORMS.includes(p)) out.push(`unknown platform ${p}`);
  for (const p of PLATFORMS) {
    if (!r?.platforms?.[p]) { out.push(`${p} is missing`); continue; }
    for (const w of r.platforms[p][BASELINE] === undefined ? WINDOWS : [...WINDOWS, BASELINE]) {
      const x = r.platforms[p][w];
      if (!x || typeof x !== "object") { out.push(`${p} ${w} is missing`); continue; }
      for (const k of Object.keys(x)) if (k !== "date" && !FIELDS[k]) out.push(`${p} ${w}: unknown field ${k}`);
      if (x.date != null && !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) out.push(`${p} ${w}: date as YYYY-MM-DD`);
      for (const [k, [label, lo, hi, whole]] of Object.entries(FIELDS)) {
        const v = x[k];
        if (v == null) continue;
        if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi || (whole && !Number.isInteger(v))) out.push(`${p} ${w}: ${label} can't be ${JSON.stringify(v)}`);
      }
    }
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let bad = 0, made = 0, videos = 0, filled = 0;
  for (const d of readdirSync(join(ROOT, "ideas"), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, "ideas", d.name)).filter((x) => x.endsWith(".status.json"))) {
      const st = JSON.parse(readFileSync(join(ROOT, "ideas", d.name, f), "utf8")), slug = f.replace(/\.status\.json$/, "");
      if (!st.uploaded) continue;
      videos++;
      const rel = resultsRel(d.name, slug), file = join(ROOT, rel);
      if (!existsSync(file)) {
        if (!process.argv.includes("--create")) { console.log(`WARN  ${rel}: no record yet (--create writes an empty one)`); continue; }
        writeFileSync(file, JSON.stringify(emptyRecord(d.name, slug, st.uploaded), null, 2) + "\n", { flag: "wx" });
        made++;
      }
      let r;
      try { r = JSON.parse(readFileSync(file, "utf8")); } catch (e) { bad++; console.log(`ERROR ${rel}: ${e.message}`); continue; }
      const problems = recordProblems(r);
      for (const p of problems) { bad++; console.log(`ERROR ${rel}: ${p}`); }
      if (!problems.length) for (const p of PLATFORMS) for (const w of WINDOWS) if (r.platforms[p][w].views != null) filled++;
    }
  }
  console.log(`${bad ? "" : "OK  "}${videos} uploaded videos, ${made} records written now, ${filled} of ${videos * PLATFORMS.length * WINDOWS.length} readings filled in${bad ? `, ${bad} error(s)` : ""}`);
  process.exit(bad ? 1 : 0);
}
