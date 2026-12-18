// Recorded sound effects from Wikimedia Commons, public domain and CC0 only (owner, 2026-12-10).
//
//   node scripts/sfx/fetch_commons.mjs                 # search every target, write sfx-sources/candidates.json
//   node scripts/sfx/fetch_commons.mjs rain thunder    # only these targets
//   node scripts/sfx/fetch_commons.mjs --download      # also download the picked candidates (max 4 per target)
//   node scripts/sfx/fetch_commons.mjs --download-only # no new search: download the picks (sfx-sources/picks.json, hand-picked, wins)
//
// Commons states each file's licence in its metadata (extmetadata LicenseShortName, and the licence templates on
// the file page). Only files whose licence is CC0 or public domain are kept; everything else (CC BY, CC BY-SA, NC,
// unknown) is counted and skipped. For public domain the reason is recorded (the PD-* template, e.g.
// PD-USGov-NPS), because a "public domain" tag on Commons can be wrong: the owner or Claude checks it on the file
// page before a sound is adopted. Downloads go to sfx-sources/incoming/<target>/ with a sidecar .json (page, file
// URL, licence, its URL, author, PD templates, date, sha256); never into the library itself. Next:
// .venv/Scripts/python.exe scripts/sfx/prep_candidates.py makes them into candidate loops / one-shots to compare.
// Never overwrites a download (same name = same file, skipped).
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "sfx-sources");
const API = "https://commons.wikimedia.org/w/api.php";
const UA = "lorescroll-sfx-fetch/0.1 (personal video project; contact via project owner)";

