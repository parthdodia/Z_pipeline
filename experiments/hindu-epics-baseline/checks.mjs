// Phase 0 of docs/prd-hindu-epics-single-niche.md: the output of every check on every existing file, before the change.
//   node experiments/hindu-epics-baseline/checks.mjs save      write checks-before.json (refuses to overwrite)
//   node experiments/hindu-epics-baseline/checks.mjs compare   run them again and list every difference (exit 1 if any)
// Read-only: it runs the checks and writes nothing but its own file.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, "../.."), FILE = join(HERE, "checks-before.json");
const mode = process.argv[2];
if (!["save", "compare"].includes(mode)) { console.error("Usage: checks.mjs save | compare"); process.exit(1); }
if (mode === "save" && existsSync(FILE)) { console.error("checks-before.json exists; it is the reference and is never overwritten"); process.exit(1); }

const ls = (d, re) => (existsSync(join(ROOT, d)) ? readdirSync(join(ROOT, d)).filter((f) => re.test(f)).sort().map((f) => `${d}/${f}`) : []);
const dirs = (d) => readdirSync(join(ROOT, d), { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name);
const ideas = (re) => dirs("ideas").flatMap((n) => ls(`ideas/${n}`, re));
const jobs = [
  ...dirs("niches").map((n) => ["scripts/check-niche.mjs", n]),
  ...ideas(/\.script\.md$/).map((f) => ["scripts/check-script.mjs", f]),
  ...ideas(/\.sources\.md$/).map((f) => ["scripts/check-dossier.mjs", f]),
  ...ideas(/\.shots\.json$/).map((f) => ["scripts/cinematic/check-shots.mjs", f]),
  ...ls("storyboards", /\.storyboard\.json$/).map((f) => ["scripts/validate-storyboard.mjs", f]),
  ...dirs("FinalCut").flatMap((d) => ls(`FinalCut/${d}`, /^upload-details\.txt$/)).map((f) => ["scripts/publish/check_kit.mjs", f]),
];
const clean = (s) => s.replaceAll(ROOT, "<root>").replaceAll(ROOT.replaceAll("\\", "/"), "<root>").replace(/\r/g, "").trim();
const run = (job) => new Promise((ok) => execFile(process.execPath, job, { cwd: ROOT, maxBuffer: 1 << 24 }, (e, out, err) =>
  ok([job.join(" "), { exit: e ? e.code : 0, out: clean(`${out}\n${err}`) }])));

const results = {}, queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const [k, v] = await run(queue.shift()); results[k] = v; } }));
const sorted = Object.fromEntries(Object.keys(results).sort().map((k) => [k, results[k]]));
const failing = Object.values(sorted).filter((r) => r.exit !== 0).length;
if (mode === "save") {
  writeFileSync(FILE, JSON.stringify(sorted, null, 1) + "\n");
  console.log(`saved ${jobs.length} checks (${jobs.length - failing} pass, ${failing} already fail)`);
} else {
  const before = JSON.parse(readFileSync(FILE, "utf8"));
  let diff = 0;
  for (const k of new Set([...Object.keys(before), ...Object.keys(sorted)])) {
    const a = before[k], b = sorted[k];
    if (a && b && a.exit === b.exit && a.out === b.out) continue;
    diff++;
    console.log(`${!a ? "NEW    " : !b ? "GONE   " : "CHANGED"} ${k}${a && b ? ` (exit ${a.exit} -> ${b.exit})` : ""}`);
    if (a && b) {
      const A = a.out.split("\n"), B = b.out.split("\n");
      for (const l of A.filter((x) => !B.includes(x))) console.log(`   - ${l}`);
      for (const l of B.filter((x) => !A.includes(x))) console.log(`   + ${l}`);
    }
  }
  console.log(diff ? `${diff} difference(s)` : `no differences in ${jobs.length} checks`);
  process.exit(diff ? 1 : 0);
}
