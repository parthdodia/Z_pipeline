// Studio's speed changes (2027-01-01) give the same answers as before: kept cards, shared lists, MP4 lengths.
// Reads the project's own videos; changes nothing. node --test experiments/hindu-epics-baseline/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { ROOT, mp4Seconds } from "../../scripts/lib.mjs";
import { board, evaluate, frozenAfterUpload, slugsIn, needsYouTotal, uploadedVideos, keepUploadedCards, forgetCards } from "../../ui/server/board.mjs";
import { scan, finalFolders } from "../../ui/server/files.mjs";

const none = () => ({});
const N = "mahabharata";
const fresh = () => slugsIn(N).map((s) => { const { status, ...card } = frozenAfterUpload(evaluate(N, s, none)); return card; });

test("lists are shared only inside one scan", () => {
  scan(() => assert.equal(finalFolders(), finalFolders()));
  assert.notEqual(finalFolders(), finalFolders());
  assert.throws(() => scan(() => { throw new Error("x"); }), /x/);
  assert.notEqual(finalFolders(), finalFolders()); // an error inside doesn't leave the old list behind
});

test("the length from the MP4 header is the length from the whole file", () => {
  const some = uploadedVideos().filter((v) => v.final).slice(0, 3);
  assert.ok(some.length);
  for (const v of some) assert.equal(v.durationSec, Math.round(mp4Seconds(join(ROOT, v.final.path)) * 10) / 10);
});

test("uploaded and archived videos never need the owner", () => {
  const done = new Set(uploadedVideos().map((v) => v.slug));
  assert.deepEqual(needsYouTotal(none).items.filter((i) => done.has(i.slug)), []);
});

test("kept cards equal fresh ones, are looked at again when their files or jobs change, and can't be altered", () => {
  keepUploadedCards();
  const first = board(N, none);
  assert.deepEqual(first, fresh());
  const up = first.find((c) => c.frozen).slug;
  const calls = (fn) => { let n = 0; const jobs = (s) => { if (s === up) n++; return {}; }; fn(jobs); return n; };
  const kept = calls((j) => board(N, j));
  board(N, none).find((c) => c.slug === up).title = "changed by a caller";
  assert.deepEqual(board(N, none), first);
  for (const p of [`storyboards/${up}.storyboard.json`, `art/videos/${up}/scene-1-x.png`, `ideas/${N}/${up}.script.md`, "art/characters/rama/a.png", "FinalCut/README.md"]) {
    forgetCards([p]);
    assert.ok(calls((j) => board(N, j)) > kept, `${p} should make the card be looked at again`);
  }
  forgetCards([`storyboards/some-other-video.storyboard.json`]);
  assert.equal(calls((j) => board(N, j)), kept);
  const failed = (s) => (s === up ? { failed: { id: "1", label: "x" } } : {});
  assert.deepEqual(board(N, failed).find((c) => c.slug === up), (({ status, ...c }) => c)(frozenAfterUpload(evaluate(N, up, failed))));
});