// target id (a library sound, or a new one) -> searches, best first; bed = loop under a scene, shot = one-off
export const TARGETS = {
  rain: { kind: "bed", q: ["rain", "heavy rain", "rain on roof", "rainfall"], must: /rain/i, not: /rainbow|brain|train|ukrain/i },
  thunder: { kind: "shot", q: ["thunder", "thunderclap", "thunderstorm"], must: /thunder/i },
  river: { kind: "bed", q: ["river water", "stream water", "brook", "creek water"], must: /river|stream|brook|creek|swale|water/i, not: /speech|song/i },
  fire: { kind: "bed", q: ["fire crackling", "campfire", "fireplace", "bonfire"], must: /fire|crackl|flame|campfire|bonfire|burning/i, not: /firework|alarm|fire ?engine|siren|gun|keep the home|firing/i },
  wind: { kind: "bed", q: ["wind", "wind howling", "strong wind"], must: /wind/i, not: /window|windows|instrument|wind band|woodwind|windmill/i },
  night: { kind: "bed", q: ["crickets", "night insects", "katydid"], must: /cricket|katydid|insect|cicada|night/i, not: /game|match/i },
  birds: { kind: "bed", q: ["dawn chorus", "birdsong forest", "birds singing"], must: /bird|dawn|chorus|song ?thrush|robin|forest/i },
  waves: { kind: "bed", q: ["ocean waves", "surf beach", "sea waves"], must: /wave|surf|sea|ocean|shore|beach/i, not: /radio|electro|microwave|shortwave/i },
  gallop: { kind: "bed", q: ["horse gallop", "horse hooves", "galloping"], must: /horse|hoof|hooves|gallop|trot/i, not: /guitar|drum|bass|metal/i },
  footsteps: { kind: "bed", q: ["footsteps", "walking on gravel", "footsteps dirt"], must: /footstep|steps|walking|walk/i },
  bell: { kind: "shot", q: ["temple bell", "bell strike", "singing bowl", "gong"], must: /bell|gong|bowl/i, not: /bicycle|taco|door ?bell|phone/i },
  splash: { kind: "shot", q: ["splash", "water splash"], must: /splash/i },
  "water-pour": { kind: "shot", q: ["pouring water", "water pouring", "filling water"], must: /pour|fill|water/i },
  "door-creak": { kind: "shot", q: ["door creak", "creaking door"], must: /creak|door/i },
  "sword-clash": { kind: "shot", q: ["sword clash", "sword fight", "swords", "fencing", "sword", "blade", "metal clang"], must: /sword|clang|clash|metal|blade|fencing/i, not: /heavy metal|guitar/i },
  // Fimbulwinter (owner, 2026-12-14: real recordings only, no sounds made in code)
  "wind-howl": { kind: "bed", q: ["howling wind", "blizzard", "snowstorm", "storm wind", "gale"], must: /wind|blizzard|storm|gale/i, not: /window|windows|instrument|wind band|woodwind|windmill/i },
  "fire-small": { kind: "bed", q: ["torch flame", "candle flame", "small fire", "oil lamp"], must: /torch|candle|flame|fire|lamp/i, not: /firework|alarm|fire ?engine|siren|gun|firing|flashlight/i },
  rumble: { kind: "bed", q: ["earthquake", "rumble", "earthquake sound", "low rumble"], must: /earthquake|rumbl|seism|tremor/i, not: /stomach|tummy/i },
  boom: { kind: "shot", q: ["explosion", "boom", "blast", "detonation"], must: /explos|boom|blast|detonat/i, not: /sonic boom|boomerang|boomwhacker/i },
  rockslide: { kind: "shot", q: ["rockfall", "landslide", "rocks falling", "falling rocks", "avalanche", "stones falling", "rubble"], must: /rock|landslide|avalanche|stone|rubble|collaps|scree/i, not: /rock music|rock band|guitar|rock and roll|rock ?'?n'? ?roll|punk/i },
  "chain-snap": { kind: "shot", q: ["chain rattle", "chains", "metal chain", "chain drop", "chain"], must: /chain/i, not: /chainsaw|block ?chain|food chain|daisy chain/i },
  "war-horn": { kind: "shot", q: ["war horn", "horn blowing", "alphorn", "lur horn", "hunting horn", "cow horn", "ox horn", "blowing horn"], must: /horn|alphorn|\blur\b/i, not: /car horn|honk|french horn|english horn|vehicle|train|truck|ship|fog ?horn|air ?horn|bus\b|bicycle|hornet/i },
  whoosh: { kind: "shot", q: ["whoosh", "swoosh", "swish", "woosh"], must: /whoosh|swoosh|swish|woosh/i },
  crowd: { kind: "bed", q: ["crowd murmur", "crowd ambience", "crowd"], must: /crowd|murmur|chatter|market/i, not: /crowdfund/i },
  crow: { kind: "shot", q: ["crow call", "raven call", "corvus"], must: /crow|raven|corvus|rook|jackdaw/i, not: /crowd/i },
  conch: { kind: "shot", q: ["conch shell", "shankha", "conch"], must: /conch|shankh|shell/i },
  elephant: { kind: "shot", q: ["elephant trumpet", "elephant"], must: /elephant/i },
};

const PER_TARGET = 4;
const MIN_SEC = 2, MAX_SEC = 900, MAX_MB = 80;
// not sound effects: words and names spoken for dictionaries, music, MIDI, talks
const SKIP_TITLE = /^(LL-Q|En-|De-|Fr-)|\.(mid|midi)$|song\b(?!.*bird)|music|symphon|concerto|sonata|chopin|interview|lecture|speech|podcast|radio|anthem|choir/i;
const AUDIO = /\.(ogg|oga|opus|flac|wav|mp3)$/i;

const strip = (h) => String(h ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const u = new URL(API);
  for (const [k, v] of Object.entries({ format: "json", formatversion: "2", ...params })) u.searchParams.set(k, v);
  let status = 0;
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u, { headers: { "User-Agent": UA } });
    if (r.ok) return r.json();
    status = r.status;
    // 429 = too many requests: wait as asked (Retry-After), or longer each time
    const wait = Number(r.headers.get("retry-after")) * 1000 || 5000 * 2 ** i;
    console.log(`   (Commons answered ${status}; waiting ${Math.round(wait / 1000)} s)`);
    await sleep(wait);
  }
  throw new Error(`Commons API failed (HTTP ${status}): ${params.gsrsearch ?? ""}`);
}

