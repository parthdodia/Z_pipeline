// Insert crops (owner, 2026-12-19; docs/prd-mahabharata-niche.md section C; niche config format.inserts).
// A short close-up of an eye, a hand or an object, cut from an approved painting (no new art), shown over the take
// from its word for `sec` seconds, then cut back: the take keeps playing underneath, so its timing never moves.
// Drawn as a painting (paintings/Painting.tsx) with a fixed camera: framed on `focus` at `zoom`, pushing in about 4%
// with depth parallax when the painting has a depth map. Pure functions of the frame number.
import { Sequence, useCurrentFrame } from "remotion";
import { sceneFrames, type Insert, type Storyboard, type Theme } from "../types";
import { wordAt } from "../camera";
import { Painting, type Camera, type PaintingVisual } from "../paintings/Painting";

export type InsertItem = { key: string; at: number; len: number; src: string; depth?: string; focus: { x: number; y: number }; zoom: number };

const DEFAULT_ZOOM = 2.2;
const DEFAULT_SEC = 1;
/** An insert never runs into the last few frames of its scene (the seam, a cut or the loop's fade are there). */
const END_MARGIN_SEC = 0.3;

type Pic = { src?: string; depth?: string; lead?: { src: string; depth?: string }; plan?: { id: string }; insert?: Insert };

/** The painting file and depth map a plan id's scenes show (a clip's lead, else the painting itself). */
const paintingOf = (sb: Storyboard, id: string | undefined, own: Pic): { src: string; depth?: string } | null => {
  const pick = (v: Pic) => (v.lead?.src ? { src: v.lead.src, depth: v.lead.depth } : v.src && /\.(png|jpe?g|webp)$/i.test(v.src) ? { src: v.src, depth: v.depth } : null);
  if (!id || id === own.plan?.id) return pick(own);
  for (const s of sb.scenes) {
    const v = s.visual as Pic | undefined;
    if (v?.plan?.id === id) { const p = pick(v); if (p) return p; }
  }
  return null;
};

/** Every scene's insert, placed on the video's timeline (frames). Scenes without one, or whose word or painting is
 * not found, add nothing. */
export function insertSchedule(sb: Storyboard, fps: number): InsertItem[] {
  const out: InsertItem[] = [];
  let start = 0;
  for (const s of sb.scenes) {
    const frames = sceneFrames(s, fps);
    const v = s.visual as Pic | undefined;
    const ins = v?.insert;
    if (ins && v) {
      const pic = paintingOf(sb, ins.painting, v);
      const sec = wordAt(sb, ins.word, start / fps, (start + frames) / fps);
      if (pic && sec !== null) {
        const at = start + Math.round(sec * fps);
        const end = Math.min(at + Math.round((ins.sec ?? DEFAULT_SEC) * fps), start + frames - Math.round(END_MARGIN_SEC * fps));
        if (end - at >= Math.round(0.3 * fps)) out.push({ key: `insert-${s.id}`, at, len: end - at, ...pic, focus: ins.focus, zoom: ins.zoom ?? DEFAULT_ZOOM });
      }
    }
    start += frames;
  }
  return out;
}

const InsertShot = ({ it, theme }: { it: InsertItem; theme: Theme }) => {
  const f = useCurrentFrame();
  const k = it.len > 1 ? f / (it.len - 1) : 0;
  const cam: Camera = { scale: 1.05 * it.zoom * (1 + 0.04 * k), center: [it.focus.x, it.focus.y], offset: [0, 0], zoom: 0.05 * k };
  const visual = { type: "painting", src: it.src, depth: it.depth } as PaintingVisual;
  return <Painting visual={visual} theme={theme} frames={it.len} runOffset={0} runFrames={it.len} fadeIn={0} fadeOut={0} fixedCam={cam} />;
};

/** The inserts over the picture track (under the labels and captions): a hard cut in and a hard cut out. */
export const InsertTrack = ({ items, theme }: { items: InsertItem[]; theme: Theme }) => (
  <>
    {items.map((it) => (
      <Sequence key={it.key} from={it.at} durationInFrames={it.len} name={it.key}>
        <InsertShot it={it} theme={theme} />
      </Sequence>
    ))}
  </>
);
