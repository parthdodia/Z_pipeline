// Illustrated scenes: full-screen animated backdrops built from code, so every video
// can reuse them and the figure looks the same everywhere. Everything is driven by the
// frame number, so renders are deterministic.
//
// Canvas is 1080x1920. Keep the subject above y=1180: captions sit in the band above the
// bottom fifth, and the bottom fifth itself belongs to platform UI.
//
// To add a scene: write a component below, add it to SCENES, and add its name to the
// "scene" enum in schema/storyboard.schema.json.
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../types";
import { Figure } from "../figures/Figure";

const W = 1080;
const H = 1920;
const C = {
  void: "#070504",
  night: "#0d0905",
  dusk: "#3a2410",
  bronzeDeep: "#2a1b0c",
  bronze: "#9a6a2e",
  bronzeLight: "#b8823a",
  gold: "#d9a85a",
  pale: "#f3cf6a",
  mist: "#e8d3a8",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.45, 0, 0.55, 1);

type P = { f: number; frames: number; fps: number; prog: number; theme: Theme };

// ---------- building blocks ----------

const Backdrop = ({ children }: { children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

const Sky = ({ id, top, horizon, horizonY, glowX, glowStrength = 0.55 }: {
  id: string; top: string; horizon: string; horizonY: number; glowX: number; glowStrength?: number;
}) => (
  <>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset={horizonY / H} stopColor={horizon} />
        <stop offset="1" stopColor={C.void} />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx={glowX / W} cy={horizonY / H} r="0.6">
        <stop offset="0" stopColor={C.gold} stopOpacity={glowStrength} />
        <stop offset="1" stopColor={C.gold} stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}-sky)`} />
    <rect width={W} height={H} fill={`url(#${id}-glow)`} />
  </>
);

const Stars = ({ f, count = 70, maxY = 1000, seed = "stars" }: { f: number; count?: number; maxY?: number; seed?: string }) => (
  <g>
    {Array.from({ length: count }, (_, i) => {
      const x = random(`${seed}x${i}`) * W;
      const y = random(`${seed}y${i}`) * maxY;
      const r = 1 + random(`${seed}r${i}`) * 2.2;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f * 0.08 + i * 1.7));
      return <circle key={i} cx={x} cy={y} r={r} fill={C.mist} opacity={tw * (1 - y / maxY) * 0.9} />;
    })}
  </g>
);

const Moon = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <defs>
      <radialGradient id="moon-halo">
        <stop offset="0.35" stopColor={C.mist} stopOpacity="0.35" />
        <stop offset="1" stopColor={C.mist} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 3} fill="url(#moon-halo)" />
    <circle cx={x} cy={y} r={r} fill={C.mist} opacity={0.92} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.18} fill={C.gold} opacity={0.25} />
    <circle cx={x + r * 0.25} cy={y + r * 0.3} r={r * 0.12} fill={C.gold} opacity={0.2} />
  </g>
);

const wavePoints = (baseY: number, amp: number, len: number, phase: number) => {
  const pts: string[] = [];
  for (let x = -60; x <= W + 60; x += 30) {
    pts.push(`${x} ${(baseY + amp * Math.sin((x / len) * 2 * Math.PI + phase)).toFixed(1)}`);
  }
  return pts;
};

const Sea = ({ f, horizon, rows = 9, speed = 1, glintX }: { f: number; horizon: number; rows?: number; speed?: number; glintX?: number }) => (
  <g>
    <rect x={0} y={horizon} width={W} height={H - horizon} fill={C.night} />
    {Array.from({ length: rows }, (_, i) => {
      const k = i / (rows - 1);
      const baseY = horizon + (H - horizon) * Math.pow(k, 1.5) + 6;
      const amp = 3 + k * 26;
      const len = 140 + k * 320;
      const phase = f * 0.06 * speed * (1 + k) + i * 1.3;
      const pts = wavePoints(baseY, amp, len, phase);
      const fill = interpolateColor(k);
      return (
        <g key={i}>
          <path d={`M -60 ${H + 40} L ${pts.join(" L ")} L ${W + 60} ${H + 40} Z`} fill={fill} />
          <path d={`M ${pts.join(" L ")}`} fill="none" stroke={C.gold} strokeWidth={1.5 + k * 2.5} opacity={0.12 + 0.3 * (1 - k)} />
        </g>
      );
    })}
    {glintX !== undefined &&
      Array.from({ length: 14 }, (_, i) => {
        const y = horizon + 20 + i * i * 4.5;
        const w = 20 + i * 9;
        const o = (0.25 + 0.35 * Math.sin(f * 0.2 + i * 2.1)) * (1 - i / 16);
        return <rect key={i} x={glintX - w / 2} y={y} width={w} height={3 + i * 0.4} rx={2} fill={C.pale} opacity={Math.max(0, o)} />;
      })}
  </g>
);

