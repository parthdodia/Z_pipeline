// Angular planar pilot (v2): few large designed planes, stepped tones, a travelling key light,
// moving cast-shadow shapes, dry-brush texture and a black graphic hair mass. 5 s, no audio.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { interpolatePath } from "@remotion/paths";
import { clamp, lerp, morph, norm, project, ramp, render2, rotate, shade2, type Key, type V3, type View } from "./facet";
import { BODY2, DETERMINED2, HEAD2, SERENE2 } from "./model2";

export const ANGULAR_FRAMES = 150;
const FPS = 30;
const INK = "#120608";
const SHADOW = "#1e0818";

// Angular eye shapes (right eye; left is mirrored). Same point count so they morph cleanly.
const EYE_S = "M -36 6 L -18 -10 L 20 -14 L 38 -2 L 20 10 L -16 12 Z";
const EYE_D = "M -36 6 L -18 -4 L 20 -8 L 38 -3 L 20 9 L -16 11 Z";
const LID_S = "M -44 -40 L 46 -40 L 38 -2 L 20 -14 L -18 -10 L -36 6 Z";
const LID_D = "M -44 -40 L 46 -40 L 38 -3 L 20 -8 L -18 -4 L -36 6 Z";
const LID_C = "M -44 -40 L 46 -40 L 38 -2 L 20 10 L -16 12 L -36 6 Z";

const blinkAt = (t: number, t0: number) => clamp(1 - Math.abs(t - t0) / 0.11);
type Pt = { x: number; y: number };
const poly = (pts: Pt[]) => "M " + pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L ");
const addP = (a: Pt, o: Pt, k = 1): Pt => ({ x: a.x + o.x * k, y: a.y + o.y * k });

