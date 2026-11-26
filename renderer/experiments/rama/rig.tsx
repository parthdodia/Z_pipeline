// Cut-out rig for Rama built from the painted parts sheet (profile facing right).
// Same idea as the Hanuman shadow puppet (forward kinematics, named poses), but every piece is a
// painted PNG from rama-parts-sheet-v1 instead of a vector shape. Coordinates are sheet pixels.
import React from "react";
import { staticFile } from "remotion";

// ---------- 2D affine matrices [a, b, c, d, e, f] (CSS matrix order) ----------
type M = [number, number, number, number, number, number];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const T = (x: number, y: number): M => [1, 0, 0, 1, x, y];
const R = (deg: number): M => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
const S = (sx: number, sy = sx): M => [sx, 0, 0, sy, 0, 0];

// ---------- parts: file, pivot (joint centre in the piece's own pixels), joints for children ----------
type Pt = [number, number];
type Part = { file: string; pivot: Pt; joints?: Record<string, Pt> };
const DIR = "assets/ramayan/rama/parts/";
export const PARTS = {
  // torso has the far upper arm and a thigh stub painted on; the waist cloth covers the stub
  // part-02b: the torso with its painted far arm cut away, so the far arm is a real 3-piece chain
  torso: { file: "part-02b.png", pivot: [150, 555], joints: { neck: [138, 32], shoulderN: [196, 104], shoulderF: [112, 100], belt: [178, 386], hipN: [160, 555], hipF: [138, 548], quiver: [60, 430], cheek: [178, -82] } },
  upperF: { file: "part-07.png", pivot: [71, 52], joints: { elbow: [50, 300] } },
  head: { file: "part-01.png", pivot: [150, 312] },
  cloth: { file: "part-03.png", pivot: [136, 30] },
  upperN: { file: "part-04.png", pivot: [76, 52], joints: { elbow: [59, 300] } },
  foreN: { file: "part-05a.png", pivot: [50, 38], joints: { wrist: [62, 250] } },
  foreF: { file: "part-08.png", pivot: [51, 36], joints: { wrist: [66, 236] } },
  handRelaxed: { file: "part-05b.png", pivot: [62, 14] },
  handFist: { file: "part-06.png", pivot: [48, 14], joints: { grip: [52, 62] } },
  handOpen: { file: "part-11.png", pivot: [31, 16] },
  handF: { file: "part-10.png", pivot: [43, 16], joints: { pinch: [60, 120] } },
  thighN: { file: "part-12.png", pivot: [84, 62], joints: { knee: [99, 334] } },
  shinN: { file: "part-13.png", pivot: [86, 42], joints: { ankle: [75, 302] } },
  footN: { file: "part-14.png", pivot: [62, 42] },
  thighF: { file: "part-15.png", pivot: [87, 62], joints: { knee: [104, 326] } },
  shinF: { file: "part-16.png", pivot: [89, 42], joints: { ankle: [72, 302] } },
  footF: { file: "part-17.png", pivot: [61, 42] },
  bow: { file: "part-18b.png", pivot: [52, 600], joints: { tipTop: [50, 10], tipBottom: [58, 1145] } },
  arrow: { file: "part-19.png", pivot: [40, 26], joints: { tip: [368, 26] } },
  quiver: { file: "part-20.png", pivot: [71, 260] },
} satisfies Record<string, Part>;
type PartName = keyof typeof PARTS;

export type HandShape = "relaxed" | "fist" | "open";
export type RigPose = {
  lean: number; head: number;
  shoulderN: number; elbowN: number; wristN: number; handN: HandShape;
  shoulderF: number; elbowF: number; wristF: number;
  hipN: number; kneeN: number; ankleN: number;
  hipF: number; kneeF: number; ankleF: number;
  cloth: number;
  bow: number | null; // bow angle in the near fist, null = no bow in hand
  arrow: number; // 0 hidden, 1 nocked in the far hand
};

export const RIG_POSES: Record<string, RigPose> = {
  stand: { lean: 0, head: 0, shoulderN: 6, elbowN: -6, wristN: 0, handN: "relaxed", shoulderF: 4, elbowF: -4, wristF: 0, hipN: -3, kneeN: 3, ankleN: 0, hipF: 3, kneeF: 2, ankleF: 0, cloth: 0, bow: null, arrow: 0 },
  holdBow: { lean: 0, head: 0, shoulderN: 10, elbowN: -18, wristN: 8, handN: "fist", shoulderF: 6, elbowF: -6, wristF: 0, hipN: -3, kneeN: 3, ankleN: 0, hipF: 3, kneeF: 2, ankleF: 0, cloth: 0, bow: -8, arrow: 0 },
  raiseBow: { lean: -3, head: -4, shoulderN: -78, elbowN: -6, wristN: 4, handN: "fist", shoulderF: -20, elbowF: -40, wristF: 10, hipN: -12, kneeN: 4, ankleN: 6, hipF: 10, kneeF: 4, ankleF: -6, cloth: -2, bow: 82, arrow: 0 },
  // far-arm angles here are ignored while drawing: a two-bone solver puts the hand at the jaw
  draw: { lean: -5, head: -6, shoulderN: -97, elbowN: -2, wristN: 2, handN: "fist", shoulderF: 112, elbowF: -212, wristF: -10, hipN: -14, kneeN: 4, ankleN: 8, hipF: 12, kneeF: 4, ankleF: -8, cloth: -2, bow: 86, arrow: 1 },
};

