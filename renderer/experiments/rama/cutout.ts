// Loads a character sheet with a plain parchment background, keys the background out
// (flood fill from the edges + a tight global key for enclosed gaps), and splits the
// sheet into equal columns, one per view. Runs once in the browser; returns PNG data URLs.
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

export type Cutouts = { views: string[]; w: number; h: number };

const FILL_TOL = 32; // colour distance from the background that still counts as background
const ENCLOSED_TOL = 16; // tighter key for background pockets the flood fill can't reach
const EDGE_SOFT = 46; // fringe softening range on the subject's edge

function keyBackground(img: ImageData) {
  const { data, width: W, height: H } = img;
  const N = W * H;

  // Background colour = average of the outer 4-pixel border.
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (x > 3 && x < W - 4 && y > 3 && y < H - 4) continue;
      const i = (y * W + x) * 4;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
  }
  r /= n; g /= n; b /= n;

  const dist = new Float32Array(N);
  const isBgLike = new Uint8Array(N);
  for (let p = 0; p < N; p++) {
    const i = p * 4;
    const pr = data[i], pg = data[i + 1], pb = data[i + 2];
    const d = Math.hypot(pr - r, pg - g, pb - b);
    dist[p] = d;
    // Plain colour key only. Watermarks are deliberately NOT keyed out (CLAUDE.md / v2 doc §2).
    isBgLike[p] = d < FILL_TOL ? 1 : 0;
  }

  // Flood fill from every border pixel.
  const filled = new Uint8Array(N);
  const stack = new Int32Array(N);
  let sp = 0;
  const push = (p: number) => {
    if (!filled[p] && isBgLike[p]) { filled[p] = 1; stack[sp++] = p; }
  };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (sp > 0) {
    const p = stack[--sp];
    const x = p % W, y = (p - x) / W;
    if (x > 0) push(p - 1);
    if (x < W - 1) push(p + 1);
    if (y > 0) push(p - W);
    if (y < H - 1) push(p + W);
  }

  // Alpha: background out, enclosed pockets out, soft fringe on the edge.
  for (let p = 0; p < N; p++) {
    const i = p * 4;
    if (filled[p] || dist[p] < ENCLOSED_TOL) { data[i + 3] = 0; continue; }
    const x = p % W;
    const edge =
      (x > 0 && filled[p - 1]) || (x < W - 1 && filled[p + 1]) ||
      (p >= W && filled[p - W]) || (p < N - W && filled[p + W]);
    if (edge) {
      const a = Math.min(1, Math.max(0, (dist[p] - FILL_TOL * 0.5) / EDGE_SOFT));
      data[i + 3] = Math.round(255 * a);
    }
  }
}

export const useCutouts = (file: string, cols = 4): Cutouts | null => {
  const [handle] = useState(() => delayRender(`cutout ${file}`));
  const [out, setOut] = useState<Cutouts | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      try {
        const W = img.naturalWidth, H = img.naturalHeight;
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const px = ctx.getImageData(0, 0, W, H);
        keyBackground(px);
        ctx.putImageData(px, 0, 0);
        const cw = Math.floor(W / cols);
        const views: string[] = [];
        for (let i = 0; i < cols; i++) {
          const v = document.createElement("canvas");
          v.width = cw; v.height = H;
          v.getContext("2d")!.drawImage(c, i * cw, 0, cw, H, 0, 0, cw, H);
          views.push(v.toDataURL("image/png"));
        }
        setOut({ views, w: cw, h: H });
        continueRender(handle);
      } catch (e) {
        cancelRender(e);
      }
    };
    img.onerror = () => cancelRender(new Error(`Could not load ${file}`));
    img.src = staticFile(file);
  }, [file, cols, handle]);

  return out;
};
