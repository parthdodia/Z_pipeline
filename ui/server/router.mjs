// API routes and media serving.
import { cineDetails, saveCut, savePrologue, cutRel, shotsRel } from "./cinematic.mjs";
import { nicheGuide } from "./nicheGuide.mjs";
import { createReadStream, statSync, existsSync, readFileSync, openSync, readSync, closeSync } from "node:fs";
import { pipeline } from "node:stream";
import { extname } from "node:path";
import {
  HttpError, safePath, toRel, assertSlug, checkWrite,
} from "./security.mjs";
import {
  exists, readText, readJsonSafe, listDir, listNiches, niche, readScript, ideaRel, scriptRel, pronunciations, pronunciationsAll, dossierRel, readDossier,
  pronunciationClips, paintings, clips, artExtras, charactersFor, characters, sbRel, voicedRel, reportRel, previewRel, previewMix, finalFor, sfxPanel,
  storyboardDrift, finalFolders, parseUploadDetails, readCommentOptions, backlog, worksheet, planStatus, artReadiness, nicheMusicTracks, videoMusicTracks, musicTracks, MUSIC_KEYS, MUSIC_STYLES, storyboardHash, detectMythology, testRenders, mtime, parseTables, atomicWrite, autoClimax,
  nameResearch, researchFor, namesRel, handAdded, addedRel, lengthInfo, trimMessage, transitionsInfo, clipPlayOrder, transitionsBoard, scan,
} from "./files.mjs";
import { legacyView, videoFormat, takesOf, storyboardLabelProblems, LABEL_MAX } from "../../scripts/lib.mjs";
import { evaluate, board, needsYouTotal, COLUMNS, STAGES, GATES, uploadedVideos, frozenAfterUpload } from "./board.mjs";
import { slugsIn } from "./board.mjs";
import { channel, nameCheck, videoFacts, epicMix, runResults, channelChoice } from "./channel.mjs";
import {
  enqueue, listJobs, getJob, cancel, retry, dismiss, readLog, jobsFor, failedCount, lastRun, runningCount, musicPending,
} from "./jobs.mjs";
import { saveFile, gate, setAside, markUploaded, addResult, newIdea, discardBacklog, discardVideo, makeTune, tuneStyle, editNames, setSeriesTune, setVoiceSpeed, updateStoryboardFromScript, pickComment } from "./edits.mjs";
import { subscribe, broadcast } from "./events.mjs";
import { wardrobeUpload, wardrobeSheetUpload } from "./wardrobeUpload.mjs";
import { requestCreditCheck } from "./openart.mjs";
import { getSettings, saveSettings, getCredits, saveCredits } from "./settings.mjs";
import { usage, spentOn, budgetFor } from "./credits.mjs";
import { fixRecords, undoFix, proposals } from "./fixes.mjs";
import { youtubePlan, instagramPlan } from "./publish.mjs";
import { thumbPreview } from "./thumbs.mjs";
import { smallPicture, SMALL_WIDTHS } from "./smallPictures.mjs";
import { isEleven, takeFor, TAKES_FILE, clipsNeedBoard } from "./claude.mjs";
import { joinsInfo } from "./joins.mjs";

// The Needs-you total across every niche evaluates every video (the slowest thing Studio does). index.mjs keeps it
// current (refreshed on file changes and job events, pushed to the page as "needs"); requests reuse that copy.
let needsCache = () => null;
export function setNeedsCache(f) { needsCache = f; }
const needsNow = () => needsCache() ?? needsYouTotal(jobsFor, failedCount());

export const ctx = {
  jobsFor,
  musicPending,
  evaluate: (n, slug) => evaluate(n, slug, jobsFor),
  canRenderFinal: (slug) => {
    const n = readJsonSafe(sbRel(slug))?.meta?.niche;
    if (!n) return false;
    return evaluate(n, slug, jobsFor).ok.previewOk;
  },
};

const json = (res, status, data) => {
  const body = JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(body);
};

async function readBody(req) {
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > 2 * 1024 * 1024) throw new HttpError(413, "request too large");
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new HttpError(400, "body must be JSON"); }
}

/** Respellings tested from Studio (clip file names lose the capitals that mark stress). */
const testedSays = (n, w) => [...new Set(listJobs().filter((j) => j.command === "pron-test" && j.state === "ok" && j.args?.niche === n && String(j.args?.word).toLowerCase() === w.toLowerCase()).flatMap((j) => j.args.says ?? []))];

const MOTIONS = ["push-in", "pull-out", "pan-left", "pan-right", "rise", "fall"];

// Yatra One's letter widths, as shares of the text size (A-Z, then the rest at their usual width)
const YATRA_W = Object.fromEntries([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c, i) => [c, [657, 694, 706, 766, 632, 582, 813, 742, 290, 353, 680, 607, 871, 742, 803, 649, 803, 679, 726, 647, 721, 647, 1108, 710, 591, 835][i] / 1000]));
const yatraWidth = (t) => [...t].reduce((a, c) => a + (YATRA_W[c] ?? (c === "'" ? 0.16 : c === " " ? 0.35 : 0.6)), 0);
// the widest line make_thumbnail.py takes in yatra, in text sizes: the big word, any other line (16:9 is the tighter)
const BIG_ROOM = 5.2, LINE_ROOM = 9.9;
/**
 * The screen hook as thumbnail lines: capitals, the last word big (when short), the rest in lines of up to 13. The Epic
 * Paradox marks its gold word itself: that word is the big line when the whole fits three rows, else nothing is big, so the
 * cover never turns another word gold than the first frame does.
 */
