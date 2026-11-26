// "Why Hanuman is the symbol of devotion": a 2D shadow-theatre short, built from the voiceover alone.
// Style: lamp-lit shadow puppetry (inspired by South Indian leather shadow theatre, which traditionally
// tells the Ramayana). Every action is cued to a word time Whisper found in voice.wav (see audio-data.json).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "../../Captions";
import { apply, at, BEATS, clamp, DURATION, easeOut, easeOutBack, endOf, FPS, lerp, noise, pulse, ramp, voice, WORDS } from "./kit";
import { GOLD, HeartLight, HOLE, INK, Mace, Puppet, poseAt, RED, rig, type Pose, POSES, mixPose } from "./Puppet";
import { Banner, Cloud, Devotee, Diya, Fallen, Halo, Lanka, Mountain, Particles, Rock, Sun, Waves } from "./Props";

export const TAIL_SEC = 0.8; // a short fade after the last word
export const TOTAL_FRAMES = Math.ceil((DURATION + TAIL_SEC) * FPS);

const FONT_FACES = `@font-face { font-family: "Cinzel"; src: url("${staticFile("fonts/cinzel/Cinzel.ttf")}") format("truetype"); font-weight: 400 900; }`;
const SEA = ["#3b7d93", "#2c6683", "#1f4d6c"];

/** Fades a sub-shot in and out inside a beat. */
const shot = (t: number, a: number, b: number, fade = 0.25) => pulse(t, a - fade / 2, b + fade / 2, fade);
const Cam = ({ s = 1, x = 540, y = 960, dx = 0, dy = 0, children }: { s?: number; x?: number; y?: number; dx?: number; dy?: number; children: React.ReactNode }) => (
  <g transform={`translate(${540 + dx},${960 + dy}) scale(${s}) translate(${-x},${-y})`}>{children}</g>
);
const Sea = ({ t, y = 1180, speed = 1 }: { t: number; y?: number; speed?: number }) => (
  <>
    <Waves y={y} t={t} color={SEA[0]} speed={speed * 0.6} amp={10} scallop={150} />
    <Waves y={y + 90} t={t} color={SEA[1]} speed={speed * 0.85} amp={12} scallop={130} phase={50} />
    <Waves y={y + 190} t={t} color={SEA[2]} speed={speed * 1.1} amp={14} scallop={115} phase={20} />
  </>
);

// ---------------- beats ----------------

// 1. "Hanuman could cross an ocean, but his greatest power was devotion."
const Beat1 = ({ t }: { t: number }) => {
  const dev = at("devotion");
  const heart = ramp(t, dev - 0.2, dev + 0.5);
  const pose = poseAt(t, [[0, "stand"], [0.3, "heroic"]], 0.9);
  const s = lerp(1, 1.1, ramp(t, 0, 4.3));
  return (
    <Cam s={s} x={lerp(540, 420, ramp(t, 0, 4.3))} y={960}>
      <Lanka x={900} y={1170} s={0.38} />
      <Sea t={t} />
      <Rock x={320} y={1160} s={0.95} />
      <Puppet x={320} y={812} scale={0.8} pose={pose} t={t} mace={{ hand: "B", angle: lerp(-10, 8, ramp(t, 0.3, 1.5)) }} heart={heart} />
      <g opacity={heart}><circle cx={340} cy={680} r={210 + 30 * voice(t)} fill="url(#sunglow)" /></g>
    </Cam>
  );
};

