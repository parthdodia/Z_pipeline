// Background music level over time: the approved level (audio.musicVolume) under speech, a
// little higher in the longer pauses (audio.musicGapVolume), with smooth ramps so it never pumps.
// Speech = caption word times (merged across short gaps) plus the intro/outro clip scenes, which
// carry voice but no captions.
import { sceneFrames, type Storyboard } from "./types";

const MIN_GAP = 0.9; // seconds of silence before the music may rise; sentence gaps are ~0.6-0.7 s
const UP = 0.4; // seconds to rise after speech ends
const DOWN = 0.25; // seconds to fall back before speech starts
const PRE = 0.1; // already back down this long before the next word
const DEFAULT_LIFT = 1.6; // gap level = musicVolume x 1.6 (about +4 dB) unless the storyboard says otherwise

export type Span = [number, number];

export function speechSpans(sb: Storyboard, fps: number): Span[] {
  const spans: Span[] = (sb.captions ?? []).map((w) => [w.start, w.end] as Span);
  let t = 0;
  for (const s of sb.scenes) {
    const len = sceneFrames(s, fps) / fps;
    if (s.clip) spans.push([t, t + len]);
    t += len;
  }
  spans.sort((a, b) => a[0] - b[0]);
  const merged: Span[] = [];
  for (const s of spans) {
    const last = merged[merged.length - 1];
    if (last && s[0] - last[1] < MIN_GAP) last[1] = Math.max(last[1], s[1]);
    else merged.push([s[0], s[1]]);
  }
  return merged;
}

export function musicLevels(sb: Storyboard) {
  const base = sb.audio?.musicVolume ?? 0.08;
  const gap = Math.min(1, sb.audio?.musicGapVolume ?? base * DEFAULT_LIFT);
  return { base, gap };
}

/** Music volume at time t (seconds), before the start/end fades. */
export function musicLevelAt(t: number, spans: Span[], base: number, gap: number): number {
  if (gap <= base || spans.length === 0) return base;
  let prevEnd = -Infinity;
  let nextStart = Infinity;
  for (const [a, b] of spans) {
    if (t >= a - PRE && t <= b) return base;
    if (b < t) prevEnd = b;
    else if (a > t) { nextStart = a; break; }
  }
  const lift = Math.max(0, Math.min(1, (t - prevEnd) / UP, (nextStart - PRE - t) / DOWN));
  return base + (gap - base) * lift;
}
