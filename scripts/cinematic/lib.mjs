// The cinematic niche (format.style "cinematic"; docs/prd-cinematic-niche.md): the shot sheet's rules, its hash and
// its cost. Used by check-shots.mjs and by LoreScroll Studios.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { ROOT, readJson, readPassages, refIndex, compareRef, normalizeForQuote, parseDossier, wordCount, findPhrases } from "../lib.mjs";

export const PARTS = ["hook", "build", "drop", "turn", "breath", "build2", "climax"];
export const CUTS = ["hard", "match", "whip", "wipe", "through", "flash", "black", "bloom"];
/** Cuts a viewer notices; the same one is never used twice in a row. */
export const SHOWY = ["whip", "wipe", "through", "flash", "black", "bloom"];
const SIZES = ["wide", "medium", "close", "detail"];
/** Usable seconds in a 5 s clip (its first second is slow to start). */
export const CLIP_USABLE = 4;

export const isCinematic = (cfg) => cfg?.format?.style === "cinematic";
export const shotsRel = (n, slug) => `ideas/${n}/${slug}.shots.json`;
export const shotsHash = (doc) => "sha1:" + createHash("sha1").update(JSON.stringify(doc)).digest("hex");
/** A rap reel (owner, 2026-12-28; PRD section L): the lyrics are the story, and the song's own times set the shots. */
export const isRap = (doc) => doc?.track === "rap";
export const SECTIONS = ["verse1", "drop", "verse2", "finale"];
/** A chant (Muse review, 2026-12-29; PRD L20): a rap with a repeated call-and-response "chorus" and a "speaker" for each line. */
export const isChant = (doc) => isRap(doc) && doc.style === "chant";
export const SPEAKERS = ["lead", "crowd", "both"];
/** Four opening shots of one beat each play over the drums before the first line. */
export const OPENERS = 4;
const sha = (x) => "sha1:" + createHash("sha1").update(JSON.stringify(x)).digest("hex");
/** What a rap take was made from: the lyrics (a change needs a new take) and the shots (a change only a new timing). */
export const songHash = (doc) => sha((doc?.lyrics ?? []).map((l) => (l.speaker ? [l.text, l.section, l.speaker] : [l.text, l.section])));
export const timingHash = (doc) => sha([doc?.shots ?? [], doc?.lyrics?.length ?? 0]);
/** The spoken prologue of a rap reel (owner, 2026-12-28; PRD L15): its words, or null. */
export const prologueText = (doc) => (isRap(doc) && String(doc.prologue?.text ?? "").trim()) || null;
/** Seconds a prologue adds before its recording exists (slow speech, about two words a second). */
export const prologueGuess = (doc, C) => prologueText(doc) ? Math.max(1, Math.round((wordCount(prologueText(doc)) / 2.1 + 0.6 - (C?.rap?.prologue?.overlapSec ?? 0)) * 2) / 2) : 0;
/** Times before the song exists: one beat for an opening shot, four beats for a line, 3 s for the end. */
export function plannedTimes(doc, bpm = 120) {
  const beat = 60 / bpm, lines = doc?.lyrics?.length ?? 0, out = new Map();
  (doc?.shots ?? []).filter((s) => s.line === 0).forEach((s, i) => out.set(s.n, [i * beat, (i + 1) * beat]));
  for (let k = 1; k <= lines; k++) {
    const own = doc.shots.filter((s) => s.line === k), len = 4 * beat / Math.max(1, own.length), from = (OPENERS + 4 * (k - 1)) * beat;
    own.forEach((s, i) => out.set(s.n, [from + i * len, from + (i + 1) * len]));
  }
  return { times: out, total: (OPENERS + 4 * lines) * beat + 3 };
}
export const lengthOf = (doc) => isRap(doc) ? plannedTimes(doc, doc.bpm).total : Math.max(0, ...(doc?.shots ?? []).map((s) => Number(s.to) || 0));

