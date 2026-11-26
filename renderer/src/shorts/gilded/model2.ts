// Angular Hanuman v2: few, large, designed planes with pushed proportions
// (heavy brow shelf, deep-set eyes, puffed "hanu" cheeks, broad jaw, shield-shaped muzzle).
// Head space: origin between the eyes, y down, z toward the viewer. Right half; mirror() makes the left.
import { mirror, type Facet, type V3 } from "./facet";

const v: Record<string, V3> = {
  // centre line
  c_ftop: [0, -232, 58], c_fbrow: [0, -120, 98], c_bridge: [0, -74, 80], c_ntop: [0, -40, 122],
  c_ntip: [0, 24, 178], c_nbase: [0, 42, 150], c_lipU: [0, 96, 166], c_mouth: [0, 110, 160],
  c_chin: [0, 182, 150], c_chinB: [0, 238, 86],
  // forehead + brow shelf
  Ftemple: [166, -204, 8], Fside: [200, -118, -12],
  BrowTopIn: [44, -152, 94], BrowTopOut: [180, -140, 38],
  BrowFrontIn: [36, -104, 112], BrowFrontOut: [190, -98, 40],
  // dark brows on the shelf (morph with expression)
  BrIn: [34, -110, 114], BrInT: [30, -134, 108], BrMid: [112, -120, 92], BrMidT: [112, -150, 86], BrOut: [190, -106, 44], BrOutT: [184, -130, 42],
  // sockets, nose, cheeks
  SockIn: [40, -72, 84], SockOut: [172, -70, 44],
  CheekTopIn: [60, -34, 106], CheekTop: [176, -38, 50],
  CheekFront: [150, 40, 98], CheekOut: [264, 34, 0],
  NoseSide: [28, 30, 150], MuzzleSide: [100, 52, 148],
  MouthCorner: [118, 114, 134], ChinSide: [92, 194, 122],
  JawFront: [178, 156, 70], JawOut: [282, 126, -14], JawLow: [160, 222, 8],
  // ear
  EarTop: [232, -130, -10], EarOut: [326, -92, -30], EarLow: [276, 6, -18], EarIn: [214, -52, -2],
  EarInTop: [244, -102, -12], EarInOut: [300, -80, -24], EarInLow: [262, -14, -16],
  // crown band
  c_bandLo: [0, -226, 100], c_bandHi: [0, -292, 100], BandLoA: [80, -224, 90], BandHiA: [80, -292, 90],
  BandLoB: [160, -214, 38], BandHiB: [160, -288, 38], BandLoC: [212, -196, -14], BandHiC: [208, -270, -14],
  FlangeTip: [262, -330, -20], FlangeIn: [190, -330, 10],
  c_gemT: [0, -278, 108], GemR: [20, -259, 98], c_gemB: [0, -240, 108],
};

const f: Facet[] = [
  // forehead: front + side
  { v: ["c_ftop", "Ftemple", "BrowTopOut", "BrowTopIn", "c_fbrow"], m: "skin" },
  { v: ["Ftemple", "Fside", "BrowFrontOut", "BrowTopOut"], m: "skin" },
  // brow shelf: top (catches light) and underside (shadowed socket roof)
  { v: ["BrowTopIn", "BrowTopOut", "BrowFrontOut", "BrowFrontIn"], m: "skin" },
  { v: ["c_fbrow", "BrowTopIn", "BrowFrontIn", "c_bridge"], m: "skin" },
  { v: ["BrowFrontIn", "BrowFrontOut", "SockOut", "SockIn"], m: "skin", bias: -4 },
  // socket floor (eye sits here), nose flank, nose
  { v: ["SockIn", "SockOut", "CheekTop", "CheekTopIn"], m: "skin" },
  { v: ["c_bridge", "SockIn", "CheekTopIn", "NoseSide", "c_ntop"], m: "muzzle" },
  { v: ["c_ntop", "NoseSide", "c_ntip"], m: "muzzle", bias: 30 },
  { v: ["c_ntip", "NoseSide", "c_nbase"], m: "muzzle", bias: 30 },
  // cheeks: front, outer, puff, jaw underside
  { v: ["CheekTopIn", "CheekTop", "CheekFront", "MuzzleSide", "NoseSide"], m: "skin" },
  { v: ["SockOut", "BrowFrontOut", "Fside", "CheekOut", "CheekTop"], m: "skin" },
  { v: ["CheekTop", "CheekOut", "JawOut", "JawFront", "CheekFront"], m: "skin" },
  { v: ["JawFront", "JawOut", "JawLow"], m: "skin" },
  // muzzle: upper lip, side, chin front, chin side, under-chin
  { v: ["c_nbase", "NoseSide", "MuzzleSide", "MouthCorner", "c_lipU"], m: "muzzle" },
  { v: ["MuzzleSide", "CheekFront", "JawFront", "MouthCorner"], m: "muzzle" },
  { v: ["c_mouth", "MouthCorner", "ChinSide", "c_chin"], m: "muzzle" },
  { v: ["MouthCorner", "JawFront", "JawLow", "ChinSide"], m: "muzzle" },
  { v: ["c_chin", "ChinSide", "JawLow", "c_chinB"], m: "muzzle" },
  // brows
  { v: ["BrIn", "BrInT", "BrMidT", "BrMid"], m: "brow", bias: 70 },
  { v: ["BrMid", "BrMidT", "BrOutT", "BrOut"], m: "brow", bias: 70 },
  // ear
  { v: ["EarTop", "EarOut", "EarLow", "EarIn"], m: "skin", bias: -90 },
  { v: ["EarInTop", "EarInOut", "EarInLow"], m: "earIn", bias: -80 },
  // crown band with a swept flange
  { v: ["c_bandLo", "BandLoA", "BandHiA", "c_bandHi"], m: "gold", bias: 40 },
  { v: ["BandLoA", "BandLoB", "BandHiB", "BandHiA"], m: "gold", bias: 40 },
  { v: ["BandLoB", "BandLoC", "BandHiC", "BandHiB"], m: "gold", bias: 40 },
  { v: ["BandHiB", "BandHiC", "FlangeTip", "FlangeIn"], m: "gold", bias: 30 },
  { v: ["c_gemT", "GemR", "c_gemB"], m: "gem", bias: 60 },
];

