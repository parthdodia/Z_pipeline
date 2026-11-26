// Free motion tests on the watermarked Rama sheet (test material only, never published).
// RamaLiving: living illustration on the front view. RamaTurnaround: four-view turn + title.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useCutouts } from "./cutout";
import { Backdrop, Dust, Figure, FONT_FACES, FPS, SHEET, W, clamp01, ease, lerp } from "./parts";

const FIG_H = 1560;
const FIG_TOP = 260;

const useFig = () => {
  const cut = useCutouts(SHEET, 4);
  const figW = cut ? (cut.w / cut.h) * FIG_H : 0;
  return { cut, figW, left: (W - figW) / 2 };
};

export const RamaLiving: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { cut, figW, left } = useFig();
  if (!cut) return null;

  const push = ease(t / 5);
  const sweepT = (t - 1.1) / 2.6;
  return (
    <AbsoluteFill style={{ background: "#0d0916", overflow: "hidden" }}>
      <Backdrop t={t} drift={lerp(10, -14, push)} />
      <Dust t={t} />
      <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.12, push)})`, transformOrigin: "540px 640px" }}>
        <div style={{ position: "absolute", left, top: FIG_TOP }}>
          <Figure src={cut.views[0]} width={figW} height={FIG_H} t={t}
            sweep={sweepT >= 0 && sweepT <= 1 ? sweepT : null}
            flutter={{ start: 0.5, peak: 0.7, end: 0.79, amp: 3 }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.2, push)})`, transformOrigin: "540px 640px" }}>
        <Dust t={t} front count={14} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ease(t / 0.5) }} />
    </AbsoluteFill>
  );
};

// front -> facing right -> back -> facing left (mirrored stand-in) -> front
const TURN = [
  { view: 0, mirror: false },
  { view: 3, mirror: false },
  { view: 1, mirror: false },
  { view: 2, mirror: true },
  { view: 0, mirror: false },
];
const HOLD = 0.9;
const XF = 0.3;

export const RamaTurnaround: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { cut, figW, left } = useFig();
  if (!cut) return null;

  const layers = TURN.map((s, i) => {
    const start = i * (HOLD + XF);
    const end = i === TURN.length - 1 ? 99 : start + HOLD + XF;
    const fadeIn = i === 0 ? 1 : ease((t - start + XF) / XF);
    const fadeOut = i === TURN.length - 1 ? 1 : 1 - ease((t - (end - XF)) / XF);
    const op = Math.min(fadeIn, fadeOut);
    if (op <= 0.001) return null;
    // squeeze through the switch to suggest rotation
    const sq = 1 - 0.22 * (1 - op);
    return (
      <div key={i} style={{ position: "absolute", left, top: FIG_TOP + 60, opacity: op, transform: `scaleX(${sq})`, transformOrigin: "50% 50%" }}>
        <Figure src={cut.views[s.view]} width={figW} height={FIG_H} t={t} mirror={s.mirror}
          sweep={clamp01((t - start + XF) / (HOLD + XF))} />
      </div>
    );
  });

  const titleT = t - 4 * (HOLD + XF) - 0.2;
  const title = ease(titleT / 0.6);
  return (
    <AbsoluteFill style={{ background: "#0d0916", overflow: "hidden" }}>
      <style>{FONT_FACES}</style>
      <Backdrop t={t} drift={lerp(8, -8, ease(t / 6.5))} />
      <Dust t={t} />
      <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.05, ease(t / 6.5))})`, transformOrigin: "540px 900px" }}>
        {layers}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", top: 40, opacity: title, transform: `translateY(${lerp(18, 0, title)}px)` }}>
        <div style={{ fontFamily: "Cinzel, serif", fontWeight: 900, fontSize: 124, letterSpacing: 22, color: "#f3cf6a", textShadow: "0 4px 24px rgba(0,0,0,0.7), 0 0 30px rgba(255,180,90,0.35)" }}>RAMA</div>
        <div style={{ fontFamily: "Cinzel, serif", fontWeight: 700, fontSize: 34, letterSpacing: 10, color: "#e8d3a8", marginTop: 6, opacity: 0.9 }}>CHARACTER STUDY</div>
      </AbsoluteFill>
      <Dust t={t} front count={10} />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ease(t / 0.4) }} />
    </AbsoluteFill>
  );
};
