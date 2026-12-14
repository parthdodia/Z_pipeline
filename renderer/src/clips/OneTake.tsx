// The seam-aligned one take (owner, 2026-12-14; docs/prd-gods-doomsday-camera-style.md R20a). Each one-take clip turns into the next painting at a
// known moment (`seam`, seconds into the clip). The whole video is drawn as one track in which every clip is
// slid so its seam lands on the first frame of the next scene's narration: the words and the picture change
// together. Each scene then shows the end of the previous clip arriving on its painting, a dolly hold on that
// painting (a slow push toward lead.dolly with depth parallax), and its own clip's action, which carries across
// the boundary into the next scene. The last clip's end wraps to the start of the video (the loop).
// Used only when every scene is a clip with endSrc, lead (src, depth, dolly) and seam; otherwise Video.tsx keeps
// its per-scene clips.
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneFrames, type Storyboard, type Theme } from "../types";
import { Painting, type Camera } from "../paintings/Painting";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Clip speed: 0.9x by default (a little more footage per scene), up to 1.2x where a scene is too short. */
const BASE_RATE = 0.9, MAX_RATE = 1.2;
/** The dolly: zoom at the end of a full hold, its depth parallax, the hold length that gets the full push. */
const ZOOM = 1.14, DEPTH = 0.1, FULL_HOLD_SEC = 3;
/** Clip frames per second (PixVerse), the clip's fade in over the hold, its dissolve into the next painting. */
const CLIP_FPS = 24, XF_IN = 10, XF_OUT = 15;
/** The painting starts as soft as the clip that landed on it and sharpens. */
const SOFT_PX = 1.2, SOFT_FRAMES = 20;
const easeIO = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

type Item = {
  src: string; lead: string; depth?: string; dolly: { x: number; y: number; zoom?: number };
  len: number; seam: number; rate: number;
  /** clip start and end (composition frames; the last clip's end runs past the video's end and wraps) */
  S: number; E: number;
  /** the hold on this scene's painting, before the clip: from the previous clip's end to this clip's start */
  H0: number; H1: number; amp: number;
};

export const oneTakeSchedule = (sb: Storyboard, fps: number): Item[] | null => {
  const sc = sb.scenes;
  if (!sc.length) return null;
  const ok = sc.every((s) => {
    const v = s.visual;
    return v?.type === "clip" && !!v.src && !!v.clipSec && !!v.endSrc && !!v.lead?.dolly && typeof v.seam === "number";
  });
  if (!ok) return null;
  const T: number[] = [0];
  sc.forEach((s) => T.push(T[T.length - 1] + sceneFrames(s, fps)));
  const total = T[sc.length];
  const n = sc.length;
  const base = sc.map((s) => {
    const v = s.visual as Extract<NonNullable<typeof s.visual>, { type: "clip" }>;
    const len = Math.max(0.5, (v.clipSec ?? 5) - 0.06);
    return { v, len, seam: Math.min(len - 0.2, Math.max(0.2, v.seam!)) };
  });
  // speeds: scene k shows the tail of clip k-1 and the head of clip k; speed both up when they do not fit
  const rate = base.map(() => BASE_RATE);
  for (let pass = 0; pass < 3; pass++) {
    for (let k = 0; k < n; k++) {
      const p = (k + n - 1) % n;
      const need = ((base[p].len - base[p].seam) / rate[p] + base[k].seam / rate[k]) * fps;
      const avail = T[k + 1] - T[k];
      if (need > avail) {
        const f = need / avail;
        rate[p] = Math.min(MAX_RATE, rate[p] * f);
        rate[k] = Math.min(MAX_RATE, rate[k] * f);
      }
    }
  }
  const items: Item[] = base.map(({ v, len, seam }, k) => {
    const S = T[k + 1] - (seam / rate[k]) * fps;
    return {
      src: v.src!, lead: v.lead!.src, depth: v.lead!.depth, dolly: v.lead!.dolly!,
      len, seam, rate: rate[k], S, E: S + (len / rate[k]) * fps, H0: 0, H1: 0, amp: 0,
    };
  });
  items.forEach((it, k) => {
    const prev = items[(k + n - 1) % n];
    it.H0 = k === 0 ? prev.E - total : prev.E;
    it.H1 = it.S;
    it.amp = Math.min(1, Math.max(0, it.H1 - it.H0) / (FULL_HOLD_SEC * fps));
  });
  return items;
};

