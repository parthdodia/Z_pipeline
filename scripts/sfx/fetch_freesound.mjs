// Recorded sound effects from Freesound.org, CC0 only (owner, 2026-12-14: real recordings only, under an open
// licence; no sounds made in code).
//
//   node scripts/sfx/fetch_freesound.mjs                    # search every target, write sfx-sources/freesound-candidates.json
//   node scripts/sfx/fetch_freesound.mjs war-horn chain-snap  # only these targets
//   node scripts/sfx/fetch_freesound.mjs --download war-horn  # also download the picked candidates (max 4 per target)
//   node scripts/sfx/fetch_freesound.mjs --download-only      # no new search: download the picks; hand picks in
//                                                             # sfx-sources/freesound-picks.json (target -> Freesound ids) win
//
// Needs the owner's API key in .secrets/freesound.json ({ "clientId", "apiKey" }; git-ignored). The search asks
// Freesound for licence "Creative Commons 0" only, and every result's licence URL is checked again here: anything
// that is not CC0 is skipped. Sounds tagged as synthesized or generated are skipped too (real recordings only).
// Downloads are Freesound's high-quality previews (OGG, about 192 kbps; the key alone allows these; full originals
// would need the owner's OAuth login). They go to sfx-sources/incoming/<target>/ with a sidecar .json in the same
// shape as fetch_commons.mjs writes (page, file URL, licence, author, date, sha256); never into the library itself.
// Next: .venv/Scripts/python.exe -I scripts/sfx/prep_candidates.py makes candidates and sfx-sources/compare.html,
// and the owner picks by ear. Never overwrites a download.
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "sfx-sources");
const KEY_FILE = join(ROOT, ".secrets", "freesound.json");
const API = "https://freesound.org/apiv2/search/text/";
const UA = "lorescroll-sfx-fetch/0.1 (personal video project)";
const CC0 = /creativecommons\.org\/publicdomain\/zero\//i;
const NOT_REAL = /^(synth|synthesi[sz]ed|synthesi[sz]er|generated|procedural|8-?bit|chiptune|electronic|sfxr|bfxr|modular)$/i;

// target id (a library sound) -> searches, best first; bed = loop under a scene (needs a long, steady recording),
// shot = one event; must = the name or a tag must match
export const TARGETS = {
  "wind-howl": { kind: "bed", q: ["blizzard wind", "howling wind", "winter storm wind"], must: /wind|blizzard|storm|gale/i },
  wind: { kind: "bed", q: ["wind gusts", "wind outdoors"], must: /wind/i },
  fire: { kind: "bed", q: ["bonfire crackling", "fire burning"], must: /fire|crackl|flame/i },
  "fire-small": { kind: "bed", q: ["torch fire", "torch burning", "small fire"], must: /torch|fire|flame/i },
  gallop: { kind: "bed", q: ["horse gallop", "horses galloping"], must: /horse|gallop|hoof|hooves/i },
  rumble: { kind: "bed", q: ["earthquake rumble", "deep rumble"], must: /rumbl|earthquake|tremor/i },
  "sword-clash": { kind: "shot", q: ["sword clash", "swords fight", "sword hit"], must: /sword|blade/i },
  whoosh: { kind: "shot", q: ["whoosh", "swoosh"], must: /whoosh|swoosh|swish|woosh/i },
  boom: { kind: "shot", q: ["distant explosion boom", "big impact boom"], must: /boom|explos|impact|blast/i },
  rockslide: { kind: "shot", q: ["rockfall", "rocks falling", "landslide"], must: /rock|stone|landslide|avalanche|rubble/i },
  "chain-snap": { kind: "shot", q: ["chain break", "chain snap", "chain drop"], must: /chain/i, not: /chainsaw/i },
  // Ragnarok (owner, 2026-12-14: sounds in every video)
  waves: { kind: "bed", q: ["ocean waves crashing", "stormy sea waves", "sea surf"], must: /wave|sea|ocean|surf/i, not: /radio|microwave|brain|synth/i },
  thunder: { kind: "shot", q: ["thunder crack", "thunderclap", "loud thunder"], must: /thunder/i },
  birds: { kind: "bed", q: ["dawn chorus", "morning birds", "birdsong forest"], must: /bird|dawn|chorus|song/i, not: /city|traffic/i },
  "wolf-growl": { kind: "shot", q: ["wolf growl", "wolf snarl", "dog growl"], must: /wolf|growl|snarl/i, not: /human|voice|vocal|man |woman/i },
  "war-horn": { kind: "shot", q: ["war horn", "viking horn", "horn blow"], must: /horn/i, not: /car|vehicle|truck|train|ship|bus|bike|bicycle|air ?horn|fog ?horn|honk|french horn/i },
};

