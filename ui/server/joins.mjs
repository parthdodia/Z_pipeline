// Seamless joins (owner, 2026-12-21; docs/seamless-joins.md). Studio keeps the joins between camera-led takes right
// without the owner: (1) a render never uses stale joins: before a preview or final render, the joins are re-timed when
// the clips, the voice timings or the join overrides changed since they were last timed; (2) every take run is followed
// by the take check (shown on the Clips grid; never a remake on its own: the owner remakes); (4) every preview render is
// followed by the preview check, and a join that pops gets the longest fade (one automatic try) and a new render.
import { createHash } from "node:crypto";
import { statSync } from "node:fs";
import { exists, readJsonSafe, atomicWrite, voicedRel, niche, abs } from "./files.mjs";
import { updateStatus, event } from "./status.mjs";

const STAMP = (slug) => `ui/state/joins/${slug}.json`;
const OVERRIDES = (slug) => `art/videos/${slug}/joins-overrides.json`;
/** the longest fade (scripts/art/match_takes.py BLEND_MAX): a join already there that still pops needs a remake */
const FADE_MAX = 1.0;

/** The niche of a video whose every scene is a filled camera-led take clip, or null. */
export function takesVideo(slug) {
  const sb = readJsonSafe(voicedRel(slug));
  const n = sb?.meta?.niche;
  if (!n || !niche(n)?.cfg?.format?.takes) return null;
  const sc = sb.scenes ?? [];
  if (!sc.length || sc.some((s) => s.visual?.type !== "clip" || !s.visual.src)) return null;
  return n;
}

/** What the joins depend on: each scene's clip file (size, time) and voiced length, and the join overrides. */
export function joinsKey(slug) {
  const sb = readJsonSafe(voicedRel(slug));
  const parts = (sb?.scenes ?? []).map((s) => {
    const src = s.visual?.src ?? "";
    let st = null;
    try { const x = statSync(abs(`renderer/public/${src}`)); st = [x.size, Math.round(x.mtimeMs)]; } catch { /* missing */ }
    return [s.id, s.durationSec, src, st];
  });
  const ov = exists(OVERRIDES(slug)) ? readJsonSafe(OVERRIDES(slug)) : null;
  // quick transitions change where each take ends and starts (docs/prd-quick-transitions.md)
  const tr = (sb?.transitions ?? []).map((t) => [t.after, t.sec, t.src ?? null, t.rate ?? null]);
  return createHash("sha1").update(JSON.stringify(tr.length ? [parts, ov, tr] : [parts, ov])).digest("hex").slice(0, 16);
}

const stamp = (slug) => readJsonSafe(STAMP(slug)) ?? {};
const saveStamp = (slug, s) => atomicWrite(STAMP(slug), JSON.stringify(s, null, 1));
const history = (n, slug, text) => { try { updateStatus(n, slug, (st) => event(st, text, "studio")); } catch (e) { console.error("joins history:", e.message); } };

/** After a joins run that wrote: remember what they were timed for. */
export function markJoined(job) {
  if (job.command !== "joins" || !job.args?.write || job.state !== "ok") return;
  const slug = job.args.slug;
  saveStamp(slug, { ...stamp(slug), key: joinsKey(slug), at: new Date().toISOString() });
}

/** Before a preview or final render is queued: re-time the joins first when they are stale (same video: in order). */
export function joinsBeforeRender(command, args, ctx, enqueue) {
  if (!["preview", "final"].includes(command) || !args?.slug) return;
  const slug = args.slug;
  const n = takesVideo(slug);
  if (!n || stamp(slug).key === joinsKey(slug)) return;
  try {
    enqueue("joins", { slug, write: true }, ctx);
    history(n, slug, "joins re-timed before the render: the clips, the voice or the join overrides changed since they were last timed");
  } catch (e) { if (!/Already/.test(e.message)) console.error("joins before render:", e.message); }
}

/** After a take run (the clips submit step): check the takes. The result is shown; nothing is remade. */
export function checkAfterTakes(job, ctx, enqueue) {
  if (job.command !== "claude" || job.args?.stage !== "art" || !(job.args?.mode === "clips-submit" || job.args?.mode === "transitions-submit") || job.state !== "ok") return;
  const slug = job.args.slug;
  if (!exists(`art/videos/${slug}/prompts/takes.json`)) return;
  try { enqueue("take-check", { slug }, ctx); } catch (e) { if (!/Already/.test(e.message)) console.error("take check:", e.message); }
}

