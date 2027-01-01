// The pass bar, the hook-type warning, the sequel hint and the review (PRD section 9 and acceptance test 7), on made-up
// readings in memory; nothing is read from or written to a video.   node --test experiments/hindu-epics-baseline/
import test from "node:test";
import assert from "node:assert/strict";
import { judge, likeRatePct, recordProblems, emptyRecord, emptyWindow } from "../../scripts/results.mjs";
import { analyse } from "../../ui/server/channel.mjs";
import { readFileSync } from "node:fs";

const bar = JSON.parse(readFileSync(new URL("../../niches/hindu-epics/config.json", import.meta.url), "utf8")).publish.passBar;
const good = { date: "2027-02-01", views: 500, skipRatePct: 39.9, avgWatchSec: 18, shares: 2, likes: 20 };
const bad = { ...good, shares: 1 };
const row = (k, x, more = {}) => ({ slug: `v${k}`, title: `V${k}`, epic: "ramayana", hookType: "bodily", sendMode: "spoken", readings: { instagram: { "48h": x, "7d": null }, youtube: { "48h": null, "7d": null } }, verdict: judge(x, bar), ...more });
const bodily = (r) => r.hookTypes.find((h) => h.type === "bodily");

test("pass needs all three, at the exact limits", () => {
  assert.equal(judge(good, bar), "pass");
  assert.equal(judge({ ...good, skipRatePct: 40 }, bar), "fail");
  assert.equal(judge({ ...good, avgWatchSec: 17.9 }, bar), "fail");
  assert.equal(judge(bad, bar), "fail");
});
test("a missing number is no data, never a fail", () => {
  for (const k of ["skipRatePct", "avgWatchSec", "shares"]) assert.equal(judge({ ...bad, [k]: null }, bar), "no data");
  assert.equal(judge(null, bar), "no data");
  assert.equal(judge({ ...good, skipRatePct: 0 }, bar), "pass"); // 0 is a number
});
test("two fails in a row warn; a pass between, or a video without numbers, does not count as a fail", () => {
  assert.equal(bodily(analyse([row(1, bad)], bar)).warn, false);
  assert.equal(bodily(analyse([row(1, bad), row(2, bad)], bar)).warn, true);
  assert.equal(bodily(analyse([row(1, bad), row(2, good)], bar)).warn, false);
  assert.equal(bodily(analyse([row(1, bad), row(2, null), row(3, bad)], bar)).warn, true);
  assert.equal(bodily(analyse([row(1, bad), row(2, bad, { hookType: "family" })], bar)).warn, false);
});
test("Keep using is quiet until the next judged video; Retire stays quiet", () => {
  const rows = [row(1, bad), row(2, bad)], keep = { hookTypes: { bodily: { choice: "keep", after: "v2" } }, reviews: {} };
  assert.equal(bodily(analyse(rows, bar, keep)).warn, false);
  assert.equal(bodily(analyse([...rows, row(3, bad)], bar, keep)).warn, true);
  const r = bodily(analyse(rows, bar, { hookTypes: { bodily: { choice: "retired" } }, reviews: {} }));
  assert.deepEqual([r.warn, r.retired], [false, true]);
});
test("sequel only past 1,000 views, due 72 hours after the reading", () => {
  assert.equal(analyse([row(1, { ...good, views: 1000 })], bar).sequels.length, 0);
  assert.equal(analyse([row(1, { ...good, views: 1001 })], bar).sequels[0].due, "2027-02-04");
});
test("review at 10 and 30, half passing carries on, closed once reviewed", () => {
  const many = (k, pass) => Array.from({ length: k }, (_, i) => row(i, i < pass ? good : bad));
  assert.equal(analyse(many(9, 9), bar).review, null);
  assert.deepEqual([analyse(many(10, 5), bar).review.at, analyse(many(10, 5), bar).review.goOn, analyse(many(10, 4), bar).review.goOn], [10, true, false]);
  assert.equal(analyse(many(12, 5), bar, { hookTypes: {}, reviews: { 10: "x" } }).review, null);
  assert.equal(analyse(many(30, 5), bar, { hookTypes: {}, reviews: { 10: "x" } }).review.at, 30);
});
test("averages say how many videos they rest on; like rate is calculated", () => {
  assert.equal(likeRatePct(good), 4);
  assert.equal(likeRatePct({ likes: 3, views: 0 }), null);
  const g = analyse([row(1, good), row(2, { ...good, skipRatePct: null })], bar).averages.epic[0];
  assert.deepEqual([g.videos, g.judged, g.passed, g.skipRatePct, g.shares], [2, 1, 1, { n: 1, avg: 39.9 }, { n: 2, avg: 2 }]);
});
test("a record may have a baseline, and a bad one is refused", () => {
  const r = emptyRecord("ramayan", "x", { date: "2026-12-01" });
  assert.deepEqual(recordProblems(r), []);
  r.platforms.youtube.baseline = { ...emptyWindow(), date: "2027-01-01", views: 10 };
  assert.deepEqual(recordProblems(r), []);
  r.platforms.youtube.baseline.views = -1;
  assert.equal(recordProblems(r).length, 1);
});
