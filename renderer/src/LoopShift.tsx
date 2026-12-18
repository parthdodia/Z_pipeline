import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { LoopShift } from "./types";

/**
 * Pipeline v3.1 (owner, 2026-12-16; docs/prd-retention-v3.1.md): the loop comes back to the opening painting with one
 * change, made in code (no credits). The last plan item's `loopShift` picks it. It rises while the last clip lands on
 * the first painting, holds, and eases off in the final EASE_OFF frames, so the last frame matches frame 0 and the
 * replay starts clean; viewers see the opening image changed by the story just before it begins again.
 * Drawn over the pictures and under the captions (Video.tsx).
 */
export const LOOP_SHIFT_SEC = 2.5;   // from the end: the change rises over the first second of this window
const RISE_SEC = 1;
const EASE_OFF = 8;                  // frames

const layers = (kind: LoopShift, f: number, fps: number, k: number) => {
  // k: 0..1, how far the change is on; flicker-off also uses the window's progress
  const t = f / fps;
  const pulse = 0.5 + 0.5 * Math.sin(t * 17) * Math.sin(t * 5.3 + 1);   // an uneven fire flicker
  switch (kind) {
    case "grade-night":
      return [
        { background: "#0c1c44", mixBlendMode: "multiply" as const, opacity: 0.6 * k },
        { background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,12,.75) 100%)", opacity: k },
      ];
    case "grade-ash":
      return [
        { background: "#808080", mixBlendMode: "saturation" as const, opacity: 0.9 * k },
        { background: "#b8b4ae", mixBlendMode: "multiply" as const, opacity: 0.35 * k },
      ];
    case "grade-red":
      return [
        { background: "#9a1c10", mixBlendMode: "color" as const, opacity: 0.5 * k },
        { background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 40%, rgba(40,0,0,.7) 100%)", opacity: k },
      ];
    case "darken":
      return [{ background: "#000", opacity: 0.55 * k }];
    case "flicker-on":
      return [
        { background: "#ff8a2a", mixBlendMode: "screen" as const, opacity: (0.1 + 0.16 * pulse) * k },
        { background: "radial-gradient(circle at 50% 60%, rgba(255,150,60,.35) 0%, rgba(0,0,0,0) 60%)", mixBlendMode: "screen" as const, opacity: k },
      ];
    case "flicker-off":
      // the warm light gutters and dies, the cold dark comes in
      return [
        { background: "#ff8a2a", mixBlendMode: "screen" as const, opacity: (0.08 + 0.14 * pulse) * (1 - k) * Math.min(1, k * 4) },
        { background: "#0a1428", mixBlendMode: "multiply" as const, opacity: 0.55 * k },
      ];
  }
};

export const LoopShiftLayer = ({ kind, total }: { kind: LoopShift; total: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = total - Math.round(LOOP_SHIFT_SEC * fps);
  if (f < start) return null;
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const k = interpolate(f, [start, start + RISE_SEC * fps], [0, 1], c) * interpolate(f, [total - EASE_OFF, total - 1], [1, 0], c);
  return (
    <>
      {layers(kind, f, fps, k).map((style, i) => <AbsoluteFill key={i} style={style} />)}
    </>
  );
};
