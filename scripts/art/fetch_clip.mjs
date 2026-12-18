// Usage: node scripts/art/fetch_clip.mjs <video-url> <slug> <name>
//   e.g. node scripts/art/fetch_clip.mjs https://cdn.openart.ai/.../clip.mp4 pandora clip-scene-2-price
//
// Brings a finished AI clip (image-to-video from an approved painting) into the pipeline:
// 1. downloads it to art/videos/<slug>/clips/<name>.mp4 (the kept source),
//    streamed to disk with a 120 s timeout and a 200 MB cap,
// 2. validates it (real MP4, video track, 1-15.5 s: 15 s for a camera-led take, owner 2026-12-16) before anything is
//    copied; a soundtrack (Vivix always adds one) is removed, the download with it kept in clips/originals/,
// 3. re-encodes it with a keyframe on every frame (scripts/video/make_seekable.mjs; the
//    download is kept in clips/originals/), which the renderer needs,
// 4. copies it to renderer/public/assets/<slug>/<name>.mp4 for the storyboard,
// 5. writes clips/<name>-frames.jpg (5 frames side by side) to review the clip by eye,
// 6. appends one provenance line to art/videos/<slug>/art-notes.md,
// 7. prints the "clip" visual to paste into the storyboard (src + clipSec).
// Never overwrites: stops if either file already exists (name a new version -v2, -v3, ...).
//   node scripts/art/fetch_clip.mjs --frames <slug> <name>   makes only the frame sheet for a clip fetched earlier.
import { copyFileSync, existsSync, mkdirSync, writeFileSync, appendFileSync, unlinkSync, statSync, readdirSync, mkdtempSync, rmSync, createWriteStream, openSync, readSync, closeSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { pipeline } from "node:stream/promises";
import { Readable, Transform } from "node:stream";
import { ROOT, mp4Seconds, mp4Keyframes } from "../lib.mjs";

const MAX_BYTES = 200 * 1024 * 1024; // 200 MB download cap
const DOWNLOAD_TIMEOUT_MS = 120_000; // 120 s download timeout

/** 5 frames of a clip in one labelled JPG (Remotion's ffmpeg grabs them, the project's Python tiles them). */
function frameSheet(clip, sec, out) {
  const rem = join(ROOT, "renderer", "node_modules", "@remotion");
  const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
  const ffmpeg = comp && [join(rem, comp, "ffmpeg.exe"), join(rem, comp, "ffmpeg")].find(existsSync);
  const python = [join(ROOT, ".venv", "Scripts", "python.exe"), join(ROOT, ".venv", "bin", "python")].find(existsSync);
  if (!ffmpeg || !python) { console.log("WARN  frame sheet skipped: Remotion's ffmpeg or the .venv Python is missing"); return false; }
  const tmp = mkdtempSync(join(tmpdir(), "clip-frames-"));
  try {
    const times = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.max(0, Math.min(sec - 0.1, sec * f)));
    const pngs = [];
    for (const [i, t] of times.entries()) {
      const png = join(tmp, `f${i}.png`);
      const r = spawnSync(ffmpeg, ["-v", "error", "-y", "-ss", t.toFixed(2), "-i", clip, "-frames:v", "1", "-vf", "scale=432:-2", png]);
      if (r.status !== 0 || !existsSync(png)) { console.log("WARN  frame sheet skipped: ffmpeg could not read a frame"); return false; }
      pngs.push(`${png}|${t.toFixed(1)}s`);
    }
    const code = [
      "import sys",
      "from PIL import Image, ImageDraw",
      "out, items = sys.argv[1], [a.rsplit('|', 1) for a in sys.argv[2:]]",
      "ims = [(Image.open(p).convert('RGB'), t) for p, t in items]",
      "w, h = ims[0][0].size",
      "s = Image.new('RGB', (w * len(ims) + 8 * (len(ims) - 1), h + 34), (20, 20, 20))",
      "d = ImageDraw.Draw(s)",
      "for i, (im, t) in enumerate(ims):",
      "    s.paste(im, (i * (w + 8), 34)); d.text((i * (w + 8) + 8, 10), t, fill=(230, 230, 230))",
      "s.save(out, quality=88)",
    ].join("\n");
    const r = spawnSync(python, ["-I", "-c", code, out, ...pngs], { stdio: ["ignore", "inherit", "inherit"] });
    if (r.status !== 0) { console.log("WARN  frame sheet skipped: tiling failed"); return false; }
    return true;
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

/** Stream a download to disk with a timeout and a size cap; on failure the partial file is deleted. */
async function downloadToFile(url, dest) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) { console.error(`ERROR download failed: HTTP ${res.status}`); process.exit(1); }
    const len = res.headers.get("content-length");
    if (len && Number(len) > MAX_BYTES) {
      console.error(`ERROR download too large: ${(Number(len) / 1024 / 1024).toFixed(1)} MB exceeds the 200 MB limit`);
      process.exit(1);
    }
    if (!res.body) { console.error("ERROR download failed: no response body"); process.exit(1); }
    let received = 0;
    const counter = new Transform({
      transform(chunk, _enc, cb) {
        received += chunk.length;
        if (received > MAX_BYTES) cb(new Error(`download exceeds the 200 MB limit (${(received / 1024 / 1024).toFixed(1)} MB received)`));
        else cb(null, chunk);
      },
    });
    await pipeline(Readable.fromWeb(res.body), counter, createWriteStream(dest));
  } catch (e) {
    try { if (existsSync(dest)) unlinkSync(dest); } catch { /* partial file already gone */ }
    if (e?.name === "AbortError") console.error("ERROR download timed out after 120 seconds");
    else console.error(`ERROR download failed: ${e?.message ?? e}`);
    process.exit(1);
  } finally { clearTimeout(timer); }
}

