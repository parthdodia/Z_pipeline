import type { CSSProperties } from "react";
import { staticFile } from "remotion";

// The Epic Paradox lettering (owner, 2027-01-01; docs/prd-hindu-epics-single-niche.md section 8), switched on by
// theme.lettering "cream-gold": the screen hook in Yatra One, the labels in Shirorekha Mandir, flat cream and gold with
// a dark outline and no glow. Captions stay as the theme has them. A theme without it renders exactly as before.
export const CREAM = "#F3E5C3";
export const GOLD = "#E8B64C";
const OUTLINE = "#140A04";

export const LETTERING_FACES = `
@font-face { font-family: "Yatra One"; src: url("${staticFile("fonts/yatra-one/YatraOne-Regular.ttf")}") format("truetype"); }
@font-face { font-family: "Shirorekha Mandir"; src: url("${staticFile("fonts/shirorekha/ShirorekhaMandir-Regular.ttf")}") format("truetype"); }
`;

/** Flat letters with an outline of `px` outside them (the stroke is drawn under the fill, never over it). */
export const flat = (color: string, px: number): CSSProperties => ({
  color, fontWeight: 400, fontSynthesis: "none", WebkitTextStroke: `${px * 2}px ${OUTLINE}`, paintOrder: "stroke fill", strokeLinejoin: "round", textShadow: "none",
});

type Part = { text: string; gold: boolean };
/** One word in parts: what is in *stars* is gold, its full stop or comma is not. */
const wordParts = (word: string): Part[] => word.split(/(\*[^*]+\*)/).filter(Boolean)
  .map((t) => (/^\*[^*]+\*$/.test(t) ? { text: t.slice(1, -1), gold: true } : { text: t, gold: false }));

/**
 * The screen hook in at most two rows, split where the longer row is shortest, and the size at which both fit: 864 px wide
 * and the 220 px between the bottom third's top (1280) and the captions' end (1500), so it never climbs over the figure.
 */
export const hookRows = (text: string): { rows: Part[][][]; size: number } => {
  const words = text.trim().split(/\s+/), len = (ws: string[]) => ws.join(" ").replace(/\*/g, "").length;
  let at = 1;
  for (let k = 1; k < words.length; k++) if (Math.max(len(words.slice(0, k)), len(words.slice(k))) < Math.max(len(words.slice(0, at)), len(words.slice(at)))) at = k;
  const rows = [words.slice(0, at), words.slice(at)].filter((r) => r.length);
  // a letter of Yatra One is about 0.7 of its size wide at most, over a whole row
  return { rows: rows.map((r) => r.map(wordParts)), size: Math.floor(Math.min(107, 850 / (0.7 * Math.max(...rows.map(len))))) };
};
