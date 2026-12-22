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