/** What the pictures should cost: { sheet, boards, clips, remakes, total }, in OpenArt credits. */
export function estimate(doc, C, stills = new Set()) { // stills: clips kept as paintings (PRD L21)
  const p = C.credits;
  const boards = new Set((doc.clips ?? []).map((c) => c.board)).size;
  const clips = (doc.clips ?? []).filter((c) => !stills.has(c.id)).reduce((a, c) => a + (p[c.mode] ?? p.element2video), 0);
  const out = { sheet: p.sheet * 2, boards: boards * p.board, clips, remakes: p.remakes * p.element2video };
  return { ...out, total: out.sheet + out.boards + out.clips + out.remakes };
}

/** Verse ranges a fact sheet cites: { S1: [["8.90.7","8.90.8"], ...] }. */
function citedRanges(text) {
  const out = {};
  for (const m of String(text).matchAll(/\[(S\d+)\s+([^\]]+)\]/g))
    for (const part of m[2].split(",")) {
      const [a, b] = part.trim().split("-").map((x) => x.trim());
      if (/^\d+(\.\d+)*[a-z]?$/.test(a ?? "")) (out[m[1]] ??= []).push([a, b || a]);
    }
  return out;
}

const near = (a, b) => Math.abs(a - b) < 1e-6;

/** Looks up references in the fact sheet and in the local library. */
function refChecker(dossierPath, E, W) {
  const ds = dossierPath && existsSync(dossierPath) ? parseDossier(dossierPath) : null;
  const ranges = ds ? citedRanges(readFileSync(dossierPath, "utf8")) : null;
  const books = {};
  const passages = (id) => {
    const lib = ds?.sources.find((s) => s.id === id)?.library;
    return lib ? (books[lib] ??= readPassages(lib)) : null;
  };
  const checkRef = (ref, where) => {
    const m = String(ref).match(/^(S\d+)\s+([\w.]+)$/);
    if (!m) return E(`${where}: "${ref}" is not a reference like "S1 8.90.7"`);
    if (!ds) return;
    if (!ds.ids.includes(m[1])) return E(`${where}: the fact sheet has no source ${m[1]}`);
    if (!(ranges[m[1]] ?? []).some(([a, b]) => compareRef(m[2], a) >= 0 && compareRef(m[2], b) <= 0)) E(`${where}: ${m[2]} is not cited in the fact sheet; add the fact there first`);
    const ps = passages(m[1]);
    if (ps && !ps.some((p) => p.ref === m[2])) E(`${where}: no passage ${m[2]} in the local library`);
  };
  if (!ds) W("no fact sheet found: the verses were not checked");
  return { checkRef, passages };
}
const catalogSounds = () => { const f = join(ROOT, "renderer/public/sfx/catalog.json"); return existsSync(f) ? readJson(f).sounds : {}; };

