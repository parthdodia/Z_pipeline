// Usage (from renderer/): npm run render -- ../storyboards/<slug>.storyboard.json [--preview]
// Validates first, then renders the final into the video's own numbered folder:
// FinalCut/<NN>-<name>/<slug>-vN.mp4 with the next free N (counting every version anywhere in
// FinalCut/ and the older finals in out/). Never overwrites.
// The folder is the one whose video.json names this slug; a new video gets the next channel
// number (highest NN + 1) and a folder named after the first word of its slug.
// --preview renders at half resolution to out/<slug>-preview.mp4 (overwritten each time). When the
// video has background music, the preview is rendered WITHOUT it, and the music alone (same timing,
// ducking and fades as the final, at a fixed reference level) goes to out/<slug>-preview-music.wav,
// described by out/<slug>-preview.json. Studio plays the two together so the owner can set the music
// level live; the level is saved into the storyboards and the final renders with it.
import { readFileSync, existsSync, statSync, mkdirSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpus, freemem } from "node:os";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const preview = args.includes("--preview");
const file = args.find((a) => !a.startsWith("--"));
if (!file) { console.error("Usage: npm run render -- <storyboard.json> [--preview]"); process.exit(1); }
const sbPath = resolve(file);

const check = spawnSync(process.execPath, [join(root, "scripts/validate-storyboard.mjs"), sbPath], { stdio: "inherit" });
if (check.status !== 0) process.exit(check.status ?? 1);

const sb = JSON.parse(readFileSync(sbPath, "utf8"));
const outDir = join(root, "out"); // previews and tests
const finalDir = join(root, "FinalCut"); // approved finals only
mkdirSync(outDir, { recursive: true });
mkdirSync(finalDir, { recursive: true });