// 2. "In the Ramayana, he leaps across the sea to Lanka to find Sita, carrying nothing but Rama's name."
const Beat2 = ({ abs: t }: { abs: number }) => {
  const ram = at("ramayana"), leap = at("leaps"), lanka = at("lanka"), carry = at("carrying");
  const aIn = shot(t, 0, lanka - 0.1);
  const bIn = shot(t, lanka - 0.1, carry - 0.25);
  const cIn = shot(t, carry - 0.25, 20);
  // A: rock, banner, crouch, leap
  const k = ramp(t, leap, lanka, (x) => x);
  const px = lerp(320, 900, k), py = 812 - Math.sin(k * Math.PI) * 220 - k * 100;
  const poseA = poseAt(t, [[0, "heroic"], [ram + 0.3, "crouch"], [leap, "fly"]], 0.45);
  const banner = ramp(t, ram - 0.3, ram + 0.4, easeOutBack) * (1 - ramp(t, leap - 0.2, leap + 0.4));
  // B: wide shot toward Lanka
  const kb = ramp(t, lanka - 0.1, carry - 0.1, (x) => x);
  // C: close flight, Rama's name held in open hands
  const pc = poseAt(t, [[0, "fly"], [carry, "flyCarry"]], 0.5);
  const cr = rig({ x: 330, y: 960, scale: 0.95, rot: 62, pose: pc, t });
  const handPt = apply(cr.aF.hand, 0, 60);
  const nameGlow = ramp(t, at("rama's") - 0.6, at("rama's") + 0.2);
  return (
    <>
      <g opacity={aIn}>
        <Cam s={1.05} x={lerp(420, 760, k)} y={lerp(960, 780, k)}>
          <Lanka x={900} y={1170} s={0.38} />
          <Sea t={t + 4.3} />
          <Rock x={320} y={1160} s={0.95} />
          <Puppet x={k > 0 ? px : 320} y={k > 0 ? py : 812 + 40 * ramp(t, ram + 0.3, ram + 0.8) * (1 - ramp(t, leap - 0.1, leap + 0.1))} scale={lerp(0.8, 0.62, k)} rot={lerp(0, 45, ramp(t, leap, leap + 0.5))} pose={poseA} t={t} mace={k > 0 ? null : { hand: "B", angle: 8 }} />
        </Cam>
        <Banner x={540} y={lerp(-200, 390, banner)} w={760} text="RAMAYANA" sub="AN ANCIENT EPIC" opacity={banner} />
      </g>
      <g opacity={bIn}>
        <Cloud x={lerp(900, 200, kb)} y={420} s={1.1} opacity={0.8} />
        <Cloud x={lerp(300, -300, kb)} y={640} s={0.8} opacity={0.7} />
        <Lanka x={760} y={1250} s={lerp(1.05, 1.25, kb)} glow={1} />
        <Sea t={t} y={1240} speed={1.5} />
        <Puppet x={lerp(-80, 620, kb)} y={lerp(760, 640, kb)} scale={0.5} rot={64} pose={POSES.fly} t={t} rods={false} />
      </g>
      <g opacity={cIn}>
        {[0, 1, 2, 3].map((i) => {
          const cx = ((1400 - (t - carry + 2) * (420 + i * 120) + i * 380) % 1500 + 1500) % 1500 - 250;
          return <Cloud key={i} x={cx} y={[380, 820, 1260, 560][i]} s={[1.2, 0.8, 1.0, 0.6][i]} opacity={0.8} />;
        })}
        <Puppet x={330} y={960} scale={0.95} rot={62} pose={pc} t={t} />
        <g opacity={nameGlow}>
          <circle cx={600} cy={440} r={190 + 25 * voice(t)} fill="url(#flameglow)" />
          <path d={`M ${handPt.x} ${handPt.y} Q ${handPt.x + 40} ${(handPt.y + 520) / 2} 600 520`} fill="none" stroke="#fff4cc" strokeWidth={8} strokeLinecap="round" strokeDasharray="0 22" />
          <text x={600} y={470} textAnchor="middle" fontFamily="Nirmala UI, Mangal, sans-serif" fontWeight={700} fontSize={150} fill="#fff4cc" stroke={RED} strokeWidth={3}>राम</text>
          <text x={600} y={540} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={800} fontSize={40} fill={INK} letterSpacing={6}>RAMA</text>
        </g>
      </g>
    </>
  );
};

