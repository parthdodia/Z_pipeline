// Job runner: queue per lane, spawn without a shell, stream output over SSE, keep logs.
import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, existsSync, statSync, openSync, readSync, closeSync } from "node:fs";
import { join } from "node:path";
import { freemem } from "node:os";
import { randomBytes } from "node:crypto";
import { ROOT } from "../../scripts/lib.mjs";
import { buildCommand } from "./commands.mjs";
import { atomicWrite, readJsonSafe } from "./files.mjs";
import { broadcast } from "./events.mjs";
import { HttpError } from "./security.mjs";
import { parseClaudeLine, claudeSummary } from "./claude.mjs";

const STATE = "ui/state";
const JOBS_DIR = join(ROOT, STATE, "jobs");
mkdirSync(JOBS_DIR, { recursive: true });
const KEEP = 100;
const SERIAL_LANES = new Set(["render", "pron", "claude", "music", "publish"]);

/** @type {any[]} newest last */
// Jobs still running when Studio closed: the last time Studio saved jobs.json is the best end time we
// have. Remotion Studio (a preview server) is meant to run until Studio closes, so that is not a failure.
const lastSaved = (() => { try { return statSync(join(ROOT, STATE, "jobs.json")).mtime.toISOString(); } catch { return null; } })();
let jobs = (readJsonSafe(`${STATE}/jobs.json`) ?? []).map((j) => {
  const oldStudioRecord = j.lane === "studio" && j.state === "failed" && j.summary === "Studio stopped while this job was running";
  if (j.state !== "running" && j.state !== "queued" && !oldStudioRecord) return j;
  // Never started: nothing failed, it just didn't run (startedAt stays null, so no end time either).
  if (j.state === "queued" || !j.startedAt) return { ...j, state: "cancelled", summary: "Not started: LoreScroll Studios closed" };
  if (j.lane === "studio") return { ...j, state: "cancelled", endedAt: j.endedAt ?? lastSaved, summary: "Stopped when LoreScroll Studios closed" };
  return { ...j, state: "failed", endedAt: j.endedAt ?? lastSaved, summary: "Studio stopped while this job was running" };
});
const procs = new Map(); // id -> child
const waiters = new Map(); // id -> [resolve]
let onFinish = () => {};
export const setOnFinish = (f) => { onFinish = f; };
// runs before a job is queued and may queue another first (seamless joins, owner 2026-12-21: a render re-times stale
// joins before it; the same video's jobs run in order)
let beforeEnqueue = () => {};
export const setBeforeEnqueue = (f) => { beforeEnqueue = f; };

const persist = () => {
  jobs = jobs.slice(-KEEP);
  atomicWrite(`${STATE}/jobs.json`, JSON.stringify(jobs.map(strip), null, 1));
};
export const listJobs = () => jobs.map(strip).reverse();
export const getJob = (id) => jobs.find((j) => j.id === id) ?? null;

export function enqueue(command, args, ctx) {
  try { beforeEnqueue(command, args, ctx, enqueue); } catch (e) { console.error("before enqueue:", e.message); }
  // The same job twice at once is never useful (and two music or render runs could write one file).
  const key = command + JSON.stringify(args ?? {});
  const dup = jobs.find((j) => (j.state === "queued" || j.state === "running") && j.command + JSON.stringify(j.args ?? {}) === key);
  if (dup) throw new HttpError(409, `Already ${dup.state}: ${dup.label}`);
  const b = buildCommand(command, args, ctx);
  const job = {
    id: `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`,
    command, args, label: b.label, lane: b.lane, niche: b.niche ?? args.niche ?? null, slug: b.slug ?? args.slug ?? null,
    state: "queued", createdAt: new Date().toISOString(), startedAt: null, endedAt: null, exitCode: null,
    progress: null, summary: null, results: { ok: [], warn: [], error: [] }, outputs: [], dismissed: false, writes: b.writes ?? null, fix: b.fix ?? null,
    cmdline: b.display ?? [b.cmd === process.execPath ? "node" : b.cmd.includes(".venv") ? ".venv\\Scripts\\python.exe" : b.cmd, ...b.argv].join(" "),
  };
  job._spawn = b;
  jobs.push(job);
  persist();
  broadcast("job", { job: strip(job) });
  pump();
  return job;
}

/** Run a command and wait for it (used before approvals: checks must pass). */
export function runAndWait(command, args, ctx) {
  const job = enqueue(command, args, ctx);
  return new Promise((res) => {
    if (["ok", "failed", "cancelled"].includes(job.state)) return res(job);
    waiters.set(job.id, [...(waiters.get(job.id) ?? []), res]);
  });
}

