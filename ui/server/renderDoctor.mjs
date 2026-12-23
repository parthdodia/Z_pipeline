// The render doctor (owner, 2026-12-22: "don't make me come here every time there is a render issue; fix it for
// good"). When a preview or final render fails, Studio fixes it by itself and renders again:
//   1. known causes, free: an out-of-date voice (voice step), out-of-date joins (match_takes.py --write), a video
//      without a keyframe on every frame (make_seekable), a music loop cut for another length (fit_loop.py). Then the render again. At most 2 rounds.
//   2. anything else (or still failing): an automatic pipeline fix run (fixes.mjs area "pipeline") starts by itself,
//      reads the log and writes the smallest code change as a proposal; the owner reviews it and presses Apply
//      (code changes stay the owner's click). Every step goes in the video's history.
// It never changes the words, the timings by hand, an approval or credits; it never posts anything.
import { readJsonSafe, exists, sbRel, listDir } from "./files.mjs";
import { readLog } from "./jobs.mjs";
import { updateStatus, event } from "./status.mjs";

const MAX_KNOWN = 2;   // rounds of known fixes per render request
const MAX_AUTO = 1;    // automatic pipeline fixes per render request

const errorsOf = (log) => log.split(/\r?\n/).filter((l) => /^ERROR\b|Error:|error\(s\)|No frame found|failed/i.test(l)).join("\n");

/** The known, free fixes for a failed render's log, in the order to run them. */
export function knownFixes(log, slug) {
  const e = errorsOf(log);
  const steps = [];
  const voice = /run the voice step again|voice (is )?out of date|narration .*(changed|differs)|words are still spoken|captions? .*(stale|out of date)|make_voice/i.test(e);
  if (voice) steps.push(["voice", { slug }]);
  if (voice || /seam [\d.]+s is (outside|past)|outside its footage|past the end of its clip|its part of the take|plays at [\d.]+x|match_takes|joins? .*(stale|re-time)/i.test(e)) steps.push(["joins", { slug, write: true }]);
  if (/No frame found at position/i.test(log)) steps.push(["seekable", { slug }]);
  // a music loop cut for another length (owner, 2026-12-22): remade at the video's length (scripts/music/fit_loop.py)
  if (/music loop .* is [\d.]+s but the video is/i.test(e)) steps.push(["musicfit", { slug }]);
  return steps;
}

const nicheOf = (job) => job.niche ?? readJsonSafe(sbRel(job.args?.slug))?.meta?.niche ?? null;
function history(job, text) {
  const n = nicheOf(job);
  if (!n || !job.args?.slug) return;
  try { updateStatus(n, job.args.slug, (st) => event(st, text, "studio")); } catch { /* no status file yet */ }
}
const tryEnqueue = (enqueue, ctx, command, args) => {
  try { return enqueue(command, args, ctx); } catch (e) { if (/Already/.test(e.message)) return null; throw e; }
};

/** A failed preview or final: start the next healing step. True when Studio took it over. */
export function healRender(job, ctx, enqueue, alert) {
  if (!["preview", "final"].includes(job.command) || job.state !== "failed" || !job.args?.slug) return false;
  const a = job.args, slug = a.slug;
  const known = Number(a.healKnown ?? 0), auto = Number(a.healAuto ?? 0);
  let log = "";
  try { log = readLog(job.id) ?? ""; } catch { /* log gone */ }
  const steps = known < MAX_KNOWN ? knownFixes(log, slug) : [];
  if (steps.length) {
    for (const [c, x] of steps) tryEnqueue(enqueue, ctx, c, x);
    tryEnqueue(enqueue, ctx, job.command, { ...a, healKnown: known + 1 });
    history(job, `render doctor: the ${job.command} render failed (${steps.map(([c]) => c).join(", ")} out of date); fixed by itself and rendering again`);
    alert("job", `Render failed: fixing it by itself (${steps.map(([c]) => c === "joins" ? "joins re-timed" : c === "voice" ? "voice re-made" : c === "musicfit" ? "music loop fitted" : "video files made seekable").join(", ")}), then rendering again`);
    return true;
  }
  if (auto < MAX_AUTO) {
    const n = nicheOf(job);
    if (!n) return false;
    const tail = log.split(/\r?\n/).filter((l) => l.trim()).slice(-60).join("\n");
    const message = [
      `AUTOMATIC RENDER FIX (owner, 2026-12-22: render failures are fixed without asking). The ${job.command} render of ${slug} failed (job ${job.id}); the known free fixes (voice, joins, seekable files) did not help or did not apply.`,
      "Find the cause in the log below and in the code, then write the smallest pipeline change that makes this render pass without hiding a real problem (renderer/src, scripts, ui/server, ui/tools, schema), as a proposal the owner applies with one click. It must be complete and correct on its own; older videos must render as before (check it against another video's storyboard with node scripts/validate-storyboard.mjs).",
      "Never change the words, captions or durationSec by hand, the approvals or the credits; never spend credits. If the real fix needs credits, the script or the voice, write that NEEDS line instead of a proposal.",
      "The log's last lines:",
      tail,
    ].join("\n\n");
    const fixJob = tryEnqueue(enqueue, ctx, "claude", { stage: "fix", niche: n, slug, area: "pipeline", message, job: job.id, healRender: job.command, healArgs: { ...a, healAuto: auto + 1 } });
    if (!fixJob) return false;
    history(job, `render doctor: the ${job.command} render failed for a reason Studio has no ready fix for; an automatic pipeline fix run started (${fixJob.id})`);
    alert("job", `Render failed: Claude is finding the cause by itself; its fix will wait for your Apply`);
    return true;
  }
  history(job, `render doctor: the ${job.command} render still fails after the automatic fixes; it needs the owner`);
  alert("job", `Render failed and the automatic fixes did not help: see the job's log (${job.label})`);
  return false;
}

/** After an automatic render fix run: its code change waits for the owner's Apply (Proposals page); then the render. */
export function afterHealRun(job, alert) {
  if (job.command !== "claude" || job.args?.stage !== "fix" || !job.args?.healRender) return;
  const slug = job.args.slug;
  const m = readJsonSafe(`ui/state/fix/${slug}/runs/${job.id}/manifest.json`);
  const pid = (m?.dirs ?? []).map((d) => d.path).find((p) => /^proposals\/p-/.test(p))?.split("/")[1] ?? null;
  const hasFiles = pid && exists(`proposals/${pid}/proposal.md`) && listDir(`proposals/${pid}/files`, () => true).length > 0;
  if (job.state === "ok" && hasFiles) {
    history(job, `render doctor: the automatic fix run ${job.id} found the cause and wrote a code change (${pid}); it waits for the owner's Apply on the Proposals page, then render again`);
    alert("job", `Render fix ready: review and Apply proposal ${pid} (Proposals), then render again`);
  } else {
    history(job, `render doctor: the automatic fix run ${job.id} found no code change to make${m?.changes?.needs?.length ? ` (${m.changes.needs.map((x) => x.text).join("; ")})` : ""}; see the Preview card's fix report`);
    alert("job", `Render still failing: the automatic fix run found no code change. See the Preview card's fix report.`);
  }
}

/** A render that passes after an automatic fix: tell the owner what changed. */
export function afterHealedRender(job, alert) {
  if (!["preview", "final"].includes(job.command) || job.state !== "ok") return;
  const a = job.args ?? {};
  if (!a.healKnown) return;
  history(job, `render doctor: the ${job.command} render passed after the automatic voice/joins fixes`);
  alert("job", "Rendered after an automatic fix (voice or joins re-timed)");
}
