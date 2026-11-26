// Usage: node scripts/video/make_seekable.mjs <clip.mp4> [<clip.mp4> ...]
//
// Re-encodes a video clip (an intro/outro or any overlay) so every frame is a keyframe. Remotion
// reads overlay videos frame by frame from many tabs at once; a clip with one keyframe at the
// start makes that fail at random ("No frame found at position ..."). An all-keyframe clip can
// be read at any frame on its own.
//
// - H.264, CRF 14 (visually lossless), every frame a keyframe; frame rate, size, frame count
//   and audio are kept (audio is copied as is). Files get larger (about 2-3x).
// - Uses Remotion's own ffmpeg (renderer/node_modules/@remotion/compositor-*), nothing global.
// - The original is kept in an originals/ folder next to the clip (never deleted); the new file
//   takes the original name, so niche configs and storyboards stay the same.
// - Clips that already have a keyframe on every frame are left alone.
// After fixing a niche's bookend clip, run voice again so each video's assets get the new copy.
import { existsSync, mkdirSync, readdirSync, renameSync, statSync, unlinkSync } from "node:fs";
import { join, resolve, dirname, basename, extname, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, mp4Keyframes } from "../lib.mjs";

const files = process.argv.slice(2);
if (!files.length) { console.error("Usage: node scripts/video/make_seekable.mjs <clip.mp4> [...]"); process.exit(1); }

const rem = join(ROOT, "renderer", "node_modules", "@remotion");
const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
const ffmpeg = comp && [join(rem, comp, "ffmpeg.exe"), join(rem, comp, "ffmpeg")].find(existsSync);
if (!ffmpeg) { console.error("ERROR Remotion's ffmpeg not found; run npm install inside renderer/ first."); process.exit(1); }

const rel = (p) => relative(ROOT, p).split("\\").join("/");
let failed = 0;
for (const f of files) {
  const src = resolve(f);
  if (!existsSync(src) || extname(src).toLowerCase() !== ".mp4") { console.log(`ERROR ${f}: not an .mp4 file`); failed++; continue; }
  const before = mp4Keyframes(src);
  if (before.maxGap <= 1) { console.log(`OK    ${rel(src)} already has a keyframe on every frame (${before.frames} frames)`); continue; }
  const tmp = join(dirname(src), `${basename(src, ".mp4")}.seekable-tmp.mp4`);
  if (existsSync(tmp)) unlinkSync(tmp);
  const r = spawnSync(ffmpeg, [
    "-v", "error", "-i", src, "-map", "0",
    "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-g", "1", "-keyint_min", "1", "-sc_threshold", "0", "-pix_fmt", "yuv420p",
    "-c:a", "copy", "-movflags", "+faststart", tmp,
  ], { stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0 || !existsSync(tmp)) { console.log(`ERROR ${rel(src)}: ffmpeg failed`); failed++; continue; }
  const after = mp4Keyframes(tmp);
  if (after.maxGap > 1 || after.frames !== before.frames) {
    unlinkSync(tmp);
    console.log(`ERROR ${rel(src)}: the re-encode did not come out right (${after.keyframes}/${after.frames} keyframes, expected ${before.frames} frames); original left as is`);
    failed++;
    continue;
  }
  const keepDir = join(dirname(src), "originals");
  mkdirSync(keepDir, { recursive: true });
  let keep = join(keepDir, basename(src));
  if (existsSync(keep)) keep = join(keepDir, `${basename(src, ".mp4")}-${new Date().toISOString().replace(/[:.]/g, "-")}.mp4`);
  renameSync(src, keep);
  renameSync(tmp, src);
  const mb = (p) => (statSync(p).size / 1024 / 1024).toFixed(1);
  console.log(`OK    ${rel(src)}: ${before.keyframes} -> ${after.keyframes} keyframes in ${after.frames} frames, ${mb(keep)} MB -> ${mb(src)} MB (original kept: ${rel(keep)})`);
}
if (failed) process.exit(1);
