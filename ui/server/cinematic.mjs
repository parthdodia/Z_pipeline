// The cinematic niche in Studio (format.style "cinematic"; owner, 2026-12-26; docs/prd-cinematic-niche.md): its stages,
// gates and page data. No narration: a shot sheet (gate 1), music and boards (gate 2), clips (gate 3), a preview cut to
// the music (gate 4), the upload kit (gate 5). Narrated videos never pass through this file.
import { createHash } from "node:crypto";
import { HttpError, assertSlug } from "./security.mjs";
import {
  exists, abs, listDir, readJsonSafe, readText, niche, mtime, fileHash, finalFor, readCommentOptions, saveWithBackup, ideaRel, dossierRel, readDossier,
} from "./files.mjs";
import { loadStatus, saveStatus, backfill, updateStatus, event, now } from "./status.mjs";
import { elevenBudgetFor } from "./credits.mjs";
import { isCinematic, shotsRel, shotsHash, shotProblems, estimate, lengthOf, isRap, songHash, timingHash, prologueText, prologueGuess } from "../../scripts/cinematic/lib.mjs";

export { shotsRel };
export const isCine = (n) => isCinematic(niche(n)?.cfg);
/** The niche of a cinematic video, found by its shot sheet or idea file. */
export const cutRel = (slug) => `art/videos/${slug}/cut.json`;
const day = (iso) => (iso ? iso.slice(0, 10) : "");
const S = (state, detail, extra = {}) => ({ state, detail, ...extra });

export const readShots = (n, slug) => readJsonSafe(shotsRel(n, slug));

/** The newest version of a file: C1.png, C1-v2.png, ... (panels) or c1.mp4, c1-v2.mp4, ... (clips). */
function newest(dir, id, ext) {
  const re = new RegExp(`^${id}(?:-v(\\d+))?\\.${ext}$`, "i");
  const hit = listDir(dir, (d) => d.isFile()).map((f) => [f, f.match(re)]).filter(([, m]) => m).sort((a, b) => Number(a[1][1] ?? 1) - Number(b[1][1] ?? 1)).at(-1)?.[0];
  return hit ? { file: hit, path: `${dir}/${hit}`, mtime: mtime(`${dir}/${hit}`) } : null;
}
export const panelOf = (slug, id) => newest(`art/videos/${slug}/panels`, id, "png");
export const clipOf = (slug, id) => newest(`art/videos/${slug}/clips`, id, "mp4");
/** The clips the owner keeps as their painting (cut.json "stills"; owner, 2026-12-29; PRD L21): no video is made for them. */
export const stillsOf = (slug, cut = readJsonSafe(cutRel(slug))) => new Set(Array.isArray(cut?.stills) ? cut.stills : []);
/** What a clip shows in the reel: its video, or its panel when it is kept as a painting. */
export const pictureOf = (slug, id, stills = stillsOf(slug)) => (stills.has(id) ? panelOf(slug, id) : clipOf(slug, id));

