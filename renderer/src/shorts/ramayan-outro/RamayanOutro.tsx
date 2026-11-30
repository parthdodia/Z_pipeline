// RETIRED 2026-11-29 (kept for reference): the first Ramayan ending, replaced by the owner's PixVerse title card
// (niches/ramayan/video/outro.mp4; this logo is in video/old/). Was: a 5 s logo video under the sign-off "This is Ramayan:
// the Why, where every choice had a fated reason." Rendered once to niches/ramayan/video/outro.mp4 and
// played by the voice step like any bookend video (bookends.outro in niches/ramayan/config.json).
// Motifs: the sun of Rama's Solar line (Raghu's), the Devanagari name engraved on it, Rama's bow drawing
// itself, the series name. Colours from niches/ramayan/config.json (theme).
import React from "react";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const OUTRO_FPS = 30;
export const OUTRO_FRAMES = 150; // 5 s, like the lore outro

const BG = "#0b0805";
const GOLD = "#d9a85a";
const BRIGHT = "#f3cf6a";
const CREAM = "#e8d3a8";
const INK = "#2a1606";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const FONT_FACES = `@font-face { font-family: "Cinzel"; src: url("${staticFile("fonts/cinzel/Cinzel.ttf")}") format("truetype"); font-weight: 400 900; }`;

const SUN = { x: 540, y: 760, r: 200 };

const Rays = ({ f }: { f: number }) => {
  const turn = f * 0.12;
  const grow = ease(interpolate(f, [4, 40], [0, 1], clamp));
  const rays = Array.from({ length: 28 }, (_, i) => {
    const a = ((i / 28) * 360 + turn) * (Math.PI / 180);
    const long = i % 2 === 0 ? 1 : 0.72;
    const r0 = SUN.r + 22, r1 = SUN.r + 22 + (185 * long) * grow;
    const w = 0.045;
    const p = (r: number, da: number) => `${SUN.x + Math.cos(a + da) * r},${SUN.y + Math.sin(a + da) * r}`;
    return <polygon key={i} points={`${p(r0, -w)} ${p(r1, 0)} ${p(r0, w)}`} fill={GOLD} opacity={0.55 * (i % 2 === 0 ? 1 : 0.7)} />;
  });
  return <g>{rays}</g>;
};

const Bow = ({ f }: { f: number }) => {
  // Rama's bow: a recurved arc with its string, drawn on in gold, then an arrow along the string
  const draw = ease(interpolate(f, [18, 62], [0, 1], clamp));
  const arrow = ease(interpolate(f, [48, 74], [0, 1], clamp));
  const y = 1088, half = 330;
  const arc = `M ${540 - half} ${y + 30} C ${540 - half + 40} ${y - 70}, ${540 - 120} ${y - 110}, 540 ${y - 112} C ${540 + 120} ${y - 110}, ${540 + half - 40} ${y - 70}, ${540 + half} ${y + 30}`;
  const len = 900;
  return (
    <g>
      <path d={arc} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
      <line x1={540 - half} y1={y + 30} x2={540 + half} y2={y + 30} stroke={CREAM} strokeWidth={2.5} opacity={draw} />
      <g opacity={arrow}>
        <line x1={540 - half * 0.9 * arrow} y1={y + 30} x2={540 + half * 0.95} y2={y + 30} stroke={BRIGHT} strokeWidth={4} />
        <polygon points={`${540 + half * 0.95 + 34},${y + 30} ${540 + half * 0.95},${y + 18} ${540 + half * 0.95},${y + 42}`} fill={BRIGHT} />
      </g>
    </g>
  );
};

const Embers = ({ f }: { f: number }) => (
  <g>
    {Array.from({ length: 34 }, (_, i) => {
      const x0 = random(`x${i}`) * 1080, speed = 1.4 + random(`s${i}`) * 2.4, phase = random(`p${i}`) * 1900;
      const y = 1920 - ((phase + f * speed * 4) % 1900);
      const x = x0 + Math.sin((f + i * 17) / 22) * 14;
      const size = 2 + random(`r${i}`) * 4;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin((f + i * 9) / 11));
      return <circle key={i} cx={x} cy={y} r={size} fill={BRIGHT} opacity={0.5 * tw * interpolate(f, [0, 20], [0, 1], clamp)} />;
    })}
  </g>
);

export const RamayanOutro = () => {
  const f = useCurrentFrame();
  const sunIn = ease(interpolate(f, [0, 30], [0, 1], clamp));
  const nameIn = ease(interpolate(f, [22, 46], [0, 1], clamp));
  const titleIn = ease(interpolate(f, [52, 76], [0, 1], clamp));
  const subIn = ease(interpolate(f, [70, 94], [0, 1], clamp));
  const sweep = interpolate(f, [84, 124], [-30, 130], clamp); // light sweep across RAMAYAN, in %
  const glow = 0.85 + 0.15 * Math.sin(f / 9);
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{FONT_FACES}</style>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 36%, rgba(217,168,90,${0.28 * sunIn}) 0%, rgba(120,60,20,${0.18 * sunIn}) 30%, rgba(11,8,5,0) 62%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="disc" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#ffe6a6" />
            <stop offset="55%" stopColor={BRIGHT} />
            <stop offset="100%" stopColor="#b57a2c" />
          </radialGradient>
        </defs>
        <Embers f={f} />
        <g opacity={sunIn} transform={`translate(${SUN.x} ${SUN.y}) scale(${0.85 + 0.15 * sunIn}) translate(${-SUN.x} ${-SUN.y})`}>
          <Rays f={f} />
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 12} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.8} />
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="url(#disc)" opacity={glow} />
        </g>
        <Bow f={f} />
      </svg>
      {/* the Devanagari name, engraved in dark ink across the sun */}
      <div style={{
        position: "absolute", top: SUN.y - 84, left: 0, width: 1080, textAlign: "center",
        fontFamily: '"Nirmala UI", "Mangal", serif', fontWeight: 700, fontSize: 118, color: INK, lineHeight: 1.3,
        opacity: nameIn, transform: `scale(${0.9 + 0.1 * nameIn})`, textShadow: "0 1px 0 rgba(255,230,160,.5)",
      }}>रामायण</div>
      {/* the series name */}
      <div style={{ position: "absolute", top: 1185, left: 0, width: 1080, textAlign: "center", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 26}px)` }}>
        <div style={{
          fontFamily: "Cinzel, serif", fontWeight: 900, fontSize: 132, letterSpacing: "0.08em", lineHeight: 1,
          backgroundImage: `linear-gradient(100deg, ${GOLD} 0%, ${GOLD} ${sweep - 12}%, #fff3cf ${sweep}%, ${GOLD} ${sweep + 12}%, ${GOLD} 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,.85))",
        }}>RAMAYAN</div>
      </div>
      <div style={{
        position: "absolute", top: 1352, left: 0, width: 1080, textAlign: "center", opacity: subIn,
        fontFamily: "Cinzel, serif", fontWeight: 700, fontSize: 62, letterSpacing: "0.42em", color: CREAM,
        textShadow: "0 3px 8px rgba(0,0,0,.9)",
      }}>THE WHY</div>
      <div style={{ position: "absolute", top: 1455, left: 390, width: 300, height: 3, background: GOLD, opacity: subIn * 0.8, transform: `scaleX(${subIn})` }} />
    </AbsoluteFill>
  );
};
