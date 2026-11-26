// Poseable Hanuman: the same drawing as hanuman.ts, rebuilt as a puppet with joints
// (shoulders, elbows, hips, knees, waist, neck, tail) so each scene can show a different
// action. Uses the same CSS classes, so the flat and bronze looks style it unchanged.
//
// Coordinates are the figure's own 400x560 box. Angles are in degrees; 0 means the limb
// hangs straight down, positive turns it clockwise on screen (so +90 points a limb to
// the viewer's left, 180 points it straight up). "L" and "R" are the viewer's left/right.
import { HANUMAN_BODY } from "./hanuman";

export type Hand = "fist" | "palm";
export type Pose = {
  root?: { x?: number; y?: number; rot?: number }; // move / turn the whole body (turn is about the hips)
  lean?: number; // upper body, about the hips
  head?: number; // tilt, about the neck
  eyes?: "open" | "closed";
  armL: [number, number, Hand?]; // [shoulder, elbow, hand]; elbow is relative to the upper arm
  armR: [number, number, Hand?]; // the mace hand
  legL: [number, number]; // [hip, knee]; knee is relative to the thigh
  legR: [number, number];
  mace?: number | null; // angle of the mace relative to the right forearm; null = no mace
  palmsUp?: boolean; // open palms point straight up (folded hands)
  prop?: "mountain"; // carried on the left palm
  tail?: number;
  halo?: boolean;
  base?: boolean; // lotus pedestal
};

const part = (cls: string) => HANUMAN_BODY.match(new RegExp(`<g class="lyr ${cls}">([\\s\\S]*?)</g>`))?.[1] ?? "";
const HEAD = part("lyr-head");
const HEAD_EYES_CLOSED =
  HEAD.replace(/<ellipse[^>]*class="eye"[^>]*\/>/g, "").replace(/<circle[^>]*class="pupil"[^>]*\/>/g, "") +
  `<path class="detail" d="M179,144 Q186,150 193,144 M207,144 Q214,150 221,144"/>`;
const HALO = part("lyr-bg");
const BASE = part("lyr-base");

const HIP = { x: 200, y: 306 };
const SHOULDER = { L: { x: 146, y: 226 }, R: { x: 254, y: 226 } };
const HIPJOINT = { L: { x: 184, y: 318 }, R: { x: 216, y: 318 } };
const UPPER_ARM = 64;
const FOREARM = 58;
const THIGH = 78;
const SHIN = 74;

const n = (v: number) => +v.toFixed(2);
const capsule = (cls: string, x: number, y: number, w: number, len: number) =>
  `<rect class="${cls}" x="${n(x - w / 2)}" y="${n(y - w / 2)}" width="${w}" height="${n(len + w)}" rx="${w / 2}"/>`;

const rotateAbout = (p: { x: number; y: number }, c: { x: number; y: number }, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) };
};

const mace = (x: number, y: number, rel: number) => {
  // handle runs along the forearm direction (+y here); head beyond the hand
  const hx = x;
  const hy = y + 130;
  return `<g transform="rotate(${rel} ${x} ${y})">
<rect class="gold mace-handle" x="${x - 5}" y="${y - 34}" width="10" height="150" rx="5"/>
<circle class="gold mace-head" cx="${hx}" cy="${hy}" r="30"/>
<path class="detail mace-ridges" d="M${hx - 22},${hy - 20} Q${hx},${hy} ${hx - 22},${hy + 20} M${hx},${hy - 30} L${hx},${hy + 30} M${hx + 22},${hy - 20} Q${hx},${hy} ${hx + 22},${hy + 20}"/>
<path class="gold" d="M${hx - 8},${hy + 28} L${hx},${hy + 52} L${hx + 8},${hy + 28} Z"/>
</g>`;
};

