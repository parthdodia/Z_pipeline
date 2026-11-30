// "clip" visual: an AI video clip made from an approved painting (scripts/art/fetch_clip.mjs),
// full screen, muted, with the same title/caption, fades and vignette as a painting scene.
// Consecutive scenes with the same clip form one run (Video.tsx) and play it once across them.
// A clip shorter than its run is slowed (fit "slow", down to 0.6x) and/or holds its last frame,
// while a very slow push-in keeps the hold alive. Each output frame shows an exact clip time
// (Freeze), so renders are repeatable.
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme, Visual } from "../types";
import { SceneTitle } from "../paintings/Painting";

export type ClipVisual = Extract<Visual, { type: "clip" }> & { src: string; clipSec: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MIN_RATE = 0.6;

/** Playback speed for a clip spread over a run of `runSec` seconds. */
export const clipRate = (clipSec: number, runSec: number, fit: ClipVisual["fit"]) =>
  fit === "hold" ? 1 : Math.min(1, Math.max(MIN_RATE, clipSec / runSec));

export const Clip = ({ visual, theme, frames, runOffset, runFrames, fadeIn, fadeOut }: {
  visual: ClipVisual; theme: Theme; frames: number; runOffset: number; runFrames: number; fadeIn: number; fadeOut: number;
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const runF = runOffset + f;
  const rate = clipRate(visual.clipSec, runFrames / fps, visual.fit);
  // stop a little before the end so there is always a decoded frame to hold
  const lastSec = Math.max(0, visual.clipSec - 0.06);
  const clipSec = Math.min(lastSec, (runF / fps) * rate);
  const k = runFrames > 1 ? runF / (runFrames - 1) : 0;

  const opacity = Math.min(
    fadeIn > 0 ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1,
    fadeOut > 0 ? interpolate(f, [frames - fadeOut, frames], [1, 0], clamp) : 1,
  );

  return (
    <AbsoluteFill style={{ opacity, backgroundColor: theme.background, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.035 * k})` }}>
        <Freeze frame={Math.floor(clipSec * fps)}>
          <OffthreadVideo src={staticFile(visual.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Freeze>
      </AbsoluteFill>
      {/* same gentle vignette as the painting shader */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.22) 100%)" }} />
      <SceneTitle title={visual.title} caption={visual.caption} theme={theme} position={visual.textPosition} />
    </AbsoluteFill>
  );
};