// far rows lighter (they reflect the sky), near rows darker
const interpolateColor = (k: number) => {
  const a = [0x2a, 0x1b, 0x0c];
  const b = [0x0a, 0x07, 0x04];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
};

// A rock rising out of the sea; its flat top (y about 1080) is where the statue stands.
const Rock = () => (
  <g>
    <path d="M 150 1960 L 230 1420 L 280 1300 L 330 1170 L 370 1095 L 470 1075 L 610 1075 L 710 1095 L 760 1180 L 800 1290 L 860 1430 L 930 1960 Z" fill={C.void} />
    <path d="M 330 1170 L 370 1095 L 470 1075 L 610 1075 L 710 1095 L 760 1180" fill="none" stroke={C.gold} strokeWidth={3} opacity={0.35} />
    <path d="M 420 1180 L 470 1260 M 640 1150 L 690 1240 M 520 1320 L 560 1420" stroke={C.bronzeDeep} strokeWidth={4} />
  </g>
);

const Flame = ({ x, y, s, f, seed }: { x: number; y: number; s: number; f: number; seed: number }) => {
  const flick = 1 + 0.12 * Math.sin(f * 0.6 + seed * 3.1) + 0.06 * Math.sin(f * 1.3 + seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * flick})`}>
      <circle cx={0} cy={-6} r={16} fill={C.pale} opacity={0.18} />
      <path d="M 0 -18 C 6 -9 7 -1 0 4 C -7 -1 -6 -9 0 -18 Z" fill={C.pale} />
      <path d="M 0 -10 C 3 -5 3 0 0 2 C -3 0 -3 -5 0 -10 Z" fill="#fff6dc" />
    </g>
  );
};

const Diya = ({ x, y, s, f, seed, lit = 1 }: { x: number; y: number; s: number; f: number; seed: number; lit?: number }) => (
  <g>
    <path
      d={`M ${x - 22 * s} ${y} Q ${x} ${y + 20 * s} ${x + 22 * s} ${y} L ${x + 14 * s} ${y - 4 * s} L ${x - 14 * s} ${y - 4 * s} Z`}
      fill={C.bronzeLight}
    />
    {lit > 0 && (
      <g opacity={lit}>
        <Flame x={x} y={y - 4 * s} s={s} f={f} seed={seed} />
      </g>
    )}
  </g>
);

// The bronze Hanuman figure, placed by its centre on the 1080x1920 canvas.
// `props` draws extra shapes in the figure's own 400x560 coordinates (e.g. a mountain
// on his raised palm at about x=105, y=228; chest at about x=200, y=300).
const FigureStage = ({ x, y, w, rotate = 0, theme, frames, props, flying = false, pose }: {
  x: number; y: number; w: number; rotate?: number; theme: Theme; frames: number; props?: ReactNode; flying?: boolean; pose?: string;
}) => {
  const h = w * 1.4;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rotate}deg)` }}>
      <Figure name="hanuman" pose={pose} theme={theme} frames={frames} hideBase={flying} />
      {props && (
        <svg viewBox="0 0 400 560" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          {props}
        </svg>
      )}
    </div>
  );
};

