// Hanuman as a jointed leather shadow puppet, drawn in profile (facing right),
// the way traditional shadow-theatre puppets are cut. Original drawing.
// Forward kinematics are done here so joints, mace and control rods share one world space.
import React from "react";
import { apply, chain, clamp, css, lerp, R, S, T, type M } from "./kit";

export const INK = "#2b1206";
export const HOLE = "#fff2cf";
export const SKIN = "#d65a1f";
export const SKIN_DK = "#a8401a";
export const MUZZLE = "#f1b25c";
export const DHOTI = "#3d7a3a";
export const GOLD = "#efb532";
export const RED = "#a3231b";

export type Hand = "fist" | "open";
export type Pose = {
  lean: number; head: number;
  armF: number; elbowF: number; armB: number; elbowB: number;
  hipF: number; kneeF: number; hipB: number; kneeB: number;
  footF: number; footB: number;
  tail: number; // how far the tail curls up (degrees of turn)
  handF: Hand; handB: Hand;
  eyes: number; // 1 open, 0 closed
};

export const POSES: Record<string, Pose> = {
  stand: { lean: 0, head: 0, armF: 8, elbowF: 10, armB: -6, elbowB: 8, hipF: 6, kneeF: 6, hipB: -6, kneeB: 4, footF: 0, footB: 0, tail: 210, handF: "fist", handB: "fist", eyes: 1 },
  heroic: { lean: -4, head: -4, armF: 22, elbowF: 70, armB: -18, elbowB: 70, hipF: 14, kneeF: 4, hipB: -16, kneeB: 4, footF: 0, footB: 0, tail: 250, handF: "fist", handB: "fist", eyes: 1 },
  crouch: { lean: 28, head: -16, armF: -30, elbowF: 30, armB: -45, elbowB: 25, hipF: 95, kneeF: 120, hipB: 60, kneeB: 125, footF: -10, footB: -20, tail: 160, handF: "fist", handB: "fist", eyes: 1 },
  fly: { lean: 8, head: -8, armF: 165, elbowF: 5, armB: 150, elbowB: 10, hipF: -10, kneeF: 35, hipB: -30, kneeB: 45, footF: 40, footB: 40, tail: 120, handF: "open", handB: "fist", eyes: 1 },
  flyCarry: { lean: 4, head: -10, armF: 70, elbowF: 70, armB: 55, elbowB: 80, hipF: -15, kneeF: 30, hipB: -35, kneeB: 50, footF: 40, footB: 40, tail: 140, handF: "open", handB: "open", eyes: 1 },
  ponder: { lean: 6, head: 14, armF: 30, elbowF: 135, armB: -8, elbowB: 10, hipF: 4, kneeF: 4, hipB: -6, kneeB: 4, footF: 0, footB: 0, tail: 200, handF: "fist", handB: "fist", eyes: 1 },
  lift: { lean: -8, head: -22, armF: 172, elbowF: 8, armB: 30, elbowB: 60, hipF: 18, kneeF: 18, hipB: -22, kneeB: 10, footF: 0, footB: 0, tail: 240, handF: "open", handB: "fist", eyes: 1 },
  kneel: { lean: 8, head: 10, armF: 40, elbowF: 105, armB: 38, elbowB: 110, hipF: 90, kneeF: 92, hipB: -5, kneeB: 95, footF: 0, footB: -60, tail: 170, handF: "open", handB: "open", eyes: 1 },
  kneelBow: { lean: 22, head: 26, armF: 48, elbowF: 112, armB: 46, elbowB: 116, hipF: 90, kneeF: 92, hipB: -5, kneeB: 95, footF: 0, footB: -60, tail: 165, handF: "open", handB: "open", eyes: 0 },
  chest: { lean: -2, head: -6, armF: 20, elbowF: 125, armB: 10, elbowB: 120, hipF: 6, kneeF: 6, hipB: -6, kneeB: 4, footF: 0, footB: 0, tail: 220, handF: "fist", handB: "fist", eyes: 1 },
  chestOpen: { lean: -6, head: -14, armF: 55, elbowF: 40, armB: -30, elbowB: 40, hipF: 6, kneeF: 6, hipB: -6, kneeB: 4, footF: 0, footB: 0, tail: 250, handF: "open", handB: "open", eyes: 1 },
  meditate: { lean: 0, head: 4, armF: 30, elbowF: 115, armB: 28, elbowB: 120, hipF: 95, kneeF: 160, hipB: 80, kneeB: 165, footF: 70, footB: 70, tail: 230, handF: "open", handB: "open", eyes: 0 },
  maceUp: { lean: -6, head: -12, armF: 168, elbowF: 6, armB: 35, elbowB: 120, hipF: 18, kneeF: 4, hipB: -18, kneeB: 4, footF: 0, footB: 0, tail: 250, handF: "fist", handB: "open", eyes: 1 },
  heartHand: { lean: 2, head: 6, armF: 35, elbowF: 125, armB: 6, elbowB: 25, hipF: 8, kneeF: 4, hipB: -8, kneeB: 4, footF: 0, footB: 0, tail: 215, handF: "open", handB: "fist", eyes: 0.3 },
  offer: { lean: 6, head: 6, armF: 78, elbowF: 22, armB: 4, elbowB: 14, hipF: 8, kneeF: 4, hipB: -8, kneeB: 4, footF: 0, footB: 0, tail: 225, handF: "open", handB: "fist", eyes: 1 },
  bless: { lean: -2, head: -4, armF: 60, elbowF: 95, armB: 2, elbowB: 12, hipF: 10, kneeF: 4, hipB: -10, kneeB: 4, footF: 0, footB: 0, tail: 235, handF: "open", handB: "fist", eyes: 1 },
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const out = { ...a } as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    const va = a[k], vb = b[k];
    (out as any)[k] = typeof va === "number" ? lerp(va, vb as number, t) : t < 0.5 ? va : vb;
  });
  return out;
};