/** ffprobe: Remotion's bundled one if present, else the system ffprobe. Returns null if none is available. */
function findFfprobe() {
  const rem = join(ROOT, "renderer", "node_modules", "@remotion");
  const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
  const bundled = comp && [join(rem, comp, "ffprobe.exe"), join(rem, comp, "ffprobe")].find(existsSync);
  return bundled || "ffprobe";
}

/** Probe a clip with ffprobe. Returns { duration, width, height, frames, hasVideo, hasAudio } or null if ffprobe is unavailable. */
function probeClip(file) {
  const r = spawnSync(findFfprobe(), ["-v", "error", "-show_entries", "stream=index,codec_type,codec_name,width,height,nb_frames", "-show_entries", "format=duration", "-of", "json", file], { encoding: "utf8" });
  if (r.error) {
    if (r.error.code === "ENOENT") console.log("WARN  ffprobe not available; skipping ffprobe validation");
    else console.log(`WARN  ffprobe could not run (${r.error.message}); skipping ffprobe validation`);
    return null;
  }
  if (r.status !== 0) { console.error(`ERROR ffprobe could not read ${file.slice(ROOT.length + 1)}`); process.exit(1); }
  let data;
  try { data = JSON.parse(r.stdout); } catch { console.error("ERROR ffprobe returned output that could not be parsed"); process.exit(1); }
  const streams = data.streams ?? [];
  const video = streams.find((s) => s.codec_type === "video");
  const duration = data.format?.duration ? parseFloat(data.format.duration) : null;
  const frames = video?.nb_frames && video.nb_frames !== "N/A" ? Number(video.nb_frames) : null;
  return {
    duration: Number.isFinite(duration) ? duration : null,
    width: video?.width ?? null,
    height: video?.height ?? null,
    frames: Number.isFinite(frames) ? frames : null,
    hasVideo: !!video,
    hasAudio: streams.some((s) => s.codec_type === "audio"),
  };
}