/** After the take check: one line in the video's history; failed takes are shown on the Clips grid for the owner. */
export function afterTakeCheck(job) {
  if (job.command !== "take-check" || job.state !== "ok") return;
  const slug = job.args.slug;
  const r = readJsonSafe(`art/videos/${slug}/clips/take-check.json`);
  const n = job.niche ?? readJsonSafe(`storyboards/${slug}.storyboard.json`)?.meta?.niche;
  if (!r || !n) return;
  const bad = (r.takes ?? []).filter((t) => t.ok === false);
  history(n, slug, bad.length
    ? `take check: ${bad.length} take(s) need a remake before gate 3: ${bad.map((t) => `${t.name} (${t.problems.map((p) => p.split(":")[0]).join(", ")})`).join("; ")}`
    : "take check: every take opens on its painting and lands on the next take");
}

/** After a preview render: check it for abrupt cuts. */
export function checkAfterPreview(job, ctx, enqueue) {
  if (job.command !== "preview" || job.state !== "ok" || !job.args?.slug) return;
  try { enqueue("cut-check", { slug: job.args.slug }, ctx); } catch (e) { if (!/Already/.test(e.message)) console.error("cut check:", e.message); }
}

/**
 * After the preview check: a join that pops gets the longest fade (joins-overrides.json, read by match_takes.py) and
 * the preview is rendered again (the joins are re-timed first: the overrides changed the key). One try per join: a join
 * already at the longest fade that still pops is left for the owner (remake the take named).
 */
export function afterCutCheck(job, ctx, enqueue) {
  if (job.command !== "cut-check" || job.state !== "ok") return;
  const slug = job.args.slug;
  const r = readJsonSafe(`out/${slug}-preview-cuts.json`);
  const n = takesVideo(slug);
  if (!r || !n) return;
  const s = stamp(slug);
  s.lastCheck = { at: r.checkedAt, ok: r.ok, pops: (r.pops ?? []).map((p) => ({ t: p.t, scene: p.join?.scene ?? null })) };
  if (r.ok) {
    s.needsRemake = [];
    saveStamp(slug, s);
    history(n, slug, "preview check: smooth, no abrupt changes");
    return;
  }
  const ov = (exists(OVERRIDES(slug)) ? readJsonSafe(OVERRIDES(slug)) : null) ?? {};
  const raised = [], stuck = [], inside = [];
  for (const p of r.pops ?? []) {
    if (!p.join) { inside.push(p); continue; }
    const cur = Number(ov[p.join.scene]?.blend ?? 0);
    if (cur >= FADE_MAX) stuck.push(p);
    else { ov[p.join.scene] = { blend: FADE_MAX, reason: `pop at ${p.t} s in the preview check (${r.checkedAt})` }; raised.push(p); }
  }
  s.needsRemake = stuck.map((p) => ({ t: p.t, scene: p.join.scene, take: p.join.from, into: p.join.take }));
  saveStamp(slug, s);
  const parts = [];
  if (raised.length) parts.push(`longest fade set for the join(s) at ${raised.map((p) => `${p.t} s`).join(", ")}; joins re-timed and the preview rendered again`);
  if (stuck.length) parts.push(`still abrupt at ${stuck.map((p) => `${p.t} s (${p.join.from} into ${p.join.take})`).join(", ")} with the longest fade: remake the take that lands there`);
  if (inside.length) parts.push(`abrupt change inside a take at ${inside.map((p) => `${p.t} s`).join(", ")}: look at that take`);
  history(n, slug, `preview check: ${parts.join("; ")}`);
  if (raised.length) {
    atomicWrite(OVERRIDES(slug), JSON.stringify(ov, null, 2) + "\n");
    try { enqueue("preview", { slug }, ctx); } catch (e) { if (!/Already/.test(e.message)) console.error("re-render after cut check:", e.message); }
  }
}

/** What the Preview card and the Clips grid show. */
export function joinsInfo(slug) {
  const s = stamp(slug);
  const takes = readJsonSafe(`art/videos/${slug}/clips/take-check.json`);
  const cuts = readJsonSafe(`out/${slug}-preview-cuts.json`);
  return {
    current: takesVideo(slug) ? s.key === joinsKey(slug) : null,
    timedAt: s.at ?? null,
    takeCheck: takes ? { at: takes.checkedAt, ok: takes.ok, takes: takes.takes } : null,
    cutCheck: cuts ? { at: cuts.checkedAt, ok: cuts.ok, pops: cuts.pops, videoMtime: cuts.videoMtime, stalls: cuts.stalls ?? null, stillShare: cuts.stillShare ?? null } : null,
    needsRemake: s.needsRemake ?? [],
  };
}
