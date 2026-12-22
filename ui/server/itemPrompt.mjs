// The one-item prompt for a wardrobe item still to make (owner, 2026-12-21; ui/server/wardrobeUpload.mjs has the upload).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../scripts/lib.mjs";

/** The STYLE block from art/prompt-templates.md, with the item sheets' lighting sentence. */
function styleBlock() {
  try {
    const md = readFileSync(join(ROOT, "art", "prompt-templates.md"), "utf8").replace(/\r\n/g, "\n");
    const sec = md.split(/^## STYLE block[^\n]*\n/m)[1] ?? "";
    const quote = (sec.match(/(?:^>.*\n?)+/m)?.[0] ?? "").split("\n").map((l) => l.replace(/^>\s?/, "")).join(" ").replace(/\s+/g, " ").trim();
    if (!quote.startsWith("STYLE:")) return null;
    return quote.replace(/Warm golden key light and soft cool violet-indigo shadow planes\.$/,
      "Lighting: a warm golden key light from the upper left and soft cool violet-indigo shadow planes.");
  } catch { return null; }
}
const LONG = /\b(spear|lance|staff|bow|trident|banner|pole|javelin|sword|mace|club|goad|whip)\b/i;
const GARMENT = /\b(dhoti|wrap|robe|cloth|sari|saree|shawl|cloak|tunic|skirt|kilt|garment|dress|mantle|scarf|sash|upper-cloth)\b/i;

/** A complete one-item prompt for a make entry (text2image, about 20 credits, like a sheet). */
export function itemPrompt(m, wornBy, mythology) {
  const desc = String(m.description ?? "").trim().replace(/\.$/, "");
  const long = LONG.test(`${m.ref} ${desc}`) && m.folder === "weapons";
  const garment = m.folder === "clothing" || GARMENT.test(`${m.ref}`);
  const style = styleBlock() ?? "STYLE: angular, planar-shaded 2D design with flat hard-edged planes, 2 to 3 tones per surface, visible dry-brush texture, no outlines; a warm golden key light from the upper left and soft cool violet-indigo shadow planes.";
  return [
    `A costume and prop design image from a stylized 2D animated feature film${mythology ? ` set in ${mythology}` : ""}: ${m.pair ? "one matching pair of items" : "one single item"} for ${wornBy || "a character"}, with no person, no body, no face, no head, no hands, no mannequin and no dress form: only the item itself.`,
    `THE ITEM: ${desc}.${m.pair ? " Both pieces side by side with a wide empty gap between them, nothing touching." : ""}${garment ? " Shown full length from the front as if worn by an invisible figure, hollow inside." : " Shown whole from the front."}`,
    `Centred, at a size that fills about two thirds of the frame, with wide empty margins of plain background on every side; nothing cut off by the edge, nothing else in the image.`,
    style,
    `BACKGROUND: a plain, flat, warm light-grey parchment background, completely empty around the item, no cast shadow, no table, no floor, no scenery.`,
    `${long ? "Horizontal 16:9 image (the item laid horizontally)" : "Square 1:1 image"}. Not a 3D render, not photorealistic, not low-poly. No text, no labels, no numbers, no arrows, no border, no watermark.`,
  ].join("\n\n");
}


/** The grid a combined sheet of n items is laid out in: columns, rows and the image's aspect ratio. */
export function sheetGrid(n) {
  const cols = n <= 4 ? n : n <= 6 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const want = cols / rows;
  const RATIOS = [["16:9", 16 / 9], ["3:2", 1.5], ["4:3", 4 / 3], ["1:1", 1], ["3:4", 0.75], ["2:3", 2 / 3]];
  const aspect = RATIOS.reduce((b, r) => (Math.abs(Math.log(r[1] / want)) < Math.abs(Math.log(b[1] / want)) ? r : b))[0];
  return { cols, rows, aspect };
}

/**
 * One prompt for every item still to make, on one sheet the owner generates and uploads (owner, 2026-12-22). The items
 * sit in a fixed grid in reading order, so the upload (wardrobeUpload.mjs wardrobeSheetUpload) knows which piece is which
 * by where it lies. items: [{ ...make entry, wornBy }].
 */
export function sheetPrompt(items, mythology) {
  const n = items.length;
  if (!n) return null;
  const { cols, rows, aspect } = sheetGrid(n);
  const last = n - cols * (rows - 1);
  const style = styleBlock() ?? "STYLE: angular, planar-shaded 2D design with flat hard-edged planes, 2 to 3 tones per surface, visible dry-brush texture, no outlines; a warm golden key light from the upper left and soft cool violet-indigo shadow planes.";
  const where = (i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const inRow = r === rows - 1 ? last : cols;
    const col = inRow === 1 ? "alone" : c === 0 ? "left" : c === inRow - 1 ? "right" : inRow === 3 ? "middle" : `${c + 1}${["st", "nd", "rd"][c] ?? "th"} from the left`;
    return rows === 1 ? (col === "alone" ? "the only cell" : col) : `row ${r + 1}, ${col}`;
  };
  const lines = items.map((m, i) => {
    const desc = String(m.description ?? "").trim().replace(/\.$/, "");
    const long = LONG.test(`${m.ref} ${desc}`) && m.folder === "weapons";
    const garment = m.folder === "clothing" || GARMENT.test(`${m.ref}`);
    const how = m.pair ? " A matching pair: both pieces side by side inside this one cell, a small gap between them, nothing touching."
      : garment ? " Full length from the front as if worn by an invisible figure, hollow inside."
      : long ? " Laid horizontally across its cell." : " Whole, from the front.";
    return `${i + 1}. (${where(i)}${m.wornBy ? `, for ${m.wornBy}` : ""}) ${desc}.${how}`;
  });
  return [
    `A costume and prop design sheet from a stylized 2D animated feature film${mythology ? ` set in ${mythology}` : ""}: ${n} separate item${n === 1 ? "" : "s"}, with no person, no body, no face, no head, no hands, no mannequin and no dress form: only the items themselves.`,
    `LAYOUT: an invisible grid of ${rows} row${rows === 1 ? "" : "s"} and ${cols} column${cols === 1 ? "" : "s"} of equal cells, read left to right${rows > 1 ? ", top to bottom" : ""}${last < cols ? `; the last row holds ${last} item${last === 1 ? "" : "s"}, starting from the left` : ""}. Each item is centred in its own cell and fills about two thirds of it. Wide empty gaps of plain background between the cells; no item touches, overlaps or crosses into another cell, nothing is cut off by the edge of the image. Exactly ${n} item${n === 1 ? "" : "s"}, in exactly this order:`,
    lines.join("\n"),
    style,
    `BACKGROUND: one plain, flat, warm light-grey parchment background across the whole sheet, completely empty around every item, no cast shadows, no table, no floor, no scenery, no grid lines, no frames.`,
    `${aspect} image. Not a 3D render, not photorealistic, not low-poly. No text, no labels, no numbers, no arrows, no border, no watermark.`,
  ].join("\n\n");
}
