// Small maths + timing helpers for the shadow-theatre short.
import data from "./audio-data.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeOutBack = (t: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
/** 0 before a, 1 after b, eased in between. */
export const ramp = (t: number, a: number, b: number, ease = easeInOut) => ease(clamp((t - a) / (b - a)));
/** 0 -> 1 -> 0 window. */
export const pulse = (t: number, a: number, b: number, fade = 0.3) =>
  Math.min(ramp(t, a, a + fade), 1 - ramp(t, b - fade, b));

/** Smooth value noise, deterministic. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const noise = (x: number, seed = 0) => {
  const i = Math.floor(x), f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), u) * 2 - 1;
};
export const rand = (i: number, seed = 0) => hash(i * 13.37 + seed * 7.1);

// ---------- audio-derived timing ----------
type Word = { text: string; start: number; end: number };
type Pause = { start: number; end: number };

export const DURATION: number = data.durationSec;
export const ENVELOPE: number[] = data.envelope;
const PAUSES: Pause[] = data.pauses;

// Whisper misspells a few names it heard; captions show the correct spelling.
const SPELLING: Record<string, string> = { "Ceda,": "Sita,", "Ceda.": "Sita.", "chalice,": "Chalisa,", "40": "forty" };

/** Whisper words, with zero-length words repaired (start moved to the end of the preceding pause). */
export const WORDS: Word[] = (data.words as Word[]).map((w, i, all) => {
  let start = w.start;
  if (w.end - w.start < 0.05 && i > 0) {
    const prevEnd = all[i - 1].end;
    const gap = PAUSES.find((p) => p.start >= prevEnd - 0.05 && p.end <= w.end + 0.05);
    start = gap ? gap.end : prevEnd;
  }
  return { text: SPELLING[w.text] ?? w.text, start, end: Math.max(w.end, start + 0.12) };
});

/** Start time (s) of the n-th occurrence of a word (punctuation ignored). */
export const at = (word: string, n = 0) => {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
  const hits = WORDS.filter((w) => clean(w.text) === clean(word));
  if (!hits[n]) throw new Error(`cue word not found: ${word} #${n}`);
  return hits[n].start;
};
export const endOf = (word: string, n = 0) => {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
  return WORDS.filter((w) => clean(w.text) === clean(word))[n].end;
};

/** Voice loudness 0..1 at time t. */
export const voice = (t: number) => {
  const i = Math.floor(t * FPS);
  return ENVELOPE[Math.max(0, Math.min(ENVELOPE.length - 1, i))] ?? 0;
};

// ---------- beats: one per story moment, cut in the middle of the pause before its first word ----------
const clean = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
const BEAT_FIRST_WORDS = ["hanuman", "in", "when", "asked", "a", "that", "his", "today", "the"];
const beatStartIdx: number[] = [];
BEAT_FIRST_WORDS.forEach((w, b) => {
  const from = b === 0 ? 0 : beatStartIdx[b - 1] + 1;
  // the beat's first word must also start a sentence
  const i = WORDS.findIndex((x, k) => k >= from && clean(x.text) === w && (k === 0 || /[.]$/.test(WORDS[k - 1].text)));
  if (i < 0) throw new Error(`beat start not found: ${w}`);
  beatStartIdx.push(i);
});
const cut = (b: number) => (b === 0 ? 0 : (WORDS[beatStartIdx[b] - 1].end + WORDS[beatStartIdx[b]].start) / 2);
export const BEATS = beatStartIdx.map((_, b) => ({ start: cut(b), end: b + 1 < beatStartIdx.length ? cut(b + 1) : DURATION }));

// ---------- 2D affine matrices (SVG order a b c d e f) ----------
export type M = [number, number, number, number, number, number];
export const I: M = [1, 0, 0, 1, 0, 0];
export const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
export const T = (x: number, y: number): M => [1, 0, 0, 1, x, y];
export const R = (deg: number): M => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [c, s, -s, c, 0, 0];
};
export const S = (sx: number, sy = sx): M => [sx, 0, 0, sy, 0, 0];
export const chain = (...ms: M[]) => ms.reduce((acc, m) => mul(acc, m), I);
export const apply = (m: M, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
export const css = (m: M) => `matrix(${m.map((v) => +v.toFixed(4)).join(",")})`;
