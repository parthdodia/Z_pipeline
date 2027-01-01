// The v3.0 10-beat checks. Usage: node scripts/check-script.mjs ideas/<niche>/<slug>.script.md (it picks this file for new-format scripts)
//
// v3.0 (2026-12-08): the 10-beat format. In niches whose config sets format.beats (lore, ramayan, slavic) the
// narration is that many beats (blank-line separated paragraphs under ## Narration), 130-160 words, beat 1 the
// hook, one quote (or "no-quote-survives" under ## Quote, matching the fact sheet), a "you" beat in the last two
// beats, a last beat that differs from the hook, and a spoken comment question. The check covers the mechanics;
// the punch of the hook and whether the loop really closes are the owner's call at the script gate.
// Niches with format.style "story" (owner, 2026-12-10) skip the beats: see the story branch below.
// Exit 1 on errors.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseScript, loadNiche, words, wordCount, sentences, estimateSeconds, bookendSeconds, findPhrases, hasClaim, report, dossierPathFor, parseDossier, citedIds, normalizeForQuote, fixQuotes, videoFormat, retentionOf, notesKeys, containsLine, hookTextProblems, pastTenseShare } from "./lib.mjs";
import { paradoxProblems } from "./paradox.mjs";

const file = process.argv[2];
if (!file || !existsSync(resolve(file))) { console.error("Usage: node scripts/check-script.mjs <ideas/<niche>/<slug>.script.md>"); process.exit(1); }

const s = parseScript(resolve(file));
const errors = [], warnings = [];
const { cfg, error } = loadNiche(s.niche);
if (error) { report("script", [error, "script must live in ideas/<niche>/ for a niche that exists"], [], ""); }
const F0 = videoFormat(cfg.format, s.slug);
// v3.1, the retention rules (owner, 2026-12-16; docs/prd-retention-v3.1.md): new videos only (R is null for a video
// made before them). A script with "Cut: long" in its Notes uses the long cut's limits (approved at gate 1).
const R = retentionOf(F0);
const N = notesKeys(s.notes);
const F = R && N.long && R.longCut ? { ...F0, maxSec: R.longCut.maxSec, wordsMax: R.longCut.wordsMax } : F0;

if (!/^[a-z0-9-]+$/.test(s.slug)) errors.push(`file name slug "${s.slug}" must be lowercase letters, digits and hyphens`);
if (!s.title) errors.push("missing '# Title' line");
for (const k of ["narration", "sources", "status"])
  if (!s.has(k)) errors.push(`missing '## ${k[0].toUpperCase() + k.slice(1)}' section`);

// The fact sheet (or an older video's dossier) next to the script, when there is one.
const dossierPath = dossierPathFor(resolve(file));
const dossier = existsSync(dossierPath) ? parseDossier(dossierPath) : null;

const NO_QUOTE = /\bno-quote-survives\b/i;
const YOU = /\byou(?:r|rs|rself|'re|'ll|'d|'ve)?\b/i;
const YES_NO = /^(?:do|does|did|is|are|was|were|would|could|should|will|can|has|have|had)\b/i;
const SETUP = /^(?:once upon|once,|long ago|in ancient|this is|today|have you|let me|in this video|there (?:was|is|once))/i;
const norm = (t) => normalizeForQuote(t);