export function hookLines(hook) {
  const m = String(hook).toUpperCase().trim().replace(/[.!?]+$/, "").match(/^([^*]*)\*([^*]+)\*([^*]*)$/);
  if (m) {
    const rowsOf = (t) => t.split(/\s+/).filter(Boolean).reduce((r, w) => (r.length && yatraWidth(`${r.at(-1)} ${w}`) <= LINE_ROOM ? [...r.slice(0, -1), `${r.at(-1)} ${w}`] : [...r, w]), []);
    const after = m[3].replace(/^[.,!?]+/, ""), rows = [...rowsOf(m[1]), `*${m[2].trim()}*`, ...rowsOf(after)];
    return (yatraWidth(m[2].trim()) <= BIG_ROOM && rows.length <= 3 ? rows : rowsOf(m[1] + m[2] + m[3])).join("|");
  }
  const words = String(hook).toUpperCase().replace(/[.!?]+$/, "").split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const big = words.length > 1 && words[words.length - 1].length <= 8 ? words.pop() : null;
  const rows = [];
  for (const w of words) {
    if (rows.length && (rows[rows.length - 1] + " " + w).length <= 13) rows[rows.length - 1] += " " + w;
    else rows.push(w);
  }
  return [...rows, ...(big ? [`*${big}*`] : [])].join("|");
}

/**
 * What the thumbnails start from in Studio (owner, 2026-12-18: "the name the pipeline decides, I can change it"):
 * the words and painting from the kit's THUMBNAIL note (either wording: 'Text "A|*B*"' or 'screen hook "A|*B*"',
 * 'scene 4' or 'painting 1'), else the script's ## Screen hook and painting 1; and the style and colours
 * make_thumbnail.py would pick (config thumbnail.byMythology by the video's mythology, else thumbnail.style;
 * thumbnail.palette; else yatra in silver-bronze, owner 2026-12-24).
 */
