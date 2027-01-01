// Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): the narrow helper the art runs and Studio use.
// Never overwrites a file.
//
//   node ui/tools/transition_sheet.mjs save-sheet <slug> <https url>
//       Download the transition sheet into art/videos/<slug>/transitions/sheet-vN.png (next free N; png, jpg or webp,
//       at most 40 MB). Prints its path.
//   node ui/tools/transition_sheet.mjs crop <slug> [sheet-vN.png]
//       Crop the newest (or named) sheet into its 6 panels, sheet-vN-panel-1.png ... -6.png (each exactly 9:16).
//   node ui/tools/transition_sheet.mjs end-frame <slug> <after scene id>
//       The end frame of the transition after that scene: the first frame of the next scene's take clip (where that
//       take starts), saved as transitions/end-<after>.png. The transition's clip must land on it. When that take is
//       not made yet (new videos make takes and transitions together, PRD part J), the next take's approved painting
//       (takes open exactly on it).
//   node ui/tools/transition_sheet.mjs pick <slug> <after scene id> <panel number 1-6>
//       Set that transition's start panel in prompts/transitions.json (the owner's pick on the Clips card).
//   node ui/tools/transition_sheet.mjs apply <slug>
//       Write the storyboard's `transitions` (and the voiced copy's) from prompts/transitions.json: after, sec and rate
//       from the niche config, the newest clips/transition-<after>[-vN].mp4 as src (its copy in the renderer assets).
//       Then run the voice stage (it adds the pauses) and match_takes.py --write.
//   node ui/tools/transition_sheet.mjs handover <slug> <after scene id> quick|continuous|over|pause [--kind=<kind>] [--motion=<text>] [reason ...]
//       Joins are between any two paintings (part L; takes first, owner 2026-12-24: a quick mark splits the take there).
//       A new transition plays as format.transitions.mode says ("over" the narration or a "pause"), over/pause switch an
//       existing one; only pauses count against retention.transitionsMaxSec / maxTotalSec; a part L video's storyboard
//       gets clipChain: true.
//       The transitions storyboard (owner, 2026-12-22; PRD part K): switch one join between two takes. quick marks the
//       painting's plan handover "quick" and adds a storyboard transitions entry (no src); continuous takes both away.
//       Never after the last scene; refused over format.transitions.max,
//       retention.transitionsMaxSec or retention.maxTotalSec, and when the clip on either side is already made.
//       Keeps a backup in ui/state/backups/storyboards/. Studio re-measures the length after it.
//   node ui/tools/transition_sheet.mjs status <slug>
//       Print what exists: sheets, panels, end frames, clips, and what the storyboard lists.
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, copyFileSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { planOf, takesOf, takeGroups, joinsOf, videoFormat } from "../../scripts/lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const die = (msg) => { console.error(`ERROR ${msg}`); process.exit(1); };
const rel = (p) => relative(ROOT, p).split("\\").join("/");
const PY = [join(ROOT, ".venv", "Scripts", "python.exe"), join(ROOT, ".venv", "bin", "python")].find(existsSync);

const [cmd, slug, ...rest] = process.argv.slice(2);
if (!cmd) die("usage: see the comment at the top of ui/tools/transition_sheet.mjs");
if (!SLUG.test(slug ?? "")) die("bad slug");
const base = join(ROOT, "art", "videos", slug);
const tdir = join(base, "transitions");
const promptsFile = join(base, "prompts", "transitions.json");
const sbFile = join(ROOT, "storyboards", `${slug}.storyboard.json`);
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, d) => {
  const raw = existsSync(p) ? readFileSync(p, "utf8") : "";
  let out = JSON.stringify(d, null, 2) + "\n";
  if (raw.includes("\r\n")) out = out.replace(/\n/g, "\r\n");
  writeFileSync(p, out);
};
const sheets = () => (existsSync(tdir) ? readdirSync(tdir).filter((f) => /^sheet-v\d+\.(png|jpe?g|webp)$/i.test(f)) : [])
  .sort((a, b) => Number(a.match(/v(\d+)/)[1]) - Number(b.match(/v(\d+)/)[1]));

