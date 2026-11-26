// Scenery and props, all cut like translucent leather puppets.
import React from "react";
import { clamp, lerp, noise, rand } from "./kit";
import { GOLD, HOLE, INK, RED } from "./Puppet";

const M = { mixBlendMode: "multiply" as const };
const dots = (d: string, color = HOLE, w = 7, gap = 15) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`0 ${gap}`} />
);

/** A row of scalloped waves, bobbing. */
export const Waves = ({ y, t, color, amp = 14, speed = 1, scallop = 120, phase = 0, opacity = 1 }: { y: number; t: number; color: string; amp?: number; speed?: number; scallop?: number; phase?: number; opacity?: number }) => {
  const off = ((t * 60 * speed + phase) % scallop) - scallop;
  const yy = y + Math.sin(t * 1.6 * speed + phase) * amp;
  let d = `M ${off - scallop} ${yy}`;
  let line = `M ${off - scallop} ${yy + 34}`;
  for (let x = off - scallop; x < 1080 + scallop * 2; x += scallop) {
    d += ` Q ${x + scallop * 0.25} ${yy - 46} ${x + scallop * 0.5} ${yy - 6} Q ${x + scallop * 0.62} ${yy - 30} ${x + scallop * 0.82} ${yy - 14} Q ${x + scallop * 0.95} ${yy - 2} ${x + scallop} ${yy}`;
    line += ` L ${x + scallop} ${yy + 34}`;
  }
  d += ` L ${1080 + scallop * 3} 2400 L ${off - scallop} 2400 Z`;
  return (
    <g style={M} opacity={opacity}>
      <path d={d} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {dots(line, HOLE, 7, 18)}
    </g>
  );
};

export const Rock = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} style={M}>
    <path d="M -260 260 L -230 40 C -200 -10 -120 -30 -60 -20 C 0 -40 90 -30 150 10 C 200 40 220 120 240 260 Z" fill="#5b4a3a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -170 40 C -100 20 -20 30 40 10 M -120 110 C -40 90 60 100 150 80" fill="none" stroke="#8a7560" strokeWidth={8} strokeLinecap="round" />
    {dots("M -200 200 L 200 200", HOLE, 6, 20)}
  </g>
);

/** Fort of Lanka on the horizon. */
export const Lanka = ({ x, y, s = 1, glow = 0 }: { x: number; y: number; s?: number; glow?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} style={M}>
    <path d="M -300 0 L -300 -120 L -260 -120 L -260 -170 L -230 -210 L -200 -170 L -200 -120 L -120 -120 L -120 -240 L -80 -300 L -40 -240 L -40 -150 L 40 -150 L 40 -280 L 80 -360 L 120 -280 L 120 -130 L 200 -130 L 200 -200 L 235 -245 L 270 -200 L 270 -110 L 300 -110 L 300 0 Z" fill="#7a3b2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[-230, -80, 80, 235].map((cx, i) => (
      <path key={i} d={`M ${cx - 12} ${-80 - (i % 2) * 90} a 12 16 0 0 1 24 0 L ${cx + 12} ${-50 - (i % 2) * 90} L ${cx - 12} ${-50 - (i % 2) * 90} Z`} fill={glow > 0 ? "#ffe9a8" : HOLE} />
    ))}
    {dots("M -280 -20 L 280 -20", GOLD, 7, 18)}
  </g>
);

/** The herb mountain; herbs are glowing dots that twinkle. */
export const Mountain = ({ x, y, s = 1, t, herbs = 1 }: { x: number; y: number; s?: number; t: number; herbs?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} style={M}>
    <path d="M -230 80 L -150 -40 L -110 -20 L -40 -170 L 10 -110 L 60 -200 L 150 -40 L 190 -60 L 240 80 C 120 110 -120 110 -230 80 Z" fill="#3c6b35" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -40 -170 L -10 -120 L 10 -110 M 60 -200 L 80 -150 L 100 -140" fill="none" stroke="#e9f2d0" strokeWidth={8} strokeLinecap="round" />
    {Array.from({ length: 22 }).map((_, i) => {
      const hx = lerp(-180, 190, rand(i, 3));
      const hy = lerp(50, -90 + Math.abs(hx) * 0.25, rand(i, 5));
      const tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7);
      const colors = ["#ffe58a", "#c7ff9a", "#ffb0d0", "#a0e8ff"];
      return <circle key={i} cx={hx} cy={hy} r={7 + 4 * tw} fill={colors[i % 4]} opacity={herbs * (0.5 + 0.5 * tw)} stroke={INK} strokeWidth={2} />;
    })}
  </g>
);

