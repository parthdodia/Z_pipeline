// Stage inference: files first, approvals from status.json, out-of-date from hashes and mtimes.
import { isCine, evaluateCine } from "./cinematic.mjs";
import { join } from "node:path";
import { openSync, readSync, closeSync, statSync } from "node:fs";
import { uncheckedNames, mp4Seconds, ROOT } from "../../scripts/lib.mjs";
import {
  storyboardGateMatches, storyboardHash, exists, listDir, readJsonSafe, readScript, niche, listNiches, paintings, clips, fileHash, mtime, finalFor, readCommentOptions, scan, storyboardNiches,
  sbRel, voicedRel, reportRel, previewRel, ideaRel, scriptRel, readText, planStatus, dossierRel, readDossier, isLegacyVideo,
  previewCurrent, voicedMixHash, storyboardDrift, voiceCurrent, syncVoiced, lengthInfo,
} from "./files.mjs";
import { isEleven, takeFor, clipsNeedBoard } from "./claude.mjs";
import { loadStatus, saveStatus, backfill, event, now, statusRel } from "./status.mjs";

export const STAGES = [
  { key: "idea", label: "Idea", column: "idea" },
  // v3.0 (2026-12-08): the 1-page fact sheet; no gate (checked by check-dossier, read at the script gate)
  { key: "sources", label: "Fact sheet", column: "idea" },
  { key: "script", label: "Script", column: "script", gate: "script" }, // GATE 1
  { key: "names", label: "Names", column: "script" }, // a review line on the Script card; nothing waits on names
  // the storyboard plan (one scene and one painting per beat): built automatically after gate 1, no approval
  { key: "storyboard", label: "Scene Planning", column: "plan" },
  { key: "art", label: "Scenes", column: "art", gate: "scenes" }, // GATE 2: character sheets + paintings
  { key: "clips", label: "Clips", column: "art", gate: "clips" }, // GATE 3: one clip per beat
  { key: "fill", label: "Storyboard", column: "art" }, // automatic after gate 3
  { key: "voice", label: "Sound", column: "voice" },
  { key: "preview", label: "Preview", column: "voice", gate: "preview" }, // GATE 4
  { key: "final", label: "Final", column: "final" },
  { key: "kit", label: "Kit", column: "final", gate: "kit" }, // GATE 5
  { key: "uploaded", label: "Uploaded", column: "uploaded" },
];
// board columns, one per step again (owner, 2026-12-11; the five gates are unchanged); "uploaded" is kept for the Uploaded page and hidden on the board
export const COLUMNS = [
  { key: "idea", label: "Idea" }, { key: "script", label: "Script" }, { key: "plan", label: "Scene Planning" },
  { key: "art", label: "Art" }, { key: "voice", label: "Sound & Preview" }, { key: "final", label: "Final Kit" },
  { key: "uploaded", label: "Uploaded" },
];
// the five gates, in order (Needs you groups by these)
export const GATES = [
  { key: "script", label: "Gate 1: Script", stages: ["script"] },
  { key: "scenes", label: "Gate 2: Scenes", stages: ["art"] },
  { key: "clips", label: "Gate 3: Clips", stages: ["clips"] },
  { key: "preview", label: "Gate 4: Final preview", stages: ["preview"] },
  { key: "kit", label: "Gate 5: Upload kit", stages: ["kit", "uploaded"] },
];

