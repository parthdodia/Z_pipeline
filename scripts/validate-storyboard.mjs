// Usage: node scripts/validate-storyboard.mjs <storyboard.json> [--script <path>] [--plan]
// (or from renderer/: npm run validate -- ../storyboards/<file>)
//
// Checks the schema, then the niche's rules (from meta.niche), then that the narration
// still matches the approved script word for word. Exit 1 on errors.
// --plan: a storyboard plan (before art). Planned pictures without a file (visual.plan, no src) are
// allowed and the plan itself is checked. Without --plan every planned picture must be filled in.
import { readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import {
  ROOT, schemaErrors, loadNiche, legacyView, videoFormat, isLegacyStoryboard, parseScript, isLegacyScript, words, wordCount, findPhrases, hasClaim, uncheckedNames, report, seekProblem, mp4Seconds,
  planOf, itemsToMake, missingLibraryItems, wardrobeMake, makeProblems, makeToDo, parseDossier, takesOf, takeGroups, transitionLook,
  storyboardLabelProblems, retentionOf, notesKeys, hookTextProblems, sfxLimitProblems, normalizeForQuote,
  cameraMovesOf, cameraMoveProblems, locationsOf, locationsMake, locationProblems, locationRefsIn, locationsToDo,
} from "./lib.mjs";
import { traditionLabelIn } from "./paradox.mjs";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--script");
const scriptArg = args.includes("--script") ? args[args.indexOf("--script") + 1] : null;
const planMode = args.includes("--plan");
if (!file) { console.error("Usage: validate-storyboard.mjs <storyboard.json> [--script <path>] [--plan]"); process.exit(1); }

let sb;
try { sb = JSON.parse(readFileSync(resolve(file), "utf8")); }
catch (e) { console.error(`Cannot read ${file}: ${e.message}`); process.exit(1); }

const errors = [], warnings = [];
errors.push(...schemaErrors("storyboard.schema.json", sb).map((e) => `schema ${e}`));
if (errors.length) report("storyboard", errors, warnings, "");

// ---------- structure ----------
const ids = sb.scenes.map((s) => s.id);
const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (dupes.length) errors.push(`duplicate scene ids: ${dupes.join(", ")}`);

const pub = join(ROOT, "renderer/public");
const assets = [
  sb.audio?.voice, sb.audio?.music,
  ...sb.scenes.filter((s) => s.visual?.type === "image" || s.visual?.type === "painting").map((s) => s.visual.src),
  ...sb.scenes.filter((s) => s.visual?.type === "painting").map((s) => s.visual.depth),
  ...sb.scenes.filter((s) => s.visual?.type === "painting").map((s) => s.visual.ripple?.mask),
];
for (const a of assets.filter(Boolean)) if (!existsSync(join(pub, a))) errors.push(`missing asset: renderer/public/${a}`);
// Sound effects (owner, 2026-12-09): every cue names a sound in the library (renderer/public/sfx/catalog.json,
// made by scripts/sfx/make_sfx.py) whose file exists, and starts inside its scene.
const sfxScenes = sb.scenes.filter((s) => (s.visual?.sfx ?? []).length);
if (sfxScenes.length) {
  const catPath = join(pub, "sfx/catalog.json");
  const lib = existsSync(catPath) ? JSON.parse(readFileSync(catPath, "utf8")).sounds ?? {} : null;
  if (!lib) errors.push("sfx cues, but no sound library: run .venv/Scripts/python.exe scripts/sfx/make_sfx.py");
  else for (const s of sfxScenes) {
    for (const cue of s.visual.sfx) {
      const e = lib[cue.sound];
      if (!e) { errors.push(`scene ${s.id}: sfx "${cue.sound}" is not in the library (make_sfx.py --list)`); continue; }
      if (!existsSync(join(pub, e.file))) errors.push(`scene ${s.id}: sfx "${cue.sound}": missing renderer/public/${e.file}`);
      if (!cue.word && (cue.at ?? 0) >= s.durationSec) errors.push(`scene ${s.id}: sfx "${cue.sound}" at ${cue.at}s starts after the scene ends (${s.durationSec}s)`);
      const nw = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
      if (cue.word && !(s.narration ?? "").split(/\s+/).some((w) => nw(w) === nw(cue.word)))
        errors.push(`scene ${s.id}: sfx "${cue.sound}" is cued on "${cue.word}", which is not a word of this scene's narration`);
    }
    const ids = s.visual.sfx.map((c) => c.sound).filter((id) => lib[id]?.loop);
    const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (twice.length) errors.push(`scene ${s.id}: bed ${[...new Set(twice)].join(", ")} listed twice`);
  }
}
// Clip scenes (AI video made from a painting): the file must exist, be seekable at every frame,
// and match its clipSec. One clip spread over too many seconds ends in a long frozen hold.
const clipRuns = new Map();
sb.scenes.forEach((s, i) => {
  // intro/outro scenes are not drawn under their bookend video (renderer/src/Video.tsx), so not part of a run
  if (s.clip || s.visual?.type !== "clip" || !s.visual.src) return;
  const v = s.visual;
  if (!(v.clipSec > 0)) { errors.push(`scene ${s.id}: clip ${v.src} has no clipSec (fetch_clip.mjs prints it)`); return; }
  const prev = sb.scenes[i - 1]?.clip ? null : sb.scenes[i - 1]?.visual;
  const key = prev?.type === "clip" && prev.src === v.src && (prev.from ?? 0) === (v.from ?? 0) && clipRuns.has(i - 1) ? clipRuns.get(i - 1) : { src: v.src, clipSec: v.clipSec, fit: v.fit, tail: v.tail, sec: 0, scenes: [] };
  key.sec += s.durationSec;
  key.scenes.push(s.id);
  clipRuns.set(i, key);
});
const checkedClips = new Set();
for (const run of new Set(clipRuns.values())) {
  const p = join(pub, run.src);
  if (!checkedClips.has(run.src)) {
    checkedClips.add(run.src);
    if (!existsSync(p)) { errors.push(`missing clip: renderer/public/${run.src}`); continue; }
    const problem = seekProblem(p);
    if (problem) errors.push(`clip renderer/public/${run.src} has ${problem}. Fix it with node scripts/video/make_seekable.mjs renderer/public/${run.src}`);
    const real = mp4Seconds(p);
    if (Math.abs(real - run.clipSec) > 0.15) errors.push(`clip ${run.src}: clipSec is ${run.clipSec} but the file is ${real.toFixed(2)}s`);
  }
  // stretch (one-take niches, owner 2026-12-12): the clip fills its run at 0.5x-1.2x; checked with the one-take rules
  if (run.fit === "stretch") continue;
  const rate = run.fit === "hold" ? 1 : Math.min(1, Math.max(0.6, run.clipSec / run.sec));
  const hold = run.sec - run.clipSec / rate;
  if (run.tail) {
    for (const t of [run.tail.src, run.tail.depth].filter(Boolean)) if (!existsSync(join(pub, t))) errors.push(`clip ${run.src}: its tail ${t} is missing (node scripts/art/clip_tail.mjs)`);
  } else if (hold > 1.5) warnings.push(`clip ${run.src} (scenes ${run.scenes.join(", ")}): ${run.sec.toFixed(1)}s of scenes for a ${run.clipSec.toFixed(1)}s clip; its last frame holds for ${hold.toFixed(1)}s. Give it a tail (node scripts/art/clip_tail.mjs: the last frame keeps moving), a longer clip, or a painting for part of it`);
}
// Overlay videos (intro/outro clips) are read frame by frame by the renderer; they need keyframes throughout.
for (const o of sb.overlays ?? []) {
  const p = join(pub, o.src);
  if (!existsSync(p)) { errors.push(`missing overlay video: renderer/public/${o.src}`); continue; }
  const problem = seekProblem(p);
  if (problem) errors.push(`overlay renderer/public/${o.src} has ${problem}. Fix the source clip with node scripts/video/make_seekable.mjs niches/<niche>/video/<file>, then run voice again`);
}

const total = sb.scenes.reduce((n, s) => n + s.durationSec, 0);
// a looping score must be exactly as long as the video (owner, 2026-12-22: Ashvatthama went from 59.4 s to 56.4 s while
// its music loop stayed 59.4 s, so the last note no longer met the first). Studio fits it after every voice run
// (scripts/music/fit_loop.py); only voiced storyboards have the real length.
const wavSeconds = (p) => {
  try {
    const b = readFileSync(p);
    if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") return null;
    let byteRate = 0;
    for (let o = 12; o + 8 <= b.length; ) {
      const id = b.toString("ascii", o, o + 4), size = b.readUInt32LE(o + 4);
      if (id === "fmt ") byteRate = b.readUInt32LE(o + 16);
      if (id === "data") return byteRate ? Math.min(size, b.length - o - 8) / byteRate : null;
      o += 8 + size + (size % 2);
    }
  } catch { /* unreadable: the missing-asset check reports it */ }
  return null;
};
if (sb.audio?.music && (sb.captions ?? []).length && (sb.audio.musicLoop || /-loop\.wav$/i.test(sb.audio.music))) {
  const secs = wavSeconds(join(pub, sb.audio.music));
  if (secs != null && Math.abs(secs - total) > 0.1) errors.push(`music loop ${sb.audio.music} is ${secs.toFixed(2)}s but the video is ${total.toFixed(2)}s, so the last note would not meet the first at the loop; fit it: .venv/Scripts/python.exe -I scripts/music/fit_loop.py ${sb.meta?.slug ?? "<slug>"}`);
}
// quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): the pause after their scene is not narration
// part L (owner, 2026-12-22): only "pause" transitions add time; "over" ones play over the words
const transPause = new Map((sb.transitions ?? []).filter((t) => t.after && t.sec > 0 && t.mode !== "over").map((t) => [t.after, t.sec]));
const transAll = new Map((sb.transitions ?? []).filter((t) => t.after && t.sec > 0).map((t) => [t.after, t.sec]));
const transSec = [...transPause.values()].reduce((a, b) => a + b, 0);
const narrSec = (s) => s.durationSec - (transPause.get(s.id) ?? 0);
// the seconds a scene's own take is on screen (renderer/src/clips/OneTake.tsx takeSchedule endOf): every transition,
// "over" or "pause", plays the end of its scene, so the take stops where the transition starts (never after the last
// scene: the loop has no transition)
const lastSceneId = sb.scenes.at(-1)?.id;
const takeSec = (s) => s.durationSec - (s.id === lastSceneId ? 0 : (transAll.get(s.id) ?? 0));

// ---------- planned pictures (visual.plan) ----------
const plan = planOf(sb);
if (!planMode) {
  for (const p of plan.filter((p) => p.placeholders))
    errors.push(`painting ${p.id} (scenes ${p.scenes.join(", ")}) is planned but not made yet. Approve the art, then fill the storyboard (/storyboard fill)`);
}
const caps = sb.captions ?? [];
caps.forEach((w, i) => {
  if (w.end <= w.start) errors.push(`caption ${i} "${w.text}" ends before it starts`);
  if (i > 0 && w.start < caps[i - 1].start) errors.push(`caption ${i} "${w.text}" is out of order`);
  if (w.end > total + 0.05) warnings.push(`caption ${i} "${w.text}" runs past the end of the video`);
});

const onScreen = (v) =>
  v.type === "text" ? v.text : v.type === "stat" ? `${v.value} ${v.label}` : v.type === "bars" ? [v.title ?? "", ...v.items.map((i) => i.label)].join(" ") : v.type === "scene" || v.type === "painting" || v.type === "clip" ? `${v.title ?? ""} ${v.caption ?? ""}` : v.caption ?? "";

// ---------- niche rules ----------
let F = { minSec: 35, maxSec: 55, wordsPerSecond: 3.6, maxOnScreenWords: 8, visualTypes: ["text", "stat", "bars", "image", "figure", "scene", "painting", "clip"] };
let cfg = null;
if (sb.meta.niche) {
  const r = loadNiche(sb.meta.niche);
  if (r.error) errors.push(r.error);
  // a video made before its niche's current rules keeps the old format and intro/outro (owner, 2026-12-12)
  else { cfg = isLegacyStoryboard(sb.meta.niche, sb.meta.slug) ? legacyView(r.cfg) : r.cfg; F = videoFormat(cfg.format, sb.meta.slug); }
} else warnings.push("meta.niche not set; niche rules not checked");

// wardrobe library refs ("<mythology>/<id>", owner 2026-12-17) must name an item in art/wardrobes/<mythology>/catalog.json
// one combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md): plans with wardrobe.make
const make = wardrobeMake(sb);
{ const mp = makeProblems(plan, make); errors.push(...mp.errors); warnings.push(...mp.warnings); }
for (const m of missingLibraryItems(plan, make)) errors.push(`painting ${m.plan}: wear gives ${m.figure} "${m.ref}", which is not in the wardrobe library (node ui/tools/wardrobe_library.mjs find ${m.ref.split("/")[0]}); pick a library item, or name it as ${m.figure}'s own item (a bare id) for the art run to make`);

if (planMode) {
  if (!plan.length) warnings.push("--plan: this storyboard plans no pictures (no visual has a plan)");
  for (const p of plan) {
    if (p.conflicts.length) errors.push(`painting ${p.id}: scenes ${p.conflicts.join(", ")} give a different brief, figures or wear than scene ${p.scenes[0]}; one id is one painting`);
    for (const f of Object.keys(p.wear)) if (!p.figures.includes(f)) errors.push(`painting ${p.id}: wear names "${f}", who is not in its figures`);
    const longest = Math.max(...p.runs);
    if (longest > 12) warnings.push(`painting ${p.id}: ${longest.toFixed(1)}s in one stretch; consider a second painting for part of it`);
    if (p.seconds < 2) warnings.push(`painting ${p.id}: on screen for only ${p.seconds.toFixed(1)}s in total; consider sharing a painting with the next scene`);
  }
  if (F.maxPaintings && plan.length > F.maxPaintings) errors.push(`${plan.length} paintings planned; niche ${sb.meta.niche} allows at most ${F.maxPaintings} (format.maxPaintings)`);
  // story-format niches (owner, 2026-12-10): at most 10 scenes besides intro/outro; a clip shorter than its
  // scene gets a tail (it keeps moving), never an extra scene
  if (F.style === "story") {
    const limit = F.maxPaintings ?? F.beats ?? 10;
    const n = sb.scenes.filter((s) => !s.clip).length;
    if (n > limit) errors.push(`${n} scenes; the story format allows at most ${limit} (one per paragraph). Join scenes; a clip shorter than its scene gets a tail (scripts/art/clip_tail.mjs), not another scene`);
  }
  const clipsPlanned = plan.filter((p) => p.clip).length;
  // v3.0 (2026-12-08): every beat gets a clip, at most format.maxClips; older niches keep the 2-3 key beats
  const maxClips = F.maxClips ?? 3;
  if (clipsPlanned > maxClips) warnings.push(`${clipsPlanned} clips planned; niche ${sb.meta.niche} allows at most ${maxClips}${F.maxClips ? " (format.maxClips)" : " key action beats per video"}`);
}

// ---------- one take (format.camera "one-take"; owner, 2026-12-12; docs/prd-gods-doomsday-camera-style.md) ----------
// Every clip goes from its painting to the next run's painting (endSrc), the last back to the first (the loop);
// clips stretch to fill their scenes (0.5x-1.2x); snap and punch words are in their scene; one punch per painting.
{
  const oneTake = F.camera === "one-take";
  const nw = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
  const inNarration = (s, w) => (s.narration ?? "").split(/\s+/).some((x) => nw(x) === nw(w));
  const pics = sb.scenes.filter((s) => !s.clip && (s.visual?.type === "painting" || s.visual?.type === "clip"));
  const used = pics.filter((s) => s.visual.snap || s.visual.punch || s.visual.endSrc || s.visual.lead || s.visual.fit === "stretch" || s.visual.plan?.transition);
  if (!oneTake && used.length) warnings.push(`scenes ${used.map((s) => s.id).join(", ")} use one-take settings (snap, punch, endSrc, lead, fit "stretch", transition), but this video's camera is not "one-take" (niche ${sb.meta.niche ?? "?"} format.camera, or its format.videoLimits entry)`);
  if (oneTake) {
    // the plan: every painting names its transition; the last one is the loop, and only it
    if (plan.length) {
      const tr = (id) => pics.find((s) => s.visual.plan?.id === id)?.visual.plan.transition;
      plan.forEach((p, i) => {
        const t = tr(p.id);
        if (!t) errors.push(`painting ${p.id}: no plan transition (one take: push-eye, pull-out, doorway, match-cut, cut; the last painting: loop)`);
        else if (i === plan.length - 1 && t !== "loop") errors.push(`painting ${p.id} is the last painting: its transition must be "loop" (its clip goes back to painting ${plan[0].id})`);
        else if (i < plan.length - 1 && t === "loop") errors.push(`painting ${p.id}: only the last painting has the "loop" transition`);
      });
      // camera-led takes (owner, 2026-12-16): one take per format.takes.paintings paintings; the camera carries every
      // hand-over as one continuous move that morphs into the next painting, never a hard cut
      const TK = takesOf(F);
      if (TK) {
        const groups = takeGroups(plan, TK);
        if (F.maxClips != null && groups.length > F.maxClips) warnings.push(`${groups.length} takes planned; niche ${sb.meta.niche} allows at most ${F.maxClips} clips (format.maxClips)`);
        // hard cuts (owner, 2026-12-19; docs/prd-mahabharata-niche.md section B): only where the niche config has
        // format.hardCuts, at most one per named moment (the reversal, the payoff); anywhere else a take never cuts
        const cuts = plan.filter((p) => tr(p.id) === "cut");
        if (TK.hardCuts) {
          if (cuts.length > TK.hardCuts.length) errors.push(`${cuts.length} hard cuts (paintings ${cuts.map((p) => p.id).join(", ")}); this niche allows ${TK.hardCuts.length} (format.hardCuts: ${TK.hardCuts.join(", ")}): give the others a bridge`);
        } else cuts.forEach((p) => warnings.push(`painting ${p.id}: transition "cut"; in a camera-led take every hand-over is one continuous camera move that morphs into the next painting (owner, 2026-12-16)`));
        // filled: the scenes of a take's later paintings continue its file (same src, from > 0)
        if (!planMode) for (const g of groups) {
          const firstScene = pics.find((s) => s.visual.plan?.id === g.first);
          const src = firstScene?.visual.type === "clip" ? firstScene.visual.src : null;
          if (!src) continue;
          for (const id of g.ids.slice(1)) {
            const s = pics.find((x) => x.visual.plan?.id === id);
            if (s && (s.visual.type !== "clip" || s.visual.src !== src || !(s.visual.from > 0))) warnings.push(`scene ${s.id} (painting ${id}): part of take ${g.name}, but it doesn't continue that clip (src ${src} with from > 0); /storyboard fill sets it`);
          }
        }
      }
      // the bridge (owner, 2026-12-15): one thing fills the frame and the next painting opens on its match. Checked
      // on a plan being made and on videos planned with bridges; older videos (no bridges) are left alone.
      const po = (id) => pics.find((s) => s.visual.plan?.id === id)?.visual.plan ?? {};
      if (planMode || plan.some((p) => po(p.id).bridge)) {
        const kinds = plan.map((p) => po(p.id).bridge?.kind ?? null);
        plan.forEach((p, i) => {
          const t = po(p.id).transition;
          if (t && t !== "cut" && !kinds[i]) warnings.push(`painting ${p.id}: no plan bridge (what fills the frame at the end of its clip, and what the next painting opens on)`);
          const nextKind = kinds[(i + 1) % plan.length];
          if (kinds[i] && kinds[i] === nextKind && plan.length > 1 && transitionLook(po(p.id)) === transitionLook(po(plan[(i + 1) % plan.length].id))) (planMode ? errors : warnings).push(`painting ${p.id}: the same bridge kind (${kinds[i]}) as the next transition; vary them`);
        });
        // no two consecutive transitions alike (owner, 2026-12-17): compared by what the viewer sees (the "look":
        // an eye push, a flash of light, fire, water, wind, a swing...), not only by bridge kind. Neighbouring
        // hand-overs, and in camera-led takes neighbouring takes (the last take and take 1 too: the video loops).
        // An error on a plan being made, a warning on a video already past its plan.
        const looks = plan.map((p) => transitionLook(po(p.id)));
        const repeat = planMode ? errors : warnings;
        plan.forEach((p, i) => {
          const j = (i + 1) % plan.length;
          if (plan.length > 1 && looks[i] && looks[i] === looks[j] && kinds[i] !== kinds[j]) repeat.push(`painting ${p.id}: the same transition look (${looks[i]}) as the next one (${plan[j].id}); no two transitions in a row alike (owner, 2026-12-17)`);
        });
        if (TK) {
          const groups = takeGroups(plan, TK);
          const gl = groups.map((g) => new Set(g.ids.map((id) => looks[plan.findIndex((p) => p.id === id)]).filter(Boolean)));
          groups.forEach((g, k) => {
            const n = (k + 1) % groups.length;
            if (groups.length < 2 || n === k) return;
            const shared = [...gl[k]].filter((x) => gl[n].has(x));
            if (shared.length) repeat.push(`takes ${g.name} and ${groups[n].name}: both use ${shared.map((x) => `${/^[aeiou]/.test(x) ? "an" : "a"} ${x}`).join(" and ")} transition; no two clips in a row with the same move (owner, 2026-12-17)`);
          });
        }
        // counted by look (owner, 2026-12-17): a light flash, fire and a wave are all "element" bridges but read as three moves
        const count = {};
        for (const k of looks.filter(Boolean)) count[k] = (count[k] ?? 0) + 1;
        for (const [k, n] of Object.entries(count)) if (n > 3) warnings.push(`${n} "${k}" transitions: at most 3 of one look per video, so the trick does not wear thin`);
      }
    }
    for (const s of pics) {
      const v = s.visual;
      if (v.snap?.word && !inNarration(s, v.snap.word)) errors.push(`scene ${s.id}: snap word "${v.snap.word}" is not a word of this scene's narration`);
      if (v.punch?.word && !inNarration(s, v.punch.word)) errors.push(`scene ${s.id}: punch word "${v.punch.word}" is not a word of this scene's narration`);
      if (v.type === "clip" && v.tail) warnings.push(`scene ${s.id}: a tail is not used in a one-take video (the clip stretches to fit and the next painting takes over)`);
    }
    const punches = new Map();
    for (const s of pics.filter((s) => s.visual.type === "painting" && s.visual.punch)) punches.set(s.visual.src ?? s.visual.plan?.id, [...(punches.get(s.visual.src ?? s.visual.plan?.id) ?? []), s.id]);
    for (const [k, list] of punches) if (list.length > 1) errors.push(`painting ${k}: punch in scenes ${list.join(", ")}; at most 2 framings per painting (one punch)`);
    // filled storyboards: runs of the same picture, in order
    if (!planMode) {
      const runs = [];
      for (const s of pics) {
        // a take's two parts (from, owner 2026-12-16) are two runs of the same file
        const v = s.visual, key = `${v.type}:${v.src}:${v.from ?? 0}`;
        const last = runs.at(-1);
        if (last && last.key === key && sb.scenes[sb.scenes.indexOf(s) - 1] === last.scenes.at(-1)) { last.scenes.push(s); last.sec += s.durationSec; }
        else runs.push({ key, v, scenes: [s], sec: s.durationSec });
      }
      const picOf = (r) => ({ id: r.v.plan?.id ?? null, src: r.v.type === "painting" ? r.v.src : null });
      const lands = (endSrc, pic) => {
        const base = endSrc.split("/").pop().replace(/\.png$/, "");
        return pic.id ? new RegExp(`^scene-${pic.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(-v\\d+)?$`).test(base) : endSrc === pic.src;
      };
      const voiced = (sb.captions ?? []).length > 0;
      // the seam (owner, 2026-12-14): seconds into each clip where it turns into the next painting. With a seam on
      // every clip the video is one track (renderer/src/clips/OneTake.tsx): each seam sits on the next scene's
      // first frame, so the picture changes with the words; the stretch and the lead's timing are then unused.
      const withSeam = pics.filter((s) => s.visual.type === "clip" && typeof s.visual.seam === "number");
      const seamMode = withSeam.length > 0;
      if (seamMode) {
        const fps = sb.meta.fps ?? 30;
        const notClip = sb.scenes.filter((s) => s.visual?.type !== "clip");
        const missing = pics.filter((s) => s.visual.type === "clip" && typeof s.visual.seam !== "number");
        if (notClip.length) errors.push(`scenes ${notClip.map((s) => s.id).join(", ")}: not clips; the seam-aligned one take needs a clip in every scene`);
        if (missing.length) errors.push(`scenes ${missing.map((s) => s.id).join(", ")}: no seam; give every clip one (/storyboard fill, scripts/art/seam_sheet.py) or none`);
        // continuous takes (owner, 2026-12-17; renderer/src/clips/OneTake.tsx TakeTrack): when two scenes in a row
        // share a clip file, each take plays straight through its scenes and cuts into the next on matching frames
        // (scripts/art/match_takes.py). Scene k shows its file from `from` (a take's first scene) or the scene
        // before's seam, to its own seam; no lead hold is used.
        // part L (owner, 2026-12-22): a clip chain (one clip per painting) plays as takes too, even when no clip spans two scenes
        const continuous = !notClip.length && (sb.clipChain === true || sb.scenes.some((s, k) => k > 0 && s.visual?.src && s.visual.src === sb.scenes[k - 1].visual?.src));
        if (continuous && !missing.length) {
          sb.scenes.forEach((s, k) => {
            const v = s.visual, prev = sb.scenes[k - 1]?.visual;
            const a = k > 0 && prev?.src === v.src ? prev.seam : Math.max(0, v.from ?? 0), b = v.seam;
            if (v.blend !== undefined && k > 0 && sb.scenes[k - 1].visual?.src === v.src) warnings.push(`scene ${s.id}: "blend" only works on a take's first scene (it fades that take in over the one before; on take 1, over the end of the video: the loop)`);
            if (v.cut) {
              // a hard cut (owner, 2026-12-19): a take's first scene (not take 1: the loop never cuts), after a painting
              // whose plan transition is "cut", in a niche with format.hardCuts
              if (!takesOf(F)?.hardCuts) errors.push(`scene ${s.id}: "cut" (a hard cut) only works in a niche whose config has format.hardCuts`);
              else if (k === 0 || prev?.src === v.src) errors.push(`scene ${s.id}: "cut" only works on a take's first scene, never on take 1 (the loop)`);
              else if (prev?.plan?.transition !== "cut") warnings.push(`scene ${s.id}: a hard cut, but the painting before (${prev?.plan?.id ?? "?"}) has transition "${prev?.plan?.transition ?? "none"}", not "cut"; run match_takes.py --write again`);
              if (v.blend !== undefined) warnings.push(`scene ${s.id}: "blend" is ignored on a hard cut (no fade)`);
            }
            if (v.to !== undefined) warnings.push(`scene ${s.id}: "to" is not used by continuous takes (the last scene's seam is the cut; scripts/art/match_takes.py --write)`);
            if (v.clipSec && b > v.clipSec - 0.04) errors.push(`scene ${s.id}: seam ${b}s is past the end of its clip (${v.clipSec}s)`);
            if (!(b > a + 0.3)) { errors.push(`scene ${s.id}: its part of the take runs ${a}s-${b}s; the seam must come after where it starts`); return; }
            const r = (b - a) / takeSec(s);
            if (r < 0.6 || r > 1.5) (voiced ? errors : warnings).push(`scene ${s.id}: its part of the take (${a}-${b}s) plays at ${r.toFixed(2)}x in ${takeSec(s).toFixed(1)}s; keep it within 0.6-1.5x (move the take's middle seam, or match_takes.py)`);
            else if (r < 0.75 || r > 1.35) warnings.push(`scene ${s.id}: its part of the take plays at ${r.toFixed(2)}x (comfortable: 0.75-1.35x)`);
          });
        }
        for (const s of continuous ? [] : withSeam) {
          const v = s.visual, len = Math.min(v.to ?? v.clipSec ?? 0, (v.clipSec ?? 0) - 0.06), from = v.from ?? 0;
          if (v.to !== undefined && v.clipSec && v.to > v.clipSec + 0.05) errors.push(`scene ${s.id}: to ${v.to}s is past the end of the clip (${v.clipSec}s)`);
          if (from && !(from < len - 0.5)) errors.push(`scene ${s.id}: from ${from}s leaves no footage before to/the end (${len.toFixed(2)}s)`);
          if (!v.lead?.dolly) errors.push(`scene ${s.id}: a seam needs lead (its own painting, depth map) with a dolly, held before the clip`);
          for (const f of [v.lead?.src, v.lead?.depth]) if (f && !existsSync(join(pub, f))) errors.push(`scene ${s.id}: its lead file ${f} is missing`);
          if (v.clipSec && !(v.seam >= from + 0.2 && v.seam <= len - 0.2)) errors.push(`scene ${s.id}: seam ${v.seam}s is outside its footage (${(from + 0.2).toFixed(2)}-${(len - 0.2).toFixed(2)}s)`);
        }
        // same sums as OneTake.tsx: scene k shows clip k-1 after its seam and clip k up to its seam, at 0.9x-1.2x
        if (!continuous && !notClip.length && !missing.length) {
          const sc = sb.scenes, n = sc.length;
          // a take's part (owner, 2026-12-16): its footage from `from` to `to`; the seam counts from `from`
          const Fr = sc.map((s) => Math.max(0, s.visual.from ?? 0));
          const L = sc.map((s, k) => Math.max(0.5, Math.min(s.visual.to ?? s.visual.clipSec ?? 5, (s.visual.clipSec ?? 5) - 0.06) - Fr[k]));
          const M = sc.map((s, k) => Math.min(L[k] - 0.2, Math.max(0.2, s.visual.seam - Fr[k])));
          const rate = sc.map(() => 0.9);
          for (let pass = 0; pass < 3; pass++) for (let k = 0; k < n; k++) {
            const p = (k + n - 1) % n, need = (L[p] - M[p]) / rate[p] + M[k] / rate[k], avail = sc[k].durationSec;
            if (need > avail) { const f = need / avail; rate[p] = Math.min(1.2, rate[p] * f); rate[k] = Math.min(1.2, rate[k] * f); }
          }
          // same as OneTake.tsx: a take's second part slows (down to 0.7x) rather than holding its painting mid-take
          for (let k = 0; k < n; k++) {
            if (Fr[k] <= 0) continue;
            const p = (k + n - 1) % n, avail = sc[k].durationSec - (L[p] - M[p]) / rate[p];
            if (avail > M[k] / rate[k]) rate[k] = Math.max(0.7, M[k] / avail);
          }
          sc.forEach((s, k) => {
            const p = (k + n - 1) % n, need = (L[p] - M[p]) / rate[p] + M[k] / rate[k];
            if (need > s.durationSec + 1 / fps) (voiced ? errors : warnings).push(`scene ${s.id}: ${s.durationSec.toFixed(1)}s is too short for the end of the clip before it and the start of its own, even at 1.2x (needs ${need.toFixed(1)}s); join it with the next scene or lengthen its words`);
          });
        }
      }
      runs.forEach((r, i) => {
        if (r.v.type !== "clip") return;
        const ids = r.scenes.map((s) => s.id).join(", ");
        const next = runs[i + 1] ?? runs[0];
        const loop = i === runs.length - 1;
        if (!r.v.endSrc) errors.push(`clip ${r.v.src} (scenes ${ids}): no endSrc; in a one-take video every clip ends on ${loop ? "the first painting (the loop)" : "the next painting"} (/storyboard fill sets it)`);
        else {
          if (!existsSync(join(pub, r.v.endSrc))) errors.push(`clip ${r.v.src}: its endSrc ${r.v.endSrc} is missing`);
          if (!lands(r.v.endSrc, picOf(next))) errors.push(`clip ${r.v.src} (scenes ${ids}) ends on ${r.v.endSrc}, but ${loop ? "the video loops back to" : "the next picture is"} ${picOf(next).id ? `painting ${picOf(next).id}` : next.key}`);
        }
        if (seamMode) return;
        if (r.v.fit !== "stretch") warnings.push(`clip ${r.v.src} (scenes ${ids}): fit is "${r.v.fit ?? "slow"}"; one-take clips use "stretch" so the next painting arrives as its scene starts`);
        else if (r.v.clipSec > 0) {
          // same sums as Clip.tsx: the clip's last decoded frame (0.06 s before its end) on the run's last frame
          const fps = sb.meta.fps ?? 30;
          const rate = Math.max(0, r.v.clipSec - 0.06) / Math.max(1 / fps, r.sec - 1 / fps);
          // the lead (owner, 2026-12-13): a clip too short for its run opens on its own painting, held live
          const lead = r.v.lead;
          if (lead) {
            if (!existsSync(join(pub, lead.src))) errors.push(`clip ${r.v.src}: its lead painting ${lead.src} is missing`);
            else if (r.v.plan?.id && !lands(lead.src, { id: r.v.plan.id })) errors.push(`clip ${r.v.src} (scenes ${ids}): its lead ${lead.src} is not its own painting scene-${r.v.plan.id}.png (the clip's start frame)`);
            if (lead.depth && !existsSync(join(pub, lead.depth))) errors.push(`clip ${r.v.src}: its lead depth map ${lead.depth} is missing`);
            // the dolly (owner, 2026-12-13): the hold pushes toward a point of the painting
            const d = lead.dolly;
            if (!d) warnings.push(`clip ${r.v.src} (scenes ${ids}): its lead has no dolly (the slow push toward the subject, eased clip playback, frame blending); /storyboard fill sets it`);
            else if (!(d.x >= 0 && d.x <= 1 && d.y >= 0 && d.y <= 1) || (d.zoom !== undefined && !(d.zoom >= 1 && d.zoom <= 1.25))) errors.push(`clip ${r.v.src}: lead.dolly needs x and y from 0 to 1 and a zoom from 1 to 1.25`);
          } else warnings.push(`clip ${r.v.src} (scenes ${ids}): no lead (its own painting with a dolly target); /storyboard fill sets it`);
          if (rate > 1.2 || (rate < 0.5 && !lead)) (voiced ? errors : warnings).push(`clip ${r.v.src} (scenes ${ids}): a ${r.v.clipSec.toFixed(1)}s clip over ${r.sec.toFixed(1)}s of scenes plays at ${rate.toFixed(2)}x, outside 0.5x-1.2x. ${rate < 0.5 ? "Give it a lead (its own painting, held first; /storyboard fill sets it), or make a 10 s clip" : "Join it with the next scene, or make a shorter clip"}`);
          else if ((rate < 0.5 || (lead?.dolly && rate < 0.8)) && lead && !lead.depth) warnings.push(`clip ${r.v.src} (scenes ${ids}): opens on its lead painting with no depth map; make one (make_depth.py) so the hold has parallax`);
        }
      });
      if (runs.length && runs.at(-1).v.type !== "clip") warnings.push(`the video ends on a painting, not the loop clip back to the first painting; the replay will jump (fine only if the budget dropped the loop clip)`);
    }
  }
}

if (total < F.minSec || (total > F.maxSec && !retentionOf(F))) warnings.push(`total length ${total.toFixed(1)}s is outside ${F.minSec}-${F.maxSec}s`);

if (cfg) {
  for (const k of ["background", "text", "accent", "fontFamily", "captionHighlight", "look", "lettering"])
    if (cfg.theme[k] !== undefined && sb.theme[k] !== cfg.theme[k])
      errors.push(`theme.${k} is "${sb.theme[k]}" but niche ${cfg.name} says "${cfg.theme[k]}"`);
  const tts = sb.audio?.tts ?? {};
  for (const k of ["engine", "voice", "speed", "lang"])
    if (cfg.tts[k] !== undefined && tts[k] !== cfg.tts[k])
      errors.push(`audio.tts.${k} is ${JSON.stringify(tts[k])} but niche ${cfg.name} says ${JSON.stringify(cfg.tts[k])}`);
}

// ---------- insert crops and pacing (owner, 2026-12-19; docs/prd-mahabharata-niche.md sections C and D) ----------
// Inserts: only where the niche config has format.inserts; min-max per video; the word in its scene; the painting known;
// once voiced, inside its scene (never across a seam, a hard cut or the loop) and never in the video's first 2 s.
// Pacing (format.maxStillSec): once voiced, warn on any stretch with no visual change (never an error).
{
  const IN = F.inserts ?? null;
  const nwp = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
  const caps = sb.captions ?? [];
  const voicedSb = caps.length > 0;
  const starts = [];
  { let t0 = 0; for (const s of sb.scenes) { starts.push(t0); t0 += s.durationSec || 0; } }
  // seconds into the video where `word` is first spoken in scene i (captions), or null
  const wordTime = (i, word) => {
    const a = starts[i], b = a + (sb.scenes[i].durationSec || 0);
    const c = caps.find((x) => x.start >= a - 0.05 && x.start < b && nwp(x.text) === nwp(word));
    return c ? c.start : null;
  };
  const withInsert = sb.scenes.map((s, i) => [s, i]).filter(([s]) => s.visual?.insert);
  if (withInsert.length && !IN) errors.push(`scenes ${withInsert.map(([s]) => s.id).join(", ")}: an insert crop (visual.insert) only works in a niche whose config has format.inserts`);
  if (IN) {
    if (IN.max != null && withInsert.length > IN.max) errors.push(`${withInsert.length} insert crops; niche ${sb.meta.niche} allows at most ${IN.max} (format.inserts.max)`);
    if (!planMode && plan.length && !plan.some((p) => p.placeholders) && IN.min && withInsert.length < IN.min) warnings.push(`${withInsert.length} insert crops; the niche asks for ${IN.min}-${IN.max ?? IN.min} (close-ups of an eye, a hand or an object, on the word that names it; /storyboard fill)`);
    const ids = new Set(sb.scenes.map((s) => s.visual?.plan?.id).filter(Boolean));
    for (const [s, i] of withInsert) {
      const v = s.visual, ins = v.insert;
      if (v.type !== "clip") errors.push(`scene ${s.id}: an insert crop goes on a clip scene (camera-led takes)`);
      if (!(s.narration ?? "").split(/\s+/).some((x) => nwp(x) === nwp(ins.word))) errors.push(`scene ${s.id}: insert word "${ins.word}" is not a word of this scene's narration`);
      if (ins.painting && !ids.has(ins.painting)) errors.push(`scene ${s.id}: insert painting "${ins.painting}" is not a plan id of this storyboard`);
      const own = ins.painting ? sb.scenes.find((x) => x.visual?.plan?.id === ins.painting)?.visual : v;
      if (!(own?.lead?.src || (own?.type === "painting" && own?.src))) errors.push(`scene ${s.id}: the insert's painting has no file yet (a clip's lead or a painting's src); /storyboard fill sets it`);
      if (ins.focus && (ins.focus.x < 0 || ins.focus.x > 1 || ins.focus.y < 0 || ins.focus.y > 1)) errors.push(`scene ${s.id}: insert focus must be 0..1 across and down the painting`);
      if (voicedSb) {
        const at = wordTime(i, ins.word);
        if (at === null) { warnings.push(`scene ${s.id}: insert word "${ins.word}" not found in the captions; the insert won't show`); continue; }
        const len = ins.sec ?? IN.sec ?? 1, end = starts[i] + (s.durationSec || 0);
        if (at < 2) errors.push(`scene ${s.id}: the insert starts at ${at.toFixed(2)}s, inside the video's first 2 s (the hook and the screen hook stay clean)`);
        if (at - starts[i] < 0.3) warnings.push(`scene ${s.id}: the insert starts ${(at - starts[i]).toFixed(2)}s into its scene, on top of the cut or seam; pick a later word`);
        if (at + len > end - 0.3) warnings.push(`scene ${s.id}: the insert (${at.toFixed(2)}-${(at + len).toFixed(2)}s) runs into the scene's last 0.3 s (the seam, a cut or the loop); the renderer shortens it to ${Math.max(0, end - 0.3 - at).toFixed(2)}s`);
      }
    }
  }
  const STILL = F.maxStillSec;
  if (STILL && voicedSb && !planMode) {
    // every moment the picture visibly changes
    const ev = [0];
    let lib = {};
    try { const c = JSON.parse(readFileSync(join(pub, "sfx/catalog.json"), "utf8")); lib = c.sounds ?? c; } catch { lib = {}; }
    sb.scenes.forEach((s, i) => {
      const v = s.visual ?? {};
      ev.push(starts[i]); // a seam, a hard cut or a new picture
      // a quick transition: cut in where its pause starts, and it moves the whole time (owner, 2026-12-21)
      if (transPause.has(s.id)) { const e = starts[i] + (s.durationSec || 0); for (let x = e - transPause.get(s.id); x < e; x += 1) ev.push(x); }
      if (v.hook) ev.push(3.2);
      if (v.title || v.caption) ev.push(starts[i] + (v.hook ? 3.2 : 0.2));
      for (const key of ["snap", "punch"]) if (v[key]) { const w = v[key].word ? wordTime(i, v[key].word) : null; ev.push(w ?? starts[i] + (key === "snap" ? 1 : 0)); }
      if (v.insert) { const w = wordTime(i, v.insert.word); if (w !== null) ev.push(w, w + (v.insert.sec ?? F.inserts?.sec ?? 1)); }
      for (const cue of v.sfx ?? []) if (cue.word && lib[cue.sound] && !lib[cue.sound].loop) { const w = wordTime(i, cue.word); if (w !== null) ev.push(w); }
    });
    ev.push(total);
    const pts = [...new Set(ev.map((x) => Math.round(x * 100) / 100))].sort((a, b) => a - b);
    for (let k = 1; k < pts.length; k++) {
      if (pts[k] - pts[k - 1] <= STILL) continue;
      const i = starts.findLastIndex((x) => x <= pts[k - 1] + 0.01);
      warnings.push(`pacing: nothing changes on screen for ${(pts[k] - pts[k - 1]).toFixed(1)}s (${pts[k - 1].toFixed(1)}-${pts[k].toFixed(1)}s, scene ${sb.scenes[Math.max(0, i)].id}); the niche wants a change at least every ${STILL}s (a snap, an insert, a label or a sound hit)`);
    }
  }
}

// ---------- intro / outro clips ----------
const be = cfg?.bookends ?? {};
sb.scenes.forEach((s, i) => {
  if (!s.clip) return;
  if (s.clip === "intro" && i !== 0) errors.push(`scene ${s.id}: the intro clip must be the first scene`);
  if (s.clip === "outro" && i !== sb.scenes.length - 1) errors.push(`scene ${s.id}: the outro clip must be the last scene`);
  const b = be[s.clip];
  if (!cfg) return;
  if (!b) { errors.push(`scene ${s.id}: plays the ${s.clip} clip, but niche ${cfg.name} has no bookends.${s.clip}`); return; }
  if (words(s.narration).join(" ") !== words(b.text).join(" ")) errors.push(`scene ${s.id}: narration must be the ${s.clip} text "${b.text}"`);
  if (!existsSync(join(ROOT, b.file))) errors.push(`${s.clip} clip not found: ${b.file}`);
});
for (const o of sb.overlays ?? []) {
  if (!existsSync(join(pub, o.src))) errors.push(`missing overlay video: renderer/public/${o.src}`);
  if (o.startSec >= total) errors.push(`overlay ${o.src} starts at ${o.startSec}s, after the video ends (${total.toFixed(1)}s)`);
}
if (be.intro && sb.scenes[0]?.clip !== "intro") warnings.push(`niche ${cfg.name} has an intro clip, but scene 1 does not play it`);
if (be.outro && sb.scenes.at(-1)?.clip !== "outro") warnings.push(`niche ${cfg.name} has an outro clip, but the last scene does not play it`);

sb.scenes.forEach((s) => {
  const v = s.visual;
  if (s.clip) {
    // owner, 2026-11-26: intro/outro scenes carry no picture; their bookend video plays over them
    if (v && be[s.clip]?.video) warnings.push(`scene ${s.id}: the ${s.clip} scene has a picture (${v.type}); intro/outro scenes have none (the ${s.clip} video plays; the renderer ignores it). Remove its visual in new storyboards`);
    if (!v) return;
  }
  if (!F.visualTypes.includes(v.type)) errors.push(`scene ${s.id}: visual type "${v.type}" not allowed by this niche`);
  // a Sanskrit verse on screen (Devanagari title/caption) has its own fixed length: only the other words count
  const n = wordCount(onScreen(v).split(/\s+/).filter((w) => !/[ऀ-ॿ]/.test(w)).join(" "));
  if (n > F.maxOnScreenWords) warnings.push(`scene ${s.id}: ${n} words on screen (max ${F.maxOnScreenWords})`);
  if (v.type === "text" && v.emphasis && !v.text.toLowerCase().includes(v.emphasis.toLowerCase()))
    warnings.push(`scene ${s.id}: emphasis "${v.emphasis}" not found in text`);
  const wps = wordCount(s.narration) / s.durationSec;
  if (wps > 3.8) warnings.push(`scene ${s.id}: ${wps.toFixed(1)} words/sec; too fast for ${s.durationSec}s (make_voice.py will fix lengths)`);
  if (cfg) {
    for (const p of findPhrases(`${s.narration} ${onScreen(v)}`, cfg.language.bannedPhrases)) errors.push(`scene ${s.id}: banned phrase "${p}"`);
    for (const t of findPhrases(`${s.narration} ${onScreen(v)}`, cfg.language.blockedTopics)) errors.push(`scene ${s.id}: blocked topic word "${t}"`);
    if (cfg.accuracy.sourcesRequired && hasClaim(s.narration) && !s.source)
      errors.push(`scene ${s.id}: makes a factual claim but has no "source" (niche requires sources)`);
  }
});

if (sb.meta.niche) {
  const todo = uncheckedNames(sb.scenes.filter((s) => !s.clip).map((s) => s.narration).join(" "), sb.meta.niche, sb.meta.slug);
  // pre-v3.0 videos (hooks-format script) keep their old advice; v3.0 videos: nothing waits on names
  const scf = join(ROOT, "ideas", sb.meta.niche, `${sb.meta.slug}.script.md`);
  const legacy = existsSync(scf) && isLegacyScript(parseScript(scf));
  if (todo.length) warnings.push(`names not checked for pronunciation yet: ${todo.join(", ")} (${legacy ? "run /pronounce" : "Studio's web check sets them; review them on the Script card; nothing waits on names"})`);
}

// ---------- the verse on screen (ramayan; owner 2026-11-27, checked since 2026-11-30) ----------
// The dossier's verse appears once, in the scene of its beat (title = first half-verse, caption = second).
// A storyboard run once left it out (vishnu-born-human v1 showed "NO MAN" where the verse belonged), so
// it is checked: missing = error; shown but not as in the dossier = warning (the owner may pick a spelling).
if (F.verseOnScreen && sb.meta.niche && sb.meta.slug) {
  const dPath = join(ROOT, "ideas", sb.meta.niche, `${sb.meta.slug}.sources.md`);
  const d = existsSync(dPath) ? parseDossier(dPath) : null;
  const vLine = d?.verse.find((l) => /^verse:/i.test(l));
  const verse = vLine ? (vLine.match(/"([^"]+)"/) ?? [])[1] ?? null : null;
  if (verse) {
    const deva = (t) => String(t ?? "").replace(/[^ऀ-ॿ]/g, "");
    const shown = sb.scenes.filter((s) => s.visual && /[ऀ-ॿ]/.test(`${s.visual.title ?? ""}${s.visual.caption ?? ""}`));
    if (!shown.length) errors.push(`the dossier's verse is not on screen: put it in the scene where its words are spoken or named (title = "${verse.split("।")[0].trim()} ।", caption = the rest, ending ॥), exactly as in ${dPath.replace(ROOT, "").replace(/^[\\/]/, "")}`);
    else {
      const ids = [...new Set(shown.map((s) => s.visual.plan?.id ?? s.id))];
      if (ids.length > 1) warnings.push(`the verse is on screen in more than one picture (${shown.map((s) => s.id).join(", ")}); it belongs in one scene`);
      if (!shown.some((s) => deva(`${s.visual.title ?? ""}${s.visual.caption ?? ""}`) === deva(verse)))
        warnings.push(`scene ${shown[0].id}: the Devanagari on screen differs from the dossier's verse (a half missing, or another spelling); check it against "## The verse"`);
    }
  }
}

// ---------- context labels (owner, 2026-11-30) ----------
// Most picture scenes carry a short label (moment, time, place or who) for viewers with the sound off; a plan
// that left them all blank (dasharatha-curse: only the verse) is flagged so it is caught before approval.
{
  const pics = sb.scenes.filter((s) => !s.clip && ["painting", "clip", "scene", "image", "figure"].includes(s.visual?.type));
  const labelled = pics.filter((s) => (s.visual.title ?? "").trim() || (s.visual.caption ?? "").trim());
  if (pics.length >= 4 && labelled.length < pics.length / 3)
    warnings.push(`only ${labelled.length} of ${pics.length} picture scenes have on-screen text: add a short label where it helps the viewer (a name the narration gives only by role, a place, a time jump) (storyboard skill, title/caption)`);
  // One row each (owner, 2026-12-11), and only a name, place, time or moment (owner, 2026-12-12): never a
  // source, no lists of three or more, no sentences. The rules live in scripts/lib.mjs (labelProblems), shared
  // with the voice step's pre-check and Studio's scene editor. A video already uploaded keeps its labels (warnings).
  for (const p of storyboardLabelProblems(sb)) (p.level === "error" ? errors : warnings).push(`scene "${p.scene}": ${p.msg}`);
}

// ---------- script drift ----------
const scriptPath = scriptArg ? resolve(scriptArg)
  : sb.meta.niche ? join(ROOT, "ideas", sb.meta.niche, `${sb.meta.slug}.script.md`) : null;
if (scriptPath && existsSync(scriptPath)) {
  const sc = parseScript(scriptPath);
  if (sc.status !== "approved") warnings.push(`script ${sc.slug} is not approved yet`);
  const a = words(sb.scenes.filter((s) => !s.clip).map((s) => s.narration).join(" ")); // clips are not in the script
  const b = words(sc.narration);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i < a.length || i < b.length) {
    const ctx = (arr) => arr.slice(Math.max(0, i - 3), i + 4).join(" ") || "(end)";
    errors.push(`narration differs from the approved script at word ${i + 1}: storyboard "...${ctx(a)}..." vs script "...${ctx(b)}..."`);
  } else {
    // same words, different punctuation or capitals (owner, 2026-12-11): the voice reads the storyboard's text
    const raw = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').split(/\s+/).filter(Boolean);
    const ra = raw(sb.scenes.filter((s) => !s.clip).map((s) => s.narration).join(" ")), rb = raw(sc.narration);
    let k = 0;
    while (k < ra.length && k < rb.length && ra[k] === rb[k]) k++;
    if (k < ra.length || k < rb.length)
      warnings.push(`punctuation differs from the script at word ${k + 1}: storyboard "${ra[k] ?? "(end)"}" vs script "${rb[k] ?? "(end)"}" (Studio: Storyboard card, Update the words)`);
  }
} else if (scriptArg) errors.push(`script not found: ${scriptArg}`);
else if (sb.meta.niche) warnings.push(`no script found at ideas/${sb.meta.niche}/${sb.meta.slug}.script.md; drift not checked`);

