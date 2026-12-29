// "Check against today's rules" (Studio, docs/prd-in-app-fixes.md): one video against the pipeline's current checks,
// each problem tagged with the fix that solves it, so Studio can offer a button for it.
//
//   node ui/tools/rules_check.mjs <niche> <slug>
//
// Lines: "OK  ...", "WARN  [fix] ...", "ERROR  [fix] ...". The fix tags Studio knows:
//   length (Suggest trims), script (the script's checks), words (Update the words), labels (Shorten labels),
//   joins (Recheck joins), speed (a take plays slower or faster than is comfortable: a longer or new take), retake (regenerate a take, credits), sounds (Check sound repeats / the Sounds panel),
//   names (the Names line), voice (Run voice), plan (the storyboard plan), storyboard (a fix run), preview (Render preview).
// Read-only: it changes no file. A video made before a rule keeps its own rules (the checks know them).
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, videoFormat, takesOf, isPlaceholder } from "../../scripts/lib.mjs";
import { lengthInfo, niche as nicheInfo } from "../server/files.mjs";

const [n, slug] = process.argv.slice(2);
if (!n || !slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || !/^[a-z0-9-]+$/.test(n)) {
  console.error("Usage: node ui/tools/rules_check.mjs <niche> <slug>");
  process.exit(1);
}
const PY = join(ROOT, ".venv", "Scripts", "python.exe");
const J = (p) => { try { return JSON.parse(readFileSync(join(ROOT, p), "utf8")); } catch { return null; } };
const has = (p) => existsSync(join(ROOT, p));
const mt = (p) => (has(p) ? statSync(join(ROOT, p)).mtimeMs : 0);
let errors = 0, warns = 0;
const ok = (m) => console.log(`OK  ${m}`);
const warn = (tag, m) => { warns++; console.log(`WARN  [${tag}] ${m}`); };
const error = (tag, m) => { errors++; console.log(`ERROR  [${tag}] ${m}`); };
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8", NO_COLOR: "1" } });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.replace(/\x1b\[[0-9;]*m/g, "") };
};
/** The check-script / validate lines, tagged by what fixes them. */
function relay(out, tagOf, skip = () => false) {
  for (const line of out.split(/\r?\n/)) {
    const m = line.match(/^(ERROR|WARN)\s+(.*)$/);
    if (!m || skip(m[2])) continue;
    (m[1] === "ERROR" ? error : warn)(tagOf(m[2]), m[2]);
  }
}
// pacing gaps and insert crops (owner, 2026-12-19; docs/prd-mahabharata-niche.md C, D): a fix run (snaps, inserts)
const sbTag = (msg) => /^pacing:|insert/i.test(msg) ? "storyboard" : /plays at/i.test(msg) ? "speed" : /narration differs|does not match the script/i.test(msg) ? "words"
  : /title|caption|label/i.test(msg) ? "labels"
  : /plays at|seam|blend|landing|speed/i.test(msg) ? "joins"
  : /transition|bridge|wear|library|plan/i.test(msg) ? "plan"
  : /names? not checked|pronunciation/i.test(msg) ? "names"
  : /sfx|sound/i.test(msg) ? "sounds"
  : "storyboard";

const cfg = nicheInfo(n)?.cfg;
if (!cfg) { console.error(`ERROR unknown niche: ${n}`); process.exit(1); }
const fmt = videoFormat(cfg.format, slug);
const scriptRel = `ideas/${n}/${slug}.script.md`;
const sbRel = `storyboards/${slug}.storyboard.json`;
const voicedRel = `storyboards/${slug}.voiced.storyboard.json`;
const sb = J(sbRel), voiced = J(voicedRel);

// an uploaded video is finished: its render copies were cleaned up (owner, 2026-12-17), so it is not checked
const up = J(`ideas/${n}/${slug}.status.json`)?.uploaded;
if (up) {
  console.log(`OK  uploaded ${up.date ?? ""}: kept as it was published, not checked against today's rules`);
  process.exit(0);
}

// 1. the script
if (has(scriptRel)) {
  const r = run(process.execPath, ["scripts/check-script.mjs", scriptRel]);
  relay(r.out, (m) => /words|seconds|long/i.test(m) && /cap|over|too long/i.test(m) ? "length" : "script");
  if (r.status === 0) ok("script passes its checks");
} else ok("no script yet");

// 2. the spoken length (v3.1 videos only)
const L = lengthInfo(n, slug);
if (L) {
  if (L.missing) warn("length", "the spoken length has not been measured yet (it is measured after the storyboard plan)");
  else if (L.stale) warn("length", "the length was measured before the words or the voice speed changed: measure again");
  else if (L.over) error("length", `the voice runs ${L.seconds.toFixed(1)} s, over the ${L.cap} s cap: about ${L.trimWords} words to cut (Suggest trims)`);
  else ok(`length ${L.seconds.toFixed(1)} s, within the ${L.cap} s cap`);
}

