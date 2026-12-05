// Stage inference: files first, approvals from status.json, out-of-date from hashes and mtimes.
import { join } from "node:path";
import { uncheckedNames, mp4Seconds, ROOT } from "../../scripts/lib.mjs";
import {
  storyboardGateMatches, storyboardHash, exists, listDir, readJsonSafe, readScript, niche, listNiches, paintings, clips, fileHash, mtime, finalFor,
  sbRel, voicedRel, reportRel, previewRel, storyboardSlugs, ideaRel, scriptRel, readText, planStatus, dossierRel, readDossier,
  previewCurrent, voicedMixHash, storyboardDrift, voiceCurrent, syncVoiced,
} from "./files.mjs";
import { loadStatus, saveStatus, backfill, event, now } from "./status.mjs";

export const STAGES = [
  { key: "idea", label: "Idea", column: "idea" },
  // the lore dossier: the facts from the primary sources, approved before the script is written
  { key: "sources", label: "Lore", column: "sources" },
  { key: "script", label: "Script", column: "script" },
  { key: "names", label: "Names", column: "script" }, // names live on the Script card
  // The storyboard plan (scenes + planned paintings) is approved before art; art paints exactly the
  // plan; "fill" then puts the approved paintings into the storyboard (docs/pipeline-flow.md).
  // Labels are the video page card names, used the same everywhere in Studio (the keys stay as they are).
  { key: "storyboard", label: "Scene Planning", column: "storyboard" },
  { key: "art", label: "Art", column: "art" },
  { key: "fill", label: "Storyboard", column: "art" },
  { key: "voice", label: "Sound", column: "voice" },
  { key: "preview", label: "Preview", column: "voice" },
  { key: "final", label: "Final", column: "final" },
  { key: "kit", label: "Kit", column: "final" }, // final, kit and uploaded share the Final Kit card
  { key: "uploaded", label: "Uploaded", column: "uploaded" },
];
export const COLUMNS = [
  { key: "idea", label: "Idea" }, { key: "sources", label: "Lore" }, { key: "script", label: "Script" },
  { key: "storyboard", label: "Scene Planning" }, { key: "art", label: "Art" }, { key: "voice", label: "Sound & Preview" },
  { key: "final", label: "Final Kit" }, { key: "uploaded", label: "Uploaded" },
];

/** Every video slug in a niche: idea files, scripts, status files, and storyboards whose meta.niche is this niche. */
export function slugsIn(n) {
  const set = new Set();
  for (const f of listDir(`ideas/${n}`, (d) => d.isFile())) {
    if (f === "backlog.md" || f.startsWith(".")) continue;
    const m = f.match(/^([a-z0-9-]+)(\.script\.md|\.sources\.md|\.status\.json|\.md)$/);
    if (m) set.add(m[1]);
  }
  for (const s of storyboardSlugs()) if (readJsonSafe(sbRel(s))?.meta?.niche === n) set.add(s);
  return [...set].sort();
}

function titleOf(n, slug, sc) {
  if (sc?.title) return sc.title;
  const sb = readJsonSafe(sbRel(slug));
  if (sb?.meta?.title) return sb.meta.title;
  if (exists(ideaRel(n, slug))) {
    const t = readText(ideaRel(n, slug)).match(/^-\s*Topic:\s*(.+)$/m)?.[1];
    if (t) return t.length > 70 ? t.slice(0, 67) + "..." : t;
  }
  return slug;
}

/** Keep status.json in step with the script and dossier files: an approval given in chat is recorded. */
function syncGates(st, sc, claudeRunning, ds = null) {
  let changed = false;
  if (ds?.status === "approved" && !st.gates.sources && !claudeRunning) {
    st.gates.sources = { approvedAt: now(), hash: ds.hash, by: "dossier file (approved outside Studio)" };
    event(st, "lore dossier approval recorded from the dossier file", "studio");
    changed = true;
  }
  if (sc?.status === "approved" && !st.gates.script && !claudeRunning) {
    st.gates.script = { approvedAt: now(), hash: sc.hash, ...(ds ? { basis: ds.hash } : {}), by: "script file (approved outside Studio)" };
    event(st, "script approval recorded from the script file", "studio");
    changed = true;
  }
  if (sc?.title && st.title !== sc.title) { st.title = sc.title; changed = true; }
  return changed;
}

const S = (state, detail, extra = {}) => ({ state, detail, ...extra });