const MOUNTAIN = `<g>
<path class="gold" d="M-62,-36 L-38,-80 L-24,-68 L-4,-124 L22,-76 L36,-90 L62,-36 Z"/>
<path class="muzzle" d="M-4,-124 L-13,-102 L5,-106 Z"/>
${[[-30, -52], [-16, -70], [-2, -96], [10, -60], [24, -48], [-44, -42], [34, -70], [4, -44]]
  .map(([x, y]) => `<circle class="herb" cx="${x}" cy="${y}" r="3.4"/>`)
  .join("")}
</g>`;

const arm = (side: "L" | "R", p: Pose) => {
  const [a1, a2, hand = "fist"] = side === "L" ? p.armL : p.armR;
  const S = SHOULDER[side];
  const ey = S.y + UPPER_ARM;
  const hy = ey + FOREARM;
  const abs = a1 + a2;
  const carriesProp = side === "L" && p.prop;
  let handSvg: string;
  if (hand === "palm" && (p.palmsUp || carriesProp)) {
    // palm drawn upright in screen space, whatever the arm angle
    handSvg = `<g transform="translate(${S.x} ${hy}) rotate(${-abs})">
<rect class="skin" x="-15" y="-46" width="30" height="52" rx="13"/>
<path class="detail" d="M-7,-38 L-7,-22 M0,-42 L0,-24 M7,-38 L7,-22"/>
${carriesProp ? `<g transform="translate(0 -8) scale(1.3)">${MOUNTAIN}</g>` : ""}
</g>`;
  } else if (hand === "palm") {
    handSvg = `<rect class="skin" x="${S.x - 15}" y="${hy - 8}" width="30" height="48" rx="13"/>
<path class="detail" d="M${S.x - 7},${hy + 22} L${S.x - 7},${hy + 36} M${S.x},${hy + 24} L${S.x},${hy + 40} M${S.x + 7},${hy + 22} L${S.x + 7},${hy + 36}"/>`;
  } else {
    handSvg = `<circle class="skin" cx="${S.x}" cy="${hy + 4}" r="15"/>`;
  }
  const maceSvg = side === "R" && p.mace !== null && p.mace !== undefined ? mace(S.x, hy, p.mace) : "";
  return `<g transform="rotate(${a1} ${S.x} ${S.y})">
${capsule("skin", S.x, S.y, 26, UPPER_ARM)}
<path class="gold-line" d="M${S.x - 13},${S.y + 20} L${S.x + 13},${S.y + 20}"/>
<g transform="rotate(${a2} ${S.x} ${ey})">
${capsule("skin", S.x, ey, 24, FOREARM)}
${maceSvg}
${handSvg}
</g>
</g>`;
};

const leg = (side: "L" | "R", p: Pose) => {
  const [h, k] = side === "L" ? p.legL : p.legR;
  const H = HIPJOINT[side];
  const ky = H.y + THIGH;
  const footX = H.x + (side === "L" ? -5 : 5);
  return `<g transform="rotate(${h} ${H.x} ${H.y})">
<g transform="rotate(${k} ${H.x} ${ky})">
${capsule("skin", H.x, ky, 24, SHIN)}
<path class="gold-line" d="M${H.x - 12},${ky + SHIN - 8} L${H.x + 12},${ky + SHIN - 8}"/>
<ellipse class="skin" cx="${footX}" cy="${ky + SHIN + 6}" rx="18" ry="8"/>
</g>
${capsule("cloth", H.x, H.y, 46, THIGH - 16)}
</g>`;
};

