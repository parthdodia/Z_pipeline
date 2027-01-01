// One-time migration to the single channel niche hindu-epics (owner, 2027-01-01; docs/prd-hindu-epics-single-niche.md 4 and 6).
//   node scripts/migrate-hindu-epics.mjs            dry run: print every file it would change; writes nothing
//   node scripts/migrate-hindu-epics.mjs --apply    do it
// It closes the six old niches (archived: true), moves the 7 Mahabharata ideas that were never started, and builds the
// joint backlog and pronunciations. It never touches media, scripts, storyboards, art or approvals. It stops before
// writing anything if a target exists, an idea has an approval or any other file, or Studio has a job running.
import { existsSync, readFileSync, writeFileSync, readdirSync, renameSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT, readJson } from "./lib.mjs";

const APPLY = process.argv.includes("--apply");
const TO = "hindu-epics";
const CLOSE = ["cinematic", "gods-doomsday", "lore", "mahabharata", "ramayan", "slavic"];
const at = (rel) => join(ROOT, rel);
const text = (rel) => readFileSync(at(rel), "utf8");
const stop = [], plan = []; // plan: { what, rel, from?, run }

// ---- 1. close the old niches: one line in each config, the rest of the file as it is
for (const n of CLOSE) {
  const rel = `niches/${n}/config.json`, s = text(rel);
  if (readJson(at(rel)).archived) { stop.push(`${rel} is already archived`); continue; }
  const out = s.replace(/^(\s*)("name":\s*"[^"]+",)(\r?\n)/m, `$1$2$3$1"archived": true,$3`);
  if (JSON.parse(out).archived !== true) { stop.push(`${rel}: could not add the flag`); continue; }
  plan.push({ what: "edit  ", rel, note: "archived: true", run: () => writeFileSync(at(rel), out) });
}

// ---- 2. pronunciations: both epics' entries, each with its status
{
  const rel = `niches/${TO}/pronunciations.json`, words = {};
  for (const n of ["ramayan", "mahabharata"]) for (const [w, e] of Object.entries(readJson(at(`niches/${n}/pronunciations.json`)).words)) {
    if (words[w] && JSON.stringify(words[w]) !== JSON.stringify(e)) stop.push(`pronunciation of ${w} differs between ramayan and mahabharata`);
    words[w] = e;
  }
  const sorted = Object.fromEntries(Object.keys(words).sort((a, b) => a.localeCompare(b)).map((w) => [w, words[w]]));
  plan.push({ what: "create", rel, note: `${Object.keys(sorted).length} names`, run: () => writeFileSync(at(rel), JSON.stringify({ words: sorted }, null, 2) + "\n") });
}

// ---- 3. the 7 ideas never started
const IDEAS = {
  "shishupala-hundred": ["Shishupala hundred", "Krishna forgives Shishupala again and again, then kills him in open court", "Krishna had promised Shishupala's mother to forgive her son a hundred offences", "Ganguli, Sabha Parva; to locate", "family", "Verify the exact count and wording before \"100\" reaches a hook"],
  "draupadi-question": ["Draupadi question", "Draupadi is dragged into the court after the dice game", "She asks whether Yudhishthira lost himself or her first, and the elders cannot answer", "Ganguli, Sabha Parva; to locate", "paradox", "Possible repeat: the dice game rap (uploaded). Her question is the angle, never the disrobing. Use her words exactly as Ganguli gives them"],
  "kunti-karna": ["Kunti Karna", "Kunti tells Karna he is her son", "He promises she will still have five sons, and stays with Duryodhana", "Ganguli, Udyoga Parva; to locate", "family", "Possible repeat: Karna Forgets and the Karna vs Arjuna rap (uploaded). Verify \"five days\" before using it"],
  "jayadratha-sunset": ["Jayadratha sunset", "Arjuna vows to kill Jayadratha before sunset or die", "The sky darkens and Jayadratha steps out to look (to verify)", "Ganguli, Drona Parva; to locate", "paradox", "Describe the darkness as the text does; never \"eclipse\" unless it says so"],
  "indra-armour": ["Indra armour", "Karna gives away the armour on his body", "He knows the beggar is Indra, and why he has come", "Ganguli, Vana Parva; to locate", "bodily", "Possible repeat: Karna Forgets and the Karna vs Arjuna rap (uploaded). Post before Ghatotkacha. No gore"],
  "ghatotkacha-spear": ["Ghatotkacha spear", "Karna kills Ghatotkacha in the night battle", "He spends the spear he was keeping for Arjuna", "Ganguli, Drona Parva; to locate", "paradox", "Possible repeat: Karna Forgets and the Karna vs Arjuna rap (uploaded). Comes after Indra armour. Why Krishna is glad: only the text's reason"],
  "yudhishthira-dog": ["Yudhishthira dog", "Yudhishthira reaches heaven and refuses to enter", "He will not leave the dog that followed him", "Ganguli, Mahaprasthanika and Svarga Parva; to locate", "paradox", "Who falls on the mountain, and in what order: only as the text gives it"],
};
for (const slug of Object.keys(IDEAS)) {
  const files = readdirSync(at("ideas/mahabharata")).filter((f) => f.startsWith(`${slug}.`)).sort();
  if (files.join() !== `${slug}.md,${slug}.status.json`) { stop.push(`${slug}: expected only its idea and status file, found ${files.join(", ") || "nothing"}`); continue; }
  const st = readJson(at(`ideas/mahabharata/${slug}.status.json`));
  if (Object.keys(st.gates ?? {}).length || st.uploaded || st.final) stop.push(`${slug} has an approval or a final; it can't move`);
  for (const p of [`art/videos/${slug}`, `storyboards/${slug}.storyboard.json`, `renderer/public/assets/${slug}`]) if (existsSync(at(p))) stop.push(`${slug} already has ${p}`);
  const md = `ideas/${TO}/${slug}.md`, js = `ideas/${TO}/${slug}.status.json`;
  const old = text(`ideas/mahabharata/${slug}.md`), ser = /^- Series: (Mahabharata: Curses and Choices, episode \d+)/m;
  if (!ser.test(old)) stop.push(`${slug}.md has no series line to update`);
  plan.push({ what: "move  ", rel: md, from: `ideas/mahabharata/${slug}.md`, note: "series line updated", run: () => {
    renameSync(at(`ideas/mahabharata/${slug}.md`), at(md));
    writeFileSync(at(md), old.replace(ser, "- Series: The Epic Paradox (first planned as $1)"));
  } });
  plan.push({ what: "move  ", rel: js, from: `ideas/mahabharata/${slug}.status.json`, note: "niche updated", run: () => {
    renameSync(at(`ideas/mahabharata/${slug}.status.json`), at(js));
    st.niche = TO;
    (st.history ??= []).push({ at: new Date().toISOString(), event: "moved from mahabharata to hindu-epics (single channel, owner 2027-01-01)", by: "studio" });
    writeFileSync(at(js), JSON.stringify(st, null, 2) + "\n");
  } });
}

// ---- 4. the joint backlog
// hook types are leads, like the hooks: the script run decides
const HOOK_TYPE = { family: ["Kaikeyi exile", "Sita chooses exile", "Lakshmana follows", "Bharata sandals", "Rama accepts", "Lakshmana anger", "Rama refuses Bharata", "Bharata army", "Vali Sugriva feud", "Vibhishana choice", "Ganga descent", "Coronation rush"],
  bodily: ["Ahalya curse", "Jatayu fight", "Sampati wings", "Hanuman name", "Ravana heads", "Sita fire ordeal", "Surasa test", "Lanka fire"] };
const ONE_EVENT = "One event, three topics (Bharata sandals, Rama refuses Bharata, Bharata army): make one, or keep them far apart";
const REPEAT = { "Bharata sandals": ONE_EVENT, "Rama refuses Bharata": ONE_EVENT, "Bharata army": ONE_EVENT };
const HEAD = "| Topic | Myth | Epic | Everyone knows | The reason (to verify) | Source to open | Hook idea | Hook type | Watch out for |\n|---|---|---|---|---|---|---|---|---|";
const groups = [], uttara = [];
let count = 0;
{
  let h = null;
  for (const line of text("ideas/ramayan/backlog.md").split(/\r?\n/)) {
    const g = line.match(/^### Phase (\d): (.+)$/);
    if (g) { h = { n: Number(g[1]), name: g[2], rows: [] }; if (h.n < 7) groups.push(h); continue; }
    if (/^## /.test(line)) h = null;
    if (!h || !line.startsWith("|") || /^\|\s*(Topic\b|-)/.test(line)) continue;
    const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (c.length !== 7) { stop.push(`ramayan backlog row with ${c.length} cells: ${line.slice(0, 60)}`); continue; }
    const topic = c[0].replace(/\s*→ started .*/, ""), started = c[0] !== topic;
    if (started && topic !== "Bharata sandals") continue; // uploaded; bharata-sandals was discarded 2026-12-12
    if (h.n === 7) { uttara.push(`- **${topic}:** ${c[2]}. ${c[3]}.`); continue; }
    const type = Object.keys(HOOK_TYPE).find((k) => HOOK_TYPE[k].includes(topic)) ?? "paradox";
    h.rows.push(`| ${topic} | Hindu (Ramayana) | ramayana | ${c[2]} | ${c[3]} | ${c[4]} | ${c[5]} | ${type} | ${[REPEAT[topic], c[6]].filter(Boolean).join(". ")} |`);
    count++;
  }
  const hook = (slug) => text(`ideas/mahabharata/${slug}.md`).match(/^- Hook: "(.+)"/m)?.[1] ?? "";
  if (count !== 34) stop.push(`expected 34 open Ramayana topics, found ${count}`);
  if (uttara.length !== 5) stop.push(`expected 5 Uttara Kanda topics, found ${uttara.length}`);
  const maha = existsSync(at("ideas/mahabharata/shishupala-hundred.md")) ? Object.entries(IDEAS).map(([slug, [topic, known, why, src, type, watch]]) =>
    `| ${topic} → started ${slug} | Hindu (Mahabharata) | mahabharata | ${known} | ${why} | ${src} | *${hook(slug)}* | ${type} | ${watch} |`) : [];
  const md = `# Idea backlog: The Epic Paradox

Made 2027-01-01 by \`scripts/migrate-hindu-epics.mjs\` from the ramayan and mahabharata backlogs
(\`docs/prd-hindu-epics-single-niche.md\` section 6). **Ideas, not scripts.** Every reason is checked again at \`/research\`;
if the text doesn't give it, the idea changes or is dropped.

- **The mix:** two Ramayana videos for each Mahabharata video.
- **Hooks and hook types are only leads.** Most Ramayana hooks here are "Why...?" questions from the old series. A new
  script opens on a statement of at most 12 words that holds the paradox (\`niches/hindu-epics/script-guide.md\`).
- **In the Source column,** "read" means the passage was opened on 2026-11-26, "found" means search hits only, and "to
  locate" means not found yet. Ramayana references are Griffith's numbering (\`ramayan-griffith\`).
- **Table format (Studio reads it):** the first words of \`Topic\` become the video's name; Studio adds "→ started <name>"
  when a video is started.

## Already on the channel (don't repeat)
- **Ramayana:** Valmiki's first verse, Vishnu born human, Vishvamitra asks Rama, Dasharatha's sacrifice, Dasharatha's
  curse, Maricha's deer, Kumbhakarna (told twice).
- **Mahabharata:** Gandhari's curse, Eklavya's thumb, Ashvatthama's gem, Karna forgets, Drona's half-truth, Bhishma's
  arrows. Being finished: Abhimanyu, Amba.
- **Rap reels:** Karna vs Arjuna, the dice game, Amba, the fish eye.
- **Doomsday:** the fall of Dwarka, Markandeya and the flood.

## Topics
${groups.map((g) => `\n### Ramayana ${g.n}: ${g.name}\n\n${HEAD}\n${g.rows.join("\n")}\n`).join("")}
### Mahabharata: curses and choices

${HEAD}
${maha.join("\n")}

## Waiting for a source: Ramayana 7, Uttara Kanda
The library has no English translation of book 7, so these can't be started (a list, not a table, so Studio doesn't
offer them). Everything here is from memory.
${uttara.join("\n")}

## Discarded ideas
Removed in Studio (Discard). "Get more ideas" does not suggest these again.
`;
  plan.push({ what: "create", rel: `ideas/${TO}/backlog.md`, note: `${count} Ramayana topics open, ${maha.length} Mahabharata started, ${uttara.length} waiting for a source`, run: () => writeFileSync(at(`ideas/${TO}/backlog.md`), md) });
}

// ---- 5. a pointer at the top of the two old backlogs
for (const n of ["ramayan", "mahabharata"]) {
  const rel = `ideas/${n}/backlog.md`, s = text(rel), nl = s.includes("\r\n") ? "\r\n" : "\n";
  const out = s.replace(/^(# .+?)(\r?\n)/, `$1$2${nl}> **Closed 2027-01-01.** New videos start from [ideas/hindu-epics/backlog.md](../hindu-epics/backlog.md). Kept as history.${nl}`);
  plan.push({ what: "edit  ", rel, note: "pointer to the new backlog", run: () => writeFileSync(at(rel), out) });
}

for (const p of plan) if (p.what !== "edit  " && existsSync(at(p.rel))) stop.push(`${p.rel} already exists`);
if (!existsSync(at(`niches/${TO}/config.json`))) stop.push(`niches/${TO}/config.json is missing`);
let port = 4000;
try { port = readJson(at("ui/state/settings.json")).port || 4000; } catch { /* default */ }
try {
  const r = await fetch(`http://127.0.0.1:${port}/api/jobs`, { signal: AbortSignal.timeout(20000) });
  const busy = (await r.json()).jobs.filter((j) => ["running", "queued"].includes(j.state));
  console.log(`Studio is open on port ${port}: ${busy.length} job(s) running or waiting`);
  if (busy.length) stop.push(`Studio is busy: ${busy.map((j) => j.label).join("; ")}`);
} catch (e) {
  if (e?.cause?.code === "ECONNREFUSED") console.log("Studio is not running");
  else stop.push(`could not ask Studio on port ${port} whether a job is running: ${e.message}`);
}

for (const p of plan) console.log(`${p.what} ${p.from ? `${p.from} -> ` : ""}${p.rel}  (${p.note})`);
console.log(`\n${plan.length} changes; no media, scripts, storyboards, art or approvals.`);
if (stop.length) { console.error(`\nSTOPPED, nothing written:\n- ${stop.join("\n- ")}`); process.exit(1); }
if (!APPLY) { console.log("Dry run: nothing written. Add --apply to do it."); process.exit(0); }
for (const p of plan) { mkdirSync(dirname(at(p.rel)), { recursive: true }); p.run(); }
console.log("Applied.");