/** Evaluate one video. jobsFor(slug) -> { running: bool, failed: job|null } */
export function evaluate(n, slug, jobsFor = () => ({})) {
  const info = niche(n);
  const sc = exists(scriptRel(n, slug)) ? safeRead(() => readScript(n, slug)) : null;
  const ds = exists(dossierRel(n, slug)) ? safeRead(() => readDossier(n, slug)) : null;
  let st = loadStatus(n, slug) ?? backfill(n, slug, titleOf(n, slug, sc));
  const jobsEarly = jobsFor(slug);
  if (syncGates(st, sc, jobsEarly.claudeRunning, ds)) st = saveStatus(st);
  const g = st.gates;
  const stages = {};

  // Idea
  stages.idea = exists(ideaRel(n, slug)) || sc ? S("done", "Idea file written") : S("done", "No idea file (made outside the idea step)");

  // Lore dossier (videos made before dossiers have a script and no dossier: skipped)
  let sourcesOk = true;
  if (!ds) {
    if (sc) stages.sources = S("skipped", "Made before lore dossiers");
    else { sourcesOk = false; stages.sources = S("todo", "Research the lore from the primary sources: Lore tab (Claude) or /research in Claude Code."); }
  } else if (ds.status === "approved" && g.sources?.hash === ds.hash) stages.sources = S("done", `Approved ${day(g.sources.approvedAt)}, ${ds.sources.length} sources`);
  else {
    sourcesOk = false;
    stages.sources = ds.status === "approved"
      ? S("needs-you", "The dossier changed after approval. Check it and approve again.", { stale: true })
      : S("needs-you", "Check the dossier's sources and story, then approve it.");
  }

  // Script (written from the approved dossier when there is one; its approval records the dossier's hash)
  let scriptOk = false;
  const basisOk = !ds || (sourcesOk && g.script?.basis === ds.hash);
  if (!sc) stages.script = ds && !sourcesOk ? S("waiting", "Waits for the lore dossier approval.") : S("todo", "No script yet. Draft it from the approved lore (Script tab, Claude) or with /draft in Claude Code.");
  else if (sc.status === "approved" && g.script?.hash === sc.hash && basisOk) { scriptOk = true; stages.script = S("done", `Approved ${day(g.script.approvedAt)}`); }
  else if (sc.status === "approved" && g.script?.hash === sc.hash) stages.script = S("needs-you", ds && !sourcesOk ? "The lore dossier is not approved (or changed). Approve it, then check the script against it." : "The lore dossier changed after this script was approved. Check the script against it and approve again.", { stale: true });
  else if (sc.status === "approved") stages.script = S("needs-you", "Hooks, narration or sources changed after approval. Review and approve again.", { stale: true });
  else stages.script = S("needs-you", "Script is a draft. Review it, run the checks, then approve.");

  // Names
  let namesOk = false;
  if (!sc) stages.names = S("waiting", "Waits for the script");
  else {
    const todo = safeRead(() => uncheckedNames(sc.narration, n, slug)) ?? [];
    if (todo.length) stages.names = S("needs-you", `Not checked yet: ${todo.join(", ")}`, { names: todo });
    else { namesOk = true; stages.names = S("done", sc.names.length ? `${sc.names.length} names checked` : "No names to check"); }
  }

  // Storyboard (the plan: scenes and planned paintings; approved before art)
  const sb = readJsonSafe(sbRel(slug));
  let sbOk = false;
  const sbHash = sb ? storyboardHash(slug) : null;
  const sbGateOk = sb ? storyboardGateMatches(slug, g.storyboard?.hash) : false;
  // an approval stored under an older hash (with the on-screen text) moves to today's hash while it still
  // matches, so later on-screen text edits keep it (owner, 2026-11-30)
  if (sbGateOk && g.storyboard.hash !== sbHash) { g.storyboard.hash = sbHash; st = saveStatus(st); }
  if (!exists(sbRel(slug))) stages.storyboard = !scriptOk ? S("waiting", "Waits for the script approval.")
    : !namesOk ? S("waiting", "Waits for every name to be approved (Names); Studio then builds the storyboard plan.")
    : S("todo", "No storyboard yet. Build the storyboard plan on the Scene Planning card (Claude) or with /storyboard in Claude Code.");
  else {
    const gs = g.storyboard;
    const basisOk = !sc || gs?.basis === sc.hash;
    if (gs && sbGateOk && basisOk && (scriptOk || !sc)) { sbOk = true; stages.storyboard = S("done", `Approved ${day(gs.approvedAt)}`); }
    else if (sc && !scriptOk) stages.storyboard = S("stale", "Out of date: the script is not approved (or changed). Approve the script, then check the storyboard.");
    // the narration is from an older script: one click brings it in line (owner, 2026-11-29)
    else if (sc && storyboardDrift(n, slug)) stages.storyboard = S("needs-you", "The storyboard's narration is from an older script. Update scene plan from script (Scene Planning), check it, then approve.", { stale: true });
    else if (gs && sbGateOk && !basisOk) stages.storyboard = S("needs-you", "The script changed since this storyboard was approved. Check the narration, validate, approve again.", { stale: true });
    else if (gs) stages.storyboard = S("needs-you", "The storyboard changed since approval. Validate and approve again.", { stale: true });
    else stages.storyboard = S("needs-you", "Validate the storyboard and approve it.");
  }

  // Art
  const sbUsesPaintings = sb?.scenes?.some((s) => s.visual?.type === "painting" || s.visual?.type === "clip");
  const pics = paintings(slug);
  const vids = clips(slug);
  const plan = sb ? planStatus(slug, g.art) : null;
  let artOk = true;
  if (!info.painted) stages.art = S("skipped", "This niche has no paintings");
  else if (sb && !sbUsesPaintings && !pics.length) stages.art = S("skipped", "Storyboard uses no paintings");
  else if (!sb && !pics.length) { artOk = false; stages.art = S("waiting", "Waits for the storyboard plan: it decides which paintings to make."); }
  else if (plan && !sbOk) { artOk = false; stages.art = S("waiting", `Waits for the storyboard plan approval (${plan.items.length} paintings planned).`); }
  else if (!pics.length) {
    artOk = false;
    stages.art = S("todo", plan ? `Make the character sheets, then the ${plan.items.length} planned paintings: Art card, boxes 1 and 2 (Generate all), or /art in Claude Code.` : "No paintings yet. Run art from the Art card (Claude) or with /art in Claude Code.");
  } else {
    const map = g.art?.paintings ?? {};
    const pending = pics.filter((p) => map[p.file] !== "approved");
    const missing = plan ? plan.items.filter((i) => !i.files.length) : [];
    // AI clips (optional, made after the paintings): each one is reviewed like a painting
    const clipsPending = vids.filter((c) => g.art?.clips?.[c.file] !== "approved");
    const withClips = vids.length ? `, ${vids.length} AI clip${vids.length === 1 ? "" : "s"}` : "";
    if (pending.length) { artOk = false; stages.art = S("needs-you", `${pending.length} of ${pics.length} paintings to review`); }
    else if (missing.length) { artOk = false; stages.art = S("todo", `${plan.made} of ${plan.items.length} planned paintings made; still to paint: ${missing.map((i) => i.id).join(", ")}`); }
    else if (clipsPending.length) { artOk = false; stages.art = S("needs-you", `${clipsPending.length} of ${vids.length} AI clips to review`); }
    else if (!g.art?.approvedAt) { artOk = false; stages.art = S("needs-you", `All paintings${withClips ? " and clips" : ""} approved. Approve the art set.`); }
    else stages.art = S("done", `${pics.length} paintings${withClips} approved`);
  }

  // Fill: the approved paintings go into the storyboard in place of the planned pictures
  let fillOk = true;
  if (!info.painted || !plan) stages.fill = S("skipped", plan ? "This niche has no paintings" : "No planned paintings to fill in");
  else if (plan.placeholders) {
    fillOk = false;
    stages.fill = artOk
      ? S("todo", `${plan.placeholders} scenes still show planned pictures. Fill the storyboard: Storyboard card (Fill storyboard), or /storyboard fill in Claude Code.`)
      : S("waiting", "Waits for the art set approval");
  } else if (plan.stale.length) { fillOk = false; stages.fill = S("stale", `Newer approved art for ${plan.stale.join(", ")} (or a clip not approved). Fill the storyboard again (Storyboard card).`); }
  else if (!artOk) { fillOk = false; stages.fill = S("stale", "Filled, but the art set is not approved (or changed). Approve the art set, then check the fill."); }
  else stages.fill = S("done", `${plan.items.length} planned paintings in place`);

  // A visual-only storyboard change (pictures, camera, on-screen text) goes straight into the voiced storyboard,
  // keeping the voice run's timings and captions: no new voice run (owner, 2026-11-30). Only the preview renders again.
  if (sbOk && fillOk && exists(voicedRel(slug))) {
    try {
      if (syncVoiced(slug)) { event(st, "pictures / on-screen text changes copied into the voiced storyboard (voice kept; render the preview again)", "studio"); st = saveStatus(st); }
    } catch (e) { console.error(`sync voiced ${slug}:`, e.message); }
  }

  // Voice
  let voiceOk = false;
  if (!exists(voicedRel(slug))) stages.voice = S(sbOk && fillOk ? "todo" : "waiting", plan ? "Run voice (make_voice.py) after the storyboard is filled with the approved paintings." : "Run voice (make_voice.py) after the storyboard is approved.");
  // only the narration, the scenes and the music choice need a new voice run (owner, 2026-11-30); a change to
  // pictures, camera or on-screen text is copied into the voiced storyboard by Studio (syncVoiced)
  else if (!voiceCurrent(slug)) stages.voice = S("stale", "The narration, the scenes or the music choice changed after the last voice run. Run voice again.");
  else if (!sbOk) stages.voice = S("stale", "Built from a storyboard that is not approved (or changed).");
  else if (!fillOk) stages.voice = S("stale", "The storyboard's paintings are not filled in (or out of date). Fill the storyboard, then run voice again.");
  else { voiceOk = true; stages.voice = S("done", exists(reportRel(slug)) ? "Voiced; read the voice report" : "Voiced"); }

  // Preview
  let previewOk = false;
  const voicedHash = exists(voicedRel(slug)) ? fileHash(voicedRel(slug)) : null;
  if (!exists(previewRel(slug))) stages.preview = S(voiceOk ? "todo" : "waiting", "Render the preview.");
  else if (!previewCurrent(slug)) stages.preview = S("stale", "Preview is older than the voiced storyboard. Render it again.");
  else if (!voiceOk) stages.preview = S("stale", "Rendered from a voice run that is out of date.");
  // approvals record the voiced storyboard's hash without its music level (older ones: the whole file);
  // saving a new music level on the Preview card clears the approval
  else if (g.preview?.approvedAt && (g.preview.hash === voicedHash || g.preview.hash === voicedMixHash(slug))) { previewOk = true; stages.preview = S("done", `Approved ${day(g.preview.approvedAt)}`); }
  else stages.preview = S("needs-you", "Watch the preview, note anything to fix, then approve.");

  // Final
  let finalOk = false;
  const fin = finalFor(slug);
  const last = fin?.versions?.[fin.versions.length - 1] ?? null;
  if (!last) stages.final = S(previewOk ? "todo" : "waiting", "Render the final after the preview is approved.");
  else if (voicedHash && mtime(voicedRel(slug)) > last.mtime) stages.final = S("stale", `${last.file} is older than the voiced storyboard. Approve the new preview, then render a new final.`);
  else { finalOk = true; stages.final = S("done", `${last.file} in ${fin.folder}`); }

  // Kit
  let kitOk = false;
  const kitFiles = fin && fin.details && fin.thumbs.length === 2;
  if (!kitFiles) stages.kit = S(finalOk ? "todo" : "waiting", "Make the upload kit from the Final Kit card (Claude) or with /publish in Claude Code.");
  else if (!finalOk) stages.kit = S("stale", "Made for an older final.");
  else if (g.kit?.approvedAt) {
    const changed = Math.max(...[fin.details, ...fin.thumbs].map(mtime)) > Date.parse(g.kit.approvedAt) + 2000;
    if (changed) stages.kit = S("needs-you", "Kit files changed since approval. Check and approve again.", { stale: true });
    else { kitOk = true; stages.kit = S("done", `Approved ${day(g.kit.approvedAt)}`); }
  } else stages.kit = S("needs-you", "Check the title, description, tags, caption and thumbnails, then approve.");

  // Uploaded
  if (st.uploaded) stages.uploaded = S("done", `Uploaded ${st.uploaded.date}`);
  else if (kitOk) stages.uploaded = S("needs-you", "Ready. Upload it yourself, then mark it uploaded here.");
  else stages.uploaded = S("waiting", "Not uploaded");

  const list = STAGES.map((s) => ({ ...s, ...stages[s.key] }));
  const first = list.find((s) => s.state !== "done" && s.state !== "skipped");
  let column = first ? first.column : "uploaded";
  if (first?.key === "uploaded") column = "final"; // ready to upload: still on the Final Kit card

  const jobs = jobsFor(slug);
  const needs = list.filter((s) => s.state === "needs-you" || s.state === "stale");
  const voiced = readJsonSafe(voicedRel(slug));
  const lengthSec = voiced?.scenes ? voiced.scenes.reduce((a, s) => a + (s.durationSec || 0), 0) : sc?.estimateSec ?? null;
  return {
    slug, niche: n, title: st.title || titleOf(n, slug, sc), archived: !!st.archived, color: info.color,
    column, stages: list,
    next: first ? `${first.label}: ${first.detail}` : "Done",
    needsYou: needs.filter((s) => s.state === "needs-you").length,
    outOfDate: list.filter((s) => s.state === "stale" || s.stale).length,
    running: !!jobs.running, failed: jobs.failed ?? null,
    thumb: pics[0]?.path ?? null,
    lengthSec, lengthIsEstimate: !voiced?.scenes,
    ok: { sourcesOk, scriptOk, namesOk, artOk, sbOk, fillOk, voiceOk, previewOk, finalOk, kitOk },
    hashes: { sources: ds?.hash ?? null, script: sc?.hash ?? null, storyboard: sbHash, voiced: voicedHash },
    status: st,
  };
}