const plainWords = (t) => String(t ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
/** Words that put a body at stake, in English and in Roman-script Hindi. A word list can only flag; the owner judges. */
const BODY = new Set(("blood bleed bleeds bleeding wound wounds wounded flesh bone bones skin throat neck chest heart breath gasping head heads skull eye eyes hand hands "
  + "arm arms thumb finger fingers knee knees feet body corpse die dies died dead death dying kill kills killed slay slays slain fall falls fell fallen burn burns burning burned "
  + "fire flame flames pierce pierces pierced cut cuts severed strangle drown drowns drowned starve starves hunger "
  + "khoon lahu ghaav zakhm haddi khaal gala gardan chhati seena dil saans sar aankh haath baazu angootha ghutne pair jism badan laash marna mara mari mar maut maara giri gira gire girega "
  + "jal jala jali jalti aag chita bhookh pyaas kata kaata").split(" "));
/** The answer the crowd chants: what follows the question on a chorus line ("Kaun ...? Amba aayi!"), or null. */
export const chorusAnswer = (l) => (l?.section === "chorus" ? String(l.text ?? "").match(/\?\s*(\S.*)$/)?.[1]?.trim() || null : null);
/**
 * The hook gate of a rap (Muse review, 2026-12-29): the first two lines and the screen hook. Flags, never errors: gate 1
 * stops on them and the owner may force past.
 */
export function hookFlags(doc) {
  const out = [], [one, two] = doc.lyrics ?? [], who = plainWords(doc.mainCharacter).filter((w) => w.length > 2 && w !== "the");
  if (!plainWords(one?.text).some((w) => who.includes(w))) out.push(`line 1 does not name ${doc.mainCharacter || "the figure"}`);
  if (![one, two].some((l) => chorusAnswer(l) || plainWords(l?.text).some((w) => BODY.has(w)))) out.push("neither line 1 nor line 2 has a bodily consequence or the chorus answer");
  const n = wordCount(doc.screenHook ?? "");
  if (!n) out.push('the screen hook is missing ("screenHook", at most 6 words)');
  else if (n > 6) out.push(`the screen hook has ${n} words; at most 6`);
  return out;
}

/** The rules of a rap reel's shot sheet (niches/cinematic/script-guide.md; PRD section L). */
function rapProblems(doc, cfg, dossierPath) {
  const errors = [], warnings = [], E = (m) => errors.push(m), W = (m) => warnings.push(m);
  const F = cfg.format, C = F.cinematic, R = C.rap;
  if (!R) return { errors: ["the niche config has no format.cinematic.rap"], warnings, info: null };
  if (!["lyrics", "scenes", "clips", "shots", "changes"].every((k) => Array.isArray(doc[k])) || !doc.outcome || typeof doc.outcome !== "object")
    return { errors: ["a rap shot sheet needs lyrics, scenes, clips, shots, changes and outcome (niches/cinematic/script-guide.md section 3)"], warnings, info: null };
  for (const k of ["title", "storyLine", "mainCharacter"]) if (!String(doc[k] ?? "").trim()) E(`"${k}" is missing`);
  if (doc.niche !== cfg.name) E(`"niche" must be "${cfg.name}"`);
  if (doc.bpm !== C.bpm) E(`bpm is ${doc.bpm}; the niche uses ${C.bpm}`);
  if (doc.cards?.length) E("a rap reel has no text cards: its lyrics are the words on screen");
  const { checkRef } = refChecker(dossierPath, E, W);
  const sourced = (x, w) => {
    if (!(x.facts ?? []).length && !String(x.design ?? "").trim()) E(`${w}: needs a verse, or "design" saying it is a design choice`);
    for (const f of x.facts ?? []) checkRef(f, w);
  };
  const range = (n, [a, b], what) => { if (n < a || n > b) E(`${n} ${what}; it must be ${a}-${b}`); };
  const { times, total } = plannedTimes(doc, doc.bpm ?? C.bpm);
  const len = (s) => { const t = times.get(s.n); return t ? t[1] - t[0] : 0; };

  // the lyrics: the whole story, line by line
  const L = doc.lyrics, last = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, "").trim().split(/\s+/).at(-1);
  const chant = isChant(doc), allowed = chant ? ["chorus", ...SECTIONS] : SECTIONS, minWords = chant ? 4 : 5;
  const verses = L.filter((l) => l.section !== "chorus"), said = new Map(); // the chorus may stand anywhere and repeat
  range(L.length, R.lines, "lines of lyrics");
  if (L.length % 2) E("the lyrics rhyme in pairs: use an even number of lines");
  L.forEach((l, i) => {
    const w = `line ${i + 1}`, n = wordCount(l.text ?? "");
    if (l.n !== i + 1) E(`${w} is numbered ${l.n}`);
    if (n < minWords || n > 12) E(`${w} has ${n} words; ${minWords}-12 fit two seconds of rap`);
    if (!allowed.includes(l.section)) E(`${w}: section must be ${allowed.join(", ")}${l.section === "chorus" ? ' ("chorus" needs "style": "chant")' : ""}`);
    if (l.speaker != null ? !SPEAKERS.includes(l.speaker) : chant) E(`${w}: speaker must be ${SPEAKERS.join(", ")}`);
    if (l.section === "chorus") {
      if (l.speaker === "both" && !chorusAnswer(l)) E(`${w}: a chorus line for both needs a question and the crowd's answer ("...? ...!")`);
    } else {
      const v = verses.indexOf(l), b = verses[v - 1], key = plainWords(l.text).join(" ");
      if (b && SECTIONS.indexOf(l.section) < SECTIONS.indexOf(b.section)) E(`${w}: section "${l.section}" comes after "${b.section}"`);
      if (said.has(key)) E(`${w} repeats line ${said.get(key)}; only chorus lines may repeat`);
      said.set(key, l.n);
      if (v % 2 && last(l.text) === last(b.text)) W(`lines ${b.n} and ${l.n} end on the same word; use a real rhyme`);
    }
    if (/[\[\]]/.test(l.text ?? "")) E(`${w}: no square brackets; Studio adds the notes for the singer`);
    sourced(l, w);
    for (const p of findPhrases(l.text ?? "", cfg.language?.bannedPhrases ?? [])) E(`${w}: banned phrase "${p}"`);
  });
  for (const s of chant ? ["chorus", "verse1", "verse2"] : SECTIONS) if (!L.some((l) => l.section === s)) E(`no line in section "${s}"`);
  if (!chant && L.filter((l) => l.section === "finale").length !== 2) E('the "finale" is the last two lines: the outcome, then the last image');

  // the spoken prologue, when there is one (PRD L15)
  if (doc.prologue != null) {
    const p = doc.prologue, n = wordCount(p.text ?? "");
    if (!R.prologue) E("this niche has no prologue (format.cinematic.rap.prologue)");
    else if (n < R.prologue.words[0] || n > R.prologue.words[1]) E(`the prologue has ${n} words; ${R.prologue.words.join("-")} allowed`);
    if (/[\[\]]/.test(p.text ?? "")) E("prologue: no square brackets; Studio adds the notes for the voice");
    if (!doc.clips.some((c) => c.id === p.clip)) E(`prologue: "clip" is the clip whose picture is shown; there is no ${p.clip ?? "clip"}`);
    sourced(p, "prologue");
    for (const x of findPhrases(p.text ?? "", cfg.language?.bannedPhrases ?? [])) E(`prologue: banned phrase "${x}"`);
    if (total + prologueGuess(doc, C) > F.maxSec) W(`with the prologue the reel is about ${total + prologueGuess(doc, C)} s; ${F.maxSec} s is the most`);
  }

  // shots
  const clips = new Map(doc.clips.map((c) => [c.id, c])), scenes = new Set(doc.scenes.map((s) => s.id)), sounds = catalogSounds(), shots = doc.shots;
  range(doc.scenes.length, C.scenes, "scenes");
  range(shots.length, R.shots, "shots");
  if (doc.clips.length > C.maxClips) E(`${doc.clips.length} clips; at most ${C.maxClips}`);
  if (shots.filter((s) => s.line === 0).length !== OPENERS) E(`the build-up needs exactly ${OPENERS} shots with "line": 0 (one beat each, the strongest action)`);
  for (const l of L) {
    const n = shots.filter((s) => s.line === l.n).length;
    if (!n) E(`line ${l.n} has no shot`); else if (n > 4) E(`line ${l.n} has ${n} shots; at most 4 (one a beat)`);
  }
  shots.forEach((s, i) => {
    const w = `shot ${s.n}`, nx = shots[i + 1];
    if (s.n !== i + 1) E(`shot ${i + 1} is numbered ${s.n}`);
    if (!Number.isInteger(s.line) || s.line < 0 || s.line > L.length) E(`${w}: "line" is the number of the lyric line it shows (0 = the build-up)`);
    if (nx && nx.line < s.line) E(`${w}: line ${nx.line} comes after line ${s.line}`);
    if (!clips.has(s.clip)) E(`${w}: no clip ${s.clip}`);
    for (const k of ["from", "to", "src"]) if (k in s) E(`${w}: leave out "${k}"; the song sets the times`);
    if (s.line === 0) return;
    if (!scenes.has(s.scene)) E(`${w}: no scene ${s.scene}`);
    if (nx && nx.scene < s.scene) E(`${w}: scene ${nx.scene} comes after scene ${s.scene}`);
    if (!SIZES.includes(s.size)) E(`${w}: size must be ${SIZES.join(", ")}`);
    if (!String(s.see ?? "").trim()) E(`${w}: say what the viewer sees`);
    sourced(s, w);
    if (nx && s.size === nx.size && s.clip !== nx.clip) W(`shots ${s.n} and ${nx.n} are both ${s.size}; two similar framings in a row look like a mistake`);
  });
  shots.forEach((s, i) => {
    const w = `shot ${s.n}`, nx = shots[i + 1];
    if (!CUTS.includes(s.cut)) E(`${w}: cut must be ${CUTS.join(", ")}`);
    if (s.cut === "black") E(`${w}: no black breath in a rap; the beat never stops`);
    if (s.fx) {
      const answer = chorusAnswer(L[s.line - 1]), { text, freezeFrames } = s.fx;
      if (!chant) E(`${w}: "fx" is only for a chant`);
      if (freezeFrames != null && !(Number.isInteger(freezeFrames) && freezeFrames >= 0 && freezeFrames <= 8)) E(`${w}: fx.freezeFrames is 0-8 frames`);
      if (text != null && plainWords(text).join(" ") !== plainWords(answer).join(" ")) E(`${w}: fx.text must be the crowd's answer of its chorus line`);
    }
    if (nx && SHOWY.includes(s.cut) && s.cut === nx.cut) E(`shots ${s.n} and ${nx.n} both leave with "${s.cut}"; never the same showy transition twice in a row`);
    if ((s.sfx ?? []).filter((x) => x.level === "main").length > 1) E(`${w}: at most one main sound effect`);
    for (const x of s.sfx ?? []) {
      if (!sounds[x.id]) E(`${w}: no sound "${x.id}" in the library`);
      if (!["main", "soft"].includes(x.level)) E(`${w}: sound level must be main or soft`);
      if (!(x.at >= 0 && x.at < len(s))) E(`${w}: sound ${x.id} starts outside the shot (about ${len(s)} s)`);
    }
  });
  const showy = shots.filter((s) => SHOWY.includes(s.cut)).length;
  if (showy > Math.ceil(shots.length * 0.4)) W(`${showy} showy transitions in ${shots.length} shots; most cuts should be plain`);

  // clips
  const seat = new Map(), seconds = (id) => shots.filter((s) => s.clip === id && s.line !== 0).reduce((a, s) => a + len(s), 0);
  for (const c of doc.clips) {
    const w = `clip ${c.id}`, sec = seconds(c.id);
    if (!/^C\d+$/.test(c.id)) E(`${w}: ids are C1, C2, ...`);
    if (!["element2video", "image2video"].includes(c.mode)) E(`${w}: mode must be element2video or image2video`);
    if (!String(c.action ?? "").trim()) E(`${w}: no action`);
    if (!["left-to-right", "right-to-left", "none"].includes(c.direction)) E(`${w}: "direction" of the action must be left-to-right, right-to-left or none`);
    if ((c.figures ?? []).length && !((c.holds ?? []).length && (c.wear ?? []).length)) E(`${w}: say what each figure wears ("wear") and holds, or that the hands are empty ("holds"), from the text`);
    if (!(Number.isInteger(c.board) && c.board >= 1 && Number.isInteger(c.panel) && c.panel >= 1 && c.panel <= 6)) E(`${w}: needs a board and a panel from 1 to 6`);
    const k = `${c.board}.${c.panel}`;
    if (seat.has(k)) E(`${w} and ${seat.get(k)} share board ${c.board} panel ${c.panel}`);
    seat.set(k, c.id);
    if (!sec) W(`${w} shows no line; it is paid for and only ${shots.some((s) => s.clip === c.id) ? "opens the reel" : "never seen"}`);
    else if (sec > 5 + 1e-6) E(`${w} must fill ${sec} s; the clip is 5 s long`);
    else if (sec < 1 - 1e-6) W(`${w} is on screen for ${sec} s; most of it is wasted (a clip plays at up to ${R.maxSpeed}x)`);
  }
  const clipOk = (id, w) => { if (!clips.has(id)) E(`${w}: no clip ${id}`); else if (!seconds(id)) E(`${w}: clip ${id} shows no line`); };
  // the outcome is always shown (PRD L8)
  const o = doc.outcome;
  if (!String(o.what ?? "").trim()) E('outcome: say what happens in the end ("what")');
  clipOk(o.clip, "outcome"); sourced(o, "outcome");
  if (clips.has(o.clip) && !shots.some((s) => s.clip === o.clip && (chant ? s.line > L.length - 2 : L[s.line - 1]?.section === "finale"))) E(`outcome: clip ${o.clip} must be seen in ${chant ? "the last two lines" : "the finale"}`);
  // every change of clothes, armour or weapon happens on screen (PRD L9)
  doc.changes.forEach((c, i) => {
    const w = `change ${i + 1}`;
    if (!String(c.who ?? "").trim() || !String(c.what ?? "").trim()) E(`${w}: needs "who" and "what"`);
    clipOk(c.clip, w); sourced(c, w);
  });

  if (!Array.isArray(doc.changed) || !Array.isArray(doc.leftOut)) E('list what was moved ("changed") and left out ("leftOut"); an empty list is allowed');
  if (doc.leftOut?.length && !String(doc.captionMustSay ?? "").trim()) W('something was left out: if that flatters one side, say so in "captionMustSay" (a note for the owner at gate 1)');
  const cost = estimate(doc, C);
  if (F.budgetCredits && cost.total > F.budgetCredits) E(`the pictures would cost about ${cost.total} credits; the cap is ${F.budgetCredits}`);
  const hook = hookFlags(doc);
  for (const h of hook) W(`hook gate: ${h}`);
  return { errors, warnings, hook, info: { seconds: total, shots: shots.length, clips: doc.clips.length, scenes: doc.scenes.length, cards: 0, lines: L.length, showy, cost } };
}

