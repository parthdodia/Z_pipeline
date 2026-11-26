// Gilded Facet Hanuman: original faceted design (front view).
// Head space: origin between the eyes, y down, z toward the viewer. Right half only; mirror() makes the left.
import { mirror, type Facet, type V3 } from "./facet";

const headVerts: Record<string, V3> = {
  // centre line
  c_ftop: [0, -228, 70], c_fmid: [0, -150, 88], c_bridge: [0, -62, 92], c_nmid: [0, -10, 118],
  c_ntip: [0, 28, 160], c_lip: [0, 86, 160], c_chin: [0, 150, 140], c_jawb: [0, 212, 62],
  // face, right half
  Fside: [150, -210, 30], Ftemple: [198, -118, 8],
  BrowIn: [38, -96, 94], BrowMid: [96, -120, 82], BrowOut: [160, -106, 56],
  BrT_in: [32, -120, 100], BrT_mid: [96, -146, 88], BrT_out: [172, -124, 58],
  EyeIn: [44, -56, 84], EyeOut: [152, -58, 58], Cheekbone: [190, -24, 36], UnderEye: [100, -6, 82],
  NoseSide: [30, 14, 140], Cheek: [176, 48, 46], JawPuff: [224, 102, 22], MuzSide: [82, 42, 134],
  MouthCorner: [100, 100, 122], ChinSide: [82, 170, 104], Jaw: [184, 168, 18], JawBS: [122, 206, 30],
  // ear
  EarTop: [226, -104, -6], EarOut: [284, -56, -24], EarLow: [252, 12, -14], EarIn: [206, -44, 0],
  EarInTop: [236, -82, -8], EarInOut: [266, -52, -18], EarInLow: [244, -8, -12],
  // crown band
  c_bandLo: [0, -222, 98], c_bandHi: [0, -284, 98], BandLoA: [72, -220, 90], BandHiA: [72, -284, 90],
  BandLoB: [150, -212, 42], BandHiB: [150, -282, 42], BandLoC: [204, -196, -10], BandHiC: [198, -268, -10],
  SpkA: [112, -330, 66], SpkB: [182, -312, 14],
  // gems
  c_gemT: [0, -270, 106], GemR: [18, -253, 96], c_gemB: [0, -236, 106],
};

const headFacets: Facet[] = [
  // forehead and temples
  { v: ["c_ftop", "Fside", "BrowMid", "c_fmid"], m: "skin" },
  { v: ["Fside", "Ftemple", "BrowOut", "BrowMid"], m: "skin" },
  { v: ["c_fmid", "BrowMid", "BrowIn"], m: "skin" },
  { v: ["c_fmid", "BrowIn", "c_bridge"], m: "skin" },
  // eye sockets
  { v: ["BrowIn", "BrowMid", "BrowOut", "EyeOut", "EyeIn"], m: "skin" },
  { v: ["Ftemple", "Cheekbone", "EyeOut", "BrowOut"], m: "skin" },
  { v: ["EyeIn", "EyeOut", "UnderEye"], m: "skin" },
  // nose bridge and cheeks
  { v: ["c_bridge", "EyeIn", "NoseSide", "c_nmid"], m: "skin" },
  { v: ["EyeIn", "UnderEye", "NoseSide"], m: "skin" },
  { v: ["EyeOut", "Cheekbone", "Cheek", "UnderEye"], m: "skin" },
  { v: ["UnderEye", "Cheek", "MuzSide", "NoseSide"], m: "skin" },
  { v: ["Cheekbone", "JawPuff", "Cheek"], m: "skin" },
  { v: ["Cheek", "JawPuff", "MouthCorner", "MuzSide"], m: "skin" },
  { v: ["JawPuff", "Jaw", "ChinSide", "MouthCorner"], m: "skin" },
  { v: ["Jaw", "JawBS", "ChinSide"], m: "skin" },
  // muzzle
  { v: ["c_nmid", "NoseSide", "c_ntip"], m: "muzzle" },
  { v: ["NoseSide", "MuzSide", "c_ntip"], m: "muzzle" },
  { v: ["c_ntip", "MuzSide", "MouthCorner", "c_lip"], m: "muzzle" },
  { v: ["c_lip", "MouthCorner", "ChinSide", "c_chin"], m: "muzzle" },
  { v: ["ChinSide", "JawBS", "c_jawb", "c_chin"], m: "muzzle" },
  // brows (two planes each, drawn over the forehead)
  { v: ["BrowIn", "BrT_in", "BrT_mid", "BrowMid"], m: "brow", bias: 60 },
  { v: ["BrowMid", "BrT_mid", "BrT_out", "BrowOut"], m: "brow", bias: 60 },
  // ears (behind the head)
  { v: ["EarTop", "EarOut", "EarLow", "EarIn"], m: "skin", bias: -80 },
  { v: ["EarInTop", "EarInOut", "EarInLow"], m: "earIn", bias: -70 },
  // crown band, spikes, tiers, finial
  { v: ["c_bandLo", "BandLoA", "BandHiA", "c_bandHi"], m: "gold", bias: 40 },
  { v: ["BandLoA", "BandLoB", "BandHiB", "BandHiA"], m: "gold", bias: 40 },
  { v: ["BandLoB", "BandLoC", "BandHiC", "BandHiB"], m: "gold", bias: 40 },
  { v: ["BandHiA", "BandHiB", "SpkA"], m: "gold", bias: 30 },
  { v: ["BandHiB", "BandHiC", "SpkB"], m: "gold", bias: 30 },
  { v: ["c_gemT", "GemR", "c_gemB"], m: "gem", bias: 60 },
];

