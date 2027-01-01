// The Epic Paradox script rules (docs/prd-hindu-epics-single-niche.md 7.3), on top of the retention rules. Only for niches
// whose config has format.paradox. Code checks the mechanics; whether the paradox is strong, the carry line neutral and the
// hook type honest is the owner's call at gate 1.
import { containsLine, findPhrases, sentences, textHasWord, wordCount, words } from "./lib.mjs";

export const EPICS = ["ramayana", "mahabharata"];
export const HOOK_TYPES = ["paradox", "bodily", "family"];
export const SEND_MODES = ["spoken", "caption"];
/** Odd videos of the run speak the send line, even ones keep it to the caption (owner, 2027-01-01: a test). */
export const sendModeFor = (run) => (run % 2 ? "spoken" : "caption");
/** The only two source-like texts allowed on screen: a folk tale is never shown as Vyasa's or Valmiki's. */
export const TRADITION_LABELS = ["TRADITION, NOT VYASA", "TRADITION, NOT VALMIKI"];
export const traditionLabelIn = (text) => TRADITION_LABELS.find((l) => String(text ?? "").toUpperCase().includes(l)) ?? null;

const plain = (t) => String(t ?? "").normalize("NFD").replace(/\p{M}/gu, "");
/** The names in a fact sheet's ## Characters: every capitalised word before the colon ("Krishna (Keshava)": both). */
export const figureNames = (characters) => [...new Set((characters ?? []).flatMap((c) => plain(c).split(":")[0].match(/\b[A-Z][a-z'-]{2,}/g) ?? [])
  .map((w) => w.replace(/'s$/, "")).filter((w) => !/^(The|And|His|Her|Their|Also|King|Queen|Prince|Princess|Old|Young|Now|Book)$/.test(w)))];
const SMALL = new Set("a an the your my his her their our one any some who whose whom that which is are was to of for with and or someone somebody person people kind this it send has have had no not never always still".split(" "));
const stem = (w) => w.replace(/'s$/, "").replace(/(?<=\w{3})(es|s)$/, "");
const keyWords = (t) => words(t).filter((w) => !SMALL.has(w)).map(stem);

/**
 * P: the paragraphs; N: notesKeys(notes); hook: the first sentence; characters: the fact sheet's lines (null = no fact
 * sheet); cfg: format.paradox; assigned: what Studio set when the draft started ({ run, sendMode }). { errors, warnings }.
 */
export function paradoxProblems({ P, N, notes = "", hook = "", characters = null, cfg, assigned = null }) {
  const errors = [], warnings = [], all = P.join(" "), last = P.at(-1) ?? "";
  const one = (key, label, allowed) => {
    const v = (N[key] ?? "").toLowerCase();
    if (!v) errors.push(`no '${label}: ${allowed.join(" | ")}' line in '## Notes'`);
    else if (!allowed.includes(v)) errors.push(`'${label}: ${N[key]}' is not one of: ${allowed.join(", ")}`);
    return allowed.includes(v) ? v : null;
  };
  one("epic", "Epic", EPICS);
  one("hook type", "Hook type", HOOK_TYPES);
  const mode = one("send mode", "Send mode", SEND_MODES);
  if (mode && assigned?.sendMode && mode !== assigned.sendMode) errors.push(`'Send mode: ${mode}' differs from Studio's for video ${assigned.run} of the run (${assigned.sendMode}); the modes alternate so the test is fair`);

  const [least, most] = cfg.paragraphs;
  if (P.length < least || P.length > most) errors.push(`${P.length} paragraphs; this format has ${least}-${most} (one scene and one painting each)`);

  if (/\?["”]?\s*$/.test(hook)) errors.push(`the hook is a question ("${hook.slice(0, 60)}"); it is a statement that holds the paradox (the question goes in the title and the caption)`);
  const names = figureNames(characters);
  if (!characters) errors.push("no fact sheet next to the script (ideas/<niche>/<slug>.sources.md), so the hook's figure can't be checked");
  else if (!names.some((n) => textHasWord(plain(hook), n))) errors.push(`the hook names nobody from the fact sheet's '## Characters' (${names.slice(0, 8).join(", ") || "none listed"}): "${hook.slice(0, 70)}"`);

  if (!N.carry) errors.push(`no 'Carry: "..."' line in '## Notes': the line that states the paradox as a fact, in the payoff`);
  else {
    if (!containsLine(P.slice(-2).join(" "), N.carry)) errors.push(`the Carry line "${N.carry.slice(0, 50)}" is not in the last two paragraphs (word for word)`);
    if (sentences(N.carry).length > 2) errors.push(`the Carry line has ${sentences(N.carry).length} sentences; at most two short ones`);
  }

  if (!N["send to"]) errors.push("no 'Send to: <one kind of person>' line in '## Notes' (if nobody comes to mind, the topic isn't ready)");
  else if (/\b(every(one|body)|any(one|body)|all|people|viewers?)\b/i.test(N["send to"])) errors.push(`'Send to: ${N["send to"]}' is not one kind of person (a brother, a mother who waits)`);
  if (!N.send) errors.push(`no 'Send: "..."' line in '## Notes': one short sentence naming that person ("Send this to a brother.")`);
  else {
    if (/\bshare (this|it)\b/i.test(N.send)) errors.push(`the Send line says "share this"; name the person it is for instead`);
    const who = keyWords(N["send to"] ?? ""), line = new Set(keyWords(N.send));
    if (who.length && !who.some((w) => line.has(w))) errors.push(`the Send line "${N.send.slice(0, 50)}" doesn't name the 'Send to' person (${N["send to"]})`);
    if (sentences(N.send).length > 1) warnings.push("the Send line is more than one sentence; keep it to one short one");
    if (mode === "spoken" && !containsLine(last, N.send)) errors.push(`Send mode is spoken, but the Send line "${N.send.slice(0, 50)}" is not in the last paragraph (word for word)`);
    if (mode === "caption" && (containsLine(all, N.send) || /\bsend (this|it) to\b/i.test(all))) errors.push("Send mode is caption, but the narration speaks a send line; it goes only in the caption and the pinned comment");
  }

  for (const f of cfg.folkTales ?? []) {
    const hit = findPhrases(all, f.match)[0];
    if (hit && traditionLabelIn(notes) !== f.label) errors.push(`"${hit}" is a folk tale: plan its on-screen label in '## Notes' ("Tradition label: ${f.label}"), and name it as a later tradition in the voice`);
  }
  for (const p of findPhrases(all, cfg.verdictPhrases ?? [])) warnings.push(`"${p}" reads as a lesson or a verdict; state the fact and leave the judging to the pinned comment`);
  if (N.carry && wordCount(N.carry) > 24) warnings.push(`the Carry line is ${wordCount(N.carry)} words; a line people repeat is shorter`);
  return { errors, warnings };
}
