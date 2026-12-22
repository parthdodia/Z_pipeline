// One-off wardrobe items (owner, 2026-12-21): the Art card's "Wardrobe sheet for this video" table gives each item still
// to make a complete prompt the owner can generate on their own (one item per image), and an upload for the result.
// The upload is saved in art/videos/<slug>/wardrobe/uploads/, cut out of its background with ui/tools/cut_wardrobe.py
// into the next cut-vN, and filed with ui/tools/wardrobe_library.mjs file, exactly like a piece of the combined sheet:
// a library item joins art/wardrobes/ marked review "new" (reviewed at gate 2), a signature item goes to its character.
// Nothing is overwritten; every step refuses rather than replace a file.
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT } from "../../scripts/lib.mjs";
import { HttpError, assertSlug } from "./security.mjs";
import { listNiches, planStatus } from "./files.mjs";

const MAX_BYTES = 40 * 1024 * 1024;

// ---------- the upload ----------
async function readRaw(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BYTES) throw new HttpError(413, "image over 40 MB");
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}
function sniff(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}
/** A PNG's width x height from its header (the cut pieces are PNGs). */
function pngArea(file) {
  const b = readFileSync(file);
  return b.readUInt32BE(16) * b.readUInt32BE(20);
}
const nextVersion = (dir, re) => {
  if (!existsSync(dir)) return 1;
  let n = 0;
  for (const f of readdirSync(dir)) { const m = f.match(re); if (m) n = Math.max(n, Number(m[1])); }
  return n + 1;
};

/**
 * Save, cut and file one uploaded item. label = the item's label on the Art card ("<mythology>/<id>" for a library item,
 * "<character>:<id>" for a signature item). Returns { filed, upload, cut, pieces, used }.
 */