/** Every rule of the shot sheet. Returns { errors, warnings, info }. */
export function shotProblems(doc, cfg, { dossierPath = null } = {}) {
  if (isRap(doc)) return rapProblems(doc, cfg, dossierPath);
  const errors = [], warnings = [];
  const F = cfg.format, C = F.cinematic;
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  if (!doc || typeof doc !== "object" || !Array.isArray(doc.shots) || !Array.isArray(doc.clips) || !Array.isArray(doc.cards) || !Array.isArray(doc.parts) || !Array.isArray(doc.scenes))
    return { errors: ["the shot sheet needs parts, scenes, clips, shots and cards (niches/cinematic/script-guide.md section 3)"], warnings, info: null };
  for (const k of ["title", "storyLine", "mainCharacter"]) if (!String(doc[k] ?? "").trim()) E(`"${k}" is missing`);
  const beat = 60 / (doc.bpm ?? C.bpm);
  const onBeat = (t) => near(t / beat, Math.round(t / beat));
  const shots = doc.shots, total = lengthOf(doc);

  // time
  if (doc.bpm !== C.bpm) E(`bpm is ${doc.bpm}; the niche uses ${C.bpm}`);
  if (total < F.minSec || total > F.maxSec) E(`the reel is ${total} s; it must be ${F.minSec}-${F.maxSec} s`);
  shots.forEach((s, i) => {
    if (s.n !== i + 1) E(`shot ${i + 1} is numbered ${s.n}`);
    const start = i ? shots[i - 1].to : 0;
    if (!near(s.from, start)) E(`shot ${s.n} starts at ${s.from} s; the shot before ends at ${start} s`);
    if (!(s.to > s.from)) E(`shot ${s.n} has no length`);
    if (!onBeat(s.from) || !onBeat(s.to)) E(`shot ${s.n} (${s.from}-${s.to} s) is off the beat; cuts sit on every ${beat} s`);
  });
  if (doc.parts.map((p) => p.id).join() !== PARTS.join()) E(`parts must be ${PARTS.join(", ")}, in that order`);
  else doc.parts.forEach((p, i) => {
    if (!near(p.from, i ? doc.parts[i - 1].to : 0)) E(`part ${p.id} starts at ${p.from} s, not where the part before ends`);
    if (!onBeat(p.from) || !onBeat(p.to)) E(`part ${p.id} is off the beat`);
    if (!shots.some((s) => near(s.from, p.from))) E(`no shot starts where part "${p.id}" starts (${p.from} s): the music would change without a cut`);
  });
  const part = Object.fromEntries(doc.parts.map((p) => [p.id, p]));
  if (part.climax && !near(part.climax.to, total)) E(`the climax ends at ${part.climax.to} s and the last shot at ${total} s`);
  const inPart = (s, id) => part[id] && s.from >= part[id].from - 1e-6 && s.from < part[id].to - 1e-6;
  if (part.breath) {
    const b = part.breath.to - part.breath.from;
    if (b < C.breathSec[0] || b > C.breathSec[1]) E(`the breath is ${b} s; it must be ${C.breathSec.join("-")} s`);
  }

  // counts
  const range = (n, [a, b], what) => { if (n < a || n > b) E(`${n} ${what}; it must be ${a}-${b}`); };
  range(doc.scenes.length, C.scenes, "scenes");
  range(shots.length, C.shots, "shots");
  range(doc.cards.length, C.cards, "text cards");
  if (doc.clips.length > C.maxClips) E(`${doc.clips.length} clips; at most ${C.maxClips}`);

  // facts
  const { checkRef, passages } = refChecker(dossierPath, E, W);

  // shots
  const clips = new Map(doc.clips.map((c) => [c.id, c]));
  const scenes = new Set(doc.scenes.map((s) => s.id));
  const sounds = catalogSounds();
  shots.forEach((s, i) => {
    const w = `shot ${s.n}`, nx = shots[i + 1];
    if (!scenes.has(s.scene)) E(`${w}: no scene ${s.scene}`);
    if (nx && nx.scene < s.scene) E(`${w}: scene ${nx.scene} comes after scene ${s.scene}`);
    if (!SIZES.includes(s.size)) E(`${w}: size must be ${SIZES.join(", ")}`);
    if (!String(s.see ?? "").trim()) E(`${w}: say what the viewer sees`);
    if (!(s.facts ?? []).length && !String(s.design ?? "").trim()) E(`${w}: needs a verse, or "design" saying it is a design choice`);
    for (const f of s.facts ?? []) checkRef(f, w);
    if (!clips.has(s.clip)) E(`${w}: no clip ${s.clip}`);
    if (!CUTS.includes(s.cut)) E(`${w}: cut must be ${CUTS.join(", ")}`);
    if (nx && SHOWY.includes(s.cut) && s.cut === nx.cut) E(`shots ${s.n} and ${nx.n} both leave with "${s.cut}"; never the same showy transition twice in a row`);
    if (inPart(s, "breath") && s.cut !== "hard" && nx && inPart(nx, "breath")) E(`${w}: only plain cuts inside the breath`);
    if (nx && s.size === nx.size && s.clip !== nx.clip) W(`shots ${s.n} and ${nx.n} are both ${s.size}; two similar framings in a row look like a mistake`);
    if ((s.sfx ?? []).filter((x) => x.level === "main").length > 1) E(`${w}: at most one main sound effect`);
    for (const x of s.sfx ?? []) {
      if (!sounds[x.id]) E(`${w}: no sound "${x.id}" in the library`);
      if (!["main", "soft"].includes(x.level)) E(`${w}: sound level must be main or soft`);
      if (!(x.at >= 0 && x.at < s.to - s.from)) E(`${w}: sound ${x.id} starts outside the shot`);
    }
  });
  const blacks = shots.filter((s) => s.cut === "black");
  if (blacks.length > 1) E(`${blacks.length} black breaths; only one, before the drop`);
  if (part.drop && blacks.length && !near(blacks[0].to, part.drop.from)) E(`the black breath (shot ${blacks[0].n}) must lead into the drop at ${part.drop.from} s`);
  const showy = shots.filter((s) => SHOWY.includes(s.cut)).length;
  if (showy > Math.ceil(shots.length * 0.4)) W(`${showy} showy transitions in ${shots.length} shots; most cuts should be plain`);

  // clips
  const seat = new Map();
  for (const c of doc.clips) {
    const w = `clip ${c.id}`, used = shots.filter((s) => s.clip === c.id);
    if (!/^C\d+$/.test(c.id)) E(`${w}: ids are C1, C2, ...`);
    if (!["element2video", "image2video"].includes(c.mode)) E(`${w}: mode must be element2video or image2video`);
    if (!String(c.action ?? "").trim()) E(`${w}: no action`);
    if (!(Number.isInteger(c.board) && c.board >= 1 && Number.isInteger(c.panel) && c.panel >= 1 && c.panel <= 6)) E(`${w}: needs a board and a panel from 1 to 6`);
    const k = `${c.board}.${c.panel}`;
    if (seat.has(k)) E(`${w} and ${seat.get(k)} share board ${c.board} panel ${c.panel}`);
    seat.set(k, c.id);
    if (!used.length) W(`${w} is in no shot`);
    const sec = used.reduce((a, s) => a + (s.to - s.from), 0);
    if (sec > CLIP_USABLE + 1e-6) E(`${w} must fill ${sec} s; a 5 s clip has about ${CLIP_USABLE} s to use`);
  }

  // cards
  doc.cards.forEach((c, i) => {
    const w = `card ${c.n ?? i + 1}`, n = wordCount(c.text ?? ""), s = shots.find((x) => x.n === c.shot);
    if (n < C.cardWords[0] || n > C.cardWords[1]) E(`${w} "${c.text}" has ${n} words; ${C.cardWords.join("-")} allowed`);
    if (!s) return E(`${w}: no shot ${c.shot}`);
    if (s.to - s.from < C.cardMinSec - 1e-6) E(`${w} is on screen for ${s.to - s.from} s; at least ${C.cardMinSec} s`);
    const prev = doc.cards[i - 1];
    if (prev && c.shot - prev.shot < 2) E(`cards ${prev.n} and ${c.n} are in neighbouring shots`);
    if (/["“”]/.test(c.text)) E(`${w}: leave the quotation marks out and set quote: true; the renderer adds them`);
    if (!c.ref) E(`${w}: no reference`); else checkRef(c.ref, w);
    if (c.quote && c.ref) {
      const [id, ref] = String(c.ref).split(/\s+/);
      const ps = passages(id);
      if (ps) { const p = ps[refIndex(ps, ref)]; if (!p || !` ${normalizeForQuote(p.text)} `.includes(` ${normalizeForQuote(c.text)} `)) E(`${w}: "${c.text}" is marked as a quote but does not stand in ${ref}`); }
      else W(`${w}: the quote was not checked (no local source)`);
    }
    for (const p of findPhrases(c.text, cfg.language?.bannedPhrases ?? [])) E(`${w}: banned phrase "${p}"`);
  });
  if (doc.cards[0]?.shot !== 1) E("card 1 belongs on shot 1: the first frame carries it");

  if (!Array.isArray(doc.changed) || !Array.isArray(doc.leftOut)) E('list what was moved ("changed") and left out ("leftOut"); an empty list is allowed');
  if (doc.leftOut?.length && !String(doc.captionMustSay ?? "").trim()) W('something was left out: if that flatters one side, say so in "captionMustSay" (a note for the owner at gate 1)');
  const cost = estimate(doc, C);
  if (F.budgetCredits && cost.total > F.budgetCredits) E(`the pictures would cost about ${cost.total} credits; the cap is ${F.budgetCredits}`);
  return { errors, warnings, info: { seconds: total, shots: shots.length, clips: doc.clips.length, scenes: doc.scenes.length, cards: doc.cards.length, showy, cost } };
}