const Particles = ({ f, count, seed, rise, color, size }: {
  f: number; count: number; seed: string; rise: boolean; color: string; size: number;
}) => (
  <Backdrop>
    {Array.from({ length: count }, (_, i) => {
      const speed = 2 + random(`${seed}s${i}`) * 4;
      const x0 = random(`${seed}x${i}`) * W;
      const travel = (random(`${seed}o${i}`) * H + f * speed) % (H + 100);
      const y = rise ? H - travel : travel - 100;
      const x = x0 + 30 * Math.sin(f * 0.04 + i);
      const r = size * (0.5 + random(`${seed}r${i}`));
      const o = 0.3 + 0.6 * random(`${seed}a${i}`);
      return rise ? (
        <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={o} />
      ) : (
        <ellipse key={i} cx={x} cy={y} rx={r * 1.6} ry={r} fill={color} opacity={o}
          transform={`rotate(${(f * 3 + i * 40) % 360} ${x} ${y})`} />
      );
    })}
  </Backdrop>
);

// ---------- scenes ----------

// Hook: the statue on a rock at the edge of an ocean at dusk.
const Shore = ({ f, prog, theme, frames }: P) => {
  const s = interpolate(prog, [0, 1], [1, 1.08]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 40%" }}>
      <Backdrop>
        <Sky id="shore" top={C.void} horizon={C.dusk} horizonY={1080} glowX={540} />
        <Stars f={f} maxY={800} />
        <Sea f={f} horizon={1080} glintX={540} />
        <Rock />
      </Backdrop>
      <FigureStage x={540} y={705} w={620} pose="heroic" theme={theme} frames={frames} />
    </AbsoluteFill>
  );
};

// The leap across the sea to Lanka, with a trail of gold dust.
const Leap = ({ f, prog, theme, frames }: P) => {
  const pos = (p: number) => {
    const e = ease(Math.min(1, Math.max(0, p)));
    return { x: interpolate(e, [0, 1], [-260, 1320]), y: 720 - 260 * Math.sin(Math.PI * e) };
  };
  const now = pos(prog);
  return (
    <AbsoluteFill>
      <Backdrop>
        <Sky id="leap" top={C.void} horizon={C.bronzeDeep} horizonY={1250} glowX={900} glowStrength={0.35} />
        <Stars f={f} maxY={1100} seed="leapstars" />
        <Moon x={820} y={420} r={80} />
        {/* Lanka on the horizon */}
        <g opacity={interpolate(prog, [0, 0.4], [0.5, 1], clamp)}>
          <path d="M 700 1252 L 740 1215 L 790 1225 L 800 1170 L 815 1170 L 822 1205 L 870 1195 L 880 1140 L 892 1120 L 904 1140 L 912 1190 L 960 1200 L 975 1160 L 988 1160 L 995 1205 L 1040 1215 L 1090 1252 Z" fill={C.void} />
          {[810, 885, 898, 982, 930].map((x, i) => (
            <circle key={i} cx={x} cy={1200 + (i % 2) * 18} r={3} fill={C.pale} opacity={0.5 + 0.4 * Math.sin(f * 0.15 + i)} />
          ))}
        </g>
        <Sea f={f} horizon={1250} speed={1.6} glintX={820} />
        {Array.from({ length: 22 }, (_, k) => {
          const p = pos(prog - (k + 1) * 0.011);
          return <circle key={k} cx={p.x} cy={p.y} r={22 - k * 0.9} fill={C.pale} opacity={(0.5 * (22 - k)) / 22} />;
        })}
      </Backdrop>
      <FigureStage x={now.x} y={now.y} w={430} rotate={72 + 4 * Math.sin(f * 0.15)} pose="flying" theme={theme} frames={frames} flying />
    </AbsoluteFill>
  );
};