/** Keyframed pose: [[time, poseName, ease?], ...]. */
export const poseAt = (t: number, keys: [number, keyof typeof POSES | Pose][], dur = 0.5): Pose => {
  const get = (p: keyof typeof POSES | Pose) => (typeof p === "string" ? POSES[p] : p);
  let pose = get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [time, p] = keys[i];
    const k = clamp((t - time) / dur);
    if (k <= 0) break;
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    pose = mixPose(pose, get(p), e);
  }
  return pose;
};

// ---------- part shapes (local coords; joints at origin, limbs hang toward +y) ----------
const TORSO = "M -55 20 C -75 -60 -82 -180 -58 -262 C -45 -305 25 -318 55 -292 C 98 -252 108 -172 82 -110 C 66 -66 60 -22 56 20 Z";
const TORSO_DOTS = "M -40 -270 C 0 -240 40 -140 52 -10";
const NECKLACE = "M -28 -292 C -10 -248 40 -232 78 -250";
const UPPER_ARM = "M -31 -12 C -37 50 -29 118 -23 150 L 23 150 C 29 110 35 50 31 -12 C 22 -34 -22 -34 -31 -12 Z";
const FOREARM = "M -23 0 C -25 50 -21 108 -17 135 L 17 135 C 21 100 25 50 23 0 Z";
const FIST = "M -20 -2 C -28 18 -26 46 -6 54 C 16 58 28 42 25 18 C 23 4 14 -4 0 -4 Z";
const PALM = "M -17 -2 C -24 30 -22 70 -10 88 C 0 98 15 92 18 72 C 22 42 20 14 15 -2 Z M 14 18 C 30 22 36 36 30 46 C 24 42 20 36 16 34 Z";
const THIGH = "M -58 -24 C -76 60 -64 152 -42 182 L 42 182 C 58 124 64 40 54 -24 Z";
const THIGH_DOTS = "M -44 168 L 38 168";
const SHIN = "M -27 0 C -31 60 -22 140 -16 180 L 18 180 C 24 130 30 60 27 0 Z";
const FOOT = "M -20 -6 C -22 14 -12 28 8 28 L 72 28 C 84 26 84 12 70 8 C 42 2 22 -4 18 -10 Z";
const HEAD = "M -50 -60 C -72 -100 -56 -152 -10 -162 C 26 -167 56 -146 63 -118 C 71 -112 75 -104 73 -98 C 89 -92 105 -84 107 -72 C 108 -63 101 -59 93 -59 C 97 -53 93 -45 81 -43 C 83 -30 66 -16 40 -17 C 10 -18 -20 -25 -40 -40 Z";
const MUZZLE_P = "M 52 -100 C 76 -97 105 -85 107 -72 C 108 -63 101 -59 93 -59 C 97 -53 93 -45 81 -43 C 83 -30 66 -18 44 -20 C 36 -48 40 -80 52 -100 Z";
const CROWN = "M -50 -142 L 50 -148 L 43 -176 L 30 -181 L 36 -206 L 20 -211 L 24 -242 L 10 -247 L 6 -292 L 0 -310 L -6 -292 L -10 -247 L -24 -242 L -20 -211 L -36 -206 L -30 -181 L -43 -175 Z";
const CROWN_DOTS = "M -40 -160 L 40 -165 M -24 -196 L 24 -199 M -12 -228 L 12 -230";
const MACE_HANDLE = "M -9 60 L -9 -170 L 9 -170 L 9 60 Z";

