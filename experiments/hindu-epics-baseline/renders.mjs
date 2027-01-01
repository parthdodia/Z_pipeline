// Phase 0 of docs/prd-hindu-epics-single-niche.md: reference renders, and the same renders again after a change.
//   node experiments/hindu-epics-baseline/renders.mjs freeze                 copy the inputs (once; never overwrites)
//   node experiments/hindu-epics-baseline/renders.mjs render <slug> <label> [--frames=a-b]   e.g. maricha-deer before
// Everything is in out/baseline-hindu-epics/ (not in git). The videos' own previews, storyboards and assets are never
// touched: a render uses a temporary copy of the inputs in renderer/public/assets/baseline-<slug>/, removed afterwards.
// maricha-deer is silent: its voice and music were deleted after upload, and only the picture is compared.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../.."), OUT = join(ROOT, "out/baseline-hindu-epics");
const r = (...p) => join(ROOT, ...p), input = (s) => join(OUT, "inputs", s);
const [mode, slug, label, ...rest] = process.argv.slice(2);

if (mode === "freeze") {
  for (const s of ["amba-shikhandi", "abhimanyu-chakravyuha", "maricha-deer"]) {
    if (existsSync(input(s))) { console.log(`${s}: already frozen`); continue; }
    mkdirSync(join(input(s), "assets"), { recursive: true });
    const sb = JSON.parse(readFileSync(r(`storyboards/${s}.voiced.storyboard.json`), "utf8"));
    if (s === "maricha-deer") {
      const clips = [...new Set(JSON.stringify(sb).match(/clip-scene-[\w-]+\.mp4/g))];
      for (const c of clips) copyFileSync(r(`art/videos/${s}/clips/${c}`), join(input(s), "assets", c));
      copyFileSync(r("niches/ramayan/video/outro.mp4"), join(input(s), "assets/outro.mp4"));
      delete sb.audio.voice; delete sb.audio.music;
    } else cpSync(r(`renderer/public/assets/${s}`), join(input(s), "assets"), { recursive: true });
    writeFileSync(join(input(s), "storyboard.json"), JSON.stringify(sb, null, 1));
    console.log(`${s}: frozen`);
  }
} else if (mode === "render" && slug && label) {
  const out = join(OUT, `${slug}-${label}.mp4`), pub = r(`renderer/public/assets/baseline-${slug}`);
  if (existsSync(out)) { console.error(`${out} exists; never overwritten`); process.exit(1); }
  if (existsSync(pub)) { console.error(`${pub} exists: another render is running, or one was interrupted`); process.exit(1); }
  const props = join(OUT, `.${slug}-${label}.props.json`);
  writeFileSync(props, readFileSync(join(input(slug), "storyboard.json"), "utf8").replaceAll(`assets/${slug}/`, `assets/baseline-${slug}/`));
  let st = 1;
  try {
    cpSync(join(input(slug), "assets"), pub, { recursive: true });
    st = spawnSync("npx", ["remotion", "render", "src/index.ts", "Short", out, `--props=${props}`, "--scale=0.5", "--gl=angle", "--concurrency=1", "--log=warn", ...rest],
      { cwd: r("renderer"), stdio: "inherit", shell: true }).status;
  } finally { rmSync(pub, { recursive: true, force: true }); rmSync(props, { force: true }); }
  console.log(st === 0 ? `done: ${out}` : "render failed");
  process.exit(st ?? 1);
} else { console.error("Usage: renders.mjs freeze | render <slug> <label> [--frames=a-b]"); process.exit(1); }