// 3. "When Lakshmana falls wounded, Hanuman cannot tell which herb will heal him,
//     so he lifts the whole mountain and carries it to the battlefield."
const Beat3 = ({ abs: t }: { abs: number }) => {
  const hn = at("hanuman", 1), so = at("so"), lifts = at("lifts"), carries = at("carries"), bf = at("battlefield");
  const aIn = shot(t, 0, hn - 0.35);
  const bIn = shot(t, hn - 0.35, so - 0.1);
  const cIn = shot(t, so - 0.1, 30);
  const fall = ramp(t, at("falls"), at("wounded") + 0.2);
  // C: lift, then fly with the mountain
  const fly = ramp(t, carries - 0.1, bf + 0.6, (x) => x);
  const pc = poseAt(t, [[0, "stand"], [so, "crouch"], [lifts, "lift"]], 0.45);
  const cx = lerp(440, 640, fly), cy = lerp(1060, 990, ramp(t, carries - 0.1, carries + 0.6)) - fly * 30;
  const cr = rig({ x: cx, y: cy, scale: 0.66, rot: lerp(0, 30, ramp(t, carries - 0.1, carries + 0.5)), pose: pc, t });
  const palm = apply(cr.aF.hand, 0, 80);
  const lifted = ramp(t, lifts - 0.1, lifts + 0.5);
  const mtnX = lerp(760, palm.x + 10, lifted), mtnY = lerp(1150, palm.y - 120, lifted);
  const pan = ((t - carries) > 0 ? (t - carries) : 0) * 900;
  return (
    <>
      <g opacity={aIn}>
        <rect x={0} y={0} width={1080} height={1920} fill="#3f5a8a" opacity={0.18 * fall} style={{ mixBlendMode: "multiply" }} />
        <Fallen x={680} y={lerp(1100, 1160, fall)} s={1.0} opacity={lerp(0.35, 1, fall)} />
        <Puppet x={170} y={900} scale={0.6} pose={poseAt(t, [[0, "stand"], [at("wounded"), "kneel"]], 0.6)} t={t} />
      </g>
      <g opacity={bIn}>
        <Mountain x={640} y={1080} s={1.7} t={t} herbs={ramp(t, at("herb") - 0.4, at("herb") + 0.2)} />
        {/* question marks of light over three herbs while he "cannot tell" */}
        {[0, 1, 2].map((i) => (
          <text key={i} x={[480, 700, 860][i]} y={[760, 640, 860][i] - 10 * Math.sin(t * 3 + i)} fontFamily="Cinzel, serif" fontWeight={900} fontSize={70} fill={INK} opacity={pulse(t, at("tell") + i * 0.25, at("him") + 0.3, 0.2) * 0.75} textAnchor="middle">?</text>
        ))}
        <Puppet x={220} y={1000} scale={0.6} pose={mixPose(POSES.ponder, { ...POSES.ponder, head: -10, lean: 0 }, 0.5 + 0.5 * Math.sin(t * 3.2))} t={t} />
      </g>
      <g opacity={cIn}>
        <g transform={`translate(${-pan * 0.3},0)`}>
          {[0, 1, 2, 3].map((i) => <Cloud key={i} x={((i * 420 + 1300 - pan * 0.4) % 1680 + 1680) % 1680 - 200 + pan * 0.3} y={[1130, 1240, 1080, 1200][i]} s={[1.1, 0.9, 0.7, 1.0][i]} opacity={0.8 * fly} />)}
        </g>
        <g opacity={1 - fly}><Waves y={1330} t={t} color="#5b4a3a" amp={0} speed={0} scallop={400} /></g>
        <Mountain x={mtnX} y={mtnY} s={lerp(1.0, 0.75, lifted)} t={t} herbs={1} />
        <Puppet x={cx} y={cy} scale={0.66} rot={lerp(0, 30, ramp(t, carries - 0.1, carries + 0.5))} pose={pc} t={t} rods={fly < 0.05} />
        <g opacity={ramp(t, bf - 0.3, bf + 0.3)}>
          <circle cx={300} cy={1150} r={170} fill="url(#flameglow)" />
          <Fallen x={300} y={1180} s={0.5} />
        </g>
      </g>
    </>
  );
};

