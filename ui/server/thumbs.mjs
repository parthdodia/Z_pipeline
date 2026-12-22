// Live thumbnail editor (owner, 2026-12-18): previews of the two thumbnails with the text where the owner
// dragged it and at the size they set. make_thumbnail.py --preview writes them into ui/state/thumbs/<slug>/<key>/
// (never the kit folder): the exact thumbnails, the same pictures without the text, the text alone (which the
// browser moves and sizes while dragging) and layout.json. Cached by the inputs; the last 12 per video are kept.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, statSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, HttpError } from "./security.mjs";
import { thumbArgv, python } from "./commands.mjs";

const KEEP = 12;
const running = new Map(); // slug -> promise (one preview at a time per video)

export async function thumbPreview(body) {
  const { argv } = thumbArgv(body ?? {});
  const slug = String(body.slug);
  const key = createHash("sha1").update("v2" + JSON.stringify(argv)).digest("hex").slice(0, 16);
  const rel = `ui/state/thumbs/${slug}/${key}`;
  const dir = join(ROOT, rel);
  const result = () => ({ dir: rel, layout: JSON.parse(readFileSync(join(dir, "layout.json"), "utf8")) });
  if (existsSync(join(dir, "layout.json"))) return result();
  while (running.get(slug)) await running.get(slug).catch(() => {});
  if (existsSync(join(dir, "layout.json"))) return result();
  const p = new Promise((resolve, reject) => {
    execFile(python(), [...argv, "--preview", dir], { cwd: ROOT, timeout: 60000, windowsHide: true }, (err, _out, stderr) => {
      if (err) {
        const msg = String(stderr || err.message).trim().split(/\r?\n/).filter(Boolean).pop() ?? "preview failed";
        return reject(new HttpError(400, msg.replace(/^SystemExit:\s*/, "")));
      }
      resolve();
    });
  });
  running.set(slug, p);
  try { await p; } finally { running.delete(slug); }
  prune(slug);
  return result();
}

function prune(slug) {
  const base = join(ROOT, "ui/state/thumbs", slug);
  if (!existsSync(base)) return;
  const dirs = readdirSync(base).map((d) => ({ d, t: statSync(join(base, d)).mtimeMs })).sort((a, b) => b.t - a.t);
  for (const { d } of dirs.slice(KEEP)) rmSync(join(base, d), { recursive: true, force: true });
}
