// The shared wardrobe library (owner, 2026-12-17): items any character of a mythology can wear or hold, in
// art/wardrobes/<mythology>/<folder>/, indexed by art/wardrobes/<mythology>/catalog.json. A plan names them in `wear`
// as "<mythology>/<id>" (e.g. "egyptian/kilt-white-linen"); a bare id is still the character's own wardrobe item.
// Items are COPIED in from character wardrobes; the character folders never change. Never overwrites a file.
//
//   node ui/tools/wardrobe_library.mjs import docs/wardrobe-library-sort.md
//       Copy every line marked `library` in the owner-reviewed sorting list into the library and write the catalogs.
//       Lines already in a catalog are skipped, so it can be run again after the list is edited.
//   node ui/tools/wardrobe_library.mjs add <character>/<item-id> <mythology>/<folder>/<library-id> [<character>/<item-id-2>]
//       Copy one character wardrobe item (a pair: give its second piece too) into the library.
//   node ui/tools/wardrobe_library.mjs find <mythology> [word ...]
//       List the library's items (all words must match the id, folder, outfit or description).
//   node ui/tools/wardrobe_library.mjs files <mythology>/<id> [...]
//       Print each item's image paths (a pair prints two), for kit_card.py.
//   node ui/tools/wardrobe_library.mjs file <slug> <cut-vN> 01=<ref> [02+03=<ref>] ...
//       One combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md): file the pieces cut
//       from art/videos/<slug>/wardrobe/<cut-vN>/ by the storyboard's wardrobe.make list. "<mythology>/<id>" goes into
//       the library (catalog entry marked review "new", madeFor <slug>; a pair is NN+MM); "<character>:<id>" goes into
//       art/characters/<character>/wardrobe/items/ and its wardrobe.json. Never overwrites; an item already filed stops it.
//   node ui/tools/wardrobe_library.mjs contacts <mythology>
//       Remake the contact sheet of each folder (<folder>/contact.jpg) to look the items over in one image.
import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync, renameSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIB = join(ROOT, "art", "wardrobes");
export const MYTHOLOGIES = ["egyptian", "greek", "hindu", "norse", "slavic", "celtic", "japanese"];
export const FOLDERS = ["clothing", "armour", "weapons", "jewellery", "headwear", "footwear", "props", "tack"];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const die = (m) => { console.error(`ERROR ${m}`); process.exit(1); };
const rel = (p) => relative(ROOT, p).split("\\").join("/");
const catPath = (m) => join(LIB, m, "catalog.json");

function loadCat(m) {
  if (existsSync(catPath(m))) return JSON.parse(readFileSync(catPath(m), "utf8"));
  return {
    mythology: m,
    note: "Shared wardrobe library (owner, 2026-12-17; art/README.md \"Wardrobe library\"). A plan's wear names an item as \"" + m + "/<id>\". files are relative to this folder; a pair has two. from: the character wardrobe item it was copied from.",
    items: {},
  };
}
function saveCat(cat) {
  const sorted = Object.fromEntries(Object.entries(cat.items).sort(([a, x], [b, y]) => FOLDERS.indexOf(x.folder) - FOLDERS.indexOf(y.folder) || a.localeCompare(b)));
  writeFileSync(catPath(cat.mythology), JSON.stringify({ ...cat, items: sorted }, null, 2) + "\n");
}
function charItem(key) {
  const [c, id] = key.split("/");
  const w = join(ROOT, "art", "characters", c ?? "", "wardrobe");
  const meta = existsSync(join(w, "wardrobe.json")) ? JSON.parse(readFileSync(join(w, "wardrobe.json"), "utf8")) : null;
  const it = meta?.items?.[id];
  if (!it) die(`${key}: not in art/characters/${c}/wardrobe/wardrobe.json`);
  const src = join(w, it.file ?? `items/${id}.png`);
  if (!existsSync(src)) die(`${key}: its image ${rel(src)} is missing`);
  return { key, src, it };
}
/** Copy one library entry (one or two pieces) and record it; returns false when the id is already in the catalog. */
function addEntry(m, folder, id, pieces) {
  if (!MYTHOLOGIES.includes(m)) die(`unknown mythology "${m}" (${MYTHOLOGIES.join(", ")})`);
  if (!FOLDERS.includes(folder)) die(`unknown folder "${folder}" (${FOLDERS.join(", ")})`);
  if (!ID.test(id)) die(`bad library id "${id}"`);
  const cat = loadCat(m);
  if (cat.items[id]) {
    const same = JSON.stringify(cat.items[id].from) === JSON.stringify(pieces.map((p) => p.key));
    if (!same) die(`${m}/${id} is already in the library from ${cat.items[id].from.join(", ")}; pick another id`);
    return false;
  }
  const dir = join(LIB, m, folder);
  mkdirSync(dir, { recursive: true });
  const files = pieces.map((p, i) => `${folder}/${id}${pieces.length > 1 ? `-${i + 1}` : ""}.png`);
  for (const [i, p] of pieces.entries()) {
    const out = join(LIB, m, files[i]);
    if (existsSync(out)) die(`${rel(out)} already exists (never overwrite)`);
    copyFileSync(p.src, out);
  }
  const it = pieces[0].it;
  cat.items[id] = {
    folder, files, description: it.description ?? "", basis: it.basis ?? "",
    ...(it.set && it.set !== "shared" ? { outfit: it.set } : {}),
    from: pieces.map((p) => p.key),
  };
  saveCat(cat);
  return true;
}

