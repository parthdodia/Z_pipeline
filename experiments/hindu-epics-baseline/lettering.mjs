// Test stills of The Epic Paradox lettering (PRD section 8, phase D): the frozen Amba pictures with the new theme and test
// words, never a real video's.   node experiments/hindu-epics-baseline/lettering.mjs   -> out/baseline-hindu-epics/stills/
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../.."), OUT = join(ROOT, "out/baseline-hindu-epics");
process.chdir(join(ROOT, "renderer")); // so Remotion uses the Chrome it already has
const req = createRequire(join(ROOT, "renderer/package.json"));
const { bundle } = req("@remotion/bundler"), { selectComposition, renderStill, openBrowser } = req("@remotion/renderer");
const S = "amba-shikhandi", input = join(OUT, "inputs", S), name = "baseline-stills", pub = join(ROOT, "renderer/public/assets", name);
if (existsSync(pub)) { console.error(`${pub} exists: another run is going, or one was interrupted`); process.exit(1); }
const theme = JSON.parse(readFileSync(join(ROOT, "niches/hindu-epics/config.json"), "utf8")).theme;
const board = (edit) => {
  const sb = JSON.parse(readFileSync(join(input, "storyboard.json"), "utf8").replaceAll(`assets/${S}/`, `assets/${name}/`));
  sb.theme = theme; edit(sb.scenes); return sb;
};
const label = (title, caption) => (sc) => { sc[1].visual.title = title; sc[1].visual.caption = caption; };
// scene 2 starts at 3.93 s: 5.3 s is inside its label
const SHOTS = [
  ["hook-4-words", 0, board((sc) => { sc[0].visual.hook = "HE REFUSED THE *THRONE*"; })],
  ["hook-6-words", 30, board((sc) => { sc[0].visual.hook = "ONE *CURSE* SHE WAITED YEARS FOR"; })],
  ["hook-long-name", 30, board((sc) => { sc[0].visual.hook = "*KUMBHAKARNA'S* ONE WAKING DAY"; })],
  ["label", 159, board(label("HASTINAPURA COURT", "36 YEARS LATER"))],
  ["label-longest", 159, board(label("THE MAHENDRA WOODS", "BHISHMA'S VOW, MANY YEARS AGO"))],
  ["label-tradition", 159, board(label(undefined, "TRADITION, NOT VALMIKI"))],
  ["verse", 159, board(label("मा निषाद प्रतिष्ठां त्वमगमः शाश्वतीः समाः", "यत्क्रौञ्चमिथुनादेकमवधीः काममोहितम्"))],
];
mkdirSync(join(OUT, "stills"), { recursive: true });
try {
  cpSync(join(input, "assets"), pub, { recursive: true });
  const serveUrl = await bundle({ entryPoint: join(ROOT, "renderer/src/index.ts") });
  const puppeteerInstance = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
  for (const [id, frame, inputProps] of SHOTS) {
    const composition = await selectComposition({ serveUrl, id: "Short", inputProps, puppeteerInstance });
    await renderStill({ serveUrl, composition, inputProps, frame, scale: 0.5, overwrite: true, puppeteerInstance, output: join(OUT, "stills", `${id}.png`) });
    console.log(`${id}: done`);
  }
  await puppeteerInstance.close({ silent: true });
} finally { rmSync(pub, { recursive: true, force: true }); }
process.exit(0);