// He rises into the night sky with the whole mountain on his palm.
const Mountain = ({ f, prog, theme, frames }: P) => {
  const rise = interpolate(prog, [0, 1], [880, 740]);
  return (
    <AbsoluteFill>
      <Backdrop>
        <Sky id="mtn" top={C.void} horizon={C.bronzeDeep} horizonY={1300} glowX={300} glowStrength={0.3} />
        <Stars f={f} maxY={1200} seed="mtnstars" />
        <Moon x={230} y={330} r={70} />
        <g transform={`translate(0 ${interpolate(prog, [0, 1], [0, 140])})`}>
          <path d="M -20 1960 L -20 1330 L 140 1210 L 260 1300 L 420 1150 L 560 1290 L 700 1180 L 860 1310 L 1000 1220 L 1100 1300 L 1100 1960 Z" fill={C.bronzeDeep} />
          <path d="M -20 1960 L -20 1420 L 200 1330 L 380 1420 L 600 1340 L 820 1440 L 1100 1360 L 1100 1960 Z" fill={C.void} />
        </g>
        {Array.from({ length: 6 }, (_, i) => {
          const y = ((random(`cl${i}`) * H + f * 9) % (H + 400)) - 200;
          const x = random(`clx${i}`) * W;
          return <ellipse key={i} cx={x} cy={y} rx={220} ry={34} fill={C.mist} opacity={0.06} />;
        })}
      </Backdrop>
      <FigureStage x={560} y={rise} w={640} pose="mountain" theme={theme} frames={frames} />
    </AbsoluteFill>
  );
};

// Inside a temple doorway, lamps burning: he asks only to keep serving.
const Temple = ({ f, prog, theme, frames }: P) => {
  const s = interpolate(prog, [0, 1], [1.02, 1.1]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 40%" }}>
      <Backdrop>
        <defs>
          <radialGradient id="tmp-glow" cx="0.5" cy="0.42" r="0.55">
            <stop offset="0" stopColor={C.dusk} />
            <stop offset="1" stopColor={C.void} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#tmp-glow)" />
        {/* doorway */}
        <path d="M 120 1960 L 120 520 Q 540 120 960 520 L 960 1960 L 1080 1960 L 1080 0 L 0 0 L 0 1960 Z" fill={C.void} />
        <path d="M 120 1250 L 120 520 Q 540 120 960 520 L 960 1250" fill="none" stroke={C.bronze} strokeWidth={10} opacity={0.6} />
        <path d="M 160 1250 L 160 545 Q 540 180 920 545 L 920 1250" fill="none" stroke={C.gold} strokeWidth={3} opacity={0.35} />
        {[260, 820].map((x, i) => (
          <g key={x} transform={`rotate(${4 * Math.sin(f * 0.07 + i)} ${x} 330)`}>
            <line x1={x} y1={330} x2={x} y2={470} stroke={C.bronze} strokeWidth={3} />
            <path d={`M ${x - 26} 520 Q ${x} 440 ${x + 26} 520 Z`} fill={C.bronzeLight} />
            <circle cx={x} cy={526} r={7} fill={C.gold} />
          </g>
        ))}
        <rect x={120} y={1180} width={840} height={20} fill={C.bronzeDeep} />
        {Array.from({ length: 9 }, (_, i) => (
          <Diya key={i} x={190 + i * 87.5} y={1170} s={1.3} f={f} seed={i} />
        ))}
      </Backdrop>
      <FigureStage x={540} y={760} w={540} pose="kneel" theme={theme} frames={frames} />
    </AbsoluteFill>
  );
};