export const AngularPilot = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // ---------- timeline (same beats as the v1 pilot) ----------
  const wake = ramp(t, 0.1, 0.9);
  const emo = ramp(t, 2.55, 3.35);
  const blink = Math.max(1 - ramp(t, 0.85, 1.25), blinkAt(t, 2.05), blinkAt(t, 4.3));
  const breath = Math.sin((t / 3.4) * Math.PI * 2);

  // ---------- camera ----------
  const s = lerp(1, 1.05, t / 5);
  const view: View = { cx: 540, cy: 820 + breath * 4, s: s * 1.2 };
  const bodyView: View = { cx: 540, cy: 900 + breath * 6, s: s * 0.92 };

  // ---------- key light: sweeps from upper left to upper right ----------
  const az = lerp(-55, 40, ramp(t, 0, 5)) * (Math.PI / 180), el = 30 * (Math.PI / 180);
  const dir = norm([Math.sin(az) * Math.cos(el), -Math.sin(el), Math.cos(az) * Math.cos(el)]);
  const power = (0.3 + 0.95 * wake + 0.18 * Math.sin(Math.PI * clamp((t - 2.5) / 1.2))) * (1 + 0.03 * noise2D("fl", t * 4, 0));
  const key: Key = { dir, power };
  const shadowOff: Pt = { x: -dir[0] * 70, y: -dir[1] * 70 }; // cast shadows fall away from the light

  // ---------- head pose ----------
  const yaw = 5 * Math.sin(t * 0.75) + 2 * noise2D("yaw", t * 0.4, 0);
  const pitch = -2 + 2 * noise2D("pitch", t * 0.3, 1) + 5 * emo;
  const roll = 1.5 * noise2D("roll", t * 0.35, 2) - 1.2 * emo;
  const tf = (p: V3) => rotate(p, yaw, pitch, roll);
  const verts = morph(morph(HEAD2.verts, SERENE2, 1 - emo), DETERMINED2, emo);
  const head = render2(verts, HEAD2.facets, tf, view, key, "h");
  const bodyVerts = Object.fromEntries(Object.entries(BODY2.verts).map(([k, p]) => [k, [p[0], p[1] - (p[1] > 380 ? breath * 5 : 0), p[2]] as V3]));
  const body = render2(bodyVerts, BODY2.facets, (p) => p, bodyView, key, "b");

  const P = (p: V3) => project(tf(p), view);
  const PB = (p: V3) => project(p, bodyView);
  const V = (name: string) => P(verts[name]);

  // ---------- cast shadows (designed shapes that move opposite the light) ----------
  const sk = view.s;
  const noseSh = (() => {
    const a = V("LNoseSide"), tip = V("c_ntip"), b = V("NoseSide");
    return poly([a, tip, b, addP(b, shadowOff, 0.5 * sk), addP(tip, shadowOff, 0.75 * sk), addP(a, shadowOff, 0.5 * sk)]) + " Z";
  })();
  const browSh = (() => {
    const pts = ["LBrowFrontOut", "LBrowFrontIn", "BrowFrontIn", "BrowFrontOut"].map(V);
    return poly([...pts, ...pts.slice().reverse().map((p) => addP(p, shadowOff, 0.55 * sk))]) + " Z";
  })();
  const chinSh = (() => {
    const pts = ["LJawOut", "LJawLow", "c_chinB", "JawLow", "JawOut"].map(V);
    return poly([...pts, ...pts.slice().reverse().map((p) => addP(p, { x: shadowOff.x, y: Math.abs(shadowOff.y) + 30 }, 1.4 * sk))]) + " Z";
  })();

  // ---------- eyes ----------
  const eye = (side: 1 | -1) => {
    const c = P([102 * side, -52, 92]);
    const look = 3 * noise2D("gaze", t * 0.5, 0) + yaw * 0.4;
    const shape = interpolatePath(emo, EYE_S, EYE_D);
    const lid = interpolatePath(blink, interpolatePath(emo, LID_S, LID_D), LID_C);
    const lidCol = shade2("skin", norm([0, -0.5, 0.85]), key).fill;
    const id = side > 0 ? "R" : "L";
    const sc = view.s * 1.32;
    return (
      <g key={id} transform={`translate(${c.x.toFixed(1)},${c.y.toFixed(1)}) scale(${(side * sc * Math.cos((yaw * Math.PI) / 180)).toFixed(3)},${sc.toFixed(3)}) rotate(${roll})`}>
        <defs>
          <clipPath id={`aeye${id}`}><path d={shape} /></clipPath>
          <clipPath id={`aeyeo${id}`}><path d={shape} transform="scale(1.3)" /></clipPath>
        </defs>
        <path d={shape} fill="#efdcc0" />
        <g clipPath={`url(#aeye${id})`}>
          <circle cx={side * look + 2} cy={1} r={13.5} fill="#cf8e22" />
          <circle cx={side * look + 2} cy={1} r={6.5} fill={INK} />
          <circle cx={side * look + 2 - side * dir[0] * 6} cy={-4} r={3} fill="#fff6e2" opacity={0.9 * wake} />
          <path d={lid} fill={lidCol} />
        </g>
        <g clipPath={`url(#aeyeo${id})`}><path d={lid} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="miter" /></g>
      </g>
    );
  };

  // ---------- mouth, nostrils, tilak ----------
  const lc = V("LMouthCorner"), rc = V("MouthCorner"), mc = V("c_mouth");
  const crease = 10 * sk * (emo - 0.5);
  const mouth = poly([lc, mc, rc]);
  const creases = [lc, rc].map((p, i) => poly([p, { x: p.x + (i ? 1 : -1) * 6 * sk, y: p.y + 10 * sk + crease }]));
  const nb = V("c_nbase");
  const nostrils = [-1, 1].map((sd) => {
    const c = { x: nb.x + sd * 15 * sk, y: nb.y - 8 * sk };
    return poly([{ x: c.x - sd * 9 * sk, y: c.y + 4 * sk }, { x: c.x + sd * 7 * sk, y: c.y - 5 * sk }, { x: c.x + sd * 8 * sk, y: c.y + 5 * sk }]) + " Z";
  });
  const tilak = poly([[-26, -214, 74], [-10, -128, 96], [0, -122, 97], [10, -128, 96], [26, -214, 74]].map((p) => P(p as V3)));
  const tilakLine = poly([[0, -208, 76], [0, -136, 95]].map((p) => P(p as V3)));
  const bandDots = [1, -1].map((sd) => poly([[26, -258, 100], [80, -258, 91], [160, -252, 40]].map(([x, y, z]) => P([x * sd, y, z]))));

  // ---------- hair: black graphic mass with jagged ends + light-catching strands ----------
  const hairMass = (() => {
    const upper = [[180, -262], [250, -190], [296, -80], [316, 40]].map(([x, y]) => P([x, y, -60]));
    const lowerR = [[372, 300], [424, 520], [440, 640], [392, 580], [372, 700], [330, 600], [300, 720], [268, 590], [232, 470], [196, 340]];
    const sway = (i: number, sd: number) => noise2D("hm", i * 0.7 + sd * 5, t * 0.5) * 14 * (i / lowerR.length);
    const side = (sd: number) => [
      ...upper.map((p) => ({ x: 540 + (p.x - 540) * sd, y: p.y })),
      ...lowerR.map(([x, y], i) => { const q = PB([x * sd, y, 0]); return { x: q.x + sway(i, sd) * sd, y: q.y }; }),
    ];
    const R = side(1), L = side(-1).reverse();
    return poly([...R, PB([0, 300, 0]), ...L]) + " Z";
  })();
  const strands = [1, -1].flatMap((sd) =>
    [0, 1, 2, 3, 4].map((i) => {
      const root = P([(196 + i * 22) * sd, -200 + i * 46, -50]);
      const end = PB([(300 + i * 32) * sd, 420 + (i % 3) * 110, 0]);
      const pts: Pt[] = [];
      for (let j = 0; j <= 10; j++) {
        const k = j / 10;
        const sw = noise2D("st", i * 3 + sd * 11 + k, t * 0.55) * 22 * k * sk;
        pts.push({ x: lerp(root.x, end.x, k) + sd * Math.sin(Math.PI * k) * 34 * sk + sw, y: lerp(root.y, end.y, k) });
      }
      return <path key={`${sd}${i}`} d={poly(pts)} fill="none" stroke="#c9a77a" strokeWidth={(i % 2 ? 1.6 : 2.6) * sk} strokeLinecap="round" opacity={(0.1 + 0.18 * clamp(-dir[0] * sd + 0.4)) * wake} />;
    }),
  );

  // ---------- earrings (angular kundala, pendulum) ----------
  const earring = (side: 1 | -1) => {
    const pivot = P([300 * side, 8, -16]);
    const swing = -roll * 1.4 - yaw * 0.6 + 7 * noise2D("ear", t * 0.9, side);
    const r = 34 * sk;
    return (
      <g key={side} transform={`translate(${pivot.x},${pivot.y}) rotate(${swing})`}>
        <line x1={0} y1={0} x2={0} y2={16 * sk} stroke="#d9a440" strokeWidth={5 * sk} />
        <g transform={`translate(0,${16 * sk + r})`}>
          {Array.from({ length: 8 }).map((_, i) => {
            const a0 = (i / 8) * Math.PI * 2 + Math.PI / 8, a1 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
            const n = norm([Math.cos((a0 + a1) / 2) * 0.9, Math.sin((a0 + a1) / 2) * 0.9, 0.7]);
            const fill = shade2("gold", n, key).fill;
            return <path key={i} d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} L ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill={fill} stroke={fill} strokeWidth={1} />;
          })}
          <path d={`M 0 ${-r * 0.4} L ${r * 0.32} 0 L 0 ${r * 0.4} L ${-r * 0.32} 0 Z`} fill={shade2("gem", norm([-dir[0], -0.3, 1]), key).fill} />
        </g>
      </g>
    );
  };

  // ---------- necklace + scarf ----------
  const beads = Array.from({ length: 11 }).map((_, i) => {
    const k = i / 10, x = lerp(-190, 190, k), y = 350 + 200 * (1 - Math.pow(2 * k - 1, 2));
    const q = PB([x, y - breath * 5, 70]);
    const r = 17 * bodyView.s;
    const fa = shade2("gold", norm([-0.6, -0.5, 0.7]), key).fill, fb = shade2("gold", norm([0.6, 0.4, 0.7]), key).fill;
    return (
      <g key={i} transform={`translate(${q.x},${q.y})`}>
        <path d={`M 0 ${-r} L ${-r} 0 L 0 ${r} Z`} fill={fa} />
        <path d={`M 0 ${-r} L ${r} 0 L 0 ${r} Z`} fill={fb} />
      </g>
    );
  });
  const scarfPts: [number, number][] = [[360, 360], [180, 560], [-40, 800], [-260, 1040], [-420, 1240]];
  const scarf = scarfPts.slice(0, -1).map((p, i) => {
    const q = scarfPts[i + 1], W = 58, sw = i * 6 * noise2D("sc", t * 0.6, i);
    const pts = [[p[0] - W + sw, p[1] - W * 0.6], [p[0] + W + sw, p[1] + W * 0.6], [q[0] + W + sw, q[1] + W * 0.6], [q[0] - W + sw, q[1] - W * 0.6]].map(([x, y]) => PB([x, y - breath * 4, 70]));
    const n = i % 2 ? norm([0.5, -0.3, 0.8]) : norm([-0.4, 0.35, 0.85]);
    return <path key={i} d={poly(pts) + " Z"} fill={shade2("cloth", n, key).fill} />;
  });

  const facets = (fs: ReturnType<typeof render2>) => fs.map((f) => <path key={f.key} d={f.d} fill={f.fill} stroke={f.fill} strokeWidth={1.4} strokeLinejoin="round" />);
  const back = head.filter((f) => f.z < -50), front = head.filter((f) => f.z >= -50);
  const glowX = 540 + Math.sin(az) * 700, glowY = 360;
  const nx = 540 + yaw * 2, nTop = 150, nW = 360, nBase = 1300;
  const niche = `M ${nx - nW} ${nBase} L ${nx - nW} 640 L ${nx - nW * 0.55} 330 L ${nx} ${nTop} L ${nx + nW * 0.55} 330 L ${nx + nW} 640 L ${nx + nW} ${nBase} Z`;

  // Everything inside the figure group gets the diagonal dry-brush filter.
  const Brush = ({ children }: { children: React.ReactNode }) => (
    <g transform="rotate(-28 540 960)">
      <g filter="url(#brush)">
        <g transform="rotate(28 540 960)">{children}</g>
      </g>
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0a1a" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <linearGradient id="asky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#151634" /><stop offset="0.6" stopColor="#1d1a3c" /><stop offset="1" stopColor="#0e0c20" />
          </linearGradient>
          <radialGradient id="aglow" cx={glowX} cy={glowY} r={1000} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffb870" stopOpacity={0.32 * wake} /><stop offset="1" stopColor="#ff9a50" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="avig" cx="540" cy="900" r="1200" gradientUnits="userSpaceOnUse">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#04030b" stopOpacity="0.85" />
          </radialGradient>
          <filter id="brush" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.16" numOctaves={2} seed={11} result="n" />
            <feColorMatrix in="n" type="matrix" values="0.3 0 0 0 0.83  0.3 0 0 0 0.83  0.3 0 0 0 0.83  0 0 0 0 1" result="tex" />
            <feBlend in="SourceGraphic" in2="tex" mode="multiply" result="m" />
            <feComposite in="m" in2="SourceGraphic" operator="in" result="mc" />
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={5} result="d" />
            <feDisplacementMap in="mc" in2="d" scale={3} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="adepth"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="agrain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
            <feColorMatrix values="0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 0 0.8  0 0 0 0.06 0" />
          </filter>
        </defs>

        <rect width={1080} height={1920} fill="url(#asky)" />
        <g filter="url(#adepth)" opacity={0.85}>
          {[-1, 1].map((sd) => {
            const x = 540 + sd * 480;
            return (
              <g key={sd}>
                <rect x={x - 80} y={0} width={160} height={1920} fill={shade2("stone", norm([0, 0, 1]), key).fill} />
                <rect x={sd > 0 ? x - 120 : x + 80} y={0} width={40} height={1920} fill={shade2("stone", norm([-sd, 0, 0.5]), key).fill} />
              </g>
            );
          })}
        </g>
        <rect width={1080} height={1920} fill="url(#aglow)" />
        <path d={niche} fill="#262347" />
        <path d={niche} fill="none" stroke={shade2("gold", norm([-dir[0] * 0.6, -0.4, 0.7]), key).fill} strokeWidth={6} opacity={0.5} />

        <Brush>
          <path d={hairMass} fill="#0a0710" />
          {facets(body)}
          {scarf}
          {beads}
          <path d={chinSh} fill={SHADOW} opacity={0.5} />
          {strands}
          {facets(back)}
        </Brush>
        <Brush>
          {facets(front)}
          <path d={noseSh} fill={SHADOW} opacity={0.42} />
          <path d={tilak} fill="none" stroke="#f1dfbb" strokeWidth={10 * sk} strokeLinejoin="miter" />
          <path d={tilakLine} fill="none" stroke="#c4221a" strokeWidth={8 * sk} />
          {bandDots.map((d, i) => <path key={i} d={d} fill="none" stroke="#ffeec8" strokeWidth={6 * sk} strokeDasharray={`0 ${15 * sk}`} strokeLinecap="round" opacity={0.8} />)}
          {nostrils.map((d, i) => <path key={i} d={d} fill={INK} />)}
          <path d={mouth} fill="none" stroke={INK} strokeWidth={6 * sk} strokeLinejoin="miter" />
          {creases.map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth={3.5 * sk} opacity={0.7} />)}
          {eye(1)}{eye(-1)}
          {earring(1)}{earring(-1)}
          <path d={browSh} fill={SHADOW} opacity={0.42} />
        </Brush>

        <rect width={1080} height={1920} filter="url(#agrain)" />
        <rect width={1080} height={1920} fill="url(#avig)" />
        <rect width={1080} height={1920} fill="#04030b" opacity={1 - ramp(t, 0, 0.5)} />
      </svg>
    </AbsoluteFill>
  );
};
