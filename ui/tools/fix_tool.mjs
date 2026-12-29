// Helpers for Studio's fix runs (docs/prd-in-app-fixes.md): what is on screen at a time, frames from the preview,
// and frames rendered from the storyboard as it is now (to check a fix without rendering the whole preview).
//
//   node ui/tools/fix_tool.mjs where <slug> <seconds>
//       the scene playing at that time (voiced storyboard), its start and end, words, picture settings, neighbours
//   node ui/tools/fix_tool.mjs frames <slug> <seconds> [--span 1] [--count 5]
//       frames from the rendered preview (out/<slug>-preview.mp4) around that time, side by side in one JPG
//   node ui/tools/fix_tool.mjs render <slug> <from seconds> <to seconds> [--count 6]
//       renders the voiced storyboard as it is now for that stretch (at most 4 s, quarter size) and puts
//       <count> of its frames side by side in one JPG
//
// Images go to ui/state/fix/<slug>/ (never overwritten: each has a time stamp). Read them with the Read tool.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT } from "../../scripts/lib.mjs";
import { syncVoiced } from "../server/files.mjs";

const [cmd, slug, ...rest] = process.argv.slice(2);
const die = (m) => { console.error(`ERROR ${m}`); process.exit(1); };
if (!cmd || !slug) die("usage: fix_tool.mjs where|frames|render <slug> ... (see the top of the file)");
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) die(`bad slug: ${slug}`);

const opt = (name, def) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? Number(rest[i + 1]) : def; };
const nums = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--"))).map(Number);
if (nums.some((x) => !Number.isFinite(x) || x < 0)) die("times are seconds, 0 or more");

const voicedPath = join(ROOT, "storyboards", `${slug}.voiced.storyboard.json`);
const loadVoiced = () => { if (!existsSync(voicedPath)) die(`no voiced storyboard for ${slug} (run voice first)`); return JSON.parse(readFileSync(voicedPath, "utf8")); };
const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-");
const outDir = join(ROOT, "ui", "state", "fix", slug);
const rel = (p) => p.slice(ROOT.length + 1).split("\\").join("/");