const Part = ({ m, d, fill, dots, dotsColor = HOLE, sw = 5 }: { m: M; d: string; fill: string; dots?: string; dotsColor?: string; sw?: number }) => (
  <g transform={css(m)}>
    <path d={d} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    {dots ? <path d={dots} fill="none" stroke={dotsColor} strokeWidth={7} strokeLinecap="round" strokeDasharray="0 15" /> : null}
  </g>
);
const Rivet = ({ m }: { m: M }) => {
  const p = apply(m, 0, 0);
  return <circle cx={p.x} cy={p.y} r={6 * Math.hypot(m[0], m[1])} fill={GOLD} stroke={INK} strokeWidth={2.5} />;
};

/** Mace (gada): grip at origin, head up. */
export const Mace = ({ m }: { m: M }) => (
  <g transform={css(m)}>
    <path d={MACE_HANDLE} fill={GOLD} stroke={INK} strokeWidth={5} />
    <path d="M 0 -170 L 0 50" stroke={RED} strokeWidth={6} strokeDasharray="10 14" />
    <circle cx={0} cy={-232} r={68} fill={GOLD} stroke={INK} strokeWidth={6} />
    <path d="M -66 -232 C -40 -212 40 -212 66 -232 M -60 -258 C -30 -244 30 -244 60 -258 M -60 -206 C -30 -194 30 -194 60 -206" fill="none" stroke={RED} strokeWidth={6} />
    <path d="M -50 -232 L 50 -232" stroke={HOLE} strokeWidth={8} strokeLinecap="round" strokeDasharray="0 16" />
    <path d="M -14 -296 L 0 -330 L 14 -296 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={58} r={14} fill={GOLD} stroke={INK} strokeWidth={5} />
  </g>
);

/** Heart of light with two lamp flames (Rama and Sita shown as flames, not figures). */
export const HeartLight = ({ x, y, s, t, glow }: { x: number; y: number; s: number; t: number; glow: number }) => {
  const f = (k: number) => 1 + 0.08 * Math.sin(t * 11 + k) + 0.05 * Math.sin(t * 17 + k * 2);
  const flame = (fx: number, k: number) => (
    <g transform={`translate(${fx},4) scale(${0.9 * f(k)},${f(k + 1)})`}>
      <path d="M 0 -46 C 16 -24 20 -6 12 6 C 6 14 -6 14 -12 6 C -20 -6 -16 -24 0 -46 Z" fill="#ffe7a0" />
      <path d="M 0 -28 C 8 -14 9 -4 5 3 C 2 7 -2 7 -5 3 C -9 -4 -8 -14 0 -28 Z" fill="#ffffff" />
      <ellipse cx={0} cy={16} rx={16} ry={5} fill={GOLD} stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={glow}>
      <circle r={150} fill="url(#hglow)" />
      <path d="M 0 60 C -40 30 -86 4 -86 -34 C -86 -64 -60 -80 -38 -80 C -20 -80 -6 -70 0 -56 C 6 -70 20 -80 38 -80 C 60 -80 86 -64 86 -34 C 86 4 40 30 0 60 Z" fill="#c8281c" stroke={INK} strokeWidth={5} />
      <path d="M 0 44 C -32 20 -70 0 -70 -32 C -70 -54 -50 -66 -34 -66 C -18 -66 -6 -56 0 -44 C 6 -56 18 -66 34 -66 C 50 -66 70 -54 70 -32 C 70 0 32 20 0 44 Z" fill="none" stroke={HOLE} strokeWidth={6} strokeLinecap="round" strokeDasharray="0 13" />
      {flame(-28, 0)}
      {flame(28, 2.3)}
    </g>
  );
};