const day = (iso) => (iso ? iso.slice(0, 10) : "");
function safeRead(f) { try { return f(); } catch { return null; } }

/**
 * Every uploaded video across the niches (the Uploaded page): its channel number, title, upload date and
 * links, the real length of the final MP4, its thumbnail, and the latest results per platform. Newest first.
 */
export function uploadedVideos() {
  const out = [];
  for (const n of listNiches()) for (const slug of slugsIn(n)) {
    const st = loadStatus(n, slug);
    if (!st?.uploaded) continue;
    const fin = finalFor(slug);
    const last = fin?.versions?.at(-1) ?? null;
    let durationSec = null;
    try { if (last) durationSec = Math.round(mp4Seconds(join(ROOT, last.path)) * 10) / 10; } catch { /* not readable */ }
    const latest = {};
    for (const r of st.results ?? []) if (!latest[r.platform] || r.date >= latest[r.platform].date) latest[r.platform] = r;
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(st.uploaded.date)) / 86400000));
    out.push({
      niche: n, slug, title: st.title || slug, archived: !!st.archived,
      number: fin ? Number(fin.name.match(/^(\d+)/)?.[1] ?? 0) || null : null, folder: fin?.folder ?? null,
      date: st.uploaded.date, daysAgo: days, youtube: st.uploaded.youtube ?? null, instagram: st.uploaded.instagram ?? null,
      durationSec, final: last ? { file: last.file, path: last.path } : null,
      thumb: fin?.thumbs?.find((t) => /vertical/.test(t)) ?? fin?.thumbs?.[0] ?? null,
      results: latest, resultsCount: (st.results ?? []).length,
    });
  }
  return out.sort((a, b) => (b.number ?? 0) - (a.number ?? 0) || b.date.localeCompare(a.date));
}

