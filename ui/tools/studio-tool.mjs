// Narrow file helpers for Claude runs started from LoreScroll Studios (headless runs have no
// general shell). Each command stays inside one video's folder and never overwrites a file.
//
//   node ui/tools/studio-tool.mjs save-image <slug> <file-name.png|jpg|webp> <https-url>
//       Download one generated image into art/videos/<slug>/ (or art/characters/<name>/ with
//       --character <name>). Refuses non-images, files over 40 MB and existing names.
//       With --character <name> --sub wardrobe it goes into art/characters/<name>/wardrobe/.
//       With --sub wardrobe alone it goes into art/videos/<slug>/wardrobe/ (the video's combined wardrobe sheet).
//       With --sub locations it goes into art/videos/<slug>/locations/ (the video's location sheets, filed by location_library.mjs).
//   node ui/tools/studio-tool.mjs copy-art <slug> <file> [<file> ...]
//       Copy paintings from art/videos/<slug>/ into renderer/public/assets/<slug>/, keeping
//       their names. Files that already exist there are skipped, never replaced.
//   node ui/tools/studio-tool.mjs name-items <character> <cut-dir> 01=<item-id> [02=<item-id> ...]
//       Copy cut pieces (art/characters/<character>/wardrobe/<cut-dir>/item-NN.png) to
//       wardrobe/items/<item-id>.png. An item that already exists is moved to items/old/ first
//       (kept, never overwritten), so a remade item replaces it in view.
//   node ui/tools/studio-tool.mjs wait <seconds>
//       Pause 5-110 seconds (between checks on an AI clip that is still rendering, so a run spends
//       fewer steps polling).
//   node ui/tools/studio-tool.mjs plan-update <slug> <plan-id> <art/videos/<slug>/edits/plan-<id>.json>
//       After a repaint or edit changed what a painting shows: set that plan's brief, figures, wear, setting,
//       animate, bridge and/or transition (from the spec, with a "reason") in every scene that shows it. Nothing else changes;
//       backup kept; validate-storyboard must pass or it is undone. The owner then re-approves the plan.
//   node ui/tools/studio-tool.mjs file-info <art/.../image.png>
//       Print an image's size in bytes and content type (what openart_upload_sign asks for).
//   node ui/tools/studio-tool.mjs upload <signed-url> <art/.../image.png>
//       PUT one image under art/ (a kit card, or a painting or sheet edited in code, as a reference or
//       a clip's start frame) to the presigned URL from openart_upload_sign (https only; PNG, JPEG or
//       WebP, sent with its own content type). Then openart_upload_metadata_get confirms it.
//   node ui/tools/studio-tool.mjs save-images <slug> <name.png>=<https-url> [<name.png>=<https-url> ...]
//       Several generated images into art/videos/<slug>/ in one step (owner, 2026-12-21); same checks as save-image.
//   node ui/tools/studio-tool.mjs kit-cards <slug> [<plan id> ...]
//       Every kit card the named planned paintings need (all of them when none are named): the figure's newest sheet
//       plus only the plan's wear, art/videos/<slug>/kits/scene-<id>-<folder>.png with a .json of what it holds; made
//       again as -vN only when the sheet or items changed. Prints each card's size and type for openart_upload_sign.
//   (file-info and upload take several images at once: file-info <f1> <f2> ...; upload <url1> <f1> <url2> <f2> ...)
//   node ui/tools/studio-tool.mjs first-frame <slug> <clip-scene-...mp4>
//       The loop (owner, 2026-12-21): the first frame of take 1's clip (art/videos/<slug>/clips/) as a PNG beside it,
//       <clip>-first.png (or -first-vN when it exists), the last take's landing reference. Prints size and type.
//   node ui/tools/studio-tool.mjs measure-script <slug>
//       Speak the script's current ## Narration on a temporary copy of the storyboard (make_voice.py --measure)
//       and print its length against the video's cap. Writes nothing in the project (Suggest trims checks its cuts).
//   node ui/tools/studio-tool.mjs run-number <niche> <slug>
//       The Epic Paradox: the video's place in the run and its send mode (odd spoken, even caption). Set once, then only read.
import { existsSync, mkdirSync, copyFileSync, writeFileSync, statSync, readFileSync, renameSync } from "node:fs";
import { join, resolve, relative, isAbsolute, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FILE = /^[A-Za-z0-9][\w.-]*\.(png|jpe?g|webp)$/i;
const die = (msg) => { console.error(`ERROR ${msg}`); process.exit(1); };
const inside = (base, p) => { const r = relative(base, p); return r === "" || (!r.startsWith("..") && !isAbsolute(r)); };
const rel = (p) => relative(ROOT, p).split("\\").join("/");

const [cmd, ...rest] = process.argv.slice(2);

function sniff(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") return "png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/** An image under art/: its bytes and content type (refuses anything else). */
function imageFile(file) {
  const p = resolve(ROOT, file ?? "");
  if (!inside(join(ROOT, "art"), p) || !FILE.test(p.split(/[\\/]/).pop())) die(`only .png, .jpg or .webp images under art/: ${file}`);
  if (!existsSync(p) || !statSync(p).isFile()) die(`${rel(p)} not found`);
  const body = readFileSync(p);
  const kind = sniff(body);
  if (!kind) die(`${rel(p)} is not a PNG, JPEG or WebP image`);
  return { body, type: { png: "image/png", jpg: "image/jpeg", webp: "image/webp" }[kind] };
}

/** Download one generated image into dir (under art/); never overwrites. Returns the OK line. */
async function saveImage(dir, name, url) {
  if (!FILE.test(name ?? "")) throw new Error("file name must be letters, digits, - _ . and end in .png, .jpg or .webp");
  let u;
  try { u = new URL(url); } catch { throw new Error("bad URL"); }
  if (u.protocol !== "https:") throw new Error("only https URLs");
  const target = join(dir, name);
  if (!inside(join(ROOT, "art"), target)) throw new Error("path leaves art/");
  if (existsSync(target)) throw new Error(`${rel(target)} already exists; save the new version as -v2 (never overwrite)`);
  const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error(`download failed: ${r.status} ${r.statusText}`);
  const len = Number(r.headers.get("content-length") || 0);
  if (len > 40 * 1024 * 1024) throw new Error("file over 40 MB");
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 40 * 1024 * 1024) throw new Error("file over 40 MB");
  const kind = sniff(buf);
  if (!kind) throw new Error("the download is not a PNG, JPEG or WebP image");
  const ext = name.split(".").pop().toLowerCase().replace("jpeg", "jpg");
  if (ext !== kind) throw new Error(`the image is ${kind.toUpperCase()}, but the name ends in .${ext}; use .${kind}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(target, buf, { flag: "wx" });
  return `OK saved ${rel(target)} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`;
}

if (cmd === "save-image") {
  const ci = rest.indexOf("--character");
  const character = ci >= 0 ? rest.splice(ci, 2)[1] : null;
  const si = rest.indexOf("--sub");
  const sub = si >= 0 ? rest.splice(si, 2)[1] : null;
  // --sub wardrobe alone: the video's combined wardrobe sheet, art/videos/<slug>/wardrobe/ (owner, 2026-12-19)
  // --sub locations alone: the video's location sheets, art/videos/<slug>/locations/ (owner, 2026-12-21)
  if (sub !== null && sub !== "wardrobe" && !(sub === "locations" && character === null)) die("--sub only takes wardrobe (or locations, without --character)");
  const [slug, name, url] = rest;
  if (!SLUG.test(slug ?? "")) die("bad slug");
  if (!FILE.test(name ?? "")) die("file name must be letters, digits, - _ . and end in .png, .jpg or .webp");
  if (character !== null && !SLUG.test(character)) die("bad character name");
  let u;
  try { u = new URL(url); } catch { die("bad URL"); }
  if (u.protocol !== "https:") die("only https URLs");
  const dir = character ? join(ROOT, "art", "characters", character, ...(sub ? [sub] : [])) : join(ROOT, "art", "videos", slug, ...(sub ? [sub] : []));
  const target = join(dir, name);
  if (!inside(join(ROOT, "art"), target)) die("path leaves art/");
  if (existsSync(target)) die(`${rel(target)} already exists; save the new version as -v2 (never overwrite)`);
  const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(120000) });
  if (!r.ok) die(`download failed: ${r.status} ${r.statusText}`);
  const len = Number(r.headers.get("content-length") || 0);
  if (len > 40 * 1024 * 1024) die("file over 40 MB");
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 40 * 1024 * 1024) die("file over 40 MB");
  const kind = sniff(buf);
  if (!kind) die("the download is not a PNG, JPEG or WebP image");
  const ext = name.split(".").pop().toLowerCase().replace("jpeg", "jpg");
  if (ext !== kind) die(`the image is ${kind.toUpperCase()}, but the name ends in .${ext}; use .${kind}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(target, buf, { flag: "wx" });
  console.log(`OK saved ${rel(target)} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
} else if (cmd === "copy-art") {
  const [slug, ...files] = rest;
  if (!SLUG.test(slug ?? "")) die("bad slug");
  if (!files.length) die("name the paintings to copy");
  const from = join(ROOT, "art", "videos", slug);
  const to = join(ROOT, "renderer", "public", "assets", slug);
  mkdirSync(to, { recursive: true });
  for (const f of files) {
    const name = f.split(/[\\/]/).pop();
    if (!FILE.test(name)) die(`bad file name: ${f}`);
    const src = join(from, name), dst = join(to, name);
    if (!existsSync(src) || !statSync(src).isFile()) die(`${rel(src)} not found`);
    if (existsSync(dst)) { console.log(`WARN  ${rel(dst)} already exists; kept as is`); continue; }
    copyFileSync(src, dst);
    console.log(`OK copied ${rel(src)} -> ${rel(dst)}`);
  }
} else if (cmd === "name-items") {
  const [character, cutDir, ...pairs] = rest;
  if (!SLUG.test(character ?? "")) die("bad character name");
  if (!/^cut-v\d+$/.test(cutDir ?? "")) die("cut folder must be cut-vN");
  if (!pairs.length) die("name at least one piece: 01=<item-id>");
  const base = join(ROOT, "art", "characters", character, "wardrobe");
  const items = join(base, "items");
  mkdirSync(items, { recursive: true });
  for (const p of pairs) {
    const m = p.match(/^(\d{2})=([a-z0-9]+(?:-[a-z0-9]+)*)$/);
    if (!m) die(`bad pair: ${p} (use 01=item-id)`);
    const src = join(base, cutDir, `item-${m[1]}.png`), dst = join(items, `${m[2]}.png`);
    if (!existsSync(src)) die(`${rel(src)} not found`);
    if (existsSync(dst)) {
      mkdirSync(join(items, "old"), { recursive: true });
      let old = join(items, "old", `${m[2]}.png`);
      if (existsSync(old)) old = join(items, "old", `${m[2]}-${new Date().toISOString().replace(/[:.]/g, "-")}.png`);
      renameSync(dst, old);
      console.log(`OK moved the earlier ${m[2]}.png to ${rel(old)}`);
    }
    copyFileSync(src, dst);
    console.log(`OK ${rel(src)} -> ${rel(dst)}`);
  }
} else if (cmd === "wait") {
  const s = Number(rest[0]);
  if (!Number.isFinite(s) || s < 5 || s > 110) die("wait 5 to 110 seconds");
  await new Promise((r) => setTimeout(r, s * 1000));
  console.log(`OK waited ${s} s`);
} else if (cmd === "plan-update") {
  // After a repaint or edit changed what a painting shows (owner, 2026-11-29): bring its storyboard plan in line.
  // Only brief, figures, wear, setting and animate of that plan id change, in every scene that shows it; never the
  // narration, title, caption, id, clip flag or the filled-in picture. A backup is kept; validate-storyboard runs
  // and the change is undone if it fails. The storyboard approval then no longer matches: the owner approves again.
  const [slug, id, specFile] = rest;
  if (!SLUG.test(slug ?? "")) die("bad slug");
  if (!/^[0-9]+-[a-z0-9-]+$/.test(id ?? "")) die("bad plan id (like 8-remember)");
  const specPath = resolve(ROOT, specFile ?? "");
  if (!inside(join(ROOT, "art", "videos", slug, "edits"), specPath) || !/\.json$/i.test(specPath)) die(`the spec must be a .json file in art/videos/${slug}/edits/`);
  if (!existsSync(specPath)) die(`${rel(specPath)} not found`);
  let spec;
  try { spec = JSON.parse(readFileSync(specPath, "utf8")); } catch (e) { die(`spec is not valid JSON: ${e.message}`); }
  const FIELDS = ["brief", "figures", "wear", "setting", "animate", "bridge", "transition", "handover", "handoverReason"];
  const extra = Object.keys(spec).filter((k) => !FIELDS.includes(k) && k !== "reason");
  if (extra.length) die(`only ${FIELDS.join(", ")} (and a "reason" note) can change; not: ${extra.join(", ")}`);
  if (typeof spec.reason !== "string" || spec.reason.length < 10) die('add a "reason": what changed in the painting (e.g. "repainted as the battle, owner 2026-11-29")');
  if ("brief" in spec && (typeof spec.brief !== "string" || spec.brief.length < 10)) die("brief: a sentence or more");
  if ("animate" in spec && (typeof spec.animate !== "string" || spec.animate.length > 400)) die("animate: text under 400 characters");
  // the bridge (owner, 2026-12-15): when a repaint no longer shows the match, the bridge changes with it
  if ("bridge" in spec && (typeof spec.bridge !== "object" || !["face", "swing", "element", "cloth", "shape"].includes(spec.bridge?.kind)
    || [spec.bridge.from, spec.bridge.to].some((x) => typeof x !== "string" || x.length < 3 || x.length > 160)
    || Object.keys(spec.bridge).some((k) => !["kind", "from", "to"].includes(k)))) die("bridge: { kind: face|swing|element|cloth|shape, from, to } (3-160 characters each)");
  // the transition (owner, 2026-12-21: hard cuts off in every niche, so a "cut" painting gets a bridged hand-over);
  // "loop" stays the last painting's alone, and validate-storyboard checks the rest
  if ("transition" in spec && !["push-eye", "pull-out", "doorway", "match-cut", "cut"].includes(spec.transition)) die("transition: push-eye|pull-out|doorway|match-cut|cut (loop belongs to the last painting only)");
  if ("figures" in spec && (!Array.isArray(spec.figures) || !spec.figures.length || spec.figures.some((f) => typeof f !== "string"))) die("figures: a list of names, main character first");
  if ("wear" in spec && (typeof spec.wear !== "object" || Array.isArray(spec.wear) || Object.values(spec.wear).some((v) => !Array.isArray(v)))) die("wear: { figure: [item ids] }");
  const sbFile = join(ROOT, "storyboards", `${slug}.storyboard.json`);
  if (!existsSync(sbFile)) die(`storyboards/${slug}.storyboard.json not found`);
  const before = readFileSync(sbFile, "utf8");
  const sb = JSON.parse(before);
  const scenes = (sb.scenes ?? []).filter((s) => s.visual?.plan?.id === id);
  if (!scenes.length) die(`no scene shows plan ${id}`);
  const figs = spec.figures ?? scenes[0].visual.plan.figures ?? [];
  if (spec.wear && Object.keys(spec.wear).some((f) => !figs.includes(f))) die("wear names a figure that is not in figures");
  for (const s of scenes) {
    for (const k of FIELDS) if (k in spec) s.visual.plan[k] = spec[k];
    // wear must name only figures still in the painting
    if (s.visual.plan.wear) for (const f of Object.keys(s.visual.plan.wear)) if (!figs.includes(f)) delete s.visual.plan.wear[f];
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const bdir = join(ROOT, "ui", "state", "backups", "storyboards", `${slug}.storyboard.json`);
  mkdirSync(bdir, { recursive: true });
  writeFileSync(join(bdir, stamp), before);
  writeFileSync(sbFile, JSON.stringify(sb, null, 2) + "\n");
  const { spawnSync } = await import("node:child_process");
  const planMode = scenes.some((s) => !s.visual.src) ? ["--plan"] : [];
  const v = spawnSync(process.execPath, ["scripts/validate-storyboard.mjs", `storyboards/${slug}.storyboard.json`, ...planMode], { cwd: ROOT, encoding: "utf8" });
  if (v.status !== 0) {
    writeFileSync(sbFile, before);
    die(`validate-storyboard failed, nothing changed:\n${(v.stdout + v.stderr).trim().split("\n").slice(-12).join("\n")}`);
  }
  console.log(`OK plan ${id} updated in ${scenes.length} scene(s) (${scenes.map((s) => s.id).join(", ")}): ${FIELDS.filter((k) => k in spec).join(", ")}. Backup: ui/state/backups/storyboards/${slug}.storyboard.json/${stamp}. The storyboard approval no longer matches: the owner approves the plan again in Studio.`);
} else if (cmd === "upload" || cmd === "file-info") {
  // images under art/ (kit cards, paintings, character sheets) that OpenArt needs as references or start frames.
  // Several at once (owner, 2026-12-21: fewer steps per art run): file-info <f1> <f2> ...; upload <url1> <f1> <url2> <f2> ...
  const pairs = cmd === "upload" ? [] : rest.map((f) => [null, f]);
  if (cmd === "upload") {
    if (!rest.length || rest.length % 2) die("upload <signed-url> <file> [<signed-url> <file> ...]");
    for (let i = 0; i < rest.length; i += 2) pairs.push([rest[i], rest[i + 1]]);
  }
  if (!pairs.length) die("name the image(s)");
  for (const [url, file] of pairs) {
    const { body, type } = imageFile(file);
    const p = resolve(ROOT, file);
    if (cmd === "file-info") {
      console.log(`${rel(p)}: size ${body.length} bytes, contentType ${type}, filename ${p.split(/[\\/]/).pop()}`);
      continue;
    }
    let u;
    try { u = new URL(url); } catch { die(`bad URL for ${file}`); }
    if (u.protocol !== "https:") die("only https URLs");
    const r = await fetch(u, { method: "PUT", body, headers: { "Content-Type": type }, signal: AbortSignal.timeout(120000) });
    if (!r.ok) die(`upload of ${rel(p)} failed: ${r.status} ${r.statusText}`);
    console.log(`OK uploaded ${rel(p)} (${body.length} bytes, ${type}); now confirm it with openart_upload_metadata_get`);
  }
} else if (cmd === "save-images") {
  // several generated images in one step (owner, 2026-12-21): save-images <slug> <name.png>=<https-url> ...
  const [slug, ...pairs] = rest;
  if (!SLUG.test(slug ?? "")) die("bad slug");
  if (!pairs.length) die("save-images <slug> <name.png>=<https-url> [...]");
  let failed = 0;
  for (const p of pairs) {
    const i = p.indexOf("=");
    if (i < 1) { console.error(`ERROR bad pair ${p} (use name.png=https://...)`); failed++; continue; }
    try { console.log(await saveImage(join(ROOT, "art", "videos", slug), p.slice(0, i), p.slice(i + 1))); }
    catch (e) { console.error(`ERROR ${p.slice(0, i)}: ${e.message}`); failed++; }
  }
  if (failed) process.exit(1);
} else if (cmd === "kit-cards") {
  // every kit card the named planned paintings need, in one step (owner, 2026-12-21), then their sizes for
  // openart_upload_sign. A card is made again (next -vN) only when its sheet or items changed; it never overwrites.
  const dry = rest.includes("--dry-run");
  const [slug, ...ids] = rest.filter((a) => a !== "--dry-run");
  if (!SLUG.test(slug ?? "")) die("bad slug");
  const { characterFolder } = await import("../../scripts/lib.mjs");
  const { readdirSync } = await import("node:fs");
  const { spawnSync } = await import("node:child_process");
  const sbFile = join(ROOT, "storyboards", `${slug}.storyboard.json`);
  if (!existsSync(sbFile)) die(`no storyboard for ${slug}`);
  const plans = new Map();
  for (const s of JSON.parse(readFileSync(sbFile, "utf8")).scenes ?? []) {
    const pl = s.visual?.plan;
    if (pl?.id && !plans.has(pl.id)) plans.set(pl.id, pl);
  }
  const want = ids.length ? ids : [...plans.keys()];
  const unknown = want.filter((id) => !plans.has(id));
  if (unknown.length) die(`not in the plan: ${unknown.join(", ")}`);
  const kits = join(ROOT, "art", "videos", slug, "kits");
  mkdirSync(kits, { recursive: true });
  const ver = (f) => Number(f.match(/-v(\d+)\.png$/)?.[1] ?? 1);
  // a card with the same sheet and items serves every painting that needs it: made and uploaded once
  const same = new Map();
  for (const f of readdirSync(kits).filter((f) => f.endsWith(".json"))) {
    const png = f.replace(/\.json$/, ".png");
    if (existsSync(join(kits, png))) same.set(readFileSync(join(kits, f), "utf8").trim(), png);
  }
  for (const id of want) {
    for (const [figure, items] of Object.entries(plans.get(id).wear ?? {})) {
      if (!items?.length) continue;
      const folder = characterFolder(figure);
      const cdir = join(ROOT, "art", "characters", folder);
      const sheet = existsSync(cdir) ? readdirSync(cdir).filter((f) => /-sheet-v\d+\.png$/.test(f)).sort((a, b) => ver(a) - ver(b)).pop() : null;
      if (!sheet) { console.log(`NO SHEET ${id} ${figure}: no character sheet in art/characters/${folder}/ (describe them fully in the prompt)`); continue; }
      const spec = { sheet: `art/characters/${folder}/${sheet}`, items };
      const key = JSON.stringify(spec, null, 2);
      if (same.has(key)) {
        if (dry && !existsSync(join(kits, same.get(key)))) { console.log(`WOULD SHARE ${id} ${figure}: art/videos/${slug}/kits/${same.get(key)}`); continue; }
        const { body, type } = imageFile(`art/videos/${slug}/kits/${same.get(key)}`);
        console.log(`SAME ${id} ${figure}: art/videos/${slug}/kits/${same.get(key)}: size ${body.length} bytes, contentType ${type} (the same card as another painting: upload it once, use its reference for both)`);
        continue;
      }
      const stem = `scene-${id}-${folder}`;
      const versions = readdirSync(kits).filter((f) => f === `${stem}.png` || new RegExp(`^${stem}-v\\d+\\.png$`).test(f)).sort((a, b) => ver(a) - ver(b));
      const last = versions.at(-1);
      const lastSpec = last && existsSync(join(kits, last.replace(/\.png$/, ".json"))) ? JSON.parse(readFileSync(join(kits, last.replace(/\.png$/, ".json")), "utf8")) : null;
      let card = last;
      // a card made before its .json existed is kept as it is (it was built from this plan)
      if (!last || (lastSpec && JSON.stringify(lastSpec) !== JSON.stringify(spec))) {
        card = last ? `${stem}-v${ver(last) + 1}.png` : `${stem}.png`;
        if (dry) { console.log(`WOULD MAKE ${id} ${figure}: art/videos/${slug}/kits/${card} (sheet ${spec.sheet}; items ${items.join(", ")})`); same.set(key, card); continue; }
        const py = join(ROOT, ".venv", "Scripts", "python.exe");
        const r = spawnSync(py, ["-I", join(ROOT, "ui", "tools", "kit_card.py"), join(kits, card), join(ROOT, spec.sheet), ...items, "--character", folder], { cwd: ROOT, encoding: "utf8" });
        if (r.status !== 0) die(`kit card ${card}: ${(r.stderr || r.stdout).trim().split(/\r?\n/).slice(-3).join(" ")}`);
        writeFileSync(join(kits, card.replace(/\.png$/, ".json")), JSON.stringify(spec, null, 2) + "\n", { flag: "wx" });
      }
      same.set(key, card);
      const { body, type } = imageFile(`art/videos/${slug}/kits/${card}`);
      console.log(`${card === last ? "KEPT" : "MADE"} ${id} ${figure}: art/videos/${slug}/kits/${card}: size ${body.length} bytes, contentType ${type} (sheet ${spec.sheet}; items ${items.join(", ")})`);
    }
  }
} else if (cmd === "first-frame") {
  const [slug, clip] = rest;
  if (!SLUG.test(slug ?? "")) die("bad slug");
  if (!/^clip-[\w.-]+\.mp4$/i.test(clip ?? "")) die("give the clip's file name in art/videos/<slug>/clips/ (clip-scene-....mp4)");
  const dir = join(ROOT, "art", "videos", slug, "clips");
  const src = join(dir, clip);
  if (!existsSync(src)) die(`${rel(src)} not found`);
  const { readdirSync } = await import("node:fs");
  const { spawnSync } = await import("node:child_process");
  const rem = join(ROOT, "renderer", "node_modules", "@remotion");
  const comp = existsSync(rem) ? readdirSync(rem).find((d) => d.startsWith("compositor-")) : null;
  const ffmpeg = comp && [join(rem, comp, "ffmpeg.exe"), join(rem, comp, "ffmpeg")].find(existsSync);
  if (!ffmpeg) die("Remotion's ffmpeg not found (renderer/node_modules)");
  const stem = clip.replace(/\.mp4$/i, "");
  let out = join(dir, `${stem}-first.png`);
  for (let i = 2; existsSync(out); i++) out = join(dir, `${stem}-first-v${i}.png`);
  const r = spawnSync(ffmpeg, ["-v", "error", "-i", src, "-frames:v", "1", out], { encoding: "utf8" });
  if (r.status !== 0 || !existsSync(out)) die(`ffmpeg could not read the first frame: ${(r.stderr ?? "").trim().slice(0, 200)}`);
  console.log(`OK ${rel(out)} ${statSync(out).size} bytes image/png (take 1's first frame: the loop take's landing reference)`);
} else if (cmd === "measure-script") {
  // Speak the script's current ## Narration (one paragraph per narrated scene of the storyboard) and print its
  // length against the video's cap. Works on a temporary copy: storyboards/<slug>.length.json and the storyboard
  // are never touched, so Studio's own measurement stays the one art checks.
  const [slug] = rest;
  if (!SLUG.test(slug ?? "")) die("bad slug");
  const { parseScript, loadNiche, videoFormat, retentionOf, lengthCapSec, notesKeys } = await import("../../scripts/lib.mjs");
  const { readdirSync, rmSync, mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { spawnSync } = await import("node:child_process");
  const niche = readdirSync(join(ROOT, "ideas")).find((n) => existsSync(join(ROOT, "ideas", n, `${slug}.script.md`)));
  if (!niche) die(`no script for ${slug} in ideas/<niche>/`);
  const sbPath = join(ROOT, "storyboards", `${slug}.storyboard.json`);
  if (!existsSync(sbPath)) die(`no storyboard for ${slug} yet (the length is measured on its scenes and pauses)`);
  const p = parseScript(join(ROOT, "ideas", niche, `${slug}.script.md`));
  const sb = JSON.parse(readFileSync(sbPath, "utf8"));
  const narrated = sb.scenes.filter((s) => !s.clip);
  if (!narrated.length || !p.beats.length) die("no narration to measure");
  // paragraph i goes into narrated scene i; extra paragraphs reuse the last scene's settings, extra scenes are dropped
  const fresh = p.beats.map((text, i) => ({ ...(narrated[i] ?? { ...narrated.at(-1), id: `${narrated.at(-1).id}-x${i}` }), narration: text }));
  let k = 0;
  sb.scenes = sb.scenes.flatMap((s) => (s.clip ? [s] : k < fresh.length ? [fresh[k++]] : [])).concat(fresh.slice(k));
  const trial = `zz-measure-${slug}`;
  sb.meta.slug = trial;
  const tmp = mkdtempSync(join(tmpdir(), "studio-measure-"));
  const out = join(ROOT, "storyboards", `${trial}.length.json`);
  try {
    writeFileSync(join(tmp, "trial.json"), JSON.stringify(sb, null, 2));
    const py = join(ROOT, ".venv", "Scripts", "python.exe");
    const r = spawnSync(py, [join(ROOT, "scripts", "voice", "make_voice.py"), join(tmp, "trial.json"), "--measure"], { cwd: ROOT, encoding: "utf8", timeout: 300000 });
    if (r.status !== 0 || !existsSync(out)) die(`measuring failed: ${(r.stderr || r.stdout || "").trim().split(/\r?\n/).slice(-3).join(" ")}`);
    const m = JSON.parse(readFileSync(out, "utf8"));
    const lc = loadNiche(niche);
    const R = lc.cfg ? retentionOf(videoFormat(lc.cfg.format, slug)) : null;
    const long = notesKeys(p.notes).long;
    const cap = R ? lengthCapSec(R, long) : null;
    const verdict = cap == null ? "no cap for this video" : m.seconds <= cap ? `fits the ${cap} s cap` : `over the ${cap} s cap by ${(m.seconds - cap).toFixed(1)} s`;
    console.log(`Script ${slug}: ${m.seconds.toFixed(1)} s, ${m.words} words, ${p.beats.length} paragraphs (${narrated.length} narrated scenes in the storyboard): ${verdict}${R ? `; target ${long ? `long cut ${R.longCut?.maxSec}` : R.targetSec} s` : ""}`);
  } finally {
    rmSync(out, { force: true });
    rmSync(tmp, { recursive: true, force: true });
  }
} else if (cmd === "run-number") {
  const [niche, slug] = rest;
  if (!SLUG.test(niche ?? "") || !SLUG.test(slug ?? "")) die("run-number needs a niche and a slug");
  if (!existsSync(join(ROOT, "niches", niche, "config.json"))) die(`no niche "${niche}"`);
  if (![`${slug}.md`, `${slug}.sources.md`].some((f) => existsSync(join(ROOT, "ideas", niche, f)))) die(`no idea or fact sheet for "${slug}" in ${niche}`);
  const { assignRun } = await import("../server/channel.mjs");
  const r = assignRun(niche, slug);
  console.log(r ? `Video ${r.run} of the run. Send mode: ${r.sendMode}` : `${niche} has no run numbers`);
} else {
  console.error("Usage:\n  node ui/tools/studio-tool.mjs run-number <niche> <slug>\n  node ui/tools/studio-tool.mjs measure-script <slug>\n  node ui/tools/studio-tool.mjs save-image <slug> <name.png> <https-url> [--character <name>]\n  node ui/tools/studio-tool.mjs copy-art <slug> <file> [...]\n  node ui/tools/studio-tool.mjs name-items <character> <cut-vN> 01=<item-id> [...]\n  node ui/tools/studio-tool.mjs wait <seconds>\n  node ui/tools/studio-tool.mjs file-info <art/.../image.png>\n  node ui/tools/studio-tool.mjs upload <signed-url> <art/.../image.png> [...]\n  node ui/tools/studio-tool.mjs save-images <slug> <name.png>=<https-url> [...]\n  node ui/tools/studio-tool.mjs kit-cards <slug> [<plan id> ...]");
  process.exit(1);
}
