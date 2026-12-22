// One-take camera (format.camera "one-take"; owner, 2026-12-12; docs/prd-gods-doomsday-camera-style.md).
// The camera holds, makes one fast move on a narration word (a "snap"), and holds again. Video.tsx turns each
// scene's snap and punch words into frames inside the run of scenes that share a picture; Painting.tsx and
// Clip.tsx read them through these helpers. Pure functions of the frame number, so renders stay repeatable.
import { sceneFrames, type Motion, type Punch, type Snap, type Storyboard } from "./types";

/** A fast move inside a run: starts `at` frames into the run and takes `len` frames. */
export type RunSnap = { at: number; len: number; motion?: Motion };
/** The punch-in inside a run: a hard cut at `at` frames into the run. */
export type RunPunch = { at: number; focus: { x: number; y: number }; zoom: number };
export type RunCamera = { snaps: RunSnap[]; punch: RunPunch | null };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));

/** Share of the camera's travel spent drifting between snaps (the "hold" is not frozen, just slow). */
const DRIFT = 0.2;
/** A snap with no word lands this far into its scene (owner's open question 1; PRD default). */
const DEFAULT_SNAP_SEC = 1;
const DEFAULT_SNAP_LEN = 0.6;
const DEFAULT_ZOOM = 1.6;

/**
 * Camera progress 0..1 over a run with snaps: a slow linear drift plus, for each snap, an equal share of
 * the travel taken fast (ease-out) over the snap's length. Without snaps: null (the caller keeps its own move).
 */
export function snapProgress(runF: number, runFrames: number, snaps: RunSnap[]): number | null {
  if (!snaps.length) return null;
  const drift = DRIFT * (runFrames > 1 ? clamp01(runF / (runFrames - 1)) : 0);
  const share = (1 - DRIFT) / snaps.length;
  return drift + snaps.reduce((k, s) => k + share * easeOut((runF - s.at) / Math.max(1, s.len)), 0);
}

/**
 * A push that rises fast on each snap and relaxes back to 0 before the next snap and by the end of the run,
 * for clips: a one-take clip must end at its natural framing so it meets the next clip without a jump.
 */
export function snapPulse(runF: number, runFrames: number, snaps: RunSnap[]): number {
  const sorted = [...snaps].sort((a, b) => a.at - b.at);
  for (let i = sorted.length - 1; i >= 0; i--) {
    const s = sorted[i];
    if (runF < s.at) continue;
    const end = Math.max(s.at + s.len + 1, (sorted[i + 1]?.at ?? runFrames) - 1);
    const rise = easeOut((runF - s.at) / Math.max(1, s.len));
    const fall = easeInOut((runF - s.at - s.len) / Math.max(1, end - s.at - s.len));
    return rise * (1 - fall);
  }
  return 0;
}

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/** Seconds after the scene's start where `word` is first spoken (captions), or null if it is not found. */
export function wordAt(sb: Storyboard, word: string, start: number, end: number): number | null {
  const want = norm(word);
  const w = (sb.captions ?? []).find((c) => c.start >= start - 0.05 && c.start < end && norm(c.text) === want);
  return w ? Math.max(0, w.start - start) : null;
}

/**
 * Snaps and the punch for every scene, gathered per run (consecutive scenes with the same picture share them).
 * runStart[i] is the index of scene i's run's first scene (or -1 when scene i is not in a run).
 */
export function runCameras(sb: Storyboard, fps: number, runStart: number[]): (RunCamera | null)[] {
  const starts: number[] = [];
  let t = 0;
  for (const s of sb.scenes) { starts.push(t); t += sceneFrames(s, fps); }
  const byRun = new Map<number, RunCamera>();
  sb.scenes.forEach((scene, i) => {
    const r = runStart[i];
    if (r < 0) return;
    const cam = byRun.get(r) ?? { snaps: [], punch: null };
    byRun.set(r, cam);
    const v = scene.visual as { snap?: Snap; punch?: Punch } | undefined;
    const frames = sceneFrames(scene, fps);
    const startSec = starts[i] / fps, endSec = (starts[i] + frames) / fps;
    const inRun = starts[i] - starts[r];
    const at = (word: string | undefined, fallback: number) => {
      const sec = word ? wordAt(sb, word, startSec, endSec) ?? fallback : fallback;
      return inRun + Math.min(frames - 1, Math.round(sec * fps));
    };
    if (v?.snap) cam.snaps.push({ at: at(v.snap.word, DEFAULT_SNAP_SEC), len: Math.round((v.snap.sec ?? DEFAULT_SNAP_LEN) * fps), motion: v.snap.motion });
    if (v?.punch && !cam.punch) cam.punch = { at: at(v.punch.word, 0), focus: v.punch.focus, zoom: v.punch.zoom ?? DEFAULT_ZOOM };
  });
  return sb.scenes.map((_, i) => (runStart[i] < 0 ? null : byRun.get(runStart[i]) ?? null));
}
