#!/usr/bin/env node
// Upload one finished video to YouTube (docs/publishing-automation.md). Run by Studio's Publish step after the
// owner approved the kit (gate 5) and pressed Publish; Claude never runs it.
//
//   node scripts/publish/youtube_upload.mjs <manifest.json>
//
// The manifest (written by Studio, ui/state/publish/<slug>-youtube.json) holds the video file, the kit's title,
// description and tags, and the owner's choices (privacy, schedule, altered/synthetic content). The result goes to
// the manifest's resultFile (FinalCut/<NN>-<slug>/youtube-upload.json); a video that already has one is refused,
// so a video is never uploaded twice.
import { readFileSync, writeFileSync, existsSync, statSync, openSync, readSync, closeSync } from "node:fs";
import { join } from "node:path";
import { ROOT, accessToken, api } from "./youtube_lib.mjs";

// a clean one-line error for Studio's job log instead of a stack trace
const die = (e) => { console.log(`ERROR ${e?.message ?? e}`); process.exit(1); };
process.on("uncaughtException", die);
process.on("unhandledRejection", die);

const CHUNK = 8 * 1024 * 1024; // a multiple of 256 KiB, as the resumable upload asks

const fail = (m) => { console.log(`ERROR ${m}`); process.exit(1); };
const mPath = process.argv[2];
if (!mPath) fail("usage: youtube_upload.mjs <manifest.json>");
const m = JSON.parse(readFileSync(join(ROOT, mPath), "utf8"));

const file = join(ROOT, m.file);
const resultFile = join(ROOT, m.resultFile);
if (!existsSync(file)) fail(`${m.file} not found`);
if (existsSync(resultFile)) fail(`already uploaded (${m.resultFile} exists). Delete that file only if the upload is gone from YouTube.`);
if (!m.title?.trim() || [...m.title].length > 100 || /[<>]/.test(m.title)) fail("the title must be 1-100 characters, without < or >");
if (Buffer.byteLength(m.description ?? "") > 5000 || /[<>]/.test(m.description ?? "")) fail("the description must be at most 5000 bytes, without < or >");
if (!["private", "unlisted", "public"].includes(m.privacyStatus)) fail("privacy must be private, unlisted or public");
if (m.publishAt && (m.privacyStatus !== "private" || !(Date.parse(m.publishAt) > Date.now()))) fail("a scheduled time must be in the future, on a private upload");

const { token, saved } = await accessToken().catch((e) => fail(e.message));
console.log(`Channel: ${saved.channel?.title ?? "?"} (${saved.channel?.id ?? "?"})`);

const size = statSync(file).size;
const body = {
  snippet: {
    title: m.title.trim(), description: m.description ?? "", tags: m.tags ?? [], categoryId: String(m.categoryId ?? "27"),
    defaultLanguage: m.language ?? "en", defaultAudioLanguage: m.language ?? "en",
  },
  status: {
    privacyStatus: m.privacyStatus, ...(m.publishAt ? { publishAt: new Date(m.publishAt).toISOString() } : {}),
    selfDeclaredMadeForKids: !!m.madeForKids, containsSyntheticMedia: !!m.containsSyntheticMedia, embeddable: true, license: "youtube",
  },
};

// 1. open a resumable upload session
const start = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8",
    "X-Upload-Content-Length": String(size), "X-Upload-Content-Type": "video/mp4",
  },
  body: JSON.stringify(body),
});
if (!start.ok) {
  const j = await start.json().catch(() => ({}));
  fail(`YouTube refused the upload (${start.status}): ${j.error?.message ?? start.statusText}${start.status === 403 && /quota/i.test(j.error?.message ?? "") ? " (daily API quota used up; try tomorrow)" : ""}`);
}
const session = start.headers.get("location");
if (!session) fail("YouTube gave no upload address");

// 2. send the file in chunks, resuming after a dropped connection or a 5xx
const fd = openSync(file, "r");
let sent = 0, video = null, tries = 0;
try {
  while (!video) {
    const len = Math.min(CHUNK, size - sent);
    const buf = Buffer.alloc(len);
    readSync(fd, buf, 0, len, sent);
    let res;
    try {
      res = await fetch(session, { method: "PUT", headers: { "Content-Length": String(len), "Content-Range": `bytes ${sent}-${sent + len - 1}/${size}` }, body: buf });
    } catch (e) { res = null; console.log(`WARN connection dropped (${e.message}); resuming`); }
    if (res && (res.status === 200 || res.status === 201)) { video = await res.json(); break; }
    if (res && res.status === 308) {
      const r = res.headers.get("range");
      sent = r ? Number(r.split("-")[1]) + 1 : 0;
      tries = 0;
      console.log(`${Math.floor((sent / size) * 100)}% uploaded (${(sent / 1048576).toFixed(1)} / ${(size / 1048576).toFixed(1)} MB)`);
      continue;
    }
    if (res && res.status < 500) { const j = await res.json().catch(() => ({})); fail(`upload refused (${res.status}): ${j.error?.message ?? res.statusText}`); }
    if (++tries > 6) fail("upload kept failing; nothing was published (run it again later)");
    await new Promise((r) => setTimeout(r, 2 ** tries * 1000));
    // ask where YouTube got to
    const q = await fetch(session, { method: "PUT", headers: { "Content-Length": "0", "Content-Range": `bytes */${size}` } }).catch(() => null);
    if (q?.status === 200 || q?.status === 201) { video = await q.json(); break; }
    if (q?.status === 308) { const r = q.headers.get("range"); sent = r ? Number(r.split("-")[1]) + 1 : 0; }
  }
} finally { closeSync(fd); }

console.log("100% uploaded");
const id = video.id;
const url = `https://youtube.com/shorts/${id}`;
const got = video.status?.privacyStatus;

const result = {
  videoId: id, url, channel: saved.channel ?? null, file: m.file, title: body.snippet.title,
  privacyRequested: m.privacyStatus, privacyReported: got ?? null, publishAt: m.publishAt ?? null,
  containsSyntheticMedia: !!m.containsSyntheticMedia, uploadedAt: new Date().toISOString(),
};
writeFileSync(resultFile, JSON.stringify(result, null, 2) + "\n");
console.log(`Done: ${m.resultFile}`);
console.log(`OK Uploaded to YouTube: ${url}`);

if (got && got !== m.privacyStatus) {
  console.log(`WARN YouTube set it to ${got}, not ${m.privacyStatus}. An API project that has not passed Google's audit can only upload private videos: open YouTube Studio and make it ${m.publishAt ? "scheduled" : m.privacyStatus} by hand.`);
}

// 3. a quick look at processing (not waited for: Shorts usually finish within minutes)
try {
  const j = await api(token, "GET", `https://www.googleapis.com/youtube/v3/videos?part=status,processingDetails&id=${id}`);
  const st = j.items?.[0]?.status;
  if (st?.uploadStatus === "rejected" || st?.uploadStatus === "failed") console.log(`WARN YouTube ${st.uploadStatus} the video: ${st.rejectionReason ?? st.failureReason ?? "no reason given"}`);
  else console.log(`OK YouTube status: ${st?.uploadStatus ?? "unknown"} (processing continues on YouTube)`);
} catch (e) { console.log(`WARN could not read the processing status: ${e.message}`); }
console.log("Next: pin the kit's comment yourself in YouTube Studio (the API cannot pin comments).");