export type PuppetProps = {
  x: number; y: number; scale?: number; rot?: number; flip?: boolean;
  pose: Pose; t: number;
  mace?: { hand: "F" | "B"; angle: number } | null;
  chestOpen?: number; heart?: number; heartName?: number;
  rods?: boolean; opacity?: number;
};

export type RigInput = { x: number; y: number; scale?: number; rot?: number; flip?: boolean; pose: Pose; t: number };

/** Forward kinematics: world matrices for every joint. */
export const rig = ({ x, y, scale = 1, rot = 0, flip = false, pose, t }: RigInput) => {
  const O = chain(T(x, y), S(flip ? -scale : scale, scale), R(rot));
  // Tiny idle sway, like a puppet held on sticks.
  const sway = Math.sin(t * 2.1) * 1.5;
  const pelvis = chain(O, R(sway * 0.4));
  const torso = chain(pelvis, R(pose.lean + sway * 0.3));
  const neck = chain(torso, T(8, -300), R(pose.head + Math.sin(t * 1.7 + 1) * 2));
  const arm = (side: "F" | "B") => {
    const sh = side === "F" ? chain(torso, T(6, -262)) : chain(torso, T(-8, -258));
    const ua = chain(sh, R(-(side === "F" ? pose.armF : pose.armB) + Math.sin(t * 2.3 + (side === "F" ? 0 : 2)) * 2));
    const fa = chain(ua, T(0, 150), R(-(side === "F" ? pose.elbowF : pose.elbowB)));
    const hand = chain(fa, T(0, 132));
    return { sh: ua, fa, hand };
  };
  const leg = (side: "F" | "B") => {
    const hip = side === "F" ? chain(pelvis, T(10, 0)) : chain(pelvis, T(-10, -4));
    const hipA = side === "F" ? pose.hipF : pose.hipB;
    const kneeA = side === "F" ? pose.kneeF : pose.kneeB;
    const footA = side === "F" ? pose.footF : pose.footB;
    const th = chain(hip, R(-hipA));
    const sh = chain(th, T(0, 182), R(kneeA));
    // Keep the sole roughly level by undoing thigh/shin rotation, then apply the foot angle.
    const ft = chain(sh, T(0, 178), R(hipA - kneeA - footA));
    return { th, sh, ft };
  };
  return { O, pelvis, torso, neck, aF: arm("F"), aB: arm("B"), lF: leg("F"), lB: leg("B") };
};