// Stepped crown: each tier is a front plane and an angled side plane; a narrow ledge on top catches the light.
const TIERS = [
  { lo: -284, hi: -350, wl: 150, wh: 116, zl: 92, zh: 84 },
  { lo: -350, hi: -410, wl: 128, wh: 92, zl: 90, zh: 76 },
  { lo: -410, hi: -458, wl: 100, wh: 64, zl: 80, zh: 64 },
  { lo: -458, hi: -496, wl: 72, wh: 38, zl: 66, zh: 54 },
];
TIERS.forEach((tr, i) => {
  const n = `T${i}`;
  headVerts[`c_${n}lo`] = [0, tr.lo, tr.zl]; headVerts[`c_${n}hi`] = [0, tr.hi, tr.zh];
  headVerts[`${n}loA`] = [tr.wl * 0.45, tr.lo, tr.zl - 6]; headVerts[`${n}hiA`] = [tr.wh * 0.45, tr.hi, tr.zh - 6];
  headVerts[`${n}loB`] = [tr.wl, tr.lo, tr.zl - 64]; headVerts[`${n}hiB`] = [tr.wh, tr.hi, tr.zh - 56];
  headFacets.push({ v: [`c_${n}lo`, `${n}loA`, `${n}hiA`, `c_${n}hi`], m: "gold", bias: 20 + i });
  headFacets.push({ v: [`${n}loA`, `${n}loB`, `${n}hiB`, `${n}hiA`], m: "gold", bias: 20 + i });
  headVerts[`c_${n}lg`] = [0, tr.hi - 7, tr.zh - 14]; headVerts[`${n}lgB`] = [tr.wh * 0.9, tr.hi - 7, tr.zh - 64];
  headFacets.push({ v: [`c_${n}hi`, `${n}hiB`, `${n}lgB`, `c_${n}lg`], m: "gold", bias: 21 + i });
  const gy = (tr.lo + tr.hi) / 2, gh = (tr.lo - tr.hi) * 0.28;
  headVerts[`c_${n}gT`] = [0, gy - gh, tr.zl + 8]; headVerts[`${n}gR`] = [gh * 0.8, gy, tr.zl]; headVerts[`c_${n}gB`] = [0, gy + gh, tr.zl + 8];
  headFacets.push({ v: [`c_${n}gT`, `${n}gR`, `c_${n}gB`], m: "gem", bias: 60 });
});
headVerts.c_tip = [0, -566, 44]; headVerts.TipA = [22, -496, 40];
headFacets.push({ v: ["c_T3hi", "TipA", "c_tip"], m: "gold", bias: 26 });

export const HEAD = mirror(headVerts, headFacets);

