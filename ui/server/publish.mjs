// Publish step (docs/publishing-automation.md): upload an approved video from Studio, only when the owner presses
// Publish. Gate 5 (the kit) must be approved first; Claude runs never publish. YouTube, and Instagram (Reels).
import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, HttpError, assertSlug } from "./security.mjs";
import { listNiches, exists, readText, readJsonSafe, finalFor, parseUploadDetails, niche } from "./files.mjs";

const NODE = process.execPath;
const SECRETS = join(ROOT, ".secrets");
const STATE = "ui/state/publish";
export const YT_RESULT = "youtube-upload.json";

/** Minutes `tz` is ahead of UTC at instant `ms` (from Intl; follows daylight saving). */
function tzOffsetMin(tz, ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
/**
 * The next default publish slot (owner, 2026-12-19; niche config publish.defaultTime, docs/prd-mahabharata-niche.md E3):
 * the first `time` in `tz` at least 30 minutes from now, as an ISO instant; null without a default or on a bad zone.
 */
export function nextDefaultSlot(def, now = Date.now()) {
  if (!def?.tz || !/^([01]\d|2[0-3]):[0-5]\d$/.test(def.time ?? "")) return null;
  try {
    const [h, m] = def.time.split(":").map(Number);
    for (let d = 0; d < 3; d++) {
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: def.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now + d * 86400000));
      const [Y, M, D] = day.split("-").map(Number);
      let t = Date.UTC(Y, M - 1, D, h, m);
      t -= tzOffsetMin(def.tz, t) * 60000;
      t = Date.UTC(Y, M - 1, D, h, m) - tzOffsetMin(def.tz, t) * 60000; // again, in case the guess crossed a clock change
      if (t >= now + 30 * 60000) return new Date(t).toISOString();
    }
  } catch { return null; }
  return null;
}

/** Is YouTube set up? Never returns the token itself. */
export function youtubeAccount() {
  const client = existsSync(join(SECRETS, "youtube-client.json"));
  let tok = null;
  try { tok = JSON.parse(readFileSync(join(SECRETS, "youtube-token.json"), "utf8")); } catch { /* not connected */ }
  return { client, connected: !!tok?.refresh_token, channel: tok?.channel ?? null, savedAt: tok?.savedAt ?? null };
}

// YouTube's limits: tags at most 500 characters in all (a tag with a space counts its quotes too)
const tagCost = (t) => [...t].length + (/\s/.test(t) ? 2 : 0);
function fitTags(raw) {
  const all = String(raw ?? "").split(",").map((t) => t.trim().replace(/[<>]/g, "")).filter(Boolean);
  const out = [];
  let n = 0;
  for (const t of all) {
    const c = tagCost(t) + (out.length ? 1 : 0);
    if (n + c > 500) break;
    out.push(t); n += c;
  }
  return { tags: out, dropped: all.slice(out.length) };
}

/** What a YouTube upload of this video would send, and what still stops it. */
export function youtubePlan(n, slug, ctx) {
  if (!listNiches().includes(n)) throw new HttpError(404, "no such niche");
  assertSlug(slug);
  const v = ctx.evaluate(n, slug);
  const fin = finalFor(slug);
  const blockers = [];
  const account = youtubeAccount();
  if (!account.client) blockers.push("YouTube is not set up: .secrets/youtube-client.json is missing (see docs/publishing-automation.md).");
  else if (!account.connected) blockers.push("Not signed in to YouTube: run node scripts/publish/youtube_auth.mjs once.");
  if (!v.ok.kitOk) blockers.push("Approve the upload kit first (gate 5).");
  if (v.status?.uploaded) blockers.push("This video is already marked uploaded.");
  const latest = fin?.versions?.at(-1) ?? null;
  if (!latest) blockers.push("No final video in the FinalCut folder.");
  const resultRel = fin ? `${fin.folder}/${YT_RESULT}` : null;
  const result = resultRel && exists(resultRel) ? readJsonSafe(resultRel) : null;
  if (result) blockers.push("Already uploaded to YouTube.");
  const secs = fin?.details ? parseUploadDetails(readText(fin.details)) : null;
  if (fin?.details && !secs) blockers.push("upload-details.txt has an older layout Studio can't read; remake the kit.");
  const get = (k) => secs?.find((s) => s.key === k)?.text ?? "";
  const title = get("title").split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? "";
  const description = get("description").replace(/\s+$/, "");
  const { tags, dropped } = fitTags(get("tags").split(/\r?\n/).join(","));
  if (secs) {
    if (!title) blockers.push("The kit has no YouTube title.");
    if ([...title].length > 100) blockers.push(`The title is ${[...title].length} characters; YouTube allows 100.`);
    if (/[<>]/.test(title + description)) blockers.push("YouTube does not allow < or > in the title or description.");
    if (Buffer.byteLength(description) > 5000) blockers.push("The description is over YouTube's 5000-byte limit.");
  }
  return {
    account, blockers, result,
    file: latest?.path ?? null, resultFile: resultRel,
    title, description, tags, droppedTags: dropped,
    // the niche's default publish time (publish.defaultTime): the dialog pre-fills it; the owner may change or clear it
    suggestedAt: nextDefaultSlot(niche(n)?.cfg?.publish?.defaultTime),
    suggestedLabel: niche(n)?.cfg?.publish?.defaultTime ? `${niche(n).cfg.publish.defaultTime.time} ${niche(n).cfg.publish.defaultTime.tz}` : null,
  };
}