// ---------- v3.1 retention rules (owner, 2026-12-16; docs/prd-retention-v3.1.md) ----------
// New videos only (retentionOf is null for videos made before). The screen hook on the first scene, the opener on
// the first plan item, the loop shift on the last, and the length: over the cap is an error once voiced.
const R = retentionOf(F);
if (R) {
  const sc = scriptPath && existsSync(scriptPath) ? parseScript(scriptPath) : null;
  const N = notesKeys(sc?.notes);
  const maxSec = (N.long && R.longCut ? R.longCut.maxSec : F.maxSec) + (R.toleranceSec ?? 0);
  const voiced = /\.voiced\.storyboard\.json$/i.test(file);
  // Force approve (owner, 2026-12-24): the owner may let a video run past its length caps (Studio writes
  // lengthOverride into the status file); the caps are then warnings, never errors
  let lengthForced = false;
  try {
    const stf = sb.meta?.niche && sb.meta?.slug ? join(ROOT, "ideas", sb.meta.niche, `${sb.meta.slug}.status.json`) : null;
    lengthForced = !!(stf && existsSync(stf) && JSON.parse(readFileSync(stf, "utf8"))?.lengthOverride);
  } catch { /* no status file: the caps apply */ }
  const lenErrors = lengthForced ? warnings : errors;
  const forcedNote = lengthForced ? " (the owner let this video run long: Force approve)" : "";
  // quick transitions: the narration keeps its cap; the transitions add at most transitionsMaxSec, the whole at most maxTotalSec
  if (transSec) {
    if (R.transitionsMaxSec != null && transSec > R.transitionsMaxSec + 0.01) lenErrors.push(`quick transitions add ${transSec.toFixed(1)}s; at most ${R.transitionsMaxSec}s${forcedNote}`);
    if (R.maxTotalSec != null && total > R.maxTotalSec + 0.05) (voiced && !planMode ? lenErrors : warnings).push(`the whole video runs ${total.toFixed(1)}s (narration ${(total - transSec).toFixed(1)}s + transitions ${transSec.toFixed(1)}s); at most ${R.maxTotalSec}s: drop a transition${forcedNote}`);
  }
  if (total - transSec > maxSec) (voiced && !planMode ? lenErrors : warnings).push(`${transSec ? "the narration" : "total length"} ${(total - transSec).toFixed(1)}s is over ${maxSec}s (${N.long ? "the long cut" : `the 45-55 s target${R.toleranceSec ? ` + ${R.toleranceSec} s tolerance` : ""}`}); trim the script (gate 1) or the pauses${forcedNote}`);
  const spoken = sb.scenes.filter((s) => !s.clip);
  const first = spoken[0];
  const hooked = sb.scenes.filter((s) => s.visual?.hook);
  for (const s of hooked) if (s !== first) errors.push(`scene "${s.id}": a screen hook (visual.hook) belongs on the first scene only`);
  if (sc?.screenHook) {
    const shown = first?.visual?.hook ?? "";
    if (!shown) errors.push(`the first scene has no screen hook: set visual.hook to the script's '## Screen hook' ("${sc.screenHook}")`);
    else if (normalizeForQuote(shown) !== normalizeForQuote(sc.screenHook)) errors.push(`the first scene's screen hook "${shown}" differs from the approved script's "${sc.screenHook}"`);
    for (const p of hookTextProblems(shown || sc.screenHook, { spokenHook: first?.narration ?? "", title: sc.title, lettering: cfg?.theme?.lettering })) (p.level === "error" ? errors : warnings).push(p.msg);
  } else if (sc) warnings.push("the script has no '## Screen hook'; the first frame has no hook text");
  // The Epic Paradox: one sound a scene, and only a bodily hook's impact in the first seconds (config sfx.maxPerScene)
  if (cfg?.sfx?.maxPerScene || cfg?.sfx?.openingSec) {
    let sounds = {}; try { sounds = JSON.parse(readFileSync(join(pub, "sfx/catalog.json"), "utf8")).sounds ?? {}; } catch { /* reported above */ }
    errors.push(...sfxLimitProblems(sb, cfg.sfx, { hookType: notesKeys(sc?.notes ?? "")["hook type"], sounds }));
  }
  // The Epic Paradox: a folk tale the script planned a label for shows it in one scene
  const folk = F.paradox ? traditionLabelIn(sc?.notes) : null;
  if (folk && !sb.scenes.some((s) => [s.visual?.title, s.visual?.caption].some((x) => String(x ?? "").trim().toUpperCase() === folk)))
    errors.push(`the script plans the label "${folk}", and no scene shows it: make it the caption of the scene that tells the folk tale`);
  const planned = sb.scenes.filter((s) => s.visual?.plan);
  const firstPlan = planned[0]?.visual.plan, lastPlan = planned.at(-1)?.visual.plan;
  for (const s of planned) {
    const p = s.visual.plan;
    if (p.opener && p.id !== firstPlan.id) errors.push(`painting ${p.id}: an opener belongs on the first painting only`);
    if (p.loopShift && p.id !== lastPlan.id) errors.push(`painting ${p.id}: a loopShift belongs on the last painting (the loop) only`);
  }
  if (firstPlan && !firstPlan.opener) warnings.push(`painting ${firstPlan.id}: no opener (face, eye or object): the first frame should open close on something that stops the scroll`);
  if (lastPlan && lastPlan.id !== firstPlan?.id && !lastPlan.loopShift && F.camera === "one-take") warnings.push(`painting ${lastPlan.id}: no loopShift: the loop back to the first painting should come back with one change (grade, flicker, ripple, darken)`);
  // hard cuts at the named moments (owner, 2026-12-19; niche format.hardCuts): the reversal scene (Notes
  // "Reversal: ¶N", one paragraph per scene) starts a take after a "cut"; the payoff cut comes after the reversal
  const HC = takesOf(F)?.hardCuts;
  if (HC && planned.length) {
    const order = [...new Set(planned.map((s) => s.visual.plan.id))];
    const trOf = (id) => planned.find((s) => s.visual.plan.id === id)?.visual.plan.transition;
    const cutInto = order.filter((id, i) => i > 0 && trOf(order[i - 1]) === "cut");
    const revScene = N.reversalAt ? spoken[N.reversalAt - 1] : null;
    const revId = revScene?.visual?.plan?.id;
    if (HC.includes("reversal")) {
      if (!N.reversalAt) warnings.push("hard cuts: the script names no 'Reversal: ¶N', so the reversal cut can't be checked");
      else if (revId && !cutInto.includes(revId)) warnings.push(`hard cuts: the reversal (paragraph ${N.reversalAt}, scene ${revScene.id}, painting ${revId}) doesn't start with a cut; give the painting before it transition "cut"`);
    }
    if (HC.includes("payoff")) {
      const after = cutInto.filter((id) => !revId || order.indexOf(id) > order.indexOf(revId));
      if (!after.length) warnings.push("hard cuts: no cut at the payoff (a painting after the reversal opened by a \"cut\" from the one before)");
    }
  }
}