/** Every video slug in a niche: idea files, scripts, status files, and storyboards whose meta.niche is this niche. */
export function slugsIn(n) {
  const set = new Set();
  for (const f of listDir(`ideas/${n}`, (d) => d.isFile())) {
    if (f === "backlog.md" || f.startsWith(".")) continue;
    const m = f.match(/^([a-z0-9-]+)(\.script\.md|\.shots\.json|\.sources\.md|\.status\.json|\.md)$/);
    if (m) set.add(m[1]);
  }
  for (const [s, of] of storyboardNiches()) if (of === n) set.add(s);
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
export const evaluate = (n, slug, jobsFor = () => ({})) => scan(() => evaluateVideo(n, slug, jobsFor));
function evaluateVideo(n, slug, jobsFor) {
  if (isCine(n)) return evaluateCine(n, slug, jobsFor, STAGES); // wordless reels (docs/prd-cinematic-niche.md)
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

  // Videos made before v3.0 keep the rules they were made under (owner, 2026-12-08): the dossier, script and
  // names steps below are the pre-v3.0 ones for them (an approval gate each), word for word.
  // (a storyboard with neither a script nor a fact sheet is an old test video)
  const legacy = isLegacyVideo(sc, ds) || (!sc && !ds && exists(sbRel(slug)));

  // Fact sheet (v3.0: no gate). Videos made before dossiers have a script and no fact sheet: skipped.
  // A fact sheet changed after the script was approved marks the script out of date (CLAUDE.md, Files).
  let sourcesOk = !!ds || !!sc;
  if (!ds) stages.sources = sc ? S("skipped", "Made before fact sheets") : S("todo", "Research the story: the 1-page fact sheet (Fact sheet card, Claude) or /research in Claude Code.");
  else if (legacy && !ds.factSheet) {
    // pre-v3.0: the long lore dossier is approved before the script is written
    if (ds.status === "approved" && g.sources?.hash === ds.hash) stages.sources = S("done", `Approved ${day(g.sources.approvedAt)}, ${ds.sources.length} sources`);
    else {
      sourcesOk = false;
      stages.sources = ds.status === "approved"
        ? S("needs-you", "The dossier changed after approval. Check it and approve again.", { stale: true })
        : S("needs-you", "Check the dossier's sources and story, then approve it.");
    }
  }
  else stages.sources = S("done", `${ds.factSheet ? "Fact sheet" : "Lore dossier"}: ${ds.sources.length} sources${ds.factSheet ? "" : " (older format)"}`);

  // Script: GATE 1 (written from the fact sheet; its approval records the fact sheet's hash as its basis)
  let scriptOk = false;
  if (legacy) {
    // pre-v3.0 (as before the revamp): written from the approved dossier; its approval records the dossier's hash
    const basisOk = !ds || (sourcesOk && g.script?.basis === ds.hash);
    if (!sc) stages.script = ds && !sourcesOk ? S("waiting", "Waits for the lore dossier approval.") : S("todo", "No script yet. Draft it from the approved lore (Script tab, Claude) or with /draft in Claude Code.");
    else if (sc.status === "approved" && g.script?.hash === sc.hash && basisOk) { scriptOk = true; stages.script = S("done", `Approved ${day(g.script.approvedAt)}`); }
    else if (sc.status === "approved" && g.script?.hash === sc.hash) stages.script = S("needs-you", ds && !sourcesOk ? "The lore dossier is not approved (or changed). Approve it, then check the script against it." : "The lore dossier changed after this script was approved. Check the script against it and approve again.", { stale: true });
    else if (sc.status === "approved") stages.script = S("needs-you", "Hooks, narration or sources changed after approval. Review and approve again.", { stale: true });
    else stages.script = S("needs-you", "Script is a draft. Review it, run the checks, then approve.");
  }
  const basisOk = !ds || !g.script?.basis || g.script.basis === ds.hash;
  if (legacy) { /* set above */ }
  else if (!sc) stages.script = !ds ? S("waiting", "Waits for the fact sheet.") : S("todo", "No script yet. Draft the 10-beat script (Script card, Claude) or /draft in Claude Code.");
  else if (sc.status === "approved" && g.script?.hash === sc.hash && basisOk) { scriptOk = true; stages.script = S("done", `Approved ${day(g.script.approvedAt)}`); }
  else if (sc.status === "approved" && g.script?.hash === sc.hash) stages.script = S("needs-you", "The fact sheet changed after this script was approved. Check the script against it and approve again.", { stale: true });
  else if (sc.status === "approved") stages.script = S("needs-you", "The beats, quote or sources changed after approval. Review and approve again.", { stale: true });
  else stages.script = S("needs-you", "Gate 1: the script is a draft. Read the beats, run the checks, then approve.");

  // Names: a review line, never a gate (v3.0). Studio's web check sets the high-confidence respellings.
  let namesOk = true;
  if (!sc) stages.names = S("waiting", "Waits for the script");
  else if (legacy) {
    // pre-v3.0: every name is approved (or kept as written) before the storyboard plan
    const todo = safeRead(() => uncheckedNames(sc.narration, n, slug)) ?? [];
    if (todo.length) { namesOk = false; stages.names = S("needs-you", `Not checked yet: ${todo.join(", ")}`, { names: todo }); }
    else stages.names = S("done", sc.names.length ? `${sc.names.length} names checked` : "No names to check");
  }
  else {
    const todo = safeRead(() => uncheckedNames(sc.narration, n, slug)) ?? [];
    stages.names = S("done", todo.length ? `Not looked up yet: ${todo.join(", ")} (the web check runs after gate 1; nothing waits)` : sc.names.length ? `${sc.names.length} names set` : "No names", { names: todo, info: true });
  }

  // The storyboard, the art and the fill. Videos made before v3.0 keep their old steps (owner, 2026-12-08): the
  // plan approval, each painting and clip approved, the art set approved, then Fill clicked by the owner.
  const sb = readJsonSafe(sbRel(slug));
  const sbHash = sb ? storyboardHash(slug) : null;
  const sbUsesPaintings = sb?.scenes?.some((s) => s.visual?.type === "painting" || s.visual?.type === "clip");
  const pics = paintings(slug);
  const vids = clips(slug);
  const plan = sb ? planStatus(slug, g.art) : null;
  let sbOk = false, lenOk = true, lenWait = "", scenesOk = true, clipsOk = true, artOk = true, fillOk = true;
  if (legacy) {
    // Storyboard (the plan: scenes and planned paintings; approved before art)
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
    artOk = true;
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
    // clips were part of the art set before v3.0 (optional, approved one by one, then the art set)
    stages.clips = S("skipped", "Made before v3.0: AI clips were reviewed with the art set");
    scenesOk = clipsOk = artOk;

    // Fill: the approved paintings go into the storyboard in place of the planned pictures
    if (!info.painted || !plan) stages.fill = S("skipped", plan ? "This niche has no paintings" : "No planned paintings to fill in");
    else if (plan.placeholders) {
      fillOk = false;
      stages.fill = artOk
        ? S("todo", `${plan.placeholders} scenes still show planned pictures. Fill the storyboard: Storyboard card (Fill storyboard), or /storyboard fill in Claude Code.`)
        : S("waiting", "Waits for the art set approval");
    } else if (plan.stale.length) { fillOk = false; stages.fill = S("stale", `Newer approved art for ${plan.stale.join(", ")} (or a clip not approved). Fill the storyboard again (Storyboard card).`); }
    else if (!artOk) { fillOk = false; stages.fill = S("stale", "Filled, but the art set is not approved (or changed). Approve the art set, then check the fill."); }
    else stages.fill = S("done", `${plan.items.length} planned paintings in place`);
  } else {
    // Storyboard plan: built automatically after gate 1; no approval (v3.0). It is "done" when it exists,
    // matches the approved script and the script is approved. Narration from an older script: drift sync.
    if (!sb) stages.storyboard = !scriptOk ? S("waiting", legacy ? "Waits for the script approval." : "Waits for gate 1 (script); the plan is then built automatically.")
      : legacy && !namesOk ? S("waiting", "Waits for every name to be approved (Names); Studio then builds the storyboard plan.")
      : S("todo", "No storyboard plan yet. It is built automatically after gate 1; if it did not run, build it on the Scene Planning card or with /storyboard.");
    else if (sc && !scriptOk) stages.storyboard = S("stale", "Out of date: the script is not approved (or changed). Approve the script; the plan then follows it.");
    else if (sc && storyboardDrift(n, slug)) stages.storyboard = S("stale", "The narration is from an older script (or its punctuation changed): on the Storyboard card, update the words or remake the scene plan.");
    else {
      sbOk = true;
      // the narration and its length come before any art (v3.1; owner, 2026-12-21: the card was green while art still
      // waited on them, so the board read in the wrong order). Older videos have no length block and are unchanged.
      const L = lengthInfo(n, slug, st.voice?.speed ?? null);
      const J = jobsFor(slug);
      const eleven = isEleven(n);
      const recorded = !eleven || takeFor(slug).matches;
      if (!L || L.ok) stages.storyboard = S("done", `${sb.scenes?.length ?? 0} scenes planned${L ? `, narration ${L.seconds.toFixed(1)} s` : ""}`);
      else {
        lenOk = false;
        if (!recorded) { lenWait = "Waits for the narration (Scene Planning: Record the narration)."; stages.storyboard = J.recording ? S("todo", "Recording the narration with ElevenLabs…") : S("needs-you", `${sb.scenes?.length ?? 0} scenes planned. Next: Record the narration (ElevenLabs); its length is measured on the take, and art waits for it.`); }
        else if (L.missing || L.stale) { lenWait = "Waits for the narration's length (Scene Planning)."; stages.storyboard = J.measuring ? S("todo", "Measuring the narration's length…") : S("needs-you", L.missing ? "Next: Measure length (Scene Planning card); art waits for it." : "The narration or the voice speed changed since the length was measured: measure it again (Scene Planning card)."); }
        else { lenWait = `Waits for the narration to fit: ${L.seconds.toFixed(1)} s, over the ${L.cap} s cap.`; stages.storyboard = S("needs-you", `Too long for art: the narration runs ${L.seconds.toFixed(1)} s, over this video's ${L.cap} s cap. Suggest trims (Scene Planning card); the trims go back to gate 1.`); }
      }
    }

    // Scenes: GATE 2 (character sheets are a pre-step, then the planned paintings, all approved in one grid)
    if (!info.painted) stages.art = S("skipped", "This niche has no paintings");
    else if (sb && !sbUsesPaintings && !pics.length) stages.art = S("skipped", "Storyboard uses no paintings");
    else if (!sb && !pics.length) { scenesOk = false; stages.art = S("waiting", "Waits for the storyboard plan: it decides which paintings to make."); }
    else if (plan && !sbOk && !g.scenes?.forced) { scenesOk = false; stages.art = S("waiting", `Waits for the storyboard plan to match the approved script (${plan.items.length} paintings planned).`); }
    else if (!lenOk && !pics.length) { scenesOk = false; stages.art = S("waiting", lenWait); }
    else if (!pics.length) {
      scenesOk = false;
      stages.art = S("todo", plan ? `Make the character sheets, then the ${plan.items.length} planned paintings (estimate first; cap ${info.cfg?.format?.budgetCredits ?? "none"} credits): Art card, or /art in Claude Code.` : "No paintings yet. Run art from the Art card (Claude) or with /art in Claude Code.");
    } else {
      const map = g.art?.paintings ?? {};
      const pending = pics.filter((p) => map[p.file] !== "approved");
      const missing = plan ? plan.items.filter((i) => !i.files.length) : [];
      // Force approve (owner, 2026-12-24): forced scenes stay approved while no new painting arrives
      if (g.scenes?.forced && !pending.length) stages.art = S("done", `${pics.length} paintings force approved ${day(g.scenes.approvedAt)}`);
      else if (missing.length) { scenesOk = false; stages.art = S("todo", `${plan.made} of ${plan.items.length} planned paintings made; still to paint: ${missing.map((i) => i.id).join(", ")}`); }
      else if (pending.length) { scenesOk = false; stages.art = S("needs-you", g.scenes?.approvedAt || g.art?.approvedAt ? `${pending.length} new painting${pending.length === 1 ? "" : "s"} since gate 2. Check the grid and approve the scenes again.` : `Gate 2: ${pics.length} paintings ready. Check the grid (set aside, repaint note or edit any), then approve the scenes.`); }
      else stages.art = S("done", `${pics.length} paintings approved${g.scenes?.approvedAt ? ` ${day(g.scenes.approvedAt)}` : ""}`);
    }

    // Clips: GATE 3 (v3.0: one clip per beat, at most format.maxClips; older videos: clips were optional)
    const wantClips = plan ? plan.items.filter((i) => i.clip).length : 0;
    if (!info.painted || stages.art.state === "skipped") stages.clips = S("skipped", "No paintings, no clips");
    else if (!scenesOk) { clipsOk = false; stages.clips = S("waiting", "Waits for gate 2 (scenes)."); }
    else {
      const pending = vids.filter((c) => g.art?.clips?.[c.file] !== "approved");
      const done = !!(g.clips?.approvedAt || g.art?.approvedAt);
      if (!vids.length && !wantClips) {
        if (done) stages.clips = S("skipped", "No AI clips in this video");
        else { clipsOk = false; stages.clips = S("needs-you", "No clips planned. Approve the scenes without clips (gate 3), or make clips on the Art card."); }
      } else if (!vids.length && clipsNeedBoard(n, slug)) { clipsOk = false; stages.clips = S("todo", "Make the transition storyboard first (Clips card), then make the clips."); }
      else if (!vids.length) { clipsOk = false; stages.clips = S("todo", `Make the ${wantClips} clips (one per beat; estimate first): Art card, or /art in Claude Code.`); }
      else if (pending.length) { clipsOk = false; stages.clips = S("needs-you", `Gate 3: ${pending.length} of ${vids.length} clips to check. Regenerate any bad one on its own, then approve the clips.`); }
      else if (!done) { clipsOk = false; stages.clips = S("needs-you", "Gate 3: approve the clips."); }
      else stages.clips = S("done", `${vids.length} clip${vids.length === 1 ? "" : "s"} approved${g.clips?.approvedAt ? ` ${day(g.clips.approvedAt)}` : ""}`);
    }
    artOk = scenesOk && clipsOk;

    // Fill: automatic after gate 3 (the approved pictures go into the storyboard; depth maps, camera)
    if (!info.painted || !plan) stages.fill = S("skipped", plan ? "This niche has no paintings" : "No planned paintings to fill in");
    else if (plan.placeholders) {
      fillOk = false;
      stages.fill = artOk ? S("todo", `${plan.placeholders} scenes still show planned pictures. Fill runs automatically after gate 3; if it did not, run /storyboard fill.`)
        : S("waiting", "Waits for gate 3 (clips); then it runs automatically.");
    } else if (plan.stale.length) { fillOk = false; stages.fill = S(artOk ? "todo" : "waiting", `Newer approved art for ${plan.stale.join(", ")}. Fill runs again automatically after the clips are approved.`); }
    else if (!artOk) { fillOk = false; stages.fill = S("waiting", "Filled, but the scenes or clips changed. Fill runs again after gate 3."); }
    else stages.fill = S("done", `${plan.items.length} planned paintings in place`);
  }

  // A visual-only storyboard change (pictures, camera, on-screen text) goes straight into the voiced storyboard,
  // keeping the voice run's timings and captions: no new voice run (owner, 2026-11-30). Only the preview renders again.
  if (sbOk && fillOk && exists(voicedRel(slug))) {
    try {
      if (syncVoiced(slug)) { event(st, "pictures / on-screen text changes copied into the voiced storyboard (voice kept; render the preview again)", "studio"); st = saveStatus(st); }
    } catch (e) { console.error(`sync voiced ${slug}:`, e.message); }
  }

  // Voice
  let voiceOk = false;
  if (!exists(voicedRel(slug))) stages.voice = S(sbOk && fillOk && artOk ? "todo" : "waiting", plan ? "Run voice (Sound card) after gate 3 and the automatic fill." : "Run voice (Sound card) after the script is approved.");
  // only the narration, the scenes and the music choice need a new voice run (owner, 2026-11-30); a change to
  // pictures, camera or on-screen text is copied into the voiced storyboard by Studio (syncVoiced)
  else if (!voiceCurrent(slug)) stages.voice = S("stale", "The narration, the scenes or the music choice changed after the last voice run. Run voice again.");
  // v3.0: a per-video voice speed (Sound card); the voiced storyboard records the speed it was made at
  else if (typeof st.voice?.speed === "number" && readJsonSafe(voicedRel(slug))?.audio?.tts?.speed !== st.voice.speed) stages.voice = S("stale", `The voice speed is set to ${st.voice.speed} for this video; run voice again to use it.`);
  else if (!sbOk) stages.voice = S("stale", "Built from a storyboard that no longer matches the approved script.");
  else if (!fillOk) stages.voice = S("stale", "The storyboard's pictures are not filled in (or out of date). Fill runs after gate 3; then run voice again.");
  else { voiceOk = true; stages.voice = S("done", exists(reportRel(slug)) ? "Voiced; read the voice report" : "Voiced"); }
  // ElevenLabs music only (owner, 2026-12-23: the code-made score is retired): a new video's music is one of its own
  // ElevenLabs loops, made after the first voice run (the loop is cut to the voiced length), then voice runs again.
  // Videos made before v3.0, and ones whose preview was already approved or that are uploaded, keep their music.
  if (voiceOk && !legacy && !g.preview?.approvedAt && !st.uploaded) {
    const inUse = readJsonSafe(sbRel(slug))?.audio?.music ?? "";
    if (!inUse.startsWith(`assets/${slug}/music-eleven-`)) {
      const loops = listDir(`renderer/public/assets/${slug}`, (d) => d.isFile() && /^music-eleven-.*-loop\.wav$/.test(d.name)).length;
      voiceOk = false;
      stages.voice = loops
        ? S("needs-you", "Pick one of the ElevenLabs loops under Music (Sound card), then run voice again.", { music: "pick" })
        : S("needs-you", "Make the music with ElevenLabs (Sound card, Music), pick a loop, then run voice again.", { music: "make" });
    }
  }

  // Preview
  let previewOk = false;
  const voicedHash = exists(voicedRel(slug)) ? fileHash(voicedRel(slug)) : null;
  // A final rendered after the preview approval, with nothing changed since, settles gate 4: a final render's own
  // automatic steps (joins re-timed, the music loop fitted to the video's length) touch the voiced storyboard after
  // the approval and would otherwise mark the approved preview out of date (owner, 2026-12-22)
  const lastFinal = finalFor(slug)?.versions?.at(-1) ?? null;
  const finalSettles = voiceOk && !!g.preview?.approvedAt && !!lastFinal && !!voicedHash &&
    lastFinal.mtime > Date.parse(g.preview.approvedAt) && mtime(voicedRel(slug)) <= lastFinal.mtime;
  if (!exists(previewRel(slug))) stages.preview = S(voiceOk ? "todo" : "waiting", "Render the preview.");
  // Force approve (owner, 2026-12-24): a forced preview stays approved while the voiced storyboard is as it was then
  else if (g.preview?.forced && g.preview.approvedAt && voicedHash && g.preview.hash === voicedMixHash(slug)) { previewOk = true; stages.preview = S("done", `Force approved ${day(g.preview.approvedAt)}`); }
  else if (finalSettles && !(previewCurrent(slug) && (g.preview.hash === voicedHash || g.preview.hash === voicedMixHash(slug)))) {
    previewOk = true;
    stages.preview = S("done", `Approved ${day(g.preview.approvedAt)}; ${lastFinal.file} was rendered after it with Studio's automatic join and music fit`);
  }
  else if (!previewCurrent(slug)) stages.preview = S("stale", "Preview is older than the voiced storyboard. Render it again.");
  else if (!voiceOk) stages.preview = S("stale", "Rendered from a voice run that is out of date.");
  // approvals record the voiced storyboard's hash without its music level (older ones: the whole file);
  // saving a new music level on the Preview card clears the approval
  else if (g.preview?.approvedAt && (g.preview.hash === voicedHash || g.preview.hash === voicedMixHash(slug))) { previewOk = true; stages.preview = S("done", `Approved ${day(g.preview.approvedAt)}`); }
  else stages.preview = S("needs-you", "Gate 4: watch the preview at full resolution, note anything to fix, then approve.");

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
  // Force approve (owner, 2026-12-24): a forced kit needs only its upload details, and stays approved until they change
  if (g.kit?.forced && g.kit.approvedAt && fin?.details && Math.max(...[fin.details, ...fin.thumbs].map(mtime)) <= Date.parse(g.kit.approvedAt) + 2000) { kitOk = true; stages.kit = S("done", `Force approved ${day(g.kit.approvedAt)}`); }
  else if (!kitFiles) stages.kit = S(finalOk ? "todo" : "waiting", "Make the upload kit from the Final Kit card (Claude) or with /publish in Claude Code.");
  else if (!finalOk) stages.kit = S("stale", "Made for an older final.");
  else if (g.kit?.approvedAt) {
    const changed = Math.max(...[fin.details, ...fin.thumbs].map(mtime)) > Date.parse(g.kit.approvedAt) + 2000;
    if (changed) stages.kit = S("needs-you", "Kit files changed since approval. Check and approve again.", { stale: true });
    else { kitOk = true; stages.kit = S("done", `Approved ${day(g.kit.approvedAt)}`); }
  } else if (readCommentOptions(slug) && !readCommentOptions(slug).chosen) stages.kit = S("needs-you", "Gate 5: pick the first comment, check the title, description, tags, caption and thumbnails, then approve.");
  else stages.kit = S("needs-you", "Gate 5: check the title, description, tags, caption and thumbnails, then approve.");

  // Uploaded
  if (st.uploaded) stages.uploaded = S("done", `Uploaded ${st.uploaded.date}`);
  else if (kitOk) stages.uploaded = S("needs-you", "Ready. Publish to YouTube and Instagram here (or by hand), then mark it uploaded.");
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
    column, stages: list, legacy,
    next: first ? `${first.label}: ${first.detail}` : "Done",
    // the one button that moves the video on (owner, 2026-12-23): the video page highlights it and its card
    nextStage: first?.key ?? null, nextAction: first ? nextActionFor(first) : null,
    needsYou: needs.filter((s) => s.state === "needs-you").length,
    outOfDate: list.filter((s) => s.state === "stale" || s.stale).length,
    running: !!jobs.running, failed: jobs.failed ?? null,
    thumb: pics[0]?.path ?? null,
    lengthSec, lengthIsEstimate: !voiced?.scenes,
    ok: { sourcesOk, scriptOk, namesOk, artOk, scenesOk, clipsOk, sbOk, fillOk, voiceOk, previewOk, finalOk, kitOk },
    hashes: { sources: ds?.hash ?? null, script: sc?.hash ?? null, storyboard: sbHash, voiced: voicedHash },
    status: st,
  };
}

