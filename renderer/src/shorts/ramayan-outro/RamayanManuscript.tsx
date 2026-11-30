// NOT USED (owner chose a painted, AI-animated title card, 2026-11-29); kept for reference. Ending option 1 for the Ramayan series (owner, 2026-11-28): a palm-leaf manuscript (tadapatra) lit by a
// diya; रामायण is written across the top leaf in ink, RAMAYAN / THE WHY stamps in, and a seal with Rama's
// bow is pressed on the leaf. "This comes from the text." 5 s, 1080x1920, same length as the current logo.
import React from "react";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const MANUSCRIPT_FPS = 30;
export const MANUSCRIPT_FRAMES = 150;

const BG = "#0b0805";
const GOLD = "#d9a85a";
const BRIGHT = "#f3cf6a";
const CREAM = "#e8d3a8";
const INK = "#2b1608";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const easeBack = (t: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const FONT_FACES = `@font-face { font-family: "Cinzel"; src: url("${staticFile("fonts/cinzel/Cinzel.ttf")}") format("truetype"); font-weight: 400 900; }`;

// the leaf bundle, centred a little above the middle
const LEAF = { x: 90, y: 660, w: 900, h: 250 };

/** One palm leaf: rounded ends, dried-leaf colours, fibre lines, two binding holes. */
const Leaf = ({ dx = 0, dy = 0, tone = 1, id }: { dx?: number; dy?: number; tone?: number; id: string }) => {
  const { x, y, w, h } = LEAF;
  const fibres = Array.from({ length: 17 }, (_, i) => y + dy + 18 + (i * (h - 36)) / 16);
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <defs>
        <linearGradient id={`leaf-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`rgb(${Math.round(214 * tone)},${Math.round(178 * tone)},${Math.round(112 * tone)})`} />
          <stop offset="50%" stopColor={`rgb(${Math.round(196 * tone)},${Math.round(156 * tone)},${Math.round(92 * tone)})`} />
          <stop offset="100%" stopColor={`rgb(${Math.round(158 * tone)},${Math.round(116 * tone)},${Math.round(62 * tone)})`} />
        </linearGradient>
        <radialGradient id={`burn-${id}`} cx="50%" cy="50%" r="70%">
          <stop offset="62%" stopColor="rgba(60,30,8,0)" />
          <stop offset="100%" stopColor="rgba(60,30,8,0.55)" />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={h / 2.4} fill={`url(#leaf-${id})`} />
      {fibres.map((fy, i) => <line key={i} x1={x + 40} y1={fy - dy} x2={x + w - 40} y2={fy - dy + (i % 3) * 0.6} stroke="rgba(110,70,30,0.22)" strokeWidth={1.4} />)}
      <rect x={x} y={y} width={w} height={h} rx={h / 2.4} fill={`url(#burn-${id})`} />
      {[0.075, 0.925].map((p) => <circle key={p} cx={x + w * p} cy={y + h / 2} r={9} fill="#3a2410" opacity={0.85} />)}
      {[0.13, 0.145, 0.855, 0.87].map((p) => <line key={p} x1={x + w * p} y1={y + 26} x2={x + w * p} y2={y + h - 26} stroke="rgba(90,52,20,0.45)" strokeWidth={2} />)}
    </g>
  );
};

/** The diya: a clay lamp with a living flame. */
const Diya = ({ f }: { f: number }) => {
  const cx = 250, cy = 1430;
  const flick = 1 + 0.08 * Math.sin(f / 2.1) + 0.05 * Math.sin(f / 1.3 + 1) + 0.04 * (random(`d${Math.floor(f / 3)}`) - 0.5);
  const sway = 3 * Math.sin(f / 5);
  return (
    <g>
      <defs>
        <radialGradient id="flame" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#fff6d0" />
          <stop offset="45%" stopColor={BRIGHT} />
          <stop offset="100%" stopColor="rgba(230,120,30,0)" />
        </radialGradient>
        <linearGradient id="clay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a8572a" />
          <stop offset="100%" stopColor="#5a2a12" />
        </linearGradient>
      </defs>
      <ellipse cx={cx} cy={cy + 40} rx={150} ry={22} fill="rgba(0,0,0,0.45)" />
      <path d={`M ${cx - 120} ${cy} Q ${cx} ${cy + 95} ${cx + 120} ${cy} Q ${cx + 150} ${cy - 10} ${cx + 175} ${cy - 30} Q ${cx + 110} ${cy - 18} ${cx} ${cy - 18} Q ${cx - 110} ${cy - 18} ${cx - 120} ${cy} Z`} fill="url(#clay)" />
      <ellipse cx={cx} cy={cy - 16} rx={118} ry={16} fill="#3a1a0a" />
      <g transform={`translate(${cx + 150 + sway * 0.3} ${cy - 40}) scale(${flick})`}>
        <path d={`M 0 0 C -22 -30 -10 -78 ${sway} -112 C 12 -78 24 -30 0 0 Z`} fill="url(#flame)" />
        <path d={`M 0 -6 C -9 -24 -4 -50 ${sway * 0.6} -66 C 5 -50 9 -24 0 -6 Z`} fill="#fffbe8" opacity={0.85} />
      </g>
    </g>
  );
};

/** The seal: an ochre wax disc with Rama's bow and an arrow. */
const Seal = ({ s }: { s: number }) => (
  <g transform={`translate(925 ${LEAF.y + LEAF.h - 8}) scale(${s * 1.12}) rotate(-12)`} opacity={Math.min(1, s * 1.4)}>
    <circle r={62} fill="#9c3b1c" />
    <circle r={62} fill="none" stroke="#6e2410" strokeWidth={6} />
    <circle r={50} fill="none" stroke="#c9663a" strokeWidth={2} opacity={0.7} />
    <path d="M -30 26 Q -34 -6 0 -34 Q 34 -6 30 26" fill="none" stroke="#f0c08a" strokeWidth={5} strokeLinecap="round" />
    <line x1={-30} y1={26} x2={30} y2={26} stroke="#f0c08a" strokeWidth={2} />
    <line x1={0} y1={30} x2={0} y2={-40} stroke="#f0c08a" strokeWidth={3} />
    <polygon points="0,-50 -8,-36 8,-36" fill="#f0c08a" />
  </g>
);

const Motes = ({ f }: { f: number }) => (
  <g>
    {Array.from({ length: 26 }, (_, i) => {
      const x0 = 120 + random(`mx${i}`) * 840, speed = 0.6 + random(`ms${i}`) * 1.4, phase = random(`mp${i}`) * 900;
      const y = 1600 - ((phase + f * speed * 3) % 1100);
      const x = x0 + Math.sin((f + i * 13) / 26) * 18;
      return <circle key={i} cx={x} cy={y} r={1.5 + random(`mr${i}`) * 2.5} fill={BRIGHT} opacity={0.35 * (0.4 + 0.6 * Math.abs(Math.sin((f + i * 7) / 13)))} />;
    })}
  </g>
);

export const RamayanManuscript = () => {
  const f = useCurrentFrame();
  const slide = ease(interpolate(f, [0, 26], [0, 1], clamp));
  const write = interpolate(f, [24, 78], [0, 1], clamp); // the ink runs left to right
  const titleIn = interpolate(f, [80, 96], [0, 1], clamp);
  const subIn = ease(interpolate(f, [94, 112], [0, 1], clamp));
  const sealT = interpolate(f, [104, 120], [0, 1], clamp);
  const seal = sealT <= 0 ? 0 : easeBack(sealT) * 1.0;
  const glow = 0.85 + 0.15 * Math.sin(f / 3.3);
  const nibX = 150 + 780 * write; // the pen's glint follows the ink front
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{FONT_FACES}</style>
      {/* the lamp's warm light falling across the leaves */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 28% 70%, rgba(243,190,100,${0.34 * glow}) 0%, rgba(150,80,25,${0.16 * glow}) 34%, rgba(11,8,5,0) 70%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Motes f={f} />
        <g transform={`translate(${(1 - slide) * -1150} 0) rotate(${-3 + 3 * (1 - slide)} 540 ${LEAF.y + LEAF.h / 2})`}>
          <Leaf id="c" dx={22} dy={52} tone={0.6} />
          <Leaf id="b" dx={-12} dy={27} tone={0.76} />
          <Leaf id="a" />
          {/* the binding thread through both holes */}
          <path d={`M ${LEAF.x + LEAF.w * 0.075} ${LEAF.y + LEAF.h / 2} C ${LEAF.x - 40} ${LEAF.y + LEAF.h / 2 + 40}, ${LEAF.x - 70} ${LEAF.y + LEAF.h + 40}, ${LEAF.x - 30} ${LEAF.y + LEAF.h + 110}`}
            fill="none" stroke="#7a2f18" strokeWidth={5} strokeLinecap="round" />
          <Seal s={seal} />
        </g>
        <Diya f={f} />
      </svg>
      {/* रामायण written in ink: revealed left to right like a pen stroke */}
      <div style={{
        position: "absolute", top: LEAF.y + 22, left: 0, width: 1080, textAlign: "center",
        fontFamily: '"Nirmala UI", "Mangal", serif', fontWeight: 700, fontSize: 138, lineHeight: 1.3, color: INK,
        clipPath: `inset(0 ${100 - write * 100}% 0 0)`, opacity: slide, transform: "rotate(-3deg)",
        textShadow: "0 1px 0 rgba(255,235,190,.35)",
      }}>रामायण</div>
      {write > 0 && write < 1 && (
        <div style={{ position: "absolute", left: nibX - 18, top: LEAF.y + 90 - 6 * Math.sin(write * 30), width: 36, height: 36, borderRadius: 18,
          background: `radial-gradient(circle, rgba(255,240,190,.95) 0%, rgba(243,207,106,.5) 40%, rgba(243,207,106,0) 70%)` }} />
      )}
      <div style={{
        position: "absolute", top: 1010, left: 0, width: 1080, textAlign: "center", opacity: titleIn,
        transform: `scale(${1.18 - 0.18 * ease(titleIn)})`, fontFamily: "Cinzel, serif", fontWeight: 900, fontSize: 124,
        letterSpacing: "0.08em", color: GOLD, filter: "drop-shadow(0 4px 10px rgba(0,0,0,.9))",
      }}>RAMAYAN</div>
      <div style={{
        position: "absolute", top: 1172, left: 0, width: 1080, textAlign: "center", opacity: subIn,
        fontFamily: "Cinzel, serif", fontWeight: 700, fontSize: 58, letterSpacing: "0.42em", color: CREAM,
        textShadow: "0 3px 8px rgba(0,0,0,.9)",
      }}>THE WHY</div>
    </AbsoluteFill>
  );
};