const toMake = planMode ? (make ? makeToDo(make).map((m) => ({ folder: m.for && !m.ref.includes("/") ? m.for : "sheet", item: m.ref })) : itemsToMake(plan)) : [];
const makeNote = toMake.length ? `, ${toMake.length} wardrobe items to make${make ? " on this video's wardrobe sheet" : ""} (${toMake.map((t) => (t.item.includes("/") ? t.item : `${t.folder}/${t.item}`)).join(", ")})` : "";
let planNote = plan.length ? `, ${plan.length} planned paintings${planMode ? ` (${plan.filter((p) => p.placeholders).length} not made yet${makeNote})` : ""}` : "";
// camera moves and location sheets (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md; niche format flags)
if (cameraMovesOf(F) && plan.length) {
  // the hero move belongs on the reversal painting (Notes "Reversal: ¶N", one paragraph per scene) or the payoff (the
  // last two spoken scenes, where the send line sits)
  const scx = scriptPath && existsSync(scriptPath) ? parseScript(scriptPath) : null;
  const NK = notesKeys(scx?.notes);
  const spokenSc = sb.scenes.filter((s) => !s.clip && s.visual?.plan);
  const at = (i) => spokenSc[i]?.visual?.plan?.id;
  const allowed = [NK.reversalAt ? at(NK.reversalAt - 1) : null, at(spokenSc.length - 2), at(spokenSc.length - 1)].filter(Boolean);
  const cm = cameraMoveProblems(plan, allowed.length ? [...new Set(allowed)] : null);
  errors.push(...cm.errors); warnings.push(...cm.warnings.map((w) => `camera: ${w}`));
}
const LO = locationsOf(F);
if (LO && plan.length) {
  const lmake = locationsMake(sb);
  if (lmake === null && planMode) warnings.push("locations: this niche uses location sheets, but the plan has no locations object (write locations: { make: [] } when no new place is needed)");
  const lp = locationProblems(plan, lmake, LO);
  errors.push(...lp.errors); warnings.push(...lp.warnings);
  const pf = join(ROOT, "art", "videos", sb.meta.slug ?? "", "prompts", "paintings.json");
  if (existsSync(pf)) {
    let refs = [];
    try { refs = locationRefsIn(JSON.parse(readFileSync(pf, "utf8"))); } catch { warnings.push("prompts/paintings.json is not valid JSON; location references not counted"); }
    if (refs.length > LO.maxRefs) errors.push(`prompts/paintings.json: ${refs.length} location sheet references (${refs.map((r) => r.id).join(", ")}); at most ${LO.maxRefs} a video: keep the place in words for the rest`);
  }
  const todo = locationsToDo(lmake);
  if (todo.length) planNote += `, ${todo.length} location sheet${todo.length > 1 ? "s" : ""} to make (${todo.map((m) => m.ref).join(", ")})`;
}
// quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md; niche format.transitions)
if (sb.transitions?.length) {
  const TR = F.transitions;
  if (!TR) errors.push("transitions: this niche has no format.transitions (quick transitions are off)");
  else {
    if (sb.transitions.length > (TR.max ?? 4)) errors.push(`transitions: ${sb.transitions.length}; at most ${TR.max ?? 4} a video`);
    const ids = sb.scenes.map((s) => s.id);
    let t0 = 0;
    const startOf = new Map();
    // where each transition starts: the end of its scene minus its time on screen (a pause sits after the words, an
    // "over" one over the scene's last words)
    for (const s of sb.scenes) { t0 += s.durationSec; startOf.set(s.id, t0 - (transAll.get(s.id) ?? 0)); }
    const seen = new Set();
    let prevMotion = null, prevKind = null, prevStart = null;
    const chain = !!TR.anywhere;
    const timed = sb.scenes.some((s) => s.durationSec > 0);
    if (chain && !sb.clipChain) warnings.push("transitions anywhere (part L): the storyboard has no clipChain: true (the renderer plays the clips as takes only with it)");
    for (const t of sb.transitions) {
      if (!ids.includes(t.after)) { errors.push(`transition after "${t.after}": no such scene`); continue; }
      if (seen.has(t.after)) errors.push(`transition after "${t.after}": listed twice`);
      seen.add(t.after);
      if (t.after === ids.at(-1)) errors.push(`transition after "${t.after}": never after the last scene (the loop stays continuous)`);
      if ((startOf.get(t.after) ?? 0) < 2) errors.push(`transition after "${t.after}": never in the first 2 s (the hook)`);
      const i = ids.indexOf(t.after), nx = sb.scenes[i + 1];
      const sa = sb.scenes[i]?.visual?.src, sn = nx?.visual?.src;
      if (sa && sn && sa === sn) errors.push(`transition after "${t.after}": it falls inside a take (${sa}); quick transitions go between takes`);
      if (t.mode && !["over", "pause"].includes(t.mode)) errors.push(`transition after "${t.after}": mode is "over" or "pause"`);
      // "over" the narration works between takes too (owner, 2026-12-24; docs/prd-takes-first-joins.md part B)
      // part L: between any two paintings, never inside one painting's scenes
      const pa = sb.scenes[i]?.visual?.plan?.id, pn = nx?.visual?.plan?.id;
      if (pa && pn && pa === pn) errors.push(`transition after "${t.after}": it falls inside painting ${pa}; transitions go between two paintings`);
      if (t.kind && prevKind && t.kind === prevKind) warnings.push(`transition after "${t.after}": the same kind (${t.kind}) as the one before; no two transitions in a row alike`);
      prevKind = t.kind ?? prevKind;
      // the spacing and coverage checks apply to takes as well as to a clip chain (either may play over the words)
      if (timed) {
        const st = startOf.get(t.after) ?? 0;
        if (prevStart != null && st - prevStart < (TR.minGapSec ?? 4) - 0.01) warnings.push(`transition after "${t.after}": starts ${(st - prevStart).toFixed(1)}s after the one before; keep at least ${TR.minGapSec ?? 4}s between them so each painting is seen with its words`);
        prevStart = st;
        if (t.mode === "over" && sb.scenes[i].durationSec - t.sec < 1) warnings.push(`transition after "${t.after}": its scene is ${sb.scenes[i].durationSec.toFixed(1)}s, so the transition covers almost all of it; move it or make it a pause`);
      }
      if (t.src && !existsSync(join(pub, t.src))) errors.push(`transition after "${t.after}": missing clip renderer/public/${t.src}`);
      if (!t.src && !planMode) warnings.push(`transition after "${t.after}": no clip yet (the pause shows the next take's first frame)`);
      if (Math.abs(t.sec - (TR.sec ?? 2.5)) > 0.01) warnings.push(`transition after "${t.after}": ${t.sec}s on screen; the niche plays them for ${TR.sec ?? 2.5}s`);
      const mo = String(t.motion ?? "").toLowerCase().split(/\W+/).filter((w) => w.length > 3).slice(0, 4).join(" ");
      if (mo && prevMotion && mo === prevMotion) warnings.push(`transition after "${t.after}": looks like the one before (${mo}); no two transitions in a row alike`);
      prevMotion = mo || prevMotion;
    }
    const voicedFile = /\.voiced\.storyboard\.json$/i.test(file);
    if (voicedFile && !planMode) {
      // the voice step adds the pause: a scene before a transition must be at least that long after its last word
      for (const t of sb.transitions) {
        const s = sb.scenes.find((x) => x.id === t.after);
        if (!s || t.mode === "over") continue;
        const end = (startOf.get(t.after) ?? 0) + t.sec;
        // a small tolerance: the scene lengths are frame-rounded, so the next scene's first word can sit a hair before `end`
        const lastWord = caps.filter((w) => w.start < end - 0.05).at(-1);
        if (lastWord && lastWord.end > (startOf.get(t.after) ?? 0) + 0.05) errors.push(`transition after "${t.after}": words are still spoken in its pause; run the voice step again (it adds the pause)`);
      }
    }
    const overN = sb.transitions.filter((t) => t.mode === "over").length;
    planNote += `, ${sb.transitions.length} quick transition${sb.transitions.length > 1 ? "s" : ""} (${overN ? `${overN} over the words, ` : ""}+${transSec.toFixed(1)}s)`;
  }
}
for (const p of plan.filter((p) => p.handover === "quick")) {
  const lastScene = p.scenes.at(-1);
  if (!(sb.transitions ?? []).some((t) => t.after === lastScene)) warnings.push(`painting ${p.id}: its hand-over is "quick" but no transition follows its last scene (${lastScene})`);
}
report("storyboard", errors, warnings, `${sb.meta.slug}: ${sb.scenes.length} scenes, ${total.toFixed(1)}s${planNote}`);
