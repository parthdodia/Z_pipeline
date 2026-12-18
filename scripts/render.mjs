// Usage (from renderer/): npm run render -- ../storyboards/<slug>.storyboard.json [--preview]
// Validates first, then renders the final into the video's own numbered folder:
// FinalCut/<NN>-<slug>/<slug>-vN.mp4 with the next free N (counting every version anywhere in
// FinalCut/ and the older finals in out/). Never overwrites.
// The folder is the one whose video.json names this slug; a new video gets the next channel
// number (highest NN + 1) and a folder named after the first word of its slug.
// --preview renders at half resolution to out/<slug>-preview.mp4 (overwritten each time). When the
// video has background music, the preview is rendered WITHOUT it, and the music alone (same timing,
// ducking and fades as the final, at a fixed reference level) goes to out/<slug>-preview-music.wav,
// described by out/<slug>-preview.json. Studio plays the two together so the owner can set the music
// level live; the level is saved into the storyboards and the final renders with it.
// Sound effects the same way (owner, 2026-12-14): when scenes have sfx cues, the preview is rendered without them and
// they go, alone, to out/<slug>-preview-sfx.wav (blank pictures, no voice or music, so it takes seconds), so Studio's
// Sounds panel (under the Preview card) can set their level live. After a cue is changed there,
//   node scripts/render.mjs storyboards/<slug>.voiced.storyboard.json --sfx-stem
// renders only that sound track again (the preview video itself stays as it is). The final mixes everything.
import { readFileSync, existsSync, statSync, mkdirSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpus, freemem } from "node:os";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const preview = args.includes("--preview");
const sfxOnly = args.includes("--sfx-stem");
const file = args.find((a) => !a.startsWith("--"));
if (!file) { console.error("Usage: npm run render -- <storyboard.json> [--preview | --sfx-stem]"); process.exit(1); }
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
  // the whole slug (owner, 2026-12-17: "15-the" for the-minotaur was confusing)
  const dir = join(finalDir, `${String(number).padStart(2, "0")}-${sb.meta.slug}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "video.json"), JSON.stringify({ number, slug: sb.meta.slug, title: sb.meta.title, niche: sb.meta.niche ?? null }, null, 2) + "\n");
  return dir;
};

// ---- the preview's separate tracks: hashes shared with ui/server/files.mjs (voicedVideoHash, sfxHash) ----
const sha1 = (o) => "sha1:" + createHash("sha1").update(JSON.stringify(o)).digest("hex");
/** The storyboard without what Studio changes over a preview without a new video render: the music level, and the
 * sound-effect cues and level when the sounds have their own track. */
const videoHash = (o, noSfx) => {
  const c = structuredClone(o);
  if (c.audio) { delete c.audio.musicVolume; delete c.audio.musicGapVolume; if (noSfx) delete c.audio.sfxVolume; }
  if (noSfx) for (const s of c.scenes ?? []) if (s.visual) delete s.visual.sfx;
  return sha1(c);
};
const sfxHash = (o) => sha1((o.scenes ?? []).map((s) => [s.id, s.visual?.sfx ?? null]));
const SFX_REF = 1; // the sounds' track is rendered at sfxVolume 1; Studio's master level (0..1) is the gain
const hasSfx = sb.scenes.some((s) => (s.visual?.sfx ?? []).length);
const previewJson = join(outDir, `${sb.meta.slug}-preview.json`);
const remotionRun = (out, props, extra = []) =>
  spawnSync("npx", ["remotion", "render", "src/index.ts", "Short", out, `--props=${props}`, ...extra],
    { cwd: join(root, "renderer"), stdio: "inherit", shell: process.platform === "win32" }).status;
/** The sound effects alone: same scenes, captions and length (they set the timing and the dips under speech). */
const renderSfxStem = () => {
  const m = structuredClone(sb);
  if (m.audio) { delete m.audio.voice; delete m.audio.music; m.audio.sfxVolume = SFX_REF; }
  delete m.overlays;
  for (const s of m.scenes) s.visual = { type: "text", text: "", ...(s.visual?.sfx?.length ? { sfx: s.visual.sfx } : {}) };
  const props = join(outDir, `.${sb.meta.slug}-sfx.props.json`);
  writeFileSync(props, JSON.stringify(m));
  const stem = join(outDir, `${sb.meta.slug}-preview-sfx.wav`);
  console.log(`\nRendering the preview's sound effects on their own: ${stem} ...`);
  const st = remotionRun(stem, props, ["--codec=wav", "--log=warn"]);
  rmSync(props, { force: true });
  if (st !== 0) { console.error("Sound-effects render failed."); process.exit(1); }
  return { stem: `out/${sb.meta.slug}-preview-sfx.wav`, ref: SFX_REF, hash: sfxHash(sb), renderedAt: new Date().toISOString() };
};