/** Expression offsets (right-half vertices; mirrored automatically). */
export const DETERMINED: Record<string, V3> = {
  BrowIn: [-5, 17, 2], BrT_in: [-5, 15, 2], BrowMid: [0, 7, 0], BrT_mid: [0, 7, 0], BrowOut: [0, -3, 0], BrT_out: [0, -5, 0],
  MouthCorner: [-8, 5, 0], c_lip: [0, -2, 0], JawPuff: [7, 2, 0], Jaw: [6, 3, 0], EyeIn: [0, 3, 0],
};
export const SERENE: Record<string, V3> = { MouthCorner: [2, -6, 0], c_lip: [0, 3, 0], BrowIn: [0, -4, 0], BrT_in: [0, -4, 0] };

const bodyVerts: Record<string, V3> = {
  c_neckT: [0, 196, 30], NeckT: [80, 150, 8], NeckB: [104, 300, 8], c_neckF: [0, 300, 40],
  Trap: [252, 330, -20], ShoulderTop: [384, 382, -40], ShoulderOut: [474, 474, -90], Delt: [486, 650, -80], ArmLow: [456, 1160, -90],
  c_stern: [0, 420, 60], ChestUp: [172, 402, 40], Pec: [204, 646, 50], c_pecLow: [0, 684, 58], PecOut: [342, 560, 0],
  Side: [384, 830, -20], c_abs: [0, 905, 50], AbsSide: [182, 905, 40], c_bottom: [0, 1180, 45], SideLow: [366, 1180, -20], AbsSideLow: [192, 1180, 40],
};
const bodyFacets: Facet[] = [
  { v: ["c_neckT", "NeckT", "NeckB", "c_neckF"], m: "skinB" },
  { v: ["NeckT", "Trap", "NeckB"], m: "skinB" },
  { v: ["NeckB", "Trap", "ShoulderTop", "ChestUp"], m: "skinB" },
  { v: ["c_neckF", "NeckB", "ChestUp", "c_stern"], m: "skinB" },
  { v: ["ShoulderTop", "ShoulderOut", "PecOut", "ChestUp"], m: "skinB" },
  { v: ["ShoulderOut", "Delt", "PecOut"], m: "skinB" },
  { v: ["Delt", "ArmLow", "Side", "PecOut"], m: "skinB" },
  { v: ["c_stern", "ChestUp", "PecOut", "Pec", "c_pecLow"], m: "skinB" },
  { v: ["c_pecLow", "Pec", "AbsSide", "c_abs"], m: "skinB" },
  { v: ["Pec", "PecOut", "Side", "AbsSide"], m: "skinB" },
  { v: ["c_abs", "AbsSide", "AbsSideLow", "c_bottom"], m: "skinB" },
  { v: ["AbsSide", "Side", "SideLow", "AbsSideLow"], m: "skinB" },
];
export const BODY = mirror(bodyVerts, bodyFacets);

/** Lotus halo (prabhavali): rounded petals, each two planes split along a raised ridge. */
export const haloMesh = (petals: number, r0: number, r1: number, spin: number) => {
  const verts: Record<string, V3> = {};
  const facets: Facet[] = [];
  for (let i = 0; i < petals; i++) {
    const a = ((i / petals) * 360 + spin) * (Math.PI / 180);
    const w = (Math.PI / petals) * 1.05;
    const P = (r: number, ang: number, z: number): V3 => [Math.cos(ang) * r, Math.sin(ang) * r, z];
    const R = (f: number) => r0 + (r1 - r0) * f;
    verts[`c_b${i}`] = P(r0, a, 0);
    verts[`c_l${i}`] = P(R(0.5), a - w, 0);
    verts[`c_tl${i}`] = P(R(0.88), a - w * 0.5, 4);
    verts[`c_t${i}`] = P(r1, a, 8);
    verts[`c_tr${i}`] = P(R(0.88), a + w * 0.5, 4);
    verts[`c_r${i}`] = P(R(0.5), a + w, 0);
    verts[`c_m${i}`] = P(R(0.55), a, 40);
    facets.push({ v: [`c_b${i}`, `c_l${i}`, `c_tl${i}`, `c_t${i}`, `c_m${i}`], m: "halo" });
    facets.push({ v: [`c_b${i}`, `c_m${i}`, `c_t${i}`, `c_tr${i}`, `c_r${i}`], m: "halo" });
  }
  return { verts, facets };
};