export const buildPose = (p: Pose) => {
  const dx = p.root?.x ?? 0;
  const dy = p.root?.y ?? 0;
  const rot = p.root?.rot ?? 0;
  const lean = p.lean ?? 0;
  const head = p.eyes === "closed" ? HEAD_EYES_CLOSED : HEAD;

  let halo = "";
  if (p.halo) {
    const c = rotateAbout(rotateAbout({ x: 200, y: 140 }, HIP, lean), HIP, rot);
    halo = `<g class="lyr lyr-bg" transform="translate(${n(c.x + dx - 200)} ${n(c.y + dy - 140)})">${HALO}</g>`;
  }

  return `${halo}
${p.base === false ? "" : `<g class="lyr lyr-base">${BASE}</g>`}
<g transform="translate(${dx} ${dy}) rotate(${rot} ${HIP.x} ${HIP.y})">
<g transform="rotate(${p.tail ?? 0} 226 300)"><path class="tail" d="M226,300 C300,330 356,290 350,222 C346,184 314,174 316,196 C318,212 336,210 334,197"/></g>
${leg("L", p)}
${leg("R", p)}
<rect class="gold" x="170" y="300" width="60" height="12" rx="3"/>
<path class="cloth2" d="M200,312 L207,362 L193,362 Z"/>
<g transform="rotate(${lean} ${HIP.x} ${HIP.y})">
<rect class="skin" x="188" y="182" width="24" height="22"/>
<path class="skin" d="M148,208 C170,197 230,197 252,208 C267,215 269,234 263,252 C256,276 239,292 226,304 L174,304 C161,292 144,276 137,252 C131,234 133,215 148,208 Z"/>
<path class="detail" d="M172,234 Q186,250 200,240 Q214,250 228,234 M188,262 Q194,267 199,263 M201,263 Q206,267 212,262 M189,280 Q194,284 199,281 M201,281 Q206,284 211,280"/>
<path class="gold-line neck" d="M164,212 Q200,252 236,212"/>
<circle class="gold" cx="200" cy="236" r="6"/>
<g transform="rotate(${p.head ?? 0} 200 195)">${head}</g>
${arm("L", p)}
${arm("R", p)}
</g>
</g>`;
};

// Named poses used by the storyboard. Each one is a still; scenes animate between them.
export const POSES: Record<string, Pose> = {
  // the classic icon: right palm raised in blessing, mace in the left hand
  blessing: { armL: [35, 140, "palm"], armR: [-30, -150], mace: -15, legL: [4, 0], legR: [-4, 0], halo: true },
  // on the shore, looking out: fist on hip, mace resting on the shoulder, wide stance
  heroic: { armL: [40, -110], armR: [-20, -150], mace: 5, legL: [12, -4], legR: [-12, 4], head: -4, halo: true },
  // gathering for the jump: knees bent, arms swung back
  crouch: { root: { y: 44 }, armL: [55, 30], armR: [-55, -30], mace: 150, legL: [48, -96], legR: [-48, 96], lean: 0, base: true },
  // in flight: lead fist forward, mace trailing, one knee bent (scene turns the body sideways)
  flying: { armL: [170, 0], armR: [-15, 0], mace: 0, legL: [5, 0], legR: [-10, 50], tail: 30, base: false },
  // rising with the mountain on his raised palm
  mountain: { root: { y: 50 }, armL: [165, 10, "palm"], prop: "mountain", armR: [-20, -20], mace: 0, legL: [10, 40], legR: [-5, 0], tail: 20, base: false },
  // on one knee, hands folded, eyes closed
  kneel: { root: { y: 74 }, armL: [-10, -131.5, "palm"], armR: [10, 131.5, "palm"], palmsUp: true, mace: null, legL: [0, 180], legR: [-70, 70], eyes: "closed", head: 6, halo: true },
  // hands at the centre of the chest, about to open it
  chest: { armL: [15, -131], armR: [-15, 131], mace: null, legL: [6, 0], legR: [-6, 0], halo: true },
  // seated cross-legged in prayer, eyes closed
  meditate: { root: { y: 150 }, armL: [-10, -131.5, "palm"], armR: [10, 131.5, "palm"], palmsUp: true, mace: null, legL: [80, -150], legR: [-80, 150], eyes: "closed", halo: true },
  // strength: mace raised high, other hand over the heart
  maceRaised: { armR: [-160, -10], mace: 0, armL: [10, -147], legL: [15, -5], legR: [-15, 5], tail: -20 },
};

export const POSE_NAMES = Object.keys(POSES);