const strip = (j) => { const { _spawn, ...x } = j; return x; };

// Parallel work (owner, 2026-12-11): jobs for different videos run side by side; one video's jobs still run
// one after another (fill, then voice, then preview read each other's files). Previews and finals stay one at a
// time across all videos (each render already uses every free GB; two at once fail at random with "No frame
// found"), and so do pronunciation jobs (they share pronunciations.json). At most MAX_PARALLEL of these jobs run
// at once, and a second voice or depth job waits until MIN_FREE_GB is free. Checks run in parallel as before.
const MAX_PARALLEL = 3;
const MIN_FREE_GB = 2;
const HEAVY = new Set(["preview", "final", "cine-preview", "cine-final"]);          // one at a time, globally
const MEMORY = new Set(["voice", "depth"]);           // need free memory when something heavy already runs
const owner = (j) => j.slug ?? j.niche ?? j.lane;      // one job per video (or niche, for niche-wide jobs)

/** Why a queued job can't start yet, or null when it can. */
function waitReason(j, running) {
  if (!SERIAL_LANES.has(j.lane)) return null;
  if (j.lane === "pron") return running.some((o) => o.lane === "pron") ? "Waiting: another pronunciation job is running (they share one file)" : null;
  const serial = running.filter((o) => SERIAL_LANES.has(o.lane));
  const same = serial.find((o) => owner(o) === owner(j));
  if (same) return `Waiting: ${same.label} must finish first (same video)`;
  if (serial.length >= MAX_PARALLEL) return `Waiting: ${MAX_PARALLEL} jobs are already running`;
  const heavy = serial.find((o) => HEAVY.has(o.command));
  if (HEAVY.has(j.command) && heavy) return `Waiting: ${heavy.label} is rendering (one render at a time)`;
  const big = serial.find((o) => HEAVY.has(o.command) || MEMORY.has(o.command));
  const free = freemem() / 1024 ** 3;
  if ((HEAVY.has(j.command) || MEMORY.has(j.command)) && big && free < MIN_FREE_GB)
    return `Waiting for memory: ${free.toFixed(1)} GB free, ${MIN_FREE_GB} GB needed next to ${big.label} (starts by itself; closing other programs helps)`;
  return null;
}
const canStart = (j, running) => !waitReason(j, running);

function pump() {
  const running = () => jobs.filter((o) => o.state === "running");
  for (const j of jobs) {
    if (j.state !== "queued") continue;
    if (j.lane === "studio" && jobs.some((o) => o.lane === "studio" && o.state === "running")) { finish(j, "cancelled", null, "Remotion Studio is already running"); continue; }
    const why = waitReason(j, running());
    if (why) {
      // show the owner why it waits (the queue lists the summary); only broadcast when it changes
      if (j.summary !== why) { j.summary = why; broadcast("job", { job: strip(j) }); }
      continue;
    }
    if (j.summary?.startsWith("Waiting")) j.summary = null;
    start(j);
  }
}
// a job held back for memory starts when memory frees up, not only when another job ends
setInterval(() => { if (jobs.some((j) => j.state === "queued")) pump(); }, 10_000).unref();