/**
 * The action that moves a video on from its first open stage (owner, 2026-12-23): the id of the one button the video
 * page highlights (ui/src/components/ui.tsx nextCls). null when the next step is automatic or waits on something else.
 */
function nextActionFor(s) {
  const d = s.detail ?? "";
  if (s.state === "waiting" || s.state === "skipped") return null;
  switch (s.key) {
    case "sources": return s.state === "todo" ? "research" : "approve-sources";
    case "script": return s.state === "todo" ? "draft" : "approve-script";
    case "names": return "names";
    case "storyboard":
      if (s.state === "todo" && /^No storyboard plan/.test(d)) return "build-plan";
      if (/Recording|Measuring/.test(d)) return null;
      if (/Record the narration/.test(d)) return "record-narration";
      if (/Too long|Suggest trims/.test(d)) return "suggest-trims";
      if (/Measure|length/i.test(d)) return "measure";
      if (/update the words|older script|Update scene plan/i.test(d)) return "update-words";
      return "approve-storyboard";
    case "art": return s.state === "todo" ? "paint" : "approve-scenes";
    case "clips": return s.state === "todo" ? (/transition storyboard/.test(d) ? "transition-board" : "make-clips") : "approve-clips";
    case "fill": return "fill";
    case "voice": return s.music === "make" ? "make-music" : s.music === "pick" ? "pick-music" : "run-voice";
    case "preview": return s.state === "needs-you" ? "approve-preview" : "render-preview";
    case "final": return "render-final";
    case "kit": return s.state === "needs-you" ? "approve-kit" : "make-kit";
    case "uploaded": return "publish";
    default: return null;
  }
}