function thumbDefaults(n, slug, details, cfg, sb, voiced) {
  const note = (String(details ?? "").match(/THUMBNAILS?\b[^:]*:([\s\S]*?)(?:\n- [A-Z]|$)/) ?? [])[1] ?? "";
  let lines = (note.match(/"([^"]*\|[^"]*)"/) ?? [])[1] ?? null;
  if (!lines) {
    const sc = exists(scriptRel(n, slug)) ? readText(scriptRel(n, slug)) : "";
    const hook = (sc.match(/^## Screen hook\s*\r?\n+([^\r\n#]+)/m) ?? [])[1];
    if (hook) lines = hookLines(hook.trim());
  }
  const all = paintings(slug).map((p) => p.path);
  const num = (note.match(/(?:scene|painting)\s+(\d+)/i) ?? [])[1] ?? "1";
  const painting = all.find((p) => new RegExp(`/scene-${num}-`).test(p)) ?? null;
  const th = cfg?.thumbnail ?? {};
  let myth = readJsonSafe(`${finalFor(slug)?.folder}/video.json`)?.mythology ?? null;
  if (!myth) myth = (String(voiced?.audio?.music ?? sb?.audio?.music ?? "").match(/music-([a-z]+)-/) ?? [])[1] ?? null;
  const by = th.byMythology ?? {};
  const style = (myth && by[myth]) || by["*"] || th.style || "yatra";
  const palette = th.palette ?? "silver-bronze";
  return { lines, painting, style, palette, mythology: myth };
}

const videoDetails = (n, slug, live = false) => scan(() => readVideoDetails(n, slug, live));
function readVideoDetails(n, slug, live) {
  if (!listNiches().includes(n)) throw new HttpError(404, "no such niche");
  assertSlug(slug);
  if (!slugsIn(n).includes(slug)) throw new HttpError(404, "no such video");
  // an uploaded video shows its leftovers as not needed, unless the owner reopened it (?live=1)
  const v = live ? evaluate(n, slug, jobsFor) : frozenAfterUpload(evaluate(n, slug, jobsFor));
  const info = niche(n);
  // a video made before its niche's current rules sees the old format and intro/outro (owner, 2026-12-12)
  const cfgV = v.legacy ? legacyView(info.cfg) : info.cfg;
  const st = v.status;
  const reel = v.cinematic ? cineDetails(n, slug) : null; // a wordless reel (docs/prd-cinematic-niche.md)
  const sc = exists(scriptRel(n, slug)) ? readScript(n, slug) : null;
  const pron = pronunciationsAll(n);   // shared by every niche (owner, 2026-12-19)
  const entryFor = (w) => Object.entries(pron).find(([k]) => k.toLowerCase() === w.toLowerCase())?.[1] ?? null;
  const sb = readJsonSafe(sbRel(slug));
  const voiced = readJsonSafe(voicedRel(slug));
  const assetDir = `renderer/public/assets/${slug}`;
  const fin = finalFor(slug);
  const details = fin?.details ? readText(fin.details) : null;
  const last = (c) => {
    const j = lastRun(c, slug);
    return j ? { id: j.id, state: j.state, at: j.endedAt, summary: j.summary, results: j.results, outputs: j.outputs } : null;
  };
  return {
    ...v,
    facts: videoFacts(n, slug),
    nicheInfo: { name: n, painted: info.painted, color: info.color, visualTypes: info.cfg?.format?.visualTypes ?? [],
      // one take (owner, 2026-12-12; every niche from 2026-12-15): transitions, snaps and punch-ins are shown and
      // editable; a video made before its niche switched keeps drift (format.videoLimits[slug].camera)
      camera: videoFormat(info.cfg?.format, slug)?.camera ?? "drift",
      // camera-led takes (owner, 2026-12-16): one long take per two paintings; null = a clip per painting
      takes: v.legacy ? null : takesOf(videoFormat(info.cfg?.format, slug)),
      // insert crops (owner, 2026-12-19; niche format.inserts): editable on clip scenes; null = not used in this niche
      inserts: v.legacy ? null : videoFormat(info.cfg?.format, slug)?.inserts ?? null,
      // v3.0: no names gate; Studio applies the web check's high-confidence respellings in every niche
      // v3.0 videos always get the high-confidence respellings; videos made before v3.0 keep the niche's old choice
      namesAutoApprove: v.legacy ? info.cfg?.names?.autoApprove !== false : true,
      // locked per niche (Overview, v3.0): the look and the voice come from config.json, never per video
      locked: info.cfg ? { look: info.cfg.theme?.look ?? null, font: info.cfg.theme?.fontFamily ?? null, colours: { background: info.cfg.theme?.background, text: info.cfg.theme?.text, accent: info.cfg.theme?.accent },
        voice: info.cfg.tts?.voice ?? null, engine: info.cfg.tts?.engine ?? null, speed: info.cfg.tts?.speed ?? null, lang: info.cfg.tts?.lang ?? null } : null,
      // the intro/outro videos: shown as the bookend scenes' thumbnails (those scenes have no picture)
      bookendVideos: { intro: cfgV?.bookends?.intro?.video ?? null, outro: cfgV?.bookends?.outro?.video ?? null },
      limits: cfgV ? { minSec: cfgV.format.minSec, maxSec: cfgV.format.maxSec, maxHookWords: cfgV.format.maxHookWords ?? null, maxPaintings: cfgV.format.maxPaintings ?? null,
        beats: cfgV.format.beats ?? null, wordsMin: cfgV.format.wordsMin ?? null, wordsMax: cfgV.format.wordsMax ?? null, maxClips: cfgV.format.maxClips ?? null, budgetCredits: cfgV.format.budgetCredits ?? null } : null },
    // v3.0: OpenArt credits spent on this video against the niche's hard cap
    // videos made before v3.0 have no credit cap (owner, 2026-12-08); their spend is still shown
    budget: budgetFor(n, slug, v.legacy ? null : info.cfg?.format?.budgetCredits ?? null),
    // the take prompts as written for OpenArt (owner, 2026-12-21: shown on the Clips grid), by take name
    takePrompts: (() => { const tf = readJsonSafe(TAKES_FILE(slug)); return tf?.takes ? Object.fromEntries(tf.takes.map((t) => [t.name, { prompt: t.prompt ?? null, seconds: t.seconds ?? null, references: t.references ?? [], hold: t.hold ?? null, made: tf.made ?? null }])) : null; })(),
    // quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): plan, sheet, panels, clips; null when off
    transitions: info.cfg?.format?.transitions ? { cfg: info.cfg.format.transitions, ...(transitionsInfo(slug) ?? { items: [], panels: [], sheet: null, appliedCount: 0 }),
      // PRD part J: transitions the scene plan asked for whose clip is not made yet (priced with the takes)
      planned: (readJsonSafe(sbRel(slug))?.transitions ?? []).filter((t) => !t.src).length,
      // PRD part K: the transitions storyboard (joins between takes, quick or continuous), after gate 2
      board: v.legacy ? null : (() => { try { return transitionsBoard(n, slug); } catch (e) { return { error: e.message }; } })(),
      // Make the clips is refused until the board is made (clipsNeedBoard): the Clips card disables it and points here
      needsBoard: !v.legacy && clipsNeedBoard(n, slug) } : null,
    // seamless joins (owner, 2026-12-21): the take check, the preview check and whether the joins are current
    joins: (() => { try { return joinsInfo(slug); } catch { return null; } })(),
    // ElevenLabs audio (owner, 2026-12-21): the take in use, whether it still matches the words, and the estimates
    eleven: isEleven(n) ? (() => { const t = takeFor(slug); return { ...t, voiced: exists(voicedRel(slug)), voiceName: info.cfg?.tts?.voiceName ?? null,
      narrationEstimate: Math.max(50, Math.ceil(t.chars * 0.55)), musicEstimate: 1050 }; })() : null,
    // v3.0: the per-video voice speed (Sound card); null = the niche's config speed
    voiceSettings: { speed: st.voice?.speed ?? null, configSpeed: info.cfg?.tts?.speed ?? null, voice: info.cfg?.tts?.voice ?? null },
    // v3.1 (owner, 2026-12-16): the measured spoken length against the cap; art waits for it. null for older videos
    length: (() => { const L = lengthInfo(n, slug, st.voice?.speed ?? null); return L ? { ...L, trimMessage: L.over ? trimMessage(L) : null } : null; })(),
    idea: exists(ideaRel(n, slug)) ? { path: ideaRel(n, slug), text: readText(ideaRel(n, slug)) } : null,
    // the fact sheet (v3.0; older videos: the lore dossier): the facts with their sources, no gate
    dossier: exists(dossierRel(n, slug)) ? (() => { try { return readDossier(n, slug); } catch { return null; } })() : null,
    script: sc ? { ...sc, md: undefined, path: scriptRel(n, slug) } : null,
    // web: the Claude "names" run's suggestion (respelling, IPA, sources); never approved by itself
    // added: the owner added this name by hand (with their own respelling in mine, when they typed one)
    names: (() => {
      const r = nameResearch(n, slug);
      const hand = handAdded(n, slug);
      return (sc?.names ?? []).map((w) => {
        const h = hand.find((a) => a.word.toLowerCase() === w.toLowerCase());
        return { word: w, entry: entryFor(w), clips: pronunciationClips(n, w), tested: testedSays(n, w), web: researchFor(r, w), added: !!h, mine: h?.say ?? null };
      });
    })(),
    namesFile: exists(namesRel(n, slug)) ? namesRel(n, slug) : null,
    art: info.painted || paintings(slug).length ? {
      paintings: paintings(slug).map((p) => ({ ...p, mtime: mtime(p.path), approved: st.gates.art?.paintings?.[p.file] === "approved", repaint: st.gates.art?.repaint?.[p.file] ?? null })),
      clips: clipPlayOrder(slug, clips(slug)).map((c) => ({ ...c, mtime: mtime(c.path), approved: st.gates.art?.clips?.[c.file] === "approved" })),
      ...artExtras(slug),
      notesText: artExtras(slug).notes ? readText(artExtras(slug).notes) : null,
      // the plan's cast (main character and anyone in two or more paintings); art-notes for videos without a plan
      characters: (() => { const r = artReadiness(slug, st.gates); const cast = r ? new Set(r.cast.map((c) => c.folder)) : null; return cast ? characters().filter((c) => cast.has(c.name)) : charactersFor(slug); })().map((c) => {
        const a = st.gates.art?.sheets?.[c.name];
        const w = st.gates.art?.wardrobes?.[c.name];
        return { ...c, approvedHere: !!c.file && (a === c.file || (a === "approved" && /-sheet-v1\.png$/.test(c.file))),
          wardrobeApprovedHere: !!c.wardrobe?.file && w === c.wardrobe.file };
      }),
      approvedAt: st.gates.art?.approvedAt ?? null,
      // box by box on the Art tab: what is missing or waiting for approval (null without a storyboard plan)
      ready: artReadiness(slug, st.gates),
    } : null,
    storyboard: sb ? {
      path: sbRel(slug), mtime: mtime(sbRel(slug)), meta: sb.meta,
      // where the narration stops matching the script, or null (Scene Planning: "Update scene plan from script")
      drift: storyboardDrift(n, slug),
      scenes: sb.scenes.map((s) => ({ id: s.id, clip: s.clip ?? null, narration: s.narration, durationSec: s.durationSec, source: s.source ?? null, visual: s.visual })),
      assets: listDir(assetDir, (d) => d.isFile()).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !/\.(depth|mask)\.png$/i.test(f)),
      // AI clips in the assets, for the scene editor (approved = approved on the Art tab)
      clipAssets: listDir(assetDir, (d) => d.isFile()).filter((f) => /^clip-[\w.-]+\.mp4$/i.test(f)).map((f) => ({ file: f, approved: st.gates.art?.clips?.[f] === "approved" })),
      depthMissing: listDir(assetDir, (d) => d.isFile()).filter((f) => /\.png$/i.test(f) && !/\.(depth|mask)\.png$/i.test(f) && /^scene-/.test(f) && !exists(`${assetDir}/${f.replace(/\.png$/i, ".depth.png")}`)),
      motions: MOTIONS,
      // on-screen label problems (owner, 2026-12-12: scripts/lib.mjs labelProblems) and the one-row limits
      labels: { problems: storyboardLabelProblems(sb), max: LABEL_MAX },
      // the planned paintings (storyboard plan) and how far the art is; null when nothing is planned
      plan: planStatus(slug, st.gates.art),
    } : null,
    voice: voiced ? {
      path: voicedRel(slug), mtime: mtime(voicedRel(slug)),
      total: voiced.scenes.reduce((a, s) => a + (s.durationSec || 0), 0),
      music: voiced.audio?.music ?? null, musicVolume: voiced.audio?.musicVolume ?? null,
      voiceFile: voiced.audio?.voice ? `renderer/public/${voiced.audio.voice}` : null,
      scenes: voiced.scenes.map((s) => {
        const a = `${assetDir}/scene-${s.id}.wav`;
        return { id: s.id, narration: s.narration, durationSec: s.durationSec, audio: exists(a) ? a : null };
      }),
      report: exists(reportRel(slug)) ? readText(reportRel(slug)) : null,
    } : null,
    reel,
    preview: reel ? { path: reel.preview?.path ?? null, mtime: reel.preview?.mtime ?? 0, notes: st.gates.preview?.notes ?? [], mix: null, hasMusic: false, sfx: null }
    : exists(previewRel(slug)) ? {
      path: previewRel(slug), mtime: mtime(previewRel(slug)), notes: st.gates.preview?.notes ?? [],
      // the music on its own (render.mjs --preview), played with the preview so its level can be set live
      mix: (() => {
        const m = previewMix(slug);
        if (!m) return null;
        return { stem: m.stem, stemMtime: mtime(m.stem), stemLevel: m.stemLevel, maxLevel: m.maxLevel ?? m.stemLevel,
          level: voiced?.audio?.musicVolume ?? 0.08, approvedLevel: st.gates.preview?.approvedAt ? st.gates.preview?.musicVolume ?? null : null };
      })(),
      hasMusic: !!voiced?.audio?.music,
      // the sound effects (owner, 2026-12-14): cues, library, the preview's separate sound track
      sfx: sfxPanel(slug, niche(n).cfg),
    } : { path: null, notes: st.gates.preview?.notes ?? [], mix: null, sfx: null },
    final: fin ? {
      folder: fin.folder, versions: fin.versions, thumbs: fin.thumbs.map((t) => ({ path: t, mtime: mtime(t) })),
      details: details ? { path: fin.details, text: details, sections: parseUploadDetails(details) } : null,
      // the first-comment options the owner picks from before approving the kit (owner, 2026-12-17)
      comment: readCommentOptions(slug),
      // what the current thumbnails say and show, from the kit's THUMBNAIL note ("scene 1 ... Text "A|*B*""),
      // so "Remake thumbnails" starts from them (owner, 2026-12-12)
      thumbNow: thumbDefaults(n, slug, details, info.cfg, sb, voiced),
    } : null,
    music: {
      nicheDefault: info.cfg?.music ? { file: info.cfg.music.file, volume: info.cfg.music.volume ?? 0.08, license: info.cfg.music.license ?? null } : null,
      chosen: sb?.audio?.music ?? null, chosenVolume: sb?.audio?.musicVolume ?? null,
      inVoiced: voiced?.audio?.music ? { src: voiced.audio.music, path: `renderer/public/${voiced.audio.music}`, volume: voiced.audio.musicVolume ?? null } : null,
      tracks: musicTracks(slug),
      keys: Object.keys(MUSIC_KEYS),
      styles: Object.entries(MUSIC_STYLES).map(([k, s]) => ({ key: k, label: s.label, instruments: s.instruments })),
      detected: detectMythology(n, slug),
      style: tuneStyle(n, slug),
      pending: musicPending(slug),
      nicheHasMusic: !!info.cfg?.music,
      approved: st.music?.approved ?? null,
      autoClimax: autoClimax(slug),
      scenes: (sb?.scenes ?? []).map((s) => s.id),
      // ElevenLabs music for every niche (owner, 2026-12-23): what the Make the music button needs
      eleven: { estimate: 1050, voiced: !!voiced, needTake: isEleven(n) && !takeFor(slug).matches },
    },
    paintingChoices: reel ? reel.clips.map((c) => c.panelFile?.path).filter(Boolean) : [...paintings(slug).map((p) => p.path)],
    claude: { sessions: st.claude ?? {}, enabled: getSettings().claudeRuns, credits: getCredits() },
    lastRuns: {
      "check-dossier": last("check-dossier"), "check-script": last("check-script"), validate: last("validate"), voice: last("voice"),
      preview: last(reel ? "cine-preview" : "preview"), final: last(reel ? "cine-final" : "final"), "pron-scan": last("pron-scan"), thumbs: last("thumbs"), depth: last("depth"),
      joins: last("joins"), "sfx-vary": last("sfx-vary"), seekable: last("seekable"), rules: last("rules"),
    },
    // fix runs from the cards (docs/prd-in-app-fixes.md): what each changed, its escalations, Undo
    fixes: fixRecords(slug),
  };
}

/** The local source library (sources/catalog.json + each work's meta.json once downloaded). */
function sourceLibrary() {
  const cat = readJsonSafe("sources/catalog.json") ?? { works: [], next: [] };
  return {
    works: (cat.works ?? []).map((w) => ({ ...w, meta: readJsonSafe(`sources/${w.id}/meta.json`) })),
    next: cat.next ?? [],
  };
}

function library(n) {
  if (!listNiches().includes(n)) throw new HttpError(404, "no such niche");
  const fcReadme = exists("FinalCut/README.md") ? readText("FinalCut/README.md") : "";
  const idx = parseTables(fcReadme).find((t) => t.headers.some((h) => /uploaded/i.test(h)));
  return {
    characters: characters(),
    // the shared wardrobe library (owner, 2026-12-17): art/wardrobes/<mythology>/catalog.json
    wardrobes: (exists("art/wardrobes") ? listDir("art/wardrobes", (d) => d.isDirectory()) : []).map((m) => {
      const cat = readJsonSafe(`art/wardrobes/${m}/catalog.json`);
      return cat ? { mythology: m, items: Object.entries(cat.items ?? {}).map(([id, it]) => ({ id, ref: `${m}/${id}`, ...it, paths: it.files.map((f) => `art/wardrobes/${m}/${f}`) })) } : null;
    }).filter(Boolean),
    // the shared location library (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md): one sheet per recurring
    // place, art/locations/<mythology>/catalog.json, with the videos whose plans are set there
    locations: (() => {
      const myths = exists("art/locations") ? listDir("art/locations", (d) => d.isDirectory()) : [];
      if (!myths.length) return [];
      const usedBy = new Map();
      for (const f of listDir("storyboards", (d) => d.isFile()).filter((x) => /\.storyboard\.json$/.test(x) && !x.includes(".voiced."))) {
        const sb = readJsonSafe(`storyboards/${f}`);
        for (const s of sb?.scenes ?? []) {
          const ref = s.visual?.plan?.location;
          if (!ref) continue;
          const set = usedBy.get(ref) ?? new Set();
          set.add(sb.meta?.slug ?? f.replace(/\.storyboard\.json$/, ""));
          usedBy.set(ref, set);
        }
      }
      return myths.map((m) => {
        const cat = readJsonSafe(`art/locations/${m}/catalog.json`);
        return cat ? { mythology: m, places: Object.entries(cat.places ?? {}).map(([id, p]) => ({ id, ref: `${m}/${id}`, ...p, path: `art/locations/${m}/${p.file}`, preview: `art/locations/${m}/${p.preview ?? p.file}`, usedBy: [...(usedBy.get(`${m}/${id}`) ?? [])] })) } : null;
      }).filter(Boolean);
    })(),
    music: nicheMusicTracks(),
    videoMusic: videoMusicTracks(),
    niches: listNiches().map((x) => {
      const i = niche(x);
      return {
        name: x, error: i.error, color: i.color, archived: !!i.cfg?.archived,
        files: ["config.json", "niche.md", "style-sheet.md", "script-guide.md"].filter((f) => exists(`niches/${x}/${f}`)).map((f) => `niches/${x}/${f}`),
        music: i.cfg?.music ?? null,
      };
    }),
    finalCut: { folders: finalFolders(), index: idx ? { headers: idx.headers, rows: idx.rows } : null },
    pronunciations: pronunciations(n),
    // what the voice uses besides the niche's own: other niches' checked names, and where niches disagree
    pronShared: pronunciationsAll(n),
    // each word's test clips (out/pronunciation/<niche>/<word>/), for Edit in Library > Pronunciations
    pronClips: Object.fromEntries(Object.keys(pronunciations(n)).map((w) => [w, pronunciationClips(n, w)])),
    // the niche's series tune and the tunes it can pick from (Library > Music; owner, 2026-11-28)
    seriesTune: (() => {
      const m = niche(n).cfg?.music;
      if (!m?.style || !MUSIC_STYLES[m.style]?.modes) return null;
      // every niche's tunes can be picked (owner, 2026-12-19: the Library is shared by all niches); this niche's first
      const tracks = [n, ...listNiches().filter((x) => x !== n)].flatMap((tn) => listDir(`niches/${tn}/music`, (d) => d.isFile()).filter((f) => /\.wav$/i.test(f)).map((f) => {
        const path = `niches/${tn}/music/${f}`;
        const side = readJsonSafe(path.replace(/\.wav$/i, ".json"));
        return { path, file: f, niche: tn, mode: side?.mode ?? null, style: side?.style ?? null, licensed: !!side?.license, key: side?.key ?? null, bpm: side?.bpm ?? null, seconds: side?.seconds ?? null, seed: side?.seed ?? null, mtime: mtime(path) };
      })).sort((x, y) => Number(y.niche === n) - Number(x.niche === n) || y.mtime - x.mtime);
      return { style: m.style, label: MUSIC_STYLES[m.style].label, modes: MUSIC_STYLES[m.style].modes, current: m.file, perVideo: m.perVideo !== false, tracks };
    })(),
    testRenders: testRenders(),
    sources: sourceLibrary(),
  };
}

/** Plain text files the editor may open (read side of the §6 rules). */
const READABLE = ["ideas", "storyboards", "FinalCut", "niches", "art"];
function readFileApi(rel) {
  const p = toRel(safePath(rel, READABLE));
  if (!/\.(md|json|txt)$/i.test(p)) throw new HttpError(400, "only .md, .json, .txt");
  if (!exists(p)) throw new HttpError(404, "not found");
  return { path: p, text: readText(p), mtime: mtime(p) };
}

export async function handleApi(req, res, url, port) {
  const method = req.method;
  const parts = url.pathname.split("/").filter(Boolean).slice(1).map(decodeURIComponent); // after "api"
  const q = url.searchParams;
  if (method !== "GET" && method !== "HEAD") {
    const bad = checkWrite(req, port);
    if (bad) throw new HttpError(403, `write refused: ${bad}`);
  }
  const [a, b, c, d] = parts;
  // a one-off wardrobe item the owner generated (owner, 2026-12-21): the image itself is the body, not JSON
  // the whole combined sheet the owner generated from its one prompt (owner, 2026-12-22)
  if (method === "POST" && a === "wardrobe-sheet-upload" && b && c) {
    const r = await wardrobeSheetUpload(b, c, String(q.get("key") ?? ""), req);
    broadcast("files", { paths: [r.upload, r.cut, `storyboards/${c}.storyboard.json`] });
    return json(res, 200, r);
  }
  if (method === "POST" && a === "wardrobe-upload" && b && c) {
    const r = await wardrobeUpload(b, c, String(q.get("item") ?? ""), req);
    broadcast("files", { paths: [r.upload, r.cut, `storyboards/${c}.storyboard.json`] });
    return json(res, 200, r);
  }
  const body = method === "POST" || method === "PUT" ? await readBody(req) : null;

  if (method === "GET") {
    if (a === "ping") return json(res, 200, { app: "pipeline-studio" });
    if (a === "events") return subscribe(req, res);
    if (a === "meta") return json(res, 200, {
      channel: channel(),
      niches: listNiches().map((n) => ({ name: n, color: niche(n).color, painted: niche(n).painted, archived: !!niche(n).cfg?.archived })),
      columns: COLUMNS, stages: STAGES, gates: GATES, settings: getSettings(), credits: getCredits(),
      needsYou: needsNow(), running: runningCount(),
    });
    if (a === "board") {
      const n = q.get("niche") || channel();
      // "all": every niche on one board (owner, 2026-12-11); backlog cards then carry their niche
      if (n !== "all" && !listNiches().includes(n)) throw new HttpError(404, "no such niche");
      const names = n === "all" ? listNiches() : [n];
      const cards = [], backlogCards = [];
      for (const x of names) {
        const cap = niche(x).cfg?.format?.budgetCredits ?? null;
        // v3.0: each card carries its credits spent against the cap (budget bar)
        cards.push(...board(x, jobsFor).map((c) => {
          // the last "Check against today's rules" (Board: Check every video)
          const r = lastRun("rules", c.slug);
          const rules = r ? { at: r.endedAt, errors: r.results?.error?.length ?? 0, warns: r.results?.warn?.length ?? 0, id: r.id } : null;
          return { ...c, budget: { spent: spentOn(c.slug), cap: c.legacy ? null : cap }, rules };
        }));
        if (!niche(x).cfg?.archived) backlogCards.push(...backlog(x).cards.map((c) => ({ ...c, niche: x })));
      }
      return json(res, 200, { niche: n, cards, backlog: backlogCards, needsYou: needsNow(), running: runningCount() });
    }
    if (a === "video" && b && c) return json(res, 200, videoDetails(b, c, q.get("live") === "1"));
    if (a === "niches") return json(res, 200, { niches: nicheGuide() }); // Settings > Niches
    if (a === "backlog" && b) {
      if (!listNiches().includes(b)) throw new HttpError(404, "no such niche");
      // title (first heading), topic, series episode and whether work has begun, for the "Create next" list
      const rows = backlog(b).cards;
      const ideas = slugsIn(b).filter((s) => exists(ideaRel(b, s))).map((s) => {
        const text = readText(ideaRel(b, s));
        const line = (re) => text.match(re)?.[1]?.trim() ?? null;
        const ep = line(/^-\s*Series:.*?\bepisode\s+(\d+)/im);
        const rank = line(/^-\s*Rank:\s*(\d+)/im);
        return {
          slug: s, path: ideaRel(b, s), text, ...(({ epic, hookType }) => ({ epic, hookType }))(videoFacts(b, s, rows)), hasScript: exists(scriptRel(b, s)) || exists(shotsRel(b, s)), hasSources: exists(dossierRel(b, s)),
          title: line(/^#\s+(.+)$/m), topic: line(/^-\s*Topic:\s*(.+)$/im), episode: ep ? +ep : null, rank: rank ? +rank : null,
          archived: readJsonSafe(`ideas/${b}/${s}.status.json`)?.archived === true,
        };
      });
      return json(res, 200, { ...backlog(b), worksheet: worksheet(b), ideas, mix: niche(b).cfg?.archived ? null : epicMix(b) });
    }
    if (a === "library" && b) return json(res, 200, library(b));
    if (a === "name" && b) return json(res, 200, nameCheck(assertSlug(b)));
    if (a === "run-results") return json(res, 200, runResults());
    if (a === "uploaded" && !b) return json(res, 200, { videos: uploadedVideos() });
    if (a === "youtube" && b && c) return json(res, 200, youtubePlan(b, c, ctx));
    if (a === "instagram" && b && c) return json(res, 200, instagramPlan(b, c, ctx));
    if (a === "jobs" && !b) return json(res, 200, { jobs: listJobs() });
    if (a === "jobs" && b && c === "log") return json(res, 200, { log: readLog(b) });
    if (a === "jobs" && b) { const j = getJob(b); if (!j) throw new HttpError(404, "no such job"); return json(res, 200, j); }
    if (a === "file") return json(res, 200, readFileApi(q.get("path") ?? ""));
    if (a === "settings") return json(res, 200, getSettings());
    if (a === "todo") return json(res, 200, readJsonSafe("docs/todo.json") ?? { items: [] });
    if (a === "credits") return json(res, 200, usage());
    if (a === "proposals" && !b) return json(res, 200, { proposals: proposals() });
  }
  if (method === "PUT" && a === "file") return json(res, 200, await saveFile(body, ctx));
  if (method === "POST") {
    if (a === "channel") { const r = channelChoice(body); broadcast("files", { paths: [] }); return json(res, 200, r); }
    if (a === "ideas" && b) return json(res, 200, newIdea(b, body));
    if (a === "music" && b && c === "series") return json(res, 200, await setSeriesTune(b, body));
    if (a === "backlog" && b && c === "discard") return json(res, 200, discardBacklog(b, body));
    if (a === "discard" && b && c) { const r = discardVideo(b, c, body, jobsFor); broadcast("files", { paths: r.moved }); return json(res, 200, r); }
    if (a === "cut" && b && c) { if (!listNiches().includes(b)) throw new HttpError(404, "no such niche"); const r = saveCut(b, c, body, jobsFor); broadcast("files", { paths: [cutRel(c)] }); return json(res, 200, r); }
    if (a === "prologue" && b && c) { if (!listNiches().includes(b)) throw new HttpError(404, "no such niche"); const r = savePrologue(b, c, body, jobsFor); broadcast("files", { paths: [shotsRel(b, c)] }); return json(res, 200, r); }
    if (a === "gate" && b && c && d) return json(res, 200, { status: await gate(b, c, d, body, ctx) });
    if (a === "names" && b && c) { const r = editNames(b, c, body); broadcast("files", { paths: [addedRel(b, c)] }); return json(res, 200, r); }
    if (a === "art" && b && c === "aside") return json(res, 200, setAside(b, body));
    if (a === "tune" && b && c) {
      const j = makeTune(b, c, { style: body?.style ?? null, key: body?.key ?? "auto", apply: body?.apply !== false,
        ...(body?.climax === "auto" || body?.climax === undefined ? {} : { climax: body.climax || null, climaxScenes: Number(body?.climaxScenes ?? 2) }) });
      if (!j) throw new HttpError(409, "No tune made: this niche has no background music, the style is unknown, or a tune is already being made.");
      return json(res, 200, { id: j.id });
    }
    if (a === "uploaded" && b && c) return json(res, 200, markUploaded(b, c, body, ctx));
    if (a === "thumb-preview" && !b) return json(res, 200, await thumbPreview(body));
    if (a === "kit-comment" && b && c) { const r = pickComment(b, c, body); broadcast("files", { paths: [finalFor(c)?.details].filter(Boolean) }); return json(res, 200, r); }
    if (a === "results" && b && c) return json(res, 200, addResult(b, c, body, ctx));
    if (a === "voice-speed" && b && c) { const r = setVoiceSpeed(b, c, body); broadcast("files", { paths: [] }); return json(res, 200, r); }
    if (a === "storyboard-from-script" && b && c) { const r = updateStoryboardFromScript(b, c, body, ctx); broadcast("files", { paths: [`storyboards/${c}.storyboard.json`] }); return json(res, 200, r); }
    if (a === "fix-undo" && b && c) { const r = undoFix(b, assertSlug(c), body?.job); broadcast("files", { paths: r.restored }); return json(res, 200, r); }
    if (a === "jobs" && !b) {
      if (!body?.command) throw new HttpError(400, "command required");
      const j = enqueue(String(body.command), body.args ?? {}, ctx);
      return json(res, 200, { id: j.id, job: getJob(j.id) && { ...getJob(j.id), _spawn: undefined } });
    }
    if (a === "jobs" && b && c === "cancel") return json(res, 200, cancel(b));
    if (a === "jobs" && b && c === "retry") { const j = retry(b, ctx); return json(res, 200, { id: j.id }); }
    if (a === "jobs" && b && c === "dismiss") return json(res, 200, dismiss(b));
    if (a === "settings") return json(res, 200, saveSettings(body));
    if (a === "todo" && b) {
      // Only ticks an item done or not done (docs/todo.json); the list itself is written in chat.
      const t = readJsonSafe("docs/todo.json") ?? { items: [] };
      const item = t.items?.find((i) => i.id === b);
      if (!item) throw new HttpError(404, "no such to-do item");
      item.done = !!body?.done; item.doneAt = item.done ? new Date().toISOString() : null;
      atomicWrite("docs/todo.json", JSON.stringify(t, null, 2) + "\n");
      broadcast("files", { paths: ["docs/todo.json"] });
      return json(res, 200, t);
    }
    if (a === "credits" && b === "check") { requestCreditCheck(body?.reason === "art estimate" ? "for an art estimate" : "on request", { now: true, force: true }); return json(res, 200, getCredits()); }
    if (a === "credits") { const c = saveCredits(body); broadcast("credits", { credits: getCredits() }); return json(res, 200, c); }
  }
  throw new HttpError(404, "no such endpoint");
}

// ---------- media (range-served, allowed folders only) ----------
const MEDIA_ROOTS = ["ui/state/fix", "ui/state/thumbs", "FinalCut", "out", "art", "renderer/public/assets", "archive/renderer-assets", "renderer/public/sfx", "sfx-sources/candidates"];
const MEDIA_TYPES = {
  ".mp4": "video/mp4", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
};
export async function serveMedia(req, res, url) {
  const raw = url.pathname.slice("/media/".length);
  let rel;
  try { rel = decodeURIComponent(raw); } catch { throw new HttpError(400, "bad path"); }
  const nicheMedia = listNiches().flatMap((n) => ["voice", "video", "music"].map((s) => `niches/${n}/${s}`));
  const p = safePath(rel, [...MEDIA_ROOTS, ...nicheMedia]);
  const type = MEDIA_TYPES[extname(p).toLowerCase()];
  if (!type) throw new HttpError(403, "not a media file");
  if (!existsSync(p)) throw new HttpError(404, "not found");
  const st = statSync(p);
  if (!st.isFile()) throw new HttpError(404, "not found");
  // ?w=480: a small copy of a picture, for the grids (owner, 2027-01-01). Zoom and everything else get the file itself;
  // so does this when no small copy can be made.
  const w = Number(url.searchParams.get("w"));
  if (SMALL_WIDTHS.includes(w) && /^image\/(png|jpeg|webp)$/.test(type)) {
    const etag = `"${w}-${st.size}-${st.mtimeMs}"`;
    const cache = { "Cache-Control": "no-cache", ETag: etag };
    if (req.headers["if-none-match"] === etag) { res.writeHead(304, cache); return res.end(); }
    const small = await smallPicture(p, w, st);
    if (small) {
      res.writeHead(200, { ...cache, "Content-Type": "image/webp", "Content-Length": small.length });
      return res.end(req.method === "HEAD" ? undefined : small);
    }
  }
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": SMALL_WIDTHS.includes(w) ? "no-store" : "no-cache", "Last-Modified": st.mtime.toUTCString() };
  const range = req.headers.range;
  if (range) {
    const m = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!m) { res.writeHead(416, { "Content-Range": `bytes */${st.size}` }); return res.end(); }
    let start = m[1] === "" ? st.size - Number(m[2]) : Number(m[1]);
    let end = m[1] === "" ? st.size - 1 : m[2] === "" ? st.size - 1 : Number(m[2]);
    end = Math.min(end, st.size - 1, start + MEDIA_CHUNK - 1); // browsers ask for the next piece as they play
    if (start < 0 || start > end) { res.writeHead(416, { "Content-Range": `bytes */${st.size}` }); return res.end(); }
    const body = req.method === "HEAD" ? null : readSlice(p, start, end - start + 1);
    res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${start + (body ? body.length : end - start + 1) - 1}/${st.size}`, "Content-Length": body ? body.length : end - start + 1 });
    return res.end(body ?? undefined);
  }
  res.writeHead(200, { ...headers, "Content-Length": st.size });
  if (req.method === "HEAD") return res.end();
  if (st.size <= 64 * 1024 * 1024) return res.end(readFileSync(p));
  pipeline(createReadStream(p), res, () => {}); // very large files only; closes the file if the client goes away
}

// Media is read into memory in pieces and the file closed at once, never streamed from an open
// handle: a paused <video> in the browser must not keep a file open, or a re-render can't replace it
// (Windows refuses to rename over an open file).
const MEDIA_CHUNK = 2 * 1024 * 1024;
function readSlice(p, start, length) {
  const fd = openSync(p, "r");
  try {
    const buf = Buffer.alloc(length);
    const n = readSync(fd, buf, 0, length, start);
    return n === length ? buf : buf.subarray(0, n);
  } finally { closeSync(fd); }
}
