#!/usr/bin/env node
// ElevenLabs audio from Studio runs (owner, 2026-12-21; docs/prd-elevenlabs.md): the narrow helper the headless
// narration and music runs use, like studio-tool.mjs for the art runs. Claude only starts the generation and polls
// it through the ElevenLabs MCP; Studio records every finished result of the run (download links, word timings,
// prices) in ui/state/eleven/<job id>.json from the run's own output, and this helper saves from that record, so
// no timing or link is ever retyped. It never overwrites a file.
//
//   node ui/tools/eleven_tool.mjs text <slug>
//       the voice settings (niche config tts, the storyboard's audio.tts on top) and the exact narration text to
//       send: the storyboard's spoken scenes, one paragraph each, blank lines between (what the take engine matches)
//   node ui/tools/eleven_tool.mjs save-take <slug> <generation id>
//       downloads the narration take into art/videos/<slug>/voice/narration-<voice>-takeN.mp3 and writes its .json
//       (text, word timings, how it was made); checks every word against the narration. Exit 1 on a mismatch.
//   node ui/tools/eleven_tool.mjs save-music <slug> <generation id>
//       downloads a music take into art/videos/<slug>/music/eleven-takeN.mp3 + .json, then (when the voice stage has
//       run) makes its loop at the video's exact length: renderer/public/assets/<slug>/music-eleven-takeN-<S>s-loop.wav
//       (scripts/music/eleven_loop.py --start auto), which the Music card lists.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const rel = (p) => relative(ROOT, p).replace(/\\/g, "/");
const die = (m) => { console.error(`ERROR: ${m}`); process.exit(1); };
const readJson = (p) => { try { return JSON.parse(readFileSync(join(ROOT, p), "utf8")); } catch { return null; } };
const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;
const GEN = /^[A-Za-z0-9_-]{6,64}$/;
const HOSTS = [/\.elevenlabsusercontent\.com$/, /^elevenlabsusercontent\.com$/, /^storage\.googleapis\.com$/];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Words as the take engine compares them (scripts/voice/tts.py _norm_words). */
export const normWords = (t) => String(t ?? "").split(/\s+/).map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, "")).filter(Boolean);

function storyboard(slug) {
  const sb = readJson(`storyboards/${slug}.storyboard.json`);
  if (!sb) die(`no storyboard for ${slug}`);
  return sb;
}

/** The spoken scenes' narration, one paragraph each (bookend scenes play fixed clips and are left out). */
export const narrationText = (sb) => (sb.scenes ?? []).filter((s) => !s.clip && String(s.narration ?? "").trim())
  .map((s) => String(s.narration).trim().replace(/\s+/g, " ")).join("\n\n");

function voiceCfg(sb) {
  const n = sb.meta?.niche;
  const cfg = n ? readJson(`niches/${n}/config.json`) : null;
  const tts = { ...(cfg?.tts ?? {}), ...(sb.audio?.tts ?? {}) };
  if (tts.engine !== "elevenlabs-take") die(`${n ?? "this niche"} does not use ElevenLabs narration (tts.engine is ${tts.engine ?? "unset"})`);
  if (!tts.voice || !tts.model) die("the niche config tts needs voice and model");
  return { niche: n, ...tts };
}

/** The generation as Studio recorded it from this or an earlier run (newest record first). */
function captured(id) {
  const dir = join(ROOT, "ui", "state", "eleven");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f)) : [];
  files.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  for (const f of files) {
    let d;
    try { d = JSON.parse(readFileSync(f, "utf8")); } catch { continue; }
    if (d.items?.[id]) return { ...d.items[id], job: d.job };
  }
  return null;
}

async function download(urls, target) {
  if (existsSync(target)) die(`${rel(target)} already exists (never overwritten)`);
  let last = "no download link";
  for (const url of urls.filter(Boolean)) {
    let u;
    try { u = new URL(url); } catch { continue; }
    if (u.protocol !== "https:" || !HOSTS.some((h) => h.test(u.hostname))) { last = `not an ElevenLabs download host: ${u.hostname}`; continue; }
    try {
      const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(180000) });
      if (!r.ok) { last = `download failed: ${r.status} ${r.statusText}`; continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 1000) { last = `download too small (${buf.length} bytes)`; continue; }
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, buf, { flag: "wx" });
      return buf.length;
    } catch (e) { last = e.message; }
  }
  die(last);
}

