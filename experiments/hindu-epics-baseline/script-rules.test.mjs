// The Epic Paradox script rules (PRD 7.3) and kit rules, end to end: a made-up test script (never a real one) that passes, then one broken
// copy for each error, each run through scripts/check-script.mjs in a temp folder.   node --test experiments/hindu-epics-baseline/
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { figureNames, sendModeFor } from "../../scripts/paradox.mjs";
import { labelProblems } from "../../scripts/lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TMP = realpathSync.native(mkdtempSync(join(tmpdir(), "epic-rules-"))); // the long path: check_kit reads its own folder from its URL
after(() => rmSync(TMP, { recursive: true, force: true }));

const SHEET = `# Test

## The story
1. Gandhari curses Krishna. — [S1 11.25.9]

## Sources
- [S1] Test source

## The quote
- No quotable line survives in any source

## Characters
- Gandhari: mother of a hundred sons. — [S1 11.25.9]
- Krishna (Keshava): answers her. — [S1 11.25.12]
`;
const P = [
  "Gandhari curses Krishna, and Krishna thanks her for it. Her hundred sons lie dead on the field.",
  "She gives his end a date. Thirty-six years, she says, and not one more.",
  "You could have stopped this war, she tells him.",
  "She has served her husband all her life, and she spends that merit on one sentence: he will destroy his own family.",
  "Krishna smiles. Nobody else can destroy his clan, he says, so her curse only finishes his own work.",
  "The years pass, and his kinsmen kill each other on the shore. Her curse was the help he needed.",
  "Send this to a mother. The sea takes his city, and far away the old grief still speaks, where",
];
const NOTES = { Epic: "mahabharata", "Hook type": "family", "Re-hook": '"She gives his end a date."', Reversal: "¶5", Carry: '"Her curse was the help he needed."', "Send to": "a mother", Send: '"Send this to a mother."', "Send mode": "spoken", Loop: '"still speaks, where" → "Gandhari curses Krishna"' };
const script = ({ p = P, notes = {}, extra = "" } = {}) => `# The Mother's Price

## Titles
1. [Claim] A
2. [Character] B
3. [Question] C

## Screen hook
HE SMILED AT IT

## Narration
${p.join("\n\n")}

## Quote
- no-quote-survives

## Sources
- The curse — [S1] 11.25.9

## Notes
${Object.entries({ ...NOTES, ...notes }).filter(([, v]) => v != null).map(([k, v]) => `${k}: ${v}`).join("\n")}
${extra}

## Status
draft
`;
const swap = (i, t) => P.map((x, k) => (k === i ? t : x));
let count = 0;
const check = (o = {}) => new Promise((ok) => {
  const dir = join(TMP, String(++count), "hindu-epics"); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "t.script.md"), script(o));
  if (o.sheet !== null) writeFileSync(join(dir, "t.sources.md"), SHEET);
  if (o.status) writeFileSync(join(dir, "t.status.json"), JSON.stringify(o.status));
  execFile(process.execPath, ["scripts/check-script.mjs", join(dir, "t.script.md")], { cwd: ROOT }, (e, out) => ok({ code: e ? e.code : 0, out }));
});
const errorsOf = (r) => r.out.split("\n").filter((l) => l.startsWith("ERROR"));
const caption = { p: swap(6, P[6].replace("Send this to a mother. ", "The old palace stays quiet. ")), notes: { "Send mode": "caption" } };

test("a right script passes, spoken and caption", async () => {
  for (const o of [{}, caption, { status: { paradox: { run: 1, sendMode: "spoken" } } }]) { const r = await check(o); assert.equal(r.code, 0, r.out); }
});