export async function wardrobeUpload(n, slug, label, req) {
  if (!listNiches().includes(n)) throw new HttpError(404, "no such niche");
  assertSlug(slug);
  const plan = planStatus(slug);
  const vw = plan?.videoWardrobe;
  if (!vw) throw new HttpError(409, "This video's plan has no combined wardrobe sheet (wardrobe.make).");
  const m = vw.items.find((x) => x.label === label);
  if (!m) throw new HttpError(404, `${label} is not on this video's wardrobe list`);
  if (m.filed) throw new HttpError(409, `${label} is already filed`);
  const buf = await readRaw(req);
  const kind = sniff(buf);
  if (!kind) throw new HttpError(400, "The file is not a PNG, JPEG or WebP image.");

  const base = join(ROOT, "art", "videos", slug, "wardrobe");
  const upDir = join(base, "uploads");
  mkdirSync(upDir, { recursive: true });
  const id = label.split(/[/:]/).pop();
  const v = nextVersion(upDir, new RegExp(`^${id}-v(\\d+)\\.(png|jpg|webp)$`));
  const upName = `${id}-v${v}.${kind}`;
  writeFileSync(join(upDir, upName), buf, { flag: "wx" });

  const cutN = nextVersion(base, /^cut-v(\d+)$/);
  const cut = `cut-v${cutN}`;
  const py = join(ROOT, ".venv", "Scripts", "python.exe");
  const r = spawnSync(existsSync(py) ? py : "python", [join(ROOT, "ui", "tools", "cut_wardrobe.py"), join(upDir, upName), join(base, cut)], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new HttpError(422, `Saved ${upName}, but cutting it out failed: ${(r.stderr || r.stdout || "").trim().split("\n").pop()}`);
  const pieces = existsSync(join(base, cut)) ? readdirSync(join(base, cut)).filter((f) => /^item-\d{2}\.png$/.test(f)).sort() : [];
  const want = m.pair ? 2 : 1;
  if (pieces.length < want) throw new HttpError(422, `Saved ${upName}, but the cut found ${pieces.length} piece${pieces.length === 1 ? "" : "s"} (expected ${want}). Use a plain light background with the item${m.pair ? "s" : ""} clear of the edges${m.pair ? " and a gap between the two" : ""}.`);
  // more shapes than expected (a stray speck or a shadow): keep the largest, in the cut's own order
  const ranked = pieces.map((f) => ({ f, a: pngArea(join(base, cut, f)) })).sort((x, y) => y.a - x.a).slice(0, want);
  // a pair is two pieces of about the same size, not one item and a speck
  if (want === 2 && ranked[1].a < ranked[0].a * 0.25) throw new HttpError(422, `Saved ${upName}, but the cut found one large piece and only small specks: a pair needs both pieces, side by side with a gap.`);
  const used = ranked.map((x) => x.f).sort();
  const nums = used.map((f) => f.match(/item-(\d{2})/)[1]);
  const piece = `${nums.join("+")}=${label}`;
  const fr = spawnSync(process.execPath, [join(ROOT, "ui", "tools", "wardrobe_library.mjs"), "file", slug, cut, piece], { cwd: ROOT, encoding: "utf8" });
  if (fr.status !== 0) throw new HttpError(422, `Saved and cut ${upName} (${cut}), but filing failed: ${(fr.stderr || fr.stdout || "").trim().split("\n").pop()}`);
  return {
    filed: label, upload: `art/videos/${slug}/wardrobe/uploads/${upName}`, cut: `art/videos/${slug}/wardrobe/${cut}`,
    pieces: pieces.length, used, note: (fr.stdout || "").trim().split("\n").pop(),
  };
}

/**
 * Save, cut and file a whole sheet the owner generated from the combined prompt (owner, 2026-12-22). The items were asked
 * for in a fixed grid (itemPrompt.mjs sheetPrompt), so each piece is matched to its item by where it lies: its row from
 * its height on the sheet, then, within the row, the pieces split into the row's items at the widest gaps. A row whose
 * shapes don't add up is not filed (nothing is guessed); its items stay "to make" and the next prompt lists only them.
 * key = the item labels the prompt was built from, joined with "|": refused if the list changed since.
 */
export async function wardrobeSheetUpload(n, slug, key, req) {
  if (!listNiches().includes(n)) throw new HttpError(404, "no such niche");
  assertSlug(slug);
  const sheet = planStatus(slug)?.videoWardrobe?.sheet;
  if (!sheet) throw new HttpError(409, "Nothing on this video's wardrobe list is left to make.");
  if (key !== sheet.items.map((m) => m.label).join("|")) throw new HttpError(409, "The list of items to make changed since you copied the prompt: copy the prompt again and generate a new sheet.");
  const buf = await readRaw(req);
  const kind = sniff(buf);
  if (!kind) throw new HttpError(400, "The file is not a PNG, JPEG or WebP image.");

  const base = join(ROOT, "art", "videos", slug, "wardrobe");
  const upDir = join(base, "uploads");
  mkdirSync(upDir, { recursive: true });
  const upName = `sheet-v${nextVersion(upDir, /^sheet-v(\d+)\.(png|jpg|webp)$/)}.${kind}`;
  writeFileSync(join(upDir, upName), buf, { flag: "wx" });
  const cut = `cut-v${nextVersion(base, /^cut-v(\d+)$/)}`;
  const py = join(ROOT, ".venv", "Scripts", "python.exe");
  const r = spawnSync(existsSync(py) ? py : "python", [join(ROOT, "ui", "tools", "cut_wardrobe.py"), join(upDir, upName), join(base, cut)], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new HttpError(422, `Saved ${upName}, but cutting it out failed: ${(r.stderr || r.stdout || "").trim().split("\n").pop()}`);
  const out = r.stdout || "";
  const { filed, missing, notes, stray } = matchSheet(out, sheet);
  if (filed === null) throw new HttpError(422, `Saved ${upName}, but the cut found no items. Use a plain light background with the items clear of each other.`);
  if (!filed.length) throw new HttpError(422, `Saved and cut ${upName} (${cut}), but no item could be matched to its place: ${missing.map((m) => `${m.label} (${m.why})`).join("; ")}. Generate the sheet again with the items in the grid the prompt asks for.`);
  const args = filed.map((f) => `${f.nums.join("+")}=${f.label}`);
  const fr = spawnSync(process.execPath, [join(ROOT, "ui", "tools", "wardrobe_library.mjs"), "file", slug, cut, ...args], { cwd: ROOT, encoding: "utf8" });
  if (fr.status !== 0) throw new HttpError(422, `Saved and cut ${upName} (${cut}), but filing failed: ${(fr.stderr || fr.stdout || "").trim().split("\n").pop()}`);
  return {
    upload: `art/videos/${slug}/wardrobe/uploads/${upName}`, cut: `art/videos/${slug}/wardrobe/${cut}`,
    contact: `art/videos/${slug}/wardrobe/${cut}/items-contact.jpg`,
    filed: filed.map((f) => ({ label: f.label, pieces: f.nums.map((x) => `item-${x}.png`) })), missing, notes, specks: stray,
  };
}

/** Match the pieces cut_wardrobe.py printed (out) to the sheet's items by their place in its grid. */
export function matchSheet(out, sheet) {
  const [W, H] = (out.match(/^SHEET (\d+)x(\d+)/m) ?? []).slice(1).map(Number);
  const found = [...out.matchAll(/^OK item-(\d{2})\.png\s+(\d+)x(\d+) at \((\d+), (\d+)\)/gm)].map((m) => {
    const [w, h, x, y] = m.slice(2).map(Number);
    return { num: m[1], w, h, x, y, a: w * h, cx: x + w / 2, cy: y + h / 2 };
  });
  if (!W || !found.length) return { filed: null, missing: [], stray: 0 };
  // specks (a stray mark, a crumb of shadow) are far smaller than any item
  const biggest = Math.max(...found.map((p) => p.a));
  const pieces = found.filter((p) => p.a >= biggest * 0.015);

  const { cols, rows } = sheet;
  const items = sheet.items;
  const filed = [], missing = [], notes = [];
  for (let row = 0; row < rows; row++) {
    const want = items.slice(row * cols, row * cols + cols);
    const inRow = pieces.filter((p) => Math.min(rows - 1, Math.floor((p.cy / H) * rows)) === row).sort((a, b) => a.cx - b.cx);
    const need = want.reduce((s, m) => s + (m.pair ? 2 : 1), 0);
    let groups;
    if (inRow.length === need) {
      // exactly the shapes expected: take them in order
      groups = []; let i = 0;
      for (const m of want) { groups.push(inRow.slice(i, i + (m.pair ? 2 : 1))); i += m.pair ? 2 : 1; }
    } else if (inRow.length >= want.length) {
      // extra shapes (an item in two parts): split the row at its widest gaps, one group per item
      const gaps = inRow.slice(1).map((p, i) => ({ i, g: p.x - (inRow[i].x + inRow[i].w) })).sort((a, b) => b.g - a.g).slice(0, want.length - 1).map((g) => g.i).sort((a, b) => a - b);
      groups = []; let s = 0;
      for (const g of gaps) { groups.push(inRow.slice(s, g + 1)); s = g + 1; }
      groups.push(inRow.slice(s));
    } else {
      for (const m of want) missing.push({ label: m.label, why: `row ${row + 1} has ${inRow.length} shape${inRow.length === 1 ? "" : "s"} for ${want.length} item${want.length === 1 ? "" : "s"}` });
      continue;
    }
    want.forEach((m, k) => {
      const g = [...(groups[k] ?? [])].sort((a, b) => b.a - a.a);
      const take = m.pair ? 2 : 1;
      if (g.length < take || (take === 2 && g[1].a < g[0].a * 0.25)) { missing.push({ label: m.label, why: m.pair ? "the pair's second piece wasn't found" : "not found in its cell" }); return; }
      if (g.length > take) notes.push(`${m.label}: the cut found it in ${g.length} parts and kept the largest${take === 2 ? " two" : ""}; check it`);
      filed.push({ label: m.label, nums: g.slice(0, take).map((p) => p.num).sort() });
    });
  }
  return { filed, missing, notes, stray: found.length - pieces.length };
}
