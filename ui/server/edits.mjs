// Editing rules (design §6), gates, new ideas, set aside, mark uploaded.
// Every save keeps a backup; nothing is ever deleted; voiced storyboards are never written, except
// their music level from the Preview card (setMusicLevel) and the sound effects from its Sounds panel (setSfx).
import { renameSync, existsSync, mkdirSync, statSync, readdirSync, rmdirSync, unlinkSync } from "node:fs";
import { join, extname, basename, dirname } from "node:path";
import { parseScript, schemaErrors, mp4Seconds, planOf, labelProblems, isLabelScene, isUploaded, notesKeys, sfxLimitProblems } from "../../scripts/lib.mjs";
import { getSettings } from "./settings.mjs";
import { HttpError, assertSlug, assertWord, assertSay, safePath, toRel } from "./security.mjs";
import {
  abs, exists, readText, readJsonSafe, saveWithBackup, backup, atomicWrite, setSection, setTitle, scriptHash, readScript, hookFix, endingFix,
  scriptRel, ideaRel, sbRel, voicedRel, previewRel, previewMix, previewCurrent, voicedMixHash, fileHash, mtime, listNiches, listDir, paintings, clips, artDir,
  setUploadSection, parseUploadDetails, readCommentOptions, finalFolders, finalFor, parseTables, backlog, worksheet, storyboardHash, storyboardGateMatches, detectMythology, niche, planStatus, dossierRel, readDossier, autoClimax, openNames, namesToLookUp, reuseNicheNameResearch, storyboardDrift, nameResearch, researchFor, handAdded, addedRel, artReadiness, isLegacyVideo,
  DISCARDED_HEADING, sfxLibrary, lengthInfo,
} from "./files.mjs";
import { loadStatus, saveStatus, updateStatus, blank, event, now, statusRel } from "./status.mjs";
import { emptyRecord, recordProblems, resultsRel, emptyWindow, FIELDS, WINDOWS, BASELINE } from "../../scripts/results.mjs";
import { evaluate } from "./board.mjs";
import { assertOpen, nameCheck, videoFacts, channel, EPICS, HOOK_TYPES } from "./channel.mjs";
import * as boardMod from "./board.mjs";
import { enqueue, runAndWait, musicPending } from "./jobs.mjs";
import { isCine, cineGate, shotsRel } from "./cinematic.mjs";
import { promptsReady, takesReady, isEleven, takeFor } from "./claude.mjs";

const SCRIPT_SECTIONS = { title: "Title", titles: "Titles", hooks: "Hooks", "chosen hook": "Chosen hook", endings: "Endings", "chosen ending": "Chosen ending", narration: "Narration", quote: "Quote", sources: "Sources", notes: "Notes" };
const VISUAL_FIELDS = new Set(["type", "src", "depth", "motion", "focus", "parallax", "flicker", "sweep", "title", "caption", "textPosition", "text", "fit", "clipSec", "brief", "animate", "keep",
  // one take (format.camera "one-take"; owner, 2026-12-12): the plan's transition, the snap, the punch-in, the end painting
  "transition", "snap", "punch", "endSrc",
  // the seam (owner, 2026-12-14): seconds into a one-take clip where it turns into the next painting
  "seam",
  // insert crops (owner, 2026-12-19; niche format.inserts): a short close-up from an approved painting on a word
  "insert"]);
const TRANSITIONS = new Set(["push-eye", "pull-out", "doorway", "match-cut", "cut", "loop"]);
// the picture settings: an owner edit to any of them marks the scene "keep", so Fill leaves it (owner, 2026-11-27)
const PICTURE_FIELDS = ["type", "src", "depth", "motion", "focus", "parallax", "flicker", "sweep", "fit"];
// fields that only belong to one picture type; cleared when a scene changes type
const PAINTING_ONLY = ["depth", "motion", "focus", "parallax", "flicker", "sweep", "ripple"];
const CLIP_ONLY = ["clipSec", "fit", "seam", "from", "to"];

/** Which kind of file this is, and its niche/slug. Anything not listed cannot be saved. */
export function classify(rel) {
  let m;
  if ((m = rel.match(/^ideas\/([a-z0-9_-]+)\/backlog\.md$/))) return { kind: "backlog", niche: m[1] };
  if ((m = rel.match(/^ideas\/([a-z0-9_-]+)\/([a-z0-9-]+)\.script\.md$/))) return { kind: "script", niche: m[1], slug: m[2] };
  if ((m = rel.match(/^ideas\/([a-z0-9_-]+)\/([a-z0-9-]+)\.sources\.md$/))) return { kind: "sources", niche: m[1], slug: m[2] };
  if ((m = rel.match(/^ideas\/([a-z0-9_-]+)\/([a-z0-9-]+)\.md$/))) return { kind: "idea", niche: m[1], slug: m[2] };
  if (/\.voiced\.storyboard\.json$/.test(rel)) return { kind: "voiced" };
  if ((m = rel.match(/^storyboards\/([a-z0-9-]+)\.storyboard\.json$/))) return { kind: "storyboard", slug: m[1] };
  if ((m = rel.match(/^FinalCut\/([^/]+)\/upload-details\.txt$/))) return { kind: "upload", folder: `FinalCut/${m[1]}` };
  if ((m = rel.match(/^niches\/([a-z0-9_-]+)\/config\.json$/))) return { kind: "config", niche: m[1] };
  if ((m = rel.match(/^niches\/([a-z0-9_-]+)\/(niche|style-sheet|script-guide)\.md$/))) return { kind: "nichedoc", niche: m[1] };
  if ((m = rel.match(/^art\/videos\/([a-z0-9-]+)\/art-notes\.md$/))) return { kind: "artnotes", slug: m[1] };
  return { kind: null };
}

const nicheOk = (n) => { if (n && !listNiches().includes(n)) throw new HttpError(404, `no niche ${n}`); };
const text = (v, max = 200000) => {
  if (typeof v !== "string" || v.length > max) throw new HttpError(400, "content must be text");
  return v.replace(/\r\n/g, "\n");
};

export async function saveFile(body, ctx) {
  const rel = toRel(safePath(String(body?.path ?? ""), ["ideas", "storyboards", "FinalCut", "niches", "art/videos"]));
  const c = classify(rel);
  nicheOk(c.niche);
  switch (c.kind) {
    case "voiced":
      throw new HttpError(403, "Voiced storyboards are never edited. Change the storyboard and run voice again.");
    case "backlog": case "idea": case "nichedoc": case "artnotes": {
      if (c.kind !== "backlog" && !exists(rel)) throw new HttpError(404, `${rel} not found`);
      saveWithBackup(rel, text(body.content));
      if (c.kind === "idea") updateStatus(c.niche, c.slug, (st) => event(st, "idea file edited"));
      return { saved: rel };
    }
    case "script": return saveScriptSection(c.niche, c.slug, body);
    case "sources": return saveDossier(c.niche, c.slug, body);
    case "storyboard": return saveStoryboard(c.slug, body);
    case "upload": return saveUpload(c.folder, body);
    case "config": return saveConfig(c.niche, body);
    default: throw new HttpError(403, `${rel} cannot be edited from Studio`);
  }
}

// ---------- script ----------
async function saveScriptSection(n, slug, body) {
  const rel = scriptRel(n, slug);
  if (!exists(rel)) throw new HttpError(404, "script not found");
  const before = readScript(n, slug);
  let section, content, md;
  if (body.choose) {
    // the owner picks a hook or an ending (owner, 2026-12-01): set the pick and put it in the narration in one save
    const kind = body.choose.kind === "ending" ? "ending" : body.choose.kind === "hook" ? "hook" : null;
    const i = parseInt(body.choose.index, 10);
    const count = kind === "hook" ? before.hooks.length : before.endings.length;
    if (!kind || !(i >= 1 && i <= count)) throw new HttpError(400, `choose: { kind: "hook" | "ending", index: 1-${count || 3} }`);
    section = kind === "hook" ? "chosen hook" : "chosen ending";
    content = String(i);
    md = setSection(before.md, section, content, SCRIPT_SECTIONS[section]);
    const narration = before.raw.narration;
    const fix = kind === "hook" ? hookFix(before.hooks, i, narration) : endingFix(before.endings, i, narration);
    if (fix) md = setSection(md, "narration", fix.narration, "Narration");
  } else {
    section = String(body.section ?? "").toLowerCase();
    if (!(section in SCRIPT_SECTIONS)) throw new HttpError(400, `editable sections: ${Object.keys(SCRIPT_SECTIONS).join(", ")}`);
    content = text(body.body, 50000);
    md = section === "title" ? setTitle(before.md, content.split("\n")[0]) : setSection(before.md, section, content, SCRIPT_SECTIONS[section]);
  }
  saveWithBackup(rel, md);
  const after = parseScript(abs(rel));
  let backToDraft = false;
  if (before.status === "approved" && scriptHash(after) !== before.hash) {
    md = setSection(readText(rel), "status", "draft", "Status");
    atomicWrite(rel, md);
    backToDraft = true;
  }
  updateStatus(n, slug, (st) => {
    if (backToDraft) {
      delete st.gates.script;
      event(st, `script ${section} edited after approval: back to draft; storyboard, voice, preview and kit are out of date`);
    } else event(st, `script ${section} edited`);
    if (section === "title") st.title = content.split("\n")[0].trim();
  });
  // two quick saves (e.g. Use this on a hook, then on an ending): the second must not fail just because the
  // first save's check is still running; the save stands, and Approve runs check-script again anyway
  let job = null;
  try { job = enqueue("check-script", { niche: n, slug }); } catch (e) { if (e?.status !== 409) throw e; }
  return { saved: rel, backToDraft, job: job?.id ?? null };
}