/**
 * An uploaded video is finished: a stage still open is not needed any more and does not count as needing the
 * owner (on the board, in Needs you). Its page shows them as "Not needed" until the owner reopens it there
 * (the page then asks for the live state with ?live=1). Gates and checks use evaluate() itself, never this.
 */
export function frozenAfterUpload(v) {
  const up = v.status?.uploaded;
  if (!up) return v;
  const stages = v.stages.map((s) => (s.state === "done" || s.state === "skipped" ? { ...s, stale: false }
    : { ...s, state: "skipped", stale: false, notNeeded: true, detail: `Not needed: uploaded ${up.date}. (Was: ${s.detail})` }));
  return { ...v, stages, column: "uploaded", next: `Uploaded ${up.date}`, needsYou: 0, outOfDate: 0, frozen: true };
}

export function board(n, jobsFor) {
  return slugsIn(n).map((slug) => {
    const v = frozenAfterUpload(evaluate(n, slug, jobsFor));
    const { status, ...card } = v;
    return card;
  });
}

/** Needs-you total across every niche (non-archived): gates waiting + out-of-date items + failed jobs. */
export function needsYouTotal(jobsFor, failedJobs = 0) {
  let n = 0;
  const items = [];
  for (const ni of listNiches()) for (const c of board(ni, jobsFor)) {
    if (c.archived) continue;
    for (const s of c.stages) if (s.state === "needs-you" || s.state === "stale") { n++; items.push({ niche: ni, slug: c.slug, stage: s.key, title: c.title, detail: s.detail }); }
  }
  return { total: n + failedJobs, items };
}