/** Lakshmana lying wounded: a warrior on his back, crown and bow beside him. */
export const Fallen = ({ x, y, s = 1, opacity = 1 }: { x: number; y: number; s?: number; opacity?: number }) => {
  const BLUE = "#3e5a9a";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} style={M} opacity={opacity}>
      <path d="M -330 22 L 330 22" stroke={INK} strokeWidth={4} opacity={0.6} />
      {/* legs */}
      <path d="M 40 -30 L 250 -26 C 268 -26 272 -4 254 -2 L 40 2 Z" fill={BLUE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 250 -40 C 262 -40 270 -30 268 -16 L 252 -14 Z" fill="#c98a5a" stroke={INK} strokeWidth={4} />
      {/* body */}
      <path d="M -190 -40 C -150 -66 -40 -66 50 -46 L 60 6 C -40 14 -150 12 -190 4 Z" fill={BLUE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {dots("M -170 -20 L 40 -22", GOLD, 7, 16)}
      {/* arm resting across */}
      <path d="M -120 -46 C -80 -30 -30 -22 10 -30 L 14 -16 C -30 -6 -90 -12 -126 -30 Z" fill="#c98a5a" stroke={INK} strokeWidth={4} />
      {/* head facing up, eyes closed */}
      <circle cx={-232} cy={-22} r={44} fill="#c98a5a" stroke={INK} strokeWidth={5} />
      <path d="M -250 -40 C -244 -34 -234 -34 -228 -40" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M -276 -40 L -312 -78 L -300 -30 Z M -288 -56 L -330 -60 L -296 -26 Z" fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* bow */}
      <path d="M -150 70 C -60 20 60 20 150 70" fill="none" stroke="#6b4a2a" strokeWidth={12} strokeLinecap="round" />
      <path d="M -150 70 L 150 70" stroke={INK} strokeWidth={2.5} />
    </g>
  );
};

export const Cloud = ({ x, y, s = 1, opacity = 1 }: { x: number; y: number; s?: number; opacity?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} style={M} opacity={opacity}>
    <path d="M -170 30 C -200 -10 -150 -60 -100 -40 C -90 -90 -10 -100 20 -60 C 50 -100 130 -80 130 -30 C 180 -40 210 20 170 40 Z" fill="#e9d9c8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {dots("M -120 10 C -40 -10 60 -10 140 14", "#fffaf0", 6, 18)}
  </g>
);