// The story format (format.style "story"; owner, 2026-12-10, slavic first): no fixed beats. The true story from the
// fact sheet, told straight: the hook is the first line, a named person in trouble early, something new every few
// lines, no sources and no questions to the viewer in the voice, an ending that pays off the hook. Each paragraph
// is one scene (one painting, one clip), at most format.maxPaintings (or format.beats) paragraphs.
const FOOTNOTE = /\b(?:according to|one (?:record|account|source|version)|some accounts|(?:the|a|old) (?:records?|chronicles?|sources?) (?:says?|adds?|tells?)|(?:writes|wrote|recorded|noted) (?:that|down)|in [A-Z][\w']+'s (?:book|collection|tale|chronicle))\b/;

if (!s.narration) errors.push("narration is empty");
else if (F.style === "story") {
  const P = s.beats;
  const total = wordCount(s.narration);
  const maxScenes = F.maxPaintings ?? F.beats ?? 10;
  // sentences, also split after a closing quotation mark ("How did you do it?" "My mother's blessing.")
  const sents = (t) => fixQuotes(t).split(/(?<=[.!?…]["”]?)\s+/).map((x) => x.trim()).filter(Boolean);
  // 1. paragraphs = scenes
  if (P.length > maxScenes)
    errors.push(`the story has ${P.length} paragraphs; each paragraph is one scene and one painting, at most ${maxScenes} (join some, with a blank line between paragraphs)`);
  if (P.length < 5 && !F.paradox) warnings.push(`${P.length} paragraph(s): each paragraph is one scene and one painting; a story usually needs 6-${maxScenes} so the picture keeps changing`);
  // 2. length
  if (F.wordsMin && total < F.wordsMin) errors.push(`${total} words; the format needs at least ${F.wordsMin}`);
  if (F.wordsMax && total > F.wordsMax) errors.push(`${total} words; the format allows at most ${F.wordsMax}`);
  sents(s.narration).forEach((sen) => {
    const n = wordCount(sen);
    if (F.maxSentenceWords && n > F.maxSentenceWords) warnings.push(`long sentence (${n} words), hard to follow by ear: "${sen.slice(0, 60)}..."`);
  });
  // 3. the hook is the first line
  const hook = sents(P[0] ?? "")[0] ?? "";
  if (SETUP.test(hook)) warnings.push(`the first line reads as setup ("${hook.slice(0, 40)}..."); open on the strangest true moment of the story`);
  if (R?.maxHookWords) {
    if (wordCount(hook) > R.maxHookWords) errors.push(`the first sentence (the spoken hook) is ${wordCount(hook)} words; at most ${R.maxHookWords}, so it lands in the first 3-5 seconds: "${hook.slice(0, 70)}"`);
  } else if (wordCount(hook) > 16) warnings.push(`the first line (the hook) is ${wordCount(hook)} words; a hook usually lands in 16 or fewer`);
  // 4. a quote is optional; when there is one it is word for word from the fact sheet
  const quotes = [...fixQuotes(s.narration).matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((q) => wordCount(q) >= 3);
  if (dossier?.factSheet && quotes.length) {
    const sheet = norm(Object.values(dossier.sections).join(" "));
    for (const q of quotes) if (!sheet.includes(norm(q)))
      warnings.push(`"${q.slice(0, 50)}" is in quotation marks but not word for word in the fact sheet; quote the source exactly, or say it without quotation marks`);
  }
  // 5. no questions to the viewer and no footnotes in the voice: both give the viewer a moment to leave
  P.slice(1).flatMap((b) => sents(b)).filter((x) => x.trim().endsWith("?") && !/["“”]/.test(x))
    .forEach((q) => warnings.push(`a question to the viewer mid-story ("${q.slice(0, 50)}"): it gives them a moment to swipe; tell what happened instead`));
  sents(s.narration).filter((x) => FOOTNOTE.test(x))
    .forEach((x) => warnings.push(`reads as a footnote ("${x.slice(0, 50)}..."): sources go on the source card and in the description, not in the voice`));
  // 6. the ending answers the hook, it does not echo it
  const last = P.at(-1) ?? "";
  if (P.length > 1 && norm(last) === norm(P[0])) errors.push("the last paragraph repeats the first; the ending pays off the hook, it does not echo it");
  // 7. three title options
  if (!s.has("titles")) warnings.push("no '## Titles' section: give three options (claim, character, question)");
  else if (s.titles.length !== 3) warnings.push(`'## Titles' has ${s.titles.length} option(s); give three (claim, character, question)`);
  // 8. v3.1 retention rules (owner, 2026-12-16): re-hook, reversal, send line, loop, screen hook, present tense
  if (R) {
    const maxAt = Math.max(2, Math.ceil(P.length * 0.65));
    if (!N["re-hook"]) errors.push(`no 'Re-hook: "..."' line in '## Notes': paragraph 2 hints that the payoff is coming, with one concrete detail`);
    else if (!containsLine(P[1] ?? "", N["re-hook"])) errors.push(`the Re-hook "${N["re-hook"].slice(0, 50)}" is not in paragraph 2 (word for word); it must land by about 8 seconds`);
    if (!N.reversal) errors.push(`no 'Reversal: ¶N' line in '## Notes': name the paragraph where the story turns a second time${N.long ? " (the long cut needs one)" : ""}`);
    else if (!N.reversalAt || N.reversalAt < 2 || N.reversalAt > P.length) errors.push(`'Reversal: ${N.reversal}' does not name a paragraph from 2 to ${P.length}`);
    else if (N.reversalAt > maxAt) errors.push(`the reversal is in paragraph ${N.reversalAt} of ${P.length}; it must come by paragraph ${maxAt} (about 30 seconds), or the middle sags`);
    // The Epic Paradox (config format.paradox) has its own send line rules, and a carry line (scripts/paradox.mjs)
    if (F.paradox) {
      let assigned = null;
      try { assigned = JSON.parse(readFileSync(resolve(file).replace(/\.script\.md$/, ".status.json"), "utf8")).paradox ?? null; } catch { /* no status file: nothing assigned */ }
      const r = paradoxProblems({ P, N, notes: s.notes, hook, characters: dossier?.characters ?? null, cfg: F.paradox, assigned });
      errors.push(...r.errors); warnings.push(...r.warnings);
    } else if (!N.send) errors.push(`no 'Send: "..."' line in '## Notes': one line in the last two paragraphs a viewer would send to a friend (a debate or identity line, never a call to action)`);
    else if (!containsLine(P.slice(-2).join(" "), N.send)) errors.push(`the Send line "${N.send.slice(0, 50)}" is not in the last two paragraphs (word for word)`);
    if (!N.loop) errors.push(`no 'Loop: "<last words>" → "<first words>"' line in '## Notes': every new video loops`);
    for (const p of hookTextProblems(s.screenHook, { spokenHook: hook, title: s.title, lettering: cfg?.theme?.lettering }))
      (p.level === "error" ? errors : warnings).push(p.msg + (s.has("screen hook") ? "" : " (add a '## Screen hook' section)"));
    const past = pastTenseShare(s.narration);
    if (past > 0.5) warnings.push(`the story reads in the past tense (${Math.round(past * 100)}% of its verbs); new scripts are told in the present tense ("she walks into the hut")`);
    if (N.cut && !N.long && !/^short\b/i.test(N.cut)) warnings.push(`'Cut: ${N.cut}' is neither short nor long`);
  }
} else if (F.beats) {
  const B = s.beats;
  const total = wordCount(s.narration);
  // 1. beat count
  if (B.length !== F.beats)
    errors.push(`the narration has ${B.length} beat(s); this niche's format is exactly ${F.beats} (one paragraph per beat, separated by a blank line)`);
  // 2. words in total and per beat
  if (F.wordsMin && total < F.wordsMin) errors.push(`${total} words; the format needs at least ${F.wordsMin}`);
  if (F.wordsMax && total > F.wordsMax) errors.push(`${total} words; the format allows at most ${F.wordsMax}`);
  const perBeat = F.maxSentenceWords ?? 22;
  B.forEach((b, i) => { const n = wordCount(b); if (n > perBeat) errors.push(`beat ${i + 1} is ${n} words (max ${perBeat} per beat): "${b.slice(0, 60)}..."`); });
  // 3. beat 1 is the hook: the first spoken line (the check sees mechanics only)
  const hook = B[0] ?? "";
  if (SETUP.test(hook)) warnings.push(`beat 1 reads as setup ("${hook.slice(0, 40)}..."); the hook is the strangest true line, spoken first`);
  if (wordCount(hook) > 16) warnings.push(`beat 1 (the hook) is ${wordCount(hook)} words; a hook usually lands in 16 or fewer`);
  // 4. one direct quote, or the marker that none survives (matching the fact sheet)
  const quotes = [...fixQuotes(s.narration).matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((q) => wordCount(q) >= 3);
  const marker = NO_QUOTE.test(s.quote) || NO_QUOTE.test(s.narration);
  if (!quotes.length && !marker)
    errors.push(`no direct quote in the narration (a "..." line of 3+ words from the fact sheet), and no 'no-quote-survives' marker under '## Quote'`);
  if (quotes.length && marker) errors.push("the script says 'no-quote-survives' but the narration quotes a line; keep one or the other");
  if (quotes.length > 1) warnings.push(`${quotes.length} quoted lines in the narration; the format has one direct quote`);
  if (dossier?.factSheet) {
    const sheetQuote = dossier.quote.join(" ");
    const noneInSheet = /no quotable line survives/i.test(sheetQuote);
    if (marker && !noneInSheet) errors.push("'no-quote-survives' does not match the fact sheet: its '## The quote' gives a quotable line");
    if (quotes.length && noneInSheet) errors.push("the narration quotes a line, but the fact sheet says no quotable line survives");
    if (quotes.length && !noneInSheet)
      for (const q of quotes) if (!norm(sheetQuote).includes(norm(q)))
        errors.push(`the quote "${q.slice(0, 50)}" is not word for word in the fact sheet's '## The quote'`);
  } else if (dossier && quotes.length) {
    const all = norm(Object.values(dossier.sections).join(" "));
    for (const q of quotes) if (!all.includes(norm(q))) warnings.push(`the quote "${q.slice(0, 50)}" is not word for word in the dossier; check it against the source`);
  }
  // 5. a "you" beat in the last two beats
  const lastTwo = B.slice(-2);
  if (!lastTwo.some((b) => YOU.test(b))) errors.push(`no "you" beat: beats ${Math.max(1, B.length - 1)}-${B.length} must turn the story to the viewer (second person)`);
  // 6. the last beat closes the loop: it must not simply repeat the hook
  const last = B.at(-1) ?? "";
  if (B.length > 1 && norm(last) === norm(hook)) errors.push("the last beat repeats the hook word for word; it must answer it, not echo it");
  else if (B.length > 1) {
    const hw = new Set(words(hook)), lw = words(last);
    const shared = lw.filter((w) => hw.has(w)).length;
    if (lw.length && shared / lw.length > 0.8) warnings.push("the last beat is almost the hook again; the last line should answer the opening line");
  }
  // 7. the comment question is spoken (in the voiceover, not only in a caption), and asks for a story
  const asked = B.slice(1).flatMap((b) => sentences(b)).filter((x) => x.trim().endsWith("?"));
  if (!asked.length) errors.push("no spoken comment question: put it in the narration (beats 9-10 usually), not only in the caption");
  for (const q of asked) if (YES_NO.test(q.trim())) warnings.push(`"${q.slice(0, 60)}" reads as a yes/no question; the comment question asks for a story ("which one do you take, and why?")`);
  // 8. three title options
  if (!s.has("titles")) warnings.push("no '## Titles' section: give three options (claim, character, question)");
  else if (s.titles.length !== 3) warnings.push(`'## Titles' has ${s.titles.length} option(s); give three (claim, character, question)`);
} else {
  // niches without format.beats: the general checks only
  sentences(s.narration).forEach((sen) => {
    const n = wordCount(sen);
    if (F.maxSentenceWords && n > F.maxSentenceWords) warnings.push(`long sentence (${n} words), hard to follow by ear: "${sen.slice(0, 60)}..."`);
  });
}

if (s.narration) {
  // The niche's intro/outro clips are added by the voice step; their words must not be in the script.
  const nw = words(s.narration).join(" ");
  for (const [k, b] of Object.entries(cfg.bookends ?? {})) {
    const bw = words(b.text).join(" ");
    if (k === "intro" ? nw.startsWith(bw) : nw.endsWith(bw))
      errors.push(`narration ${k === "intro" ? "starts" : "ends"} with the ${k} line "${b.text}"; the ${k} clip adds it, so remove it from the script`);
  }
  const secs = estimateSeconds(s.narration, F.wordsPerSecond) + bookendSeconds(cfg);
  if (secs < F.minSec || secs > F.maxSec)
    errors.push(`estimated ${secs.toFixed(0)}s (${wordCount(s.narration)} words${cfg.bookends ? " + intro/outro" : ""}) is outside ${F.minSec}-${F.maxSec}s`);
}

const allText = [s.title, ...s.titles.map((t) => t.text), s.narration].join(" ");
for (const p of findPhrases(allText, cfg.language.bannedPhrases)) errors.push(`banned phrase: "${p}"`);
for (const t of findPhrases(allText, cfg.language.blockedTopics)) errors.push(`blocked topic word: "${t}"`);

if (cfg.accuracy.sourcesRequired && hasClaim(s.narration) && s.sources.length === 0)
  errors.push("this niche requires sources and the narration makes factual claims, but '## Sources' is empty");
// With a fact sheet (or an older dossier) the script is written from it: every Sources line cites its [S#] ids
// (the links live in the fact sheet). Scripts made before dossiers are checked as before.
if (dossier) {
  const label = dossier.factSheet ? "fact sheet" : "lore dossier";
  s.sources.forEach((src) => {
    const ids = citedIds(src);
    if (!ids.length) warnings.push(`source line cites no ${label} id ([S1] ...): "${src.slice(0, 60)}"`);
    for (const id of ids) if (!dossier.ids.includes(id)) errors.push(`source line cites ${id}, which is not in the ${label}: "${src.slice(0, 60)}"`);
  });
} else {
  s.sources.forEach((src) => { if (!/https?:\/\//.test(src)) warnings.push(`source has no link: "${src.slice(0, 60)}"`); });
}

if (!["draft", "approved"].includes(s.status)) errors.push(`'Status' must be draft or approved, found "${s.status}"`);
else if (s.status === "draft") warnings.push("status is draft; it waits for gate 1 (the owner's script approval)");

const be = bookendSeconds(cfg);
const est = s.narration
  ? `~${(estimateSeconds(s.narration, F.wordsPerSecond) + be).toFixed(0)}s${be ? ` incl. ${be.toFixed(1)}s intro/outro` : ""}, ${wordCount(s.narration)} words${F.style === "story" ? `, ${s.beats.length} scenes (story format)` : F.beats ? `, ${s.beats.length} beats` : ""}`
  : "";
const rules = R ? `, v3.1 ${N.long ? "long cut" : "short cut"} (${F.minSec}-${F.maxSec}s, ${F.wordsMin}-${F.wordsMax} words)` : "";
report(`script ${s.slug}`, errors, warnings, `${s.niche}/${s.slug}: ${est}${rules}, status ${s.status}`);