/** The video's numbered folder in FinalCut/ (created, with its video.json, if new). */
const videoFolder = () => {
  const dirs = readdirSync(finalDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const d of dirs) {
    const meta = join(finalDir, d, "video.json");
    if (existsSync(meta) && JSON.parse(readFileSync(meta, "utf8")).slug === sb.meta.slug) return join(finalDir, d);
  }
  const nums = dirs.map((d) => parseInt(d, 10)).filter((n) => !Number.isNaN(n));
  const number = (nums.length ? Math.max(...nums) : 0) + 1;
  const dir = join(finalDir, `${String(number).padStart(2, "0")}-${sb.meta.slug.split("-")[0]}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "video.json"), JSON.stringify({ number, slug: sb.meta.slug, title: sb.meta.title, niche: sb.meta.niche ?? null }, null, 2) + "\n");
  return dir;
};

let outFile;
if (preview) {
  outFile = join(outDir, `${sb.meta.slug}-preview.mp4`);
} else {
  const name = (n) => `${sb.meta.slug}-v${n}.mp4`;
  const all = [outDir, finalDir, ...readdirSync(finalDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(finalDir, d.name))];
  let n = 1;
  while (all.some((d) => existsSync(join(d, name(n))))) n++;
  outFile = join(videoFolder(), name(n));
}

const remotion = (out, props, extra = []) => {
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", "Short", out, `--props=${props}`, ...extra],
    { cwd: join(root, "renderer"), stdio: "inherit", shell: process.platform === "win32" });
  return r.status;
};

// The preview's music, rendered on its own (see the top of this file).
const DEFAULT_LEVEL = 0.08; // renderer/src/music.ts
const DEFAULT_LIFT = 1.6;
const split = preview && !!sb.audio?.music;
const tmp = [];
const tmpProps = (name, obj) => { const p = join(outDir, `.${sb.meta.slug}-${name}.props.json`); writeFileSync(p, JSON.stringify(obj)); tmp.push(p); return p; };
const cleanup = () => { for (const p of tmp) rmSync(p, { force: true }); };

// The old preview's description goes first, so a failed render never leaves it pointing at a new file.
if (preview) rmSync(join(outDir, `${sb.meta.slug}-preview.json`), { force: true });
let props = sbPath;
if (split) {
  const noMusic = structuredClone(sb);
  delete noMusic.audio.music;
  props = tmpProps("voice", noMusic);
}

const extra = [];
if (preview) extra.push("--scale=0.5");
// Painting scenes draw with WebGL, which headless Chrome on Windows only gets through ANGLE.
if (sb.scenes.some((s) => s.visual?.type === "painting")) extra.push("--gl=angle");

console.log(`\nRendering ${outFile}${split ? " (picture and voice; the music follows on its own)" : ""} ...`);
// With videos (AI clips, the intro/outro) Remotion's frame extraction fails at random ("No frame
// found at position ...", a different video each time) when free memory is low: its video frame
// cache is sized from free RAM, and many render tabs decoding clips at once push frames out before
// they are read (vishnu-born-human, 8 clips + outro, 3 GB of 15.5 GB free, 2026-11-30: failed with the
// default 7 tabs and with 3, rendered with 1). So a render with videos starts with as many tabs as free
// memory allows (one per 2 GB free, at most the default) and, if it still fails, tries again with 1.
const hasVideo = sb.scenes.some((s) => s.visual?.type === "clip") || (sb.overlays ?? []).length > 0;
const freeGB = freemem() / 1024 ** 3;
const defaultTabs = Math.max(1, Math.floor(cpus().length / 2));
const firstTabs = hasVideo ? Math.max(1, Math.min(defaultTabs, Math.floor(freeGB / 2))) : null;
if (firstTabs && firstTabs < defaultTabs) console.log(`${freeGB.toFixed(1)} GB of memory free: rendering with ${firstTabs} render tab${firstTabs === 1 ? "" : "s"} (of ${defaultTabs}) so the video clips decode reliably. Closing other programs makes it faster.`);
let status = remotion(outFile, props, firstTabs ? [...extra, `--concurrency=${firstTabs}`] : extra);
if (status !== 0 && hasVideo && firstTabs > 1) {
  console.log("\nRender failed; trying again with 1 render tab (--concurrency=1), the slowest and most reliable ...");
  status = remotion(outFile, props, [...extra, "--concurrency=1"]);
}
if (status !== 0) { cleanup(); console.error("Render failed."); process.exit(1); }

if (split) {
  // Same scenes, captions and length (they set the music's ducking and fades), no voice, no overlays,
  // blank pictures (nothing is drawn, so this takes seconds), at a reference level high enough that
  // Studio only ever turns it down: level / ref is the gain.
  const level = sb.audio.musicVolume ?? DEFAULT_LEVEL;
  const ratio = sb.audio.musicGapVolume != null && level > 0 ? sb.audio.musicGapVolume / level : DEFAULT_LIFT;
  const ref = Math.min(0.5, 1 / Math.max(1, ratio));
  const m = structuredClone(sb);
  delete m.audio.voice;
  delete m.overlays;
  for (const s of m.scenes) s.visual = { type: "text", text: "" };
  m.audio.musicVolume = ref;
  if (sb.audio.musicGapVolume != null) m.audio.musicGapVolume = Math.min(1, ref * ratio);
  const stem = join(outDir, `${sb.meta.slug}-preview-music.wav`);
  console.log(`\nRendering the preview's music on its own: ${stem} ...`);
  if (remotion(stem, tmpProps("music", m), ["--codec=wav", "--log=warn"]) !== 0) { cleanup(); console.error("Music render failed."); process.exit(1); }
  // What Studio needs to play it and to tell whether the preview still matches the voiced storyboard
  // (its hash without the music level, which changes without a new render).
  const mixFree = structuredClone(sb);
  delete mixFree.audio.musicVolume;
  delete mixFree.audio.musicGapVolume;
  writeFileSync(join(outDir, `${sb.meta.slug}-preview.json`), JSON.stringify({
    renderedAt: new Date().toISOString(),
    storyboard: file,
    voiced: "sha1:" + createHash("sha1").update(JSON.stringify(mixFree)).digest("hex"), // = voicedMixHash in ui/server/files.mjs
    music: sb.audio.music,
    stem: `out/${sb.meta.slug}-preview-music.wav`,
    stemLevel: ref,
    levelAtRender: level,
    gapRatio: ratio,
    maxLevel: ref,
  }, null, 2) + "\n");
}
cleanup();

const mb = (statSync(outFile).size / 1024 / 1024).toFixed(2);
const secs = sb.scenes.reduce((n, s) => n + s.durationSec, 0).toFixed(1);
console.log(`\nDone: ${outFile}\nDuration: ${secs}s  Size: ${mb} MB${split ? `\nMusic: out/${sb.meta.slug}-preview-music.wav (set its level on Studio's Preview card)` : ""}`);
