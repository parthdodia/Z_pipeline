// Gilded Facet: 5-second motion pilot (no audio).
// Shows the style and the procedural motion system: blinks, breathing, hair and earring sway,
// lamp light travelling across the facets, and an expression change (serene -> determined).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { noise2D, noise3D } from "@remotion/noise";
import { interpolatePath } from "@remotion/paths";
import { clamp, lerp, morph, project, ramp, render, rotate, shade, norm, type Light, type V3, type View } from "./facet";
import { BODY, DETERMINED, HEAD, haloMesh, SERENE } from "./model";

export const PILOT_FPS = 30;
export const PILOT_FRAMES = 150;

const INK = "#1d0c10";
const DOT = "#fff1cc";

// Eye shapes in eye-local units (right eye; the left eye is mirrored).
const EYE_SERENE = "M -38 4 C -26 -18 16 -24 40 -4 C 24 14 -16 18 -38 4 Z";
const EYE_DET = "M -38 4 C -24 -9 16 -15 40 -6 C 24 12 -16 16 -38 4 Z";
const LID_SERENE = "M -46 -46 L 48 -46 L 40 -4 C 16 -24 -26 -18 -38 4 Z";
const LID_DET = "M -46 -46 L 48 -46 L 40 -6 C 16 -15 -24 -9 -38 4 Z";
const LID_SHUT = "M -46 -46 L 48 -46 L 40 -4 C 24 14 -16 18 -38 4 Z";

const blinkAt = (t: number, t0: number) => clamp(1 - Math.abs(t - t0) / 0.11);

