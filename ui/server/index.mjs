// LoreScroll Studios server: 127.0.0.1 only. Serves ui/dist, /api, /media, SSE.
import http from "node:http";
import { readFileSync, existsSync, statSync, createReadStream, renameSync } from "node:fs";
import { join, extname, normalize, resolve } from "node:path";
import { spawn } from "node:child_process";
import notifier from "node-notifier";
import { ROOT } from "../../scripts/lib.mjs";
import { HttpError, checkHost, TOKEN, TOKEN_COOKIE } from "./security.mjs";
import { handleApi, serveMedia } from "./router.mjs";
import { startWatcher } from "./watcher.mjs";
import { broadcast, clientCount } from "./events.mjs";
import { setOnFinish, setBeforeEnqueue, enqueue, jobsFor, failedCount, readLog, markRecovered } from "./jobs.mjs";
import { healRender, afterHealRun, afterHealedRender } from "./renderDoctor.mjs";
import { joinsBeforeRender, markJoined, checkAfterTakes, afterTakeCheck, checkAfterPreview, afterCutCheck } from "./joins.mjs";
import { musicFitAfterVoice, musicFitBeforeRender, afterMusicFit } from "./musicfit.mjs";
import { needsYouTotal, keepUploadedCards, forgetCards } from "./board.mjs";
import { getSettings } from "./settings.mjs";
import { afterClaude } from "./claude.mjs";
import { recordJob } from "./credits.mjs";
import { requestCreditCheck } from "./openart.mjs";
import { afterTune, archiveSuperseded, autoApproveNames, afterPlan, afterMeasure, startPlanWhenNamesDone, startPaintStep, afterAudio, startTakeStep, joinsAfterVoice, draftAfterResearch } from "./edits.mjs";
import { ctx, setNeedsCache } from "./router.mjs";
import { listNiches, exists, readJsonSafe, listDir } from "./files.mjs";
import { slugsIn, evaluate } from "./board.mjs";
import { afterCine } from "./cinematic.mjs";
import { updateStatus, event } from "./status.mjs";

const args = process.argv.slice(2);
const PORT = Number(args.find((a) => a.startsWith("--port="))?.slice(7)) || getSettings().port || 4000;
const OPEN = args.includes("--open");
const URL_BASE = `http://127.0.0.1:${PORT}`;
const DIST = join(ROOT, "ui", "dist");
const CINZEL = join(ROOT, "renderer", "public", "fonts", "cinzel", "Cinzel.ttf");

const openBrowser = () => { try { spawn("explorer.exe", [URL_BASE], { detached: true, stdio: "ignore", shell: false }).unref(); } catch { /* ignore */ } };

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff2": "font/woff2", ".json": "application/json" };
const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'",
};

function serveIndex(res) {
  const p = join(DIST, "index.html");
  if (!existsSync(p)) {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("LoreScroll Studios is not built yet. Run start-studio.bat (or: cd ui && npm run build).");
  }
  const html = readFileSync(p, "utf8").replace("</head>", `<meta name="studio-token" content="${TOKEN}"></head>`);
  res.writeHead(200, {
    ...SECURITY_HEADERS, "Content-Type": TYPES[".html"], "Cache-Control": "no-store",
    "Set-Cookie": `${TOKEN_COOKIE}=${TOKEN}; Path=/; HttpOnly; SameSite=Strict`,
  });
  res.end(html);
}

function serveStatic(req, res, pathname) {
  if (pathname === "/fonts/Cinzel.ttf" && existsSync(CINZEL)) {
    res.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": TYPES[".ttf"], "Cache-Control": "max-age=86400" });
    return createReadStream(CINZEL).pipe(res);
  }
  const rel = normalize(decodeURIComponent(pathname)).replace(/^[\\/]+/, "");
  const p = join(DIST, rel);
  if (rel && p.startsWith(DIST) && existsSync(p) && statSync(p).isFile()) {
    const type = TYPES[extname(p).toLowerCase()] ?? "application/octet-stream";
    res.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": type, "Cache-Control": rel.startsWith("assets") ? "max-age=31536000, immutable" : "no-cache" });
    return createReadStream(p).pipe(res);
  }
  return serveIndex(res); // client-side routes
}