if (sfxOnly) {
  // only the sounds' track, after a cue was changed in Studio; the preview video must still match
  const info = existsSync(previewJson) ? JSON.parse(readFileSync(previewJson, "utf8")) : null;
  if (!info?.sfxSplit || !existsSync(join(outDir, `${sb.meta.slug}-preview.mp4`))) { console.error("This preview has no separate sound-effects track: render the preview first."); process.exit(1); }
  if (info.voiced !== videoHash(sb, true)) { console.error("The preview is out of date (picture, voice or music changed): render the preview again."); process.exit(1); }
  if (!hasSfx) { info.sfx = { stem: null, ref: SFX_REF, hash: sfxHash(sb), renderedAt: new Date().toISOString() }; }
  else info.sfx = renderSfxStem();
  writeFileSync(previewJson, JSON.stringify(info, null, 2) + "\n");
  console.log(`\nDone: ${info.sfx.stem ?? "no sound effects left"} (play it with the preview in Studio's Sounds panel)`);
  process.exit(0);
}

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
const splitSfx = preview && hasSfx;
const tmp = [];
const tmpProps = (name, obj) => { const p = join(outDir, `.${sb.meta.slug}-${name}.props.json`); writeFileSync(p, JSON.stringify(obj)); tmp.push(p); return p; };
const cleanup = () => { for (const p of tmp) rmSync(p, { force: true }); };

// The old preview's description goes first, so a failed render never leaves it pointing at a new file.
if (preview) rmSync(previewJson, { force: true });
let props = sbPath;
if (split || splitSfx) {
  const lean = structuredClone(sb);
  if (split) delete lean.audio.music;
  if (splitSfx) for (const s of lean.scenes) if (s.visual) delete s.visual.sfx;
  props = tmpProps("voice", lean);
}

const extra = [];
if (preview) extra.push("--scale=0.5");
// Painting scenes draw with WebGL, which headless Chrome on Windows only gets through ANGLE.
if (sb.scenes.some((s) => s.visual?.type === "painting")) extra.push("--gl=angle");

console.log(`\nRendering ${outFile}${split || splitSfx ? ` (picture and voice; ${[split && "the music", splitSfx && "the sound effects"].filter(Boolean).join(" and ")} follow on their own)` : ""} ...`);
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

let mixInfo = null;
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
  mixInfo = { music: sb.audio.music, stem: `out/${sb.meta.slug}-preview-music.wav`, stemLevel: ref, levelAtRender: level, gapRatio: ratio, maxLevel: ref };
}
if (split || splitSfx) {
  // What Studio needs to play the separate tracks and to tell whether the preview still matches the voiced
  // storyboard: its hash without the music level (and the sound cues, when they have their own track), which
  // change without a new render (= voicedVideoHash in ui/server/files.mjs).
  writeFileSync(previewJson, JSON.stringify({
    renderedAt: new Date().toISOString(),
    storyboard: file,
    voiced: videoHash(sb, splitSfx),
    ...(mixInfo ?? {}),
    ...(splitSfx ? { sfxSplit: true, sfx: renderSfxStem() } : {}),
  }, null, 2) + "\n");
}
cleanup();

const mb = (statSync(outFile).size / 1024 / 1024).toFixed(2);
const secs = sb.scenes.reduce((n, s) => n + s.durationSec, 0).toFixed(1);
console.log(`\nDone: ${outFile}\nDuration: ${secs}s  Size: ${mb} MB${split ? `\nMusic: out/${sb.meta.slug}-preview-music.wav (set its level on Studio's Preview card)` : ""}${splitSfx ? `\nSound effects: out/${sb.meta.slug}-preview-sfx.wav (tweak them in the Sounds panel under the Preview card)` : ""}`);
