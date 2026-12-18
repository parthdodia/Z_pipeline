// "clip" visual: an AI video clip made from an approved painting (scripts/art/fetch_clip.mjs),
// full screen, muted, with the same title/caption, fades and vignette as a painting scene.
// Consecutive scenes with the same clip form one run (Video.tsx) and play it once across them.
// A clip shorter than its run is slowed (fit "slow", down to 0.6x) and/or holds its last frame,
// while a very slow push-in keeps the hold alive. Each output frame shows an exact clip time
// (Freeze), so renders are repeatable.
// With a tail (owner, 2026-12-10: no frozen pause while the narration goes on) the clip's exact last
// frame, saved as a still with its depth map (scripts/art/clip_tail.mjs), cross-fades in as the clip
// ends and is animated like a painting (depth parallax and camera) for the rest of the run.
// One-take lead (owner, 2026-12-13): a stretch clip too short for its run (below 0.5x) opens on its own start
// painting (lead), held live, and plays at 0.8x in the run's last part, landing on the next painting on time.
// With lead.dolly (owner, 2026-12-13; set by fill on every one-take clip) the hold is a slow one-way push toward the
// subject with depth parallax, the lead is used whenever the clip would play below 0.8x, the clip eases in and out
// (it settles onto the next painting) with frame blending (no repeated frames), and the painting after it starts
// with a short focus pull.
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme, Visual } from "../types";
import { Painting, SceneTitle, type PaintingVisual } from "../paintings/Painting";
import { HOOK_TEXT_SEC } from "../HookText";
import { snapPulse, type RunCamera } from "../camera";