/** The music edits, and which of them fit the shot sheet's parts as it is now. */
export function musicEdits(slug, doc) {
  const dir = `art/videos/${slug}/music`;
  const want = JSON.stringify((doc?.parts ?? []).map((p) => [p.id, p.from, p.to]));
  return listDir(dir, (d) => d.isFile()).filter((f) => /^edit-\d+\.wav$/.test(f)).map((f) => {
    const m = readJsonSafe(`${dir}/${f.replace(/\.wav$/, ".json")}`) ?? {};
    return { file: f, n: Number(f.match(/\d+/)[0]), path: `${dir}/${f}`, mtime: mtime(`${dir}/${f}`), current: !isRap(doc) && JSON.stringify((m.parts ?? []).map((p) => [p.id, p.from, p.to])) === want,
      take: m.take ?? null, takeBpm: m.takeBpm ?? null, dropJumpDb: m.dropJumpDb ?? null, breathDb: m.breathDb ?? null, clearDrop: m.clearDrop ?? null, clearBreath: m.clearBreath ?? null, warnings: m.warnings ?? [] };
  }).sort((a, b) => a.n - b.n).map((e) => ({ ...e, tag: String(e.n) })).concat(raps(slug, doc));
}
/** Rap versions (rap-N.wav; owner, 2026-12-28): each brings its own shot times (rap-N.json "timeline") and caption words ("words"). */
function raps(slug, doc) {
  const dir = `art/videos/${slug}/music`, ids = new Set((doc?.clips ?? []).map((c) => c.id));
  return listDir(dir, (d) => d.isFile()).filter((f) => /^rap-\d+\.wav$/.test(f)).map((f) => {
    const m = readJsonSafe(`${dir}/${f.replace(/\.wav$/, ".json")}`) ?? {}, shots = m.timeline?.shots ?? [];
    const n = Number(f.match(/\d+/)[0]);
    return { file: f, n, tag: `rap-${n}`, rap: true, path: `${dir}/${f}`, mtime: mtime(`${dir}/${f}`), current: shots.length > 0 && (m.words ?? []).length > 0 && shots.every((s) => ids.has(s.clip)) && (!isRap(doc) || (m.song === songHash(doc) && m.timing === timingHash(doc))),
      otherLyrics: isRap(doc) && m.song !== songHash(doc), missing: m.missing ?? [], unheard: m.captionTiming === "beat-grid", style: m.style ?? null, beat: m.beat ?? null,
      seconds: m.timeline?.seconds ?? null, note: m.note ?? null, dropJumpDb: m.dropJumpDb ?? null, clearDrop: m.clearDrop ?? null, clearBreath: null, warnings: m.warnings ?? [] };
  }).sort((a, b) => a.n - b.n);
}
/** The beats raps were made on (beat-N.mp3; PRD L17), each with the raps that use it. */
export function beats(slug, doc) {
  const dir = `art/videos/${slug}/music`, made = raps(slug, doc);
  return listDir(dir, (d) => d.isFile()).filter((f) => /^beat-\d+\.mp3$/.test(f)).map((f) => ({
    file: f, n: Number(f.match(/\d+/)[0]), path: `${dir}/${f}`, mtime: mtime(`${dir}/${f}`), seconds: readJsonSafe(`${dir}/${f.replace(/\.mp3$/, ".json")}`)?.durationSec ?? null,
    raps: made.filter((e) => e.beat === f).map((e) => e.tag) })).sort((a, b) => a.n - b.n);
}
/** Recordings of the spoken prologue (voice/prologue-N.wav; PRD L15); current = it says the shot sheet's words. */
export function prologues(slug, doc) {
  const dir = `art/videos/${slug}/voice`, want = prologueText(doc);
  return listDir(dir, (d) => d.isFile()).filter((f) => /^prologue-\d+\.wav$/.test(f)).map((f) => {
    const js = `${dir}/${f.replace(/\.wav$/, ".json")}`, m = readJsonSafe(js) ?? {};
    return { file: f, n: Number(f.match(/\d+/)[0]), path: `${dir}/${f}`, json: js, mtime: mtime(`${dir}/${f}`), text: m.text ?? null, seconds: m.seconds ?? null, voiceEnd: m.voiceEnd ?? null,
      current: !!want && m.text === want && (m.words ?? []).length > 0 && m.seconds > 0, warnings: m.warnings ?? [] };
  }).sort((a, b) => a.n - b.n);
}
/** The recording in use: the owner's pick, else the newest one of these words (as scripts/cinematic/assemble.py picks it). */
export function prologueInUse(slug, doc, cut) {
  const l = prologues(slug, doc).filter((p) => p.current);
  return l.find((p) => p.file === cut?.prologue) ?? l.at(-1) ?? null;
}
const out = (slug, f) => { const p = `out/${slug}-${f}.mp4`; return exists(p) ? { path: p, mtime: mtime(p) } : null; };

/**
 * What the preview was cut from: any change to it clears gate 4. Choosing the frame clears the approval too, but both
 * frames are in every preview, so it needs no new render (cut.json "changed": when the music or a shot start changed).
 */
function cutState(n, slug, doc) {
  const cut = readJsonSafe(cutRel(slug)) ?? {};
  const stills = stillsOf(slug, cut), clips = (doc?.clips ?? []).map((c) => pictureOf(slug, c.id, stills));
  const music = cut.music ? `art/videos/${slug}/music/${cut.music}` : null;
  const rap = /^rap-\d+\.wav$/.test(cut.music ?? "") ? music.replace(/\.wav$/, ".json") : null; // its shot times and caption words
  const text = rap ? niche(n).cfg.format.cinematic.rap?.text ?? null : null; // the colours of those words
  const pro = rap && prologueText(doc) ? prologueInUse(slug, doc, cut) : null;
  const inputs = [shotsRel(n, slug), music, rap, pro?.path, pro?.json, ...clips.map((c) => c?.path)].filter((f) => f && exists(f));
  const key = JSON.stringify([doc ? shotsHash(doc) : null, cut.music ?? null, cut.starts ?? {}, cut.frame ?? null, clips.map((c) => c && [c.file, Math.round(c.mtime)]), ...(rap ? [Math.round(mtime(rap)), text] : []), ...(pro ? [pro.file, Math.round(pro.mtime)] : [])]);
  return { cut, music, newestInput: Math.max(0, Date.parse(cut.changed ?? 0) || 0, Date.parse(text?.changed ?? 0) || 0, ...inputs.map(mtime)), frameAt: Date.parse(cut.frameAt ?? 0) || 0, hash: "sha1:" + createHash("sha1").update(key).digest("hex") };
}

