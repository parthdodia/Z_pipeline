// ideas/<niche>/<slug>.status.json: one per video. Validated, written atomically.
import { join } from "node:path";
import { ROOT, loadAjv, readJson } from "../../scripts/lib.mjs";
import {
  exists, readJsonSafe, atomicWrite, readScript, paintings, fileHash, sbRel, storyboardHash, voicedRel, previewRel, finalFor, mtime,
} from "./files.mjs";
import { HttpError } from "./security.mjs";

const schema = readJson(join(ROOT, "ui/schema/status.schema.json"));
const validate = loadAjv().compile(schema);

export const statusRel = (n, slug) => `ideas/${n}/${slug}.status.json`;
export const now = () => new Date().toISOString();

export function loadStatus(n, slug) {
  return readJsonSafe(statusRel(n, slug));
}

export function saveStatus(st) {
  if (st.history.length > 500) st.history = st.history.slice(-500);
  if (!validate(st)) {
    const msg = validate.errors.map((e) => `${e.instancePath || "/"} ${e.message}`).join("; ");
    throw new HttpError(500, `status.json would be invalid: ${msg}`);
  }
  atomicWrite(statusRel(st.niche, st.slug), JSON.stringify(st, null, 2) + "\n");
  return st;
}

export const blank = (n, slug, title) => ({ slug, niche: n, title: title ?? slug, archived: false, gates: {}, history: [] });

export function event(st, text, by = "owner") {
  st.history.push({ at: now(), event: text, by });
}

/** Load, change, validate, save. */
export function updateStatus(n, slug, fn) {
  const st = loadStatus(n, slug) ?? blank(n, slug);
  fn(st);
  return saveStatus(st);
}

// Old work that goes on the archive shelf when its status file is first made (owner's choice in
// the design interview): the Hanuman short and the pipeline's own test storyboard.
// (the demo niche's test storyboard was in this list too; that niche was removed on 2026-12-12)
const ARCHIVE_ON_BACKFILL = new Set(["hanuman-devotion"]);

/**
 * One-time backfill for a video that has no status file yet, built from its files.
 * - Script: approved if its ## Status says approved.
 * - A video with a final in FinalCut/ went through every gate with the owner, so its art,
 *   storyboard and preview gates are recorded as approved (hashes of today's files), and the kit
 *   gate too if the kit files exist. Nothing is marked uploaded.
 */
export function backfill(n, slug, title) {
  const st = blank(n, slug, title);
  st.archived = ARCHIVE_ON_BACKFILL.has(slug);
  const at = now();
  const sc = readScript(n, slug);
  if (sc?.status === "approved") st.gates.script = { approvedAt: at, hash: sc.hash, by: "backfill (script file says approved)" };
  const fin = finalFor(slug);
  if (fin && fin.versions.length) {
    const p = paintings(slug);
    if (p.length) st.gates.art = { paintings: Object.fromEntries(p.map((x) => [x.file, "approved"])), approvedAt: at };
    if (exists(sbRel(slug))) st.gates.storyboard = { approvedAt: at, hash: storyboardHash(slug), ...(sc ? { basis: sc.hash } : {}) };
    if (exists(voicedRel(slug)) && mtime(previewRel(slug)) >= mtime(voicedRel(slug)))
      st.gates.preview = { approvedAt: at, hash: fileHash(voicedRel(slug)), notes: [] };
    const last = fin.versions[fin.versions.length - 1];
    st.final = { folder: fin.folder, file: last.file };
    if (fin.details && fin.thumbs.length === 2) st.gates.kit = { approvedAt: at };
  }
  event(st, `status file created from existing files (backfill)${st.archived ? "; archived" : ""}`, "studio");
  return saveStatus(st);
}
