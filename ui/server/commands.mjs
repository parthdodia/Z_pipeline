// The fixed command list. Each entry validates its arguments and returns an argument array for
// spawn (no shell). Nothing outside this list can run.
import { join } from "node:path";
import { existsSync } from "node:fs";
import { uncheckedNames, isPlaceholder, storyboardLabelProblems } from "../../scripts/lib.mjs";
import {
  ROOT, HttpError, safePath, assertSlug, assertWord, assertSay, toRel,
} from "./security.mjs";
import { buildClaude, buildIdeasRun } from "./claude.mjs";
import { MUSIC_KEYS, MUSIC_STYLES, MUSIC_SCRIPT } from "./files.mjs";
import { listNiches, exists, readJsonSafe, sbRel, voicedRel, scriptRel, finalFor, readScript, lengthInfo } from "./files.mjs";
import { loadStatus } from "./status.mjs";

const NODE = process.execPath;
const PY = join(ROOT, ".venv", "Scripts", "python.exe");
const python = () => {
  if (!existsSync(PY)) throw new HttpError(409, "Python venv not found at .venv\\Scripts\\python.exe (see README: First run)");
  return PY;
};
const assertNiche = (n) => {
  if (typeof n !== "string" || !listNiches().includes(n)) throw new HttpError(400, `unknown niche: ${n}`);
  return n;
};
const nicheOfStoryboard = (slug) => readJsonSafe(sbRel(slug))?.meta?.niche ?? null;

/**
 * lanes: "render" (voice, depth, preview, final), "claude", "music": one job per video at a time, different
 * videos in parallel (at most 3; previews and finals one at a time overall; see jobs.mjs canStart, owner
 * 2026-12-11); "pron" (one at a time, they share pronunciations.json), "studio" (Remotion Studio,
 * long-running), "check" (parallel).
 * `ctx.canRenderFinal(slug)` is supplied by the server (preview gate approved and current).
 */