export const GildedPilot = () => {
  const frame = useCurrentFrame();
  const t = frame / PILOT_FPS;

  // ---------- timeline ----------
  const wake = ramp(t, 0.15, 0.9); // lamp ignites, face emerges
  const emo = ramp(t, 2.55, 3.35); // serene -> determined
  const lidsOpen = ramp(t, 0.85, 1.25);
  const blink = Math.max(1 - lidsOpen, blinkAt(t, 2.05), blinkAt(t, 4.3));
  const breath = Math.sin((t / 3.4) * Math.PI * 2);

  // ---------- camera ----------
  const s = 1.08 * lerp(1, 1.06, t / 5);
  const view: View = { cx: 540, cy: 805 + breath * 4 * s, s: s * 1.16 };
  const bodyView: View = { cx: 540, cy: 880 + breath * 6 * s, s: s * 0.92 };

  // ---------- lamp: an aarti arc across the foreground, flickering ----------
  const phase = lerp(-1.25, 1.35, t / 5);
  const lampX = 540 + 320 * Math.sin(phase), lampY = 1740 - 60 * Math.cos(phase);
  const flicker = 1 + 0.07 * noise2D("flame", t * 6, 0) + 0.04 * noise2D("flame", t * 15, 3);
  const power = (0.25 + 1.0 * wake + 0.28 * Math.sin(Math.PI * clamp((t - 2.5) / 1.2))) * flicker;
  const light: Light = { pos: [(lampX - 540) / view.s, (lampY - 805) / view.s, 420], power };

  // ---------- head pose ----------
  const yaw = 5 * Math.sin(t * 0.75) + 2 * noise2D("yaw", t * 0.4, 0);
  const pitch = -3 + 2 * noise2D("pitch", t * 0.3, 1) + 5 * emo;
  const roll = 1.6 * noise2D("roll", t * 0.35, 2) - 1.2 * emo;
  const tf = (p: V3) => rotate(p, yaw, pitch, roll);

  const headVerts = morph(morph(HEAD.verts, SERENE, 1 - emo), DETERMINED, emo);
  const head = render(headVerts, HEAD.facets, tf, view, light, "h");
  const body = render(
    Object.fromEntries(Object.entries(BODY.verts).map(([k, p]) => [k, [p[0], p[1] - (p[1] > 380 ? breath * 5 : 0), p[2]] as V3])),
    BODY.facets, (p) => p, bodyView, light, "b",
  );
  const halo = haloMesh(16, 270, 400, t * 4);
  const haloF = render(halo.verts, halo.facets, (p) => [p[0] + yaw * 3, p[1] - 170, p[2] - 260], { ...view, cy: 805 }, light, "o");

  const P = (p: V3) => project(tf(p), view);
  const PB = (p: V3) => project(p, bodyView);
  const poly = (pts: { x: number; y: number }[]) => "M " + pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L ");

  // ---------- eyes ----------
  const eye = (side: 1 | -1) => {
    const c = P([96 * side, -54, 84]);
    const look = 4 * noise2D("gaze", t * 0.5, 0) + yaw * 0.4;
    const shape = interpolatePath(emo, EYE_SERENE, EYE_DET);
    const lidOpen = interpolatePath(emo, LID_SERENE, LID_DET);
    const lid = interpolatePath(blink, lidOpen, LID_SHUT);
    const id = side > 0 ? "R" : "L";
    const lidCol = shade("skin", norm([0, -0.35, 1]), [98 * side, -60, 84], light).fill;
    const catch_ = (lampX - 540) / 540;
    return (
      <g key={id} transform={`translate(${c.x.toFixed(1)},${c.y.toFixed(1)}) scale(${(side * view.s * 1.22 * Math.cos((yaw * Math.PI) / 180)).toFixed(3)},${(view.s * 1.22).toFixed(3)}) rotate(${roll})`}>
        <defs>
          <clipPath id={`eye${id}`}><path d={shape} /></clipPath>
          <clipPath id={`eyeo${id}`}><path d={shape} transform="scale(1.25)" /></clipPath>
        </defs>
        <path d={shape} fill="#f2e2c4" />
        <g clipPath={`url(#eye${id})`}>
          <circle cx={side * look + 1} cy={2} r={16} fill="#d69a2c" stroke="#5a2a10" strokeWidth={3} />
          <circle cx={side * look + 1} cy={2} r={7.5} fill={INK} />
          <circle cx={side * look + 1 + side * catch_ * 5} cy={-4} r={3.6} fill="#fff8e6" opacity={0.6 + 0.4 * wake} />
          <path d={lid} fill={lidCol} />
        </g>
        <g clipPath={`url(#eyeo${id})`}><path d={lid} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
        <path d="M -30 10 C -12 18 16 16 34 4" fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
      </g>
    );
  };

  // ---------- mouth and nostrils ----------
  const lc = P(headVerts["LMouthCorner"]), rc = P(headVerts["MouthCorner"]), mc = P(headVerts["c_lip"]);
  const ctrl = { x: 2 * mc.x - (lc.x + rc.x) / 2, y: 2 * mc.y - (lc.y + rc.y) / 2 };
  const mouth = `M ${lc.x} ${lc.y} Q ${ctrl.x} ${ctrl.y} ${rc.x} ${rc.y}`;
  const nostrils = [-1, 1].map((sd) => P([13 * sd, 30, 158]));

  // ---------- tilak and crown dots ----------
  const tilak = poly([[-24, -212, 72], [-10, -124, 88], [0, -116, 89], [10, -124, 88], [24, -212, 72]].map((p) => P(p as V3)));
  const tilakLine = poly([[0, -206, 74], [0, -132, 88]].map((p) => P(p as V3)));
  const bandDots = [1, -1].map((sd) => poly([[24, -252, 98], [72, -252, 91], [150, -247, 43], [196, -236, -8]].map(([x, y, z]) => P([x * sd, y, z]))));

  // ---------- earrings (pendulum) ----------
  const earring = (side: 1 | -1) => {
    const pivot = P([252 * side, 14, -12]);
    const swing = -roll * 1.4 - yaw * 0.6 + 7 * noise2D("ear", t * 0.9, side);
    const r = 30 * view.s;
    const facets = Array.from({ length: 6 }).map((_, i) => {
      const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
      const nrm = norm([Math.cos((a0 + a1) / 2) * 0.7, Math.sin((a0 + a1) / 2) * 0.7, 1]);
      const { fill } = shade("gold", nrm, [252 * side, 60, 0], light);
      return <path key={i} d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} L ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill={fill} stroke={fill} strokeWidth={1} />;
    });
    return (
      <g key={side} transform={`translate(${pivot.x},${pivot.y}) rotate(${swing})`}>
        <line x1={0} y1={0} x2={0} y2={18 * view.s} stroke="#e8b850" strokeWidth={4 * view.s} />
        <g transform={`translate(0,${18 * view.s + r})`}>
          {facets}
          <circle r={r * 0.32} fill={shade("gem", norm([0.2, -0.3, 1]), [252 * side, 60, 10], light).fill} />
          <circle r={r * 0.72} fill="none" stroke={DOT} strokeWidth={3.5 * s} strokeDasharray={`0 ${8 * s}`} strokeLinecap="round" opacity={0.85} />
        </g>
      </g>
    );
  };

  // ---------- hair locks (behind the ears, over the shoulders) ----------
  const locks = [
    { root: [182, -196, -40], end: [330, 400], w: 96, seed: 1 },
    { root: [204, -140, -52], end: [410, 330], w: 84, seed: 2 },
    { root: [200, -96, -56], end: [280, 480], w: 74, seed: 3 },
  ];
  const hair = [1, -1].flatMap((sd) =>
    locks.map((l) => {
      const root = P([l.root[0] * sd, l.root[1], l.root[2]] as V3);
      const end = PB([l.end[0] * sd, l.end[1], 0]);
      const N = 12;
      const edgeA: { x: number; y: number }[] = [], edgeB: { x: number; y: number }[] = [], spine: { x: number; y: number }[] = [];
      for (let i = 0; i <= N; i++) {
        const k = i / N;
        const sway = noise3D("hair", l.seed * 3 + sd, k * 1.2, t * 0.55) * 30 * k * s;
        spine.push({ x: lerp(root.x, end.x, k) + sd * Math.sin(Math.PI * k) * 40 * s + sway, y: lerp(root.y, end.y, k) + Math.abs(sway) * 0.2 });
      }
      spine.forEach((p, i) => {
        const a = spine[Math.max(0, i - 1)], b = spine[Math.min(N, i + 1)];
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const w = lerp(l.w, 6, Math.pow(i / N, 1.3)) * s * 0.5;
        edgeA.push({ x: p.x - (dy / len) * w, y: p.y + (dx / len) * w });
        edgeB.push({ x: p.x + (dy / len) * w, y: p.y - (dx / len) * w });
      });
      const fa = shade("hair", norm([-0.6, -0.2, 0.8]), [l.end[0] * sd, 150, 0], light).fill;
      const fb = shade("hair", norm([0.3 * sd, 0.55, 0.78]), [l.end[0] * sd, 150, 0], light).fill;
      const half = (edge: { x: number; y: number }[]) => poly([...edge, ...spine.slice().reverse()]) + " Z";
      return (
        <g key={`${sd}-${l.seed}`}>
          <path d={half(edgeA)} fill={fa} stroke={fa} strokeWidth={1} />
          <path d={half(edgeB)} fill={fb} stroke={fb} strokeWidth={1} />
          <path d={poly(edgeB)} fill="none" stroke="#e2aa5c" strokeWidth={2.6} strokeLinecap="round" opacity={0.75 * wake} />
        </g>
      );
    }),
  );

  // ---------- scarf (uttariya) across the chest, folds as planes ----------
  const scarfPath: [number, number][] = [[330, 350], [210, 470], [70, 610], [-80, 760], [-220, 900], [-340, 1040], [-430, 1180]];
  const scarf = scarfPath.slice(0, -1).map((p, i) => {
    const q = scarfPath[i + 1];
    const sw = (i / scarfPath.length) * 16 * noise2D("scarf", t * 0.6, i);
    const W = 46;
    const a: V3 = [p[0] - W * 0.7 + sw, p[1] - W * 0.7, 70], b: V3 = [p[0] + W * 0.7 + sw, p[1] + W * 0.7, 70];
    const c: V3 = [q[0] + W * 0.7 + sw, q[1] + W * 0.7, 70], d: V3 = [q[0] - W * 0.7 + sw, q[1] - W * 0.7, 70];
    const fold = i % 2 ? norm([0.45, -0.2, 1]) : norm([-0.4, 0.3, 1]);
    const { fill, k } = shade("cloth", fold, [p[0], p[1], 70], light);
    const pts = [a, b, c, d].map((v) => PB([v[0], v[1] - breath * 4, v[2]]));
    return { d: poly(pts) + " Z", fill, k, edge: poly([pts[0], pts[3]]) };
  });

  // ---------- necklace ----------
  const beads = Array.from({ length: 15 }).map((_, i) => {
    const k = i / 14, x = lerp(-170, 170, k), y = 330 + 190 * (1 - Math.pow(2 * k - 1, 2));
    const q = PB([x, y - breath * 5, 70]);
    const f1 = shade("gold", norm([-0.5, -0.5, 1]), [x, y, 70], light).fill;
    const f2 = shade("gold", norm([0.5, 0.5, 1]), [x, y, 70], light).fill;
    const r = 13 * s;
    return (
      <g key={i} transform={`translate(${q.x},${q.y})`}>
        <path d={`M 0 ${-r} L ${r} 0 L 0 ${r} Z`} fill={f2} />
        <path d={`M 0 ${-r} L ${-r} 0 L 0 ${r} Z`} fill={f1} />
      </g>
    );
  });
  const pendant = (() => {
    const q = PB([0, 560 - breath * 5, 76]);
    const r = 44 * s;
    return (
      <g transform={`translate(${q.x},${q.y})`}>
        {Array.from({ length: 6 }).map((_, i) => {
          const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2;
          const nrm = norm([Math.cos((a0 + a1) / 2) * 0.8, Math.sin((a0 + a1) / 2) * 0.8, 1]);
          const f = shade("gold", nrm, [0, 560, 76], light).fill;
          return <path key={i} d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} L ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill={f} stroke={f} strokeWidth={1} />;
        })}
        <path d={`M 0 ${-r * 0.5} L ${r * 0.34} 0 L 0 ${r * 0.5} Z`} fill={shade("gem", norm([0.5, -0.2, 1]), [0, 560, 90], light).fill} />
        <path d={`M 0 ${-r * 0.5} L ${-r * 0.34} 0 L 0 ${r * 0.5} Z`} fill={shade("gem", norm([-0.5, -0.2, 1]), [0, 560, 90], light).fill} />
        <circle r={r * 0.8} fill="none" stroke={DOT} strokeWidth={4 * s} strokeDasharray={`0 ${10 * s}`} strokeLinecap="round" opacity={0.85} />
      </g>
    );
  })();

  // ---------- draw helpers ----------
  const facetEls = (fs: ReturnType<typeof render>, gilt = true) =>
    fs.map((f) => (
      <g key={f.key}>
        <path d={f.d} fill={f.fill} stroke={f.fill} strokeWidth={1.2} strokeLinejoin="round" />
        {gilt && f.k > 0.7 ? <path d={f.d} fill="none" stroke="#ffd98a" strokeWidth={2.2} strokeLinejoin="round" opacity={clamp((f.k - 0.7) / 0.3) * 0.9} /> : null}
      </g>
    ));
  const backHead = head.filter((f) => f.z < -40); // ears
  const frontHead = head.filter((f) => f.z >= -40);

  // ---------- dust motes in the lamp light ----------
  const motes = Array.from({ length: 34 }).map((_, i) => {
    const x = 120 + ((i * 197) % 840) + 30 * noise2D("mx", i, t * 0.3);
    const y = 1800 - (((i * 311) % 1500) + t * (24 + (i % 5) * 8)) % 1600;
    const near = clamp(1 - Math.hypot(x - lampX, y - lampY) / 900);
    return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#ffe2a0" opacity={near * 0.8 * wake} />;
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0b1e" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#11122c" />
            <stop offset="0.55" stopColor="#211d46" />
            <stop offset="1" stopColor="#3a2340" />
          </linearGradient>
          <radialGradient id="lampGlow" cx={lampX} cy={lampY} r={1100} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffb766" stopOpacity={0.55 * wake * flicker} />
            <stop offset="0.45" stopColor="#ff8a3a" stopOpacity={0.16 * wake} />
            <stop offset="1" stopColor="#ff8a3a" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="flameGlow"><stop offset="0" stopColor="#fff3c4" stopOpacity="1" /><stop offset="0.4" stopColor="#ffbf5a" stopOpacity="0.6" /><stop offset="1" stopColor="#ff8a3a" stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="540" cy="900" r="1250" gradientUnits="userSpaceOnUse"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05040e" stopOpacity="0.85" /></radialGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stopColor="#05040e" stopOpacity="0" /><stop offset="1" stopColor="#05040e" stopOpacity="0.5" /></linearGradient>
          <filter id="paper" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={7} />
            <feColorMatrix values="0 0 0 0 0.98  0 0 0 0 0.92  0 0 0 0 0.8  0 0 0 0.09 0" />
          </filter>
          <filter id="layer" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy={7} stdDeviation={7} floodColor="#06040f" floodOpacity="0.55" />
          </filter>
          <filter id="depth"><feGaussianBlur stdDeviation="5" /></filter>
          <filter id="near"><feGaussianBlur stdDeviation="2.2" /></filter>
        </defs>

        {/* backdrop: dusk sky, carved pillars (soft, far away), lotus halo */}
        <rect width={1080} height={1920} fill="url(#sky)" />
        <g filter="url(#depth)" opacity={0.9}>
          {[-1, 1].map((sd) => {
            const x = 540 + sd * 470;
            const front = shade("stone", norm([0, 0, 1]), [sd * 420, 0, 0], light).fill;
            const side = shade("stone", norm([-sd * 0.8, 0, 0.6]), [sd * 420, 0, 0], light).fill;
            return (
              <g key={sd}>
                <rect x={x - 70} y={0} width={140} height={1920} fill={front} />
                <rect x={sd > 0 ? x - 110 : x + 70} y={0} width={40} height={1920} fill={side} />
                <rect x={x - 95} y={420} width={190} height={46} fill={side} />
                <rect x={x - 95} y={1290} width={190} height={46} fill={side} />
              </g>
            );
          })}
        </g>
        <rect width={1080} height={1920} fill="url(#lampGlow)" />
        <g filter="url(#layer)">{facetEls(haloF, true)}</g>
        <circle cx={view.cx + yaw * 3 * view.s} cy={805 - 170 * view.s} r={262 * view.s} fill="none" stroke={DOT} strokeWidth={5} strokeDasharray={`0 ${16 * s}`} strokeLinecap="round" opacity={0.35 + 0.3 * wake} />

        {/* body, scarf, necklace */}
        <g filter="url(#layer)">{facetEls(body)}</g>
        <g filter="url(#layer)">
          {scarf.map((p, i) => <path key={i} d={p.d} fill={p.fill} stroke={p.fill} strokeWidth={1.2} />)}
          {scarf.map((p, i) => <path key={`e${i}`} d={p.edge} fill="none" stroke={DOT} strokeWidth={5} strokeDasharray={`0 ${14 * s}`} strokeLinecap="round" opacity={0.7} />)}
        </g>
        <g filter="url(#layer)">{beads}{pendant}</g>

        {/* hair, ears, earrings, head */}
        <g filter="url(#layer)">{hair}</g>
        <g filter="url(#layer)">{facetEls(backHead)}</g>
        {earring(1)}{earring(-1)}
        <g filter="url(#layer)">
          {facetEls(frontHead)}
          <path d={tilak} fill="none" stroke="#f3e2be" strokeWidth={9 * s} strokeLinecap="round" strokeLinejoin="round" />
          <path d={tilakLine} fill="none" stroke="#c8231c" strokeWidth={8 * s} strokeLinecap="round" />
          {bandDots.map((d, i) => <path key={i} d={d} fill="none" stroke={DOT} strokeWidth={6 * s} strokeDasharray={`0 ${14 * s}`} strokeLinecap="round" />)}
          {nostrils.map((n, i) => <ellipse key={i} cx={n.x} cy={n.y} rx={6 * s} ry={4 * s} fill={INK} />)}
          <path d={mouth} fill="none" stroke={INK} strokeWidth={5 * s} strokeLinecap="round" />
          {eye(1)}{eye(-1)}
        </g>

        {/* foreground lamp (aarti diya), slightly out of focus */}
        <g>
          <circle cx={lampX} cy={lampY - 40} r={220 * flicker} fill="url(#flameGlow)" opacity={0.75 * wake} />
          <g filter="url(#near)" transform={`translate(${lampX},${lampY + 44}) scale(2.1)`}>
            {Array.from({ length: 8 }).map((_, i) => {
              const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
              const f = shade("gold", norm([Math.cos((a0 + a1) / 2) * 0.5, Math.sin((a0 + a1) / 2) * 0.5 - 0.4, 1]), [0, 900, 400], light).fill;
              return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 120} ${Math.sin(a0) * 26} L ${Math.cos(a1) * 120} ${Math.sin(a1) * 26} Z`} fill={f} stroke={f} strokeWidth={1} />;
            })}
            {[-80, -50, 60, 88].map((x, i) => <circle key={i} cx={x} cy={(i % 2) * 6 - 4} r={9} fill={i % 2 ? "#f29a1f" : "#e8c02a"} />)}
          </g>
          <g filter="url(#near)" transform={`translate(${lampX},${lampY}) scale(2.1)`}>
            <path d="M -40 -6 L 40 -6 L 26 18 L -26 18 Z" fill={shade("clay", norm([0, -0.4, 1]), [0, 900, 400], light).fill} />
            <path d="M -40 -6 L -26 18 L -34 6 Z" fill="#3a1410" />
            <path d="M 40 -6 L 54 -14 L 44 2 Z" fill={shade("clay", norm([0.5, -0.5, 1]), [0, 900, 400], light).fill} />
          </g>
          <g transform={`translate(${lampX + 6},${lampY - 18}) scale(${2.1 * wake * flicker},${2.1 * wake * (2 - flicker)})`}>
            <path d="M 0 -34 C 10 -18 14 -6 9 2 C 4 8 -4 8 -9 2 C -14 -6 -10 -18 0 -34 Z" fill="#ffc45a" />
            <path d="M 0 -20 C 5 -11 6 -4 4 1 C 2 4 -2 4 -4 1 C -6 -4 -5 -11 0 -20 Z" fill="#fff8e0" />
          </g>
        </g>
        {motes}

        <rect width={1080} height={1920} filter="url(#paper)" />
        <rect width={1080} height={1920} fill="url(#vig)" />
        <rect width={1080} height={1920} fill="url(#floor)" />
        <rect width={1080} height={1920} fill="#05040e" opacity={1 - ramp(t, 0, 0.5)} />
      </svg>
    </AbsoluteFill>
  );
};