// 3. the storyboard
if (sb) {
  const planned = (sb.scenes ?? []).some((s) => isPlaceholder(s.visual));
  const r = run(process.execPath, ["scripts/validate-storyboard.mjs", sbRel, ...(planned ? ["--plan"] : [])]);
  // with a voice, the voiced storyboard's speeds are the real ones (the plain storyboard's durations are estimates)
  relay(r.out, sbTag, (m) => !!voiced && /plays at/.test(m));
  if (r.status === 0) ok(`storyboard passes${planned ? " (as a plan: pictures still to come)" : ""}`);
  if (voiced) {
    if (mt(scriptRel) > mt(voicedRel) && has(scriptRel)) {
      // only the words matter: a script edit that left the narration alone needs no new voice
      const words = (s) => (s ?? []).filter((x) => !x.clip).map((x) => x.narration ?? "").join(" ").trim();
      if (words(sb.scenes) !== words(voiced.scenes)) warn("voice", "the storyboard's words changed after the voice was made: run voice again");
    }
    const rv = run(process.execPath, ["scripts/validate-storyboard.mjs", voicedRel]);
    // the voiced storyboard repeats most of the storyboard's warnings: only what is new
    const seen = new Set(r.out.split(/\r?\n/).map((l) => l.trim()));
    relay(rv.out, sbTag, (m) => seen.has(`WARN  ${m}`) || seen.has(`ERROR  ${m}`) || seen.has(`WARN ${m}`) || seen.has(`ERROR ${m}`));
    if (rv.status === 0) ok("voiced storyboard passes");
  }
} else ok("no storyboard yet");

// 4. camera-led takes: are the joins timed by today's rule (match_takes.py), and do the takes land?
const allClips = sb && (sb.scenes ?? []).filter((s) => s.visual).every((s) => s.visual.type === "clip" && s.visual.src);
if (sb && takesOf(fmt) && allClips && voiced && existsSync(PY)) {
  const r = run(PY, ["scripts/art/match_takes.py", sbRel]);
  if (r.status !== 0) warn("joins", `the join check could not run: ${r.out.trim().split("\n").pop()}`);
  else {
    const scenes = sb.scenes.filter((s) => s.visual);
    const groups = [];
    for (const s of scenes) { const g = groups[groups.length - 1]; if (g && g.src === s.visual.src) g.sc.push(s); else groups.push({ src: s.visual.src, sc: [s] }); }
    const base = (p) => String(p).split("/").pop().replace(/\.mp4$/i, "");
    let off = 0, poor = 0;
    for (const line of r.out.split(/\r?\n/)) {
      const m = line.match(/^(\S+) -> (\S+): cut at ([\d.]+)s.*?next starts at ([\d.]+)s \(landing difference ([\d.]+)\)/);
      if (!m) continue;
      const gi = groups.findIndex((g) => base(g.src) === m[1]);
      const gj = groups.findIndex((g, k) => k === (gi + 1) % groups.length && base(g.src) === m[2]);
      if (gi < 0 || gj < 0) continue;
      const cut = Number(groups[gi].sc[groups[gi].sc.length - 1].visual.seam ?? NaN);
      const from = Number(groups[gj].sc[0].visual.from ?? 0);
      const last = gi === groups.length - 1;
      if (Math.abs(cut - Number(m[3])) > 0.02 || (!last && Math.abs(from - Number(m[4])) > 0.02)) off++;
      if (/poor landing match/.test(line)) { poor++; warn("retake", `${m[1]} -> ${m[2]}: the take lands poorly on the next painting (difference ${m[5]}); a new take (about ${takesOf(fmt)?.credits ?? 90} credits) would join cleaner`); }
    }
    if (off) warn("joins", `${off} join${off === 1 ? " is" : "s are"} not timed by today's join rule (cut before the bridge peak, the loop fade): Recheck joins`);
    else ok("take joins are timed by today's rule");
    if (!poor) ok("every take lands on its next painting");
  }
}

// 5. sounds: no recording twice (vary.py)
if (voiced && (voiced.scenes ?? []).some((s) => (s.visual?.sfx ?? []).length) && existsSync(PY)) {
  const r = run(PY, ["scripts/sfx/vary.py", voicedRel]);
  const bad = r.out.split(/\r?\n/).filter((l) => /repeat|twice|longer than its loop/i.test(l) && !/no recording repeats/i.test(l));
  if (r.status !== 0 || bad.length) for (const l of (bad.length ? bad : [r.out.trim().split("\n").pop()])) warn("sounds", l.trim());
  else ok("no sound recording repeats");
}

// 6. the preview: rendered from the storyboard as it is now?
const prev = `out/${slug}-preview.mp4`;
if (voiced && has(prev) && mt(voicedRel) > mt(prev)) warn("preview", "the storyboard changed after the preview was rendered: render the preview again");

console.log(`\n${errors || warns ? `${errors} to fix, ${warns} to look at` : "Everything follows today's rules"} (${n}/${slug})`);
process.exit(0);