export const mixRig = (a: RigPose, b: RigPose, t: number): RigPose => {
  const o = { ...a } as RigPose;
  (Object.keys(a) as (keyof RigPose)[]).forEach((k) => {
    const va = a[k], vb = b[k];
    if (typeof va === "number" && typeof vb === "number") (o as any)[k] = va + (vb - va) * t;
    else (o as any)[k] = t < 0.5 ? va : vb;
  });
  return o;
};

/** Walk cycle on top of a base pose; phase in cycles (0..1 = one full stride). */
export const walkPose = (base: RigPose, phase: number, amount = 1): RigPose => {
  const s = Math.sin(phase * Math.PI * 2), c = Math.cos(phase * Math.PI * 2);
  const lift = (v: number) => Math.max(0, v);
  return {
    ...base,
    hipN: base.hipN + amount * 24 * s,
    hipF: base.hipF - amount * 24 * s,
    kneeN: base.kneeN + amount * 34 * lift(-c),
    kneeF: base.kneeF + amount * 34 * lift(c),
    ankleN: base.ankleN - amount * 10 * s,
    ankleF: base.ankleF + amount * 10 * s,
    shoulderN: base.bow === null ? base.shoulderN - amount * 16 * s : base.shoulderN,
    shoulderF: base.bow === null ? base.shoulderF + amount * 16 * s : base.shoulderF + amount * 10 * s,
    head: base.head + amount * 1.5 * Math.sin(phase * Math.PI * 4),
    cloth: base.cloth - amount * 4 * s,
  };
};

type Placed = { name: PartName; m: M; key: string; opacity?: number; string?: [Pt, Pt, Pt] };

