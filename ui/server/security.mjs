// Local-only safety: Host / Origin checks, a per-launch write token, and path containment.
import { randomBytes } from "node:crypto";
import { realpathSync, existsSync } from "node:fs";
import { resolve, relative, isAbsolute, sep, dirname } from "node:path";
import { ROOT } from "../../scripts/lib.mjs";

export { ROOT };
export const TOKEN = randomBytes(24).toString("hex");
export const TOKEN_COOKIE = "studio_token";

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/** DNS-rebinding guard: only 127.0.0.1:<port> or localhost:<port>. */
export function checkHost(req, port) {
  const host = (req.headers.host || "").toLowerCase();
  return host === `127.0.0.1:${port}` || host === `localhost:${port}`;
}

/** Writes must come from the app itself (Origin, if sent, must match) and carry the launch token. */
export function checkWrite(req, port) {
  const origin = req.headers.origin;
  if (origin && origin !== `http://127.0.0.1:${port}` && origin !== `http://localhost:${port}`) return "bad origin";
  const cookies = Object.fromEntries((req.headers.cookie || "").split(/;\s*/).filter(Boolean).map((c) => {
    const i = c.indexOf("="); return [c.slice(0, i), c.slice(i + 1)];
  }));
  if (cookies[TOKEN_COOKIE] !== TOKEN || req.headers["x-studio-token"] !== TOKEN) return "missing or wrong token";
  return null;
}

const inside = (base, p) => {
  const r = relative(base, p);
  return r === "" || (!r.startsWith("..") && !isAbsolute(r));
};

/**
 * Resolve a project-relative path and make sure it stays inside the project and inside one of
 * the allowed folders (project-relative, forward slashes). Refuses "..", absolute paths and
 * symlinks that lead out. Returns the absolute path. The file need not exist yet.
 */
export function safePath(rel, allowed) {
  if (typeof rel !== "string" || !rel || rel.includes("\0")) throw new HttpError(400, "bad path");
  const norm = rel.replace(/\\/g, "/");
  if (isAbsolute(norm) || /^[a-z]:/i.test(norm) || norm.split("/").some((s) => s === "..")) throw new HttpError(400, "bad path");
  const abs = resolve(ROOT, norm);
  if (!inside(ROOT, abs)) throw new HttpError(400, "bad path");
  const ok = allowed.some((a) => inside(resolve(ROOT, a), abs));
  if (!ok) throw new HttpError(403, `path not allowed here: ${norm}`);
  // Symlinks: the real location of the nearest existing ancestor must still be inside.
  let probe = abs;
  while (!existsSync(probe) && probe !== dirname(probe)) probe = dirname(probe);
  const real = realpathSync.native(probe);
  const realRoot = realpathSync.native(ROOT);
  if (!inside(realRoot, real) || !allowed.some((a) => {
    const ra = resolve(realRoot, a);
    return inside(ra, real) || inside(real, ra);
  })) throw new HttpError(403, "path leads outside the allowed folder");
  return abs;
}

export const toRel = (abs) => relative(ROOT, abs).split(sep).join("/");

// Argument rules shared by the API and the command whitelist.
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const WORD = /^[\p{L}' -]+$/u;
export const SAY = /^[\p{L}\p{M}' \-/ˈˌːəɹɪʊʌæɑɔɛɜθðŋʃʒʤʧ.]+$/u;
export function assertSlug(s) { if (typeof s !== "string" || !SLUG.test(s) || s.length > 80) throw new HttpError(400, `bad slug: ${s}`); return s; }
export function assertWord(s) { if (typeof s !== "string" || !WORD.test(s) || s.length > 60) throw new HttpError(400, `bad word: ${s}`); return s; }
export function assertSay(s) { if (typeof s !== "string" || !SAY.test(s) || s.length > 80) throw new HttpError(400, `bad respelling: ${s}`); return s; }