// the shot sheet's checks read the source library: cached until the sheet, the fact sheet or the config changes
const problemCache = new Map();
export function problemsOf(n, slug, doc) {
  const key = [shotsRel(n, slug), dossierRel(n, slug), `niches/${n}/config.json`].map(mtime).join("|");
  let hit = problemCache.get(`${n}/${slug}`);
  if (!hit || hit.key !== key) {
    let r;
    try { r = shotProblems(doc, niche(n).cfg, { dossierPath: abs(dossierRel(n, slug)) }); } catch (e) { r = { errors: [`the shot sheet can't be checked: ${e.message}`], warnings: [], info: null }; }
    problemCache.set(`${n}/${slug}`, (hit = { key, r }));
  }
  return hit.r;
}

const LABELS = { script: "Shot sheet", storyboard: "Music", art: "Boards", clips: "Clips" };
const NEXT = {
  sources: () => "research", script: (s) => (s.state === "todo" ? "draft" : "approve-script"), storyboard: (s) => s.next ?? "make-music",
  art: (s) => (s.state === "todo" ? "paint" : "approve-scenes"), clips: (s) => (s.state === "todo" ? "make-clips" : "approve-clips"),
  preview: (s) => (s.state === "needs-you" ? "approve-preview" : "render-preview"), final: () => "render-final",
  kit: (s) => (s.state === "needs-you" ? "approve-kit" : "make-kit"), uploaded: () => "publish",
};