/** Validate a downloaded clip before it is copied anywhere. Returns the ffprobe result (or null). */
function validateClip(file) {
  const fd = openSync(file, "r");
  try {
    const head = Buffer.alloc(12);
    readSync(fd, head, 0, 12, 0);
    if (head.indexOf("ftyp") !== 4) { console.error("ERROR the download is not an MP4 file"); process.exit(1); }
  } finally { closeSync(fd); }
  const probe = probeClip(file);
  if (!probe) return null;
  if (!probe.hasVideo) { console.error("ERROR the clip has no video track"); process.exit(1); }
  if (probe.duration != null && (probe.duration < 1 || probe.duration > 15.5)) {
    console.error(`ERROR the clip is ${probe.duration.toFixed(2)}s; expected 1-15 seconds`);
    process.exit(1);
  }
  // Vivix's 9:16 comes out 720x1264 (the renderer covers the frame)
  if (probe.width && probe.height && !((probe.width === 720 && (probe.height === 1280 || probe.height === 1264)) || (probe.width === 1280 && probe.height === 720))) {
    console.log(`WARN  clip resolution is ${probe.width}x${probe.height}; expected 720x1280 (720x1264 from Vivix) or 1280x720`);
  }
  return probe;
}

/** Duration (seconds) and frame count, from the manual MP4 parser with an ffprobe fallback. Never throws. */
function clipInfo(file, probe) {
  let sec = null;
  let frames = null;
  try { sec = Math.round(mp4Seconds(file) * 1000) / 1000; } catch { console.log("WARN  manual MP4 duration parser failed; using ffprobe duration"); }
  try { frames = mp4Keyframes(file).frames; } catch { console.log("WARN  manual MP4 keyframe parser failed; frame count from ffprobe if available"); }
  if (sec == null && probe?.duration != null) sec = Math.round(probe.duration * 1000) / 1000;
  if (frames == null && probe?.frames != null) frames = probe.frames;
  if (sec == null) { console.error("ERROR could not read the clip duration (MP4 parser and ffprobe both failed)"); process.exit(1); }
  return { sec, frames };
}

/** Append one provenance line to art-notes.md (created with a short header only if it does not exist). */
function appendProvenance(artDir, name, url, sec, frames, mb) {
  const notes = join(artDir, "art-notes.md");
  try {
    if (!existsSync(notes)) writeFileSync(notes, "# Art notes\n\n");
    const date = new Date().toISOString().slice(0, 10);
    appendFileSync(notes, `- ${date} clip ${name}: ${url} — ${sec}s, ${frames ?? "unknown"} frames, ${mb} MB\n`);
  } catch (e) { console.log(`WARN  could not append provenance to art-notes.md (${e?.message ?? e})`); }
}

// --frames <slug> <name>: only make the frame sheet for a clip fetched earlier (never overwrites it)
if (process.argv[2] === "--frames") {
  const [, fslug, fname] = process.argv.slice(2);
  const ok = (s) => /^[a-z0-9][a-z0-9-]*$/.test(s ?? "");
  if (!ok(fslug) || !ok(fname)) { console.error("Usage: node scripts/art/fetch_clip.mjs --frames <slug> <name>"); process.exit(1); }
  const clip = join(ROOT, "art", "videos", fslug, "clips", `${fname}.mp4`);
  const out = join(ROOT, "art", "videos", fslug, "clips", `${fname}-frames.jpg`);
  if (!existsSync(clip)) { console.error(`ERROR no clip art/videos/${fslug}/clips/${fname}.mp4`); process.exit(1); }
  if (existsSync(out)) { console.log(`OK    art/videos/${fslug}/clips/${fname}-frames.jpg already exists`); process.exit(0); }
  const { sec } = clipInfo(clip, probeClip(clip));
  if (!frameSheet(clip, sec, out)) process.exit(1);
  console.log(`Frames  art/videos/${fslug}/clips/${fname}-frames.jpg`);
  process.exit(0);
}

