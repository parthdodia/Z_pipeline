// Small copies of the paintings, sheets and frames for Studio's grids (owner, 2027-01-01: a video page loaded 30 MB of
// full-size pictures). Made on first use by ui/tools/small_pictures.py, kept in ui/state/small/ and remade when the
// picture changes. The pictures themselves are only read.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./security.mjs";
import { python } from "./commands.mjs";

export const SMALL_WIDTHS = [240, 720];
const DIR = join(ROOT, "ui/state/small");
const BATCH = 12; // pictures per Python start; one Python at a time, so a big page never floods the PC
const WAIT_MS = 400; // a page never waits longer than this: it gets the full picture, and the small one next time

const waiting = new Map(); // target file -> { src, w, target, prefix, done: [resolve] }
const failed = new Set();  // targets that could not be made: the full picture is served, without trying again
let busy = false;

/** The small copy's bytes, or null when it isn't ready yet or can't be made. */
export async function smallPicture(path, w, st) {
  const prefix = `${createHash("sha1").update(path.toLowerCase()).digest("hex").slice(0, 20)}-${w}-`;
  const target = join(DIR, `${prefix}${Math.round(st.mtimeMs)}-${st.size}.webp`);
  if (!existsSync(target)) {
    if (failed.has(target)) return null;
    await new Promise((resolve) => {
      const job = waiting.get(target) ?? { src: path, w, target, prefix, done: [] };
      job.done.push(resolve);
      waiting.set(target, job);
      setTimeout(work, 20); // the page asks for its pictures together
      setTimeout(resolve, WAIT_MS);
    });
  }
  try { return readFileSync(target); } catch { return null; }
}

function work() {
  if (busy || !waiting.size) return;
  busy = true;
  mkdirSync(DIR, { recursive: true });
  const jobs = [...waiting.values()].slice(0, BATCH);
  const args = [join(ROOT, "ui/tools/small_pictures.py"), ...jobs.flatMap((j) => [String(j.w), j.src, j.target])];
  execFile(python(), args, { cwd: ROOT, timeout: 60000, windowsHide: true }, (err, _out, stderr) => {
    if (err) console.error("small pictures:", String(stderr || err.message).trim().split(/\r?\n/).pop());
    for (const j of jobs) {
      if (existsSync(j.target)) dropOlder(j); else failed.add(j.target);
      waiting.delete(j.target);
      for (const f of j.done) f();
    }
    busy = false;
    work();
  });
}

/** Small copies of an earlier version of the same picture. */
function dropOlder({ prefix, target }) {
  for (const f of readdirSync(DIR)) if (f.startsWith(prefix) && join(DIR, f) !== target) rmSync(join(DIR, f), { force: true });
}
