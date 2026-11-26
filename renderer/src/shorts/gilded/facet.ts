// Gilded Facet engine: faceted 3D-ish meshes drawn as flat 2D planes.
// Each facet's colour comes from a moving lamp, so light really travels across the planes.
export type V3 = [number, number, number];
export type Mat = "skinB" | "skin" | "muzzle" | "gold" | "gem" | "brow" | "earIn" | "cloth" | "halo" | "hair" | "clay" | "stone";
export type Facet = { v: string[]; m: Mat; bias?: number };
export type Mesh = { verts: Record<string, V3>; facets: Facet[] };

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const ramp = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Vertices named "c_..." sit on the centre line; every other vertex and facet gets a mirrored "L" twin. */
export const mirror = (verts: Record<string, V3>, facets: Facet[]): Mesh => {
  const all: Record<string, V3> = {};
  for (const [k, p] of Object.entries(verts)) {
    all[k] = p;
    if (!k.startsWith("c_")) all["L" + k] = [-p[0], p[1], p[2]];
  }
  const fs: Facet[] = [];
  for (const f of facets) {
    fs.push(f);
    if (f.v.some((n) => !n.startsWith("c_"))) fs.push({ ...f, v: f.v.map((n) => (n.startsWith("c_") ? n : "L" + n)).reverse() });
  }
  return { verts: all, facets: fs };
};

/** Apply per-vertex offsets (mirrored automatically), weighted by w. */
export const morph = (verts: Record<string, V3>, offsets: Record<string, V3>, w: number) => {
  if (w === 0) return verts;
  const out = { ...verts };
  for (const [k, o] of Object.entries(offsets)) {
    if (out[k]) out[k] = add(out[k], [o[0] * w, o[1] * w, o[2] * w]);
    const lk = "L" + k;
    if (!k.startsWith("c_") && out[lk]) out[lk] = add(out[lk], [-o[0] * w, o[1] * w, o[2] * w]);
  }
  return out;
};

export const rotate = (p: V3, yaw: number, pitch: number, roll: number): V3 => {
  const r = Math.PI / 180;
  let [x, y, z] = p;
  // yaw (around Y): positive turns the face toward screen right
  let c = Math.cos(yaw * r), s = Math.sin(yaw * r);
  [x, z] = [x * c + z * s, -x * s + z * c];
  // pitch (around X): positive lifts the chin
  c = Math.cos(pitch * r); s = Math.sin(pitch * r);
  [y, z] = [y * c - z * s, y * s + z * c];
  // roll (around Z)
  c = Math.cos(roll * r); s = Math.sin(roll * r);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
};

export type View = { cx: number; cy: number; s: number };
export const project = (p: V3, v: View) => {
  const pf = 1 + p[2] / 2200; // gentle perspective
  return { x: v.cx + p[0] * v.s * pf, y: v.cy + p[1] * v.s * pf };
};

type RGB = [number, number, number];
const MATS: Record<Mat, { dark: RGB; mid: RGB; lit: RGB }> = {
  skin: { dark: [78, 28, 50], mid: [200, 88, 40], lit: [255, 176, 102] },
  skinB: { dark: [56, 20, 42], mid: [160, 66, 36], lit: [226, 140, 84] },
  muzzle: { dark: [112, 56, 60], mid: [222, 154, 104], lit: [255, 226, 178] },
  gold: { dark: [96, 62, 38], mid: [208, 152, 58], lit: [255, 232, 156] },
  gem: { dark: [52, 8, 24], mid: [168, 28, 40], lit: [255, 116, 104] },
  brow: { dark: [16, 8, 14], mid: [44, 20, 18], lit: [118, 64, 40] },
  earIn: { dark: [64, 20, 36], mid: [150, 56, 40], lit: [214, 112, 78] },
  cloth: { dark: [60, 12, 26], mid: [150, 28, 34], lit: [228, 86, 60] },
  halo: { dark: [40, 30, 58], mid: [118, 86, 72], lit: [218, 168, 104] },
  hair: { dark: [4, 3, 10], mid: [16, 12, 26], lit: [70, 52, 58] },
  clay: { dark: [40, 16, 18], mid: [120, 52, 30], lit: [214, 120, 70] },
  stone: { dark: [14, 14, 34], mid: [34, 32, 66], lit: [88, 72, 96] },
};
const COOL: V3 = norm([0.55, -0.6, 0.6]); // dim indigo sky light from upper right
const KEY: V3 = norm([-0.45, -0.55, 0.75]); // soft warm key from upper left, keeps faces readable
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export type Light = { pos: V3; power: number };
/** Colour of a plane with normal n at point c. Returns the fill and how strongly it is lamp-lit (0..1+). */
export const shade = (m: Mat, n: V3, c: V3, light: Light) => {
  const L = norm(sub(light.pos, c));
  const d = Math.max(0, dot(n, L));
  const dist = Math.hypot(...sub(light.pos, c));
  const fall = clamp(1.15 - dist / 2600, 0.35, 0.95);
  const k = clamp(d * light.power * fall * 0.85 + 0.42 * Math.max(0, dot(n, KEY)));
  const M = MATS[m];
  let col = k < 0.5 ? mix(M.dark, M.mid, k * 2) : mix(M.mid, M.lit, (k - 0.5) * 2);
  const cool = Math.max(0, dot(n, COOL)) * (1 - k);
  col = [col[0] + 12 * cool, col[1] + 14 * cool, col[2] + 38 * cool];
  return { fill: `rgb(${col.map((x) => Math.round(clamp(x, 0, 255))).join(",")})`, k };
};