// 4. "Asked what he wants in return, he asks only to keep serving."
const Beat4 = ({ t, abs }: { t: number; abs: number }) => {
  const asks = at("asks");
  const pose = poseAt(abs, [[0, "kneel"], [asks + 0.3, "kneelBow"]], 0.9);
  return (
    <Cam s={lerp(1, 1.08, ramp(t, 0, 4.5))} x={560} y={1000}>
      <circle cx={880} cy={760} r={360 + 25 * voice(abs)} fill="url(#sunglow)" />
      <Sun x={880} y={760} r={110} t={abs} opacity={0.9} />
      <path d="M 0 1290 L 1080 1290 L 1080 1500 L 0 1500 Z" fill="#6b4a2a" stroke={INK} strokeWidth={6} style={{ mixBlendMode: "multiply" }} />
      <path d="M 20 1312 L 1060 1312" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeDasharray="0 18" style={{ mixBlendMode: "multiply" }} />
      <Puppet x={360} y={1040} scale={0.78} pose={pose} t={abs} />
      <Particles t={abs} count={10} mode="petals" opacity={ramp(abs, asks, asks + 0.6)} />
    </Cam>
  );
};

// 5. "A popular story says that when his love was doubted, he tore open his chest,
//     and inside his heart were Rama and Sita."
const Beat5 = ({ abs }: { abs: number }) => {
  const doubted = at("doubted"), tore = at("tore"), inside = at("inside"), rama = at("rama"), sita = at("sita", 1);
  const open = ramp(abs, tore, endOf("chest"), easeOut);
  const pose = poseAt(abs, [[0, "stand"], [at("popular"), "chest"], [tore, "chestOpen"]], 0.5);
  const zoom = lerp(1.0, 1.7, ramp(abs, tore - 0.4, inside));
  const big = ramp(abs, inside - 0.1, at("heart") + 0.3);
  const doubt = pulse(abs, at("love") - 0.3, tore + 0.2, 0.4);
  return (
    <>
      <Cam s={zoom} x={lerp(540, 600, big)} y={lerp(980, 720, ramp(abs, tore - 0.4, inside))}>
        {/* murmuring silhouettes while his love is doubted */}
        <g opacity={doubt * 0.9}>
          {[0, 1, 2].map((i) => <Devotee key={i} x={110 + i * 120} y={1340} s={1.6 - i * 0.2} color="#3a3340" bob={Math.sin(abs * 6 + i) * 4} />)}
          {[0, 1].map((i) => <Devotee key={i} x={960 - i * 130} y={1340} s={1.5 - i * 0.2} color="#3a3340" bob={Math.sin(abs * 5 + i) * 4} />)}
        </g>
        <Puppet x={560} y={1120} scale={1.05} pose={pose} t={abs} chestOpen={open} heart={open} rods={false} />
        <g opacity={open * (1 - big)}>
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M 0 0 L ${-14} ${-420} L ${14} ${-420} Z`} transform={`translate(632,${1120 - 1.05 * 190}) rotate(${i * (360 / 14) + abs * 12})`} fill="#fff4cc" opacity={0.35} />
          ))}
        </g>
      </Cam>
      <g opacity={big}>
        <rect x={0} y={0} width={1080} height={1920} fill="#2a0e05" opacity={0.55} />
        <HeartLight x={540} y={820} s={lerp(1.2, 2.6, big)} t={abs} glow={1} />
        <text x={540 - 28 * 2.6} y={820 + 150 * 1.0 + 60} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={800} fontSize={56} fill="#ffe7b0" letterSpacing={6} opacity={ramp(abs, rama - 0.1, rama + 0.3)}>RAMA</text>
        <text x={540 + 28 * 2.6} y={820 + 150 * 1.0 + 60} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={800} fontSize={56} fill="#ffe7b0" letterSpacing={6} opacity={ramp(abs, sita - 0.1, sita + 0.3)}>SITA</text>
      </g>
    </>
  );
};

// 6. "That is why Hanuman is called the perfect devotee."
const Beat6 = ({ t, abs }: { t: number; abs: number }) => {
  const perfect = at("perfect");
  const pose: Pose = { ...POSES.meditate, lean: Math.sin(abs * 1.6) * 1.5 };
  const r = rig({ x: 470, y: 1110, scale: 0.85, pose, t: abs });
  const head = apply(r.neck, 10, -120);
  const halo = ramp(t, 0.2, 1.4);
  const ban = ramp(abs, perfect - 0.3, perfect + 0.3, easeOutBack);
  return (
    <>
      <Halo x={head.x} y={head.y} r={lerp(80, 170, halo)} t={abs} opacity={halo} />
      <path d="M 120 1300 C 300 1250 760 1250 960 1300 L 960 1340 L 120 1340 Z" fill={RED} stroke={INK} strokeWidth={5} style={{ mixBlendMode: "multiply" }} />
      <Puppet x={470} y={1110} scale={0.85} pose={pose} t={abs} rods={false} heart={0.6 + 0.4 * voice(abs)} />
      <Particles t={abs} count={16} mode="petals" />
      <Banner x={540} y={lerp(-200, 390, ban)} w={820} text="THE PERFECT" sub="DEVOTEE" opacity={ban} size={70} />
    </>
  );
};

// 7. "His strength was never for himself. It was love, turned into service."
const Beat7 = ({ t, abs }: { t: number; abs: number }) => {
  const strength = at("strength"), it = at("it", 1), turned = at("turned"), service = at("service");
  const pose = poseAt(abs, [[0, "stand"], [strength - 0.1, "maceUp"], [it - 0.2, "heartHand"], [turned, "offer"]], 0.55);
  const up = 1 - ramp(abs, it - 0.2, it + 0.3);
  const r = rig({ x: 470, y: 960, scale: 0.85, pose, t: abs });
  const palm = apply(r.aF.hand, 4, 64);
  const lamp = ramp(abs, turned + 0.1, service);
  return (
    <Cam s={lerp(1.06, 1, ramp(t, 0, 4))} x={540} y={960}>
      <Particles t={abs} count={26} mode="embers" opacity={up} />
      <circle cx={palm.x} cy={palm.y} r={200 * lamp} fill="url(#flameglow)" opacity={lamp} />
      <path d="M 0 1290 L 1080 1290 L 1080 1500 L 0 1500 Z" fill="#5b4a3a" stroke={INK} strokeWidth={6} style={{ mixBlendMode: "multiply" }} />
      <Puppet x={470} y={960} scale={0.85} pose={pose} t={abs} mace={up > 0.5 ? { hand: "F", angle: lerp(-30, 0, ramp(abs, strength - 0.1, strength + 0.4)) } : { hand: "B", angle: 6 }} heart={ramp(abs, at("love", 1) - 0.2, at("love", 1) + 0.3)} />
      {lamp > 0 ? <Diya x={palm.x + 6} y={palm.y - 18} s={1.3} lit={lamp} t={abs} /> : null}
    </Cam>
  );
};

// 8. "Today millions recite the Hanuman Chalisa, forty verses in his praise,
//     and Tuesdays and Saturdays are kept for him."
const Beat8 = ({ t, abs }: { t: number; abs: number }) => {
  const hn = at("hanuman", 3), forty = at("forty"), praise = endOf("praise"), tue = at("tuesdays"), sat = at("saturdays");
  const aIn = shot(abs, 0, forty - 0.2);
  const bIn = shot(abs, forty - 0.2, 99);
  const lampsLit = clamp((abs - forty) / (praise - forty));
  const crowdRows = [
    { y: 1060, s: 0.55, n: 11, c: "#5a3a6a" },
    { y: 1180, s: 0.75, n: 9, c: "#4a2a5a" },
    { y: 1330, s: 1.0, n: 7, c: "#3a1f4a" },
  ];
  const ban = ramp(abs, hn - 0.3, hn + 0.3, easeOutBack);
  const days = ramp(abs, tue - 0.5, tue + 0.1);
  const tueK = ramp(abs, tue - 0.2, tue + 0.3, easeOutBack), satK = ramp(abs, sat - 0.2, sat + 0.3, easeOutBack);
  return (
    <>
      <g opacity={aIn}>
        <Sun x={540} y={650} r={90} t={abs} opacity={0.85} />
        {crowdRows.map((row, ri) =>
          Array.from({ length: row.n }).map((_, i) => {
            const x = 130 + (i + (ri % 2) * 0.5) * (800 / (row.n - 1));
            const appear = ramp(t, 0.1 + ri * 0.25 + i * 0.03, 0.5 + ri * 0.25 + i * 0.03);
            return (
              <g key={`${ri}-${i}`} opacity={appear} style={{ mixBlendMode: "multiply" }}>
                <Devotee x={x} y={row.y} s={row.s} color={row.c} bob={-voice(abs) * 6 * row.s * Math.sin(i + abs * 4)} />
              </g>
            );
          }),
        )}
        <Banner x={540} y={lerp(-200, 390, ban)} w={860} text="HANUMAN" sub="CHALISA" opacity={ban} size={78} />
      </g>
      <g opacity={bIn}>
        {Array.from({ length: 40 }).map((_, i) => {
          const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
          const lit = clamp(lampsLit * 40 - i);
          const rr = lerp(380, 300, days), cy = lerp(760, 640, days);
          return <Diya key={i} x={540 + Math.cos(a) * rr} y={cy + Math.sin(a) * rr} s={lerp(0.9, 0.75, days)} lit={lit} t={abs} i={i} />;
        })}
        <text x={540} y={lerp(830, 710, days)} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={900} fontSize={lerp(240, 200, days)} fill={INK} style={{ mixBlendMode: "multiply" }}>
          {Math.round(lampsLit * 40)}
        </text>
        <text x={540} y={lerp(910, 780, days)} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={800} fontSize={54} letterSpacing={10} fill={RED} opacity={ramp(abs, at("verses"), at("verses") + 0.3)}>VERSES</text>
        <g opacity={tueK}><Banner x={lerp(-400, 520, tueK)} y={1050} w={560} text="TUESDAY" size={62} /></g>
        <g opacity={satK}><Banner x={lerp(1480, 520, satK)} y={1200} w={560} text="SATURDAY" size={62} /></g>
      </g>
    </>
  );
};

// 9. "The lesson is simple. Devotion is strength with a purpose."
const Beat9 = ({ t, abs }: { t: number; abs: number }) => {
  const simple = at("simple"), dev = at("devotion", 1), purpose = at("purpose");
  const rise = ramp(t, 0, 3.4, easeOut);
  const pose = poseAt(abs, [[0, "stand"], [simple, "bless"]], 0.8);
  const word = ramp(abs, dev - 0.1, dev + 0.4, easeOutBack);
  const sub = ramp(abs, at("strength", 1) - 0.1, purpose);
  return (
    <>
      <Sun x={560} y={lerp(1500, 650, rise)} r={150} t={abs} />
      <Waves y={1250} t={abs} color={SEA[0]} amp={8} speed={0.4} scallop={160} />
      <Waves y={1340} t={abs} color={SEA[2]} amp={10} speed={0.5} scallop={130} phase={40} />
      <Rock x={500} y={1300} s={0.9} />
      <Puppet x={500} y={958} scale={0.78} pose={pose} t={abs} mace={{ hand: "B", angle: 4 }} heart={0.7} />
      <g opacity={word}>
        <text x={540} y={345} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={900} fontSize={120} letterSpacing={8} fill={INK} transform={`translate(540,305) scale(${lerp(0.8, 1, word)}) translate(-540,-305)`} style={{ mixBlendMode: "multiply" }}>DEVOTION</text>
        <text x={540} y={410} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={800} fontSize={44} letterSpacing={6} fill={RED} opacity={sub}>STRENGTH WITH A PURPOSE</text>
      </g>
    </>
  );
};

const BEAT_VIEWS: React.FC<{ t: number; abs: number }>[] = [Beat1, Beat2, Beat3, Beat4, Beat5, Beat6, Beat7, Beat8, Beat9];

// ---------------- stage ----------------

/** Proscenium: a carved top arch, side posts, and a footlight ledge with oil lamps. */
const Frame = ({ t }: { t: number }) => {
  let arches = "M 0 0 L 1080 0 L 1080 150";
  for (let i = 0; i < 9; i++) {
    const x1 = 1080 - i * 120, x2 = x1 - 120;
    arches += ` L ${x1} 150 Q ${(x1 + x2) / 2} 230 ${x2} 150`;
  }
  arches += " L 0 150 Z";
  return (
    <g>
      <path d={arches} fill="#1c0b04" />
      <path d="M 20 120 L 1060 120" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeDasharray="0 22" opacity={0.7} />
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={1080 - i * 120 - 60} cy={196} r={9} fill={GOLD} opacity={0.75} />)}
      <rect x={0} y={0} width={34} height={1920} fill="#1c0b04" />
      <rect x={1046} y={0} width={34} height={1920} fill="#1c0b04" />
      <rect x={0} y={1640} width={1080} height={280} fill="#1c0b04" />
      <path d="M 0 1640 L 1080 1640" stroke="#5b2c10" strokeWidth={8} />
      {Array.from({ length: 7 }).map((_, i) => <Diya key={i} x={120 + i * 140} y={1700} s={1.1} lit={1} t={t} i={i + 50} />)}
    </g>
  );
};

export const Hanuman2D = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // Oil-lamp flicker, brightening a touch when the voice is loud.
  const flicker = 0.05 * noise(t * 5) + 0.025 * noise(t * 13, 4);
  const darkness = clamp(0.06 + flicker - 0.06 * voice(t), 0, 1);
  // Lamp dips between beats, fade in at the start and out at the end.
  const dip = Math.max(0, ...BEATS.slice(1).map((b) => pulse(t, b.start - 0.22, b.start + 0.22, 0.2))) * 0.55;
  const fadeIn = 1 - ramp(t, 0, 0.6);
  const fadeOut = ramp(t, DURATION - 0.2, DURATION + TAIL_SEC - 0.1);
  const black = clamp(Math.max(dip, fadeIn, fadeOut));
  const hx = 540 + 30 * noise(t * 0.7, 9), hy = 820 + 20 * noise(t * 0.6, 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#140703", fontFamily: "Cinzel, Georgia, serif" }}>
      <style>{FONT_FACES}</style>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="screen" cx={hx} cy={hy} r={1250} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff7dc" />
            <stop offset="0.32" stopColor="#ffdc93" />
            <stop offset="0.68" stopColor="#ea933c" />
            <stop offset="1" stopColor="#6a260b" />
          </radialGradient>
          <radialGradient id="vignette" cx="540" cy="900" r="1150" gradientUnits="userSpaceOnUse">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#1a0602" stopOpacity="0.75" />
          </radialGradient>
          <radialGradient id="hglow"><stop offset="0" stopColor="#fff3c0" stopOpacity="0.95" /><stop offset="1" stopColor="#ffc44d" stopOpacity="0" /></radialGradient>
          <radialGradient id="sunglow"><stop offset="0" stopColor="#fff8dd" stopOpacity="0.95" /><stop offset="0.5" stopColor="#ffe08a" stopOpacity="0.45" /><stop offset="1" stopColor="#ffd070" stopOpacity="0" /></radialGradient>
          <radialGradient id="flameglow"><stop offset="0" stopColor="#fff6cf" stopOpacity="0.95" /><stop offset="1" stopColor="#ffb340" stopOpacity="0" /></radialGradient>
          <filter id="grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves={2} seed={3} />
            <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 0.22 0" />
          </filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#screen)" />
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.55} />
        {BEATS.map((b, i) => {
          const op = ramp(t, b.start - 0.2, b.start + 0.15) * (1 - ramp(t, b.end - 0.15, b.end + 0.2));
          if (op <= 0 && !(i === 0 && t < 0.2)) return null;
          const View = BEAT_VIEWS[i];
          return (
            <g key={i} opacity={i === 0 && t < 0.2 ? 1 : op}>
              <View t={t - b.start} abs={t} />
            </g>
          );
        })}
        <rect width={1080} height={1920} fill="url(#vignette)" />
        <rect width={1080} height={1920} fill="#1a0602" opacity={darkness} />
        <Frame t={t} />
        <rect width={1080} height={1920} fill="#000" opacity={black} />
      </svg>
      <AbsoluteFill style={{ opacity: 1 - fadeOut }}>
        <Captions words={WORDS} theme={{ background: "#140703", text: "#fff3d6", accent: GOLD, captionHighlight: "#ffd54a" }} />
      </AbsoluteFill>
      <Audio src={staticFile("assets/hanuman-devotion/voice.wav")} />
    </AbsoluteFill>
  );
};