function start(j) {
  const b = j._spawn;
  if (!b) { finish(j, "failed", null, "lost after restart"); return; }
  j.state = "running";
  j.startedAt = new Date().toISOString();
  const log = join(JOBS_DIR, `${j.id}.log`);
  appendFileSync(log, `$ ${j.cmdline}\n(cwd ${b.cwd})\n\n`);
  // work that must see the files as they are when the job starts, not when it was queued (Fill's keep snapshot)
  if (b.onStart) {
    try { b.onStart(j); } catch (e) {
      appendFileSync(log, `Could not start: ${e.message}\n`);
      finish(j, "failed", null, `Could not start: ${e.message}`);
      return;
    }
  }
  let child;
  try {
    child = spawn(b.cmd, b.argv, {
      cwd: b.cwd, shell: false, windowsHide: true,
      env: { ...process.env, PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8", FORCE_COLOR: "0", NO_COLOR: "1" },
    });
  } catch (e) {
    appendFileSync(log, `Could not start: ${e.message}\n`);
    finish(j, "failed", null, `Could not start: ${e.message}`);
    return;
  }
  child.stdin?.end();
  procs.set(j.id, child);
  broadcast("job", { job: strip(j) });
  const onData = (stream) => {
    let buf = "";
    return (chunk) => {
      buf += chunk;
      const parts = buf.split(/\r\n|\n|\r/);
      buf = parts.pop();
      for (const line of parts) handleLine(j, log, line, stream);
    };
  };
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", onData("out"));
  child.stderr.on("data", onData("err"));
  child.on("error", (e) => { appendFileSync(log, `\nProcess error: ${e.message}\n`); });
  child.on("close", (code) => {
    procs.delete(j.id);
    if (j.state === "cancelled") { finish(j, "cancelled", code, j.summary ?? "Cancelled"); return; }
    finish(j, code === 0 ? "ok" : "failed", code, null);
  });
}

// Known lines: OK / WARN / ERROR from the check scripts, Done:/Duration: from render.mjs, progress.
const ANSI = /\x1b\[[0-9;]*[A-Za-z]/g;
let lastProgressBroadcast = 0;
function handleLine(j, log, rawLine, stream) {
  if (j._spawn?.parser === "claude" && stream === "out") {
    if (!rawLine.trim()) return;
    appendFileSync(join(JOBS_DIR, `${j.id}.jsonl`), rawLine + "\n");
    for (const l of parseClaudeLine(j, rawLine)) {
      appendFileSync(log, l + "\n");
      broadcast("job", { id: j.id, line: l, stream });
    }
    persistSoon();
    return;
  }
  const line = rawLine.replace(ANSI, "");
  if (!line.trim()) return;
  appendFileSync(log, line + "\n");
  let m;
  if ((m = line.match(/^OK\s+(.*)/))) j.results.ok.push(m[1]);
  else if ((m = line.match(/^WARN\s+(.*)/))) j.results.warn.push(m[1]);
  else if ((m = line.match(/^ERROR\s+(.*)/))) j.results.error.push(m[1]);
  if ((m = line.match(/^Done:\s*(.+)/))) j.outputs.push(m[1].trim());
  if ((m = line.match(/^Duration:\s*(.+)/))) j.summary = `Duration ${m[1].trim()}`;
  if ((m = line.match(/(Rendered|Rendering|Encoded|Encoding|Stitch|frames?)[^\d]*(\d+)\s*\/\s*(\d+)/i))) {
    const a = +m[2], b = +m[3];
    if (b > 0 && a <= b) j.progress = { pct: Math.round((a / b) * 100), what: m[1] };
  } else if ((m = line.match(/(\d{1,3})%/)) && (j.lane === "render" || j.lane === "publish")) {
    const pct = +m[1];
    if (pct <= 100) j.progress = { pct, what: line.slice(0, 40) };
  }
  const nowMs = Date.now();
  broadcast("job", { id: j.id, line, stream, progress: j.progress });
  if (nowMs - lastProgressBroadcast > 1500) { lastProgressBroadcast = nowMs; persistSoon(); }
}
let persistTimer = null;
const persistSoon = () => { if (!persistTimer) persistTimer = setTimeout(() => { persistTimer = null; persist(); }, 2000); };

/**
 * A passing run clears the failed tags it makes out of date (owner, 2026-12-14): an earlier failure of the same
 * command for the same video, and for a render the checks it runs first (render.mjs validates the storyboard, so a
 * passing preview or final clears a failed validate; a passing final also clears a failed preview).
 */
const COVERS = { preview: ["validate"], final: ["validate", "preview"] };
const clearedBy = (failed, okJob) => okJob.slug && okJob.slug === failed.slug && okJob.state === "ok"
  && (okJob.command === failed.command || (COVERS[okJob.command] ?? []).includes(failed.command))
  && (okJob.createdAt ?? "") > (failed.createdAt ?? "");
const stillFailed = (j, list) => j.state === "failed" && !j.dismissed && !list.some((o) => clearedBy(j, o));
function clearFailuresAfter(okJob) {
  if (okJob.state !== "ok" || !okJob.slug) return;
  for (const f of jobs) if (f.state === "failed" && !f.dismissed && clearedBy(f, okJob)) {
    f.dismissed = true;
    f.clearedBy = okJob.id;
    broadcast("job", { job: strip(f) });
  }
}

function finish(j, state, code, summary) {
  j.state = state;
  j.exitCode = code;
  j.endedAt = new Date().toISOString();
  if (summary) j.summary = summary;
  if (j.claude) {
    j.claude.lastText = (j.claude.lastText ?? "").slice(-4000);
    if (!summary) j.summary = claudeSummary(j) || null;
  }
  if (!j.summary) {
    if (j.results.error.length) j.summary = `${j.results.error.length} error(s)`;
    else if (j.results.ok.length) j.summary = j.results.ok[j.results.ok.length - 1];
    else j.summary = state === "ok" ? "Finished" : `Exit code ${code}`;
  }
  if (state === "ok" && j.progress) j.progress = { pct: 100, what: "done" };
  delete j._spawn;
  clearFailuresAfter(j);
  persist();
  broadcast("job", { job: strip(j) });
  for (const r of waiters.get(j.id) ?? []) r(strip(j));
  waiters.delete(j.id);
  try { onFinish(strip(j)); } catch (e) { console.error("after-job hook failed:", e); }
  pump();
}

export function cancel(id) {
  const j = getJob(id);
  if (!j) throw new HttpError(404, "no such job");
  if (j.state === "queued") { finish(j, "cancelled", null, "Cancelled before it started"); return strip(j); }
  if (j.state !== "running") throw new HttpError(409, "job is not running");
  j.state = "cancelled";
  j.summary = "Cancelled";
  const child = procs.get(id);
  if (child?.pid) {
    // Kill the whole process tree (render.mjs starts npx, which starts Chrome).
    if (process.platform === "win32") spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true, shell: false });
    else child.kill("SIGTERM");
  }
  return strip(j);
}