// Close in on his chest; light opens into a heart holding two flames (Rama and Sita,
// shown as lamps out of respect rather than drawn as figures).
const Heart = ({ f, prog, theme, frames }: P) => {
  const w = interpolate(prog, [0, 0.55], [700, 1500], { ...clamp, easing: ease });
  const cx = 540;
  const cy = 860;
  const k = w / 400;
  const open = interpolate(prog, [0.35, 0.7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Backdrop>
        <defs>
          <radialGradient id="hrt-bg" cx="0.5" cy="0.45" r="0.6">
            <stop offset="0" stopColor={C.dusk} />
            <stop offset="1" stopColor={C.void} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hrt-bg)" />
      </Backdrop>
      <FigureStage
        x={cx + (200 - 200) * k} y={cy + (280 - 300) * k} w={w} pose="chest" theme={theme} frames={frames}
        props={
          <g opacity={open}>
            <defs>
              <radialGradient id="hrt-glow">
                <stop offset="0" stopColor="#fff6dc" stopOpacity="0.95" />
                <stop offset="0.4" stopColor={C.pale} stopOpacity="0.6" />
                <stop offset="1" stopColor={C.gold} stopOpacity="0" />
              </radialGradient>
            </defs>
            <g transform={`translate(200 300) rotate(${f * 0.8})`}>
              {Array.from({ length: 16 }, (_, i) => (
                <line key={i} x1={0} y1={-30} x2={0} y2={-30 - 40 * open} stroke={C.pale} strokeWidth={2} opacity={0.6}
                  transform={`rotate(${i * 22.5})`} />
              ))}
            </g>
            <circle cx={200} cy={300} r={70 * open} fill="url(#hrt-glow)" />
            <g transform={`translate(200 300) scale(${0.7 * open})`}>
              <path d="M 0 34 C -60 -4 -46 -52 0 -24 C 46 -52 60 -4 0 34 Z" fill="#3a2410" stroke={C.pale} strokeWidth={3} />
              <Flame x={-14} y={2} s={0.9} f={f} seed={1} />
              <Flame x={14} y={2} s={0.9} f={f} seed={2} />
            </g>
          </g>
        }
      />
    </AbsoluteFill>
  );
};

// The perfect devotee: a blooming halo and falling petals.
const Devotee = ({ f, prog, theme, frames }: P) => {
  const bloom = 0.5 + 0.5 * Math.sin(f * 0.12);
  return (
    <AbsoluteFill>
      <Backdrop>
        <defs>
          <radialGradient id="dv-bg" cx="0.5" cy="0.35" r="0.7">
            <stop offset="0" stopColor={C.dusk} />
            <stop offset="1" stopColor={C.void} />
          </radialGradient>
          <radialGradient id="dv-halo">
            <stop offset="0" stopColor={C.pale} stopOpacity="0.55" />
            <stop offset="1" stopColor={C.gold} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dv-bg)" />
        <circle cx={540} cy={560} r={360 + 40 * bloom + 60 * prog} fill="url(#dv-halo)" />
      </Backdrop>
      <FigureStage x={540} y={740} w={620} pose="meditate" theme={theme} frames={frames} />
      <Particles f={f} count={34} seed="petal" rise={false} color="#c97a5a" size={9} />
    </AbsoluteFill>
  );
};

// Tilt up the statue from its base to its face while embers rise.
const Service = ({ f, prog, theme, frames }: P) => {
  const w = 1120;
  const h = w * 1.4;
  // starts on the feet, ends with the face below the title
  const top = interpolate(prog, [0, 1], [-420, 180], { easing: ease });
  return (
    <AbsoluteFill>
      <Backdrop>
        <defs>
          <radialGradient id="sv-bg" cx="0.5" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#4a2e12" />
            <stop offset="1" stopColor={C.void} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sv-bg)" />
      </Backdrop>
      <FigureStage x={540} y={top + h / 2} w={w} pose="maceRaised" theme={theme} frames={frames} />
      <Particles f={f} count={40} seed="ember" rise color={C.pale} size={3.5} />
    </AbsoluteFill>
  );
};

// Forty lamps light one by one around the number.
const Chalisa = ({ f, prog }: P) => (
  <AbsoluteFill>
    <Backdrop>
      <defs>
        <radialGradient id="ch-bg" cx="0.5" cy="0.37" r="0.5">
          <stop offset="0" stopColor={C.dusk} stopOpacity={0.4 + 0.5 * prog} />
          <stop offset="1" stopColor={C.void} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={C.void} />
      <rect width={W} height={H} fill="url(#ch-bg)" />
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
        const x = 540 + Math.cos(a) * 330;
        const y = 700 + Math.sin(a) * 330;
        const lit = interpolate(prog, [0.04 + i * 0.017, 0.08 + i * 0.017], [0, 1], clamp);
        return <Diya key={i} x={x} y={y + 10} s={0.75} f={f} seed={i} lit={lit} />;
      })}
    </Backdrop>
  </AbsoluteFill>
);