export type ClipVisual = Extract<Visual, { type: "clip" }> & { src: string; clipSec: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MIN_RATE = 0.6;
// stretch (one-take niches, owner 2026-12-12): whatever speed lands the clip's last frame on the run's last frame
const STRETCH_MIN = 0.5, STRETCH_MAX = 1.2;
/** How far a snap pushes into a one-take clip, at its peak (it relaxes back before the clip ends). */
const SNAP_PUSH = 0.05;
/** Lead (a clip too short for its run): the clip's speed, the snap push over the still painting, the hand-over fade. */
const LEAD_RATE = 0.8, LEAD_PUSH = 0.1, LEAD_XF = 6;
/** The dolly (lead.dolly; owner, 2026-12-13, one-take videos): the push's zoom at the hand-over, its depth parallax, the hand-over fade, how long the
 * snap word's extra push takes. */
const DOLLY_ZOOM = 1.14, DOLLY_DEPTH = 0.1, DOLLY_XF = 10, DOLLY_SNAP_SEC = 1.2;
/** Dolly: the lead painting starts as soft as the clip that landed on it and sharpens (a focus pull). */
const DOLLY_SOFT_PX = 1.2, DOLLY_SOFT_FRAMES = 20;
/** Dolly: the clips' own frame rate (OpenArt PixVerse clips are 24 fps) for frame blending, and the share of
 * the clip's playing time spent easing in and easing out (it settles onto the next painting instead of stopping dead). */
const CLIP_FPS = 24, EASE_IN = 0.1, EASE_OUT = 0.25;
/** 0..1 of the clip for 0..1 of its playing time: a soft start, a steady middle, a soft landing. */
const settle = (q: number) => {
  const x = Math.min(1, Math.max(0, q)), sp = 1 / (1 - EASE_IN / 2 - EASE_OUT / 2);
  if (x < EASE_IN) return (sp * x * x) / (2 * EASE_IN);
  if (x < 1 - EASE_OUT) return sp * (EASE_IN / 2 + x - EASE_IN);
  return 1 - (sp * (1 - x) * (1 - x)) / (2 * EASE_OUT);
};
const easeIO = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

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
  const runSecLast = Math.max(1, runFrames - 1) / fps;
  // the lead (owner, 2026-12-13): a clip too short for its run opens on its own start painting, held live, and
  // plays in the run's last part at LEAD_RATE, so it still lands on the next painting as the next scene starts
  const dolly = stretch ? visual.lead?.dolly ?? null : null;
  const lead = stretch && !!visual.lead && lastSec / runSecLast < (dolly ? LEAD_RATE : STRETCH_MIN);
  const leadF = lead ? Math.max(0, Math.round(runFrames - 1 - (lastSec / LEAD_RATE) * fps)) : 0;
  const rate = lead ? LEAD_RATE : stretch ? clipRate(lastSec, runSecLast, "stretch") : clipRate(visual.clipSec, runFrames / fps, visual.fit);
  // dolly: the clip's time follows settle() over its playing frames (its speed eases in and out)
  const playFrames = Math.max(1, runFrames - 1 - leadF);
  const clipSec = stretch && dolly
    ? lastSec * settle((runF - leadF) / playFrames)
    : Math.min(lastSec, (Math.max(0, runF - leadF) / fps) * rate);
  // frame blending (dolly): the two clip frames around clipSec, mixed by how far between them it falls, so a
  // slowed clip has no repeated frames
  const srcF = clipSec * CLIP_FPS, f0 = Math.floor(srcF), blend = stretch && dolly ? srcF - f0 : 0;
  const lastF = Math.floor(lastSec * CLIP_FPS);
  const at = (n: number) => (Math.min(n, lastF) + 0.25) / CLIP_FPS * fps; // a composition frame inside clip frame n
  // the lead painting breathes (scale and depth dolly) and is back at the clip's own framing by the hand-over
  const bump = lead ? Math.sin(Math.PI * Math.min(1, runF / Math.max(1, leadF))) : 0;
  const leadCam = { scale: 1 + 0.03 * bump, center: [0.5, 0.5] as [number, number], offset: [0, 0] as [number, number], zoom: 0.06 * bump };
  // dolly: one way in toward the subject over the hold (the snap word quickens it, never reverses), then
  // eased back to full frame while the clip plays, so the clip still lands full-frame on the next painting
  let dollyP = 0, dollyDepth = 0;
  if (lead && dolly) {
    if (runF < leadF) {
      const u = runF / Math.max(1, leadF);
      const snapAt = camera?.snaps[0]?.at;
      const sLen = snapAt !== undefined ? Math.min(DOLLY_SNAP_SEC * fps, leadF - snapAt) : 0;
      dollyP = sLen > 2 ? 0.8 * easeIO(u) + 0.2 * easeIO((runF - snapAt!) / sLen) : easeIO(u);
      dollyDepth = DOLLY_DEPTH * dollyP * (1 - easeIO((u - 0.7) / 0.3));
    } else dollyP = 1 - easeIO((runF - leadF) / Math.max(1, runFrames - 1 - leadF));
  }
  const dZoom = 1 + ((dolly?.zoom ?? DOLLY_ZOOM) - 1) * dollyP;
  const half = 1 / (2 * dZoom);
  const dCenter: [number, number] = dolly
    ? [Math.min(1 - half, Math.max(half, 0.5 + (dolly.x - 0.5) * dollyP)), Math.min(1 - half, Math.max(half, 0.5 + (dolly.y - 0.5) * dollyP))]
    : [0.5, 0.5];
  const camLead = dolly ? { scale: dZoom, center: dCenter, offset: [0, 0] as [number, number], zoom: dollyDepth } : leadCam;
  // the same framing on the clip (cover fit, same aspect as the painting): its point dCenter at the frame's centre
  const clipXf = dolly ? `translate(${(0.5 - dCenter[0]) * dZoom * 100}%, ${(0.5 - dCenter[1]) * dZoom * 100}%) scale(${dZoom})` : undefined;
  const xfF = dolly ? DOLLY_XF : LEAD_XF;
  const clipIn = lead ? interpolate(runF, [leadF, leadF + xfF], [0, 1], clamp) : 1;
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
      <AbsoluteFill style={{ transform: dolly && lead ? undefined : `scale(${stretch ? 1 + (lead ? LEAD_PUSH : SNAP_PUSH) * snapPulse(runF, runFrames, camera?.snaps ?? []) : useTail ? 1 + 0.05 * Math.min(1, runF / Math.max(1, tailFrom)) : 1 + 0.035 * k})` }}>
        {/* the lead painting and the clip share this frame's scale, so the hand-over (the clip's first frame is
            the same painting) has no jump */}
        {lead && runF < leadF + xfF && (
          <AbsoluteFill style={{ filter: dolly && runF < DOLLY_SOFT_FRAMES ? `blur(${DOLLY_SOFT_PX * (1 - runF / DOLLY_SOFT_FRAMES)}px)` : undefined }}>
          <Painting visual={{ type: "painting", src: visual.lead!.src, depth: visual.lead!.depth }} theme={theme} frames={frames}
            runOffset={runOffset} runFrames={runFrames} fadeIn={0} fadeOut={0} fixedCam={camLead} />
          </AbsoluteFill>
        )}
        {(!lead || runF >= leadF) && (
          <AbsoluteFill style={{ opacity: clipIn, transform: clipXf }}>
            <Freeze frame={stretch && dolly ? at(f0) : Math.floor(clipSec * fps)}>
              <OffthreadVideo src={staticFile(visual.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </Freeze>
            {blend > 0.02 && f0 < lastF && (
              <AbsoluteFill style={{ opacity: blend }}>
                <Freeze frame={at(f0 + 1)}>
                  <OffthreadVideo src={staticFile(visual.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Freeze>
              </AbsoluteFill>
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      {tailVisual && runF >= tailFrom && (
        <AbsoluteFill style={{ opacity: tailOpacity }}>
          <Painting visual={tailVisual} theme={theme} frames={frames} runOffset={runOffset - tailFrom}
            runFrames={Math.max(2, runFrames - tailFrom)} fadeIn={0} fadeOut={0} />
        </AbsoluteFill>
      )}
      {/* same gentle vignette as the painting shader (which draws its own under a lead painting) */}
      <AbsoluteFill style={{ opacity: clipIn, background:"radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.22) 100%)" }} />
      <SceneTitle title={visual.title} caption={visual.caption} theme={theme} position={visual.textPosition} afterSec={visual.hook ? HOOK_TEXT_SEC : 0} />
    </AbsoluteFill>
  );
};
