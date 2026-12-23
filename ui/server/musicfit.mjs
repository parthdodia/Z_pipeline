// Music loops fit the video (owner, 2026-12-22: Ashvatthama's ending note did not meet its opening note after the video
// went from 59.4 s to 56.4 s while its music loop stayed 59.4 s). Studio keeps a looping score exactly as long as the
// video without the owner: after every voice run, and before any preview or final render, a loop that no longer fits
// is remade at the new length from the same music (scripts/music/fit_loop.py; no credits).
import { readFileSync } from "node:fs";
import { readJsonSafe, voicedRel, abs } from "./files.mjs";
import { updateStatus, event } from "./status.mjs";

/** Seconds of a PCM WAV from its header, or null. */
function wavSeconds(rel) {
  try {
    const b = readFileSync(abs(rel));
    if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") return null;
    let byteRate = 0;
    for (let o = 12; o + 8 <= b.length; ) {
      const id = b.toString("ascii", o, o + 4), size = b.readUInt32LE(o + 4);
      if (id === "fmt ") byteRate = b.readUInt32LE(o + 16);
      if (id === "data") return byteRate ? Math.min(size, b.length - o - 8) / byteRate : null;
      o += 8 + size + (size % 2);
    }
  } catch { /* missing or unreadable */ }
  return null;
}

/** The voiced video's music loop and both lengths when they differ by more than 0.1 s, else null. */
export function loopMisfit(slug) {
  const sb = readJsonSafe(voicedRel(slug));
  const music = sb?.audio?.music;
  if (!music || !(sb.audio.musicLoop || /-loop\.wav$/i.test(music))) return null;
  const total = (sb.scenes ?? []).reduce((n, s) => n + (Number(s.durationSec) || 0), 0);
  const secs = wavSeconds(`renderer/public/${music}`);
  if (secs == null || Math.abs(secs - total) <= 0.1) return null;
  return { niche: sb.meta?.niche ?? null, music, secs, total };
}

function fit(slug, ctx, enqueue, why) {
  const m = loopMisfit(slug);
  if (!m) return;
  try {
    enqueue("musicfit", { slug }, ctx);
    if (m.niche) updateStatus(m.niche, slug, (st) => event(st, `music loop ${m.music.split("/").pop()} is ${m.secs.toFixed(1)}s but the video is ${m.total.toFixed(1)}s; ${why}`, "studio"));
  } catch (e) { if (!/Already/.test(e.message)) console.error("music fit:", e.message); }
}

/** After a voice run: fit the loop to the new length. */
export function musicFitAfterVoice(job, ctx, enqueue) {
  if (job.command !== "voice" || job.state !== "ok") return;
  const slug = job.args?.slug ?? job.slug;
  if (slug) fit(slug, ctx, enqueue, "remaking it at the video's length");
}

/** Before a preview or final render is queued: fit the loop first (same video: in order). */
export function musicFitBeforeRender(command, args, ctx, enqueue) {
  if (!["preview", "final"].includes(command) || !args?.slug) return;
  fit(args.slug, ctx, enqueue, "remaking it at the video's length before the render");
}

/** After a fit run: one line in the video's history. */
export function afterMusicFit(job) {
  if (job.command !== "musicfit" || !job.args?.slug) return;
  const sb = readJsonSafe(voicedRel(job.args.slug));
  const n = job.niche ?? sb?.meta?.niche;
  if (!n) return;
  const text = job.state === "ok"
    ? `music loop fitted to the video's length: ${String(sb?.audio?.music ?? "").split("/").pop()}`
    : "the music loop could not be fitted by itself: pick or make the music on the Music card (see the job log)";
  try { updateStatus(n, job.args.slug, (st) => event(st, text, "studio")); } catch (e) { console.error("music fit history:", e.message); }
}