// Crown: three bold tiers (front + side plane each) and a tall finial.
const TIERS = [
  { lo: -292, hi: -372, wl: 150, wh: 108, zl: 94, zh: 84 },
  { lo: -372, hi: -442, wl: 118, wh: 70, zl: 88, zh: 70 },
  { lo: -442, hi: -500, wl: 80, wh: 36, zl: 72, zh: 56 },
];
TIERS.forEach((tr, i) => {
  const n = `T${i}`;
  v[`c_${n}lo`] = [0, tr.lo, tr.zl]; v[`c_${n}hi`] = [0, tr.hi, tr.zh];
  v[`${n}loA`] = [tr.wl * 0.5, tr.lo, tr.zl - 8]; v[`${n}hiA`] = [tr.wh * 0.5, tr.hi, tr.zh - 8];
  v[`${n}loB`] = [tr.wl, tr.lo, tr.zl - 76]; v[`${n}hiB`] = [tr.wh, tr.hi, tr.zh - 64];
  f.push({ v: [`c_${n}lo`, `${n}loA`, `${n}hiA`, `c_${n}hi`], m: "gold", bias: 20 + i });
  f.push({ v: [`${n}loA`, `${n}loB`, `${n}hiB`, `${n}hiA`], m: "gold", bias: 20 + i });
  const gy = (tr.lo + tr.hi) / 2, gh = (tr.lo - tr.hi) * 0.26;
  v[`c_${n}gT`] = [0, gy - gh, tr.zl + 8]; v[`${n}gR`] = [gh * 0.75, gy, tr.zl]; v[`c_${n}gB`] = [0, gy + gh, tr.zl + 8];
  f.push({ v: [`c_${n}gT`, `${n}gR`, `c_${n}gB`], m: "gem", bias: 60 });
});
v.c_tip = [0, -590, 44]; v.TipA = [26, -500, 40];
f.push({ v: ["c_T2hi", "TipA", "c_tip"], m: "gold", bias: 26 });

export const HEAD2 = mirror(v, f);

export const DETERMINED2: Record<string, V3> = {
  BrIn: [-4, 18, 2], BrInT: [-4, 16, 2], BrMid: [0, 8, 0], BrMidT: [0, 6, 0], BrOut: [0, -4, 0], BrOutT: [0, -6, 0],
  MouthCorner: [-10, 6, 0], c_mouth: [0, -2, 0], JawOut: [8, 2, 0], JawFront: [6, 4, 0], CheekOut: [4, 0, 0],
};
export const SERENE2: Record<string, V3> = { MouthCorner: [2, -7, 0], c_mouth: [0, 3, 0], BrIn: [0, -5, 0], BrInT: [0, -5, 0] };

// Torso: massive V shape, huge trapezius, few big planes.
const b: Record<string, V3> = {
  c_neckT: [0, 196, 30], NeckT: [96, 150, 6], NeckB: [130, 300, 6], c_neckF: [0, 310, 46],
  Trap: [300, 320, -30], ShoulderTop: [430, 380, -50], ShoulderOut: [520, 500, -110], Delt: [520, 720, -90], ArmLow: [470, 1200, -100],
  c_stern: [0, 440, 66], ChestUp: [200, 410, 44], Pec: [230, 690, 54], c_pecLow: [0, 720, 60], PecOut: [380, 600, -6],
  Side: [360, 900, -30], c_abs: [0, 960, 50], AbsSide: [170, 960, 40], c_bottom: [0, 1220, 44], SideLow: [320, 1220, -30], AbsSideLow: [176, 1220, 38],
};
const bf: Facet[] = [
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
export const BODY2 = mirror(b, bf);