/** Frame k's camera: pushed toward the dolly point by p (0 = full frame). */
const framing = (it: Item, p: number) => {
  const z = 1 + ((it.dolly.zoom ?? ZOOM) - 1) * p;
  const half = 1 / (2 * z);
  const c: [number, number] = [
    Math.min(1 - half, Math.max(half, 0.5 + (it.dolly.x - 0.5) * p)),
    Math.min(1 - half, Math.max(half, 0.5 + (it.dolly.y - 0.5) * p)),
  ];
  return { z, c };
};

const ClipLayer = ({ it, t, opacity, p }: { it: Item; t: number; opacity: number; p: number }) => {
  const { fps } = useVideoConfig();
  const srcF = Math.min(it.len, Math.max(0, t)) * CLIP_FPS, f0 = Math.floor(srcF), blend = srcF - f0;
  const lastF = Math.floor(it.len * CLIP_FPS);
  const at = (k: number) => ((Math.min(k, lastF) + 0.25) / CLIP_FPS) * fps;
  const { z, c } = framing(it, p);
  const xf = `translate(${(0.5 - c[0]) * z * 100}%, ${(0.5 - c[1]) * z * 100}%) scale(${z})`;
  const video = <OffthreadVideo src={staticFile(it.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ transform: xf }}>
        <Freeze frame={at(f0)}>{video}</Freeze>
        {blend > 0.02 && f0 < lastF && (
          <AbsoluteFill style={{ opacity: blend }}>
            <Freeze frame={at(f0 + 1)}>{video}</Freeze>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      {/* the painting shader's own gentle vignette, for the clip */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.22) 100%)" }} />
    </AbsoluteFill>
  );
};

export const OneTakeTrack = ({ items, theme }: { items: Item[]; theme: Theme }) => {
  const f = useCurrentFrame();
  const { durationInFrames: total, fps } = useVideoConfig();
  const n = items.length;
  const layers: React.ReactNode[] = [];

  // the hold painting (at most one is on: the holds do not overlap)
  items.forEach((it, k) => {
    // drawn under every hand-over, even with no hold, so a dissolve never shows the background
    for (const shift of [0, total]) {
    const g = f + shift;
    if (g < it.H0 - XF_OUT || g > Math.max(it.H0, it.H1) + XF_IN) continue;
    const u = it.H1 > it.H0 ? (g - it.H0) / (it.H1 - it.H0) : 0;
    const p = it.amp * easeIO(u);
    const { z, c } = framing(it, p);
    const cam: Camera = { scale: z, center: c, offset: [0, 0], zoom: DEPTH * p * (1 - easeIO((u - 0.7) / 0.3)) };
    const soft = g - it.H0 < SOFT_FRAMES ? SOFT_PX * (1 - Math.max(0, g - it.H0) / SOFT_FRAMES) : 0;
    layers.push(
      <AbsoluteFill key={`hold-${k}-${shift}`} style={{ filter: soft > 0 ? `blur(${soft}px)` : undefined }}>
        <Painting visual={{ type: "painting", src: it.lead, depth: it.depth }} theme={theme} frames={total}
          runOffset={0} runFrames={total} fadeIn={0} fadeOut={0} fixedCam={cam} />
      </AbsoluteFill>,
    );
    }
  });

  // the clips: each one fades in over its hold and dissolves into the next hold; where two clips meet without
  // a hold (a short scene) the later one cross-fades over the earlier
  items.forEach((it, k) => {
    for (const shift of [0, total]) {
      const g = f + shift; // the last clip's end is drawn again at the start of the video (the loop)
      if (g < it.S || g > it.E) continue;
      const t = ((g - it.S) / fps) * it.rate;
      // over the painting: in as the hold ends, out into the next hold (both dissolves happen even without a hold)
      const fadeIn = interpolate(g, [it.S, it.S + XF_IN], [0, 1], clamp);
      const fadeOut = interpolate(g, [it.E - XF_OUT, it.E], [1, 0], clamp);
      // the push from the hold eases back to full frame by the seam
      const p = it.amp * (1 - easeIO((g - it.S) / Math.max(1, (it.seam / it.rate) * fps)));
      layers.push(<ClipLayer key={`clip-${k}-${shift}`} it={it} t={t} opacity={Math.min(fadeIn, fadeOut)} p={p} />);
    }
  });

  return <AbsoluteFill style={{ backgroundColor: theme.background, overflow: "hidden" }}>{layers}</AbsoluteFill>;
};