/** cc0 | pd | null (anything else, which is skipped) */
function licenceOf(meta, templates) {
  const short = strip(meta.LicenseShortName?.value);
  const code = strip(meta.License?.value).toLowerCase();
  const tpl = templates.map((t) => t.replace(/^Template:/, ""));
  if (/^cc0\b/i.test(short) || code === "cc0" || tpl.some((t) => /^CC-?zero$|^Cc-zero$|^CC0/i.test(t))) return { kind: "cc0", short: short || "CC0", tpl };
  if (/^public domain$|^pd\b/i.test(short) || code.startsWith("pd")) {
    const pd = tpl.filter((t) => /^PD/i.test(t));
    return { kind: "pd", short: short || "Public domain", tpl: pd.length ? pd : tpl.slice(0, 5) };
  }
  return null;
}

async function search(q) {
  const d = await api({
    action: "query", generator: "search", gsrnamespace: "6", gsrlimit: "30", gsrsearch: `${q} filetype:audio`,
    prop: "imageinfo|templates", iiprop: "url|size|mime|extmetadata", tlnamespace: "10", tllimit: "max",
    iiextmetadatafilter: "LicenseShortName|License|LicenseUrl|Artist|Credit|Copyrighted|ImageDescription",
  });
  return d.query?.pages ?? [];
}