/** Punched sun disc with rays. */
export const Sun = ({ x, y, r, t, opacity = 1 }: { x: number; y: number; r: number; t: number; opacity?: number }) => (
  <g transform={`translate(${x},${y}) rotate(${t * 6})`} opacity={opacity}>
    <circle r={r * 2.4} fill="url(#sunglow)" />
    <g style={M}>
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M ${-r * 0.16} ${-r * 1.05} L 0 ${-r * (i % 2 ? 1.45 : 1.7)} L ${r * 0.16} ${-r * 1.05} Z`} transform={`rotate(${i * 22.5})`} fill={i % 2 ? RED : GOLD} stroke={INK} strokeWidth={4} />
      ))}
      <circle r={r} fill={GOLD} stroke={INK} strokeWidth={6} />
      <circle r={r * 0.72} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`0 ${r * 0.2}`} strokeLinecap="round" />
      <circle r={r * 0.42} fill="none" stroke={HOLE} strokeWidth={8} strokeDasharray={`0 ${r * 0.18}`} strokeLinecap="round" />
    </g>
  </g>
);

/** Clay oil lamp (diya) with an optional flame. */
export const Diya = ({ x, y, s = 1, lit, t, i = 0 }: { x: number; y: number; s?: number; lit: number; t: number; i?: number }) => {
  const f = 1 + 0.1 * noise(t * 8, i) ;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {lit > 0 ? <circle cx={0} cy={-26} r={46} fill="url(#flameglow)" opacity={lit} /> : null}
      {lit > 0 ? (
        <g transform={`translate(0,-14) scale(${lit * f},${lit * f})`}>
          <path d="M 0 -40 C 12 -22 16 -8 10 2 C 5 8 -5 8 -10 2 C -16 -8 -12 -22 0 -40 Z" fill="#ffd36a" />
          <path d="M 0 -24 C 6 -14 7 -6 4 0 C 2 3 -2 3 -4 0 C -7 -6 -6 -14 0 -24 Z" fill="#fffbe8" />
        </g>
      ) : null}
      <g style={M}>
        <path d="M -30 -8 C -20 12 20 12 30 -8 C 22 -2 -22 -2 -30 -8 Z M 30 -8 L 40 -16 L 34 -4 Z" fill="#8f3b1c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Title board on two rods, the way shadow-theatre signs are held up. */
export const Banner = ({ x, y, w, text, sub, s = 1, opacity = 1, size = 74 }: { x: number; y: number; w: number; text: string; sub?: string; s?: number; opacity?: number; size?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}>
    <g style={M}>
      <line x1={-w / 2 + 40} y1={60} x2={-w / 2 + 60} y2={900} stroke={INK} strokeWidth={4} opacity={0.5} />
      <line x1={w / 2 - 40} y1={60} x2={w / 2 - 60} y2={900} stroke={INK} strokeWidth={4} opacity={0.5} />
      <path d={`M ${-w / 2} -70 L ${w / 2} -70 L ${w / 2 - 20} 0 L ${w / 2} 70 L ${-w / 2} 70 L ${-w / 2 + 20} 0 Z`} fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {dots(`M ${-w / 2 + 30} -50 L ${w / 2 - 30} -50 M ${-w / 2 + 30} 50 L ${w / 2 - 30} 50`, GOLD, 7, 16)}
    </g>
    <text x={0} y={sub ? 8 : size * 0.34} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={800} fontSize={size} fill="#ffe7b0" letterSpacing={4}>{text}</text>
    {sub ? <text x={0} y={44} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={700} fontSize={30} fill="#ffe7b0" letterSpacing={6}>{sub}</text> : null}
  </g>
);

/** A seated devotee, simple silhouette. */
export const Devotee = ({ x, y, s = 1, color = "#4a2a5a", bob = 0 }: { x: number; y: number; s?: number; color?: string; bob?: number }) => (
  <g transform={`translate(${x},${y + bob}) scale(${s})`}>
    <path d="M -46 0 C -50 -40 -34 -76 -12 -84 C -24 -96 -22 -124 0 -128 C 22 -124 24 -96 12 -84 C 34 -76 50 -40 46 0 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 14 -66 L 30 -50 L 22 -44" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** Halo behind a head: punched ring with petals. */
export const Halo = ({ x, y, r, t, opacity = 1 }: { x: number; y: number; r: number; t: number; opacity?: number }) => (
  <g transform={`translate(${x},${y}) rotate(${t * 8})`} opacity={opacity}>
    <circle r={r * 1.5} fill="url(#sunglow)" />
    <g style={M}>
      {Array.from({ length: 24 }).map((_, i) => (
        <path key={i} d={`M 0 ${-r} C ${r * 0.1} ${-r * 1.15} ${r * 0.06} ${-r * 1.28} 0 ${-r * 1.32} C ${-r * 0.06} ${-r * 1.28} ${-r * 0.1} ${-r * 1.15} 0 ${-r} Z`} transform={`rotate(${i * 15})`} fill={GOLD} stroke={INK} strokeWidth={3} />
      ))}
      <circle r={r} fill="none" stroke={GOLD} strokeWidth={22} />
      <circle r={r} fill="none" stroke={INK} strokeWidth={3} />
      <circle r={r} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={`0 ${r * 0.16}`} strokeLinecap="round" />
    </g>
  </g>
);

/** Falling marigold petals / rising embers. */
export const Particles = ({ t, count, mode, opacity = 1 }: { t: number; count: number; mode: "petals" | "embers"; opacity?: number }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const sp = lerp(90, 180, rand(i, 1));
      const x0 = lerp(80, 1000, rand(i, 2));
      const yy = mode === "petals" ? ((rand(i, 3) * 2100 + t * sp) % 2100) - 100 : 2000 - ((rand(i, 3) * 2100 + t * sp) % 2100);
      const xx = x0 + Math.sin(t * 1.3 + i) * 40;
      if (mode === "embers") {
        const life = clamp(1 - Math.abs(yy - 1000) / 1000);
        return <circle key={i} cx={xx} cy={yy} r={4 + 4 * rand(i, 4)} fill="#ffe08a" opacity={life} />;
      }
      return (
        <ellipse key={i} cx={xx} cy={yy} rx={14} ry={8} transform={`rotate(${t * 90 + i * 40} ${xx} ${yy})`} fill={i % 3 ? "#f29a1f" : "#e8c02a"} stroke={INK} strokeWidth={2} style={M} />
      );
    })}
  </g>
);
