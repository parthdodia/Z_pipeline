// Watch the pipeline folders; tell the browser what changed (debounced).
import chokidar from "chokidar";
import { join } from "node:path";
import { ROOT } from "../../scripts/lib.mjs";
import { toRel } from "./security.mjs";

const DIRS = ["ideas", "art", "storyboards", "out", "FinalCut", "niches"];

export function startWatcher(onChange) {
  let pending = new Set();
  let timer = null;
  const w = chokidar.watch(DIRS.map((d) => join(ROOT, d)), {
    ignoreInitial: true,
    ignored: (p) => /node_modules|\.studio-tmp-|[\\/]\.git[\\/]/.test(p),
    awaitWriteFinish: { stabilityThreshold: 700, pollInterval: 200 },
    depth: 6,
  });
  const fire = (_ev, p) => {
    pending.add(toRel(p));
    clearTimeout(timer);
    timer = setTimeout(() => {
      const paths = [...pending];
      pending = new Set();
      onChange(paths);
    }, 400);
  };
  w.on("add", (p) => fire("add", p)).on("change", (p) => fire("change", p)).on("unlink", (p) => fire("unlink", p))
    .on("addDir", (p) => fire("addDir", p)).on("error", (e) => console.error("watcher:", e.message));
  return w;
}