const [url, slug, name] = process.argv.slice(2);
if (!url || !slug || !name) { console.error("Usage: node scripts/art/fetch_clip.mjs <video-url> <slug> <name>"); process.exit(1); }
if (!/^https:\/\//.test(url)) { console.error("ERROR the URL must start with https://"); process.exit(1); }
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug) || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  console.error("ERROR slug and name: lower-case letters, digits and hyphens only (no extension)"); process.exit(1);
}

const artDir = join(ROOT, "art", "videos", slug);
if (!existsSync(artDir)) { console.error(`ERROR no art folder art/videos/${slug}/ (wrong slug?)`); process.exit(1); }
const clipDir = join(artDir, "clips");
const keep = join(clipDir, `${name}.mp4`);
const assetDir = join(ROOT, "renderer", "public", "assets", slug);
const asset = join(assetDir, `${name}.mp4`);
for (const p of [keep, asset]) {
  if (existsSync(p)) { console.error(`ERROR ${p.slice(ROOT.length + 1)} already exists; use a new name (e.g. ${name}-v2)`); process.exit(1); }
}

mkdirSync(clipDir, { recursive: true });
await downloadToFile(url, keep);

// Validate before anything is copied: a bad clip stops here, the download is kept for inspection.
const probe = validateClip(keep);

// A soundtrack (Vivix always adds one; owner 2026-12-16) never reaches the video: our own voice, music and sound
// effects play over the pictures. The download with its sound is kept in clips/originals/<name>.with-audio.mp4.
if (probe?.hasAudio) {
  const rem = join(ROOT, "renderer", "node_modules", "@remotion");
  const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
  const ffmpeg = (comp && [join(rem, comp, "ffmpeg.exe"), join(rem, comp, "ffmpeg")].find(existsSync)) || "ffmpeg";
  const origDir = join(clipDir, "originals");
  mkdirSync(origDir, { recursive: true });
  const withAudio = join(origDir, `${name}.with-audio.mp4`);
  if (existsSync(withAudio)) { console.error(`ERROR ${withAudio.slice(ROOT.length + 1)} already exists; use a new name (e.g. ${name}-v2)`); process.exit(1); }
  copyFileSync(keep, withAudio);
  const r = spawnSync(ffmpeg, ["-v", "error", "-y", "-i", withAudio, "-map", "0:v:0", "-c:v", "copy", "-an", keep], { stdio: "inherit" });
  if (r.status !== 0) { console.error("ERROR could not remove the clip's soundtrack; the download is kept in clips/originals/"); process.exit(1); }
  console.log(`OK    soundtrack removed (the download with it: art/videos/${slug}/clips/originals/${name}.with-audio.mp4)`);
}

const fix = spawnSync(process.execPath, [join(ROOT, "scripts", "video", "make_seekable.mjs"), keep], { stdio: "inherit" });
if (fix.status !== 0) { console.error("ERROR make_seekable failed; the download is kept, nothing was copied to the assets"); process.exit(1); }

mkdirSync(assetDir, { recursive: true });
copyFileSync(keep, asset);

const { sec, frames: frameCount } = clipInfo(asset, probe);
const mb = (statSync(asset).size / 1024 / 1024).toFixed(1);

// Frame sheet for review (a clip can't be watched by Claude): 5 frames side by side, timed labels.
const frames = join(clipDir, `${name}-frames.jpg`);
const sheet = frameSheet(keep, sec, frames);
appendProvenance(artDir, name, url, sec, frameCount, mb);
console.log(`\nKept    art/videos/${slug}/clips/${name}.mp4`);
console.log(sheet ? `Frames  art/videos/${slug}/clips/${name}-frames.jpg` : "Frames  (not made; see the warning above)");
console.log(`Asset   renderer/public/assets/${slug}/${name}.mp4  (${sec}s, ${frameCount ?? "unknown"} frames, ${mb} MB)`);
console.log(`Visual  ${JSON.stringify({ type: "clip", src: `assets/${slug}/${name}.mp4`, clipSec: sec })}`);
console.log("Reminder log this clip's credits (70 for a PixVerse clip, about 90 for a 15 s Vivix take) in docs/credits-ledger.json (and art-notes.md).");