export const COMMANDS = {
  "check-niche": {
    label: (a) => `Check niche ${a.niche}`, lane: "check",
    build: (a) => ({ cmd: NODE, argv: ["scripts/check-niche.mjs", assertNiche(a.niche)], niche: a.niche }),
  },
  "sources-fetch": {
    label: (a) => `Download source ${a.id}`, lane: "check",
    build: (a) => {
      const ids = (readJsonSafe("sources/catalog.json")?.works ?? []).map((w) => w.id);
      if (typeof a.id !== "string" || !ids.includes(a.id)) throw new HttpError(400, "not a work in sources/catalog.json");
      return { cmd: NODE, argv: ["scripts/sources/fetch.mjs", a.id] };
    },
  },
  "check-dossier": {
    label: (a) => `Check lore dossier ${a.slug}`, lane: "check",
    build: (a) => {
      assertNiche(a.niche); assertSlug(a.slug);
      const rel = `ideas/${a.niche}/${a.slug}.sources.md`;
      if (!exists(rel)) throw new HttpError(404, "lore dossier not found");
      return { cmd: NODE, argv: ["scripts/check-dossier.mjs", rel], niche: a.niche, slug: a.slug };
    },
  },
  "check-script": {
    label: (a) => `Check script ${a.slug}`, lane: "check",
    build: (a) => {
      assertNiche(a.niche); assertSlug(a.slug);
      if (!exists(scriptRel(a.niche, a.slug))) throw new HttpError(404, "script not found");
      return { cmd: NODE, argv: ["scripts/check-script.mjs", scriptRel(a.niche, a.slug)], niche: a.niche, slug: a.slug };
    },
  },
  validate: {
    label: (a) => `Validate ${a.voiced ? "voiced " : ""}storyboard ${a.slug}`, lane: "check",
    build: (a) => {
      assertSlug(a.slug);
      const rel = a.voiced ? voicedRel(a.slug) : sbRel(a.slug);
      if (!exists(rel)) throw new HttpError(404, `${rel} not found`);
      // a storyboard plan (pictures planned, not made yet) is checked as a plan
      const planned = !a.voiced && (readJsonSafe(rel)?.scenes ?? []).some((s) => isPlaceholder(s.visual));
      return { cmd: NODE, argv: ["scripts/validate-storyboard.mjs", rel, ...(planned ? ["--plan"] : [])], slug: a.slug, niche: nicheOfStoryboard(a.slug) };
    },
  },
  "pron-scan": {
    label: (a) => `Scan names in ${a.slug}`, lane: "check",
    build: (a) => {
      assertNiche(a.niche); assertSlug(a.slug);
      if (!exists(scriptRel(a.niche, a.slug))) throw new HttpError(404, "script not found");
      return { cmd: python(), argv: ["scripts/voice/pronounce.py", a.niche, "scan", scriptRel(a.niche, a.slug)], niche: a.niche, slug: a.slug };
    },
  },
  "pron-test": {
    label: (a) => `Test pronunciation of ${a.word}`, lane: "pron",
    build: (a) => {
      assertNiche(a.niche); assertWord(a.word);
      const says = Array.isArray(a.says) ? a.says.map(String).map((s) => s.trim()).filter(Boolean) : [];
      if (!says.length || says.length > 6) throw new HttpError(400, "give 1 to 6 respellings");
      says.forEach(assertSay);
      return { cmd: python(), argv: ["scripts/voice/pronounce.py", a.niche, "test", a.word, ...says], niche: a.niche, slug: a.slug ? assertSlug(a.slug) : null };
    },
  },
  "pron-approve": {
    label: (a) => `Approve pronunciation ${a.word} → ${a.say}`, lane: "pron", ownerOnly: true,
    build: (a) => {
      assertNiche(a.niche); assertWord(a.word); assertSay(a.say);
      return { cmd: python(), argv: ["scripts/voice/pronounce.py", a.niche, "approve", a.word, a.say], niche: a.niche, slug: a.slug ? assertSlug(a.slug) : null };
    },
  },
  "pron-keep": {
    label: (a) => `Keep ${a.word} as written`, lane: "pron", ownerOnly: true,
    build: (a) => {
      assertNiche(a.niche); assertWord(a.word);
      return { cmd: python(), argv: ["scripts/voice/pronounce.py", a.niche, "keep", a.word], niche: a.niche, slug: a.slug ? assertSlug(a.slug) : null };
    },
  },
  voice: {
    label: (a) => `Voice ${a.slug}`, lane: "render",
    build: (a, ctx) => {
      if (ctx?.musicPending?.(a.slug)) throw new HttpError(409, "A tune is being made for this video; run voice when it has finished.");
      assertSlug(a.slug);
      if (!exists(sbRel(a.slug))) throw new HttpError(404, "storyboard not found");
      const planned = (readJsonSafe(sbRel(a.slug))?.scenes ?? []).filter((s) => isPlaceholder(s.visual)).length;
      const n = nicheOfStoryboard(a.slug);
      const sc = n && exists(scriptRel(n, a.slug)) ? readScript(n, a.slug) : null;
      if (planned) throw new HttpError(409, sc?.legacy
        ? `${planned} scenes still show planned pictures. Approve the art, then fill the storyboard (Storyboard card) before the voice.`
        : `${planned} scenes still show planned pictures. Approve the clips (gate 3); fill then runs automatically, before the voice.`);
      // labels are checked before the voice (owner, 2026-12-12): the render refuses them anyway, after the voice run
      const bad = storyboardLabelProblems(readJsonSafe(sbRel(a.slug))).filter((p) => p.level === "error");
      if (bad.length) throw new HttpError(409, `Fix ${bad.length === 1 ? "this on-screen label" : `these ${bad.length} on-screen labels`} first (Storyboard card: edit the scene, or Shorten labels): ${bad.map((p) => `scene ${p.scene}: ${p.msg}`).join("; ")}`);
      // videos made before v3.0 keep their old rule (owner, 2026-12-08): every name is checked before the voice
      if (sc?.legacy) {
        const todo = uncheckedNames(sc.narration, n, a.slug);
        if (todo.length) throw new HttpError(409, `Check these names first (Names card): ${todo.join(", ")}`);
      }
      // v3.0: names never block the voice (the web check's respellings are used; unchecked names are said as written).
      // A per-video voice speed (status voice.speed, set on the Sound card) overrides the niche's config speed.
      const speed = n ? loadStatus(n, a.slug)?.voice?.speed : null;
      const argv = ["scripts/voice/make_voice.py", sbRel(a.slug)];
      if (typeof speed === "number" && speed >= 0.5 && speed <= 2) argv.push("--speed", String(speed));
      return { cmd: python(), argv, slug: a.slug, niche: n };
    },
  },
  // Pipeline v3.1 (owner, 2026-12-16): the spoken length before any art spend (make_voice.py --measure writes only
  // storyboards/<slug>.length.json). Runs by itself after the storyboard plan and after Update the words.
  measure: {
    label: (a) => `Measure length ${a.slug}`, lane: "render",
    build: (a) => {
      assertSlug(a.slug);
      if (!exists(sbRel(a.slug))) throw new HttpError(404, "storyboard not found");
      const n = nicheOfStoryboard(a.slug);
      const speed = n ? loadStatus(n, a.slug)?.voice?.speed : null;
      const argv = ["scripts/voice/make_voice.py", sbRel(a.slug), "--measure"];
      if (typeof speed === "number" && speed >= 0.5 && speed <= 2) argv.push("--speed", String(speed));
      return { cmd: python(), argv, slug: a.slug, niche: n };
    },
  },
  preview: {
    label: (a) => `Render preview ${a.slug}`, lane: "render",
    build: (a) => {
      assertSlug(a.slug);
      if (!exists(voicedRel(a.slug))) throw new HttpError(409, "Run voice first: no voiced storyboard");
      return { cmd: NODE, argv: ["scripts/render.mjs", voicedRel(a.slug), "--preview"], slug: a.slug, niche: nicheOfStoryboard(a.slug) };
    },
  },
  // Sound effects (owner, 2026-12-14): the Sounds panel under the Preview card
  "sfx-stem": {
    label: (a) => `Update the preview's sounds ${a.slug}`, lane: "render",
    build: (a) => {
      assertSlug(a.slug);
      if (!exists(voicedRel(a.slug))) throw new HttpError(409, "Run voice first: no voiced storyboard");
      return { cmd: NODE, argv: ["scripts/render.mjs", voicedRel(a.slug), "--sfx-stem"], slug: a.slug, niche: nicheOfStoryboard(a.slug) };
    },
  },
  "sfx-adopt": {
    label: (a) => `Use another recording for ${a.sound} (${a.slug})`, lane: "check",
    build: (a) => {
      assertSlug(a.slug);
      const sounds = readJsonSafe("renderer/public/sfx/catalog.json")?.sounds ?? {};
      const base = String(a.sound ?? "");
      if (!sounds[base]) throw new HttpError(400, `no sound ${base} in the library`);
      const as = String(a.as ?? "");
      if (!new RegExp(`^${base.replace(/-\d+$/, "")}-\d+$`).test(as) || sounds[as]) throw new HttpError(400, `bad or taken variant name: ${as}`);
      const cand = toRel(safePath(String(a.candidate ?? ""), ["sfx-sources/candidates"]));
      if (!/\.wav$/i.test(cand) || !exists(cand) || !exists(cand.replace(/\.wav$/i, ".json"))) throw new HttpError(404, `no candidate ${cand}`);
      return { cmd: python(), argv: ["-I", "scripts/sfx/adopt.py", as, cand, "--like", base], slug: a.slug, niche: nicheOfStoryboard(a.slug) };
    },
  },
  final: {
    label: (a) => `Render final ${a.slug}`, lane: "render",
    build: (a, ctx) => {
      assertSlug(a.slug);
      if (!exists(voicedRel(a.slug))) throw new HttpError(409, "no voiced storyboard");
      if (!ctx.canRenderFinal(a.slug)) throw new HttpError(409, "The preview must be approved (and current) before the final render.");
      return { cmd: NODE, argv: ["scripts/render.mjs", voicedRel(a.slug)], slug: a.slug, niche: nicheOfStoryboard(a.slug) };
    },
  },
  depth: {
    label: (a) => `Depth maps for ${a.slug}`, lane: "render",
    build: (a) => {
      assertSlug(a.slug);
      const files = Array.isArray(a.images) ? a.images : [];
      if (!files.length || files.length > 40) throw new HttpError(400, "give 1 to 40 images");
      const rels = files.map((f) => {
        if (typeof f !== "string" || !/^[\w.-]+\.(png|jpe?g|webp)$/i.test(f) || /\.depth\.png$/i.test(f)) throw new HttpError(400, `bad image name: ${f}`);
        const p = toRel(safePath(`renderer/public/assets/${a.slug}/${f}`, [`renderer/public/assets/${a.slug}`]));
        if (!exists(p)) throw new HttpError(404, `${p} not found`);
        return p;
      });
      return { cmd: python(), argv: ["scripts/art/make_depth.py", ...rels], slug: a.slug, niche: nicheOfStoryboard(a.slug) };
    },
  },
  thumbs: {
    label: (a) => `Thumbnails for ${a.slug}`, lane: "check",
    build: (a) => {
      assertSlug(a.slug);
      const fin = finalFor(a.slug);
      if (!fin) throw new HttpError(409, "No FinalCut folder for this video yet (render the final first)");
      const painting = toRel(safePath(String(a.painting ?? ""), [`art/videos/${a.slug}`, `renderer/public/assets/${a.slug}`]));
      if (!exists(painting) || !/\.(png|jpe?g|webp)$/i.test(painting) || /\.depth\.png$/i.test(painting)) throw new HttpError(400, "pick a painting");
      const lines = String(a.lines ?? "").trim();
      if (!lines || lines.length > 120 || /[\r\n\0]/.test(lines)) throw new HttpError(400, "thumbnail lines: one line, up to 120 characters, | between lines");
      const argv = ["scripts/publish/make_thumbnail.py", painting, fin.folder, "--lines", lines];
      const name = String(a.name ?? "").trim();
      if (name) {
        if (name.length > 40 || /[\r\n\0]/.test(name)) throw new HttpError(400, "bad name label");
        argv.push("--name", name);
      }
      return { cmd: python(), argv, slug: a.slug, niche: fin.meta.niche ?? null };
    },
  },
  claude: {
    label: (a) => `Claude ${a.stage}`, lane: "claude",
    build: (a, ctx) => buildClaude(a, ctx),
  },
  // "Get more ideas" on the Ideas screen: new rows for one backlog group (no video, backlog file only)
  ideas: {
    label: (a) => `Get more ideas: ${a.group}`, lane: "claude",
    build: (a) => buildIdeasRun(a),
  },
  music: {
    label: (a) => `${a.auto ? "Default score" : a.apply ? "Score" : "Score to compare"} for ${a.slug}: ${a.style} (${a.key === "auto" ? "auto key" : a.key}, variation ${a.seed}${a.climax ? `, climax at ${a.climax}` : ""})`, lane: "music",
    build: (a) => {
      assertSlug(a.slug);
      if (!exists(sbRel(a.slug))) throw new HttpError(404, "no storyboard for this video");
      const style = String(a.style ?? "");
      if (!MUSIC_STYLES[style]) throw new HttpError(400, `unknown music style: ${style}`);
      const key = String(a.key ?? "auto");
      if (key !== "auto" && !(key in MUSIC_KEYS)) throw new HttpError(400, "pick a key from the list");
      const seed = Number(a.seed);
      if (!Number.isInteger(seed) || seed < 1 || seed > 9999) throw new HttpError(400, "variation: 1 to 9999");
      // a score as long as the storyboard plus a few seconds (make_score.py), its sections on the scene cuts
      const sb = readJsonSafe(sbRel(a.slug));
      const ids = (sb?.scenes ?? []).map((s) => s.id);
      // v3.1 (owner, 2026-12-16): a new video's score is a loop, exactly as long as the measured voice, ending on its
      // opening chord with no fade (make_score.py --loop), so the replay is seamless
      const vn = nicheOfStoryboard(a.slug);
      const L = vn ? lengthInfo(vn, a.slug) : null;
      const loop = !!(L && !L.missing && L.seconds);
      const seconds = loop ? Math.round(L.seconds) : Math.round((sb?.scenes ?? []).reduce((t, s) => t + Number(s.durationSec ?? 0), 0) + 6);
      const climax = a.climax ? String(a.climax) : null;
      if (climax && !ids.includes(climax)) throw new HttpError(400, `no scene ${climax} in the storyboard`);
      const span = Number(a.climaxScenes ?? 2);
      if (!Number.isInteger(span) || span < 1 || span > 6) throw new HttpError(400, "climax length: 1 to 6 scenes");
      const out = `renderer/public/assets/${a.slug}/music-${style}-score-s${seed}-${seconds}s${loop ? "-loop" : ""}.wav`;
      if (exists(out)) throw new HttpError(409, "That tune already exists (same style and variation). Regenerate for another one.");
      const argv = [MUSIC_SCRIPT, out, "--style", style, "--seed", String(seed), "--storyboard", sbRel(a.slug)];
      if (loop) argv.push("--loop", "--seconds", String(L.seconds));
      if (climax) argv.push("--climax", climax, "--climax-scenes", String(span));
      // the UI's keys are pitches like "D3" or "Bb2"; the score takes a note name
      if (key !== "auto") argv.push("--key", key.replace(/\d/g, "").replace(/^([A-G])b$/, (_, n) => ({ D: "C#", E: "D#", G: "F#", A: "G#", B: "A#" })[n] ?? n));
      return { cmd: python(), argv, slug: a.slug, niche: nicheOfStoryboard(a.slug), writes: out };
    },
  },
  // A new series tune for a niche (Library > Music; owner, 2026-11-28): make_score.py in the niche's music
  // style, in a chosen raga or mode, 80 s (longer than any video; the renderer loops with fades if needed)
  "series-tune": {
    label: (a) => `Series tune for ${a.niche}: ${a.mode} (variation ${a.seed})`, lane: "music",
    build: (a) => {
      assertNiche(a.niche);
      const cfg = readJsonSafe(`niches/${a.niche}/config.json`);
      const style = cfg?.music?.style;
      if (!style || !MUSIC_STYLES[style]) throw new HttpError(409, `niche ${a.niche} has no music style (config music.style)`);
      const modes = Object.keys(MUSIC_STYLES[style].modes ?? {});
      const mode = String(a.mode ?? "");
      if (!modes.includes(mode)) throw new HttpError(400, `pick one of: ${modes.join(", ")}`);
      const seed = Number(a.seed);
      if (!Number.isInteger(seed) || seed < 1 || seed > 9999) throw new HttpError(400, "variation: 1 to 9999");
      const out = `niches/${a.niche}/music/${a.niche}-theme-${mode}-s${seed}.wav`;
      if (exists(out)) throw new HttpError(409, "That tune already exists (same raga and variation). Generate again for another.");
      return { cmd: python(), argv: [MUSIC_SCRIPT, out, "--style", style, "--mode", mode, "--seed", String(seed), "--seconds", "80"], niche: a.niche, writes: out };
    },
  },
  // Remove a word from a niche's pronunciations (Library > Pronunciations, owner only)
  "pron-remove": {
    label: (a) => `Remove pronunciation ${a.word}`, lane: "pron", ownerOnly: true,
    build: (a) => {
      assertNiche(a.niche); assertWord(a.word);
      return { cmd: python(), argv: ["scripts/voice/pronounce.py", a.niche, "remove", a.word], niche: a.niche };
    },
  },
  studio: {
    label: () => "Remotion Studio", lane: "studio",
    build: () => ({
      cmd: NODE, argv: ["node_modules/@remotion/cli/remotion-cli.js", "studio", "src/index.ts"], cwd: join(ROOT, "renderer"),
    }),
  },
};

export function buildCommand(command, args = {}, ctx = {}) {
  const c = COMMANDS[command];
  if (!c) throw new HttpError(400, `not an allowed command: ${command}`);
  if (typeof args !== "object" || Array.isArray(args) || args === null) throw new HttpError(400, "args must be an object");
  const b = c.build(args, ctx);
  return { ...b, cwd: b.cwd ?? ROOT, lane: c.lane, label: b.label ?? c.label(args) };
}