function ffmpeg() {
  const rem = join(ROOT, "renderer", "node_modules", "@remotion");
  const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
  const f = comp && [join(rem, comp, "ffmpeg.exe"), join(rem, comp, "ffmpeg")].find(existsSync);
  if (!f) die("Remotion's ffmpeg not found (renderer/node_modules)");
  return f;
}

/** The approved painting of a plan id (status gates.art.paintings), else its newest file: art/videos/<slug>/scene-<id>[-vN].png */
function approvedPainting(sb, id) {
  const files = readdirSync(base).filter((f) => f === `scene-${id}.png` || new RegExp(`^scene-${id}-v\\d+\\.png$`).test(f));
  if (!files.length) return null;
  const n = sb?.meta?.niche;
  const stf = n && join(ROOT, "ideas", n, `${slug}.status.json`);
  const g = stf && existsSync(stf) ? readJson(stf)?.gates?.art?.paintings ?? {} : {};
  const ok = files.filter((f) => g[f] === "approved");
  const pick = (ok.length ? ok : files).sort((a, b) => statSync(join(base, b)).mtimeMs - statSync(join(base, a)).mtimeMs)[0];
  return join(base, pick);
}

function sniff(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") return "png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/** The newest clip of a name in clips/ (<name>.mp4 or <name>-vN.mp4). */
function newestClip(name) {
  const dir = join(base, "clips");
  if (!existsSync(dir)) return null;
  const c = readdirSync(dir).filter((f) => f === `${name}.mp4` || new RegExp(`^${name}-v\\d+\\.mp4$`).test(f));
  return c.length ? c.map((f) => join(dir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0] : null;
}

function nicheFormat(sb) {
  const n = sb?.meta?.niche;
  const f = n && join(ROOT, "niches", n, "config.json");
  return f && existsSync(f) ? readJson(f).format ?? {} : {};
}
const nicheSfx = (sb) => { const f = join(ROOT, "niches", sb?.meta?.niche ?? "-", "config.json"); return existsSync(f) ? readJson(f).sfx ?? {} : {}; };

if (cmd === "save-sheet") {
  const [url] = rest;
  if (!/^https:\/\/[^\s]+$/.test(url ?? "")) die("give the sheet's https url");
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) die(`download failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 40 * 1024 * 1024) die("larger than 40 MB");
  const ext = sniff(buf);
  if (!ext) die("not a png, jpg or webp image");
  mkdirSync(tdir, { recursive: true });
  let n = 1;
  while (sheets().some((f) => f.startsWith(`sheet-v${n}.`))) n++;
  const out = join(tdir, `sheet-v${n}.${ext}`);
  writeFileSync(out, buf, { flag: "wx" });
  console.log(`OK saved ${rel(out)} (${(buf.length / 1048576).toFixed(2)} MB)`);
} else if (cmd === "crop") {
  if (!PY) die("the project's Python (.venv) is missing");
  const list = sheets();
  const name = rest[0] ?? list.at(-1);
  if (!name || !list.includes(name)) die(`no sheet ${name ?? ""} in ${rel(tdir)} (save one with save-sheet)`);
  const prefix = join(tdir, name.replace(/\.(png|jpe?g|webp)$/i, "") + "-panel");
  const r = spawnSync(PY, ["-I", join(ROOT, "scripts", "art", "crop_transition_sheet.py"), join(tdir, name), prefix], { encoding: "utf8" });
  if (r.status !== 0) die((r.stderr || r.stdout || "").trim().slice(0, 400));
  console.log(r.stdout.trim().split(ROOT.split("\\").join("/") + "/").join(""));
} else if (cmd === "end-frame") {
  const [after] = rest;
  if (!ID.test(after ?? "")) die("give the scene id the transition follows");
  if (!existsSync(sbFile)) die(`${rel(sbFile)} not found`);
  const sb = readJson(sbFile);
  const i = sb.scenes.findIndex((s) => s.id === after);
  if (i < 0) die(`no scene ${after}`);
  const next = sb.scenes[i + 1];
  if (!next) die("a transition never follows the last scene (the loop stays continuous)");
  const src = next.visual?.src;
  mkdirSync(tdir, { recursive: true });
  if (!src || !/\.mp4$/i.test(src)) {
    // new videos (PRD part J): the take is made in the same run, so the end frame is its approved painting
    const pid = next.visual?.plan?.id;
    const pic = pid ? approvedPainting(sb, pid) : null;
    if (!pic) die(`scene ${next.id} has no take clip and no painting yet`);
    const out = join(tdir, `end-${after}.png`);
    if (existsSync(out)) die(`${rel(out)} already exists (never overwritten)`);
    copyFileSync(pic, out);
    console.log(`OK ${rel(out)}: ${rel(pic)} (scene ${next.id}'s painting; its take opens exactly on it)`);
    process.exit(0);
  }
  if (src === sb.scenes[i].visual?.src) die(`scenes ${after} and ${next.id} share one take: quick transitions go between takes`);
  const file = join(ROOT, "renderer", "public", src);
  if (!existsSync(file)) die(`renderer/public/${src} not found`);
  // a take after a quick transition always starts at its first frame (match_takes drops its `from`), whatever the
  // storyboard says before the transition is applied
  const from = 0;
  mkdirSync(tdir, { recursive: true });
  const out = join(tdir, `end-${after}.png`);
  if (existsSync(out)) die(`${rel(out)} already exists (never overwritten)`);
  const r = spawnSync(ffmpeg(), ["-v", "error", "-ss", String(from), "-i", file, "-frames:v", "1", out], { encoding: "utf8" });
  if (r.status !== 0 || !existsSync(out)) die(`ffmpeg could not read the frame: ${(r.stderr ?? "").trim().slice(0, 200)}`);
  console.log(`OK ${rel(out)}: ${src} at ${from}s (scene ${next.id}'s take start)`);
} else if (cmd === "pick") {
  const [after, num] = rest;
  if (!ID.test(after ?? "") || !/^[1-6]$/.test(num ?? "")) die("give the scene id and a panel number 1-6");
  if (!existsSync(promptsFile)) die(`${rel(promptsFile)} not found (plan the transitions first)`);
  const doc = readJson(promptsFile);
  const t = (doc.transitions ?? []).find((x) => x.after === after);
  if (!t) die(`no transition after ${after} in ${rel(promptsFile)}`);
  const sheet = sheets().at(-1);
  if (!sheet) die("no sheet yet");
  const panel = join(tdir, `${sheet.replace(/\.(png|jpe?g|webp)$/i, "")}-panel-${num}.png`);
  if (!existsSync(panel)) die(`${rel(panel)} not found (crop the sheet first)`);
  t.panel = rel(panel);
  writeJson(promptsFile, doc);
  console.log(`OK transition after ${after} starts from ${t.panel}`);
} else if (cmd === "apply") {
  if (!existsSync(promptsFile)) die(`${rel(promptsFile)} not found`);
  const doc = readJson(promptsFile);
  const F = nicheFormat(readJson(sbFile)).transitions;
  if (!F) die("this niche has no format.transitions");
  const list = [];
  for (const t of doc.transitions ?? []) {
    const clip = newestClip(`transition-${t.after}`);
    const e = { after: t.after, sec: F.sec ?? 2.5, rate: F.rate ?? 2 };
    if (clip) {
      const name = clip.split(/[\\/]/).pop();
      const asset = join(ROOT, "renderer", "public", "assets", slug, name);
      if (!existsSync(asset)) copyFileSync(clip, asset);
      e.src = `assets/${slug}/${name}`;
      // its length, from ffprobe beside Remotion's ffmpeg
      const probe = ffmpeg().replace(/ffmpeg(\.exe)?$/i, (m) => m.replace("ffmpeg", "ffprobe"));
      const r = spawnSync(probe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", clip], { encoding: "utf8" });
      const sec = Number((r.stdout ?? "").trim());
      if (sec > 0) e.clipSec = Math.round(sec * 1000) / 1000;
    }
    for (const k of ["panel", "motion", "reason", "sfx"]) if (t[k]) e[k] = t[k];
    list.push(e);
  }
  for (const p of [sbFile, sbFile.replace(/\.storyboard\.json$/, ".voiced.storyboard.json")]) {
    if (!existsSync(p)) continue;
    const sb = readJson(p);
    // merge with the plan's own entries (PRD part J: the scene plan writes them, without src, so the pauses are
    // counted from the start); an entry the prompts file does not list stays as planned
    const ids = new Set(list.map((e) => e.after));
    const order = (sb.scenes ?? []).map((s) => s.id);
    const merged = [...(sb.transitions ?? []).filter((t) => !ids.has(t.after)), ...list.map((e) => ({ ...(sb.transitions ?? []).find((t) => t.after === e.after), ...e }))]
      .sort((a, b) => order.indexOf(a.after) - order.indexOf(b.after));
    list.splice(0, list.length, ...merged);
    // one sound a scene (niche config sfx.maxPerScene): the scene's own sound stays, the whoosh after it goes
    const most = nicheSfx(sb)?.maxPerScene;
    if (most) for (const t of list) if (t.sfx && ((sb.scenes ?? []).find((s) => s.id === t.after)?.visual?.sfx ?? []).length >= most) { console.log(`transition after ${t.after}: no whoosh, its scene has its sound`); delete t.sfx; }
    if (list.length) sb.transitions = list;
    else delete sb.transitions;
    writeJson(p, sb);
    console.log(`wrote ${rel(p)}: ${list.length} transition(s) (${list.map((e) => `${e.after}${e.src ? "" : " (no clip yet)"}`).join(", ")})`);
  }
  console.log("Next: run the voice stage (it adds the pauses), then match_takes.py --write and the music loop at the new length.");
} else if (cmd === "handover") {
  const [after, kind, ...more] = rest;
  if (!ID.test(after ?? "") || !["quick", "continuous", "over", "pause"].includes(kind)) die("give the scene id and quick, continuous, over or pause");
  const opt = (k) => more.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3).trim() || null;
  const words = more.filter((x) => !x.startsWith("--"));
  if (!existsSync(sbFile)) die(`${rel(sbFile)} not found`);
  const sb = readJson(sbFile);
  const F = videoFormat(nicheFormat(sb), slug) ?? {};
  const T = F.transitions, R = F.retention ?? {}, TK = takesOf(F);
  if (!T) die("this video has no quick transitions (format.transitions)");
  if (!TK) die("this video has no camera-led takes (format.takes)");
  const plan = planOf(sb);
  // takes first (owner, 2026-12-24; docs/prd-takes-first-joins.md part A): a join is any hand-over between two
  // paintings; a quick mark splits the take there (takeGroups), so the takes on either side are named as they are now
  const joins = joinsOf(plan, TK);
  const j = joins.find((x) => x.after === after);
  if (!j) die(`${after} is not the last scene of a painting with another painting after it (joins: ${joins.map((x) => x.after).join(", ") || "none"})`);
  const made = (name) => existsSync(join(base, "clips")) && readdirSync(join(base, "clips")).some((f) => f === `${name}.mp4` || f.startsWith(`${name}-v`));
  if (made(j.take) || made(j.nextTake)) die(`the takes on either side are already made (${j.take}, ${j.nextTake}): change a join before Make the clips, or remake those takes`);
  const list = sb.transitions ?? [];
  const has = list.find((t) => t.after === after);
  const sec = T.sec ?? 2.5;
  // a new transition plays as the niche says (format.transitions.mode); "over" works between takes too (owner,
  // 2026-12-24; docs/prd-takes-first-joins.md part B), not only in a part L clip chain
  const newMode = kind === "over" || kind === "pause" ? kind : (T.mode ?? (T.anywhere ? "over" : "pause"));
  // only pauses add time (part L)
  const pausesAfter = list.filter((t) => t.after !== after && t.mode !== "over").length + ((kind === "quick" || kind === "pause") && newMode === "pause" ? 1 : 0);
  if (kind === "quick" || kind === "pause") {
    if (kind === "quick" && has) die(`there is already a quick transition after ${after}`);
    if (kind === "pause" && !has) die(`there is no quick transition after ${after}`);
    if (kind === "quick" && list.length + 1 > (T.max ?? 4)) die(`at most ${T.max ?? 4} quick transitions`);
    if (R.transitionsMaxSec != null && pausesAfter * sec > R.transitionsMaxSec + 0.01) die(`${pausesAfter} pauses add ${pausesAfter * sec} s; the limit is ${R.transitionsMaxSec} s`);
    const lf = join(ROOT, "storyboards", `${slug}.length.json`);
    const narr = existsSync(lf) ? Number(readJson(lf).seconds ?? 0) : 0;
    if (R.maxTotalSec != null && narr && narr + pausesAfter * sec > R.maxTotalSec + 0.01) die(`the video would run ${(narr + pausesAfter * sec).toFixed(1)} s (narration ${narr.toFixed(1)} s + ${pausesAfter * sec} s of pauses); the cap is ${R.maxTotalSec} s`);
  } else if (!has) die(`there is no quick transition after ${after}`);
  if (has?.src && (kind === "continuous" || kind === "over" || kind === "pause")) die(`the transition after ${after} is already in the video (${has.src}); it stays`);
  // backup, as studio-tool plan-update keeps them
  const bdir = join(ROOT, "ui", "state", "backups", "storyboards", `${slug}.storyboard.json`, new Date().toISOString().replace(/[:.]/g, "-"));
  mkdirSync(bdir, { recursive: true });
  copyFileSync(sbFile, join(bdir, `${slug}.storyboard.json`));
  const reason = words.join(" ").trim();
  if (T.anywhere) sb.clipChain = true;
  if (kind === "over" || kind === "pause") {
    has.mode = kind;
    if (opt("kind")) has.kind = opt("kind");
    if (opt("motion")) has.motion = opt("motion");
    if (reason) has.reason = reason;
    writeJson(sbFile, sb);
    console.log(`OK the transition after ${after} now ${kind === "over" ? "plays over the narration" : "is a pause"}. Backup: ${rel(bdir)}. Next: measure the length.`);
    process.exit(0);
  }
  for (const s of sb.scenes ?? []) {
    const p = s.visual?.plan;
    if (p?.id !== j.planId) continue;
    p.handover = kind;
    if (kind === "quick") p.handoverReason = reason || "the owner's choice on the transitions storyboard";
    else p.handoverReason = reason || "the owner's choice on the transitions storyboard: the take carries on";
  }
  const order = (sb.scenes ?? []).map((s) => s.id);
  const next = kind === "quick"
    ? [...list, { after, sec, mode: newMode, ...(opt("kind") ? { kind: opt("kind") } : {}), ...(opt("motion") ? { motion: opt("motion") } : {}), ...(reason ? { reason } : {}) }].sort((a, b) => order.indexOf(a.after) - order.indexOf(b.after))
    : list.filter((t) => t.after !== after);
  if (next.length) sb.transitions = next; else delete sb.transitions;
  writeJson(sbFile, sb);
  // the prompts file follows: a dropped transition is set aside (its panels and prompt come back if it is switched on again)
  if (existsSync(promptsFile)) {
    const doc = readJson(promptsFile);
    doc.transitions ??= []; doc.dropped ??= [];
    if (kind === "continuous") {
      const t = doc.transitions.find((x) => x.after === after);
      if (t) { doc.transitions = doc.transitions.filter((x) => x !== t); doc.dropped = [...doc.dropped.filter((x) => x.after !== after), t]; }
    } else {
      const t = doc.dropped.find((x) => x.after === after);
      if (t) { doc.dropped = doc.dropped.filter((x) => x !== t); doc.transitions = [...doc.transitions, t].sort((a, b) => order.indexOf(a.after) - order.indexOf(b.after)); }
    }
    if (!doc.dropped.length) delete doc.dropped;
    writeJson(promptsFile, doc);
  }
  console.log(`OK ${kind === "quick" ? "a quick transition" : "continuous"} after ${after} (${next.length} quick transition${next.length === 1 ? "" : "s"}: ${next.map((t) => t.after).join(", ") || "none"}). Backup: ${rel(bdir)}. Next: measure the length.`);
} else if (cmd === "status") {
  const out = { sheets: sheets(), panels: [], ends: [], clips: [], listed: [] };
  if (existsSync(tdir)) for (const f of readdirSync(tdir)) {
    if (/-panel-\d\.png$/.test(f)) out.panels.push(f);
    if (/^end-.+\.png$/.test(f)) out.ends.push(f);
  }
  const cdir = join(base, "clips");
  if (existsSync(cdir)) out.clips = readdirSync(cdir).filter((f) => /^transition-.+\.mp4$/.test(f));
  if (existsSync(sbFile)) out.listed = (readJson(sbFile).transitions ?? []).map((t) => `${t.after}${t.src ? ` (${t.src})` : ""}`);
  console.log(JSON.stringify(out, null, 2));
} else die(`unknown command ${cmd}`);