async function main() {
  const args = process.argv.slice(2);
  const download = args.includes("--download") || args.includes("--download-only");
  const searchToo = !args.includes("--download-only");
  const only = args.filter((a) => !a.startsWith("--"));
  const bad = only.filter((t) => !TARGETS[t]);
  if (bad.length) { console.error(`Unknown target(s): ${bad.join(", ")}. Known: ${Object.keys(TARGETS).join(", ")}`); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  const listPath = join(OUT, "candidates.json");
  const prev = existsSync(listPath) ? JSON.parse(readFileSync(listPath, "utf8")) : { targets: {} };
  const result = { note: "Written by scripts/sfx/fetch_commons.mjs: CC0 and public-domain audio on Wikimedia Commons per target. 'picked' are downloaded with --download.", searchedAt: new Date().toISOString(), targets: prev.targets ?? {} };

  for (const [id, t] of Object.entries(TARGETS)) {
    if (!searchToo || (only.length && !only.includes(id))) continue;
    const seen = new Map();
    const skipped = { licence: 0, other: 0 };
    for (const q of t.q) {
      for (const p of await search(q)) {
        if (seen.has(p.title) || p.missing) continue;
        const ii = p.imageinfo?.[0];
        if (!ii || !AUDIO.test(p.title) || SKIP_TITLE.test(p.title.replace(/^File:/, ""))) { skipped.other++; continue; }
        const sec = Number(ii.duration ?? 0);
        if (sec && (sec < MIN_SEC || sec > MAX_SEC) || ii.size > MAX_MB * 1024 * 1024) { skipped.other++; continue; }
        const text = `${p.title} ${strip(ii.extmetadata?.ImageDescription?.value)}`;
        if (!t.must.test(text) || (t.not && t.not.test(text))) { skipped.other++; continue; }
        const lic = licenceOf(ii.extmetadata ?? {}, (p.templates ?? []).map((x) => x.title));
        if (!lic) { skipped.licence++; continue; }
        seen.set(p.title, {
          title: p.title, query: q, rank: p.index ?? 999, seconds: Math.round(sec * 10) / 10, mb: Math.round(ii.size / 1e5) / 10,
          page: ii.descriptionurl, url: ii.url, mime: ii.mime,
          licence: lic.kind, licenceName: lic.short, licenceUrl: strip(ii.extmetadata?.LicenseUrl?.value) || null, pdTemplates: lic.kind === "pd" ? lic.tpl : [],
          author: strip(ii.extmetadata?.Artist?.value) || null, credit: strip(ii.extmetadata?.Credit?.value) || null,
          description: strip(ii.extmetadata?.ImageDescription?.value).slice(0, 300) || null,
        });
      }
      await sleep(1500); // be gentle with the API
    }
    // best first: earlier search, then the search's own rank; prefer files long enough to loop for beds
    const all = [...seen.values()].sort((a, b) => t.q.indexOf(a.query) - t.q.indexOf(b.query) || a.rank - b.rank);
    const ok = all.filter((c) => t.kind === "shot" || !c.seconds || c.seconds >= 8);
    const picked = ok.slice(0, PER_TARGET).map((c) => c.title);
    result.targets[id] = { kind: t.kind, picked, found: all, skipped };
    console.log(`${id.padEnd(12)} ${all.length} CC0/PD found (${skipped.licence} skipped for licence, ${skipped.other} not sound effects); picked ${picked.length}`);
    writeFileSync(listPath, JSON.stringify(result, null, 2) + "\n"); // after every target, so a failure keeps the rest
    for (const c of all.filter((c) => picked.includes(c.title))) console.log(`   ${c.licence.padEnd(3)} ${String(c.seconds).padStart(6)}s ${c.title.replace(/^File:/, "")}${c.pdTemplates.length ? `  [${c.pdTemplates.join(", ")}]` : ""}`);
  }
  if (searchToo) { writeFileSync(listPath, JSON.stringify(result, null, 2) + "\n"); console.log("\nWrote sfx-sources/candidates.json"); }
  // hand picks (sfx-sources/picks.json: target -> titles) replace the automatic ones
  const picksPath = join(OUT, "picks.json");
  const hand = existsSync(picksPath) ? JSON.parse(readFileSync(picksPath, "utf8")).picks ?? {} : {};
  for (const [id, titles] of Object.entries(hand)) if (result.targets[id]) result.targets[id].picked = titles;
  for (const id of Object.keys(result.targets)) if (Object.keys(hand).length && !hand[id]) result.targets[id].picked = [];

  if (!download) { console.log("Add --download to fetch the picked files."); return; }
  for (const [id, t] of Object.entries(result.targets)) {
    if (only.length && !only.includes(id)) continue;
    const dir = join(OUT, "incoming", id);
    mkdirSync(dir, { recursive: true });
    for (const title of t.picked) {
      const c = t.found.find((x) => x.title === title);
      const name = title.replace(/^File:/, "").replace(/[^\w.-]+/g, "_").slice(0, 100);
      const file = join(dir, name.endsWith(extname(name)) ? name : name + extname(c.url));
      if (existsSync(file)) { console.log(`have ${id}/${name}`); continue; }
      let r;
      for (let i = 0; i < 6; i++) {
        r = await fetch(c.url, { headers: { "User-Agent": UA } });
        if (r.ok || r.status !== 429) break;
        const wait = Number(r.headers.get("retry-after")) * 1000 || 15000 * 2 ** i; // the media server limits downloads
        console.log(`   (too many requests; waiting ${Math.round(wait / 1000)} s)`);
        await sleep(wait);
      }
      if (!r.ok) { console.log(`FAILED ${id}/${name}: HTTP ${r.status}`); continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      writeFileSync(file, buf);
      writeFileSync(file + ".json", JSON.stringify({ ...c, target: id, file: name, downloadedAt: new Date().toISOString(), sha256: createHash("sha256").update(buf).digest("hex") }, null, 2) + "\n");
      console.log(`got  ${id}/${name} (${(buf.length / 1e6).toFixed(1)} MB)`);
      await sleep(5000);
    }
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