const PRIVACY = ["private", "unlisted", "public"];
/** The fixed command's build step: checks everything again and writes the manifest the upload script reads. */
export function buildYoutubeUpload(a, ctx) {
  const n = String(a.niche ?? "");
  const slug = assertSlug(a.slug);
  const p = youtubePlan(n, slug, ctx);
  if (p.blockers.length) throw new HttpError(409, p.blockers[0]);
  if (a.confirm !== true) throw new HttpError(400, "Publishing needs the owner's confirmation.");
  if (!PRIVACY.includes(a.privacy)) throw new HttpError(400, "privacy: private, unlisted or public");
  let publishAt = null;
  if (a.publishAt) {
    const t = Date.parse(String(a.publishAt));
    if (!Number.isFinite(t) || t < Date.now() + 15 * 60 * 1000) throw new HttpError(400, "the scheduled time must be at least 15 minutes from now");
    if (t > Date.now() + 180 * 864e5) throw new HttpError(400, "schedule at most about 6 months ahead");
    if (a.privacy !== "private") throw new HttpError(400, "a scheduled video is uploaded as private until its time");
    publishAt = new Date(t).toISOString();
  }
  // the file and the texts come from the kit on disk, never from the request
  const manifest = {
    niche: n, slug, file: p.file, resultFile: p.resultFile,
    title: p.title, description: p.description, tags: p.tags, categoryId: "27", language: "en",
    privacyStatus: a.privacy, publishAt, madeForKids: false, containsSyntheticMedia: a.synthetic !== false,
    requestedAt: new Date().toISOString(),
  };
  mkdirSync(join(ROOT, STATE), { recursive: true });
  const rel = `${STATE}/${slug}-youtube.json`;
  writeFileSync(join(ROOT, rel), JSON.stringify(manifest, null, 2) + "\n");
  return {
    cmd: NODE, argv: ["scripts/publish/youtube_upload.mjs", rel], slug, niche: n, writes: p.resultFile,
    label: `Upload to YouTube: ${slug} (${publishAt ? `scheduled ${publishAt.slice(0, 16).replace("T", " ")} UTC` : a.privacy})`,
  };
}

// ---------- Instagram (Instagram API with Instagram Login; owner, 2026-12-22) ----------
export const IG_RESULT = "instagram-upload.json";

/** Is Instagram connected? Never returns the token itself. */
export function instagramAccount() {
  let tok = null;
  try { tok = JSON.parse(readFileSync(join(SECRETS, "instagram-token.json"), "utf8")); } catch { /* not connected */ }
  const expired = !!tok?.expiresAt && Date.parse(tok.expiresAt) <= Date.now();
  return { connected: !!tok?.access_token && !expired, expired, username: tok?.username ?? null, expiresAt: tok?.expiresAt ?? null };
}

/** What an Instagram post of this video would send, and what still stops it. */
export function instagramPlan(n, slug, ctx) {
  if (!listNiches().includes(n)) throw new HttpError(404, "no such niche");
  assertSlug(slug);
  const v = ctx.evaluate(n, slug);
  const fin = finalFor(slug);
  const blockers = [];
  const account = instagramAccount();
  if (account.expired) blockers.push("The Instagram token has expired: generate a new one in the Meta dashboard and run node scripts/publish/instagram_auth.mjs.");
  else if (!account.connected) blockers.push("Not connected to Instagram: run node scripts/publish/instagram_auth.mjs once (docs/publishing-automation.md).");
  if (!v.ok.kitOk) blockers.push("Approve the upload kit first (gate 5).");
  if (v.status?.uploaded) blockers.push("This video is already marked uploaded.");
  const latest = fin?.versions?.at(-1) ?? null;
  if (!latest) blockers.push("No final video in the FinalCut folder.");
  const resultRel = fin ? `${fin.folder}/${IG_RESULT}` : null;
  const result = resultRel && exists(resultRel) ? readJsonSafe(resultRel) : null;
  if (result) blockers.push("Already posted to Instagram.");
  const secs = fin?.details ? parseUploadDetails(readText(fin.details)) : null;
  if (fin?.details && !secs) blockers.push("upload-details.txt has an older layout Studio can't read; remake the kit.");
  const caption = (secs?.find((s) => s.key === "caption")?.text ?? "").replace(/\s+$/, "");
  const hashtags = (caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length;
  if (secs) {
    if (!caption) blockers.push("The kit has no Instagram caption.");
    if ([...caption].length > 2200) blockers.push(`The caption is ${[...caption].length} characters; Instagram allows 2,200.`);
    if (hashtags > 30) blockers.push(`The caption has ${hashtags} hashtags; Instagram allows 30.`);
  }
  return { account, blockers, result, file: latest?.path ?? null, resultFile: resultRel, caption, hashtags };
}

/** The fixed command's build step for an Instagram post (posts at once; the API has no scheduling). */
export function buildInstagramUpload(a, ctx) {
  const n = String(a.niche ?? "");
  const slug = assertSlug(a.slug);
  const p = instagramPlan(n, slug, ctx);
  if (p.blockers.length) throw new HttpError(409, p.blockers[0]);
  if (a.confirm !== true) throw new HttpError(400, "Publishing needs the owner's confirmation.");
  // the cover is the first frame: the vertical thumbnail is the video's opening frame (the screen hook)
  const manifest = { niche: n, slug, file: p.file, resultFile: p.resultFile, caption: p.caption, thumbOffsetMs: 0, requestedAt: new Date().toISOString() };
  mkdirSync(join(ROOT, STATE), { recursive: true });
  const rel = `${STATE}/${slug}-instagram.json`;
  writeFileSync(join(ROOT, rel), JSON.stringify(manifest, null, 2) + "\n");
  return { cmd: NODE, argv: ["scripts/publish/instagram_upload.mjs", rel], slug, niche: n, writes: p.resultFile, label: `Post to Instagram: ${slug}` };
}
