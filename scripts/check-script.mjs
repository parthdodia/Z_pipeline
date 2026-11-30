// Usage: node scripts/check-script.mjs ideas/<niche>/<slug>.script.md
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { parseScript, loadNiche, words, wordCount, sentences, estimateSeconds, bookendSeconds, findPhrases, hasClaim, uncheckedNames, report, dossierPathFor, parseDossier, citedIds } from "./lib.mjs";

const file = process.argv[2];
if (!file || !existsSync(resolve(file))) { console.error("Usage: node scripts/check-script.mjs <ideas/<niche>/<slug>.script.md>"); process.exit(1); }

const s = parseScript(resolve(file));
const errors = [], warnings = [];
const { cfg, error } = loadNiche(s.niche);
if (error) { report("script", [error, "script must live in ideas/<niche>/ for a niche that exists"], [], ""); }
const F = cfg.format;

if (!/^[a-z0-9-]+$/.test(s.slug)) errors.push(`file name slug "${s.slug}" must be lowercase letters, digits and hyphens`);
if (!s.title) errors.push("missing '# Title' line");
for (const k of ["hooks", "chosen hook", "narration", "sources", "status"])
  if (!s.has(k)) errors.push(`missing '## ${k[0].toUpperCase() + k.slice(1)}' section`);

if (s.hooks.length !== 3) errors.push(`need exactly 3 hook options, found ${s.hooks.length}`);
if (!(s.chosen >= 1 && s.chosen <= s.hooks.length)) errors.push(`'Chosen hook' must be a number from 1 to ${s.hooks.length || 3}`);
s.hooks.forEach((h, i) => {
  const n = wordCount(h);
  if (n > F.maxHookWords) (i + 1 === s.chosen ? errors : warnings).push(`hook ${i + 1} is ${n} words (max ${F.maxHookWords})`);
  // a series built on one question form (ramayan, "Ramayan: The Why", owner 2026-11-30): every hook is that question
  // (scripts approved before the rule keep working: for them it is a warning)
  if (F.hookStartsWith) {
    const out = s.status === "approved" ? warnings : errors;
    const first = (h.trim().split(/\s+/)[0] ?? "").replace(/[^\p{L}']/gu, "");
    if (first.toLowerCase() !== F.hookStartsWith.toLowerCase()) out.push(`hook ${i + 1} must start with "${F.hookStartsWith}" (this series opens every video with a ${F.hookStartsWith} question): "${h}"`);
    if (!h.trim().endsWith("?")) out.push(`hook ${i + 1} must be one question ending with "?": "${h}"`);
  }
});

if (!s.narration) errors.push("narration is empty");
else {
  const hook = s.hooks[s.chosen - 1];
  if (hook) {
    const hw = words(hook), nw = words(s.narration).slice(0, hw.length);
    if (hw.join(" ") !== nw.join(" ")) errors.push(`narration must start with the chosen hook word for word: "${hook}"`);
  }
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
  const todo = uncheckedNames(s.narration, s.niche, s.slug);
  if (todo.length) warnings.push(`names not checked for pronunciation yet: ${todo.join(", ")} (run /pronounce before the voice step)`);
  sentences(s.narration).forEach((sen) => {
    const n = wordCount(sen);
    if (n > F.maxSentenceWords) warnings.push(`long sentence (${n} words), hard to follow by ear: "${sen.slice(0, 60)}..."`);
  });
}

const allText = [s.title, ...s.hooks, s.narration].join(" ");
for (const p of findPhrases(allText, cfg.language.bannedPhrases)) errors.push(`banned phrase: "${p}"`);
for (const t of findPhrases(allText, cfg.language.blockedTopics)) errors.push(`blocked topic word: "${t}"`);

if (cfg.accuracy.sourcesRequired && hasClaim(s.narration) && s.sources.length === 0)
  errors.push("this niche requires sources and the narration makes factual claims, but '## Sources' is empty");
// With a lore dossier (ideas/<niche>/<slug>.sources.md), the script is written from it: every Sources line
// cites the dossier's [S#] ids (the links live in the dossier). Scripts made before dossiers are checked as before.
const dossierPath = dossierPathFor(resolve(file));
const dossier = existsSync(dossierPath) ? parseDossier(dossierPath) : null;
if (dossier) {
  if (dossier.status !== "approved") warnings.push("the lore dossier is not approved yet; the script should be written from an approved dossier");
  s.sources.forEach((src) => {
    const ids = citedIds(src);
    if (!ids.length) warnings.push(`source line cites no dossier id ([S1] ...): "${src.slice(0, 60)}"`);
    for (const id of ids) if (!dossier.ids.includes(id)) errors.push(`source line cites ${id}, which is not in the lore dossier: "${src.slice(0, 60)}"`);
  });
} else {
  s.sources.forEach((src) => { if (!/https?:\/\//.test(src)) warnings.push(`source has no link: "${src.slice(0, 60)}"`); });
}

if (!["draft", "approved"].includes(s.status)) errors.push(`'Status' must be draft or approved, found "${s.status}"`);
else if (s.status === "draft") warnings.push("status is draft; it needs your approval before a storyboard is made");

const be = bookendSeconds(cfg);
const est = s.narration
  ? `~${(estimateSeconds(s.narration, F.wordsPerSecond) + be).toFixed(0)}s${be ? ` incl. ${be.toFixed(1)}s intro/outro` : ""}, ${wordCount(s.narration)} words`
  : "";
report(`script ${s.slug}`, errors, warnings, `${s.niche}/${s.slug}: ${est}, status ${s.status}`);