// Sunrise behind the statue, back at the sea where the film began.
const Finale = ({ f, prog, theme, frames }: P) => {
  const sunY = interpolate(prog, [0, 1], [1100, 600], { easing: ease });
  return (
    <AbsoluteFill>
      <Backdrop>
        <Sky id="fin" top={C.void} horizon="#6a4418" horizonY={1150} glowX={540} glowStrength={0.4 + 0.4 * prog} />
        <defs>
          <radialGradient id="fin-sun">
            <stop offset="0" stopColor="#fff2cf" />
            <stop offset="0.35" stopColor={C.pale} stopOpacity="0.9" />
            <stop offset="1" stopColor={C.gold} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={540} cy={sunY} r={330} fill="url(#fin-sun)" />
        <g transform={`translate(540 ${sunY}) rotate(${f * 0.6})`}>
          {Array.from({ length: 24 }, (_, i) => (
            <rect key={i} x={-4} y={-560} width={8} height={170} rx={4} fill={C.pale} opacity={0.25} transform={`rotate(${i * 15})`} />
          ))}
        </g>
        <Sea f={f} horizon={1150} glintX={540} />
        <Rock />
      </Backdrop>
      <FigureStage x={540} y={705} w={620} pose="blessing" theme={theme} frames={frames} />
    </AbsoluteFill>
  );
};

type SceneDef = { draw: (p: P) => JSX.Element; textLayout: "top" | "center" };

const SCENES: Record<string, SceneDef> = {
  shore: { draw: Shore, textLayout: "top" },
  leap: { draw: Leap, textLayout: "top" },
  mountain: { draw: Mountain, textLayout: "top" },
  temple: { draw: Temple, textLayout: "top" },
  heart: { draw: Heart, textLayout: "top" },
  devotee: { draw: Devotee, textLayout: "top" },
  service: { draw: Service, textLayout: "top" },
  chalisa: { draw: Chalisa, textLayout: "center" },
  finale: { draw: Finale, textLayout: "top" },
};

export const SCENE_NAMES = Object.keys(SCENES);

// ---------- scene wrapper: fades, title and caption ----------

export const Illustration = ({ name, title, caption, theme, frames }: {
  name: string; title?: string; caption?: string; theme: Theme; frames: number;
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const def = SCENES[name];
  if (!def) return null;
  const prog = frames > 1 ? f / (frames - 1) : 0;
  const fadeOut = name === "finale" ? 18 : 6; // the closing scene fades to black
  const opacity = Math.min(
    interpolate(f, [0, 8], [0, 1], clamp),
    interpolate(f, [frames - fadeOut, frames], [1, 0], clamp),
  );
  const textIn = interpolate(f, [6, 20], [0, 1], clamp);
  const textY = interpolate(textIn, [0, 1], [24, 0]);
  const center = def.textLayout === "center";
  const shadow = "0 3px 8px rgba(0,0,0,.9), 0 0 30px rgba(0,0,0,.7)";

  return (
    <AbsoluteFill style={{ opacity, backgroundColor: C.void, overflow: "hidden" }}>
      {def.draw({ f, frames, fps, prog, theme })}
      {(title || caption) && (
        <AbsoluteFill
          style={{
            // keep clear of the right edge (platform buttons) like the rest of the renderer
            padding: center ? "0 130px 0 86px" : "150px 130px 0 86px",
            justifyContent: center ? undefined : "flex-start",
            alignItems: "center",
            textAlign: "center",
            ...(center ? { top: 520, height: 360, justifyContent: "center" } : {}),
            opacity: textIn,
            transform: `translateY(${textY}px)`,
          }}
        >
          {title && (
            <div style={{
              fontSize: center ? 220 : 76, fontWeight: 800, lineHeight: 1.05, color: theme.accent,
              letterSpacing: center ? 0 : "0.06em", textTransform: "uppercase", textShadow: shadow,
            }}>
              {title}
            </div>
          )}
          {caption && (
            <div style={{ fontSize: center ? 46 : 48, fontWeight: 700, marginTop: center ? 8 : 18, color: theme.text, textShadow: shadow, maxWidth: center ? 520 : undefined }}>
              {caption}
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