/** Evaluate one cinematic video: the same shape as board.mjs evaluate(). */
export function evaluateCine(n, slug, jobsFor, STAGES) {
  const info = niche(n);
  const doc = readShots(n, slug);
  let ds = null;
  try { ds = exists(dossierRel(n, slug)) ? readDossier(n, slug) : null; } catch { /* unreadable: shown as missing */ }
  const topic = exists(ideaRel(n, slug)) ? readText(ideaRel(n, slug)) : "";
  const title = doc?.title || topic.match(/^#\s+(.+)$/m)?.[1] || topic.match(/^-\s*Topic:\s*(.+)$/m)?.[1]?.slice(0, 70) || slug;
  let st = loadStatus(n, slug) ?? backfill(n, slug, title);
  if (doc?.title && st.title !== doc.title) { st.title = doc.title; st = saveStatus(st); }
  const g = st.gates, stages = {};
  const hash = doc ? shotsHash(doc) : null;

  stages.idea = topic ? S("done", "Idea file written") : S("done", "No idea file");
  const sourcesOk = !!ds;
  stages.sources = ds ? S("done", `Fact sheet: ${ds.sources.length} source${ds.sources.length === 1 ? "" : "s"}`) : S("todo", "Research the deed: the 1-page fact sheet (Fact sheet card, Claude).");

  // gate 1: the shot sheet
  let scriptOk = false;
  const basisOk = !ds || !g.script?.basis || g.script.basis === ds.hash;
  if (!doc) stages.script = ds ? S("todo", "No shot sheet yet. Write it from the fact sheet (Shot sheet card, Claude).") : S("waiting", "Waits for the fact sheet.");
  else if (g.script?.hash === hash && basisOk) { scriptOk = true; stages.script = S("done", `Approved ${day(g.script.approvedAt)}`); }
  else if (g.script?.hash === hash) stages.script = S("needs-you", "The fact sheet changed after the shot sheet was approved. Check it and approve again.", { stale: true });
  else if (g.script) stages.script = S("needs-you", "The shot sheet changed after approval. Review and approve again.", { stale: true });
  else stages.script = S("needs-you", isRap(doc) ? "Gate 1: read the lyrics, the shots and what was left out, then approve." : "Gate 1: read the shots, the text cards and what was left out, then approve.");
  stages.names = S("skipped", "No narration, so no names to check");

  // the music (automatic checks; the pick is part of gate 2)
  const edits = doc ? musicEdits(slug, doc) : [];
  const fits = edits.filter((e) => e.current);
  const weak = fits.length && !fits.some((e) => e.rap || (e.clearDrop && e.clearBreath));
  const rapSheet = isRap(doc);
  const wantsPrologue = !!prologueText(doc), prologue = wantsPrologue ? prologueInUse(slug, doc, readJsonSafe(cutRel(slug))) : null;
  if (rapSheet && fits.length && scriptOk && wantsPrologue && !prologue) stages.storyboard = S("todo", "The rap is there. Record the prologue (Music and boards card).", { next: "record-prologue" });
  else if (rapSheet && fits.length) stages.storyboard = S("done", `${fits.length} rap${fits.length === 1 ? "" : "s"}${fits.every((e) => e.missing.length) ? "; lines are missing (Music and boards card)" : ""}; you pick one at gate 2`);
  else if (rapSheet && scriptOk) stages.storyboard = edits.some((e) => e.rap && !e.otherLyrics) ? S("todo", "The shots changed: set the rap's shot times again (Music and boards card, no credits).") : S("todo", "Make the rap: it comes before the pictures (Music and boards card).");
  else if (fits.length) stages.storyboard = S("done", `${fits.length} music track${fits.length === 1 ? "" : "s"}${weak ? "; none has both a clear drop and a clear breath" : ""}; you pick one at gate 2`);
  else if (!scriptOk) stages.storyboard = S("waiting", "Waits for the shot sheet.");
  else if (edits.length) stages.storyboard = S("todo", "The shot times changed: edit the music again (Music and boards card, no credits).");
  else stages.storyboard = S("todo", "Make the music: the picture is cut to it (Music and boards card).");

  // gate 2: the boards, the music pick, the slideshow
  const state = cutState(n, slug, doc);
  const panels = (doc?.clips ?? []).map((c) => panelOf(slug, c.id));
  const noPanel = (doc?.clips ?? []).filter((_, i) => !panels[i]).map((c) => c.id);
  const picked = fits.find((e) => e.file === state.cut.music) ?? null;
  let scenesOk = false;
  if (!scriptOk) stages.art = S("waiting", "Waits for the shot sheet.");
  else if (rapSheet && !fits.length) stages.art = S("waiting", "Waits for the rap: the song comes before the pictures.");
  else if (noPanel.length) stages.art = S("todo", `Paint the boards: ${noPanel.length} of ${panels.length} panels to make.`);
  else if (g.scenes?.approvedAt) {
    const same = JSON.stringify(g.scenes.files ?? []) === JSON.stringify(panels.map((p) => p.file));
    if (same && picked) { scenesOk = true; stages.art = S("done", `Approved ${day(g.scenes.approvedAt)}`); }
    else stages.art = S("needs-you", same ? "The music changed after approval. Pick an edit and approve again." : "A panel changed after approval. Look again and approve.", { stale: true });
  } else stages.art = S("needs-you", "Gate 2: look at the panels in order, watch the slideshow, pick the music, then approve.");

  // gate 3: the clips
  const stills = stillsOf(slug, state.cut), clips = (doc?.clips ?? []).map((c) => pictureOf(slug, c.id, stills));
  const kept = (doc?.clips ?? []).filter((c) => stills.has(c.id)).length;
  const noClip = (doc?.clips ?? []).filter((_, i) => !clips[i]).map((c) => c.id);
  let clipsOk = false;
  if (!scenesOk) stages.clips = S("waiting", "Waits for the boards and the music.");
  else if (noClip.length) stages.clips = S("todo", `Make the clips: ${noClip.length} of ${clips.length - kept} to make${kept ? `; ${kept} stay paintings` : ""}.`);
  else if (g.clips?.approvedAt && JSON.stringify(g.clips.files ?? []) === JSON.stringify(clips.map((c) => c.file))) { clipsOk = true; stages.clips = S("done", `Approved ${day(g.clips.approvedAt)}`); }
  else stages.clips = S("needs-you", g.clips?.approvedAt ? "A clip changed after approval. Look again and approve." : "Gate 3: watch every clip; remake a bad one on its own; then approve.", g.clips?.approvedAt ? { stale: true } : {});
  stages.fill = S("skipped", "The shot sheet is the storyboard");
  stages.voice = S("skipped", "No narration; the music was made first");

  // gate 4: the preview
  let previewOk = false;
  const pv = out(slug, "preview");
  if (!pv) stages.preview = S(clipsOk ? "todo" : "waiting", clipsOk ? "Render the preview." : "Waits for the clips.");
  else if (g.preview?.approvedAt && g.preview.hash === state.hash) { previewOk = true; stages.preview = S("done", `Approved ${day(g.preview.approvedAt)}`); }
  else if (pv.mtime < state.newestInput || !clipsOk) stages.preview = S("stale", clipsOk ? "The preview is older than its clips, music or text colours. Render it again." : "The clips need your approval first.");
  else stages.preview = S("needs-you", "Gate 4: watch the preview at full size, on a phone too, then approve.");

  // final, kit, uploaded: as for every video
  const fin = finalFor(slug), last = fin?.versions?.at(-1) ?? null;
  let finalOk = false, kitOk = false;
  if (!last) stages.final = S(previewOk ? "todo" : "waiting", "Render the final after the preview is approved.");
  else if (last.mtime < Math.max(state.newestInput, state.frameAt)) stages.final = S("stale", `${last.file} is older than the clips, the music, the text colours or the frame you chose. Approve the new preview, then render a new final.`);
  else { finalOk = true; stages.final = S("done", `${last.file} in ${fin.folder}`); }
  const kitTime = fin?.details ? Math.max(...[fin.details, ...fin.thumbs].map(mtime)) : 0;
  if (g.kit?.forced && fin?.details && kitTime <= Date.parse(g.kit.approvedAt) + 2000) { kitOk = true; stages.kit = S("done", `Force approved ${day(g.kit.approvedAt)}`); }
  else if (!fin?.details || fin.thumbs.length !== 2) stages.kit = S(finalOk ? "todo" : "waiting", "Make the upload kit (Final Kit card, Claude).");
  else if (!finalOk) stages.kit = S("stale", "Made for an older final.");
  else if (g.kit?.approvedAt && kitTime <= Date.parse(g.kit.approvedAt) + 2000) { kitOk = true; stages.kit = S("done", `Approved ${day(g.kit.approvedAt)}`); }
  else if (g.kit?.approvedAt) stages.kit = S("needs-you", "Kit files changed since approval. Check and approve again.", { stale: true });
  else stages.kit = S("needs-you", `Gate 5: ${readCommentOptions(slug) && !readCommentOptions(slug).chosen ? "pick the first comment, " : ""}check the title, description, tags, caption and thumbnails, then approve.`);
  if (st.uploaded) stages.uploaded = S("done", `Uploaded ${st.uploaded.date}`);
  else stages.uploaded = kitOk ? S("needs-you", "Ready. Publish to YouTube and Instagram here (or by hand), then mark it uploaded.") : S("waiting", "Not uploaded");

  const list = STAGES.map((s) => ({ ...s, label: LABELS[s.key] ?? s.label, ...stages[s.key] }));
  const first = list.find((s) => s.state !== "done" && s.state !== "skipped");
  const jobs = jobsFor(slug);
  return {
    slug, niche: n, title: st.title || title, archived: !!st.archived, color: info.color, cinematic: true,
    column: !first ? "uploaded" : first.key === "uploaded" ? "final" : first.column, stages: list, legacy: false,
    next: first ? `${first.label}: ${first.detail}` : "Done",
    nextStage: first?.key ?? null, nextAction: first && first.state !== "waiting" ? NEXT[first.key]?.(first) ?? null : null,
    needsYou: list.filter((s) => s.state === "needs-you").length,
    outOfDate: list.filter((s) => s.state === "stale" || s.stale).length,
    running: !!jobs.running, failed: jobs.failed ?? null,
    thumb: panels.find(Boolean)?.path ?? null,
    lengthSec: doc ? (picked?.seconds ?? lengthOf(doc)) + (!wantsPrologue || (picked && !picked.rap) ? 0 : prologue?.seconds ?? prologueGuess(doc, info.cfg.format.cinematic)) : null, lengthIsEstimate: false,
    ok: { sourcesOk, scriptOk, namesOk: true, artOk: scenesOk, scenesOk, clipsOk, sbOk: !!fits.length, fillOk: clipsOk, voiceOk: true, previewOk, finalOk, kitOk },
    hashes: { sources: ds?.hash ?? null, script: hash, storyboard: null, voiced: null },
    status: st,
  };
}

export const rapStyles = (n) => readJsonSafe(`niches/${n}/rap-styles.json`);
function rapInfo(n, C) {
  const s = rapStyles(n);
  return { styles: Object.entries(s?.styles ?? {}).map(([id, x]) => ({ id, label: x.label })), style: s?.default ?? null, maxSpeed: C.rap.maxSpeed };
}

/** What the cinematic video page shows. */
export function cineDetails(n, slug) {
  const C = niche(n).cfg?.format?.cinematic, doc = readShots(n, slug);
  if (!C) return null;
  const state = cutState(n, slug, doc);
  const boards = [...new Set((doc?.clips ?? []).map((c) => c.board))].sort((a, b) => a - b);
  const prompts = readJsonSafe(`art/videos/${slug}/prompts/clips.json`);
  return {
    cfg: C, path: exists(shotsRel(n, slug)) ? shotsRel(n, slug) : null, doc,
    problems: doc ? problemsOf(n, slug, doc) : null,
    cut: { music: null, frame: C.frame, starts: {}, ...state.cut },
    edits: doc ? musicEdits(slug, doc) : [],
    beats: isRap(doc) ? beats(slug, doc) : [],
    prologue: doc && isRap(doc) && C.rap.prologue ? { ...(doc.prologue ?? {}), words: C.rap.prologue.words, credits: C.rap.prologue.credits, takes: prologues(slug, doc), inUse: prologueInUse(slug, doc, state.cut)?.file ?? null, voice: niche(n).cfg.tts?.voiceName ?? null } : null,
    boards: boards.map((b) => ({ n: b, clips: doc.clips.filter((c) => c.board === b).map((c) => c.id) })),
    clips: (doc?.clips ?? []).map((c) => ({ ...c, panelFile: panelOf(slug, c.id), clipFile: clipOf(slug, c.id), oldClip: (clipOf(slug, c.id)?.mtime ?? Infinity) < (panelOf(slug, c.id)?.mtime ?? 0), still: stillsOf(slug, state.cut).has(c.id), shots: doc.shots.filter((s) => s.clip === c.id).map((s) => s.n),
      credits: C.credits[c.mode] ?? C.credits.element2video, prompt: (prompts?.clips ?? []).find((p) => p.id === c.id)?.prompt ?? null })),
    animatics: [{ edit: null, ...out(slug, "animatic") }, ...(doc ? musicEdits(slug, doc) : []).map((e) => ({ edit: e.file, ...out(slug, `animatic-${e.tag}`) }))].filter((a) => a.path),
    preview: out(slug, "preview"), previewSquare: out(slug, "preview-square"),
    rap: isRap(doc) ? rapInfo(n, C) : null,
    eleven: isRap(doc) ? elevenBudgetFor(slug, C.rap?.elevenBudget) : null,
    costs: doc && isRap(doc) ? { ...estimate(doc, C, stillsOf(slug, state.cut)), musicTakes: 1, music: C.rap.creditsPerTake, ending: C.rap.endingCredits } : doc ? { ...estimate(doc, C, stillsOf(slug, state.cut)), musicTakes: C.music.takes, music: C.music.takes * C.music.creditsPerTake } : null,
  };
}

/** The owner's choices for the cut: the music edit, the frame, where a clip starts. */
export function saveCut(n, slug, body, jobsFor = () => ({})) {
  assertSlug(slug);
  if (!isCine(n)) throw new HttpError(404, "not a cinematic video");
  if (jobsFor(slug).running) throw new HttpError(409, "A job is running for this video; change this when it is done.");
  const doc = readShots(n, slug);
  if (!doc) throw new HttpError(409, "No shot sheet yet.");
  const cut = readJsonSafe(cutRel(slug)) ?? {}, said = [];
  if ("music" in body) {
    const e = musicEdits(slug, doc).find((x) => x.file === body.music);
    if (!e) throw new HttpError(404, "no such music edit");
    if (!e.current) throw new HttpError(409, "This edit was made for older shot times. Edit the music again first.");
    cut.music = e.file; said.push(`music: ${e.file}`);
  }
  if ("prologue" in body) {
    if (!prologues(slug, doc).some((p) => p.file === body.prologue && p.current)) throw new HttpError(404, "no such recording of this prologue");
    cut.prologue = body.prologue; said.push(`prologue: ${body.prologue}`);
  }
  if ("frame" in body) {
    if (!["full", "square-framed"].includes(body.frame)) throw new HttpError(400, "frame: full or square-framed");
    cut.frame = body.frame; said.push(`frame: ${body.frame}`);
  }
  if ("still" in body) {
    const c = doc.clips.find((x) => x.id === body.clip);
    if (!c) throw new HttpError(404, "no such clip");
    if (body.still && !panelOf(slug, c.id)) throw new HttpError(409, `${c.id} has no painting yet.`);
    const keep = stillsOf(slug, cut);
    if (body.still) keep.add(c.id); else keep.delete(c.id);
    cut.stills = doc.clips.map((x) => x.id).filter((id) => keep.has(id));
    said.push(`${c.id}: ${body.still ? "kept as a painting" : "a clip"}`);
  }
  if ("shot" in body) {
    const s = doc.shots.find((x) => x.n === Number(body.shot));
    if (!s) throw new HttpError(404, "no such shot");
    cut.starts ??= {};
    if (body.start == null || body.start === "") { delete cut.starts[s.n]; said.push(`shot ${s.n}: automatic start`); }
    else {
      const t = Number(body.start);
      if (!(t >= 0 && t <= 15)) throw new HttpError(400, "start: seconds into the clip");
      cut.starts[s.n] = Math.round(t * 100) / 100; said.push(`shot ${s.n} starts ${cut.starts[s.n]} s into its clip`);
    }
  }
  if (!said.length) throw new HttpError(400, "nothing to change");
  if ("music" in body || "shot" in body || "still" in body || "prologue" in body) cut.changed = now();
  if ("frame" in body) cut.frameAt = now();
  saveWithBackup(cutRel(slug), JSON.stringify(cut, null, 2) + "\n");
  updateStatus(n, slug, (st) => event(st, `cut: ${said.join("; ")}`));
  return { cut };
}

/** The owner writes, changes or removes the prologue in the shot sheet (PRD L15). The sheet needs gate 1 again. */
export function savePrologue(n, slug, body, jobsFor = () => ({})) {
  assertSlug(slug);
  if (!isCine(n)) throw new HttpError(404, "not a cinematic video");
  if (jobsFor(slug).running) throw new HttpError(409, "A job is running for this video; change this when it is done.");
  const doc = readShots(n, slug);
  if (!isRap(doc)) throw new HttpError(409, "Only a rap reel has a prologue.");
  const text = String(body?.text ?? "").replace(/\s+/g, " ").trim(), before = JSON.stringify(doc.prologue ?? null);
  if (text.length > 400) throw new HttpError(400, "The prologue is too long.");
  if (!text) delete doc.prologue;
  else {
    const facts = String(body.facts ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    if (!doc.clips.some((c) => c.id === body.clip)) throw new HttpError(400, "Pick the picture shown under the prologue.");
    if (!facts.length) throw new HttpError(400, "Give the verse it comes from, like S1 2.64.30.");
    doc.prologue = { text, facts, clip: body.clip };
  }
  if (JSON.stringify(doc.prologue ?? null) === before) throw new HttpError(400, "nothing to change");
  saveWithBackup(shotsRel(n, slug), JSON.stringify(doc, null, 2) + "\n");
  updateStatus(n, slug, (st) => event(st, text ? `prologue: ${text}` : "prologue removed"));
  return { prologue: doc.prologue ?? null };
}

/** The five gates of a cinematic video. Returns null for the actions every video shares (notes, kit, archive). */
export function cineGate(n, slug, which, body, v, { fail, check, force, forcedEvent, enqueue, ctx }) {
  const action = String(body?.action ?? "approve"), st = v.status, doc = readShots(n, slug);
  const mark = force ? { forced: true } : {};
  if (["script", "scenes", "clips"].includes(which) && action === "clear") {
    delete st.gates[which];
    event(st, `gate cleared: ${which === "script" ? "shot sheet" : which === "scenes" ? "boards and music" : "clips"}`);
    return saveStatus(st);
  }
  if (which === "script") {
    if (action !== "approve") fail("unknown action");
    if (!doc) fail("No shot sheet to approve.");
    const r = problemsOf(n, slug, doc);
    check(r.errors.length, `The shot sheet has ${r.errors.length} problem${r.errors.length === 1 ? "" : "s"}: ${r.errors.slice(0, 3).join("; ")}`);
    check(r.hook?.length, `Hook gate: ${r.hook?.join("; ")}`); // flags only; the owner may force past them
    st.gates.script = { approvedAt: now(), hash: shotsHash(doc), ...(v.hashes.sources ? { basis: v.hashes.sources } : {}), ...mark };
    event(st, forcedEvent("gate 1: shot sheet approved"));
    return saveStatus(st);
  }
  if (which === "scenes") {
    if (action !== "approve") fail("unknown action");
    if (!v.ok.scriptOk) fail("Approve the shot sheet first (gate 1).");
    const panels = doc.clips.map((c) => panelOf(slug, c.id));
    if (panels.some((p) => !p)) fail("Some panels are not painted yet.");
    const e = musicEdits(slug, doc).find((x) => x.file === readJsonSafe(cutRel(slug))?.music);
    if (!e?.current) fail("Pick one of the music edits first.");
    check(!e.rap && (!e.clearDrop || !e.clearBreath), `The music you picked has ${!e.clearDrop ? "no clear drop" : "no clear breath"}.`);
    check(e.missing?.length, `${e.file} skips line ${e.missing?.join(", ")} of the lyrics: make the ending, or another take.`);
    const pro = e.rap && prologueText(doc) ? prologueInUse(slug, doc, readJsonSafe(cutRel(slug))) : null;
    check(e.rap && prologueText(doc) && !pro, "The shot sheet has a prologue and it is not recorded yet.");
    const an = out(slug, `animatic-${e.tag}`);
    check(!an || an.mtime < Math.max(e.mtime, pro?.mtime ?? 0, mtime(shotsRel(n, slug)), ...panels.map((p) => p.mtime)), "Watch the slideshow with this music first (it is missing or older than the panels).");
    st.gates.scenes = { approvedAt: now(), files: panels.map((p) => p.file), ...mark };
    event(st, forcedEvent(`gate 2: ${panels.length} panels and ${e.file} approved`));
    return saveStatus(st);
  }
  if (which === "clips") {
    if (action !== "approve") fail("unknown action");
    if (!v.ok.scenesOk) fail("Approve the boards and the music first (gate 2).");
    const stills = stillsOf(slug), clips = doc.clips.map((c) => pictureOf(slug, c.id, stills));
    const kept = doc.clips.filter((c) => stills.has(c.id)).length;
    if (clips.some((c) => !c)) fail("Some clips are not made yet.");
    st.gates.clips = { approvedAt: now(), files: clips.map((c) => c.file), ...mark };
    event(st, forcedEvent(`gate 3: ${clips.length - kept} clips${kept ? ` and ${kept} paintings` : ""} approved; rendering the preview`));
    const saved = saveStatus(st);
    try { enqueue("cine-preview", { niche: n, slug }, ctx); } catch (e) { if (!/^Already/.test(e.message)) console.error("preview after clips:", e.message); }
    return saved;
  }
  if (which === "preview" && action === "approve") {
    const pv = out(slug, "preview"), state = cutState(n, slug, doc);
    if (!pv) fail("Render the preview first: there is nothing to approve yet.");
    check(!v.ok.clipsOk, "The clips are not approved.");
    check(pv.mtime < state.newestInput, "The preview is older than its clips or music; render it again.");
    st.gates.preview = { notes: st.gates.preview?.notes ?? [], approvedAt: now(), hash: state.hash, ...mark };
    event(st, forcedEvent(`gate 4: preview approved (${readJsonSafe(cutRel(slug))?.frame ?? niche(n).cfg.format.cinematic.frame})`));
    return saveStatus(st);
  }
  if (["length", "music", "sources", "storyboard", "art", "names"].includes(which)) fail("This step does not exist for a cinematic video.");
  return null;
}

/** After a job: the free steps that follow by themselves (slideshows after the music or the boards). */
export function afterCine(job, ctx, enqueue) {
  const a = job.args ?? {};
  const n = a.niche ?? job.niche, slug = a.slug ?? job.slug;
  if (job.state !== "ok" || !n || !slug || !isCine(n)) return;
  const music = (job.command === "claude" && a.stage === "music") || job.command === "cine-music";
  const boards = job.command === "claude" && a.stage === "art" && ["boards", "panel"].includes(a.part);
  if (!music && !boards) return;
  const all = musicEdits(slug, readShots(n, slug)).filter((e) => e.current), edits = all.filter((e) => !e.rap);
  const rapSheet = isRap(readShots(n, slug));
  const show = [...edits.slice(-4), ...(boards || rapSheet ? all.filter((e) => e.rap).slice(-4) : [])];
  for (const e of show.length ? show : [null]) {
    try { enqueue("cine-animatic", { niche: n, slug, ...(e ? { music: e.file } : {}) }, ctx); } catch (x) { if (!/^Already/.test(x.message)) console.error("slideshow:", x.message); }
  }
  if (music && a.prologue) updateStatus(n, slug, (st) => event(st, `prologue recorded: ${prologueInUse(slug, readShots(n, slug), null)?.file ?? "no usable recording"}`, "studio"));
  else if (music && rapSheet) updateStatus(n, slug, (st) => event(st, all.length ? `rap timed to the shot sheet: ${all.map((e) => `${e.file}${e.missing.length ? ` (skips line ${e.missing.join(", ")})` : ""}`).join(", ")}` : "the music run made no usable rap", "studio"));
  else if (music) updateStatus(n, slug, (st) => event(st, edits.length ? `music edited to the shot sheet: ${edits.map((e) => `${e.file}${e.clearDrop && e.clearBreath ? "" : " (weak drop or breath)"}`).join(", ")}` : "the music run made no usable edit", "studio"));
}
