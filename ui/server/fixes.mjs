// Fixes from Studio (owner, 2026-12-17; docs/prd-in-app-fixes.md): "Something's wrong" on every card starts a Claude
// fix run for one video and one card. It may write only that card's files; Studio copies them first (Undo), checks
// what the run changed (the words, timings and approvals never change here), and reads its escalations: work that
// needs credits, the script (gate 1), the voice, or a pipeline change, each offered to the owner as a button.
// Pipeline changes are proposals: new copies of the files in proposals/<id>/, applied only by the owner's button.
import { copyFileSync, mkdirSync, readdirSync, existsSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { HttpError } from "./security.mjs";
import {
  exists, readText, readJsonSafe, atomicWrite, backup, sbRel, voicedRel, scriptRel, dossierRel, finalFor, listDir, abs, setSection, readScript,
} from "./files.mjs";
import { loadStatus, updateStatus, event } from "./status.mjs";
import { takesOf, videoFormat } from "../../scripts/lib.mjs";
import { niche as nicheInfo } from "./files.mjs";

const both = (cmd) => [`Bash(${cmd})`, `PowerShell(${cmd})`];
const py = (script) => [...both(`.venv/Scripts/python.exe ${script}`), ...both(`.venv\\Scripts\\python.exe ${script}`)];
const files = (glob) => [`Write(${glob})`, `Edit(${glob})`];

/** The cards a fix can start from; model = the Settings > Models key it runs on. */
export const FIX_AREAS = {
  preview: { label: "Preview", model: "fixVisual" },
  storyboard: { label: "Storyboard", model: "fixVisual" },
  plan: { label: "Scene Planning", model: "fix" },
  art: { label: "Art", model: "fixVisual" },
  sounds: { label: "Sounds", model: "fix" },
  script: { label: "Script", model: "fix" },
  sources: { label: "Fact sheet", model: "fix" },
  kit: { label: "Final Kit", model: "fix" },
  job: { label: "A failed job", model: "fix" },
  pipeline: { label: "Pipeline proposal", model: "pipeline" },
};
const STORYBOARD_AREAS = new Set(["preview", "storyboard", "plan", "art", "sounds"]);

/** What the run was given, checked. */
export function fixArgs(args, n, slug) {
  const area = String(args.area ?? "");
  if (!FIX_AREAS[area]) throw new HttpError(400, `unknown fix area: ${area}`);
  const kind = args.kind === "check" ? "check" : "fix";
  const message = typeof args.message === "string" ? args.message.trim().slice(0, 6000) : "";
  if (!message && kind === "fix" && area !== "job") throw new HttpError(400, "Say what looks or sounds wrong.");
  const at = args.at == null || args.at === "" ? null : Number(args.at);
  if (at != null && (!Number.isFinite(at) || at < 0 || at > 600)) throw new HttpError(400, "the time must be in seconds");
  const scene = args.scene ? String(args.scene) : null;
  if (scene && !/^[\w.-]{1,80}$/.test(scene)) throw new HttpError(400, "bad scene id");
  const target = args.target ? String(args.target) : null;
  if (target && !/^[\w.:/ -]{1,160}$/.test(target)) throw new HttpError(400, "bad target");
  const job = args.job ? String(args.job) : null;
  if (job && !/^[a-z0-9-]{4,40}$/.test(job)) throw new HttpError(400, "bad job id");
  if (area === "job" && !job) throw new HttpError(400, "Which job? (job id)");
  if (area === "job" && !existsSync(abs(`ui/state/jobs/${job}.log`))) throw new HttpError(404, "That job's log is gone (Studio keeps the last 100 jobs).");
  const from = args.from ? String(args.from) : null; // the fix run this one follows (a pipeline proposal)
  if (from && !/^[a-z0-9-]{4,40}$/.test(from)) throw new HttpError(400, "bad fix id");
  // what must exist for the area
  if (STORYBOARD_AREAS.has(area) && !exists(sbRel(slug))) throw new HttpError(409, "This video has no storyboard yet.");
  if (area === "preview" && !exists(`out/${slug}-preview.mp4`)) throw new HttpError(409, "Render the preview first: a preview fix looks at its frames.");
  if (area === "script" && !exists(scriptRel(n, slug))) throw new HttpError(409, "No script yet.");
  if (area === "sources" && !exists(dossierRel(n, slug))) throw new HttpError(409, "No fact sheet yet.");
  if (area === "kit" && !finalFor(slug)?.details) throw new HttpError(409, "No upload kit yet (Make kit first).");
  return { area, kind, message, at, scene, target, job, from };
}

/** Text files the run may change (copied first, for Undo), and folders where it may add files. */
export function fixScope(f, n, slug, pid) {
  const details = finalFor(slug)?.details ?? null;
  const art = `art/videos/${slug}`;
  const s = {
    preview: { files: [sbRel(slug), voicedRel(slug)], dirs: [] },
    storyboard: { files: [sbRel(slug), voicedRel(slug)], dirs: [] },
    sounds: { files: [sbRel(slug), voicedRel(slug)], dirs: [] },
    plan: { files: [sbRel(slug), voicedRel(slug)], dirs: [] },
    art: { files: [sbRel(slug), voicedRel(slug), `${art}/art-notes.md`], dirs: [`${art}/edits`] },
    script: { files: [scriptRel(n, slug)], dirs: [] },
    sources: { files: [dossierRel(n, slug)], dirs: [] },
    kit: { files: details ? [details] : [], dirs: [] },
    job: { files: [], dirs: [] },
    pipeline: { files: [], dirs: [`proposals/${pid}`] },
  }[f.area];
  return f.kind === "check" ? { files: [], dirs: [] } : s;
}

/** The run's tools (read anything; write only its card's files; no OpenArt, no voice, no renders). */
export function fixTools(f, n, slug, pid) {
  const look = [
    ...both(`node ui/tools/fix_tool.mjs where ${slug} *`), ...both(`node ui/tools/fix_tool.mjs frames ${slug} *`), ...both(`node ui/tools/fix_tool.mjs render ${slug} *`),
    ...both("node scripts/validate-storyboard.mjs *"), ...both(`node ui/tools/rules_check.mjs ${n} ${slug}`),
  ];
  const w = f.kind === "check" ? () => [] : files;
  const sb = sbRel(slug);
  const art = `art/videos/${slug}`;
  const sources = [...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *")];
  const per = {
    preview: [...w(sb), ...py(`scripts/art/match_takes.py ${sb}*`), ...py(`scripts/art/seam_sheet.py ${sb}`), ...py(`scripts/sfx/vary.py *`), ...py("scripts/sfx/make_sfx.py --list")],
    storyboard: [...w(sb), ...py(`scripts/art/match_takes.py ${sb}*`), ...py(`scripts/art/seam_sheet.py ${sb}`), ...py(`scripts/sfx/vary.py *`), ...py("scripts/sfx/make_sfx.py --list")],
    sounds: [...w(sb), ...py(`scripts/sfx/vary.py *`), ...py("scripts/sfx/make_sfx.py --list")],
    plan: [...w(sb), ...both("node ui/tools/wardrobe_library.mjs find *"), ...sources],
    art: [...w(`${art}/art-notes.md`), ...w(`${art}/edits/plan-*.json`), ...(f.kind === "check" ? [] : both(`node ui/tools/studio-tool.mjs plan-update ${slug} *`)), ...sources],
    script: [...w(scriptRel(n, slug)), ...both("node scripts/check-script.mjs *"), ...both(`node ui/tools/studio-tool.mjs measure-script ${slug}`), ...sources],
    sources: [...w(dossierRel(n, slug)), ...both("node scripts/check-dossier.mjs *"), ...sources],
    kit: [...(finalFor(slug)?.details ? w(finalFor(slug).details) : []), ...both("node scripts/publish/check_kit.mjs *")],
    job: [...(f.kind === "check" ? [] : both("node scripts/video/make_seekable.mjs *"))],
    pipeline: [...files(`proposals/${pid}/**`), ...both(`node ui/tools/proposal.mjs stage ${pid} *`), ...both(`node ui/tools/proposal.mjs diff ${pid}`)],
  }[f.area];
  return [...look, ...per];
}

const ESCALATIONS = [
  "When the real fix is outside what you may do, end with one line for each, exactly in this form (Studio turns them into buttons for the owner):",
  "NEEDS CREDITS: <what to make again: the take, clip or painting file, and the change to ask for in one sentence> (about <N> credits)",
  "NEEDS THE SCRIPT: <the change to the words> (the script goes back to gate 1)",
  "NEEDS THE VOICE: <why the voice must be made again>",
  "NEEDS A PIPELINE CHANGE: <what the code does wrong, which file, and what should change>",
].join("\n");

/** The run's instructions. */
export function fixPrompt(f, n, slug, pid) {
  const area = FIX_AREAS[f.area];
  const cfg = nicheInfo(n)?.cfg;
  const takes = takesOf(videoFormat(cfg?.format, slug));
  const head = f.kind === "check"
    ? `A check from the owner, sent from LoreScroll Studios (${area.label} card), for the video "${slug}" (niche ${n}). Look, and report what is wrong; change nothing (you have no write tools in this run).`
    : `A fix request from the owner, sent from LoreScroll Studios (${area.label} card), for the video "${slug}" (niche ${n}).`;
  const where = [
    f.at != null ? `at ${f.at.toFixed(2)} s of the preview` : null,
    f.scene ? `scene ${f.scene}` : null,
    f.target ? `${f.target}` : null,
  ].filter(Boolean).join(", ");
  const what = f.message ? `What the owner ${f.kind === "check" ? "wants checked" : "sees or hears"}${where ? ` (${where})` : ""}:\n${f.message}` : where ? `Where: ${where}` : "";
  const pictureHow = [
    `Look first. ${f.at != null ? `Run node ui/tools/fix_tool.mjs where ${slug} ${f.at.toFixed(2)} (the scene at that time, its words and picture settings) and node ui/tools/fix_tool.mjs frames ${slug} ${f.at.toFixed(2)} (frames from the rendered preview around it), then Read the image.` : `Find the scene in storyboards/${slug}.storyboard.json; fix_tool where <seconds> gives the scene at a time and fix_tool frames shows the preview there.`} Say the cause in one sentence before changing anything.`,
    `What you may change: the visual fields in storyboards/${slug}.storyboard.json (camera, snap, punch, dolly, labels, sfx cues, and for clips seam, from, blend, fit, lead, insert). Never the narration, scene ids, durationSec, captions or audio, and never the voiced storyboard by hand: Studio copies visual changes into it itself.`,
    takes ? `This video is made of camera-led takes (art/README.md "Camera-led takes", "Joins"). The joins between takes are timed by scripts/art/match_takes.py: run .venv/Scripts/python.exe scripts/art/match_takes.py storyboards/${slug}.storyboard.json to see what today's rule gives (cut half a second before the bridge peak, the next take fading in over 0.5 s, the loop fading take 1's opening in over the last 0.5 s), and add --write to apply it (it writes both storyboards). A take that lands badly on the next painting ("a poor landing match") cannot be fixed by timing: that is NEEDS CREDITS (a new take, about ${takes.credits ?? 90} credits).` : null,
    `Check every change: node ui/tools/fix_tool.mjs render ${slug} <from> <to> renders the storyboard as it is now (at most 4 s, about 20 s to run) and puts frames side by side; Read it and compare with the preview frames. Run node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json last.`,
  ];
  const how = {
    preview: pictureHow,
    storyboard: pictureHow,
    sounds: [
      `The sounds are the sfx cues on each scene's visual in storyboards/${slug}.storyboard.json (CLAUDE.md "sfx"; the library: .venv/Scripts/python.exe scripts/sfx/make_sfx.py --list). Change only sfx cues: their sound, word, offset and level. Library sounds only (recordings and the owner-approved generated sounds); no recording twice (check with .venv/Scripts/python.exe scripts/sfx/vary.py storyboards/${slug}.voiced.storyboard.json after Studio copies the change in, or reason from the cues).`,
      "Studio keeps only the sfx changes from this run.",
    ],
    plan: [
      `The storyboard plan: storyboards/${slug}.storyboard.json, each painting's visual.plan (brief, figures, wear, animate, transition, bridge). Change only plans: never narration, ids or durations. Briefs are fact-checked in the fact sheet ideas/${n}/${slug}.sources.md and the primary text (node scripts/sources/show.mjs). Wear picks from the wardrobe library first (node ui/tools/wardrobe_library.mjs find <mythology> <words>). No two neighbouring hand-overs or takes with the same look (validate-storyboard checks).`,
      `Then run node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json --plan (without --plan when every picture is filled).`,
    ],
    art: [
      `The art: art/videos/${slug}/ (paintings scene-*.png, clips/, art-notes.md with each prompt). Read the image named${f.target ? ` (${f.target})` : ""}, its plan in the storyboard, the character sheets (art/characters/) and the fact sheet ideas/${n}/${slug}.sources.md. Check it against the rules in art/README.md (supporting characters never resemble the main one, props only where the story has them, action in every painting, objects behave as objects, the lore wins).`,
      "You cannot paint or regenerate: list each problem with what to ask for in an Edit (one sentence each), as NEEDS CREDITS lines. If the painting shows a different scene from its plan, write the plan update (art/README.md, plan-update) so the plan follows the painting.",
    ],
    script: [
      `The script: ${scriptRel(n, slug)} (rules: .claude/skills/draft/SKILL.md and niches/${n}/script-guide.md if it exists). Write only from the fact sheet ideas/${n}/${slug}.sources.md; change no facts; keep one paragraph per scene. Set ## Status to draft (the owner approves at gate 1 again). Run node scripts/check-script.mjs ${scriptRel(n, slug)} until it passes; for the length, node ui/tools/studio-tool.mjs measure-script ${slug}.`,
    ],
    sources: [
      `The fact sheet: ${dossierRel(n, slug)}. Facts only from the local source library (node scripts/sources/search.mjs, show.mjs), each line with its [S#]; never invent a quote or a source. Run node scripts/check-dossier.mjs ${dossierRel(n, slug)} until it passes. A changed fact sheet marks the script out of date.`,
    ],
    kit: [
      `The upload kit: ${finalFor(slug)?.details ?? "(none)"} (rules: .claude/skills/publish/SKILL.md). Facts only from the fact sheet ideas/${n}/${slug}.sources.md and the script. Run node scripts/publish/check_kit.mjs ${finalFor(slug)?.details ?? ""} until it passes. Thumbnails are remade with the Remake thumbnails button: say what the lines should be.`,
    ],
    job: [
      `A Studio job failed. Its log: ui/state/jobs/${f.job}.log (Read it; the end matters most) and the job list ui/state/jobs.json (find id ${f.job}: its command and args). Say in plain words why it failed and what fixes it.`,
      "Known causes: \"No frame found at position\" = a video without a keyframe on every frame (fix: node scripts/video/make_seekable.mjs <that mp4>, it keeps the original) or too little free memory (fix: close other programs and press Run again: Studio uses fewer render tabs); a validate error = a storyboard problem (name the scene and the field); a refused Claude command = a tool missing from that stage (NEEDS A PIPELINE CHANGE).",
      "If the fix is a button the owner already has (Run again, Run voice, Render preview, Recheck joins), say which button.",
    ],
    pipeline: [
      `This run writes a PROPOSAL for a pipeline change; the owner reads it and presses Apply or Discard. You change no live file. Proposal id: ${pid}.`,
      `For each file to change: node ui/tools/proposal.mjs stage ${pid} <repo path> copies it to proposals/${pid}/files/<repo path>; then Edit that copy (never the original). Allowed: renderer/src, scripts, schema, ui/server, ui/src, ui/tools, .claude/skills, docs, art/README.md, CLAUDE.md, niches/*/config.json.`,
      `Write proposals/${pid}/proposal.md: a first line "# <title>", then: the problem (what the owner saw), the cause (file and line), the change in plain words, what else it affects (other videos, older videos keep their rules), and how to check it after Apply. Keep the change as small as fixes the cause; follow CLAUDE.md (record an owner rule in CLAUDE.md and the docs it names, when the change is a rule).`,
      `Then run node ui/tools/proposal.mjs diff ${pid} and read your diff once. Studio checks the code when the owner applies it (node --check, typecheck) and puts the old files back if a check fails.`,
      f.from ? `It follows the fix run ${f.from}: read its report in ui/state/fix/${slug}/runs/${f.from}/report.md if it exists, and the job log ui/state/jobs/${f.from}.log.` : null,
    ],
  }[f.area].filter(Boolean);
  return [
    head,
    what,
    ...how,
    f.area === "pipeline" ? null : ESCALATIONS,
    f.kind === "check"
      ? "End with a Summary line: what you checked and what is wrong (or that nothing is), most important first."
      : "End with: one line \"Cause: ...\", one line \"Changed: ...\" (each file and field, or \"nothing\"), the NEEDS lines if any, and the Summary line. After a picture or sound fix, the owner renders the preview again (Studio offers the button).",
  ].filter(Boolean).join("\n\n");
}

export const fixSystem = (f) => [
  "This is a FIX run from Studio, not a skill run: do only what fixes the owner's problem, in the files this run may write. Never approve anything, never spend OpenArt credits, never run the voice or a render of the video, never change code (renderer/src, scripts, schema, ui).",
  f.area === "pipeline" ? "" : "If the cause is in the pipeline's code, do not hide it with a storyboard change that only covers it: write the NEEDS A PIPELINE CHANGE line and stop.",
].filter(Boolean).join("\n");

// ---------- snapshot, guards, undo ----------
const runDir = (slug, id) => `ui/state/fix/${slug}/runs/${id}`;
const listAll = (dir) => {
  if (!exists(dir)) return [];
  const out = [];
  const walk = (d) => { for (const e of readdirSync(abs(d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else out.push(p); } };
  walk(dir);
  return out;
};

/** Before the run starts: copy every file it may change (Undo puts them back). */
export function snapshotFix(job, f, scope) {
  const dir = runDir(job.slug, job.id);
  mkdirSync(abs(`${dir}/before`), { recursive: true });
  const manifest = { job: job.id, area: f.area, kind: f.kind, message: f.message, at: f.at, scene: f.scene, target: f.target, startedAt: new Date().toISOString(),
    files: scope.files.map((p) => ({ path: p, existed: exists(p) })), dirs: scope.dirs.map((d) => ({ path: d, had: listAll(d) })), changes: null, undone: null };
  for (const x of manifest.files) if (x.existed) { mkdirSync(dirname(abs(`${dir}/before/${x.path}`)), { recursive: true }); copyFileSync(abs(x.path), abs(`${dir}/before/${x.path}`)); }
  atomicWrite(`${dir}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const parse = (t) => { try { return JSON.parse(t); } catch { return null; } };
/** What a storyboard keeps whatever a fix run does: its scenes, words, timings, captions and audio. */
const skeleton = (sb) => ({ ids: (sb?.scenes ?? []).map((s) => [s.id, s.clip ?? null, s.narration ?? null, s.durationSec ?? null]), captions: sb?.captions ?? null, audio: sb?.audio ?? null, overlays: sb?.overlays ?? null });

/** After the run: what changed, the guards, the escalations; written to the run's manifest and the video's history. */
export function afterFix(job) {
  const a = job.args ?? {};
  const dir = runDir(a.slug, job.id);
  const m = readJsonSafe(`${dir}/manifest.json`);
  if (!m) return null;
  const notes = [];
  const restore = (p) => {
    const b = `${dir}/before/${p}`;
    if (exists(b)) atomicWrite(p, readText(b));
  };
  // guards on the storyboards: the words, timings, captions and audio never change in a fix run
  for (const p of [sbRel(a.slug), voicedRel(a.slug)]) {
    const rec = m.files.find((x) => x.path === p);
    if (!rec?.existed || !exists(p)) continue;
    const before = parse(readText(`${dir}/before/${p}`)), now = parse(readText(p));
    if (!now) { restore(p); notes.push(`${p} was left broken (not valid JSON); Studio put it back`); continue; }
    if (!same(skeleton(before), skeleton(now))) { restore(p); notes.push(`the run changed the words, scenes or timings in ${p.split("/").pop()}; Studio put that file back (a fix changes pictures, sounds and labels only)`); continue; }
    if (m.area === "sounds" && p === sbRel(a.slug)) {
      // a sounds fix keeps only the sound cues
      const out = structuredClone(before);
      out.scenes.forEach((s, i) => { const nv = now.scenes[i]?.visual; if (!s.visual) return; if (nv?.sfx?.length) s.visual.sfx = nv.sfx; else delete s.visual.sfx; });
      if (!same(out, now)) { atomicWrite(p, JSON.stringify(out, null, 2) + "\n"); notes.push("only the sound cues were kept from this run"); }
    }
    if (m.area === "plan" && p === sbRel(a.slug)) {
      const out = structuredClone(before);
      out.scenes.forEach((s, i) => { const nv = now.scenes[i]?.visual; if (s.visual && nv && nv.plan) s.visual.plan = nv.plan; });
      if (!same(out, now)) { atomicWrite(p, JSON.stringify(out, null, 2) + "\n"); notes.push("only the paintings' plans were kept from this run"); }
    }
  }
  // the script: only the owner approves it
  if (m.area === "script" && exists(scriptRel(a.niche, a.slug))) {
    const sc = readScript(a.niche, a.slug);
    const was = m.files[0]?.existed ? readText(`${dir}/before/${scriptRel(a.niche, a.slug)}`) : "";
    if (sc.status === "approved" && readText(scriptRel(a.niche, a.slug)) !== was) {
      atomicWrite(scriptRel(a.niche, a.slug), setSection(readText(scriptRel(a.niche, a.slug)), "status", "draft", "Status"));
      notes.push("the script changed, so it is a draft again (gate 1)");
    }
  }
  const changed = m.files.filter((x) => {
    if (!x.existed) return exists(x.path);
    return !exists(x.path) || readText(x.path) !== readText(`${dir}/before/${x.path}`);
  }).map((x) => x.path);
  const added = m.dirs.flatMap((d) => listAll(d.path).filter((p) => !d.had.includes(p)));
  const text = job.claude?.lastText ?? "";
  const line = (re) => [...text.matchAll(re)].map((x) => x[1].trim());
  const needs = [
    ...line(/^NEEDS CREDITS:\s*(.+)$/gm).map((t) => ({ kind: "credits", text: t })),
    ...line(/^NEEDS THE SCRIPT:\s*(.+)$/gm).map((t) => ({ kind: "script", text: t })),
    ...line(/^NEEDS THE VOICE:\s*(.+)$/gm).map((t) => ({ kind: "voice", text: t })),
    ...line(/^(?:NEEDS A PIPELINE CHANGE|NOT FIXED \(needs a pipeline change\)):\s*(.+)$/gm).map((t) => ({ kind: "pipeline", text: t })),
  ];
  const cause = line(/^Cause:\s*(.+)$/gm)[0] ?? null;
  // the frames the run looked at (fix_tool frames / render), shown on the card
  const t0 = Date.parse(m.startedAt);
  const images = listDir(`ui/state/fix/${a.slug}`, (d) => d.isFile()).filter((f) => /\.jpg$/i.test(f))
    .map((f) => `ui/state/fix/${a.slug}/${f}`).filter((p) => { try { return statSync(abs(p)).mtimeMs >= t0 - 1000; } catch { return false; } }).sort();
  m.changes = { endedAt: new Date().toISOString(), state: job.state, changed, added, notes, needs, cause, images, summary: job.summary ?? null, costUsd: job.claude?.costUsd ?? null };
  atomicWrite(`${dir}/manifest.json`, JSON.stringify(m, null, 2) + "\n");
  atomicWrite(`${dir}/report.md`, `# Fix ${job.id} (${m.area})\n\nAsked: ${m.message || "(diagnose)"}\n\n${text}\n`);
  return m;
}

/** The fix runs of a video, newest first (the cards show the latest one for their area). */
export function fixRecords(slug) {
  const root = `ui/state/fix/${slug}/runs`;
  if (!exists(root)) return [];
  return listDir(root, (d) => d.isDirectory()).map((id) => readJsonSafe(`${root}/${id}/manifest.json`)).filter(Boolean)
    .map((m) => ({ ...m, dirs: undefined, files: m.files.map((f) => f.path) }))
    .sort((x, y) => String(y.startedAt).localeCompare(String(x.startedAt))).slice(0, 30);
}

/** Undo a fix: every file it changed back as it was before the run (the current ones kept as backups). */
export function undoFix(n, slug, id) {
  if (!/^[a-z0-9-]{4,40}$/.test(String(id))) throw new HttpError(400, "bad fix id");
  const dir = runDir(slug, id);
  const m = readJsonSafe(`${dir}/manifest.json`);
  if (!m) throw new HttpError(404, "no such fix");
  if (m.undone) throw new HttpError(409, "This fix was already undone.");
  if (!m.changes) throw new HttpError(409, "This fix has not finished.");
  // a later fix on the same files would be undone too: refuse, newest first
  const later = fixRecords(slug).filter((r) => r.job !== id && String(r.startedAt) > String(m.startedAt) && !r.undone && r.changes?.changed?.some((p) => m.changes.changed.includes(p)));
  if (later.length) throw new HttpError(409, `Undo the later fix first (${later.map((r) => r.job).join(", ")}): it changed the same files.`);
  const restored = [];
  for (const p of m.changes.changed) {
    const rec = m.files.find((x) => x.path === p);
    backup(p);
    if (rec?.existed) atomicWrite(p, readText(`${dir}/before/${p}`));
    restored.push(p);
  }
  // files the run added (plan-update recipes in edits/) stay: they are records, and the storyboard is back as it was
  m.undone = new Date().toISOString();
  atomicWrite(`${dir}/manifest.json`, JSON.stringify(m, null, 2) + "\n");
  updateStatus(n, slug, (st) => event(st, `fix ${id} (${m.area}) undone: ${restored.join(", ") || "no files"} put back as they were before it`, "owner"));
  return { restored };
}

/** A new proposal id (the folder proposals/<id>/). */
export const newProposalId = () => `p-${new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-")}-${Math.random().toString(36).slice(2, 6)}`;

/** Every proposal: its state, title, files and diff (Proposals page). */
export function proposals() {
  if (!exists("proposals")) return [];
  return listDir("proposals", (d) => d.isDirectory() && d.name.startsWith("p-")).map((id) => {
    const dir = `proposals/${id}`;
    const md = exists(`${dir}/proposal.md`) ? readText(`${dir}/proposal.md`) : null;
    const st = readJsonSafe(`${dir}/state.json`) ?? {};
    const fileList = listAll(`${dir}/files`).map((p) => p.slice(`${dir}/files/`.length));
    const state = st.state ?? (md ? "open" : "incomplete");
    // the change against the live files, while it is still a choice
    const diff = fileList.length && ["open", "failed", "incomplete"].includes(state)
      ? spawnSync(process.execPath, ["ui/tools/proposal.mjs", "diff", id], { cwd: abs("."), encoding: "utf8" }).stdout ?? "" : null;
    return { id, title: md?.match(/^#\s+(.+)$/m)?.[1] ?? "(no proposal.md yet)", md, files: fileList, ...st, state, diff,
      created: (() => { try { return statSync(abs(dir)).birthtime.toISOString(); } catch { return null; } })() };
  }).sort((x, y) => String(y.created).localeCompare(String(x.created)));
}
