// "clip" visual: an AI video clip made from an approved painting (scripts/art/fetch_clip.mjs),
// full screen, muted, with the same title/caption, fades and vignette as a painting scene.
// Consecutive scenes with the same clip form one run (Video.tsx) and play it once across them.
// A clip shorter than its run is slowed (fit "slow", down to 0.6x) and/or holds its last frame,
// while a very slow push-in keeps the hold alive. Each output frame shows an exact clip time
// (Freeze), so renders are repeatable.
// With a tail (owner, 2026-12-10: no frozen pause while the narration goes on) the clip's exact last
// frame, saved as a still with its depth map (scripts/art/clip_tail.mjs), cross-fades in as the clip
// ends and is animated like a painting (depth parallax and camera) for the rest of the run.
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme, Visual } from "../types";
import { Painting, SceneTitle, type PaintingVisual } from "../paintings/Painting";
import { snapPulse, type RunCamera } from "../camera";

export type ClipVisual = Extract<Visual, { type: "clip" }> & { src: string; clipSec: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MIN_RATE = 0.6;
// stretch (one-take niches, owner 2026-12-12): whatever speed lands the clip's last frame on the run's last frame
const STRETCH_MIN = 0.5, STRETCH_MAX = 1.2;
/** How far a snap pushes into a one-take clip, at its peak (it relaxes back before the clip ends). */
const SNAP_PUSH = 0.05;

/** Playback speed for a clip spread over a run of `runSec` seconds. */
export const clipRate = (clipSec: number, runSec: number, fit: ClipVisual["fit"]) =>
  fit === "hold" ? 1
  : fit === "stretch" ? Math.min(STRETCH_MAX, Math.max(STRETCH_MIN, clipSec / Math.max(0.01, runSec)))
  : Math.min(1, Math.max(MIN_RATE, clipSec / runSec));

export const Clip = ({ visual, theme, frames, runOffset, runFrames, fadeIn, fadeOut, camera }: {
  visual: ClipVisual; theme: Theme; frames: number; runOffset: number; runFrames: number; fadeIn: number; fadeOut: number;
  /** One-take niches: the run's snaps (camera.ts), a light push over the clip's own motion. */
  camera?: RunCamera | null;
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const runF = runOffset + f;
  // stop a little before the end so there is always a decoded frame to hold
  const lastSec = Math.max(0, visual.clipSec - 0.06);
  // stretch: the last decoded frame lands on the run's last frame (within 0.5x-1.2x)
  const stretch = visual.fit === "stretch";
  const rate = stretch ? clipRate(lastSec, Math.max(1, runFrames - 1) / fps, "stretch") : clipRate(visual.clipSec, runFrames / fps, visual.fit);
  const clipSec = Math.min(lastSec, (runF / fps) * rate);
  const k = runFrames > 1 ? runF / (runFrames - 1) : 0;
  // the tail: from the run frame where the clip reaches its last frame, the still takes over
  const endRunF = Math.floor((lastSec / rate) * fps);
  const xf = Math.round(0.6 * fps);
  const tailFrom = Math.max(0, endRunF - xf);
  const useTail = !stretch && !!visual.tail && runFrames - endRunF > Math.round(0.3 * fps);
  const tailOpacity = useTail ? interpolate(runF, [tailFrom, Math.max(tailFrom + 1, endRunF)], [0, 1], clamp) : 0;
  const tailVisual: PaintingVisual | null = useTail
    ? { type: "painting", src: visual.tail!.src, depth: visual.tail!.depth, motion: visual.tail!.motion ?? "push-in" }
    : null;

  const opacity = Math.min(
    fadeIn > 0 ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1,
    fadeOut > 0 ? interpolate(f, [frames - fadeOut, frames], [1, 0], clamp) : 1,
  );

  return (
    <AbsoluteFill style={{ opacity, backgroundColor: theme.background, overflow: "hidden" }}>
      {/* with a tail the clip's push-in reaches the painting camera's opening scale (1.05) exactly at the
          hand-over, so the still lines up with the clip's last frame and the cross-fade does not ghost */}
      {/* a one-take clip starts and ends at scale 1, so it meets the next clip (which starts on the painting
          this one ends on) without a jump; only its snaps push in, and they relax before the end */}
      <AbsoluteFill style={{ transform: `scale(${stretch ? 1 + SNAP_PUSH * snapPulse(runF, runFrames, camera?.snaps ?? []) : useTail ? 1 + 0.05 * Math.min(1, runF / Math.max(1, tailFrom)) : 1 + 0.035 * k})` }}>
        <Freeze frame={Math.floor(clipSec * fps)}>
          <OffthreadVideo src={staticFile(visual.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Freeze>
      </AbsoluteFill>
      {tailVisual && runF >= tailFrom && (
        <AbsoluteFill style={{ opacity: tailOpacity }}>
          <Painting visual={tailVisual} theme={theme} frames={frames} runOffset={runOffset - tailFrom}
            runFrames={Math.max(2, runFrames - tailFrom)} fadeIn={0} fadeOut={0} />
        </AbsoluteFill>
      )}
      {/* same gentle vignette as the painting shader */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.22) 100%)" }} />
      <SceneTitle title={visual.title} caption={visual.caption} theme={theme} position={visual.textPosition} />
    </AbsoluteFill>
  );
};