const server = http.createServer(async (req, res) => {
  try {
    if (!checkHost(req, PORT)) throw new HttpError(403, "Host not allowed");
    const raw = req.url || "/";
    if (/(^|[\\/])\.\.([\\/]|$)|%2e%2e|%5c/i.test(raw.split("?")[0])) throw new HttpError(400, "bad path");
    const url = new URL(raw, URL_BASE);
    // A tab opened before a restart holds the old launch token: it fetches the current one here (same
    // checks as loading the page, which hands out the same token; no CORS, so other sites can't read it).
    if (url.pathname === "/api/token" && req.method === "GET") {
      res.writeHead(200, {
        ...SECURITY_HEADERS, "Content-Type": TYPES[".json"], "Cache-Control": "no-store",
        "Set-Cookie": `${TOKEN_COOKIE}=${TOKEN}; Path=/; HttpOnly; SameSite=Strict`,
      });
      return res.end(JSON.stringify({ token: TOKEN }));
    }
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url, PORT);
    if (req.method !== "GET" && req.method !== "HEAD") throw new HttpError(405, "method not allowed");
    if (url.pathname.startsWith("/media/")) return await serveMedia(req, res, url);
    return serveStatic(req, res, url.pathname);
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: e.message }));
    } else res.end();
  }
});

// ---------- alerts ----------
let lastNeeds = null;
setNeedsCache(() => lastNeeds); // /meta and /board reuse this copy instead of evaluating every video again
function computeNeeds() {
  try { return needsYouTotal(jobsFor, failedCount()); } catch (e) { console.error("needs-you:", e.message); return null; }
}
function alert(kind, text) {
  const s = getSettings();
  broadcast("alert", { kind, text, at: new Date().toISOString() });
  if (clientCount() === 0 && s.notifications) {
    notifier.notify({ title: "LoreScroll Studios", message: text, appID: "LoreScroll Studios" }, () => {});
  }
}
// Grouped (owner, 2027-01-01): a run that saves many files, or several jobs ending together, asks for one look, not
// one each: soon after the first, and at most every NEEDS_EVERY ms while changes keep coming.
const NEEDS_EVERY = 3000;
let needsTimer = null, needsAt = 0;
function refreshNeeds() {
  if (needsTimer) return;
  needsTimer = setTimeout(() => { needsTimer = null; lookAtNeeds(); needsAt = Date.now(); }, Math.max(150, needsAt + NEEDS_EVERY - Date.now()));
}
function lookAtNeeds() {
  const n = computeNeeds();
  if (!n) return;
  if (lastNeeds !== null && n.total > lastNeeds.total) {
    const known = new Set(lastNeeds.items.map((i) => `${i.slug}/${i.stage}`));
    const fresh = n.items.find((i) => !known.has(`${i.slug}/${i.stage}`));
    alert("gate", fresh ? `Needs you: ${fresh.title} (${fresh.stage})` : `Needs you: ${n.total}`);
  }
  lastNeeds = n;
  broadcast("needs", { needsYou: n });
}