const nextFree = (dir, make) => { for (let i = 1; i < 1000; i++) if (!existsSync(join(dir, make(i, ".mp3"))) && !existsSync(join(dir, make(i, ".json")))) return i; die("no free take number"); };
const made = (g, via) => ({
  date: today(), via, flowId: g.flowId ?? null, generationId: g.id, credits: g.credits ?? null,
  usd: g.priceCents != null ? Math.round(g.priceCents) / 100 : null, studioJob: g.job ?? null,
});
const LICENCE = (what) => `ElevenLabs ${what}, generated ${today()} on the owner's paid plan; confirm ElevenLabs' terms for commercial use before upload (docs/prd-elevenlabs.md).`;

async function saveTake(slug, id) {
  const sb = storyboard(slug);
  const v = voiceCfg(sb);
  const g = captured(id);
  if (!g) die(`generation ${id} is not in Studio's record of this run (ui/state/eleven/); poll creative_get_flow_run_status until it is completed, then try again`);
  if (g.kind !== "audio" || !Array.isArray(g.words) || !g.words.length) die(`generation ${id} is not a speech take with word timings`);
  const text = narrationText(sb);
  const want = normWords(text);
  const words = g.words.filter((w) => !w.type || w.type === "word").map((w) => ({ text: String(w.text).trim(), start: Number(w.start), end: Number(w.end) })).filter((w) => w.text);
  const got = words.map((w) => normWords(w.text).join(""));
  const diffs = [];
  for (let i = 0; i < Math.max(want.length, got.length) && diffs.length < 8; i++) if (want[i] !== got[i]) diffs.push(`word ${i + 1}: script "${want[i] ?? "-"}", take "${got[i] ?? "-"}"`);
  let order = true;
  for (let i = 0; i < words.length; i++) if (!(words[i].end >= words[i].start) || (i && words[i].start < words[i - 1].start)) order = false;
  // the engine counts whitespace tokens of "text" against the timed words
  const tokens = text.split(/\s+/).filter(Boolean).length;
  const ok = !diffs.length && order && tokens === words.length;
  const dir = join(ROOT, "art", "videos", slug, "voice");
  const tag = String(v.voiceName ?? "voice").split(/[\s(]/)[0].toLowerCase().replace(/[^a-z0-9]/g, "") || "voice";
  const name = (i, ext) => `narration-${tag}-take${i}${ext}`;
  const i = nextFree(dir, name);
  const bytes = await download([g.url, g.fallbackUrl], join(dir, name(i, ".mp3")));
  const meta = {
    about: "One ElevenLabs take of the whole narration (owner, 2026-12-20), made by a Studio narration run and cut into scenes by scripts/voice/tts.py TakeEngine. 'text' must equal the storyboard's narration word for word.",
    audio: name(i, ".mp3"), text, voice_id: v.voice, voiceName: g.voiceName ?? v.voiceName ?? null, model: g.model ?? v.model,
    settings: "defaults", durationSec: g.duration ?? null,
    made: { ...made(g, "ElevenLabs MCP creative_generate_speech (Studio narration run)"), licence: LICENCE("speech") },
    check: { ok, words: words.length, scriptWords: want.length, order, mismatches: diffs, at: new Date().toISOString() },
    words,
  };
  writeFileSync(join(dir, name(i, ".json")), JSON.stringify(meta, null, 1) + "\n", { flag: "wx" });
  console.log(`SAVED ${rel(join(dir, name(i, ".json")))} (${rel(join(dir, name(i, ".mp3")))}, ${(bytes / 1024).toFixed(0)} KB, ${g.duration ?? "?"} s, ${words.length} timed words, ${g.credits ?? "?"} credits)`);
  if (!ok) {
    console.log(`MISMATCH: the take does not match the narration word for word${!order ? "; its timings are out of order" : ""}${tokens !== words.length ? `; ${words.length} timed words for ${tokens} in the text` : ""}`);
    for (const d of diffs) console.log(`  ${d}`);
    console.log("Studio will not use this take. Do not make another one: report this to the owner.");
    process.exit(1);
  }
  console.log("CHECK OK: every word matches the narration. Studio sets it as this video's take and measures the length when the run ends.");
}

async function saveMusic(slug, id) {
  storyboard(slug);
  const g = captured(id);
  if (!g) die(`generation ${id} is not in Studio's record of this run (ui/state/eleven/); poll creative_get_flow_run_status until it is completed, then try again`);
  if (g.kind !== "audio") die(`generation ${id} is not audio`);
  const dir = join(ROOT, "art", "videos", slug, "music");
  const name = (i, ext) => `eleven-take${i}${ext}`;
  const i = nextFree(dir, name);
  const bytes = await download([g.url, g.fallbackUrl], join(dir, name(i, ".mp3")));
  const meta = {
    audio: name(i, ".mp3"), model: g.model ?? null, durationSec: g.duration ?? null, instrumental: true, prompt: g.prompt ?? null,
    made: made(g, "ElevenLabs MCP creative_generate_in_flow (music, Studio music run)"), license: LICENCE("Music"),
  };
  const metaRel = `art/videos/${slug}/music/${name(i, ".json")}`;
  writeFileSync(join(ROOT, metaRel), JSON.stringify(meta, null, 2) + "\n", { flag: "wx" });
  console.log(`SAVED ${metaRel} (${(bytes / 1024).toFixed(0)} KB, ${g.duration ?? "?"} s, ${g.credits ?? "?"} credits)`);
  const voiced = `storyboards/${slug}.voiced.storyboard.json`;
  const vsb = readJson(voiced);
  if (!vsb) { console.log("No voiced storyboard yet: run voice, then make the loop with scripts/music/eleven_loop.py."); return; }
  const secs = (vsb.scenes ?? []).reduce((s, x) => s + (Number(x.durationSec) || 0), 0);
  const out = `renderer/public/assets/${slug}/music-eleven-take${i}-${Math.round(secs)}s-loop.wav`;
  if (existsSync(join(ROOT, out))) die(`${out} already exists (never overwritten)`);
  const py = join(ROOT, ".venv", "Scripts", "python.exe");
  const r = spawnSync(py, ["-I", join(ROOT, "scripts", "music", "eleven_loop.py"), `art/videos/${slug}/music/${name(i, ".mp3")}`, out,
    "--storyboard", voiced, "--start", "auto", "--meta", metaRel], { cwd: ROOT, encoding: "utf8", timeout: 300000 });
  process.stdout.write(r.stdout ?? "");
  if (r.status !== 0) die(`eleven_loop.py failed: ${(r.stderr ?? "").trim().split("\n").slice(-3).join(" ")}`);
  console.log(`LOOP ${out}`);
}

const [cmd, slug, id] = process.argv.slice(2);
if (!SLUG.test(slug ?? "")) die("usage: eleven_tool.mjs text|save-take|save-music <slug> [<generation id>]");
if (cmd === "text") {
  const sb = storyboard(slug);
  const v = voiceCfg(sb);
  const text = narrationText(sb);
  console.log(JSON.stringify({ voice_id: v.voice, voiceName: v.voiceName ?? null, model_id: v.model, speed: v.speed ?? 1, words: normWords(text).length, characters: text.length }));
  console.log("----- the prompt, exactly (between the lines) -----");
  console.log(text);
  console.log("-----");
} else if (cmd === "save-take" || cmd === "save-music") {
  if (!GEN.test(id ?? "")) die("give the generation id from creative_get_flow_run_status");
  await (cmd === "save-take" ? saveTake(slug, id) : saveMusic(slug, id));
} else die(`unknown command ${cmd}`);
