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
/** Camera-led takes (owner, 2026-12-16): the second part of a take slows down to this rather than stopping on
 * its painting in the middle of the take. */
const MIN_TAKE_RATE = 0.7;
/** The dolly: zoom at the end of a full hold, its depth parallax, the hold length that gets the full push. */
const ZOOM = 1.14, DEPTH = 0.1, FULL_HOLD_SEC = 3;
/** Clip frames per second (PixVerse and Vivix), the clip's fade in over the hold, its dissolve into the next painting. */
const CLIP_FPS = 24, XF_IN = 10, XF_OUT = 15;
/** The painting starts as soft as the clip that landed on it and sharpens. */
const SOFT_PX = 1.2, SOFT_FRAMES = 20;
const easeIO = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

type Item = {
  src: string; lead: string; depth?: string; dolly: { x: number; y: number; zoom?: number };
  /** from: seconds into the file where this scene's part starts (camera-led takes); len and seam count from it */
  from: number; len: number; seam: number; rate: number;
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
    // a take's part (owner, 2026-12-16): only the footage from `from` to `to`; the seam stays a time in the file
    const from = Math.max(0, v.from ?? 0);
    const end = Math.min(v.to ?? v.clipSec ?? 5, (v.clipSec ?? 5) - 0.06);
    const len = Math.max(0.5, end - from);
    return { v, from, len, seam: Math.min(len - 0.2, Math.max(0.2, v.seam! - from)) };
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
  // the second part of a take (from > 0) carries on from the first: slow it (down to 0.7x) rather than hold its
  // painting in the middle of the take
  for (let k = 0; k < n; k++) {
    if (base[k].from <= 0) continue;
    const p = (k + n - 1) % n;
    const avail = (T[k + 1] - T[k]) / fps - (base[p].len - base[p].seam) / rate[p];
    if (avail > base[k].seam / rate[k]) rate[k] = Math.max(MIN_TAKE_RATE, base[k].seam / avail);
  }
  const items: Item[] = base.map(({ v, from, len, seam }, k) => {
    const S = T[k + 1] - (seam / rate[k]) * fps;
    return {
      src: v.src!, lead: v.lead!.src, depth: v.lead!.depth, dolly: v.lead!.dolly!,
      from, len, seam, rate: rate[k], S, E: S + (len / rate[k]) * fps, H0: 0, H1: 0, amp: 0,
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

const ClipLayer = ({ it, t, opacity, p, bright = 1 }: { it: Item; t: number; opacity: number; p: number; bright?: number }) => {
  const { fps } = useVideoConfig();
  const srcF = (it.from + Math.min(it.len, Math.max(0, t))) * CLIP_FPS, f0 = Math.floor(srcF), blend = srcF - f0;
  const lastF = Math.floor((it.from + it.len) * CLIP_FPS);
  const at = (k: number) => ((Math.min(k, lastF) + 0.25) / CLIP_FPS) * fps;
  const { z, c } = framing(it, p);
  const xf = `translate(${(0.5 - c[0]) * z * 100}%, ${(0.5 - c[1]) * z * 100}%) scale(${z})`;
  const video = <OffthreadVideo src={staticFile(it.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <AbsoluteFill style={{ opacity, filter: Math.abs(bright - 1) > 0.002 ? `brightness(${bright.toFixed(3)})` : undefined }}>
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

// ---------------------------------------------------------------------------------------------------------------
// Continuous takes (owner, 2026-12-17). A camera-led take (one file over two scenes) plays straight through its
// scenes: no split into parts, no still-painting hold, no dissolve. Its speed eases (a monotone curve through the
// scene boundaries) so the moment it turns into its second painting (the first scene's `seam`) lands on the next
// scene's first word, and it is cut into the next take at the frame where the two match (the last scene's `seam`,
// with the next take starting at its first scene's `from`): scripts/art/match_takes.py finds those frames. Since
// 2026-12-17 (owner) the cut sits at the take's bridge peak and the next take fades in over it for its first scene's
// `blend` seconds (match_takes writes 0.5) while this one keeps playing under it: a superimposed hand-over.
// Used when two scenes in a row share a clip file; videos with a clip per painting keep the OneTakeTrack above.

/** A cut between takes with no `blend` of its own fades over this many seconds (owner, 2026-12-21: 4 frames popped
 * when the joins were not re-timed; docs/seamless-joins.md). Also the threshold for the loop's fade-in. */
const CUT_BLEND_SEC = 0.5;
/** After the fade the incoming take's brightness (`tone`) keeps easing to its own for this long. */
const TONE_TAIL_SEC = 0.5;

type Take = {
  src: string; clipSec: number;
  /** knots: composition frames (the take's scene boundaries) and the file times shown there */
  xs: number[]; ys: number[]; ms: number[];
  /** frames this take fades in over the one before (its first scene's `blend`, default CUT_BLEND_SEC; 0 at a hard cut) */
  blendF: number;
  /** its brightness at the start of the fade (first scene's `tone`), easing to 1; 1 when unset */
  tone: number;
  /** it follows a quick transition (its fade, if any, is over the transition, not the take before) */
  afterTr?: boolean;
};

/** Fritsch-Carlson slopes: a monotone cubic through the knots (smooth speed, never running backwards). */
const monotoneSlopes = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = xs.slice(0, -1).map((x, k) => (ys[k + 1] - ys[k]) / (xs[k + 1] - x));
  if (n === 2) return [d[0], d[0]];
  const m = xs.map((_, k) => (k === 0 ? d[0] : k === n - 1 ? d[n - 2] : d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2));
  for (let k = 0; k < n - 1; k++) {
    if (d[k] === 0) { m[k] = 0; m[k + 1] = 0; continue; }
    const a = m[k] / d[k], b = m[k + 1] / d[k], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[k] = t * a * d[k]; m[k + 1] = t * b * d[k]; }
  }
  return m;
};

const fileTime = (tk: Take, g: number) => {
  const { xs, ys, ms } = tk, n = xs.length;
  if (g <= xs[0]) return ys[0] + ms[0] * (g - xs[0]);
  if (g >= xs[n - 1]) return ys[n - 1] + ms[n - 1] * (g - xs[n - 1]);
  let k = 0;
  while (g > xs[k + 1]) k++;
  const h = xs[k + 1] - xs[k], t = (g - xs[k]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * ms[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * ms[k + 1];
};

/** Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): the frames each one plays over, from the
 * voiced storyboard's `transitions` (the last `sec` of its `after` scene, the pause make_voice.py added). */
export type TransitionItem = { S: number; E: number; src?: string; clipSec: number; rate: number; next: number; fadeF: number };
/** Part L (owner, 2026-12-22: "superimpose the clips"): in a clip chain a transition fades in over the end of the clip
 * before it and the next clip fades in over the transition's end, so nothing stops at a join. */
export const CHAIN_FADE_SEC = 0.4;

/** A transition that fades in over the clip before it and under the clip after it: every one in a clip chain (part L),
 * and between takes every one over the words (owner, 2026-12-24; docs/prd-takes-first-joins.md part B). A pause
 * between takes cuts in and out as before (eklavya-thumb). */
const superimposed = (sb: Storyboard, t?: { mode?: string }) => !!sb.clipChain || t?.mode === "over";

const transitionFrames = (sb: Storyboard, fps: number) => {
  const m = new Map<string, number>();
  for (const t of sb.transitions ?? []) if (t.after && t.sec > 0) m.set(t.after, Math.round(t.sec * fps));
  // never after the last scene: the loop stays continuous
  const last = sb.scenes.at(-1)?.id;
  if (last) m.delete(last);
  return m;
};

export const transitionSchedule = (sb: Storyboard, fps: number): TransitionItem[] => {
  const tf = transitionFrames(sb, fps);
  if (!tf.size) return [];
  const out: TransitionItem[] = [];
  let at = 0;
  sb.scenes.forEach((s, k) => {
    at += sceneFrames(s, fps);
    const len = tf.get(s.id);
    if (!len) return;
    const t = sb.transitions!.find((x) => x.after === s.id)!;
    // takes first (owner, 2026-12-24; docs/prd-takes-first-joins.md parts B, C3): a transition over the words is
    // superimposed between takes as in a chain; it plays only to where it comes to rest (`until`), never its settled tail
    const clipSec = Math.max(0.5, Math.min(t.clipSec ?? 5, typeof t.until === "number" && t.until > 0.5 ? t.until : Infinity));
    out.push({ S: at - len, E: at, src: t.src, clipSec, rate: t.rate ?? 2, next: k + 1, fadeF: superimposed(sb, t) ? Math.round(CHAIN_FADE_SEC * fps) : 0 });
  });
  return out;
};

export const takeSchedule = (sb: Storyboard, fps: number): Take[] | null => {
  const sc = sb.scenes;
  if (sc.length < 2) return null;
  const clip = (s: (typeof sc)[number]) => (s.visual?.type === "clip" ? s.visual : null);
  if (!sc.every((s) => { const v = clip(s); return !!v?.src && !!v.clipSec && typeof v.seam === "number"; })) return null;
  // part L (owner, 2026-12-22): a clip chain has one clip per painting, so no clip need span two scenes
  if (!sb.clipChain && !sc.some((s, k) => k > 0 && clip(s)!.src === clip(sc[k - 1])!.src)) return null;
  const T: number[] = [0];
  sc.forEach((s) => T.push(T[T.length - 1] + sceneFrames(s, fps)));
  // a scene followed by a quick transition: its take ends where its narration ends (the transition plays the rest)
  const tf = transitionFrames(sb, fps);
  const endOf = (k: number) => T[k + 1] - (tf.get(sc[k].id) ?? 0);
  const takes: Take[] = [];
  sc.forEach((s, k) => {
    const v = clip(s)!;
    const cur = takes.at(-1);
    if (cur && k > 0 && clip(sc[k - 1])!.src === v.src) {
      cur.xs.push(endOf(k)); cur.ys.push(v.seam!);
    } else {
      // a hard cut (owner, 2026-12-19; niche format.hardCuts): the take switches in on its scene's first frame, no fade;
      // after a quick transition (owner, 2026-12-21) the same: the transition landed on this take's first frame
      const afterTransition = k > 0 && tf.has(sc[k - 1].id);
      // part L: in a clip chain the clip after a transition starts early and fades in over the transition's end
      // (and between takes after a transition over the words: owner, 2026-12-24, takes first part B)
      const prevTr = afterTransition ? sb.transitions?.find((x) => x.after === sc[k - 1].id) : undefined;
      const chainF = afterTransition && superimposed(sb, prevTr) ? Math.round(CHAIN_FADE_SEC * fps) : 0;
      const blendF = chainF || ((v.cut || afterTransition) && k > 0 ? 0 : Math.max(1, Math.round((typeof v.blend === "number" ? v.blend : CUT_BLEND_SEC) * fps)));
      const tone = typeof v.tone === "number" && !v.cut && !afterTransition ? Math.min(1.6, Math.max(0.6, v.tone)) : 1;
      takes.push({ src: v.src!, clipSec: v.clipSec!, xs: [T[k] - chainF, endOf(k)], ys: [Math.max(0, v.from ?? 0), v.seam!], ms: [], blendF, tone, afterTr: afterTransition });
    }
  });
  takes.forEach((tk) => { tk.ms = monotoneSlopes(tk.xs, tk.ys); });
  return takes;
};

export const TakeTrack = ({ takes, theme, transitions = [] }: { takes: Take[]; theme: Theme; transitions?: TransitionItem[] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layers: React.ReactNode[] = [];
  // quick transitions (owner, 2026-12-21): played at their rate, landing on the next take's first frame; a transition
  // with no clip yet shows the next take's first frame (a placeholder). In a clip chain (part L, owner 2026-12-22) each
  // fades in over the end of the clip before it (fadeF) and is stretched to run until the next clip has faded in over
  // its end, so nothing stops at a join; elsewhere (fadeF 0) it cuts in and out as before.
  const trLayer = (tr: TransitionItem) => {
    const from = tr.S - tr.fadeF;
    if (f < from || f >= tr.E) return null;
    const opacity = tr.fadeF ? interpolate(f, [from, tr.S], [0, 1], clamp) : 1;
    if (tr.src) {
      const rate = tr.fadeF ? (tr.clipSec - 0.06) / ((tr.E - from) / fps) : tr.rate;
      const t = Math.min(tr.clipSec - 0.06, ((f - from) / fps) * rate);
      const it: Item = { src: tr.src, lead: "", dolly: { x: 0.5, y: 0.5 }, from: 0, len: tr.clipSec - 0.06, seam: 0, rate: 1, S: from, E: tr.E, H0: 0, H1: 0, amp: 0 };
      return <ClipLayer key={`tr-${tr.S}`} it={it} t={t} opacity={opacity} p={0} />;
    }
    const nx = takes.find((tk) => tk.afterTr && tk.xs[0] <= tr.E && tk.xs[0] >= tr.S);
    if (!nx) return null;
    const it: Item = { src: nx.src, lead: "", dolly: { x: 0.5, y: 0.5 }, from: 0, len: nx.clipSec - 0.06, seam: 0, rate: 1, S: from, E: tr.E, H0: 0, H1: 0, amp: 0 };
    return <ClipLayer key={`tr-${tr.S}`} it={it} t={nx.ys[0]} opacity={opacity} p={0} />;
  };
  takes.forEach((tk, k) => {
    const start = tk.xs[0], end = tk.xs[tk.xs.length - 1];
    // drawn over its own scenes, and on under the next take for the blend (not past the video's end: the loop
    // replays from frame 0, which shows the first take alone)
    // a take followed by a transition is drawn only to its end: the transition covers it from there
    const trAfter = transitions.find((tr) => tr.S === end);
    const until = k === takes.length - 1 || trAfter ? end : end + takes[k + 1].blendF;
    const trLayerAfter = trAfter ? trLayer(trAfter) : null;
    if (f < start || f >= until) { if (trLayerAfter) layers.push(trLayerAfter); return; }
    const t = Math.min(tk.clipSec - 0.06, Math.max(0, fileTime(tk, f)));
    const opacity = k === 0 || tk.blendF === 0 ? 1 : interpolate(f, [start, start + tk.blendF], [0, 1], clamp);
    // the brightness match (owner, 2026-12-21): the incoming take starts at the outgoing landing's brightness and
    // eases to its own over the fade and half a second more (take 1 at frame 0 is always at its own)
    const tailF = Math.round(TONE_TAIL_SEC * fps);
    const bright = k === 0 || tk.tone === 1 ? 1 : interpolate(f, [start, start + tk.blendF + tailF], [tk.tone, 1], { ...clamp, easing: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x) });
    const it: Item = { src: tk.src, lead: "", dolly: { x: 0.5, y: 0.5 }, from: 0, len: tk.clipSec - 0.06, seam: 0, rate: 1, S: start, E: end, H0: 0, H1: 0, amp: 0 };
    // takes are visited in order, so the outgoing take is drawn under the incoming one, and a transition between them
    // is drawn above the take before it and below the take after it
    layers.push(<ClipLayer key={`take-${k}`} it={it} t={t} opacity={opacity} p={0} bright={bright} />);
    if (trLayerAfter) layers.push(trLayerAfter);
  });
  // the loop (owner, 2026-12-17): take 1's opening frame fades in over the last take's final `blend` (take 1's first
  // scene), so the video's last frame is its first and the replay from frame 0 is seamless
  const first = takes[0], last = takes[takes.length - 1];
  const videoEnd = last.xs[last.xs.length - 1];
  if (takes.length > 1 && first.blendF > 4 && f >= videoEnd - first.blendF && f < videoEnd) {
    const it: Item = { src: first.src, lead: "", dolly: { x: 0.5, y: 0.5 }, from: 0, len: first.clipSec - 0.06, seam: 0, rate: 1, S: first.xs[0], E: videoEnd, H0: 0, H1: 0, amp: 0 };
    const opacity = interpolate(f, [videoEnd - first.blendF, videoEnd - 1], [0, 1], clamp);
    // the loop's brightness match ends at take 1's own brightness on the last frame, which is frame 0's
    const bright = first.tone === 1 ? 1 : interpolate(f, [videoEnd - first.blendF, videoEnd - 1], [first.tone, 1], clamp);
    layers.push(<ClipLayer key="loop-in" it={it} t={first.ys[0]} opacity={opacity} p={0} bright={bright} />);
  }
  return <AbsoluteFill style={{ backgroundColor: theme.background, overflow: "hidden" }}>{layers}</AbsoluteFill>;
};