/** Library rows of the sorting list: | from | item | kind now | folder | library id | decision | what it is | */
function parseSortList(md) {
  const rows = [];
  let myth = null;
  for (const line of md.split(/\r?\n/)) {
    const h = line.match(/^##\s+(\w+)\s*$/);
    if (h) { myth = MYTHOLOGIES.includes(h[1].toLowerCase()) ? h[1].toLowerCase() : null; continue; }
    if (!myth || !line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.length < 6 || cells[0] === "from" || /^-+$/.test(cells[0])) continue;
    const [c, item, , folder, lib, decision] = cells;
    if (decision !== "library") continue;
    rows.push({ myth, key: `${c}/${item}`, folder, lib: lib.replace(/`/g, "") });
  }
  return rows;
}

function contacts(m) {
  const py = join(ROOT, ".venv", "Scripts", "python.exe");
  for (const f of FOLDERS) {
    const dir = join(LIB, m, f);
    if (!existsSync(dir)) continue;
    const imgs = readdirSync(dir).filter((x) => x.endsWith(".png")).sort().map((x) => join(dir, x));
    if (!imgs.length) continue;
    // contact.jpg is only an index picture of the folder, rebuilt from its items: made under a new name, then
    // swapped in (contact_sheet.py itself never overwrites)
    const out = join(dir, "contact.jpg");
    const tmp = join(dir, `contact-new-${process.pid}.jpg`);
    const r = spawnSync(py, [join(ROOT, "ui", "tools", "contact_sheet.py"), tmp, ...imgs], { cwd: ROOT, encoding: "utf8" });
    if (r.status === 0 && existsSync(tmp)) renameSync(tmp, out);
    console.log(r.status === 0 ? `contact sheet ${rel(out)} (${imgs.length})` : `contact sheet ${rel(out)} failed: ${(r.stderr || r.stdout).trim().split(/\r?\n/).at(-1)}`);
  }
}

const kebab = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** `file <slug> <cut-vN> NN=<ref> ...`: see the header. Checks every piece before copying anything. */
function fileVideoSheet(args) {
  const [slug, cut, ...pairs] = args;
  if (!ID.test(slug ?? "")) die("usage: file <slug> <cut-vN> 01=<mythology>/<id> 02+03=<mythology>/<id> 04=<character>:<id> ...");
  if (!/^cut-v\d+$/.test(cut ?? "")) die("the cut folder must be cut-vN");
  if (!pairs.length) die("name at least one piece: 01=<ref>");
  const sbPath = join(ROOT, "storyboards", `${slug}.storyboard.json`);
  if (!existsSync(sbPath)) die(`${rel(sbPath)} not found`);
  const sb = JSON.parse(readFileSync(sbPath, "utf8"));
  const make = sb.wardrobe?.make;
  if (!Array.isArray(make)) die(`${slug}: the storyboard has no wardrobe.make list (a video planned before 2026-12-19 keeps per-character wardrobes)`);
  const cutDir = join(ROOT, "art", "videos", slug, "wardrobe", cut);
  if (!existsSync(cutDir)) die(`${rel(cutDir)} not found (cut the sheet with ui/tools/cut_wardrobe.py first)`);
  const jobs = [];
  const taken = new Set();
  for (const p of pairs) {
    const m = p.match(/^(\d{2})(?:\+(\d{2}))?=(.+)$/);
    if (!m) die(`bad piece: ${p} (use 01=<ref> or 01+02=<ref>)`);
    const nums = [m[1], m[2]].filter(Boolean);
    for (const nn of nums) { if (taken.has(nn)) die(`piece ${nn} named twice`); taken.add(nn); }
    const srcs = nums.map((nn) => join(cutDir, `item-${nn}.png`));
    for (const s of srcs) if (!existsSync(s)) die(`${rel(s)} not found`);
    const ref = m[3];
    if (ref.includes(":")) {
      const [c, id] = ref.split(":");
      const e = make.find((x) => x.ref === id && !x.ref.includes("/") && kebab(x.for ?? "") === c);
      if (!e) die(`${ref}: not in wardrobe.make (a signature item is listed with ref "${id}" and for its figure)`);
      if (nums.length > 1) die(`${ref}: a signature item is one piece (name a pair as two ids)`);
      const out = join(ROOT, "art", "characters", c, "wardrobe", "items", `${id}.png`);
      if (existsSync(out)) die(`${rel(out)} already exists (never overwrite)`);
      jobs.push({ kind: "own", c, id, e, srcs, out });
    } else {
      const e = make.find((x) => x.ref === ref);
      if (!e) die(`${ref}: not in wardrobe.make`);
      const [myth, id] = ref.split("/");
      if (!MYTHOLOGIES.includes(myth)) die(`${ref}: unknown mythology (${MYTHOLOGIES.join(", ")})`);
      if (loadCat(myth).items[id]) die(`${ref} is already in the library`);
      if (!!e.pair !== (nums.length === 2)) die(`${ref}: wardrobe.make says ${e.pair ? "a pair (name it NN+MM)" : "one piece"}`);
      jobs.push({ kind: "lib", myth, id, e, srcs });
    }
  }
  const when = new Date().toISOString().slice(0, 10);
  const touched = new Set();
  for (const j of jobs) {
    const from = j.srcs.map((s) => `video:${slug}/${cut}/${s.split(/[\\/]/).pop()}`);
    if (j.kind === "lib") {
      const cat = loadCat(j.myth);
      const dir = join(LIB, j.myth, j.e.folder);
      mkdirSync(dir, { recursive: true });
      const files = j.srcs.map((_, i) => `${j.e.folder}/${j.id}${j.srcs.length > 1 ? `-${i + 1}` : ""}.png`);
      for (const [i, s] of j.srcs.entries()) {
        const out = join(LIB, j.myth, files[i]);
        if (existsSync(out)) die(`${rel(out)} already exists (never overwrite)`);
        copyFileSync(s, out);
      }
      cat.items[j.id] = { folder: j.e.folder, files, description: j.e.description ?? "", basis: j.e.basis ?? "design choice", from, madeFor: slug, review: "new", added: when };
      saveCat(cat);
      touched.add(j.myth);
      console.log(`OK library ${j.myth}/${j.id} (${files.join(", ")}), marked new`);
    } else {
      const wdir = join(ROOT, "art", "characters", j.c, "wardrobe");
      mkdirSync(join(wdir, "items"), { recursive: true });
      copyFileSync(j.srcs[0], j.out);
      const wf = join(wdir, "wardrobe.json");
      const w = existsSync(wf) ? JSON.parse(readFileSync(wf, "utf8")) : { character: j.c, items: {} };
      w.items ??= {};
      w.items[j.id] = { file: `items/${j.id}.png`, kind: j.e.folder, set: "shared", description: j.e.description ?? "", basis: j.e.basis ?? "design choice", from: from[0], madeFor: slug };
      writeFileSync(wf, JSON.stringify(w, null, 2) + "\n");
      console.log(`OK ${j.c}'s own ${j.id} -> ${rel(j.out)}`);
    }
  }
  for (const m of touched) contacts(m);
  const filedRefs = new Set(jobs.map((j) => (j.kind === "lib" ? `${j.myth}/${j.id}` : `${j.c}:${j.id}`)));
  const left = make.filter((x) => !filedRefs.has(x.ref.includes("/") ? x.ref : `${kebab(x.for ?? "")}:${x.ref}`))
    .filter((x) => (x.ref.includes("/") ? !loadCat(x.ref.split("/")[0]).items[x.ref.split("/")[1]] : !existsSync(join(ROOT, "art", "characters", kebab(x.for ?? ""), "wardrobe", "items", `${x.ref}.png`))));
  console.log(left.length ? `Still to file: ${left.map((x) => (x.ref.includes("/") ? x.ref : `${kebab(x.for ?? "")}:${x.ref}`)).join(", ")}` : "OK every wardrobe.make item is filed");
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "import") {
  const list = resolve(ROOT, rest[0] ?? "docs/wardrobe-library-sort.md");
  if (!existsSync(list)) die(`${rest[0]}: not found`);
  const rows = parseSortList(readFileSync(list, "utf8"));
  // a pair is two lines with the same library id from the same character
  const groups = new Map();
  for (const r of rows) {
    const k = `${r.myth}/${r.lib}`;
    const g = groups.get(k);
    if (g && g.key.split("/")[0] !== r.key.split("/")[0]) die(`${k}: two different characters (${g.key}, ${r.key}); give one a different library id`);
    if (g) g.pieces.push(r.key); else groups.set(k, { ...r, pieces: [r.key] });
  }
  let added = 0, kept = 0;
  const touched = new Set();
  for (const g of groups.values()) {
    if (g.pieces.length > 2) die(`${g.myth}/${g.lib}: ${g.pieces.length} pieces (at most a pair)`);
    if (addEntry(g.myth, g.folder, g.lib, g.pieces.map(charItem))) { added++; touched.add(g.myth); } else kept++;
  }
  for (const m of touched) contacts(m);
  console.log(`OK ${added} library items copied, ${kept} already there, from ${rows.length} library lines of ${rel(list)}`);
} else if (cmd === "add") {
  const [first, dest, second] = rest;
  const d = (dest ?? "").split("/");
  if (d.length !== 3) die("usage: add <character>/<item-id> <mythology>/<folder>/<library-id> [<character>/<item-id-2>]");
  const pieces = [first, second].filter(Boolean).map(charItem);
  console.log(addEntry(d[0], d[1], d[2], pieces) ? `OK added ${d[0]}/${d[2]}` : `${d[0]}/${d[2]} is already in the library`);
  contacts(d[0]);
} else if (cmd === "find") {
  const [m, ...words] = rest;
  if (!existsSync(catPath(m ?? ""))) die(`no library for "${m}" (have: ${MYTHOLOGIES.filter((x) => existsSync(catPath(x))).join(", ")})`);
  const cat = loadCat(m);
  const hits = Object.entries(cat.items).filter(([id, it]) => words.every((w) => `${id} ${it.folder} ${it.outfit ?? ""} ${it.description}`.toLowerCase().includes(w.toLowerCase())));
  for (const [id, it] of hits) console.log(`${m}/${id}\t${it.folder}${it.files.length > 1 ? " (pair)" : ""}\t${it.description}`);
  console.log(`${hits.length} of ${Object.keys(cat.items).length} items`);
} else if (cmd === "files") {
  if (!rest.length) die("usage: files <mythology>/<id> [...]");
  for (const ref of rest) {
    const [m, id] = ref.split("/");
    const it = existsSync(catPath(m ?? "")) ? loadCat(m).items[id] : null;
    if (!it) die(`${ref}: not in the library`);
    for (const f of it.files) console.log(`art/wardrobes/${m}/${f}`);
  }
} else if (cmd === "file") {
  fileVideoSheet(rest);
} else if (cmd === "contacts") {
  if (!existsSync(catPath(rest[0] ?? ""))) die("usage: contacts <mythology>");
  contacts(rest[0]);
} else {
  console.error("Usage:\n  node ui/tools/wardrobe_library.mjs import docs/wardrobe-library-sort.md\n  node ui/tools/wardrobe_library.mjs add <character>/<item> <mythology>/<folder>/<id> [<character>/<item-2>]\n  node ui/tools/wardrobe_library.mjs find <mythology> [word ...]\n  node ui/tools/wardrobe_library.mjs files <mythology>/<id> [...]\n  node ui/tools/wardrobe_library.mjs file <slug> <cut-vN> 01=<mythology>/<id> 02+03=<mythology>/<id> 04=<character>:<id>\n  node ui/tools/wardrobe_library.mjs contacts <mythology>");
  process.exit(1);
}