/** Forward kinematics: returns the parts with world matrices, back to front. */
export const solve = (pose: RigPose, x: number, y: number, scale: number, bob = 0): Placed[] => {
  const place = (parent: M, at: Pt, name: PartName, deg: number): M =>
    mul(mul(mul(parent, T(at[0], at[1])), R(deg)), T(-PARTS[name].pivot[0], -PARTS[name].pivot[1]));
  const j = (name: PartName, k: string) => (PARTS[name] as Part).joints![k];

  const root: M = mul(mul(T(x, y + bob), S(scale)), R(pose.lean));
  const torso = mul(root, T(-PARTS.torso.pivot[0], -PARTS.torso.pivot[1]));
  const head = place(torso, j("torso", "neck"), "head", pose.head);
  const cloth = place(torso, j("torso", "belt"), "cloth", pose.cloth);
  const quiver = place(torso, j("torso", "quiver"), "quiver", -18);

  const upperN = place(torso, j("torso", "shoulderN"), "upperN", pose.shoulderN);
  const foreN = place(upperN, j("upperN", "elbow"), "foreN", pose.elbowN);
  const handName: PartName = pose.handN === "fist" ? "handFist" : pose.handN === "open" ? "handOpen" : "handRelaxed";
  const handN = place(foreN, j("foreN", "wrist"), handName, pose.wristN);

  // Far arm: plain forward kinematics. While drawing, its elbow lifts out behind him and the
  // forearm folds behind the head, so the hand at the far cheek is hidden, as seen from this side.
  const upperF = place(torso, j("torso", "shoulderF"), "upperF", pose.shoulderF);
  const foreF = place(upperF, j("upperF", "elbow"), "foreF", pose.elbowF);
  const handF = place(foreF, j("foreF", "wrist"), "handF", pose.wristF);
  const drawing = pose.arrow > 0.5;
  const pt = (m: M, p: Pt): Pt => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];

  const thighN = place(torso, j("torso", "hipN"), "thighN", pose.hipN);
  const shinN = place(thighN, j("thighN", "knee"), "shinN", pose.kneeN);
  const footN = place(shinN, j("shinN", "ankle"), "footN", pose.ankleN - pose.hipN - pose.kneeN + pose.hipN * 0.6);
  const thighF = place(torso, j("torso", "hipF"), "thighF", pose.hipF);
  const shinF = place(thighF, j("thighF", "knee"), "shinF", pose.kneeF);
  const footF = place(shinF, j("shinF", "ankle"), "footF", pose.ankleF - pose.hipF - pose.kneeF + pose.hipF * 0.6);

  const out: Placed[] = [
    { name: "quiver", m: quiver, key: "quiver" },
    { name: "upperF", m: upperF, key: "upperF" },
    ...(drawing ? [] : [{ name: "foreF" as PartName, m: foreF, key: "foreF" }, { name: "handF" as PartName, m: handF, key: "handF" }]),
    { name: "thighF", m: thighF, key: "thighF" },
    { name: "shinF", m: shinF, key: "shinF" },
    { name: "footF", m: footF, key: "footF" },
    { name: "torso", m: torso, key: "torso" },
    { name: "thighN", m: thighN, key: "thighN" },
    { name: "shinN", m: shinN, key: "shinN" },
    { name: "footN", m: footN, key: "footN" },
    { name: "cloth", m: cloth, key: "cloth" },
  ];
  // Bow, live string and arrow. The nock sits at the far cheek, so the arrow and string pass
  // behind the head as seen from this side; the bow itself is in front, in the near hand.
  let bowM: M | null = null;
  let string: [Pt, Pt, Pt] | undefined;
  let nock: Pt | null = null;
  if (pose.bow !== null && pose.handN === "fist") {
    bowM = place(handN, j("handFist", "grip"), "bow", pose.bow - pose.wristN);
    const top = pt(bowM, j("bow", "tipTop")), bot = pt(bowM, j("bow", "tipBottom"));
    const rest: Pt = [(top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2];
    const cheek = pt(torso, j("torso", "cheek"));
    const k = Math.min(1, pose.arrow);
    nock = [rest[0] + (cheek[0] - rest[0]) * k, rest[1] + (cheek[1] - rest[1]) * k];
    string = [top, nock, bot];
  }
  // drawing hand at the far cheek: in front of the torso, behind the head
  if (drawing) out.push({ name: "foreF", m: foreF, key: "foreF" }, { name: "handF", m: handF, key: "handF" });
  if (pose.arrow > 0.01 && nock) {
    const [gx, gy] = pt(handN, j("handFist", "grip"));
    const deg = (Math.atan2(gy - nock[1], gx - nock[0]) * 180) / Math.PI;
    const len = Math.hypot(gx - nock[0], gy - nock[1]) + 70 * scale;
    const sx = len / ((PARTS.arrow.joints.tip[0] - PARTS.arrow.pivot[0]) * scale);
    const arrowM = mul(mul(mul(mul(T(nock[0], nock[1]), R(deg)), S(scale)), S(Math.max(1, sx), 1)), T(-PARTS.arrow.pivot[0], -PARTS.arrow.pivot[1]));
    out.push({ name: "arrow", m: arrowM, key: "arrow", opacity: Math.min(1, pose.arrow * 1.5), string });
    string = undefined;
  }
  out.push({ name: "head", m: head, key: "head" });
  if (bowM) out.push({ name: "bow", m: bowM, key: "bow", string });
  out.push({ name: "upperN", m: upperN, key: "upperN" }, { name: "foreN", m: foreN, key: "foreN" });
  out.push({ name: handName, m: handN, key: "handN" });
  return out;
};

const FAR = "brightness(0.82) saturate(0.85) hue-rotate(-8deg)"; // far side: darker, pulled back from violet

export const Rig: React.FC<{ pose: RigPose; x: number; y: number; scale: number; bob?: number; debug?: boolean }> = ({ pose, x, y, scale, bob = 0, debug = false }) => {
  const placed = solve(pose, x, y, scale, bob);
  return (
    <>
      {placed.map((p) => (
        <React.Fragment key={p.key}>
          <img src={staticFile(DIR + PARTS[p.name].file)} style={{
            position: "absolute", left: 0, top: 0, transformOrigin: "0 0",
            transform: `matrix(${p.m.join(",")})`,
            filter: /F$/.test(p.key) ? FAR : undefined, opacity: p.opacity ?? 1,
          }} />
          {p.string && (
            <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
              <polyline points={p.string.map((q) => q.join(",")).join(" ")} fill="none" stroke="#e9dcc0" strokeWidth={2.2 * scale} strokeOpacity={0.85} />
            </svg>
          )}
        </React.Fragment>
      ))}
      {debug && placed.map((p) => {
        const [px, py] = PARTS[p.name].pivot;
        const wx = p.m[0] * px + p.m[2] * py + p.m[4], wy = p.m[1] * px + p.m[3] * py + p.m[5];
        return <div key={`d${p.key}`} style={{ position: "absolute", left: wx - 6, top: wy - 6, width: 12, height: 12, borderRadius: 6, background: "#f22", border: "2px solid #fff" }} />;
      })}
    </>
  );
};
