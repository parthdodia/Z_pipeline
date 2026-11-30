// Called by start-studio.bat: build the client if ui/dist is missing or older than ui/src, then start.
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const UI = join(dirname(fileURLToPath(import.meta.url)), "..");
const newest = (p) => {
  if (!existsSync(p)) return 0;
  const s = statSync(p);
  if (!s.isDirectory()) return s.mtimeMs;
  return Math.max(s.mtimeMs, ...readdirSync(p).map((f) => newest(join(p, f))));
};
const distIndex = join(UI, "dist", "index.html");
const srcTime = Math.max(newest(join(UI, "src")), newest(join(UI, "index.html")), newest(join(UI, "vite.config.ts")), newest(join(UI, "public")));
if (!existsSync(distIndex) || statSync(distIndex).mtimeMs < srcTime) {
  console.log("Building LoreScroll Studios ...");
  const r = spawnSync(process.execPath, [join(UI, "node_modules", "vite", "bin", "vite.js"), "build"], { cwd: UI, stdio: "inherit" });
  if (r.status !== 0) { console.error("Build failed."); process.exit(r.status ?? 1); }
}
await import("./index.mjs");