/** Newell normal, flipped to face the viewer. */
export const normal = (pts: V3[]): V3 => {
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const n = norm([nx, ny, nz]);
  return n[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
};

export type DrawnFacet = { d: string; fill: string; k: number; z: number; key: string };
/** Transform, shade and depth-sort a mesh. */
export const render = (verts: Record<string, V3>, facets: Facet[], tf: (p: V3) => V3, view: View, light: Light, prefix: string): DrawnFacet[] => {
  const world: Record<string, V3> = {};
  for (const k of Object.keys(verts)) world[k] = tf(verts[k]);
  return facets
    .map((f, i) => {
      const pts = f.v.map((n) => {
        if (!world[n]) throw new Error(`missing vertex ${n}`);
        return world[n];
      });
      const n = normal(pts);
      const c: V3 = [0, 1, 2].map((a) => pts.reduce((s, p) => s + p[a], 0) / pts.length) as V3;
      const { fill, k } = shade(f.m, n, c, light);
      const d = "M " + pts.map((p) => { const q = project(p, view); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(" L ") + " Z";
      return { d, fill, k, z: c[2] + (f.bias ?? 0), key: `${prefix}${i}` };
    })
    .sort((a, b) => a.z - b.z);
};

// ---------- v2: angular planar style (stepped tones, directional key light) ----------
const PAL2: Record<Mat, { dark: RGB; mid: RGB; lit: RGB }> = {
  skin: { dark: [62, 22, 44], mid: [178, 70, 34], lit: [244, 136, 62] },
  skinB: { dark: [40, 14, 32], mid: [128, 48, 30], lit: [196, 98, 50] },
  muzzle: { dark: [100, 54, 58], mid: [204, 146, 104], lit: [250, 210, 164] },
  gold: { dark: [86, 52, 30], mid: [196, 136, 46], lit: [255, 216, 122] },
  gem: { dark: [56, 8, 24], mid: [160, 24, 36], lit: [244, 92, 84] },
  brow: { dark: [10, 6, 10], mid: [24, 12, 12], lit: [64, 34, 26] },
  earIn: { dark: [56, 18, 34], mid: [132, 46, 34], lit: [196, 92, 60] },
  cloth: { dark: [48, 10, 22], mid: [140, 24, 32], lit: [214, 70, 52] },
  halo: { dark: [24, 22, 50], mid: [62, 50, 78], lit: [150, 112, 86] },
  hair: { dark: [4, 3, 8], mid: [12, 9, 18], lit: [40, 30, 38] },
  clay: { dark: [40, 16, 18], mid: [120, 52, 30], lit: [214, 120, 70] },
  stone: { dark: [12, 12, 28], mid: [26, 26, 52], lit: [60, 52, 80] },
};
const band = (k: number) => {
  // three tones with short soft steps (no flicker while the light travels)
  const s1 = smooth(clamp((k - 0.3) / 0.06)), s2 = smooth(clamp((k - 0.66) / 0.06));
  return 0.5 * s1 + 0.5 * s2;
};
export type Key = { dir: V3; power: number };
export const shade2 = (m: Mat, n: V3, key: Key) => {
  const raw = Math.max(0, dot(n, key.dir)) * key.power;
  const k = band(raw);
  const P = PAL2[m];
  let col = k < 0.5 ? mix(P.dark, P.mid, k * 2) : mix(P.mid, P.lit, (k - 0.5) * 2);
  const cool = Math.max(0, dot(n, COOL)) * (1 - k);
  col = [col[0] + 10 * cool, col[1] + 14 * cool, col[2] + 40 * cool];
  return { fill: `rgb(${col.map((x) => Math.round(clamp(x, 0, 255))).join(",")})`, k };
};
export const render2 = (verts: Record<string, V3>, facets: Facet[], tf: (p: V3) => V3, view: View, key: Key, prefix: string): DrawnFacet[] => {
  const world: Record<string, V3> = {};
  for (const k of Object.keys(verts)) world[k] = tf(verts[k]);
  return facets
    .map((f, i) => {
      const pts = f.v.map((nm) => {
        if (!world[nm]) throw new Error(`missing vertex ${nm}`);
        return world[nm];
      });
      const n = normal(pts);
      const cz = pts.reduce((s, p) => s + p[2], 0) / pts.length;
      const { fill, k } = shade2(f.m, n, key);
      const d = "M " + pts.map((p) => { const q = project(p, view); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(" L ") + " Z";
      return { d, fill, k, z: cz + (f.bias ?? 0), key: `${prefix}${i}` };
    })
    .sort((a, b) => a.z - b.z);
};