const day = (iso) => (iso ? iso.slice(0, 10) : "");
function safeRead(f) { try { return f(); } catch { return null; } }

/**
 * Every uploaded video across the niches (the Uploaded page): its channel number, title, upload date and
 * links, the real length of the final MP4, its thumbnail, and the latest results per platform. Newest first.
 */
export const uploadedVideos = () => scan(readUploadedVideos);
/** A final's length, like mp4Seconds() but reading only the MP4's header, not the whole file (owner, 2027-01-01). */
const lengths = new Map(); // path -> { key, sec }
function finalSeconds(path) {
  const { mtimeMs, size } = statSync(path), key = `${mtimeMs}:${size}`, hit = lengths.get(path);
  if (hit?.key === key) return hit.sec;
  const sec = headerSeconds(path, size) ?? mp4Seconds(path);
  lengths.set(path, { key, sec });
  return sec;
}
function headerSeconds(path, size) {
  const fd = openSync(path, "r");
  const read = (at, n) => { const b = Buffer.alloc(n); return readSync(fd, b, 0, n, at) === n ? b : null; };
  try {
    for (let at = 0; at + 16 <= size;) { // the file's top-level boxes: step over the picture data to "moov"
      const h = read(at, 16);
      if (!h) return null;
      const len = h.readUInt32BE(0) === 1 ? Number(h.readBigUInt64BE(8)) : h.readUInt32BE(0);
      if (h.toString("latin1", 4, 8) === "moov") {
        const b = read(at, Math.min(len || size - at, 4096, size - at)), p = b ? b.indexOf("mvhd") : -1; // mvhd comes first in moov
        if (p < 4) return null;
        const v1 = b[p + 4] === 1;
        return (v1 ? Number(b.readBigUInt64BE(p + 28)) : b.readUInt32BE(p + 20)) / b.readUInt32BE(p + (v1 ? 24 : 16));
      }
      if (len < 8) return null;
      at += len;
    }
    return null;
  } finally { closeSync(fd); }
}
function readUploadedVideos() {
  const out = [];
  for (const n of listNiches()) for (const slug of slugsIn(n)) {
    const st = loadStatus(n, slug);
    if (!st?.uploaded) continue;
    const fin = finalFor(slug);
    const last = fin?.versions?.at(-1) ?? null;
    let durationSec = null;
    try { if (last) durationSec = Math.round(finalSeconds(join(ROOT, last.path)) * 10) / 10; } catch { /* not readable */ }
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
  return { ...v, stages, column: "uploaded", next: `Uploaded ${up.date}`, nextStage: null, nextAction: null, needsYou: 0, outOfDate: 0, frozen: true, uploadedDate: up.date };
}

/**
 * An uploaded video's card is kept until something about it changes (owner, 2027-01-01): one of its own text files, its
 * jobs, its final's folder, or any file the watcher reports for it (forgetCards). Used only while the watcher runs.
 */
const cards = new Map(); // "niche/slug" -> { key, at, card }
let keepCards = false;
const CARD_MAX_MS = 10 * 60 * 1000; // looked at again after this anyway, in case a change was missed
export function keepUploadedCards() { keepCards = true; }
/** Files changed: forget the cards they belong to. A file that isn't plainly one video's own forgets them all. */
export function forgetCards(paths) {
  for (const p of paths) {
    const slug = p.match(/^ideas\/[^/]+\/([a-z0-9-]+)\./)?.[1] ?? p.match(/^storyboards\/([a-z0-9-]+)\./)?.[1] ?? p.match(/^art\/videos\/([^/]+)\//)?.[1];
    if (!slug || p.endsWith("/backlog.md")) return cards.clear();
    for (const k of cards.keys()) if (k.endsWith(`/${slug}`)) cards.delete(k);
  }
}
const cardKey = (n, slug, jobsFor) => JSON.stringify([
  statusRel(n, slug), scriptRel(n, slug), dossierRel(n, slug), ideaRel(n, slug), sbRel(slug), voicedRel(slug), previewRel(slug),
  `niches/${n}/config.json`, `niches/${n}/pronunciations.json`, `renderer/public/assets/${slug}`, finalFor(slug)?.folder,
].map((p) => (p ? mtime(p) : 0)).concat([jobsFor(slug)]));

const cardOf = (n, slug, jobsFor) => {
  const { status, ...card } = frozenAfterUpload(evaluate(n, slug, jobsFor));
  return card;
};
export const board = (n, jobsFor) => scan(() => slugsIn(n).map((slug) => {
  if (!keepCards) return cardOf(n, slug, jobsFor);
  const id = `${n}/${slug}`, key = cardKey(n, slug, jobsFor), hit = cards.get(id);
  if (hit && hit.key === key && Date.now() - hit.at < CARD_MAX_MS) return structuredClone(hit.card);
  const card = cardOf(n, slug, jobsFor);
  // keyed again: evaluating can write the status file
  if (card.frozen) cards.set(id, { key: cardKey(n, slug, jobsFor), at: Date.now(), card: structuredClone(card) });
  else cards.delete(id);
  return card;
}));

/** The gate a stage belongs to (Needs you groups by gate, v3.0); null for stages that are not a gate. */
export const gateOf = (stage) => GATES.find((x) => x.stages.includes(stage))?.key ?? null;

/** Needs-you total across every niche (non-archived): gates waiting + out-of-date items + failed jobs, grouped by gate. */
export const needsYouTotal = (jobsFor, failedJobs = 0) => scan(() => countNeeds(jobsFor, failedJobs));
function countNeeds(jobsFor, failedJobs) {
  let n = 0;
  const items = [];
  for (const ni of listNiches()) for (const slug of slugsIn(ni)) {
    // an archived video is left out and an uploaded one needs nothing (frozenAfterUpload): neither is checked here
    const st = loadStatus(ni, slug);
    if (st?.archived || st?.uploaded) continue;
    const c = cardOf(ni, slug, jobsFor);
    if (c.archived) continue;
    for (const s of c.stages) if (s.state === "needs-you" || s.state === "stale") {
      // a video made before v3.0 keeps its own approvals (dossier, script, names, plan, art); preview and kit are the same
      const gate = c.legacy && !["preview", "final", "kit", "uploaded"].includes(s.key) ? "legacy" : gateOf(s.key);
      n++; items.push({ niche: ni, slug: c.slug, stage: s.key, gate, title: c.title, detail: s.detail });
    }
  }
  const groups = [...GATES.map((x) => ({ key: x.key, label: x.label })), { key: "legacy", label: "Older videos (made before v3.0, their own steps)" }, { key: "other", label: "Out of date / other" }]
    .map((x) => ({ ...x, items: items.filter((i) => (i.gate ?? "other") === x.key) })).filter((x) => x.items.length);
  return { total: n + failedJobs, items, groups };
}