// Render rescue: Remotion renders to "<out>.<id>.remotion-in-progress" and renames it at the end.
// Windows refuses that rename while the old file is open somewhere (a media player, a preview tab).
// The frames are all done by then, so keep trying the rename for a while instead of losing the render.
const RENAME_FAIL = /EPERM: operation not permitted, rename '([^']+\.remotion-in-progress)' -> '([^']+)'/;
function rescueRender(job) {
  let m;
  try { m = readLog(job.id).match(RENAME_FAIL); } catch { return false; }
  if (!m) return false;
  const [, tmp, target] = m;
  const inside = (p) => resolve(p).toLowerCase().startsWith(resolve(ROOT).toLowerCase());
  if (!inside(tmp) || !inside(target) || !existsSync(tmp)) return false;
  let tries = 0;
  const attempt = () => {
    tries++;
    try {
      renameSync(tmp, target);
      markRecovered(job.id, "Done (saved after the old file was released)", target);
      alert("job", `Done: ${job.label} (saved after the old file was released)`);
      refreshNeeds("job");
    } catch {
      if (tries < 30) setTimeout(attempt, 2000);
      else alert("job", `Failed: ${job.label}: rendered, but ${target} is open in another program. Close it, then run the render again.`);
    }
  };
  attempt();
  return true;
}

// seamless joins (owner, 2026-12-21; docs/seamless-joins.md): a preview or final render re-times stale joins first
// music loops (owner, 2026-12-22): a loop that no longer fits the video's length is remade first (ui/server/musicfit.mjs)
setBeforeEnqueue((command, args, c, enq) => {
  joinsBeforeRender(command, args, c ?? ctx, enq);
  try { musicFitBeforeRender(command, args, c ?? ctx, enq); } catch (e) { console.error("music fit before render:", e.message); }
});

/** PRD part J: a planned transition whose clip exists but whose storyboard entry has no src yet -> transitions-apply. */
function transitionsAfterFill(job, ctx) {
  const slug = job.args?.slug;
  if (!slug || !exists(`art/videos/${slug}/prompts/transitions.json`)) return;
  const sb = readJsonSafe(`storyboards/${slug}.storyboard.json`);
  if (!sb) return;
  const made = listDir(`art/videos/${slug}/clips`, (d) => d.isFile()).filter((f) => /^transition-.+\.mp4$/.test(f));
  const todo = (sb.transitions ?? []).filter((t) => !t.src && made.some((f) => f === `transition-${t.after}.mp4` || f.startsWith(`transition-${t.after}-v`)));
  if (todo.length) enqueue("transitions-apply", { slug }, ctx);
}

setOnFinish((job) => {
  // seamless joins: remember what the joins were timed for; check takes after a take run and every preview after it
  // renders; a join that pops gets the longest fade and one new render (ui/server/joins.mjs)
  for (const step of [() => markJoined(job), () => checkAfterTakes(job, ctx, enqueue), () => afterTakeCheck(job), () => checkAfterPreview(job, ctx, enqueue), () => afterCutCheck(job, ctx, enqueue),
    () => musicFitAfterVoice(job, ctx, enqueue), () => afterMusicFit(job)]) {
    try { step(); } catch (e) { console.error("seamless joins:", e.message); }
  }
  if ((job.command === "preview" || job.command === "final") && job.state === "failed" && rescueRender(job)) return;
  // the render doctor (owner, 2026-12-22): known causes are fixed and rendered again by themselves; anything else starts
  // a fix run whose code change waits for the owner's Apply (ui/server/renderDoctor.mjs)
  if ((job.command === "preview" || job.command === "final") && job.state === "failed") {
    let took = false;
    try { took = healRender(job, ctx, enqueue, alert); } catch (e) { console.error("render doctor:", e.message); }
    if (took) { broadcast("files", { paths: [], reason: `job ${job.id}` }); refreshNeeds("job"); return; }
  }
  try { afterHealedRender(job, alert); } catch (e) { console.error("render doctor:", e.message); }
  if (job.command === "music" && job.state === "ok") { try { afterTune(job); } catch (e) { console.error("after tune:", e.message); } }
  // v3.1: after a length measurement, the default loop score at that length
  if (job.command === "measure") { try { afterMeasure(job); } catch (e) { console.error("after measure:", e.message); } }
  if (job.command === "claude") { try { afterClaude(job); } catch (e) { console.error("after Claude run:", e.message); } }
  if (job.command === "claude") { try { afterHealRun(job, alert); } catch (e) { console.error("render doctor:", e.message); } }
  // "Get more ideas" has no video (afterClaude needs one): only its cost goes in the ledger
  if (job.command === "ideas") { try { recordJob(job); } catch (e) { console.error("credit ledger:", e.message); } }
  // a web check of the names: high-confidence suggestions are approved by default (the owner's choice)
  if (job.command === "claude" && job.args?.stage === "names") { try { autoApproveNames(job); } catch (e) { console.error("auto-approve names:", e.message); } }
  // v3.0: the storyboard plan has no gate; when its run ends the default score is made (no names gate either)
  if (job.command === "claude" && job.args?.stage === "storyboard") { try { afterPlan(job); } catch (e) { console.error("after plan:", e.message); } }
  // two-step paintings (owner, 2026-12-21): the prompts are written; the paint step starts by itself
  if (job.command === "claude" && job.args?.stage === "art" && job.args?.mode === "paintings") { try { startPaintStep(job, ctx); } catch (e) { console.error("paint step:", e.message); } }
  // two-step takes (owner, 2026-12-21): the take prompts are written; the takes start by themselves
  if (job.command === "claude" && job.args?.stage === "art" && job.args?.mode === "clips") { try { startTakeStep(job, ctx); } catch (e) { console.error("take step:", e.message); } }
  // wordless reels: a slideshow follows the music and the boards by itself (no credits)
  try { afterCine(job, ctx, enqueue); } catch (e) { console.error("after a cinematic run:", e.message); }
  // the fact sheet chains into its check, a passing check into the script draft (owner, 2026-12-21)
  try { draftAfterResearch(job, ctx); } catch (e) { console.error("draft after research:", e.message); }
  // PRD part J: after Fill, transition clips made with the takes but not yet in the storyboard are added by themselves
  if (job.command === "claude" && job.args?.stage === "fill" && job.state === "ok") { try { transitionsAfterFill(job, ctx); } catch (e) { console.error("transitions after fill:", e.message); } }
  // quick transitions (docs/prd-quick-transitions.md): once added, the voice is re-timed with their pauses; its own
  // hook then re-times the joins
  // the transitions storyboard (PRD part K): a join switched -> the length is measured again (free: the recorded take is cut again)
  // part L: the storyboard run may have moved transitions or made pauses: measure again
  if (job.command === "claude" && job.args?.stage === "art" && job.args?.mode === "transitions" && job.state === "ok") { try { enqueue("measure", { slug: job.args.slug }, ctx); } catch (e) { if (!/^Already/.test(e.message)) console.error("measure after transitions run:", e.message); } }
  if (job.command === "transitions-handover" && job.state === "ok") { try { enqueue("measure", { slug: job.args.slug }, ctx); } catch (e) { if (!/^Already/.test(e.message)) console.error("measure after handover:", e.message); } }
  if (job.command === "transitions-apply" && job.state === "ok") { try { enqueue("voice", { slug: job.args.slug }, ctx); } catch (e) { console.error("voice after transitions:", e.message); } }
  // joins are checked after every voice run of a video with camera-led takes (owner, 2026-12-21)
  if (job.command === "voice" || (job.command === "claude" && job.args?.stage === "fill")) { try { joinsAfterVoice(job, ctx); } catch (e) { console.error("joins after voice:", e.message); } }
  // ElevenLabs runs (owner, 2026-12-21): the take becomes the narration and is measured; the music loops are listed
  if (job.command === "claude" && (job.args?.stage === "narration" || job.args?.stage === "music") && job.state === "ok") { try { afterAudio(job, ctx); } catch (e) { console.error("after audio:", e.message); } }
  // videos made before v3.0 keep their names gate: the plan starts when the last name is approved
  if (job.command === "pron-approve" || job.command === "pron-keep") { try { startPlanWhenNamesDone(job, ctx); } catch (e) { console.error("names gate:", e.message); } }
  // an art edit replaces images with new versions: the earlier versions go to old/ so only the newest shows
  if (job.command === "claude" && job.args?.stage === "art" && job.args?.mode === "edit" && job.startedAt) {
    try { archiveSuperseded(job.args.slug, Date.parse(job.startedAt)); } catch (e) { console.error("archive after edit:", e.message); }
  }
  // instant fixes that change a video's files go in its history (docs/prd-in-app-fixes.md)
  if (job.state === "ok" && job.slug && job.niche && ((job.command === "joins" && job.args?.write) || job.command === "seekable")) {
    try {
      updateStatus(job.niche, job.slug, (st) => event(st, job.command === "joins"
        ? "joins re-timed by today's join rule (Recheck joins: match_takes.py --write); render the preview again"
        : "video files given a keyframe on every frame (Fix render files; originals kept in originals/)", "owner"));
    } catch (e) { console.error("fix history:", e.message); }
  }
  broadcast("files", { paths: [], reason: `job ${job.id}` });
  const ok = job.state === "ok";
  if (job.state !== "cancelled") alert("job", `${ok ? "Done" : "Failed"}: ${job.label}${job.summary ? ` (${job.summary})` : ""}`);
  refreshNeeds("job");
  requestCreditCheck(`after ${job.label}`);
});

// ---------- start ----------
async function alreadyRunning() {
  try {
    const r = await fetch(`${URL_BASE}/api/ping`, { signal: AbortSignal.timeout(1500) });
    const j = await r.json();
    return j?.app === "pipeline-studio";
  } catch { return false; }
}

server.on("error", async (e) => {
  if (e.code === "EADDRINUSE") {
    if (await alreadyRunning()) {
      console.log(`LoreScroll Studios is already running at ${URL_BASE}; opening it.`);
      if (OPEN) openBrowser();
      process.exit(0);
    }
    console.error(`Port ${PORT} is in use by another program. Change "port" in ui/state/settings.json.`);
    process.exit(1);
  }
  throw e;
});

server.listen(PORT, "127.0.0.1", () => {
  // Backfill status files for videos that have none (one time per video).
  for (const n of listNiches()) for (const s of slugsIn(n)) {
    try { evaluate(n, s, jobsFor); } catch (e) { console.error(`status for ${n}/${s}:`, e.message); }
  }
  lastNeeds = computeNeeds();
  keepUploadedCards();
  startWatcher((paths) => {
    forgetCards(paths);
    broadcast("files", { paths });
    refreshNeeds("files");
  });
  console.log(`LoreScroll Studios: ${URL_BASE}  (this PC only; close this window to stop)`);
  if (OPEN) openBrowser();
  requestCreditCheck("when Studio started", { now: true });
});