export const Puppet = ({ x, y, scale = 1, rot = 0, flip = false, pose, t, mace = null, chestOpen = 0, heart = 0, rods = true, opacity = 1 }: PuppetProps) => {
  const { pelvis, torso, neck, aF, aB, lF, lB } = rig({ x, y, scale, rot, flip, pose, t });

  // Tail: a tapered strip built from a curling centre line.
  const tailBase = chain(pelvis, T(-52, -12));
  const N = 22, L = 420;
  const pts: { x: number; y: number }[] = [];
  let px = 0, py = 0, ang = 120;
  for (let i = 0; i <= N; i++) {
    pts.push({ x: px, y: py });
    const k = i / N;
    ang = 120 + pose.tail * Math.pow(k, 1.25) + Math.sin(t * 2.4 - i * 0.35) * 6 * k;
    px += Math.cos((ang * Math.PI) / 180) * (L / N);
    py += Math.sin((ang * Math.PI) / 180) * (L / N);
  }
  const left: string[] = [], right: string[] = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, N)], o = pts[Math.max(i - 1, 0)];
    const dx = q.x - o.x, dy = q.y - o.y, len = Math.hypot(dx, dy) || 1;
    const w = lerp(20, 6, i / N);
    left.push(`${(p.x - (dy / len) * w).toFixed(1)} ${(p.y + (dx / len) * w).toFixed(1)}`);
    right.unshift(`${(p.x + (dy / len) * w).toFixed(1)} ${(p.y - (dx / len) * w).toFixed(1)}`);
  });
  const tailD = `M ${left.join(" L ")} L ${right.join(" L ")} Z`;
  const tailDots = `M ${pts.slice(1, -2).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")}`;

  const hand = (m: M, kind: Hand) => <Part m={m} d={kind === "fist" ? FIST : PALM} fill={SKIN} />;
  const maceM = mace ? (() => {
    const hm = mace.hand === "F" ? aF.hand : aB.hand;
    const p = apply(hm, 0, 26);
    return chain(T(p.x, p.y), S(flip ? -scale : scale, scale), R(rot + mace.angle));
  })() : null;

  const eye = pose.eyes;
  const open = clamp(chestOpen);

  const rodFrom = (m: M, dx = 0, dy = 0) => {
    const p = apply(m, dx, dy);
    return <line x1={p.x} y1={p.y} x2={p.x + (p.x - 540) * 0.08 + 40} y2={2300} stroke={INK} strokeWidth={4} opacity={0.55} />;
  };

  return (
    <g opacity={opacity} style={{ mixBlendMode: "multiply" }}>
      {rods ? (<g>{rodFrom(aF.hand, 0, 20)}{rodFrom(aB.hand, 0, 20)}{rodFrom(torso, 10, -150)}</g>) : null}
      {/* far side */}
      <Part m={aB.sh} d={UPPER_ARM} fill={SKIN_DK} dots="M 0 30 L 0 120" />
      <Part m={aB.fa} d={FOREARM} fill={SKIN_DK} dots="M -14 118 L 14 118" dotsColor={GOLD} />
      {hand(aB.hand, pose.handB)}
      {mace && mace.hand === "B" && maceM ? <Mace m={maceM} /> : null}
      <Part m={lB.th} d={THIGH} fill="#2e5e2c" dots={THIGH_DOTS} />
      <Part m={lB.sh} d={SHIN} fill={SKIN_DK} dots="M -18 160 L 18 160" dotsColor={GOLD} />
      <Part m={lB.ft} d={FOOT} fill={SKIN_DK} />
      <g transform={css(tailBase)}>
        <path d={tailD} fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={tailDots} fill="none" stroke={HOLE} strokeWidth={6} strokeLinecap="round" strokeDasharray="0 22" />
      </g>
      {/* body */}
      <Part m={torso} d={TORSO} fill={SKIN} dots={TORSO_DOTS} />
      <g transform={css(torso)}>
        <path d={NECKLACE} fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
        <path d={NECKLACE} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeDasharray="0 18" />
        <path d="M -58 4 L 58 4 L 58 26 L -58 26 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
        <path d="M -48 15 L 50 15" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeDasharray="0 14" />
        {/* chest: cavity + heart + two doors */}
        {open > 0 || heart > 0 ? (
          <>
            {open > 0 ? <ellipse cx={42} cy={-178} rx={44 * open + 2} ry={60} fill="#1a0803" /> : null}
            <HeartLight x={42} y={-178} s={0.42 + 0.12 * open} t={t} glow={Math.max(heart, open)} />
          </>
        ) : null}
        <g transform={`translate(-2,0) scale(${1 - open * 0.92},1) translate(2,0)`}>
          <path d="M -2 -238 C 20 -240 42 -238 42 -238 L 42 -118 C 30 -118 8 -120 -2 -122 Z" fill={SKIN} stroke={open > 0.02 ? INK : "none"} strokeWidth={4} opacity={open > 0.02 ? 1 : 0} />
        </g>
        <g transform={`translate(86,0) scale(${1 - open * 0.92},1) translate(-86,0)`}>
          <path d="M 42 -238 C 64 -236 86 -228 86 -222 L 80 -120 C 66 -118 54 -118 42 -118 Z" fill={SKIN_DK} stroke={open > 0.02 ? INK : "none"} strokeWidth={4} opacity={open > 0.02 ? 1 : 0} />
        </g>
      </g>
      <Part m={chain(pelvis, T(56, 16), R(Math.sin(t * 2) * 4))} d="M -8 0 C 4 50 0 110 14 150 L 30 146 C 22 100 24 50 12 0 Z" fill={RED} dots="M 6 20 L 16 130" />
      <Part m={lF.th} d={THIGH} fill={DHOTI} dots={THIGH_DOTS} />
      <Part m={lF.sh} d={SHIN} fill={SKIN} dots="M -18 160 L 18 160" dotsColor={GOLD} />
      <Part m={lF.ft} d={FOOT} fill={SKIN} />
      {/* head */}
      <g transform={css(neck)}>
        <path d="M -26 12 L -24 -36 L 28 -36 L 30 12 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d={HEAD} fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={MUZZLE_P} fill={MUZZLE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 60 -48 C 70 -44 80 -44 88 -50" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <circle cx={100} cy={-76} r={4} fill={INK} />
        {/* eye: a punched almond that lets the lamp through */}
        {eye > 0.15 ? (
          <g transform={`translate(46,-112) scale(1,${eye})`}>
            <path d="M -18 0 C -8 -12 10 -12 20 0 C 10 9 -8 9 -18 0 Z" fill={HOLE} stroke={INK} strokeWidth={4} />
            <circle cx={5} cy={0} r={5.5} fill={INK} />
          </g>
        ) : (
          <path d="M 28 -110 C 38 -102 54 -102 64 -110" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        )}
        <path d="M 22 -128 C 36 -138 58 -136 70 -122" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M 30 -152 C 40 -140 60 -132 72 -126" fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" />
        {/* ear + kundala */}
        <path d="M -6 -104 C -32 -110 -36 -74 -10 -72 C -18 -80 -18 -96 -6 -104 Z" fill={SKIN_DK} stroke={INK} strokeWidth={4} />
        <circle cx={-14} cy={-50} r={15} fill={GOLD} stroke={INK} strokeWidth={4} />
        <circle cx={-14} cy={-50} r={5} fill={HOLE} />
        {/* crown */}
        <path d={CROWN} fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={CROWN_DOTS} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeDasharray="0 15" />
        <circle cx={0} cy={-262} r={8} fill={HOLE} stroke={INK} strokeWidth={3} />
        <path d="M -52 -150 C -82 -150 -100 -126 -96 -96 C -84 -116 -70 -126 -48 -128 Z" fill={RED} stroke={INK} strokeWidth={4} />
      </g>
      {/* near arm */}
      <Part m={aF.sh} d={UPPER_ARM} fill={SKIN} dots="M 0 30 L 0 120" />
      <g transform={css(aF.sh)}><path d="M -30 34 L 30 34" stroke={GOLD} strokeWidth={14} /><path d="M -24 34 L 24 34" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeDasharray="0 12" /></g>
      <Part m={aF.fa} d={FOREARM} fill={SKIN} dots="M -14 118 L 14 118" dotsColor={GOLD} />
      {hand(aF.hand, pose.handF)}
      {mace && mace.hand === "F" && maceM ? <Mace m={maceM} /> : null}
      <Rivet m={aF.sh} /><Rivet m={aF.fa} /><Rivet m={lF.th} /><Rivet m={lF.sh} /><Rivet m={chain(torso, T(8, -300))} />
    </g>
  );
};
