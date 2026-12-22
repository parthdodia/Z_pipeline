#!/usr/bin/env node
// Publish one finished video to Instagram as a Reel (docs/publishing-automation.md). Run by Studio's Publish step
// after the owner approved the kit (gate 5) and pressed Publish; Claude never runs it.
//
//   node scripts/publish/instagram_upload.mjs <manifest.json>
//
// The manifest (written by Studio, ui/state/publish/<slug>-instagram.json) holds the video file, the kit's caption and
// the cover frame. Steps: a Reels container with a direct (resumable) upload of the local file, wait for Meta to
// process it, publish. The result goes to the manifest's resultFile (FinalCut/<NN>-<slug>/instagram-upload.json); a
// video that already has one is refused, so a Reel is never posted twice. Instagram has no scheduling: it posts now.
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { ROOT, accessToken, graph } from "./instagram_lib.mjs";

const die = (e) => { console.log(`ERROR ${e?.message ?? e}`); process.exit(1); };
process.on("uncaughtException", die);
process.on("unhandledRejection", die);

const mPath = process.argv[2];
if (!mPath) die("usage: instagram_upload.mjs <manifest.json>");
const m = JSON.parse(readFileSync(join(ROOT, mPath), "utf8"));
const file = join(ROOT, m.file);
const resultFile = join(ROOT, m.resultFile);
if (!existsSync(file)) die(`${m.file} not found`);
if (existsSync(resultFile)) die(`already posted (${m.resultFile} exists). Delete that file only if the Reel is gone from Instagram.`);
const caption = m.caption ?? "";
if ([...caption].length > 2200) die("the caption is over Instagram's 2,200 characters");
if ((caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length > 30) die("the caption has more than 30 hashtags");
const size = statSync(file).size;
if (size > 300 * 1048576) die("the video is over Instagram's 300 MB");

const t = await accessToken();
const token = t.access_token;
console.log(`Account: @${t.username ?? "?"}`);

// 1. a Reels container that takes the file directly
const c = await graph(token, "POST", `/${t.user_id}/media`, {
  media_type: "REELS", upload_type: "resumable", caption, share_to_feed: true, thumb_offset: Number(m.thumbOffsetMs ?? 0),
});
if (!c.uri) die("Meta made the container but gave no direct-upload address for this login type. Direct upload may need Facebook Login (docs/publishing-automation.md, Instagram).");
console.log(`Container ${c.id} made`);

// 2. send the file in one request (Shorts are small)
const up = await fetch(c.uri, {
  method: "POST",
  headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(size) },
  body: readFileSync(file),
});
const uj = await up.json().catch(() => ({}));
if (!up.ok || uj.success === false || uj.error) die(`upload refused (${up.status}): ${uj.error?.message ?? uj.debug_info?.message ?? uj.message ?? up.statusText}`);
console.log("100% uploaded; Instagram is processing the video");

// 3. wait for processing (checked every 15 s, up to 10 minutes)
let status = "IN_PROGRESS", detail = "";
for (let i = 0; i < 40 && status === "IN_PROGRESS"; i++) {
  await new Promise((r) => setTimeout(r, 15000));
  const s = await graph(token, "GET", `/${c.id}?fields=status_code,status`);
  status = s.status_code ?? "IN_PROGRESS"; detail = s.status ?? "";
  if (status === "IN_PROGRESS") console.log(`processing… (${(i + 1) * 15} s)`);
}
if (status !== "FINISHED") die(`Instagram did not finish processing (${status}${detail ? `: ${detail}` : ""}). Nothing was posted; run it again.`);

// 4. publish, and record it at once so a retry can never post it twice
const p = await graph(token, "POST", `/${t.user_id}/media_publish`, { creation_id: c.id });
const result = { mediaId: p.id, url: null, account: t.username ?? null, file: m.file, postedAt: new Date().toISOString() };
writeFileSync(resultFile, JSON.stringify(result, null, 2) + "\n");
try {
  const media = await graph(token, "GET", `/${p.id}?fields=permalink`);
  if (media.permalink) { result.url = media.permalink; writeFileSync(resultFile, JSON.stringify(result, null, 2) + "\n"); }
} catch (e) { console.log(`WARN posted, but could not read the link: ${e.message}`); }
console.log(`Done: ${m.resultFile}`);
console.log(`OK Posted to Instagram: ${result.url ?? `media ${p.id}`}`);