const PER_TARGET = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function key() {
  if (!existsSync(KEY_FILE)) { console.error("No API key: save it in .secrets/freesound.json as { \"clientId\": ..., \"apiKey\": ... }"); process.exit(1); }
  return JSON.parse(readFileSync(KEY_FILE, "utf8")).apiKey;
}

async function search(q, token) {
  const u = new URL(API);
  u.searchParams.set("query", q);
  u.searchParams.set("filter", 'license:"Creative Commons 0"');
  u.searchParams.set("fields", "id,name,license,username,url,duration,previews,tags,description,num_downloads,avg_rating,num_ratings");
  u.searchParams.set("page_size", "40");
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u, { headers: { Authorization: `Token ${token}`, "User-Agent": UA } });
    if (r.ok) return (await r.json()).results ?? [];
    if (r.status === 401) throw new Error("Freesound refused the API key (401): check .secrets/freesound.json");
    const wait = Number(r.headers.get("retry-after")) * 1000 || 5000 * 2 ** i;
    console.log(`   (Freesound answered ${r.status}; waiting ${Math.round(wait / 1000)} s)`);
    await sleep(wait);
  }
  throw new Error(`Freesound search failed: ${q}`);
}

async function main() {
  const args = process.argv.slice(2);
  const download = args.includes("--download") || args.includes("--download-only");
  const searchToo = !args.includes("--download-only");
  const only = args.filter((a) => !a.startsWith("--"));
  const bad = only.filter((t) => !TARGETS[t]);
  if (bad.length) { console.error(`Unknown target(s): ${bad.join(", ")}. Known: ${Object.keys(TARGETS).join(", ")}`); process.exit(1); }
  const token = key();
  mkdirSync(OUT, { recursive: true });
  const listPath = join(OUT, "freesound-candidates.json");
  const prev = existsSync(listPath) ? JSON.parse(readFileSync(listPath, "utf8")) : { targets: {} };
  const result = { note: "Written by scripts/sfx/fetch_freesound.mjs: CC0 recordings on Freesound per target. 'picked' are downloaded with --download.", searchedAt: new Date().toISOString(), targets: prev.targets ?? {} };

  for (const [id, t] of Object.entries(TARGETS)) {
    if (!searchToo || (only.length && !only.includes(id))) continue;
    const seen = new Map();
    const skipped = { licence: 0, synthesized: 0, other: 0 };
    for (const [qi, q] of t.q.entries()) {
      for (const [rank, s] of (await search(q, token)).entries()) {
        if (seen.has(s.id)) continue;
        if (!CC0.test(s.license ?? "")) { skipped.licence++; continue; }
        if ((s.tags ?? []).some((g) => NOT_REAL.test(g)) || /synthesi[sz]ed|generated in|made in code|procedural/i.test(s.description ?? "")) { skipped.synthesized++; continue; }
        const text = `${s.name} ${(s.tags ?? []).join(" ")}`;
        const sec = Number(s.duration ?? 0);
        const longEnough = t.kind === "bed" ? sec >= 15 : sec >= 0.3 && sec <= 30;
        if (!t.must.test(text) || (t.not && t.not.test(text)) || !longEnough || sec > 900) { skipped.other++; continue; }
        seen.set(s.id, {
          title: `Freesound ${s.id}: ${s.name}`, query: q, queryIndex: qi, rank, seconds: Math.round(sec * 10) / 10,
          page: s.url, url: s.previews?.["preview-hq-ogg"], mime: "audio/ogg", quality: "Freesound HQ preview (OGG)",
          licence: "cc0", licenceName: "CC0 1.0", licenceUrl: s.license, pdTemplates: [],
          author: s.username, credit: null, downloads: s.num_downloads, rating: s.avg_rating, ratings: s.num_ratings,
          tags: s.tags, description: String(s.description ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 300) || null,
        });
      }
      await sleep(1100); // Freesound allows 60 requests a minute
    }
    // best first: well used and well rated, within the earlier searches first
    const score = (c) => Math.log10(1 + (c.downloads ?? 0)) + (c.ratings >= 3 ? (c.rating ?? 0) / 2.5 : 0) - 0.6 * c.queryIndex - c.rank / 40;
    const all = [...seen.values()].sort((a, b) => score(b) - score(a));
    const picked = all.slice(0, PER_TARGET).map((c) => c.title);
    result.targets[id] = { kind: t.kind, picked, found: all, skipped };
    writeFileSync(listPath, JSON.stringify(result, null, 2) + "\n");
    console.log(`${id.padEnd(12)} ${all.length} CC0 found (${skipped.licence} not CC0, ${skipped.synthesized} synthesized, ${skipped.other} off-target); picked ${picked.length}`);
    for (const c of all.filter((c) => picked.includes(c.title))) console.log(`   ${String(c.seconds).padStart(6)}s  ${String(c.downloads).padStart(6)} dl  ${c.title}  (by ${c.author})`);
  }
  if (searchToo) { writeFileSync(listPath, JSON.stringify(result, null, 2) + "\n"); console.log("\nWrote sfx-sources/freesound-candidates.json"); }
  const picksPath = join(OUT, "freesound-picks.json");
  const hand = existsSync(picksPath) ? JSON.parse(readFileSync(picksPath, "utf8")).picks ?? {} : {};
  for (const [id, ids] of Object.entries(hand)) {
    if (!result.targets[id]) continue;
    result.targets[id].picked = ids.map((n) => result.targets[id].found.find((c) => c.title.startsWith(`Freesound ${n}:`))?.title).filter(Boolean);
  }
  if (!download) { console.log("Add --download to fetch the picked files."); return; }

  for (const [id, t] of Object.entries(result.targets)) {
    if (only.length && !only.includes(id)) continue;
    const dir = join(OUT, "incoming", id);
    mkdirSync(dir, { recursive: true });
    for (const title of t.picked) {
      const c = t.found.find((x) => x.title === title);
      if (!c?.url) continue;
      const fsId = title.match(/^Freesound (\d+)/)[1];
      const name = `freesound-${fsId}-${title.replace(/^Freesound \d+: /, "").replace(/\.[a-z0-9]+$/i, "").replace(/[^\w.-]+/g, "_").slice(0, 60)}.ogg`;
      const file = join(dir, name);
      if (existsSync(file)) { console.log(`have ${id}/${name}`); continue; }
      const r = await fetch(c.url, { headers: { "User-Agent": UA } });
      if (!r.ok) { console.log(`FAILED ${id}/${name}: HTTP ${r.status}`); continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      writeFileSync(file, buf);
      writeFileSync(file + ".json", JSON.stringify({ ...c, source: "freesound", target: id, file: name, downloadedAt: new Date().toISOString(), sha256: createHash("sha256").update(buf).digest("hex") }, null, 2) + "\n");
      console.log(`got  ${id}/${name} (${(buf.length / 1e6).toFixed(1)} MB)`);
      await sleep(700);
    }
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