// ---------- storyboard (visual fields only) ----------
async function saveStoryboard(slug, body) {
  const rel = sbRel(slug);
  const sb = readJsonSafe(rel);
  if (!sb) throw new HttpError(404, "storyboard not found or not valid JSON");
  if (body.audio && !body.scenes) return saveMusicChoice(slug, sb, body.audio);
  const patches = body.scenes;
  if (!patches || typeof patches !== "object") throw new HttpError(400, "scenes: { <scene id>: { visual: {...}, source } }");
  // what the approval covered before this edit (the plan; on-screen text is left out, owner 2026-11-30)
  const gate0 = sb.meta?.niche ? loadStatus(sb.meta.niche, slug)?.gates?.storyboard : null;
  const approvedBefore = !!gate0 && storyboardGateMatches(slug, gate0.hash);
  const planBefore = storyboardHash(slug);
  const assetDir = `renderer/public/assets/${slug}`;
  for (const [id, p] of Object.entries(patches)) {
    const scene = sb.scenes.find((s) => s.id === id);
    if (!scene) throw new HttpError(400, `no scene ${id}`);
    if ("narration" in p || "durationSec" in p || "id" in p) throw new HttpError(403, "Narration is read-only here: it must match the approved script word for word.");
    if ("source" in p) {
      if (p.source === null || p.source === "") delete scene.source; else scene.source = text(p.source, 2000);
    }
    const vis = p.visual ?? {};
    // owner, 2026-11-26: intro/outro scenes have no picture (their bookend video plays over them)
    if (scene.clip && Object.keys(vis).length) throw new HttpError(400, `The ${scene.clip} scene has no picture: the ${scene.clip} video plays over it.`);
    for (const [k, v] of Object.entries(vis)) {
      if (!VISUAL_FIELDS.has(k)) throw new HttpError(400, `visual.${k} is not editable here`);
      if (k === "brief") {
        // a planned painting's brief: one id is one painting, so every scene showing it gets the new brief
        if (!scene.visual.plan) throw new HttpError(400, `Scene ${id} has no planned painting`);
        const brief = text(String(v ?? ""), 2000).trim();
        if (brief.length < 10) throw new HttpError(400, "Describe the painting in a sentence or more");
        for (const s of sb.scenes) if (s.visual?.plan?.id === scene.visual.plan.id) s.visual.plan.brief = brief;
        continue;
      }
      if (k === "animate") {
        // the AI clip brief of a planned painting (not covered by the plan approval)
        if (!scene.visual.plan) throw new HttpError(400, `Scene ${id} has no planned painting`);
        const brief = text(String(v ?? ""), 400).trim();
        for (const s of sb.scenes) if (s.visual?.plan?.id === scene.visual.plan.id) { if (brief) s.visual.plan.animate = brief; else delete s.visual.plan.animate; }
        continue;
      }
      if (k === "transition") {
        // a planned painting's hand-over to the next one (one take): every scene showing it gets it
        if (!scene.visual.plan) throw new HttpError(400, `Scene ${id} has no planned painting`);
        if (v !== null && v !== "" && !TRANSITIONS.has(String(v))) throw new HttpError(400, `transition must be one of ${[...TRANSITIONS].join(", ")}`);
        for (const s of sb.scenes) if (s.visual?.plan?.id === scene.visual.plan.id) { if (v) s.visual.plan.transition = String(v); else delete s.visual.plan.transition; }
        continue;
      }
      if (k === "keep") { if (v === true) scene.visual.keep = true; else delete scene.visual.keep; continue; }
      if (k === "seam" && v !== null && v !== "") {
        // a take's part (owner, 2026-12-16): the seam lies inside its own footage, from `from` to `to`
        const from = scene.visual.from ?? 0, len = Math.min(scene.visual.to ?? Infinity, (scene.visual.clipSec ?? 0) - 0.06);
        const n = Number(v);
        if (scene.visual.type !== "clip") throw new HttpError(400, `Scene ${id}: a seam belongs to a clip`);
        if (!Number.isFinite(n) || n < from + 0.2 || (len > 0 && n > len - 0.2)) throw new HttpError(400, `seam must be seconds into the clip, ${(from + 0.2).toFixed(2)}-${len > 0 ? (len - 0.2).toFixed(2) : "?"}`);
        scene.visual.seam = Math.round(n * 100) / 100;
        continue;
      }
      if (v === null || v === "") { delete scene.visual[k]; continue; }
      if (k === "clipSec") throw new HttpError(400, "clipSec is read from the clip file; pick the clip instead");
      if (k === "src" && /\.mp4$/i.test(String(v))) {
        // an AI clip: only clip-*.mp4 files already in this video's assets; clipSec comes from the file
        const file = String(v).replace(/^assets\/[a-z0-9-]+\//, "");
        if (!/^clip-[\w.-]+\.mp4$/i.test(file)) throw new HttpError(400, "bad clip file");
        if (!exists(`${assetDir}/${file}`)) throw new HttpError(400, `${assetDir}/${file} not found`);
        // another clip: a take part's window (from, to) belonged to the old file
        if (scene.visual.src !== `assets/${slug}/${file}`) { delete scene.visual.from; delete scene.visual.to; }
        scene.visual.src = `assets/${slug}/${file}`;
        scene.visual.clipSec = Math.round(mp4Seconds(abs(`${assetDir}/${file}`)) * 1000) / 1000;
        continue;
      }
      if (k === "src" || k === "depth" || k === "endSrc") {
        const file = String(v).replace(/^assets\/[a-z0-9-]+\//, "");
        if (!/^[\w.-]+\.(png|jpe?g|webp)$/i.test(file)) throw new HttpError(400, `bad ${k}`);
        if (!exists(`${assetDir}/${file}`)) throw new HttpError(400, `${assetDir}/${file} not found`);
        scene.visual[k] = `assets/${slug}/${file}`;
        if (k === "src" && !("depth" in (p.visual ?? {}))) {
          const d = file.replace(/\.(png|jpe?g|webp)$/i, ".depth.png");
          if (exists(`${assetDir}/${d}`)) scene.visual.depth = `assets/${slug}/${d}`; else delete scene.visual.depth;
        }
      } else scene.visual[k] = v;
    }
    // the owner chose this scene's picture: Fill must not put the plan's picture back (unless they untick Keep)
    if (!("keep" in vis) && PICTURE_FIELDS.some((k) => k in vis) && ["painting", "clip"].includes(scene.visual.type) && scene.visual.src) scene.visual.keep = true;
    // a type change drops the other picture type's settings
    if (scene.visual.type === "clip") {
      for (const k of PAINTING_ONLY) delete scene.visual[k];
      if (scene.visual.src && !/\.mp4$/i.test(scene.visual.src)) throw new HttpError(400, `Scene ${id}: pick an AI clip for a clip scene`);
    } else {
      for (const k of CLIP_ONLY) delete scene.visual[k];
      if (/\.mp4$/i.test(scene.visual.src ?? "")) throw new HttpError(400, `Scene ${id}: a ${scene.visual.type} scene needs a picture, not a clip`);
    }
  }
  // on-screen labels (owner, 2026-12-12): a typed title or caption must fit one row and be a name, place, time or
  // moment (scripts/lib.mjs labelProblems); refused here, not at the render. Uploaded videos keep theirs.
  if (!isUploaded(sb.meta?.niche, slug)) {
    const bad = Object.entries(patches).filter(([, p]) => p.visual && ("title" in p.visual || "caption" in p.visual))
      .flatMap(([id]) => { const sc = sb.scenes.find((x) => x.id === id); return isLabelScene(sc) ? labelProblems(sc.visual).filter((q) => q.level === "error").map((q) => `scene ${id}: ${q.msg}`) : []; });
    if (bad.length) throw new HttpError(422, `Not saved: ${bad.join("; ")}`);
  }
  const errs = schemaErrors("storyboard.schema.json", sb);
  if (errs.length) throw new HttpError(422, `Not saved; the storyboard would not match the schema: ${errs.slice(0, 5).join("; ")}`);
  saveWithBackup(rel, JSON.stringify(sb, null, 2) + "\n");
  const n = sb.meta?.niche;
  // The approval stays when what it covers did not change (for planned paintings: only the plan and the
  // on-screen text count, so picking the filled-in painting or camera keeps it); otherwise it is cleared.
  if (n) updateStatus(n, slug, (st) => {
    const what = Object.keys(patches).join(", ");
    if (st.gates.storyboard && (storyboardGateMatches(slug, st.gates.storyboard.hash) || (approvedBefore && storyboardHash(slug) === planBefore))) {
      // keep the approval current under today's hash (on-screen text left out, owner 2026-11-30)
      st.gates.storyboard.hash = storyboardHash(slug);
      event(st, `storyboard visuals edited (${what}); approval kept (the plan is unchanged; pictures and on-screen text need no new approval)`);
    } else { delete st.gates.storyboard; event(st, `storyboard visuals edited (${what}); approval cleared (the plan changed)`); }
  });
  const job = enqueue("validate", { slug });
  return { saved: rel, job: job.id };
}

/**
 * Background music for one video: audio.music / audio.musicVolume in the storyboard, which
 * make_voice.py keeps ("unless the storyboard already names its own audio.music"). null music =
 * back to the niche default. Only the music changes, so a current storyboard approval is kept
 * (its hash leaves the music out); the voice must run again and the music is judged at the preview.
 */
function saveMusicChoice(slug, sb, audio) {
  const rel = sbRel(slug);
  const n = sb.meta?.niche;
  const st0 = n ? loadStatus(n, slug) : null;
  const wasApproved = !!st0?.gates?.storyboard && storyboardGateMatches(slug, st0.gates.storyboard.hash);
  sb.audio ??= {};
  let what = [];
  if ("music" in audio) {
    // musicGapVolume was set for the old track and level; drop it so the new one gets the default lift
    delete sb.audio.musicGapVolume;
    if (audio.music === null || audio.music === "") { delete sb.audio.music; delete sb.audio.musicVolume; delete sb.audio.musicLoop; what.push("music back to the niche default"); }
    else {
      const file = String(audio.music).replace(/^assets\/[a-z0-9-]+\//, "");
      if (!/^music-[\w.-]+\.(wav|mp3|ogg)$/i.test(file)) throw new HttpError(400, "pick one of this video's music tracks (music-*.wav)");
      if (!exists(`renderer/public/assets/${slug}/${file}`)) throw new HttpError(404, `renderer/public/assets/${slug}/${file} not found`);
      sb.audio.music = `assets/${slug}/${file}`;
      // v3.1: a loop score (make_score.py --loop, its sidecar says so) plays with no fades, so the replay is seamless
      if (readJsonSafe(`renderer/public/assets/${slug}/${file.replace(/\.\w+$/, ".json")}`)?.loop) sb.audio.musicLoop = true;
      else delete sb.audio.musicLoop;
      what.push(`music: ${file}`);
    }
  }
  if ("musicVolume" in audio && audio.musicVolume !== null && sb.audio.music) {
    const v = Number(audio.musicVolume);
    if (!(v >= 0 && v <= 0.5)) throw new HttpError(400, "music volume 0 to 0.5");
    sb.audio.musicVolume = Math.round(v * 100) / 100;
    what.push(`volume ${sb.audio.musicVolume}`);
  } else if (sb.audio.music && sb.audio.musicVolume == null) {
    sb.audio.musicVolume = getNicheMusicVolume(n);
  }
  const errs = schemaErrors("storyboard.schema.json", sb);
  if (errs.length) throw new HttpError(422, `Not saved: ${errs.slice(0, 3).join("; ")}`);
  saveWithBackup(rel, JSON.stringify(sb, null, 2) + "\n");
  if (n) updateStatus(n, slug, (st) => {
    if (wasApproved && st.gates.storyboard) st.gates.storyboard.hash = storyboardHash(slug); // same scenes, music left out
    event(st, `${what.join(", ")}; run voice again, then check it in the preview`);
  });
  return { saved: rel, music: sb.audio.music ?? null, musicVolume: sb.audio.musicVolume ?? null, storyboardApprovalKept: wasApproved };
}

/**
 * The music level set on the Preview card, heard live over the preview's separate music track
 * (scripts/render.mjs --preview). It is written to the storyboard (so the next voice run keeps it)
 * and then to the voiced storyboard (so the final renders with it): audio.musicVolume, and
 * musicGapVolume scaled by the same factor when it is set. This is the one thing Studio writes in a
 * voiced storyboard; timings, captions and overlays come only from the voice run. The storyboard is
 * written first, so the voice run does not look older than it.
 */
function setMusicLevel(slug, raw) {
  const mix = previewMix(slug);
  if (!mix) throw new HttpError(409, "This preview has no separate music track. Render the preview again first.");
  if (!previewCurrent(slug)) throw new HttpError(409, "The preview is out of date. Render it again first.");
  const level = Math.round(Number(raw) * 100) / 100;
  const max = Math.min(0.5, mix.maxLevel ?? 0.5);
  if (!(level >= 0 && level <= max)) throw new HttpError(400, `music level 0 to ${max}`);
  const voiced = readJsonSafe(voicedRel(slug));
  const sb = readJsonSafe(sbRel(slug));
  if (!voiced?.audio?.music || !sb) throw new HttpError(409, "No music in the voiced storyboard.");
  const old = voiced.audio.musicVolume ?? 0.08;
  if (level === old && sb.audio?.musicVolume === level) return { changed: false, text: `music level kept at ${level}` };
  const scaleGap = (a) => {
    if (a.musicGapVolume == null) return;
    const base = a.musicVolume ?? old;
    const ratio = base > 0 ? a.musicGapVolume / base : mix.gapRatio ?? 1.6;
    a.musicGapVolume = Math.min(1, Math.round(level * ratio * 1000) / 1000);
  };
  sb.audio ??= {};
  scaleGap(sb.audio);
  sb.audio.musicVolume = level;
  scaleGap(voiced.audio);
  voiced.audio.musicVolume = level;
  for (const [rel, obj] of [[sbRel(slug), sb], [voicedRel(slug), voiced]]) {
    const errs = schemaErrors("storyboard.schema.json", obj);
    if (errs.length) throw new HttpError(422, `Not saved (${rel}): ${errs.slice(0, 3).join("; ")}`);
  }
  saveWithBackup(sbRel(slug), JSON.stringify(sb, null, 2) + "\n");
  saveWithBackup(voicedRel(slug), JSON.stringify(voiced, null, 2) + "\n");
  return { changed: level !== old, text: `music level ${old} → ${level} (set at the preview; the final uses it)` };
}

// ---------- sound effects (owner, 2026-12-14: the Sounds panel under the Preview card) ----------
const normWord = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
/** One scene's cues from the panel, checked like validate-storyboard does (a refusal names the problem). */
function cleanCues(scene, raw, lib) {
  if (!Array.isArray(raw) || raw.length > 4) throw new HttpError(400, `scene ${scene.id}: 0 to 4 sounds`);
  if (scene.clip || !["painting", "clip"].includes(scene.visual?.type)) throw new HttpError(400, `scene ${scene.id} has no picture to put sounds under`);
  const words = new Set(String(scene.narration ?? "").split(/\s+/).map(normWord).filter(Boolean));
  const beds = new Set();
  return raw.map((c, i) => {
    const e = lib.get(String(c?.sound ?? ""));
    if (!e) throw new HttpError(400, `scene ${scene.id}, sound ${i + 1}: "${c?.sound}" is not in the library`);
    const cue = { sound: e.id };
    if (c.word != null && c.word !== "") {
      if (!words.has(normWord(c.word))) throw new HttpError(400, `scene ${scene.id}: "${c.word}" is not a word of its narration`);
      cue.word = String(c.word).trim();
    }
    if (c.at != null && c.at !== "") {
      const at = Math.round(Number(c.at) * 100) / 100;
      if (!(at >= 0 && at <= 30)) throw new HttpError(400, `scene ${scene.id}, ${e.id}: start 0 to 30 s`);
      if (!cue.word && at >= Number(scene.durationSec ?? 0)) throw new HttpError(400, `scene ${scene.id}, ${e.id}: starts after the scene ends`);
      if (at > 0) cue.at = at;
    }
    if (c.volume != null && c.volume !== "") {
      const vol = Math.round(Number(c.volume) * 100) / 100;
      if (!(vol >= 0 && vol <= 1.5)) throw new HttpError(400, `scene ${scene.id}, ${e.id}: volume 0 to 1.5`);
      cue.volume = vol;
    }
    if (e.loop) { if (beds.has(e.id)) throw new HttpError(400, `scene ${scene.id}: ${e.id} listed twice`); beds.add(e.id); }
    return cue;
  });
}
/**
 * Saves the panel's sound cues ({ scenes: { <scene id>: cues[] } }, only those scenes change) and/or the overall level
 * (sfxVolume, 0 to 1, heard live over the preview's separate sound track) into the storyboard, then the voiced
 * storyboard (the final renders from it). Visual-only: no new voice run. Returns what changed.
 */
function setSfx(slug, body) {
  const sb = readJsonSafe(sbRel(slug));
  const voiced = readJsonSafe(voicedRel(slug));
  if (!sb || !voiced) throw new HttpError(409, "Run voice first: no voiced storyboard.");
  const lib = new Map(sfxLibrary().map((e) => [e.id, e]));
  const what = [];
  const edits = body?.scenes && typeof body.scenes === "object" ? Object.entries(body.scenes) : [];
  for (const [id, raw] of edits) {
    const vs = voiced.scenes.find((x) => x.id === id), ss = sb.scenes.find((x) => x.id === id);
    if (!vs || !ss) throw new HttpError(400, `no scene ${id}`);
    const cues = cleanCues(vs, raw, lib);
    if (JSON.stringify(cues) === JSON.stringify(vs.visual.sfx ?? [])) continue;
    for (const s of [vs, ss]) { if (cues.length) s.visual.sfx = cues; else delete s.visual.sfx; }
    what.push(`scene ${id}: ${cues.length ? cues.map((c) => c.sound).join(", ") : "no sounds"}`);
  }
  if (body?.level != null) {
    const level = Math.round(Number(body.level) * 100) / 100;
    if (!(level >= 0 && level <= 1)) throw new HttpError(400, "sound-effects level 0 to 1");
    const old = voiced.audio?.sfxVolume ?? 1;
    if (level !== old || (sb.audio?.sfxVolume ?? 1) !== level) {
      for (const o of [sb, voiced]) { o.audio ??= {}; if (level === 1) delete o.audio.sfxVolume; else o.audio.sfxVolume = level; }
      what.push(`sound-effects level ${old} → ${level}`);
    }
  }
  if (!what.length) return { changed: false, text: "sounds unchanged" };
  // The Epic Paradox's limits (config sfx.maxPerScene, sfx.openingSec): said here, not at the render
  const nc = niche(voiced.meta?.niche)?.cfg?.sfx;
  if (edits.length && (nc?.maxPerScene || nc?.openingSec)) {
    const sr = scriptRel(voiced.meta.niche, slug);
    const over = sfxLimitProblems(voiced, nc, { hookType: exists(sr) ? notesKeys(parseScript(abs(sr)).notes)["hook type"] : "", sounds: Object.fromEntries(lib) });
    if (over.length) throw new HttpError(409, `Not saved: ${over.join("; ")}`);
  }
  for (const [rel, obj] of [[sbRel(slug), sb], [voicedRel(slug), voiced]]) {
    const errs = schemaErrors("storyboard.schema.json", obj);
    if (errs.length) throw new HttpError(422, `Not saved (${rel}): ${errs.slice(0, 3).join("; ")}`);
  }
  saveWithBackup(sbRel(slug), JSON.stringify(sb, null, 2) + "\n");
  saveWithBackup(voicedRel(slug), JSON.stringify(voiced, null, 2) + "\n");
  return { changed: true, text: `sounds set at the preview: ${what.join("; ")}` };
}

// ---------- tunes (scripts/music/make_score.py) ----------
/** The style a video's tunes use: the owner's last pick, else the detected mythology. */
export function tuneStyle(n, slug) {
  // a niche with its own music style (ramayan, owner 2026-11-28) uses it for every tune; else the mythology
  return loadStatus(n, slug)?.music?.style ?? niche(n).cfg?.music?.style ?? detectMythology(n, slug)?.style ?? null;
}

/**
 * Make a new score for a video and (by default) put it in use when it is done: one is made by default
 * when the storyboard plan is approved (owner, 2026-11-25), and the owner's Regenerate / Make one to
 * compare buttons make more. The style is the video's mythology; the climax, unless picked, is the
 * plan's first key action beat (autoClimax). Skipped for niches without background music and for
 * videos whose mythology is unknown and not picked.
 */
export const SCORE_RETIRED = "Code-made scores are retired (owner, 2026-12-23): make the music with ElevenLabs on the Sound card (Music, Make the music).";
export function makeTune(n, slug, { style = null, key = "auto", apply = true, auto = false, climax = undefined, climaxScenes = undefined } = {}) {
  // ElevenLabs music only (owner, 2026-12-23): no score is made, by default or on request
  if (auto) return null;
  throw new HttpError(410, SCORE_RETIRED);
  if (!niche(n).cfg?.music) return null;
  // a niche with one series tune (music.perVideo false) makes no tune by itself; the owner can still ask for one
  if (auto && niche(n).cfg.music.perVideo === false) return null;
  const s = style ?? tuneStyle(n, slug);
  if (!s) return null;
  if (musicPending(slug)) return null;
  const seed = 1 + Math.floor(Math.random() * 9999);
  const peak = climax === undefined ? autoClimax(slug) : climax ? { scene: climax, scenes: climaxScenes ?? 2 } : null;
  return enqueue("music", { slug, style: s, key, seed, apply, auto, ...(peak ? { climax: peak.scene, climaxScenes: peak.scenes } : {}) });
}

/** After a tune job: use the new file for the video (only when the job asked to) and remember the style. */
export function afterTune(job) {
  const a = job.args ?? {};
  const sb = readJsonSafe(sbRel(a.slug));
  const n = sb?.meta?.niche;
  if (!n) return;
  if (a.apply && job.writes) {
    updateStatus(n, a.slug, (st) => { st.music = { ...(st.music ?? {}), style: a.style }; });
    saveMusicChoice(a.slug, sb, { music: job.writes.split("/").pop() });
    updateStatus(n, a.slug, (st) => event(st, `${a.auto ? "default" : "new"} ${a.style} tune in use: ${job.writes.split("/").pop()}`, "studio"));
  }
}

const getNicheMusicVolume = (n) => readJsonSafe(`niches/${n}/config.json`)?.music?.volume ?? 0.08;

// ---------- upload-details.txt ----------
async function saveUpload(folder, body) {
  const rel = `${folder}/upload-details.txt`;
  if (!exists(rel)) throw new HttpError(404, "upload-details.txt not found");
  const cur = readText(rel);
  const next = body.section ? setUploadSection(cur, String(body.section), text(body.body, 20000)) : text(body.content, 50000);
  saveWithBackup(rel, next.endsWith("\n") ? next : next + "\n");
  const meta = readJsonSafe(`${folder}/video.json`);
  if (meta?.slug && meta?.niche) updateStatus(meta.niche, meta.slug, (st) => { delete st.gates.kit; event(st, `upload details edited${body.section ? ` (${body.section})` : ""}; kit approval cleared`); });
  return { saved: rel };
}

// ---------- series tune (Library > Music; owner, 2026-11-28) ----------
/** Make a tune its series tune: config music.file, through the checks. Any niche's tune (niches/<any>/music/*.wav)
 * can be picked (owner, 2026-12-19: the Library is shared by all niches); it stays in its own folder. */
export async function setSeriesTune(n, body) {
  nicheOk(n);
  // series tunes were code-made scores: retired with them (owner, 2026-12-23)
  throw new HttpError(410, SCORE_RETIRED);
  const file = String(body?.file ?? "");
  const parts = file.split("/");
  const ok = parts.length === 4 && parts[0] === "niches" && listNiches().includes(parts[1]) && parts[2] === "music" && /^[\w.-]+\.wav$/.test(parts[3]);
  if (!ok || !exists(file)) throw new HttpError(400, "not a tune in niches/<niche>/music/");
  const cfg = readJsonSafe(`niches/${n}/config.json`);
  if (!cfg?.music) throw new HttpError(409, `niche ${n} has no music settings`);
  const side = readJsonSafe(file.replace(/\.wav$/, ".json"));
  // every track notes its licence: a tune without its sidecar licence would keep the previous track's
  if (!side?.license) throw new HttpError(409, `${file.split("/").pop()} has no licence in its .json sidecar (make series tunes with make_score.py, which writes it)`);
  cfg.music.file = file;
  cfg.music.license =`own: ${side.style ?? ""} series tune in ${side.mode ?? "?"}, seed ${side.seed ?? "?"}. ${side.license}`.replace(/\s+/g, " ");
  return saveConfig(n, { content: JSON.stringify(cfg, null, 2) });
}

// ---------- niche config: schema + check-niche, refused if either fails ----------
async function saveConfig(n, body) {
  const rel = `niches/${n}/config.json`;
  const raw = text(body.content, 100000);
  let cfg;
  try { cfg = JSON.parse(raw); } catch (e) { throw new HttpError(422, `Not saved: not valid JSON (${e.message})`); }
  const errs = schemaErrors("niche-config.schema.json", cfg);
  if (errs.length) throw new HttpError(422, `Not saved; schema errors: ${errs.join("; ")}`);
  const previous = readText(rel);
  saveWithBackup(rel, JSON.stringify(cfg, null, 2) + "\n");
  const job = await runAndWait("check-niche", { niche: n });
  if (job.state !== "ok") {
    atomicWrite(rel, previous);
    throw new HttpError(422, `Not saved; check-niche failed: ${job.results.error.join("; ") || job.summary}`);
  }
  return { saved: rel, warnings: job.results.warn };
}

/**
 * After the owner approves a script: look up on the web how its unchecked names are said (Claude
 * "names" run; owner, 2026-11-26). It only suggests respellings (no test clips: owner, 2026-11-27,
 * the owner tests a name by hand only when it looks wrong); when it ends, Studio approves the
 * high-confidence ones (autoApproveNames) and the owner decides the rest on the Script card.
 * Skipped when Claude runs are off or every name is already checked. Names already checked are never looked up
 * again (owner, 2026-12-10): a name this video's web check has, or another video's in the niche (its entry is
 * copied over), keeps that result; only names no check has seen go to the web.
 */
function checkNamesOnWeb(n, slug, ctx) {
  try {
    const reused = reuseNicheNameResearch(n, slug);
    if (reused.length) updateStatus(n, slug, (st) => event(st, `names already checked in this niche, reused: ${reused.join(", ")}`, "studio"));
  } catch (e) { console.error(`names reuse for ${slug}:`, e.message); }
  const todo = namesToLookUp(n, slug);
  // nothing to look up (every name checked before) or no Claude runs: approve the open names now (owner, 2026-12-21)
  if (!getSettings().claudeRuns || !todo.length) {
    if (!readScript(n, slug)?.legacy) approveAllNames(n, slug, todo.length ? "(no web check: Claude runs are off)" : "(every name was checked before)");
    return;
  }
  try {
    enqueue("claude", { stage: "names", niche: n, slug, mode: "start" }, ctx);
    updateStatus(n, slug, (st) => event(st, `checking ${todo.join(", ")} on the web`, "studio"));
  } catch (e) { console.error(`names check for ${slug}:`, e.message); }
}

/**
 * Names the owner adds by hand on the Names card (owner, 2026-11-27: the scanner missed some, so the
 * voice said them wrong). Stored in ideas/<niche>/<slug>.names-added.json as { added: [{ word, say? }] }
 * (only Studio writes it; the Claude web check writes names.json). An optional respelling is the owner's
 * own suggestion, shown with an Approve button. Adding is not approving: the name joins the names review line (v3.0: nothing waits on it)
 * until it is approved or kept as written.
 * body: { action: "add" | "remove", word, say? }
 */
export function editNames(n, slug, body) {
  nicheOk(n); assertSlug(slug);
  const sc = readScript(n, slug);
  if (!sc) throw new HttpError(404, "no script for this video");
  const action = String(body?.action ?? "add");
  let word = String(body?.word ?? "").trim().replace(/['’]s$/, "");
  assertWord(word);
  const rel = addedRel(n, slug);
  const data = readJsonSafe(rel) ?? {};
  const added = handAdded(n, slug);
  const same = (a) => a.word.toLowerCase() === word.toLowerCase();

  if (action === "remove") {
    if (!added.some(same)) throw new HttpError(409, `${word} was not added by hand, so it cannot be removed (the scanner finds it in the narration).`);
    data.added = added.filter((a) => !same(a));
    updateStatus(n, slug, (st) => event(st, `name removed from the list: ${word}`));
  } else if (action === "add") {
    const say = body?.say ? String(body.say).trim() : "";
    if (say) assertSay(say);
    // spell it as the narration does, so the row and pronunciations.json match the script
    const m = sc.narration.replace(/[‘’]/g, "'").match(new RegExp("(?<![\\w-])" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w-])", "i"));
    if (!m) throw new HttpError(409, `“${word}” is not in the narration, so the voice never says it. Check the spelling.`);
    word = m[0];
    if (sc.names.some((w) => w.toLowerCase() === word.toLowerCase()) && !added.some(same))
      throw new HttpError(409, `${word} is already in the list below; set its pronunciation in its row.`);
    data.added = [...added.filter((a) => !same(a)), { word, ...(say ? { say } : {}) }];
    updateStatus(n, slug, (st) => event(st, `name added by hand: ${word}${say ? ` (says “${say}”)` : ""}`));
  } else throw new HttpError(400, `unknown action ${action}`);

  backup(rel);
  atomicWrite(rel, JSON.stringify(data, null, 2) + "\n");
  return { word, added: data.added };
}

/**
 * After a web check of the names: Studio approves the high-confidence suggestions by default (owner,
 * 2026-11-26, "approve high-confidence names without me"): a respelling backed by two or more sources
 * that were opened, or a word the check found fine as written. Medium and low confidence names stay open
 * for the owner (Script card). Claude never approves; this is Studio applying the owner's standing choice,
 * recorded in the video's history.
 */
export function autoApproveNames(job) {
  const a = job.args ?? {};
  if (job.command !== "claude" || a.stage !== "names" || job.state !== "ok" || !a.niche || !a.slug) return;
  // videos made before v3.0 keep their niche's old choice (config names.autoApprove: false; ramayan, owner
  // 2026-11-26): every name waits for the owner. v3.0 videos always get the high-confidence respellings.
  if (readScript(a.niche, a.slug)?.legacy && readJsonSafe(`niches/${a.niche}/config.json`)?.names?.autoApprove === false) {
    const open = openNames(a.niche, a.slug);
    if (open.length) updateStatus(a.niche, a.slug, (st) => event(st, `names checked on the web; waiting for the owner's approval (this niche approves no name by itself): ${open.join(", ")}`, "studio"));
    return;
  }
  // v3.0 videos (owner, 2026-12-21): every name is approved after the web check, whatever its confidence; the owner
  // fixes any the voice says wrong in Library > Pronunciations
  approveAllNames(a.niche, a.slug, "after the web check");
}

/**
 * Approve every open name of a v3.0 video (owner, 2026-12-21: "auto approve the names after name check; if I find
 * them pronounced wrong I'll change them in the library"): the web check's respelling when it has one, otherwise the
 * name as written. Writes only the niche's own pronunciations.json (pron-approve / pron-keep), one history line.
 */
export function approveAllNames(n, slug, why) {
  const research = nameResearch(n, slug);
  const picked = [];
  for (const word of openNames(n, slug)) {
    const x = researchFor(research, word);
    const say = typeof x?.say === "string" && x.say.trim() && x.asWritten !== true ? x.say.trim() : null;
    try {
      if (say) enqueue("pron-approve", { niche: n, slug, word, say });
      else enqueue("pron-keep", { niche: n, slug, word });
      picked.push(say ? `${word} → ${say}${x?.confidence && x.confidence !== "high" ? ` (${x.confidence} confidence)` : ""}` : `${word} (as written)`);
    } catch (e) { if (!/^Already/.test(e.message)) console.error(`auto-approve ${word}:`, e.message); }
  }
  if (picked.length) updateStatus(n, slug, (st) => event(st, `names approved by default ${why} (change any in Library > Pronunciations): ${picked.join(", ")}`, "studio"));
}

/**
 * The names gate of videos made before v3.0 (owner, 2026-11-26; kept for them, owner 2026-12-08): approved
 * script → every name approved → storyboard plan. When a pronunciation approval for such a video finishes and
 * that was its last open name, Studio starts the storyboard plan run. Only when the video has no storyboard yet
 * and Claude runs are on; a rebuild stays the owner's click. v3.0 videos start their plan at gate 1 instead.
 */
export function startPlanWhenNamesDone(job, ctx) {
  const a = job.args ?? {};
  if (!["pron-approve", "pron-keep"].includes(job.command) || job.state !== "ok" || !a.niche || !a.slug) return;
  if (!getSettings().claudeRuns || exists(sbRel(a.slug))) return;
  const v = ctx.evaluate(a.niche, a.slug);
  if (!v?.legacy || !v?.ok?.scriptOk || !v.ok.namesOk) return;
  try {
    enqueue("claude", { stage: "storyboard", niche: a.niche, slug: a.slug, mode: "start" }, ctx);
    updateStatus(a.niche, a.slug, (st) => event(st, "every name approved; building the storyboard plan", "studio"));
  } catch (e) { if (!/^Already/.test(e.message)) autoFailed(a.niche, a.slug, "the storyboard plan", e); }
}

/**
 * v3.0: after gate 1 the storyboard plan is built automatically (no plan gate). Only when the video has no
 * storyboard yet and Claude runs are on; a rebuild stays the owner's click.
 */
function startPlan(n, slug, ctx) {
  if (!getSettings().claudeRuns || exists(sbRel(slug))) return;
  try {
    enqueue("claude", { stage: "storyboard", niche: n, slug, mode: "start" }, ctx);
    updateStatus(n, slug, (st) => event(st, "script approved; building the storyboard plan", "studio"));
  } catch (e) { if (!/^Already/.test(e.message)) autoFailed(n, slug, "the storyboard plan", e); }
}

/**
 * Two-step paintings (owner, 2026-12-21): when the write step (Opus) ends with prompts, Studio starts the paint step
 * (the artQuick model) for the paintings it wrote, with the credit estimate the owner confirmed for the Generate click.
 */
export function startPaintStep(job, ctx) {
  const a = job.args ?? {};
  if (job.command !== "claude" || a.stage !== "art" || a.mode !== "paintings" || job.state !== "ok" || !a.slug) return;
  const r = promptsReady(job);
  if (!r) {
    updateStatus(a.niche, a.slug, (st) => event(st, "the painting prompt step ended without a usable prompts file; nothing was painted (run Generate again)", "studio"));
    return;
  }
  if (!r.ids.length) {
    updateStatus(a.niche, a.slug, (st) => event(st, `painting prompts written, all held: ${r.held.join("; ") || "none"}; nothing to paint`, "studio"));
    return;
  }
  try {
    enqueue("claude", { stage: "art", niche: a.niche, slug: a.slug, mode: "paintings-submit", targets: r.ids, estimate: a.estimate, confirmCredits: true, ...(a.message ? { message: a.message } : {}) }, ctx);
    updateStatus(a.niche, a.slug, (st) => event(st, `painting prompts written for ${r.ids.join(", ")}${r.held.length ? `; held: ${r.held.join("; ")}` : ""}; painting them`, "studio"));
  } catch (e) {
    updateStatus(a.niche, a.slug, (st) => event(st, `painting prompts written, but the paint step could not start: ${e.message}`, "studio"));
  }
}

/**
 * Two-step takes (owner, 2026-12-21): when the write step (the art model) ends with take prompts, Studio starts the
 * submit step (the artQuick model) for those takes, with the credit estimate the owner confirmed.
 */
/**
 * The script drafts itself after the fact sheet (owner, 2026-12-21): a research run that leaves a v3.0 fact sheet
 * starts its check; a passing check on a video with no script yet starts the draft (gate 1 is still the owner's).
 */
/** A script, or a reel's shot sheet (niche cinematic). */
const hasScript = (n, slug) => exists(isCine(n) ? shotsRel(n, slug) : scriptRel(n, slug));
export function draftAfterResearch(job, ctx) {
  const a = job.args ?? {};
  if (job.state !== "ok" || !a.niche || !a.slug) return;
  if (job.command === "claude" && a.stage === "research") {
    if (!exists(dossierRel(a.niche, a.slug)) || hasScript(a.niche, a.slug)) return;
    if (!readDossier(a.niche, a.slug)?.factSheet) return; // older lore dossiers keep their own approval
    try { enqueue("check-dossier", { niche: a.niche, slug: a.slug, autoDraft: true }, ctx); } catch (e) { console.error("fact sheet check:", e.message); }
    return;
  }
  if (job.command === "check-dossier" && a.autoDraft) {
    if (hasScript(a.niche, a.slug)) return;
    try {
      enqueue("claude", { stage: "draft", niche: a.niche, slug: a.slug, mode: "start" }, ctx);
      updateStatus(a.niche, a.slug, (st) => event(st, "fact sheet written and checked; drafting the script", "studio"));
    } catch (e) {
      updateStatus(a.niche, a.slug, (st) => event(st, `fact sheet checked, but the draft could not start: ${e.message}`, "studio"));
    }
  }
}

export function startTakeStep(job, ctx) {
  const a = job.args ?? {};
  if (job.command !== "claude" || a.stage !== "art" || a.mode !== "clips" || job.state !== "ok" || !a.slug) return;
  const r = takesReady(job);
  if (!r) return; // a clips run of a niche without takes (or one that wrote no prompts file): nothing to chain
  if (!r.names.length) {
    updateStatus(a.niche, a.slug, (st) => event(st, `take prompts written, all held: ${r.held.join("; ") || "none"}; nothing to make`, "studio"));
    return;
  }
  try {
    enqueue("claude", { stage: "art", niche: a.niche, slug: a.slug, mode: "clips-submit", targets: [...r.names, ...(r.transitions ?? [])], estimate: a.estimate, confirmCredits: true, ...(a.message ? { message: a.message } : {}) }, ctx);
    updateStatus(a.niche, a.slug, (st) => event(st, `take prompts written for ${r.names.join(", ")}${r.transitions?.length ? ` and ${r.transitions.length} quick transition(s)` : ""}${r.held.length ? `; held: ${r.held.join("; ")}` : ""}; making the takes`, "studio"));
  } catch (e) {
    updateStatus(a.niche, a.slug, (st) => event(st, `take prompts written, but the takes could not start: ${e.message}`, "studio"));
  }
}

/**
 * Joins are checked every time (owner, 2026-12-21): after a voice run of a video with camera-led takes whose scenes
 * are all filled clips, match_takes.py --write (Recheck joins) runs by itself; its report shows on the Preview card.
 */
export function joinsAfterVoice(job, ctx) {
  // after a voice run, and after a Fill run on a video that is already voiced (owner, 2026-12-21: new takes filled in
  // without a new voice run kept the old 4-frame joins, an abrupt pop at every hand-over)
  const fill = job.command === "claude" && job.args?.stage === "fill";
  if ((job.command !== "voice" && !fill) || job.state !== "ok") return;
  const slug = job.args?.slug ?? job.slug;
  if (fill && !exists(voicedRel(slug))) return;
  const sb = slug ? readJsonSafe(sbRel(slug)) : null;
  const n = sb?.meta?.niche;
  if (!n || !lengthInfo(n, slug)) return; // older videos keep their joins as they are
  const vis = (sb.scenes ?? []).filter((s) => s.visual);
  if (!vis.length || vis.some((s) => s.visual.type !== "clip" || !s.visual.src)) return;
  const fmt = niche(n)?.cfg?.format;
  if (!fmt?.takes) return;
  try { enqueue("joins", { slug, write: true }, ctx); } catch (e) { autoFailed(n, slug, "the joins check", e); }
}

/**
 * ElevenLabs runs (owner, 2026-12-21). Narration: the take the run saved (checked word for word by eleven_tool) becomes
 * the storyboard's audio.tts.take, then the length is measured on it. Music: the loops it made are listed on the Music
 * card; the first one is put in use only when the video has no music of its own yet (the owner picks among them).
 */
export function afterAudio(job, ctx) {
  const a = job.args ?? {};
  if (job.command !== "claude" || !["narration", "music"].includes(a.stage) || !a.slug || !a.niche) return;
  if (isCine(a.niche)) return; // a reel's music is edited and picked in cinematic.mjs
  const since = job.startedAt ? Date.parse(job.startedAt) - 1000 : 0;
  if (a.stage === "narration") {
    const dir = `art/videos/${a.slug}/voice`;
    const takes = listDir(dir, (d) => d.isFile() && /^narration-.+-take\d+\.json$/.test(d.name))
      .map((f) => ({ rel: `${dir}/${f}`, t: readJsonSafe(`${dir}/${f}`), m: mtime(`${dir}/${f}`) }))
      .filter((x) => x.m >= since && x.t?.made?.studioJob === job.id).sort((x, y) => y.m - x.m);
    const good = takes.find((x) => x.t.check?.ok);
    if (!good) {
      updateStatus(a.niche, a.slug, (st) => event(st, takes.length ? `the narration take ${takes[0].rel} does not match the narration word for word; Studio did not use it` : "the narration run saved no take", "studio"));
      return;
    }
    const sb = readJsonSafe(sbRel(a.slug));
    if (!sb) return;
    const tts = niche(a.niche)?.cfg?.tts ?? {};
    sb.audio = { ...(sb.audio ?? {}), tts: { ...tts, ...(sb.audio?.tts ?? {}), engine: "elevenlabs-take", take: good.rel } };
    backup(sbRel(a.slug));
    atomicWrite(sbRel(a.slug), JSON.stringify(sb, null, 2) + "\n");
    updateStatus(a.niche, a.slug, (st) => event(st, `narration recorded: ${good.rel} (${good.t.durationSec ?? "?"} s, ${good.t.words?.length ?? "?"} words, every word checked); measuring the length`, "studio"));
    startMeasure(a.niche, a.slug, ctx);
    return;
  }
  const dir = `renderer/public/assets/${a.slug}`;
  const loops = listDir(dir, (d) => d.isFile() && /^music-eleven-take\d+-\d+s-loop\.wav$/.test(d.name)).filter((f) => mtime(`${dir}/${f}`) >= since).sort();
  if (!loops.length) { updateStatus(a.niche, a.slug, (st) => event(st, "the music run made no loop", "studio")); return; }
  const sb = readJsonSafe(sbRel(a.slug));
  const inUse = sb?.audio?.music ?? "";
  const applied = sb && !inUse.startsWith(`assets/${a.slug}/music-`);
  if (applied) {
    sb.audio = { ...(sb.audio ?? {}), music: `assets/${a.slug}/${loops[0]}`, musicLoop: true };
    backup(sbRel(a.slug));
    atomicWrite(sbRel(a.slug), JSON.stringify(sb, null, 2) + "\n");
  }
  updateStatus(a.niche, a.slug, (st) => event(st, `ElevenLabs music: ${loops.join(", ")}${applied ? `; ${loops[0]} put in use (pick another on the Music card), run voice again` : "; pick one on the Music card"}`, "studio"));
}

/**
 * An automatic run that could not start says why in the video's history (it used to go only to the console: Gandhari's
 * fill, 2026-12-21, was refused because Studio needed a restart, and the card just showed "to do").
 */
function autoFailed(n, slug, what, e) {
  if (/^Already/.test(e.message)) return;
  console.error(`${what} for ${slug}:`, e.message);
  try { updateStatus(n, slug, (st) => event(st, `${what} could not start by itself: ${e.message}`, "studio")); } catch { /* ignore */ }
}

/** v3.0: fill runs automatically after gate 3 when planned pictures remain or newer approved art is due. */
export function startFill(n, slug, ctx) {
  if (!getSettings().claudeRuns) return;
  const plan = planStatus(slug, loadStatus(n, slug)?.gates?.art ?? {});
  if (!plan || (!plan.placeholders && !plan.stale.length)) return;
  try {
    enqueue("claude", { stage: "fill", niche: n, slug, mode: "start" }, ctx);
    updateStatus(n, slug, (st) => event(st, "clips approved; filling the storyboard", "studio"));
  } catch (e) { if (!/^Already/.test(e.message)) autoFailed(n, slug, "fill", e); }
}

/**
 * Pipeline v3.1 (owner, 2026-12-16): measure a new video's spoken length (make_voice.py --measure) when its
 * narration changed: after the plan is built and after Update the words. Art waits for it (claude.mjs art check).
 */
export function startMeasure(n, slug, ctx) {
  if (!exists(sbRel(slug)) || !lengthInfo(n, slug)) return;
  // an ElevenLabs niche measures on its take: none yet, or the words changed since it was made (a new take is needed)
  if (isEleven(n) && !takeFor(slug).matches) return;
  try { enqueue("measure", { slug }, ctx); } catch (e) { if (!/^Already/.test(e.message)) autoFailed(n, slug, "the length measurement", e); }
}

/**
 * v3.1: when a measurement ends, the video's default score is made as a loop at the measured length, unless the
 * video already uses a score of its own that is not one (the owner's pick stays) or one of the right length, or the
 * niche has one series tune (ramayan).
 */
export function afterMeasure(job) {
  const a = job.args ?? {};
  if (job.command !== "measure" || job.state !== "ok" || !a.slug) return;
  const sb = readJsonSafe(sbRel(a.slug));
  const n = sb?.meta?.niche;
  const L = n ? lengthInfo(n, a.slug) : null;
  if (!L?.seconds) return;
  updateStatus(n, a.slug, (st) => event(st, `length measured: ${L.seconds.toFixed(1)} s (cap ${L.cap} s${L.over ? ", over: trim the script before art" : ""})`, "studio"));
  // ElevenLabs niches (owner, 2026-12-21): the music is two ElevenLabs takes made after the voice (Music card), not a code score
  if (isEleven(n)) return;
  const inUse = sb.audio?.music ?? "";
  const own = inUse.startsWith(`assets/${a.slug}/music-`);
  const side = own ? readJsonSafe(`renderer/public/${inUse.replace(/\.\w+$/, ".json")}`) : null;
  if (own && !side?.loop) return;                                     // the owner's own pick, not a loop: keep it
  if (own && Math.abs(Number(side.seconds) - L.seconds) < 0.5) return; // a loop of the right length already
  try { makeTune(n, a.slug, { auto: true, apply: true }); } catch (e) { console.error("default score:", e.message); }
}

/**
 * When the storyboard plan run ends (v3.0: no plan gate): the default score (unless the video already uses
 * one of its own, or the niche has one series tune) is made now, as it was at the plan approval.
 */
export function afterPlan(job) {
  const a = job.args ?? {};
  if (job.command !== "claude" || a.stage !== "storyboard" || a.mode !== "start" || job.state !== "ok" || !a.niche || !a.slug) return;
  if (!exists(sbRel(a.slug))) return;
  // a video made before v3.0 gets its default score when its plan is approved, as before (gate "storyboard")
  if (readScript(a.niche, a.slug)?.legacy) return;
  // v3.1: measure the spoken length now, before any art spend; the default score (a loop at that exact length)
  // is made when the measurement ends (afterMeasure)
  // ElevenLabs narration (owner, 2026-12-21): the length is measured on the take, so it waits for Record the narration
  if (isEleven(a.niche)) {
    if (takeFor(a.slug).matches) startMeasure(a.niche, a.slug);
    else updateStatus(a.niche, a.slug, (st) => event(st, "storyboard plan built; record the narration with ElevenLabs next (Scene Planning card): the length is measured on the take, and art waits for it", "studio"));
    return;
  }
  if (lengthInfo(a.niche, a.slug)) { startMeasure(a.niche, a.slug); return; }
  const inUse = readJsonSafe(sbRel(a.slug))?.audio?.music ?? "";
  if (!inUse.startsWith(`assets/${a.slug}/music-`)) {
    try { makeTune(a.niche, a.slug, { auto: true, apply: true }); } catch (e) { console.error("default score:", e.message); }
  }
}

/** Which open names qualify: high confidence, and either fine as written or a respelling with 2+ source URLs. */
export function namesToAutoApprove(research, open) {
  const out = [];
  for (const word of open) {
    const x = researchFor(research, word);
    if (x?.confidence !== "high") continue;
    const sources = (Array.isArray(x.sources) ? x.sources : []).filter((s) => /^https?:\/\//.test(String(s?.url ?? ""))).length;
    if (x.asWritten === true) out.push({ word, keep: true });
    else if (typeof x.say === "string" && x.say.trim() && sources >= 2) out.push({ word, say: x.say.trim() });
  }
  return out;
}

// ---------- gates ----------
export async function gate(n, slug, which, body, ctx) {
  nicheOk(n); assertSlug(slug);
  const action = String(body?.action ?? "approve");
  const v = evaluate(n, slug, ctx.jobsFor);
  const st = v.status;
  const fail = (msg) => { throw new HttpError(409, msg); };
  // Force approve (owner, 2026-12-24): the owner's own click approves a gate past the checks that would refuse it
  // (check-script errors, the length caps, a stale voice or preview, a missing comment pick...). Only the owner's
  // click sends force; each forced approval is marked forced and names what it overrode in the history.
  const force = action === "approve" && body?.force === true;
  const overrode = [];
  const check = (bad, msg) => { if (!bad) return; if (!force) fail(msg); overrode.push(msg); };
  const forcedEvent = (text) => force && overrode.length ? `${text} (FORCE APPROVED by the owner, overriding: ${overrode.join("; ")})` : force ? `${text} (force approve: nothing needed overriding)` : text;

  // wordless reels have their own gates; null = an action every video shares (preview notes, the kit)
  if (isCine(n)) {
    const r = cineGate(n, slug, which, body, v, { fail, check, force, forcedEvent, enqueue, ctx });
    if (r) return r;
  }

  // the length caps (v3.1): the owner lets this video run long, or puts the caps back
  if (which === "length") {
    if (action === "clear") { delete st.lengthOverride; event(st, "length override removed: the caps apply again"); return saveStatus(st); }
    if (action !== "force") fail("unknown length action");
    st.lengthOverride = { at: now(), by: "owner" };
    event(st, "FORCE: the owner lets this video run past its length caps (art, voice and render no longer refuse it for length)");
    return saveStatus(st);
  }

  if (which === "music") {
    st.music ??= {};
    if (action === "clear") { delete st.music.approved; event(st, "music approval cleared"); return saveStatus(st); }
    const inUse = readJsonSafe(sbRel(slug))?.audio?.music ?? "";
    if (!inUse.startsWith(`assets/${slug}/music-`)) fail("Pick one of this video's tunes first (Use this one), then approve it.");
    const file = inUse.split("/").pop();
    if (!exists(`renderer/public/${inUse}`)) fail(`${file} is missing from the assets`);
    st.music.approved = { file, approvedAt: now() };
    event(st, `music approved: ${file}`);
    return saveStatus(st);
  }

  // v3.0 (2026-12-08): five gates only: script, scenes, clips, preview, kit. The fact sheet, the names and the
  // storyboard plan have no gate; older approvals of them stay in the status file as history.
  // Videos made before v3.0 keep their own steps (owner, 2026-12-08): an older long lore dossier is still
  // approved here before its script, exactly as before the revamp.
  if (which === "sources" && v.legacy && exists(dossierRel(n, slug)) && !readDossier(n, slug).factSheet) {
    const rel = dossierRel(n, slug);
    if (action === "clear") {
      atomicWrite(rel, setSection(readText(rel), "status", "draft", "Status"));
      delete st.gates.sources;
      event(st, "lore dossier approval cleared (back to draft)");
      return saveStatus(st);
    }
    const job = await runAndWait("check-dossier", { niche: n, slug });
    if (job.state !== "ok") fail(`check-dossier failed: ${job.results.error.join("; ") || job.summary}`);
    backup(rel);
    atomicWrite(rel, setSection(readText(rel), "status", "approved", "Status"));
    st.gates.sources = { approvedAt: now(), hash: readDossier(n, slug).hash };
    event(st, "lore dossier approved");
    return saveStatus(st);
  }
  // Videos made before v3.0 keep their old approvals (owner, 2026-12-08): the storyboard plan, each character,
  // painting and clip, then the art set; the owner clicks Fill. These two blocks are the pre-v3.0 code, unchanged.
  if (which === "art" && v.legacy) {
    st.gates.art ??= {};
    const a = st.gates.art;
    const file = body.file ? String(body.file) : null;
    if (action === "clip") {
      // an AI clip in art/videos/<slug>/clips/ (optional; reviewed like a painting)
      if (!file || !clips(slug).some((c) => c.file === file)) fail(`no clip ${file}`);
      a.clips ??= {};
      if (body.value === "approved") { a.clips[file] = "approved"; event(st, `AI clip approved: ${file}`); }
      else { delete a.clips[file]; delete a.approvedAt; event(st, `AI clip approval removed: ${file}`); }
      return saveStatus(st);
    }
    if (action === "characters-all") {
      // the Character assets box's "Approve all": the newest sheet and wardrobe of each character shown
      // there, for this video (nothing is made or waived; characters without a sheet are skipped)
      const names = (Array.isArray(body.names) ? body.names : []).map(String).filter((x) => /^[a-z0-9-]+$/.test(x)).slice(0, 40);
      const latest = (dir, re) => listDir(dir).filter((f) => re.test(f))
        .sort((x, y) => Number(x.match(/-v(\d+)\.png$/)[1]) - Number(y.match(/-v(\d+)\.png$/)[1])).pop();
      const done = [];
      for (const name of names) {
        const sheet = latest(`art/characters/${name}`, /-sheet-v\d+\.png$/);
        if (!sheet) continue;
        const wardrobe = latest(`art/characters/${name}/wardrobe`, /-wardrobe-v\d+\.png$/);
        let changed = false;
        if (a.sheets?.[name] !== sheet) { a.sheets ??= {}; a.sheets[name] = sheet; changed = true; }
        if (wardrobe && a.wardrobes?.[name] !== wardrobe) { a.wardrobes ??= {}; a.wardrobes[name] = wardrobe; changed = true; }
        if (changed) done.push(wardrobe ? `${sheet} + ${wardrobe}` : sheet);
      }
      if (!done.length) fail("Every character asset shown is already approved.");
      event(st, `character assets approved (approve all): ${done.join(", ")}`);
      return saveStatus(st);
    }
    if (action === "clips-all") {
      // the Scene videos box's "Approve all": every AI clip on screen not approved yet, in one save
      const todo = clips(slug).map((c) => c.file).filter((f) => a.clips?.[f] !== "approved");
      if (!todo.length) fail("Every scene video is already approved.");
      a.clips ??= {};
      for (const f of todo) a.clips[f] = "approved";
      event(st, `AI clips approved (approve all): ${todo.join(", ")}`);
      return saveStatus(st);
    }
    if (action === "paintings-all") {
      // the Scene paintings box's "Approve all": every painting on screen not approved yet, in one save
      // (and one clip-brief run, not one per painting)
      const todo = paintings(slug).map((p) => p.file).filter((f) => a.paintings?.[f] !== "approved");
      if (!todo.length) fail("Every scene painting is already approved.");
      a.paintings ??= {};
      for (const f of todo) a.paintings[f] = "approved";
      event(st, `paintings approved (approve all): ${todo.join(", ")}`);
      queueBriefs(n, slug, ctx);
      return saveStatus(st);
    }
    if (file && !paintings(slug).some((p) => p.file === file)) fail(`no painting ${file}`);
    if (action === "painting") {
      a.paintings ??= {};
      if (body.value === "approved") { a.paintings[file] = "approved"; event(st, `painting approved: ${file}`); queueBriefs(n, slug, ctx); }
      else { delete a.paintings[file]; delete a.approvedAt; event(st, `painting approval removed: ${file}`); }
    } else if (action === "sheet") {
      if (!/^[a-z0-9-]+$/.test(String(body.name))) fail("bad sheet name");
      a.sheets ??= {};
      if (body.value === null) { delete a.sheets[body.name]; event(st, `character sheet approval removed: ${body.name}`); }
      else {
        // remember which version was approved, so an edited sheet (-v2) needs approving again
        const sheet = listDir(`art/characters/${body.name}`).filter((f) => /-sheet-v\d+\.png$/.test(f))
          .sort((x, y) => Number(x.match(/-v(\d+)\.png$/)[1]) - Number(y.match(/-v(\d+)\.png$/)[1])).pop();
        if (!sheet) fail(`no character sheet for ${body.name}`);
        a.sheets[body.name] = sheet;
        event(st, `character sheet approved for this video: ${sheet}`);
      }
    } else if (action === "character") {
      // the Art card's Approve column: approve a character for this video as it stands. Its newest sheet
      // and wardrobe are approved when they exist; whatever is missing (no sheet, or wardrobe items the
      // plan names) is approved without it (art.waived), so the paintings no longer wait for it.
      if (!/^[a-z0-9-]+$/.test(String(body.name))) fail("bad character name");
      const name = body.name;
      const latest = (dir, re) => listDir(dir).filter((f) => re.test(f))
        .sort((x, y) => Number(x.match(/-v(\d+)\.png$/)[1]) - Number(y.match(/-v(\d+)\.png$/)[1])).pop();
      if (body.value === null) {
        if (a.sheets) delete a.sheets[name];
        if (a.wardrobes) delete a.wardrobes[name];
        if (a.waived) delete a.waived[name];
        event(st, `character approval removed: ${name}`);
      } else {
        const sheet = latest(`art/characters/${name}`, /-sheet-v\d+\.png$/);
        const wardrobe = latest(`art/characters/${name}/wardrobe`, /-wardrobe-v\d+\.png$/);
        const missingItems = (planStatus(slug, a)?.itemsToMake ?? []).filter((t) => t.startsWith(`${name}/`));
        if (sheet) { a.sheets ??= {}; a.sheets[name] = sheet; }
        if (wardrobe) { a.wardrobes ??= {}; a.wardrobes[name] = wardrobe; }
        if (!sheet || missingItems.length) { a.waived ??= {}; a.waived[name] = "approved"; } else if (a.waived) delete a.waived[name];
        event(st, `character approved for this video: ${name} (${[sheet ?? "no sheet", wardrobe ?? null, missingItems.length ? `without ${missingItems.map((t) => t.split("/")[1]).join(", ")}` : null].filter(Boolean).join(", ")})`);
      }
    } else if (action === "wardrobe") {
      // a character's wardrobe sheet, approved for this video by version (an edited one needs approving again)
      if (!/^[a-z0-9-]+$/.test(String(body.name))) fail("bad character name");
      a.wardrobes ??= {};
      if (body.value === null) { delete a.wardrobes[body.name]; event(st, `wardrobe approval removed: ${body.name}`); }
      else {
        const sheet = listDir(`art/characters/${body.name}/wardrobe`).filter((f) => /-wardrobe-v\d+\.png$/.test(f))
          .sort((x, y) => Number(x.match(/-v(\d+)\.png$/)[1]) - Number(y.match(/-v(\d+)\.png$/)[1])).pop();
        if (!sheet) fail(`no wardrobe sheet for ${body.name}`);
        a.wardrobes[body.name] = sheet;
        event(st, `wardrobe approved for this video: ${sheet}`);
      }
    } else if (action === "repaint") {
      const note = text(String(body.note ?? ""), 2000).trim();
      a.repaint ??= {};
      if (note) a.repaint[file] = note; else delete a.repaint[file];
      if (note) appendRepaintNote(slug, file, note);
      event(st, note ? `repaint note on ${file}` : `repaint note removed from ${file}`);
    } else if (action === "approve") {
      const pending = paintings(slug).filter((p) => a.paintings?.[p.file] !== "approved");
      if (pending.length) fail(`approve each painting first (${pending.length} left)`);
      const clipsLeft = clips(slug).filter((c) => a.clips?.[c.file] !== "approved");
      if (clipsLeft.length) fail(`approve or set aside each AI clip first (${clipsLeft.length} left)`);
      // every painting the storyboard plan asks for must be painted and approved
      const unpainted = (planStatus(slug, a)?.items ?? []).filter((i) => !i.approved).map((i) => i.id);
      if (unpainted.length) fail(`The storyboard plan still needs these paintings: ${unpainted.join(", ")}`);
      a.approvedAt = now();
      event(st, "art approved");
    } else if (action === "clear") { delete a.approvedAt; event(st, "art approval cleared"); }
    else fail("unknown art action");
    return saveStatus(st);
  }

  if (which === "storyboard" && v.legacy) {
    if (action === "clear") { delete st.gates.storyboard; event(st, "storyboard approval cleared"); return saveStatus(st); }
    if (!exists(sbRel(slug))) fail("no storyboard");
    if (exists(scriptRel(n, slug)) && !v.ok.scriptOk) fail("Approve the script first.");
    // only AI clips the owner approved on the Art tab may be used
    const unapproved = [...new Set((readJsonSafe(sbRel(slug))?.scenes ?? [])
      .filter((s) => s.visual?.type === "clip" && s.visual.src).map((s) => String(s.visual.src).split("/").pop()))]
      .filter((f) => st.gates.art?.clips?.[f] !== "approved");
    if (unapproved.length) fail(`Approve these AI clips on the Art card first: ${unapproved.join(", ")}`);
    const job = await runAndWait("validate", { slug });
    if (job.state !== "ok") fail(`validate-storyboard failed: ${job.results.error.join("; ") || job.summary}`);
    const sc = exists(scriptRel(n, slug)) ? readScript(n, slug) : null;
    st.gates.storyboard = { approvedAt: now(), hash: storyboardHash(slug), ...(sc ? { basis: sc.hash } : {}) };
    event(st, "storyboard approved");
    // A score is made by default now (owner, 2026-11-25) unless the video already uses one of its own;
    // the owner approves it or regenerates on the Music card. Missing clip briefs are written now.
    const saved = saveStatus(st);
    queueBriefs(n, slug, ctx);
    const inUse = readJsonSafe(sbRel(slug))?.audio?.music ?? "";
    if (!inUse.startsWith(`assets/${slug}/music-`)) {
      try { makeTune(n, slug, { auto: true, apply: true }); } catch (e) { console.error("default score:", e.message); }
    }
    return saved;
  }

  if ((which === "scenes" || which === "clips") && v.legacy) fail("This video was made before v3.0: approve its paintings and clips on the Art card one by one, then the art set.");

  if (which === "sources") fail("v3.0: the fact sheet has no gate. Edit it if a fact is wrong; the script gate is where it is read.");
  if (which === "storyboard") fail("v3.0: the storyboard plan has no approval. Read it and ask for changes; the scenes gate comes next.");

  if (which === "script") {
    const rel = scriptRel(n, slug);
    if (!exists(rel)) fail("no script");
    if (action === "clear") {
      atomicWrite(rel, setSection(readText(rel), "status", "draft", "Status"));
      delete st.gates.script;
      event(st, "script approval cleared (back to draft)");
      return saveStatus(st);
    }
    // GATE 1. The fact sheet is the basis: a later change to it marks the script out of date.
    const ds = exists(dossierRel(n, slug)) ? readDossier(n, slug) : null;
    // pre-v3.0 videos: a script written from a long lore dossier is approved against the approved dossier
    if (v.legacy && ds && !ds.factSheet && !(ds.status === "approved" && st.gates.sources?.hash === ds.hash)) fail("Approve the lore dossier first (Lore tab).");
    const job = await runAndWait("check-script", { niche: n, slug });
    check(job.state !== "ok", `check-script failed: ${job.results?.error?.join("; ") || job.summary}`);
    const sc = readScript(n, slug);
    backup(rel);
    atomicWrite(rel, setSection(sc.md, "status", "approved", "Status"));
    st.gates.script = { approvedAt: now(), hash: readScript(n, slug).hash, ...(ds ? { basis: ds.hash } : {}), ...(force ? { forced: true } : {}) };
    // a forced script also lets the video run past its length caps (owner, 2026-12-24)
    if (force && !st.lengthOverride) { st.lengthOverride = { at: now(), by: "owner (force approve script)" }; overrode.push("the length caps"); }
    event(st, forcedEvent(v.legacy ? "script approved" : "gate 1: script approved"));
    const saved = saveStatus(st);
    // no gate until the scenes: the names web check and the storyboard plan start now (serial Claude lane).
    // A video made before v3.0 keeps its names gate: its plan starts when every name is approved (startPlanWhenNamesDone).
    checkNamesOnWeb(n, slug, ctx);
    if (!readScript(n, slug)?.legacy) startPlan(n, slug, ctx);
    return saved;
  }

  // newest version of a character's sheet / wardrobe (for recording what the scenes were painted from)
  const latestOf = (dir, re) => listDir(dir).filter((f) => re.test(f))
    .sort((x, y) => Number(x.match(/-v(\d+)\.png$/)[1]) - Number(y.match(/-v(\d+)\.png$/)[1])).pop();

  if (which === "scenes") {
    // GATE 2: every painting in one grid. Anything set aside has already moved to old/; what is on screen
    // is approved together. The legacy art fields are written too, so fill and voice keep working.
    st.gates.art ??= {};
    const a = st.gates.art;
    if (action === "clear") {
      delete st.gates.scenes; a.paintings = {}; delete a.approvedAt; delete st.gates.clips;
      event(st, "gate 2 (scenes) approval cleared");
      return saveStatus(st);
    }
    check(!v.ok.sbOk && exists(sbRel(slug)), "The storyboard plan does not match the approved script yet (Scene Planning).");
    const pics = paintings(slug);
    if (!pics.length) fail("No paintings yet."); // nothing to approve, even with force
    const plan = planStatus(slug, a);
    const unpainted = (plan?.items ?? []).filter((i) => !i.files.length).map((i) => i.id);
    check(unpainted.length, `The plan still needs these paintings: ${unpainted.join(", ")}`);
    a.paintings ??= {};
    for (const p of pics) a.paintings[p.file] = "approved";
    // the cast's sheets and wardrobes as they stand (a pre-step inside this gate, not a gate of their own)
    const cast = (artReadiness(slug, st.gates)?.cast ?? []).map((c) => c.folder);
    for (const name of cast) {
      const sheet = latestOf(`art/characters/${name}`, /-sheet-v\d+\.png$/);
      const wardrobe = latestOf(`art/characters/${name}/wardrobe`, /-wardrobe-v\d+\.png$/);
      if (sheet) { a.sheets ??= {}; a.sheets[name] = sheet; }
      if (wardrobe) { a.wardrobes ??= {}; a.wardrobes[name] = wardrobe; }
    }
    // library items this video's combined wardrobe sheet added (owner, 2026-12-19): joined the library at once,
    // marked "new"; the owner has now seen them in use, so they are reviewed
    const reviewed = [];
    for (const m of plan?.videoWardrobe?.items ?? []) {
      if (!m.filed || !m.ref.includes("/")) continue;
      const [myth, id] = m.ref.split("/");
      const catRel = `art/wardrobes/${myth}/catalog.json`;
      const cat = readJsonSafe(catRel);
      const it = cat?.items?.[id];
      if (!it || it.review !== "new" || it.madeFor !== slug) continue;
      it.review = "approved"; it.reviewedAt = now().slice(0, 10);
      atomicWrite(catRel, JSON.stringify(cat, null, 2) + "\n");
      reviewed.push(m.ref);
    }
    if (reviewed.length) event(st, `wardrobe library items reviewed with the scenes: ${reviewed.join(", ")}`);
    // location sheets this video added (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md): same rule
    const placesReviewed = [];
    for (const x of plan?.videoLocations?.items ?? []) {
      if (!x.filed) continue;
      const [myth, id] = x.ref.split("/");
      const catRel = `art/locations/${myth}/catalog.json`;
      const cat = readJsonSafe(catRel);
      const p = cat?.places?.[id];
      if (!p || p.review !== "new" || p.madeFor !== slug) continue;
      p.review = "approved"; p.reviewedAt = now().slice(0, 10);
      atomicWrite(catRel, JSON.stringify(cat, null, 2) + "\n");
      placesReviewed.push(x.ref);
    }
    if (placesReviewed.length) event(st, `location sheets reviewed with the scenes: ${placesReviewed.join(", ")}`);
    st.gates.scenes = { approvedAt: now(), files: pics.map((p) => p.file), ...(force ? { forced: true } : {}) };
    event(st, forcedEvent(`gate 2: scenes approved (${pics.length} paintings)`));
    const saved = saveStatus(st);
    queueBriefs(n, slug, ctx); // clip briefs for every beat, before the clips
    return saved;
  }

  if (which === "clips") {
    // GATE 3: every clip in one grid. A bad clip is regenerated on its own; approving it ("clip") does not
    // re-approve the others. When the gate leaves the art complete, fill runs automatically.
    st.gates.art ??= {};
    const a = st.gates.art;
    const file = body?.file ? String(body.file) : null;
    if (action === "clear") {
      delete st.gates.clips; a.clips = {}; delete a.approvedAt;
      event(st, "gate 3 (clips) approval cleared");
      return saveStatus(st);
    }
    if (!v.ok.scenesOk) fail(force ? "Force approve the scenes first (gate 2): the clips gate follows it." : "Approve the scenes first (gate 2).");
    const vids = clips(slug);
    a.clips ??= {};
    if (action === "clip") {
      // one regenerated clip, approved on its own (the others keep their approval)
      if (!file || !vids.some((c) => c.file === file)) fail(`no clip ${file}`);
      a.clips[file] = "approved";
      event(st, `gate 3: clip approved: ${file}`);
    } else if (action === "approve") {
      const want = (planStatus(slug, a)?.items ?? []).filter((i) => i.clip && !i.clips.length).map((i) => i.id);
      check(want.length && vids.length, `These beats have no clip yet: ${want.join(", ")}. Make them, or set the beat's clip aside in the plan.`);
      for (const c of vids) a.clips[c.file] = "approved";
      event(st, forcedEvent(vids.length ? `gate 3: clips approved (${vids.length})` : "gate 3: approved without clips"));
    } else fail("unknown clips action");
    if (vids.every((c) => a.clips[c.file] === "approved")) {
      a.approvedAt = now();
      st.gates.clips = { approvedAt: a.approvedAt, files: vids.map((c) => c.file), ...(force ? { forced: true } : {}) };
    }
    const saved = saveStatus(st);
    if (st.gates.clips) startFill(n, slug, ctx);
    return saved;
  }

  if (which === "art") {
    // v3.0: no per-item approvals and no art-set approval (the scenes and clips gates do it). Kept: the repaint note.
    st.gates.art ??= {};
    const a = st.gates.art;
    const file = body.file ? String(body.file) : null;
    if (action !== "repaint") fail("v3.0: paintings and clips are approved together at gate 2 (scenes) and gate 3 (clips).");
    if (!file || !paintings(slug).some((p) => p.file === file)) fail(`no painting ${file}`);
    const note = text(String(body.note ?? ""), 2000).trim();
    a.repaint ??= {};
    if (note) a.repaint[file] = note; else delete a.repaint[file];
    if (note) appendRepaintNote(slug, file, note);
    event(st, note ? `repaint note on ${file}` : `repaint note removed from ${file}`);
    return saveStatus(st);
  }

  if (which === "preview") {
    st.gates.preview ??= { notes: [] };
    const p = st.gates.preview;
    p.notes ??= [];
    if (action === "note") {
      const t = Number(body.t);
      if (!Number.isFinite(t) || t < 0) fail("bad time");
      p.notes.push({ t: Math.round(t * 10) / 10, text: text(String(body.text ?? ""), 2000).trim(), at: now() });
      p.notes.sort((x, y) => x.t - y.t);
      event(st, `preview note at ${t.toFixed(1)}s`);
    } else if (action === "note-remove") {
      const i = Number(body.index);
      if (!(i >= 0 && i < p.notes.length)) fail("no such note");
      p.notes.splice(i, 1);
    } else if (action === "clear") { delete p.approvedAt; delete p.hash; delete p.forced; event(st, "preview approval cleared"); }
    else if (action === "music-level") {
      // not while the voice or a render runs: they read (or write) the voiced storyboard
      if (ctx.jobsFor(slug).running) fail("A job is running for this video; save the level when it is done.");
      const what = setMusicLevel(slug, body.level);
      if (what.changed && p.approvedAt) { delete p.approvedAt; delete p.hash; event(st, `${what.text}; preview approval cleared (approve again at this level)`); }
      else event(st, what.text);
    }
    else if (action === "sfx") {
      if (ctx.jobsFor(slug).running) fail("A job is running for this video; save the sounds when it is done.");
      const what = setSfx(slug, body);
      if (what.changed && p.approvedAt) { delete p.approvedAt; delete p.hash; event(st, `${what.text}; preview approval cleared (listen and approve again)`); }
      else if (what.changed) event(st, what.text);
    }
    else if (action === "approve") {
      if (!exists(previewRel(slug)) || !exists(voicedRel(slug))) fail("Render the preview first: there is nothing to approve yet.");
      check(!v.ok.voiceOk, "The voice run is missing or out of date.");
      check(!previewCurrent(slug), "Render the preview first (it must match the voiced storyboard).");
      p.approvedAt = now();
      if (force) p.forced = true; else delete p.forced;
      p.hash = voicedMixHash(slug); // the music level is checked by saving it (which clears this approval)
      const level = readJsonSafe(voicedRel(slug))?.audio?.musicVolume;
      if (level != null) p.musicVolume = level; else delete p.musicVolume;
      event(st, forcedEvent(`preview approved${level != null ? ` (music at ${level})` : ""}`));
    } else fail("unknown preview action");
    return saveStatus(st);
  }

  if (which === "kit") {
    if (action === "clear") { delete st.gates.kit; event(st, "kit approval cleared"); return saveStatus(st); }
    const fin = finalFor(slug);
    if (!fin?.details) fail("The kit needs upload-details.txt (Make kit first).");
    check(fin.thumbs.length < 2, "The kit needs both thumbnails.");
    check(!v.ok.finalOk, "The final is missing or out of date.");
    const co = readCommentOptions(slug);
    check(co && !co.chosen, "Pick the first comment on the Upload kit card first.");
    st.gates.kit = { approvedAt: now(), ...(force ? { forced: true } : {}) };
    event(st, forcedEvent("kit approved"));
    return saveStatus(st);
  }

  if (which === "archive") {
    st.archived = action !== "restore";
    event(st, st.archived ? "archived" : "restored from archive");
    return saveStatus(st);
  }
  fail(`unknown gate ${which}`);
}

function appendRepaintNote(slug, file, note) {
  const rel = `${artDir(slug)}/art-notes.md`;
  const head = "## Repaint requests (from LoreScroll Studios)";
  let md = exists(rel) ? readText(rel) : `# Art notes: ${slug}\n`;
  if (!md.includes(head)) md = md.replace(/\s*$/, `\n\n${head}\n`);
  md = md.replace(/\s*$/, `\n- ${new Date().toISOString().slice(0, 10)} ${file}: ${note.replace(/\s+/g, " ")}\n`);
  saveWithBackup(rel, md);
}

// ---------- set aside (move to old/, never delete) ----------
export function setAside(slug, body) {
  assertSlug(slug);
  const file = String(body?.file ?? "");
  if (!/^[\w.-]+\.(png|jpe?g|webp|mp4)$/i.test(file)) throw new HttpError(400, "bad file");
  const isClip = /\.mp4$/i.test(file);
  const dir = isClip ? `${artDir(slug)}/clips` : artDir(slug); // clips go to clips/old/; their asset copy stays
  const src = toRel(safePath(`${dir}/${file}`, [dir]));
  if (!exists(src)) throw new HttpError(404, `${src} not found`);
  mkdirSync(abs(`${dir}/old`), { recursive: true });
  let target = `${dir}/old/${file}`;
  if (exists(target)) {
    const ext = extname(file);
    target = `${dir}/old/${basename(file, ext)}-aside-${new Date().toISOString().replace(/[:.]/g, "-")}${ext}`;
  }
  renameSync(abs(src), abs(target));
  // record it on whichever niche's status knows this video
  for (const n of listNiches()) {
    const st = loadStatus(n, slug);
    if (!st) continue;
    if (st.gates.art?.paintings) delete st.gates.art.paintings[file];
    if (st.gates.art?.clips) delete st.gates.art.clips[file];
    if (st.gates.art) delete st.gates.art.approvedAt;
    event(st, `${isClip ? "AI clip" : "painting"} set aside: ${file} → ${target}`);
    saveStatus(st);
  }
  return { moved: src, to: target };
}

/**
 * The AI clips table always shows a brief per painting: when the plan has paintings without
 * plan.animate (older plans, or a plan written before briefs existed), a short Claude run writes them.
 * Started on its own after the plan or a painting is approved; skipped when Claude runs are off or
 * one is already queued. Costs a few cents (Sonnet), no OpenArt credits.
 */
function queueBriefs(n, slug, ctx) {
  try {
    const missing = planOf(readJsonSafe(sbRel(slug))).filter((p) => !p.animate).length;
    if (!missing || !getSettings().claudeRuns) return null;
    return enqueue("claude", { stage: "briefs", niche: n, slug, mode: "start" }, ctx);
  } catch (e) { console.error("clip briefs:", e.message); return null; }
}

/**
 * The lore dossier, saved whole (with a backup). An edit that changes what the owner approved sets it
 * back to draft and clears its approval (the script then shows as out of date against it).
 */
function saveDossier(n, slug, body) {
  const rel = dossierRel(n, slug);
  const content = text(body?.content);
  if (!content.trim()) throw new HttpError(400, "content required");
  const before = exists(rel) ? readDossier(n, slug) : null;
  saveWithBackup(rel, content.endsWith("\n") ? content : content + "\n");
  const after = readDossier(n, slug);
  updateStatus(n, slug, (st) => {
    if (st.gates.sources && st.gates.sources.hash !== after.hash) {
      if (after.status === "approved") atomicWrite(rel, setSection(readText(rel), "status", "draft", "Status"));
      delete st.gates.sources;
      event(st, "lore dossier edited; approval cleared (back to draft)");
    } else event(st, before ? "lore dossier edited" : "lore dossier written");
  });
  const job = enqueue("check-dossier", { niche: n, slug });
  return { saved: rel, job: job.id };
}

/** Move a file into <dir>/old/ (never overwrites: a name already there gets a time suffix). */
function moveToOld(dir, file) {
  mkdirSync(abs(`${dir}/old`), { recursive: true });
  let target = `${dir}/old/${file}`;
  if (exists(target)) {
    const ext = extname(file);
    target = `${dir}/old/${basename(file, ext)}-aside-${new Date().toISOString().replace(/[:.]/g, "-")}${ext}`;
  }
  renameSync(abs(`${dir}/${file}`), abs(target));
  return target;
}

/**
 * After an art edit (small changes, owner's Edit button or Request art changes): every image that got
 * a new version during the run keeps only that newest version in view; the earlier versions move to
 * old/ (kept, never deleted). Character sheets: art/characters/<name>/ (sheet + its preview); scene
 * paintings: art/videos/<slug>/ (via setAside, which also clears their approvals).
 */
export function archiveSuperseded(slug, sinceMs) {
  const moved = [];
  const ver = (f) => Number(f.match(/-v(\d+)(?:-preview)?\.\w+$/)?.[1] ?? 1);
  // character sheets (<name>-sheet-vN) and, after an edit of a wardrobe sheet, its earlier versions too
  const sheetDirs = listDir("art/characters", (d) => d.isDirectory()).flatMap((name) => [
    [`art/characters/${name}`, /-sheet-v\d+\.png$/], [`art/characters/${name}/wardrobe`, /-wardrobe-v\d+\.png$/],
  ]);
  for (const [dir, pattern] of sheetDirs) {
    const sheets = listDir(dir, (d) => d.isFile()).filter((f) => pattern.test(f)).sort((a, b) => ver(a) - ver(b));
    const newest = sheets.at(-1);
    if (sheets.length < 2 || mtime(`${dir}/${newest}`) < sinceMs) continue;
    for (const f of sheets.slice(0, -1)) {
      const preview = f.replace(/\.png$/, "-preview.jpg");
      moved.push(moveToOld(dir, f));
      if (exists(`${dir}/${preview}`)) moveToOld(dir, preview);
    }
  }
  const base = (f) => f.replace(/(-v\d+)?\.(png|jpe?g|webp)$/i, "");
  const groups = new Map();
  for (const p of paintings(slug)) groups.set(base(p.file), [...(groups.get(base(p.file)) ?? []), p.file]);
  for (const files of groups.values()) {
    if (files.length < 2) continue;
    files.sort((a, b) => ver(a) - ver(b));
    if (mtime(`${artDir(slug)}/${files.at(-1)}`) < sinceMs) continue;
    for (const f of files.slice(0, -1)) moved.push(setAside(slug, { file: f }).to);
  }
  // AI clips: after a clip edit the newest version of each clip stays, the earlier ones go to clips/old/
  const clipGroups = new Map();
  for (const c of clips(slug)) { const b = c.file.replace(/(-v\d+)*\.mp4$/i, ""); clipGroups.set(b, [...(clipGroups.get(b) ?? []), c.file]); }
  for (const files of clipGroups.values()) {
    if (files.length < 2) continue;
    files.sort((x, y) => mtime(`${artDir(slug)}/clips/${x}`) - mtime(`${artDir(slug)}/clips/${y}`));
    if (mtime(`${artDir(slug)}/clips/${files.at(-1)}`) < sinceMs) continue;
    for (const f of files.slice(0, -1)) moved.push(setAside(slug, { file: f }).to);
  }
  if (moved.length) {
    for (const n of listNiches()) {
      const st = loadStatus(n, slug);
      if (!st) continue;
      event(st, `edit: earlier versions moved to old/: ${moved.map((m) => m.split("/").slice(-3).join("/")).join(", ")}`, "studio");
      saveStatus(st);
    }
  }
  return moved;
}

// ---------- uploaded ----------
const URL_RE = { youtube: /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/\S+$/, instagram: /^https:\/\/(www\.)?instagram\.com\/\S+$/ };
/**
 * The owner picks the first comment from the kit's options (owner, 2026-12-17). The picked line replaces the kit's
 * current one everywhere in upload-details.txt (Instagram line 3, the YouTube description's last line before its
 * hashtags, PINNED COMMENT, the notes), so the kit approval clears with the file change. Only a listed option is
 * taken: the options were checked against the fact sheet by the kit run.
 */
export function pickComment(n, slug, body) {
  nicheOk(n); assertSlug(slug);
  const st0 = loadStatus(n, slug);
  if (st0?.uploaded) throw new HttpError(409, "This video is already uploaded; change the comment on YouTube and Instagram directly.");
  const co = readCommentOptions(slug);
  if (!co) throw new HttpError(409, "This kit has no comment options (remake the kit to get them).");
  const opt = co.options.find((o) => String(o.id) === String(body?.id ?? ""));
  if (!opt) throw new HttpError(400, "unknown comment option");
  const kitRel = finalFor(slug).details;
  const text = readText(kitRel);
  const next = String(opt.text).trim();
  let count = 0;
  if (co.current && next !== co.current) {
    count = text.split(co.current).length - 1;
    if (!count) throw new HttpError(409, "The kit's comment line was changed by hand, so Studio cannot find it to swap. Put the line back, or remake the kit.");
    saveWithBackup(kitRel, text.split(co.current).join(next));
  }
  const j = readJsonSafe(co.path);
  j.current = next;
  j.chosen = { id: opt.id, at: now() };
  saveWithBackup(co.path, JSON.stringify(j, null, 2) + "\n");
  updateStatus(n, slug, (st) => event(st, `first comment picked: "${next}"`));
  return { current: next, replaced: count };
}

export function markUploaded(n, slug, body, ctx) {
  nicheOk(n); assertSlug(slug);
  const date = String(body?.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new HttpError(400, "date as YYYY-MM-DD");
  const out = { date };
  for (const k of ["youtube", "instagram"]) {
    const u = String(body?.[k] ?? "").trim();
    if (u && !URL_RE[k].test(u)) throw new HttpError(400, `${k} link must be an https://${k === "youtube" ? "youtube.com or youtu.be" : "instagram.com"} URL`);
    if (u) out[k] = u;
  }
  const v = evaluate(n, slug, ctx.jobsFor);
  if (!v.ok.kitOk) throw new HttpError(409, "Approve the kit first.");
  const st = v.status;
  st.uploaded = out;
  // what the video is, kept with it for the results table (epic, hook type, send mode, run number)
  if (n === channel()) st.paradox = Object.fromEntries(Object.entries(videoFacts(n, slug)).filter(([, x]) => x != null));
  event(st, `marked uploaded ${date}`);
  // owner, 2026-12-17: an uploaded video keeps only its FinalCut folder and its art; the preview renders and the
  // renderer's asset copies go (they slow every render and fill the disk)
  const cleaned = ctx.jobsFor?.(slug)?.running ? null : cleanAfterUpload(slug);
  event(st, cleaned ? `cleaned up after upload: ${cleaned.files} files, ${cleaned.mb} MB (previews, renderer assets)`
    : "not cleaned up after upload: a job was running for this video (mark it uploaded again later, or clean by hand)");
  saveStatus(st);
  try { syncRecord(n, slug, out); } catch (e) { console.error("results record:", e.message); }
  const fin = finalFor(slug);
  let indexUpdated = false;
  if (fin && exists("FinalCut/README.md")) {
    const md = readText("FinalCut/README.md");
    const lines = md.split("\n");
    const t = parseTables(md).find((x) => x.headers.some((h) => /uploaded/i.test(h)));
    if (t) {
      const iUp = t.headers.findIndex((h) => /uploaded/i.test(h));
      const k = t.rows.findIndex((r) => r.some((c) => c.includes(`${fin.name}/`)));
      if (k >= 0) {
        const cells = [...t.rows[k]];
        const links = [out.youtube && `[YouTube](${out.youtube})`, out.instagram && `[Instagram](${out.instagram})`].filter(Boolean).join(", ");
        cells[iUp] = links ? `${date} (${links})` : date;
        lines[t.lines[k]] = `| ${cells.join(" | ")} |`;
        saveWithBackup("FinalCut/README.md", lines.join("\n"));
        indexUpdated = true;
      }
    }
  }
  return { uploaded: out, indexUpdated, cleaned };
}

const MEDIA = new Set([".mp4", ".mov", ".webm", ".wav", ".mp3", ".m4a", ".ogg", ".png", ".jpg", ".jpeg", ".webp"]);
/**
 * After upload (owner, 2026-12-17): delete the video's preview renders (out/<slug>-preview*, its render logs) and the
 * media in its renderer asset folder (copies of the art, voice, music, depth maps). Kept: FinalCut/, art/, and every
 * text file (storyboards, scripts, music sidecars). To render it again: copy the paintings and clips from art/ back
 * into the assets and rerun the depth maps, voice and music (archive/README.md).
 */
export function cleanAfterUpload(slug) {
  assertSlug(slug);
  let files = 0, bytes = 0;
  const drop = (rel) => { const a = abs(rel); bytes += statSync(a).size; unlinkSync(a); files++; };
  const outRe = new RegExp(`^${slug.replace(/[-]/g, "\\-")}-(preview(\\.|-music\\.|-sfx\\.|-square\\.)|animatic(-\\d+)?\\.|preview-render\\.log$|final-render\\.log$)`);
  if (existsSync(abs("out"))) for (const f of readdirSync(abs("out"))) if (outRe.test(f) && statSync(abs(`out/${f}`)).isFile()) drop(`out/${f}`);
  const walk = (rel) => {
    if (!existsSync(abs(rel))) return;
    for (const f of readdirSync(abs(rel))) {
      const r = `${rel}/${f}`;
      if (statSync(abs(r)).isDirectory()) { walk(r); if (!readdirSync(abs(r)).length) rmdirSync(abs(r)); }
      else if (MEDIA.has(extname(f).toLowerCase())) drop(r);
    }
  };
  walk(`renderer/public/assets/${slug}`);
  if (existsSync(abs(`renderer/public/assets/${slug}`)) && !readdirSync(abs(`renderer/public/assets/${slug}`)).length) rmdirSync(abs(`renderer/public/assets/${slug}`));
  return { files, mb: Math.round(bytes / 1048576) };
}

// ---------- results (owner-typed numbers after upload) ----------
/**
 * v3.0: a per-video voice speed (Sound card), e.g. the Ramayan pace test at 1.0 while the config stays 0.94.
 * body: { speed: number 0.5-2 | null }. null goes back to the niche's config speed. The voice then shows as
 * out of date until it is run again.
 */
/**
 * After a script change (owner, 2026-12-11), two ways to bring the storyboard up to date:
 * "words": put the new words into the existing scenes (wordsSyncPlan), instantly and without a Claude run; only
 *   the scenes' narration changes (pictures, labels, sources, camera, clips stay). The voice is then out of date.
 * "remake": move the storyboard to storyboards/old/ (never deleted) and build a new scene plan from the script
 *   with the same Claude run as after a first approval. The paintings may then need to change (gates 2 and 3).
 */
export function updateStoryboardFromScript(n, slug, body, ctx) {
  nicheOk(n); assertSlug(slug);
  const sc = readScript(n, slug);
  if (!sc) throw new HttpError(404, "No script for this video.");
  if (sc.status !== "approved") throw new HttpError(409, "Approve the script first.");
  if (!exists(sbRel(slug))) throw new HttpError(409, "There is no storyboard yet: it is built after the script approval.");
  const mode = body?.mode;
  if (mode === "words") {
    const drift = storyboardDrift(n, slug);
    if (!drift) throw new HttpError(409, "The storyboard's narration already matches the script.");
    const plan = drift.words;
    if (!plan?.ok) throw new HttpError(409, `The words can't be put in place: ${plan?.reason ?? "unknown"}.`);
    const sb = readJsonSafe(sbRel(slug));
    const byId = new Map(plan.scenes.map((s) => [s.id, s.narration]));
    for (const s of sb.scenes) if (!s.clip && byId.has(s.id)) s.narration = byId.get(s.id);
    // v3.1: the approved screen hook goes on the first scene too
    const screenHook = parseScript(abs(scriptRel(n, slug))).screenHook;
    const first = sb.scenes.find((s) => !s.clip);
    if (screenHook && first?.visual && ["painting", "clip"].includes(first.visual.type)) first.visual.hook = screenHook;
    saveWithBackup(sbRel(slug), JSON.stringify(sb, null, 2) + "\n");
    if (storyboardDrift(n, slug)) throw new HttpError(500, "The words were put in place but the storyboard still differs from the script; the previous storyboard is in Studio's backups.");
    updateStatus(n, slug, (st) => event(st, `storyboard words updated from the script (${plan.changed.length} scene${plan.changed.length === 1 ? "" : "s"}: ${plan.changed.join(", ")}); run voice again`));
    startMeasure(n, slug, ctx);
    return { mode, changed: plan.changed };
  }
  if (mode === "remake") {
    if (!getSettings().claudeRuns) throw new HttpError(409, "Claude runs are turned off in Settings.");
    const moved = moveToOld("storyboards", `${slug}.storyboard.json`);
    try {
      enqueue("claude", { stage: "storyboard", niche: n, slug, mode: "start" }, ctx);
    } catch (e) {
      renameSync(abs(moved), abs(sbRel(slug)));   // could not queue the run: put the storyboard back
      throw e;
    }
    updateStatus(n, slug, (st) => event(st, `scene plan remade from the changed script (the old storyboard is ${moved})`));
    return { mode, moved };
  }
  throw new HttpError(400, 'mode must be "words" or "remake"');
}

export function setVoiceSpeed(n, slug, body) {
  nicheOk(n); assertSlug(slug);
  const raw = body?.speed;
  const speed = raw === null || raw === "" || raw === undefined ? null : Number(raw);
  if (speed !== null && !(Number.isFinite(speed) && speed >= 0.5 && speed <= 2)) throw new HttpError(400, "speed must be 0.5-2 (or empty for the niche's speed)");
  if (speed !== null && readScript(n, slug)?.legacy) throw new HttpError(409, "This video was made before v3.0 and keeps its niche's voice speed.");
  const r = Math.round((speed ?? 0) * 100) / 100;
  const st = updateStatus(n, slug, (st) => {
    if (speed === null) { delete st.voice?.speed; if (st.voice && !Object.keys(st.voice).length) delete st.voice; event(st, "voice speed back to the niche's config speed"); }
    else { (st.voice ??= {}).speed = r; event(st, `voice speed for this video set to ${r} (run voice again)`); }
  });
  return { voice: st.voice ?? null };
}

/** The video's performance record (scripts/results.mjs): made at upload, its date and links kept in step. */
function syncRecord(n, slug, uploaded, fill = null) {
  const rel = resultsRel(n, slug), old = readJsonSafe(rel), fresh = emptyRecord(n, slug, uploaded);
  if (exists(rel) && !old) throw new HttpError(409, `${rel} can't be read; fix the file first`);
  const r = old ?? fresh;
  r.uploaded = fresh.uploaded;
  for (const p of Object.keys(fresh.platforms)) { r.platforms[p] ??= fresh.platforms[p]; r.platforms[p].url = fresh.platforms[p].url; }
  fill?.(r);
  const bad = recordProblems(r);
  if (bad.length) throw new HttpError(400, bad.slice(0, 3).join("; "));
  if (JSON.stringify(r) !== JSON.stringify(readJsonSafe(rel))) saveWithBackup(rel, JSON.stringify(r, null, 2) + "\n");
}

export function addResult(n, slug, body, ctx) {
  nicheOk(n); assertSlug(slug);
  const v = evaluate(n, slug, ctx.jobsFor);
  const st = v.status;
  if (!st.uploaded) throw new HttpError(409, "Mark the video uploaded first.");
  const date = String(body?.date ?? "");
  // a real calendar date (Date.parse accepts 2026-02-31 and rolls it over; the round trip catches it)
  const d = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) throw new HttpError(400, "date as YYYY-MM-DD (a real date)");
  if (date < st.uploaded.date) throw new HttpError(400, `the results date can't be before the upload date (${st.uploaded.date})`);
  if (date > new Date().toISOString().slice(0, 10)) throw new HttpError(400, "the results date can't be in the future");
  const platform = body?.platform;
  if (!["youtube", "instagram"].includes(platform)) throw new HttpError(400, "platform: youtube or instagram");
  const r = { date, platform };
  const int = (k, min = 0) => {
    if (body?.[k] === undefined || body[k] === null || body[k] === "") return;
    const x = Number(body[k]);
    if (!Number.isInteger(x) || x < min) throw new HttpError(400, `${k} must be a whole number${min === 0 ? " of 0 or more" : ""}`);
    r[k] = x;
  };
  int("views");
  if (r.views === undefined) throw new HttpError(400, "views is required");
  if (body?.avgViewPct !== undefined && body.avgViewPct !== null && body.avgViewPct !== "") {
    const x = Number(body.avgViewPct);
    if (!Number.isFinite(x) || x < 0 || x > 1000) throw new HttpError(400, "average viewed % must be 0-1000");
    r.avgViewPct = x;
  }
  int("likes"); int("comments"); int("subsGained", -1e9);
  // v3.0 day-7 log: viewed vs swiped (%), the weakest beat (1-10), and how many days after upload
  if (body?.viewedVsSwipedPct !== undefined && body.viewedVsSwipedPct !== null && body.viewedVsSwipedPct !== "") {
    const x = Number(body.viewedVsSwipedPct);
    if (!Number.isFinite(x) || x < 0 || x > 100) throw new HttpError(400, "viewed vs swiped must be 0-100 %");
    r.viewedVsSwipedPct = x;
  }
  int("weakestBeat", 1);
  if (r.weakestBeat !== undefined && r.weakestBeat > 10) throw new HttpError(400, "the weakest beat is 1-10");
  r.day = Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${st.uploaded.date}T00:00:00Z`)) / 86400000);
  const notes = String(body?.notes ?? "").trim().slice(0, 1000);
  if (notes) r.notes = notes;
  // 48 hours or 7 days (Muse review, 2026-12-29): the same reading also goes into <slug>.results.json
  const num = (x) => (x === undefined || x === null || x === "" ? null : Number(x));
  if (body?.window) {
    if (![...WINDOWS, BASELINE].includes(body.window)) throw new HttpError(400, `window: ${WINDOWS.join(", ")} or ${BASELINE}`);
    r.window = body.window;
    for (const k of ["avgWatchSec", "skipRatePct", "shares", "saves", "follows"]) if (num(body[k]) !== null) r[k] = num(body[k]);
    if (r.skipRatePct === undefined && r.viewedVsSwipedPct !== undefined) r.skipRatePct = Math.round((100 - r.viewedVsSwipedPct) * 10) / 10;
    if (r.follows === undefined && r.subsGained !== undefined) r.follows = r.subsGained;
    syncRecord(n, slug, st.uploaded, (rec) => {
      const slot = (rec.platforms[platform][r.window] ??= emptyWindow());
      slot.date = date;
      for (const k of Object.keys(FIELDS)) if (r[k] !== undefined) slot[k] = r[k];
    });
  }
  r.at = new Date().toISOString();
  (st.results ??= []).push(r);
  event(st, `results recorded: ${platform}${r.window ? ` ${r.window}` : ""} ${date}, ${r.views} views`);
  saveStatus(st);
  return { results: st.results };
}

// ---------- discard a backlog idea ----------
/**
 * Remove one backlog row (an idea not started yet). The topic goes on the file's "Discarded ideas"
 * list, so "Get more ideas" never suggests it again; Studio's backup keeps the old file.
 */
export function discardBacklog(n, body) {
  nicheOk(n);
  const bl = backlog(n);
  if (!bl.path) throw new HttpError(404, "This niche has no backlog.");
  const line = Number(body?.line);
  const card = bl.cards.find((c) => c.line === line);
  // the line number and the topic must both still match, or the file changed since the page loaded
  if (!card || card.topic !== String(body?.topic ?? "")) throw new HttpError(409, "Backlog row not found (the backlog changed). Reload and try again.");
  if (card.started) throw new HttpError(409, `Already started as ${card.started}: it is a video now, not a backlog idea.`);
  const lines = readText(bl.path).split("\n");
  lines.splice(line, 1);
  let at = lines.findIndex((l) => l.trim() === DISCARDED_HEADING);
  if (at < 0) {
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    lines.push("", DISCARDED_HEADING, "Removed in Studio (Discard). \"Get more ideas\" does not suggest these again.", "");
    at = lines.length - 3;
  }
  // after the heading's paragraph: the end of the list that follows it
  let end = at + 1;
  while (end < lines.length && !/^#{1,6}\s/.test(lines[end])) end++;
  while (end > at + 1 && !lines[end - 1].trim()) end--;
  const d = new Date();
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const item = `- ${card.topic}${card.group ? ` (${card.group})` : ""}, discarded ${day}`;
  // a blank line between the heading's note and the first item, so the list stays a list
  lines.splice(end, 0, ...(lines[end - 1].startsWith("- ") ? [item] : ["", item]));
  saveWithBackup(bl.path, lines.join("\n").replace(/\n*$/, "\n"));
  return { discarded: card.topic };
}

// ---------- new idea / start from backlog ----------
export function newIdea(n, body) {
  nicheOk(n);
  assertOpen(n);
  const slug = assertSlug(String(body?.slug ?? ""));
  const rel = ideaRel(n, slug);
  // names are unique across every niche, discarded videos included: art, storyboards and finals are stored by name alone
  const name = nameCheck(slug);
  if (name.taken) throw new HttpError(409, `The name ${slug} is already used by ${name.taken}. Free: ${name.suggest}`);
  const one = (k, max = 500) => text(String(body?.[k] ?? ""), max).replace(/\s+/g, " ").trim();
  const topic = one("topic"), forWho = one("for"), point = one("point");
  if (!topic) throw new HttpError(400, "topic is required");
  const ws = text(String(body?.worksheet ?? ""), 20000).replace(/\s+$/, "");
  const pickOne = (k, allowed) => { const v = one(k).toLowerCase(); if (v && !allowed.includes(v)) throw new HttpError(400, `${k}: ${allowed.join(" or ")}`); return v; };
  const epic = pickOne("epic", EPICS), hookType = pickOne("hookType", HOOK_TYPES);
  if (!epic) throw new HttpError(400, "epic is required: ramayana or mahabharata");
  const md = `- Topic: ${topic}\n- For: ${forWho}\n- One point: ${point}\n- Epic: ${epic}\n${hookType ? `- Hook type: ${hookType}\n` : ""}${ws ? `\n## Worksheet\n${ws}\n` : ""}`;
  // Check the backlog row before writing anything.
  let fromBacklog = null, backlogEdit = null;
  if (body?.backlogLine !== undefined && body?.backlogLine !== null) {
    const bl = backlog(n);
    const card = bl.cards.find((c) => c.line === Number(body.backlogLine));
    if (!card) throw new HttpError(409, "Backlog row not found (the backlog changed). Reload and try again.");
    if (card.started) throw new HttpError(409, `already started as ${card.started}`);
    const lines = readText(bl.path).split("\n");
    const t = parseTables(readText(bl.path)).find((x) => x.lines.includes(card.line));
    const iTopic = t.headers.findIndex((h) => /^topic$/i.test(h));
    const cells = lines[card.line].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    cells[iTopic] = `${cells[iTopic]} → started ${slug}`;
    lines[card.line] = `| ${cells.join(" | ")} |`;
    backlogEdit = { path: bl.path, content: lines.join("\n") };
    fromBacklog = card.topic;
  }
  atomicWrite(rel, md);
  if (backlogEdit) saveWithBackup(backlogEdit.path, backlogEdit.content);
  const st = blank(n, slug, topic.length > 70 ? topic.slice(0, 67) + "..." : topic);
  event(st, fromBacklog ? `started from backlog: ${fromBacklog}` : "new idea");
  saveStatus(st);
  return { slug, idea: rel };
}

export { worksheet };

// ---------- discard a video (owner, 2026-11-30): off the board, its files moved, never deleted ----------
/**
 * Take a video off the board: every file that belongs to it moves to archive/discarded/<niche>/<slug>-<stamp>/
 * (same relative paths, plus manifest.json listing where each came from, so moving them back restores it).
 * Refused while a job runs for it, and for a video with a rendered final (rendered videos are never deleted
 * or moved; use Archive). Shared files (character sheets, sources, the backlog, the credits ledger) stay.
 */
export function discardVideo(n, slug, body, jobsFor = () => ({})) {
  nicheOk(n);
  assertSlug(slug);
  if (body?.confirm !== slug) throw new HttpError(400, "confirm with the video's slug");
  const { slugsIn } = boardMod;
  if (!slugsIn(n).includes(slug)) throw new HttpError(404, `no video ${slug} in ${n}`);
  if (jobsFor(slug)?.running) throw new HttpError(409, "A job is running for this video. Wait for it or cancel it first.");
  if (finalFor(slug)) throw new HttpError(409, "This video has a rendered final in FinalCut/: it is kept. Use Archive (on its Overview tab) to hide it from the board.");
  const pick = (dir, test) => listDir(dir, () => true).filter(test).map((f) => `${dir}/${f}`);
  const moving = [
    ...pick(`ideas/${n}`, (f) => f.startsWith(`${slug}.`)),
    ...pick("storyboards", (f) => f.startsWith(`${slug}.`)),
    ...pick("out", (f) => f.startsWith(`${slug}-preview`) || f.startsWith(`${slug}-animatic`) || f.startsWith(`.${slug}-`)),
    ...[`art/videos/${slug}`, `renderer/public/assets/${slug}`, `archive/renderer-assets/${slug}`, `ui/state/fill-keep/${slug}.json`].filter((p) => exists(p)),
  ];
  if (!moving.length) throw new HttpError(404, "Nothing to discard: no files for this video.");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dest = `archive/discarded/${n}/${slug}-${stamp}`;
  const moved = [];
  // Folders move file by file, then the emptied folders are removed: on Windows a folder that Studio's own
  // file watcher (or Explorer) is watching cannot be renamed as a whole (EPERM), but its files can.
  const moveFile = (from, to) => { mkdirSync(dirname(abs(to)), { recursive: true }); renameSync(abs(from), abs(to)); };
  const moveTree = (from, to) => {
    if (!statSync(abs(from)).isDirectory()) return moveFile(from, to);
    for (const e of readdirSync(abs(from), { withFileTypes: true })) moveTree(`${from}/${e.name}`, `${to}/${e.name}`);
    mkdirSync(abs(to), { recursive: true });
    try { rmdirSync(abs(from)); } catch { /* still watched: an empty folder stays behind, harmless */ }
  };
  for (const rel of moving) {
    moveTree(rel, `${dest}/${rel}`);
    moved.push(rel);
  }
  atomicWrite(`${dest}/manifest.json`, JSON.stringify({
    discardedAt: new Date().toISOString(), niche: n, slug, by: "owner (Studio board)",
    restore: "Move each file or folder under this folder back to the same path in the project (manifest.moved).",
    moved,
  }, null, 2) + "\n");
  return { discarded: slug, to: dest, moved };
}