function ffmpegPath() {
  const rem = join(ROOT, "renderer", "node_modules", "@remotion");
  const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
  const f = comp && [join(rem, comp, "ffmpeg.exe"), join(rem, comp, "ffmpeg")].find(existsSync);
  if (!f) die("Remotion's ffmpeg not found (npm install inside renderer/)");
  return f;
}
const ff = (args) => {
  const r = spawnSync(ffmpegPath(), ["-hide_banner", "-loglevel", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) die(`ffmpeg: ${(r.stderr || "").trim().split("\n").pop()}`);
};
/** Several images side by side, each scaled to `w` px wide, into one JPG (Pillow from the project's .venv; Remotion's ffmpeg has no filters). */
const TILE = "import sys\nfrom PIL import Image\nout, w, *fs = sys.argv[1:]\nw = int(w)\nims = [Image.open(f).convert('RGB') for f in fs]\nims = [i.resize((w, max(1, round(i.height * w / i.width)))) for i in ims]\nh = max(i.height for i in ims)\nsheet = Image.new('RGB', (w * len(ims) + 6 * (len(ims) - 1), h), (20, 20, 20))\nfor k, i in enumerate(ims):\n    sheet.paste(i, (k * (w + 6), 0))\nsheet.save(out, quality=88)\n";
function strip(images, out, w = 270) {
  const py = join(ROOT, ".venv", "Scripts", "python.exe");
  if (!existsSync(py)) die("Python venv not found at .venv");
  const r = spawnSync(py, ["-I", "-c", TILE, out, String(w), ...images], { encoding: "utf8" });
  if (r.status !== 0) die(`tiling the frames failed: ${(r.stderr || "").trim().split("\n").pop()}`);
}

/** Scenes with their start and end on the voiced timeline. */
function timeline(sb) {
  let t = 0;
  return sb.scenes.map((s) => { const a = t; t += Number(s.durationSec ?? 0); return { s, start: a, end: t }; });
}
const brief = (v) => {
  if (!v) return "(no picture: a bookend scene)";
  const keep = ["type", "src", "endSrc", "from", "seam", "blend", "clipSec", "fit", "tail", "motion", "snap", "punch", "title", "caption"];
  const o = Object.fromEntries(keep.filter((k) => v[k] !== undefined).map((k) => [k, v[k]]));
  if (v.lead) o.lead = { src: v.lead.src, dolly: v.lead.dolly };
  if (v.plan) o.plan = { id: v.plan.id, transition: v.plan.transition, bridge: v.plan.bridge, take: v.plan.take };
  if (v.sfx?.length) o.sfx = v.sfx.map((c) => `${c.sound}${c.word ? `@${c.word}` : ""}`).join(", ");
  return JSON.stringify(o);
};

if (cmd === "where") {
  const [t] = nums;
  if (t == null) die("give the time in seconds");
  const sb = loadVoiced();
  const tl = timeline(sb);
  const total = tl.length ? tl[tl.length - 1].end : 0;
  const k = tl.findIndex((x) => t >= x.start && t < x.end);
  const i = k >= 0 ? k : tl.length - 1;
  console.log(`${slug}: ${total.toFixed(2)} s, ${tl.length} scenes, ${sb.meta?.fps ?? 30} fps. At ${t.toFixed(2)} s (frame ${Math.round(t * (sb.meta?.fps ?? 30))}):`);
  for (const j of [i - 1, i, i + 1]) {
    if (j < 0 || j >= tl.length) continue;
    const x = tl[j];
    const mark = j === i ? ">>" : "  ";
    console.log(`${mark} scene ${x.s.id}  ${x.start.toFixed(2)}-${x.end.toFixed(2)} s${j === i ? `  (${(t - x.start).toFixed(2)} s in, ${(x.end - t).toFixed(2)} s before the next scene)` : ""}`);
    console.log(`     words: ${x.s.narration ? `"${x.s.narration}"` : "(none)"}`);
    console.log(`     picture: ${brief(x.s.visual)}`);
  }
  if (t >= total - 0.6) console.log("Near the end: the last 0.5 s fades take 1's opening in, so the replay loops (renderer TakeTrack).");
  process.exit(0);
}

if (cmd === "frames") {
  const [t] = nums;
  if (t == null) die("give the time in seconds");
  const span = Math.min(4, Math.max(0.1, opt("span", 1)));
  const count = Math.min(8, Math.max(1, Math.round(opt("count", 5))));
  const video = join(ROOT, "out", `${slug}-preview.mp4`);
  if (!existsSync(video)) die(`no preview for ${slug} (out/${slug}-preview.mp4): render the preview first`);
  mkdirSync(outDir, { recursive: true });
  const id = stamp();
  const times = Array.from({ length: count }, (_, i) => Math.max(0, count === 1 ? t : t - span + (2 * span * i) / (count - 1)));
  const files = times.map((x, i) => {
    const f = join(outDir, `.${id}-${i}.jpg`);
    ff(["-ss", x.toFixed(3), "-i", video, "-frames:v", "1", "-q:v", "3", f]);
    return f;
  });
  const out = join(outDir, `preview-${id}-at-${t.toFixed(2)}s.jpg`);
  strip(files, out);
  for (const f of files) rmSync(f, { force: true });
  console.log(`Wrote ${rel(out)}`);
  console.log(`Left to right, from the preview as rendered: ${times.map((x) => `${x.toFixed(2)} s`).join(", ")}`);
  process.exit(0);
}

if (cmd === "render") {
  const [a, b] = nums;
  if (a == null || b == null || b <= a) die("give a start and an end time in seconds (end after start)");
  if (b - a > 4) die("at most 4 s at a time");
  const count = Math.min(8, Math.max(2, Math.round(opt("count", 6))));
  // a fix just changed the storyboard: copy its picture changes into the voiced storyboard first (as Studio does)
  if (syncVoiced(slug)) console.log("Copied the storyboard's picture changes into the voiced storyboard (voice kept).");
  const sb = loadVoiced();
  const fps = sb.meta?.fps ?? 30;
  const total = timeline(sb).pop()?.end ?? 0;
  const last = Math.max(0, Math.round(total * fps) - 1);
  const f0 = Math.min(last, Math.round(a * fps)), f1 = Math.min(last, Math.round(b * fps));
  mkdirSync(outDir, { recursive: true });
  const id = stamp();
  const seq = join(outDir, `tmp-render-${id}`);
  const gl = sb.scenes.some((s) => s.visual?.type === "painting") ? ["--gl=angle"] : [];
  console.log(`Rendering frames ${f0}-${f1} of ${slug} (the voiced storyboard as it is now, quarter size) ...`);
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", "Short", seq, `--props=${voicedPath}`, `--frames=${f0}-${f1}`,
    "--sequence", "--image-format=jpeg", "--scale=0.25", "--log=error", ...gl],
  { cwd: join(ROOT, "renderer"), encoding: "utf8", shell: process.platform === "win32" });
  if (r.status !== 0) { rmSync(seq, { recursive: true, force: true }); die(`render failed: ${((r.stderr || "") + (r.stdout || "")).replace(/\x1b\[[0-9;]*m/g, "").split("\n").find((l) => /Error/.test(l))?.trim() ?? "see the log"}`); }
  const frames = existsSync(seq) ? readdirSync(seq).filter((f) => /\.jpe?g$/i.test(f)).sort() : [];
  if (!frames.length) die("the render wrote no frames");
  const pick = Array.from({ length: Math.min(count, frames.length) }, (_, i) => frames[Math.round((i * (frames.length - 1)) / Math.max(1, Math.min(count, frames.length) - 1))]);
  const out = join(outDir, `render-${id}-${a.toFixed(2)}-${b.toFixed(2)}s.jpg`);
  strip(pick.map((f) => join(seq, f)), out);
  const secs = pick.map((f) => (f0 + frames.indexOf(f)) / fps);
  rmSync(seq, { recursive: true, force: true });
  console.log(`Wrote ${rel(out)}`);
  console.log(`Left to right, as the storyboard renders now: ${secs.map((x) => `${x.toFixed(2)} s`).join(", ")}`);
  process.exit(0);
}

die(`unknown command: ${cmd} (where, frames, render)`);