export function dismiss(id) {
  const j = getJob(id);
  if (!j) throw new HttpError(404, "no such job");
  j.dismissed = true;
  persist();
  broadcast("job", { job: strip(j) });
  return strip(j);
}

export function retry(id, ctx) {
  const j = getJob(id);
  if (!j) throw new HttpError(404, "no such job");
  j.dismissed = true;
  return enqueue(j.command, j.args, ctx);
}

export function readLog(id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new HttpError(400, "bad id");
  const p = join(JOBS_DIR, `${id}.log`);
  if (!existsSync(p)) return "";
  const size = statSync(p).size;
  const max = 256 * 1024;
  if (size <= max) return readFileSync(p, "utf8");
  const fd = openSync(p, "r");
  const buf = Buffer.alloc(max);
  readSync(fd, buf, 0, max, size - max);
  closeSync(fd);
  return "[... earlier output in ui/state/jobs/" + id + ".log]\n" + buf.toString("utf8");
}

/** Running job and latest un-dismissed failure for a slug. */
export function jobsFor(slug) {
  const mine = jobs.filter((j) => j.slug === slug);
  const running = mine.some((j) => j.state === "running" || j.state === "queued");
  const claudeRunning = mine.some((j) => j.command === "claude" && (j.state === "running" || j.state === "queued"));
  // the narration and its length (owner, 2026-12-21): the Scene Planning stage says when they are under way
  const live = (j) => j.state === "running" || j.state === "queued";
  const measuring = mine.some((j) => j.command === "measure" && live(j));
  const recording = mine.some((j) => j.command === "claude" && j.args?.stage === "narration" && live(j));
  const latestByKey = new Map();
  for (const j of mine) latestByKey.set(j.command + JSON.stringify(j.args), j);
  const failed = [...latestByKey.values()].filter((j) => stillFailed(j, mine)).pop() ?? null;
  return { running, claudeRunning, measuring, recording, failed: failed ? { id: failed.id, label: failed.label, summary: failed.summary } : null };
}

export function failedCount() {
  const latestByKey = new Map();
  for (const j of jobs) latestByKey.set(j.command + JSON.stringify(j.args), j);
  return [...latestByKey.values()].filter((j) => stillFailed(j, jobs)).length;
}

/** Last finished run of a command for a slug (check results shown inline on the video page). */
export function lastRun(command, slug) {
  return [...jobs].reverse().find((j) => j.command === command && j.slug === slug && ["ok", "failed"].includes(j.state)) ?? null;
}

/** A failed job whose output was saved afterwards (see the render rescue in index.mjs). */
export function markRecovered(id, summary, output) {
  const j = getJob(id);
  if (!j) return;
  j.state = "ok";
  j.summary = summary;
  if (output) j.outputs = [...(j.outputs ?? []), output];
  j.dismissed = true;
  persist();
  broadcast("job", { job: strip(j) });
}

export const musicPending =(slug) => jobs.some((j) => j.command === "music" && j.slug === slug && (j.state === "queued" || j.state === "running"));

export const runningCount = () => jobs.filter((j) => j.state === "running" || j.state === "queued").length;
