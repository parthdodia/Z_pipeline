// The shared location library (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md part B): one sheet per
// recurring place (no people; 16:9: a wide view, a low view, a high view, a materials strip), in
// art/locations/<mythology>/<id>/sheet-vN.png, indexed by art/locations/<mythology>/catalog.json. A plan names a place
// as plan.location "<mythology>/<id>"; a place the library lacks goes in the storyboard's locations.make and the art
// run paints it. Shared by every niche. Never overwrites a file.
//
//   node ui/tools/location_library.mjs find <mythology> [word ...]
//       List the library's places (all words must match the id, name or description).
//   node ui/tools/location_library.mjs list [mythology]
//       Every place, with its sheet, review state and the video it was made for.
//   node ui/tools/location_library.mjs file <slug> <mythology>/<id> <art/videos/<slug>/locations/<image>.png>
//       File a sheet the art run painted for one entry of the storyboard's locations.make: copies it to
//       art/locations/<mythology>/<id>/sheet-v1.png (with a -preview.jpg) and adds the catalog entry from the make
//       entry (name, description, basis), marked review "new" and madeFor <slug> until the owner approves that
//       video's scenes (gate 2). A place already in the catalog stops it.
import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, dirname, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIB = join(ROOT, "art", "locations");
const MYTHOLOGIES = ["egyptian", "greek", "hindu", "norse", "slavic", "celtic", "japanese"];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const die = (m) => { console.error(`ERROR ${m}`); process.exit(1); };
const rel = (p) => relative(ROOT, p).split("\\").join("/");
const inside = (dir, p) => { const r = relative(dir, p); return !!r && !r.startsWith("..") && !isAbsolute(r); };
const catPath = (m) => join(LIB, m, "catalog.json");

function loadCat(m) {
  if (existsSync(catPath(m))) return JSON.parse(readFileSync(catPath(m), "utf8"));
  return {
    mythology: m,
    note: `Shared location library (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md). A plan's location names a place as "${m}/<id>". file is relative to this folder. review "new" until the owner approves the scenes of the video it was made for (madeFor).`,
    places: {},
  };
}
function saveCat(cat) {
  const places = Object.fromEntries(Object.entries(cat.places).sort(([a], [b]) => a.localeCompare(b)));
  mkdirSync(join(LIB, cat.mythology), { recursive: true });
  writeFileSync(catPath(cat.mythology), JSON.stringify({ ...cat, places }, null, 2) + "\n");
}
const parseRef = (ref) => {
  const [m, id, extra] = String(ref ?? "").split("/");
  if (extra !== undefined || !MYTHOLOGIES.includes(m) || !ID.test(id ?? "")) die(`"${ref}" is not "<mythology>/<id>" (${MYTHOLOGIES.join(", ")})`);
  return [m, id];
};

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "find" || cmd === "list") {
  const ms = cmd === "find" ? [rest[0]] : rest[0] ? [rest[0]] : MYTHOLOGIES;
  if (cmd === "find" && !MYTHOLOGIES.includes(rest[0] ?? "")) die(`usage: find <mythology> [word ...] (${MYTHOLOGIES.join(", ")})`);
  const words = cmd === "find" ? rest.slice(1).map((w) => w.toLowerCase()) : [];
  let n = 0;
  for (const m of ms) {
    if (!existsSync(catPath(m))) continue;
    for (const [id, p] of Object.entries(loadCat(m).places)) {
      const hay = `${id} ${p.name} ${p.description}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) continue;
      n++;
      console.log(`${m}/${id}  ${p.name}${p.review === "new" ? "  [new]" : ""}  (art/locations/${m}/${p.file}; made for ${p.madeFor ?? "?"})\n    ${p.description}`);
    }
  }
  if (!n) console.log(cmd === "find" ? "no place matches (list it in the plan's locations.make to have it painted)" : "the location library is empty");
} else if (cmd === "file") {
  const [slug, ref, image] = rest;
  if (!SLUG.test(slug ?? "")) die("usage: file <slug> <mythology>/<id> <art/videos/<slug>/locations/<image>.png>");
  const [m, id] = parseRef(ref);
  const sbPath = join(ROOT, "storyboards", `${slug}.storyboard.json`);
  if (!existsSync(sbPath)) die(`no storyboard ${rel(sbPath)}`);
  const sb = JSON.parse(readFileSync(sbPath, "utf8"));
  const entry = (sb.locations?.make ?? []).find((x) => x.ref === ref);
  if (!entry) die(`${ref} is not in ${rel(sbPath)}'s locations.make`);
  const src = resolve(ROOT, image ?? "");
  if (!inside(join(ROOT, "art", "videos", slug, "locations"), src)) die(`the sheet must be in art/videos/${slug}/locations/`);
  if (!/\.png$/i.test(src) || !existsSync(src)) die(`${image}: no such .png`);
  const cat = loadCat(m);
  if (cat.places[id]) die(`${ref} is already in the library (art/locations/${m}/${cat.places[id].file}); nothing filed`);
  const dir = join(LIB, m, id);
  const target = join(dir, "sheet-v1.png");
  if (existsSync(target)) die(`${rel(target)} already exists (never overwrite)`);
  mkdirSync(dir, { recursive: true });
  copyFileSync(src, target);
  // a small preview for Studio and the contact sheets (a 4k sheet is heavy in the browser)
  const py = join(ROOT, ".venv", "Scripts", "python.exe");
  const prev = join(dir, "sheet-v1-preview.jpg");
  const r = spawnSync(existsSync(py) ? py : "python", ["-c", "import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB')\nim.thumbnail((1600,1600))\nim.save(sys.argv[2],quality=85)", target, prev], { encoding: "utf8" });
  if (r.status !== 0) console.error(`WARN no preview: ${(r.stderr || "").trim().split("\n").pop()}`);
  cat.places[id] = {
    name: entry.name, file: `${id}/sheet-v1.png`, ...(existsSync(prev) ? { preview: `${id}/sheet-v1-preview.jpg` } : {}),
    description: entry.description, basis: entry.basis, from: `video:${slug}/${rel(src).split("/").slice(3).join("/")}`,
    madeFor: slug, review: "new", added: new Date().toISOString().slice(0, 10),
  };
  saveCat(cat);
  console.log(`OK filed ${ref} -> ${rel(target)} (review: new until the scenes of ${slug} are approved)`);
} else {
  console.error("Usage:\n  node ui/tools/location_library.mjs find <mythology> [word ...]\n  node ui/tools/location_library.mjs list [mythology]\n  node ui/tools/location_library.mjs file <slug> <mythology>/<id> <art/videos/<slug>/locations/<image>.png>");
  process.exit(1);
}
