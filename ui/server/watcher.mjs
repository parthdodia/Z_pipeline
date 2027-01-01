// Watch the pipeline folders; tell the browser what changed (debounced).
import chokidar from "chokidar";
import { join } from "node:path";
import { ROOT } from "../../scripts/lib.mjs";
import { toRel } from "./security.mjs";

const DIRS = ["ideas", "art", "storyboards", "out", "FinalCut", "niches"];

export function startWatcher(onChange) {
  let pending = new Set();
  let timer = null;
  let told = 0;
  const w = chokidar.watch(DIRS.map((d) => join(ROOT, d)), {
    ignoreInitial: true,
    ignored: (p) => /node_modules|\.studio-tmp-|[\\/]\.git[\\/]/.test(p),
    awaitWriteFinish: { stabilityThreshold: 700, pollInterval: 200 },
    depth: 6,
  });
  const fire = (_ev, p) => {
    pending.add(toRel(p));
    clearTimeout(timer);
    // the first change is told at once; while a run keeps saving files, the page reloads at most every 2 s
    timer = setTimeout(() => {
      const paths = [...pending];
      pending = new Set();
      told = Date.now();
      onChange(paths);
    }, Math.max(400, told + 2000 - Date.now()));
  };
  w.on("add", (p) => fire("add", p)).on("change", (p) => fire("change", p)).on("unlink", (p) => fire("unlink", p))
    .on("addDir", (p) => fire("addDir", p)).on("error", (e) => console.error("watcher:", e.message));
  return w;
}