const broken = {
  ...Object.fromEntries(["Epic", "Hook type", "Carry", "Send to", "Send", "Send mode"].map((k) => [`no ${k} line`, [{ notes: { [k]: null } }, new RegExp(`no '${k}:`)]])),
  "Epic not allowed": [{ notes: { Epic: "iliad" } }, /'Epic: iliad' is not one of/],
  "Hook type not allowed": [{ notes: { "Hook type": "funny" } }, /'Hook type: funny' is not one of/],
  "hook over 12 words": [{ p: swap(0, "Gandhari curses Krishna in front of everyone and Krishna simply thanks her for it. Her hundred sons lie dead, and she wants an answer.") }, /spoken hook\) is \d+ words/],
  "hook is a question": [{ p: swap(0, P[0].replace("thanks her for it.", "thanks her for it?")) }, /hook is a question/],
  "hook names nobody": [{ p: swap(0, P[0].replace("Gandhari curses Krishna, and Krishna thanks", "A mother curses a god, and he thanks")) }, /hook names nobody/],
  "no fact sheet": [{ sheet: null }, /no fact sheet/],
  "carry line not in the last two paragraphs": [{ notes: { Carry: '"Krishna smiles."' } }, /Carry line .* is not in the last two/],
  "carry line of three sentences": [{ p: swap(5, "His kinsmen kill each other on the shore. She cursed. He smiled. It was the help he needed, after so many long years."), notes: { Carry: '"She cursed. He smiled. It was the help he needed, after so many long years."' } }, /Carry line has 3 sentences/],
  "spoken, but not in the last paragraph": [{ p: caption.p }, /Send mode is spoken, but/],
  "caption, but spoken": [{ notes: { "Send mode": "caption" } }, /Send mode is caption, but/],
  "share this": [{ p: swap(6, P[6].replace("Send this to a mother.", "Share this with a mother.")), notes: { Send: '"Share this with a mother."' } }, /says "share this"/],
  "send line names someone else": [{ notes: { "Send to": "a brother" } }, /doesn't name the 'Send to' person/],
  "send to everyone": [{ notes: { "Send to": "everyone" } }, /is not one kind of person/],
  "send mode differs from Studio's": [{ status: { paradox: { run: 2, sendMode: "caption" } } }, /differs from Studio's/],
  "six paragraphs": [{ p: [P[0], `${P[1]} ${P[2]}`, ...P.slice(3)], notes: { Reversal: "¶4" } }, /6 paragraphs; this format has 7-9/],
  "ten paragraphs": [{ p: [...P.slice(0, 3), "She waits.", "He waits.", "They wait.", ...P.slice(3)] }, /10 paragraphs; this format has 7-9/],
  "too few words": [{ p: P.map((x, i) => (i === 3 ? "He will fall." : i === 2 ? "You chose this." : x)) }, /needs at least 104/],
  "too many words": [{ p: swap(3, `${P[3]} ${"The camp is silent and the fires burn low tonight. ".repeat(3)}`) }, /allows at most 126/],
  "banned phrase": [{ p: swap(3, P[3].replace("one sentence", "one dark truth")) }, /banned phrase/],
  "blocked topic": [{ p: swap(3, P[3].replace("one sentence", "one election")) }, /blocked topic/],
  "folk tale without its label": [{ p: swap(5, P[5].replace("The years pass,", "A squirrel watches,")) }, /"squirrel" is a folk tale/],
};
for (const [name, [o, want]] of Object.entries(broken)) test(`refused: ${name}`, { concurrency: true }, async () => {
  const r = await check(o);
  assert.equal(r.code, 1, r.out); assert.match(errorsOf(r).join("\n"), want);
});
test("each of these breaks only what it should", async () => {
  for (const k of ["Epic not allowed", "hook is a question", "hook names nobody", "caption, but spoken", "send line names someone else", "six paragraphs", "banned phrase", "folk tale without its label"]) {
    const r = await check(broken[k][0]); assert.equal(errorsOf(r).filter((l) => !/^ERROR +\S+:? *$/.test(l)).length, 1, `${k}:\n${r.out}`);
  }
});
test("a folk tale with its planned label passes; a verdict or the past tense only warns", async () => {
  const folk = await check({ p: broken["folk tale without its label"][0].p, extra: "Tradition label: TRADITION, NOT VALMIKI" });
  assert.equal(folk.code, 0, folk.out);
  const v = await check({ p: swap(3, P[3].replace("she spends that merit", "he deserved it, so she spends that merit")) });
  assert.equal(v.code, 0, v.out); assert.match(v.out, /WARN .*lesson or a verdict/);
});
test("names, run numbers and the one allowed source label", () => {
  assert.deepEqual(figureNames(["Kṛṣṇa (Keshava): x", "The Pandavas: y", "The old king: z"]), ["Krsna", "Keshava", "Pandavas"]);
  assert.deepEqual([1, 2, 3, 4].map(sendModeFor), ["spoken", "caption", "spoken", "caption"]);
  const sourceOnly = new Set(["vyasa", "valmiki"]);
  for (const caption of ["TRADITION, NOT VYASA", "TRADITION, NOT VALMIKI"]) assert.deepEqual(labelProblems({ caption }, { sourceOnly }), []);
  for (const caption of ["ACCORDING TO VYASA", "VALMIKI 2.19", "TRADITION, NOT VYASA 1.2"]) assert.ok(labelProblems({ caption }, { sourceOnly }).length, caption);
});

// ---------- the storyboard ----------
const run = (args, cwd = ROOT) => new Promise((ok) => execFile(process.execPath, args, { cwd }, (e, out, err) => ok({ code: e ? e.code : 0, out: out + err })));
test("the storyboard must show the folk-tale label the script plans", async () => {
  const dir = join(TMP, "board", "hindu-epics"); mkdirSync(dir, { recursive: true });
  const p = broken["folk tale without its label"][0].p, file = join(dir, "t.script.md");
  writeFileSync(file, script({ p, extra: "Tradition label: TRADITION, NOT VYASA" })); writeFileSync(join(dir, "t.sources.md"), SHEET);
  const board = async (caption) => {
    const scenes = p.map((narration, i) => ({ id: `s${i + 1}`, narration, durationSec: 6, visual: { type: "painting", ...(i === 5 && caption ? { caption } : {}), plan: { id: `${i + 1}-test`, brief: "A test brief for one painting" } } }));
    writeFileSync(join(dir, "t.storyboard.json"), JSON.stringify({ version: "1.0", theme: JSON.parse(readFileSync(join(ROOT, "niches/hindu-epics/config.json"), "utf8")).theme, meta: { slug: "t", niche: "hindu-epics", title: "T" }, scenes }));
    return (await run(["scripts/validate-storyboard.mjs", join(dir, "t.storyboard.json"), "--script", file, "--plan"])).out;
  };
  assert.match(await board(), /plans the label "TRADITION, NOT VYASA", and no scene shows it/);
  const shown = await board("TRADITION, NOT VYASA");
  assert.doesNotMatch(shown, /no scene shows it|ERROR schema|label[^\n]*VYASA/);
});

// ---------- the upload kit (a temp root: check_kit finds the script through its own folder) ----------
const LINE = "Ramayana and Mahabharata: one choice, one price, and the reason the text gives.";
test("the kit: the epic and the figure in the title, the send line in the caption and the pinned comment", async () => {
  const root = join(TMP, "kit"), ideas = join(root, "ideas", "hindu-epics"), out = join(root, "FinalCut", "01-t");
  cpSync(join(ROOT, "scripts"), join(root, "scripts"), { recursive: true, filter: (f) => !/\.(wav|mp3|py|pyc)$|__pycache__/.test(f) });
  for (const d of [ideas, out, join(root, "niches", "hindu-epics")]) mkdirSync(d, { recursive: true });
  cpSync(join(ROOT, "niches", "hindu-epics", "config.json"), join(root, "niches", "hindu-epics", "config.json"));
  writeFileSync(join(ideas, "t.sources.md"), SHEET); writeFileSync(join(out, "video.json"), JSON.stringify({ niche: "hindu-epics", slug: "t", title: "The Mother's Price" }));
  const kit = async ({ title = "Why Did Gandhari Curse Krishna? | Mahabharata", send = "Send this to a mother.", pinned = send, mode = {} } = {}) => {
    writeFileSync(join(ideas, "t.script.md"), script(mode));
    writeFileSync(join(out, "upload-details.txt"), ["T", "=".repeat(60), "LORE DESCRIPTION", "=".repeat(60), "", "A queen speaks.", "", "#TheLoreScroll", "", "=".repeat(60), "YOUTUBE", "=".repeat(60), "", "TITLE", title, "", "DESCRIPTION", "A queen speaks.", "", LINE, "", "Mercy or justice: which would you choose?", "", "#Mahabharata", "", "TAGS", "a", "", "PINNED COMMENT", "Mercy or justice: which would you choose?", pinned, "", "=".repeat(60), "INSTAGRAM", "=".repeat(60), "", "CAPTION", "Why would a god thank her?", "", send, "", LINE, "", "#Mahabharata", ""].join("\n"));
    return run(["scripts/publish/check_kit.mjs", join(out, "upload-details.txt")], root);
  };
  for (const mode of [{}, caption]) { const r = await kit({ mode }); assert.equal(r.code, 0, r.out); }
  for (const [o, want] of [[{ title: "Why Did Gandhari Curse Krishna?" }, /lacks the epic \(Mahabharata\)/], [{ title: "Why Did Krishna Smile? | Mahabharata" }, /lacks the main character/], [{ send: "", pinned: "Send this to a mother." }, /ERROR Instagram caption: the send line is missing/], [{ pinned: "" }, /ERROR pinned comment: the send line is missing/]]) {
    const r = await kit(o); assert.equal(r.code, 1, r.out); assert.match(r.out, want);
  }
});
