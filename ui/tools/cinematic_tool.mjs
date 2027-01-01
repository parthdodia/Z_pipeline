// The narrow helper of the cinematic niche's runs (docs/prd-cinematic-niche.md). Never overwrites a file.
//
//   node ui/tools/cinematic_tool.mjs save-board <slug> <board number> <https url>
//       Download a six-panel board to art/videos/<slug>/boards/board-<n>-vK.<ext> and cut it into the panels of that
//       board's clips: art/videos/<slug>/panels/C1.png, C2.png ... (C1-v2.png when C1.png exists).
//   node ui/tools/cinematic_tool.mjs save-panel <slug> <clip id> <https url>
//       Download one picture painted again as the next version of that clip's panel (panels/C4-v2.png).
//   node ui/tools/cinematic_tool.mjs save-music <slug> <generation id>
//       Download a finished ElevenLabs take (from Studio's record of the run) to art/videos/<slug>/music/, then edit it.
//   node ui/tools/cinematic_tool.mjs save-beat <slug> <generation id> <style>
//       Download the instrumental a rap will be made on as beat-N.mp3 and check its tempo (scripts/cinematic/beat_check.py).
//   node ui/tools/cinematic_tool.mjs save-rap <slug> <generation id> <style> beat-N
//       Download a finished rap take as rap-N.mp3, check it against the lyrics and time the shots to it, on its beat's grid.
//   node ui/tools/cinematic_tool.mjs save-ending <slug> rap-N <generation id>
//       Download a separate ending and join it to a take that skipped its last lines.
//   node ui/tools/cinematic_tool.mjs save-prologue <slug> <generation id>
//       Download the recorded prologue as voice/prologue-N.mp3 and edit it (scripts/cinematic/prologue.py).
//   node ui/tools/cinematic_tool.mjs edit-music <slug>
//       Edit every take again to the shot sheet's times (edit-N.wav, next free numbers; raps keep their track). No credits.
//   node ui/tools/cinematic_tool.mjs reverse-clip <slug> <clip id>
//       Save the newest version of a clip played backwards as the next version. No credits.
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, renameSync, mkdtempSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { isRap, isChant, songHash, timingHash } from "../../scripts/cinematic/lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PY = join(ROOT, ".venv", "Scripts", "python.exe");
const die = (m) => { console.error(`ERROR ${m}`); process.exit(1); };
const rel = (p) => relative(ROOT, p).split("\\").join("/");
const [cmd, slug, a, b, c4] = process.argv.slice(2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) die("usage: see the top of ui/tools/cinematic_tool.mjs");
const sheet = readdirSync(join(ROOT, "ideas"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(ROOT, "ideas", d.name, `${slug}.shots.json`)).find(existsSync);
if (!sheet) die(`no shot sheet for ${slug}`);
const doc = JSON.parse(readFileSync(sheet, "utf8"));
const base = join(ROOT, "art", "videos", slug), music = join(base, "music");
const HOST = (h) => /(^|\.)elevenlabsusercontent\.com$/.test(h) || h === "storage.googleapis.com";
const list = (d) => (existsSync(d) ? readdirSync(d) : []);
/** A finished ElevenLabs generation of this video, from Studio's own record of the run (never a link given by hand). */
async function download(id) {
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(id ?? "")) die("give the generation id from creative_get_flow_run_status");
  const state = join(ROOT, "ui", "state", "eleven");
  let g = null;
  for (const f of list(state).filter((x) => x.endsWith(".json"))) {
    try { const d = JSON.parse(readFileSync(join(state, f), "utf8")); if (d.slug === slug && d.items?.[id]) g = { ...d.items[id], job: d.job }; } catch { /* unreadable record */ }
  }
  if (!g) die(`generation ${id} is not in Studio's record of this run; poll creative_get_flow_run_status until it is completed, then try again`);
  if (g.kind !== "audio") die(`generation ${id} is not audio`);
  let u = null;
  for (const x of [g.url, g.fallbackUrl].filter(Boolean)) { try { const y = new URL(x); if (y.protocol === "https:" && HOST(y.hostname)) { u = y; break; } } catch { /* not a link */ } }
  if (!u) die("no ElevenLabs download link in the record");
  const res = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(180000) });
  if (!res.ok) die(`download failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) die("download too small");
  return { g, buf };
}
const made = (g, date) => ({ date, via: `ElevenLabs MCP creative_generate_in_flow (${/^chat/.test(g.job ?? "") ? "chat" : "Studio music run"})`, flowId: g.flowId ?? null, generationId: g.id, credits: g.credits ?? null, usd: g.priceCents != null ? Math.round(g.priceCents) / 100 : null, studioJob: g.job ?? null });
/** Build or re-time one rap (scripts/cinematic/rap_take.py), with what it was made from. */
function rap(name, args = [], meta = {}) {
  const r = python([join(ROOT, "scripts", "cinematic", "rap_take.py"), sheet, music, name, ...args, "--meta", JSON.stringify({ ...meta, timing: timingHash(doc) })]);
  if (!r.ok) console.log(`WARN  ${name}: ${r.err}`);
  return r.ok;
}
const needStyle = () => {
  const styles = JSON.parse(readFileSync(join(ROOT, "niches", doc.niche, "rap-styles.json"), "utf8")).styles;
  if (!styles[b]) die(`style: ${Object.keys(styles).join(" or ")}`);
  if ((b === "chant") !== isChant(doc)) die("the chant style and a chant shot sheet go together");
};
const needRap = () => { if (!isRap(doc)) die("this shot sheet is not for a rap"); };
const python = (args) => {
  const r = spawnSync(PY, ["-I", ...args], { cwd: ROOT, encoding: "utf8", timeout: 300000 });
  process.stdout.write(r.stdout ?? "");
  return { ok: r.status === 0, err: (r.stderr ?? "").trim().split("\n").slice(-3).join(" ") };
};

function edit(take) {
  let n = 1;
  while (existsSync(join(music, `edit-${n}.wav`)) || existsSync(join(music, `edit-${n}.json`))) n++;
  const r = python([join(ROOT, "scripts", "cinematic", "edit_music.py"), sheet, join(music, take), join(music, `edit-${n}.wav`)]);
  if (!r.ok) console.log(`WARN  ${take} could not be edited: ${r.err}`);
  return r.ok;
}

if (cmd === "save-board") {
  const n = Number(a);
  const clips = doc.clips.filter((c) => c.board === n);
  if (!clips.length) die(`the shot sheet has no board ${a}`);
  if (!/^https:\/\/\S+$/.test(b ?? "")) die("give the board's https url");
  const res = await fetch(b, { signal: AbortSignal.timeout(120000) });
  if (!res.ok) die(`download failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 40 * 1024 * 1024) die("larger than 40 MB");
  const ext = buf.toString("latin1", 1, 4) === "PNG" ? "png" : buf[0] === 0xff && buf[1] === 0xd8 ? "jpg" : buf.toString("latin1", 8, 12) === "WEBP" ? "webp" : null;
  if (!ext) die("not a png, jpg or webp image");
  const dir = join(base, "boards"), panels = join(base, "panels");
  mkdirSync(dir, { recursive: true }); mkdirSync(panels, { recursive: true });
  let v = 1;
  while (list(dir).some((f) => f.startsWith(`board-${n}-v${v}.`))) v++;
  const file = join(dir, `board-${n}-v${v}.${ext}`);
  writeFileSync(file, buf, { flag: "wx" });
  console.log(`OK saved ${rel(file)}`);
  const tmp = mkdtempSync(join(base, ".cut-"));
  try {
    const r = python([join(ROOT, "scripts", "art", "crop_transition_sheet.py"), file, join(tmp, "p"), "--cols", "3", "--rows", "2"]);
    if (!r.ok) die(`the board could not be cut into panels: ${r.err}`);
    for (const c of clips) {
      const from = join(tmp, `p-${c.panel}.png`);
      if (!existsSync(from)) die(`no panel ${c.panel} on the board`);
      let to = join(panels, `${c.id}.png`);
      for (let k = 2; existsSync(to); k++) to = join(panels, `${c.id}-v${k}.png`);
      renameSync(from, to);
      console.log(`PANEL ${rel(to)}`);
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
} else if (cmd === "save-panel") {
  if (!doc.clips.some((c) => c.id === a)) die(`no clip ${a}`);
  if (!/^https:\/\/\S+$/.test(b ?? "")) die("give the picture's https url");
  const res = await fetch(b, { signal: AbortSignal.timeout(120000) });
  if (!res.ok) die(`download failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 40 * 1024 * 1024) die("larger than 40 MB");
  const panels = join(base, "panels");
  mkdirSync(panels, { recursive: true });
  const tmp = mkdtempSync(join(base, ".cut-"));
  try {
    writeFileSync(join(tmp, "in"), buf);
    const r = python(["-c", "import sys\nfrom PIL import Image\nim = Image.open(sys.argv[1]).convert('RGB')\nw, h = im.size\nif not (w >= 600 and 0.53 < w / h < 0.6): sys.exit(f'the picture is {w}x{h}, not a vertical 9:16 one')\nim.save(sys.argv[2])", join(tmp, "in"), join(tmp, "out.png")]);
    if (!r.ok) die(`not saved: ${r.err}`);
    let to = join(panels, `${a}.png`);
    for (let k = 2; existsSync(to); k++) to = join(panels, `${a}-v${k}.png`);
    renameSync(join(tmp, "out.png"), to);
    console.log(`PANEL ${rel(to)}`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
} else if (cmd === "save-music") {
  const { g, buf } = await download(a);
  mkdirSync(music, { recursive: true });
  let n = 1;
  while (existsSync(join(music, `take-${n}.mp3`)) || existsSync(join(music, `take-${n}.json`))) n++;
  writeFileSync(join(music, `take-${n}.mp3`), buf, { flag: "wx" });
  const date = new Date().toISOString().slice(0, 10);
  writeFileSync(join(music, `take-${n}.json`), JSON.stringify({ audio: `take-${n}.mp3`, model: g.model ?? null, durationSec: g.duration ?? null, instrumental: true, prompt: g.prompt ?? null,
    made: made(g, date),
    license: `ElevenLabs Music, generated ${date} on the owner's paid plan; confirm ElevenLabs' terms for commercial use before upload (docs/prd-elevenlabs.md).` }, null, 2) + "\n", { flag: "wx" });
  console.log(`SAVED ${rel(join(music, `take-${n}.mp3`))} (${g.duration ?? "?"} s, ${g.credits ?? "?"} credits)`);
  if (!edit(`take-${n}.mp3`)) process.exit(1);
} else if (cmd === "save-beat") {
  needRap(); needStyle();
  const { g, buf } = await download(a);
  mkdirSync(music, { recursive: true });
  let n = 1;
  while (list(music).some((f) => f.startsWith(`beat-${n}.`))) n++;
  writeFileSync(join(music, `beat-${n}.mp3`), buf, { flag: "wx" });
  const date = new Date().toISOString().slice(0, 10);
  writeFileSync(join(music, `beat-${n}.json`), JSON.stringify({ audio: `beat-${n}.mp3`, model: g.model ?? null, durationSec: g.duration ?? null, instrumental: true, style: b, prompt: g.prompt ?? null, made: made(g, date),
    license: `ElevenLabs Music, generated ${date} on the owner's paid plan; confirm ElevenLabs' terms for commercial use before upload (docs/prd-elevenlabs.md).` }, null, 2) + "\n", { flag: "wx" });
  console.log(`SAVED ${rel(join(music, `beat-${n}.mp3`))} (${g.duration ?? "?"} s, ${g.credits ?? "?"} credits)`);
  const r = python([join(ROOT, "scripts", "cinematic", "beat_check.py"), sheet, join(music, `beat-${n}.mp3`)]);
  if (!r.ok) die(r.err.replace(/^ERROR /, ""));
} else if (cmd === "save-rap") {
  needRap(); needStyle();
  if (!/^beat-\d+$/.test(c4 ?? "") || !existsSync(join(music, `${c4}.mp3`))) die("name the beat this rap was made on (beat-N, from save-beat)");
  const { g, buf } = await download(a);
  mkdirSync(music, { recursive: true });
  let n = 1;
  while (list(music).some((f) => f.startsWith(`rap-${n}.`))) n++;
  writeFileSync(join(music, `rap-${n}.mp3`), buf, { flag: "wx" });
  const date = new Date().toISOString().slice(0, 10);
  console.log(`SAVED ${rel(join(music, `rap-${n}.mp3`))} (${g.duration ?? "?"} s, ${g.credits ?? "?"} credits)`);
  // written first, so a take whose editing fails can be edited again without paying
  writeFileSync(join(music, `rap-${n}.json`), JSON.stringify({ audio: `rap-${n}.mp3`, model: g.model ?? null, durationSec: g.duration ?? null, instrumental: false, style: b, beat: `${c4}.mp3`, song: songHash(doc), prompt: g.prompt ?? null, made: made(g, date),
    license: `ElevenLabs Music, generated ${date} on the owner's paid plan; confirm ElevenLabs' terms for commercial use before upload (docs/prd-elevenlabs.md).` }, null, 2) + "\n", { flag: "wx" });
  if (!rap(`rap-${n}`)) process.exit(1);
} else if (cmd === "save-ending") {
  needRap();
  if (!/^rap-\d+$/.test(a ?? "") || !existsSync(join(music, `${a}.json`))) die("no such rap");
  const old = JSON.parse(readFileSync(join(music, `${a}.json`), "utf8"));
  if (old.song !== songHash(doc)) die(`${a} was made from other lyrics`);
  const { g, buf } = await download(b);
  let n = 1;
  while (existsSync(join(music, `${a}-ending-${n}.mp3`))) n++;
  const file = `${a}-ending-${n}.mp3`;
  writeFileSync(join(music, file), buf, { flag: "wx" });
  console.log(`SAVED ${rel(join(music, file))} (${g.duration ?? "?"} s, ${g.credits ?? "?"} credits)`);
  if (!rap(a, ["--ending", file], { endingMade: made(g, new Date().toISOString().slice(0, 10)) })) process.exit(1);
} else if (cmd === "save-prologue") {
  needRap();
  if (!String(doc.prologue?.text ?? "").trim()) die("this shot sheet has no prologue");
  const { g, buf } = await download(a), voice = join(base, "voice"), date = new Date().toISOString().slice(0, 10);
  mkdirSync(voice, { recursive: true });
  let n = 1;
  while (list(voice).some((f) => f.startsWith(`prologue-${n}.`))) n++;
  writeFileSync(join(voice, `prologue-${n}.mp3`), buf, { flag: "wx" });
  console.log(`SAVED ${rel(join(voice, `prologue-${n}.mp3`))} (${g.duration ?? "?"} s, ${g.credits ?? "?"} credits)`);
  const r = python([join(ROOT, "scripts", "cinematic", "prologue.py"), sheet, voice, `prologue-${n}`, "--meta", JSON.stringify({ model: g.model ?? null, voiceName: g.voiceName ?? null, made: { ...made(g, date), via: "ElevenLabs MCP creative_generate_speech (Studio prologue run)" },
    license: `ElevenLabs speech, generated ${date} on the owner's paid plan; confirm ElevenLabs' terms for commercial use before upload (docs/prd-elevenlabs.md).` })]);
  if (!r.ok) die(r.err);
} else if (cmd === "reverse-clip") {
  const clip = doc.clips.find((c) => c.id === a);
  if (!clip) die(`no clip ${a}`);
  const r = python([join(ROOT, "scripts", "cinematic", "reverse_clip.py"), join(base, "clips"), a.toLowerCase()]);
  if (!r.ok) die(r.err);
} else if (cmd === "edit-music" && isRap(doc)) {
  // the shots changed, the lyrics did not: every rap of these lyrics gets the new shot times; its track stays
  const mine = list(music).filter((f) => /^rap-\d+\.json$/.test(f)).filter((f) => { try { return JSON.parse(readFileSync(join(music, f), "utf8")).song === songHash(doc); } catch { return false; } });
  if (!mine.length) die("no rap of these lyrics yet: make one (Music and boards card)");
  if (!mine.map((f) => rap(f.replace(/\.json$/, ""), JSON.parse(readFileSync(join(music, f), "utf8")).words?.length ? ["--retime"] : [])).every(Boolean)) process.exit(1);
} else if (cmd === "edit-music") {
  const takes = list(music).filter((f) => /^take-\d+\.mp3$/.test(f));
  if (!takes.length) die("no music takes to edit");
  if (!takes.map(edit).some(Boolean)) die("no take could be edited");
} else die(`unknown command ${cmd}`);
