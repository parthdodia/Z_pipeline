// Usage: node scripts/art/fetch_clip.mjs <video-url> <slug> <name>
//   e.g. node scripts/art/fetch_clip.mjs https://cdn.openart.ai/.../clip.mp4 pandora clip-scene-2-price
//
// Brings a finished AI clip (image-to-video from an approved painting) into the pipeline:
// 1. downloads it to art/videos/<slug>/clips/<name>.mp4 (the kept source),
// 2. re-encodes it with a keyframe on every frame (scripts/video/make_seekable.mjs; the
//    download is kept in clips/originals/), which the renderer needs,
// 3. copies it to renderer/public/assets/<slug>/<name>.mp4 for the storyboard,
// 4. writes clips/<name>-frames.jpg (5 frames side by side) to review the clip by eye,
// 5. prints the "clip" visual to paste into the storyboard (src + clipSec).
// Never overwrites: stops if either file already exists (name a new version -v2, -v3, ...).
//   node scripts/art/fetch_clip.mjs --frames <slug> <name>   makes only the frame sheet for a clip fetched earlier.
import { copyFileSync, existsSync, mkdirSync, writeFileSync, statSync, readdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { ROOT, mp4Seconds, mp4Keyframes } from "../lib.mjs";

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

// --frames <slug> <name>: only make the frame sheet for a clip fetched earlier (never overwrites it)
if (process.argv[2] === "--frames") {
  const [, fslug, fname] = process.argv.slice(2);
  const ok = (s) => /^[a-z0-9][a-z0-9-]*$/.test(s ?? "");
  if (!ok(fslug) || !ok(fname)) { console.error("Usage: node scripts/art/fetch_clip.mjs --frames <slug> <name>"); process.exit(1); }
  const clip = join(ROOT, "art", "videos", fslug, "clips", `${fname}.mp4`);
  const out = join(ROOT, "art", "videos", fslug, "clips", `${fname}-frames.jpg`);
  if (!existsSync(clip)) { console.error(`ERROR no clip art/videos/${fslug}/clips/${fname}.mp4`); process.exit(1); }
  if (existsSync(out)) { console.log(`OK    art/videos/${fslug}/clips/${fname}-frames.jpg already exists`); process.exit(0); }
  if (!frameSheet(clip, mp4Seconds(clip), out)) process.exit(1);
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

const res = await fetch(url);
if (!res.ok) { console.error(`ERROR download failed: HTTP ${res.status}`); process.exit(1); }
const buf = Buffer.from(await res.arrayBuffer());
if (buf.indexOf("ftyp") !== 4) { console.error("ERROR the download is not an MP4 file"); process.exit(1); }
mkdirSync(clipDir, { recursive: true });
writeFileSync(keep, buf);

const fix = spawnSync(process.execPath, [join(ROOT, "scripts", "video", "make_seekable.mjs"), keep], { stdio: "inherit" });
if (fix.status !== 0) { console.error("ERROR make_seekable failed; the download is kept, nothing was copied to the assets"); process.exit(1); }

mkdirSync(assetDir, { recursive: true });
copyFileSync(keep, asset);

const sec = Math.round(mp4Seconds(asset) * 1000) / 1000;
const k = mp4Keyframes(asset);
const mb = (statSync(asset).size / 1024 / 1024).toFixed(1);

// Frame sheet for review (a clip can't be watched by Claude): 5 frames side by side, timed labels.
const frames = join(clipDir, `${name}-frames.jpg`);
const sheet = frameSheet(keep, sec, frames);
console.log(`\nKept    art/videos/${slug}/clips/${name}.mp4`);
console.log(sheet ? `Frames  art/videos/${slug}/clips/${name}-frames.jpg` : "Frames  (not made; see the warning above)");
console.log(`Asset   renderer/public/assets/${slug}/${name}.mp4  (${sec}s, ${k.frames} frames, ${mb} MB)`);
console.log(`Visual  ${JSON.stringify({ type: "clip", src: `assets/${slug}/${name}.mp4`, clipSec: sec })}`);
