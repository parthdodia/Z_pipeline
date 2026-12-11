// Usage: node scripts/art/clip_tail.mjs <slug> <clip.mp4> [<clip.mp4> ...]
//
// A clip's "tail" (owner, 2026-12-10): when the narration of a scene runs longer than its clip, the
// renderer does not freeze on the last frame; the clip's exact last frame takes over as a still and is
// animated like a painting (depth parallax and camera). This tool makes that still and its depth map:
//   1. the frame the renderer shows last (clipSec - 0.06 s, as renderer/src/clips/Clip.tsx holds it),
//      extracted with Remotion's bundled ffmpeg -> art/videos/<slug>/clips/<clip>-last.png
//   2. its depth map (scripts/art/make_depth.py) -> <clip>-last.depth.png
//   3. both copied to renderer/public/assets/<slug>/
// It prints the storyboard value to put on the clip visual: "tail": { "src": ..., "depth": ... }.
// A clip is given by file name (clip-scene-1.mp4) or path; it is looked up in renderer/public/assets/<slug>/.
// Never overwrites: an existing still or depth map is kept and reused.
import { existsSync, copyFileSync, mkdirSync } from "node:fs";
import { basename, join, resolve, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mp4Seconds } from "../lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const [slug, ...clips] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug) || !clips.length) {
  console.error("Usage: node scripts/art/clip_tail.mjs <slug> <clip.mp4> [<clip.mp4> ...]");
  process.exit(1);
}
const FFMPEG = join(ROOT, "renderer/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const PY = join(ROOT, ".venv/Scripts/python.exe");
if (!existsSync(FFMPEG)) { console.error(`ffmpeg not found: ${FFMPEG} (run npm install in renderer/)`); process.exit(1); }

const assets = join(ROOT, "renderer/public/assets", slug);
const artClips = join(ROOT, "art/videos", slug, "clips");
mkdirSync(artClips, { recursive: true });
let failed = 0;
const out = {};

for (const c of clips) {
  const name = basename(c);
  const src = existsSync(join(assets, name)) ? join(assets, name) : resolve(c);
  if (!existsSync(src) || !name.endsWith(".mp4")) { console.error(`ERROR ${c}: no such clip in renderer/public/assets/${slug}/`); failed++; continue; }
  const stem = name.replace(/\.mp4$/, "");
  const still = join(artClips, `${stem}-last.png`);
  const depth = join(artClips, `${stem}-last.depth.png`);
  try {
    if (!existsSync(still)) {
      const at = Math.max(0, mp4Seconds(src) - 0.06).toFixed(3);
      const r = spawnSync(FFMPEG, ["-v", "error", "-ss", at, "-i", src, "-frames:v", "1", "-n", still], { encoding: "utf8" });
      if (r.status !== 0 || !existsSync(still)) throw new Error(`ffmpeg could not read the last frame: ${(r.stderr || "").trim().split("\n").pop()}`);
    }
    if (!existsSync(depth)) {
      const r = spawnSync(PY, [join(ROOT, "scripts/art/make_depth.py"), still], { encoding: "utf8" });
      if (r.status !== 0 || !existsSync(depth)) throw new Error(`make_depth.py failed: ${(r.stderr || r.stdout || "").trim().split("\n").pop()}`);
    }
    for (const f of [still, depth]) {
      const to = join(assets, basename(f));
      if (!existsSync(to)) copyFileSync(f, to);
    }
    out[name] = { src: `assets/${slug}/${stem}-last.png`, depth: `assets/${slug}/${stem}-last.depth.png` };
    console.log(`OK  ${name} -> ${stem}-last.png + depth`);
  } catch (e) {
    console.error(`ERROR ${name}: ${e.message}`);
    failed++;
  }
}
console.log(JSON.stringify(out, null, 2));
process.exit(failed ? 1 : 0);
