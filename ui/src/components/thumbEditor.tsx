import { useEffect, useRef, useState } from "react";
import { media, post } from "../api";

/**
 * The live thumbnail editor (owner, 2026-12-18): drag the text to move it, scroll or use the slider to size it,
 * on both thumbnails. While dragging, the browser moves the text alone over the picture; about half a second
 * after the last change the exact thumbnail comes back from make_thumbnail.py --preview (dark band included).
 * A place is [x, y, size]: the text block's centre as shares of the picture, and its size against the standard.
 */
export type Place = [number, number, number];
export type ThumbInputs = { slug: string; painting: string; lines: string; name: string; style: string; palette: string };
type Layout = Record<"v" | "w", { size: [number, number]; place: Place; default: Place; text: [number, number]; block?: [number, number]; safeBottom?: number | null }>;
type Preview = { dir: string; layout: Layout; key: string };

const round = (p: Place): Place => [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4, Math.round(p[2] * 100) / 100];
const same = (a: Place, b: Place) => a.every((x, i) => Math.abs(x - b[i]) < 1e-3);

export function ThumbEditor({ inputs, v, w, onChange }: {
  inputs: ThumbInputs; v: Place | null; w: Place | null; onChange: (which: "v" | "w", p: Place | null) => void;
}) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ready = !!inputs.painting && !!inputs.lines.trim();
  const key = JSON.stringify({ ...inputs, v, w });
  useEffect(() => {
    if (!ready) return;
    let stale = false;
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const r = await post<{ dir: string; layout: Layout }>("/thumb-preview", { ...inputs, v, w });
        if (!stale) { setPreview({ ...r, key }); setErr(null); }
      } catch (e: any) { if (!stale) setErr(e.message); }
      finally { if (!stale) setBusy(false); }
    }, 450);
    return () => { stale = true; clearTimeout(t); };
  }, [key, ready]);

  if (!ready) return null;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row small">
        <strong>Text place and size</strong>
        <span className="faint">drag the text to move it; scroll over it or use the slider to size it</span>
        {busy && <span className="muted">updating…</span>}
      </div>
      {err && <div className="small" style={{ color: "var(--err)" }}>{err}</div>}
      {preview ? (
        <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <Canvas label="Vertical (Shorts, Instagram)" which="v" width={230} preview={preview} place={v} fresh={preview.key === key} onChange={(p) => onChange("v", p)} />
          <Canvas label="16:9" which="w" width={380} preview={preview} place={w} fresh={preview.key === key} onChange={(p) => onChange("w", p)} />
        </div>
      ) : <div className="small faint">Making the preview…</div>}
    </div>
  );
}

function Canvas({ label, which, width, preview, place, fresh, onChange }: {
  label: string; which: "v" | "w"; width: number; preview: Preview; place: Place | null; fresh: boolean; onChange: (p: Place | null) => void;
}) {
  const L = preview.layout[which];
  const [W, H] = L.size;
  const height = (width * H) / W;
  const cur: Place = place ?? L.default;
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; start: Place } | null>(null);
  // the centre guide (owner, 2026-12-18): while dragging, within 6 px of the middle the text snaps to it and the line shows
  const [dragging, setDragging] = useState(false);
  const SNAP_PX = 6;
  // the exact picture when it was made for exactly this place; otherwise the picture without text plus the text
  const exact = fresh && same(L.place, cur);
  // the vertical's safe line (owner, 2026-12-18): the text's bottom never goes below it, so the views label and
  // YouTube's crop of a Short's bottom never cover it (make_thumbnail.py SAFE_BOTTOM moves it up the same way)
  const set = (p: Place) => {
    const k = Math.min(2, Math.max(0.4, p[2]));
    let y = Math.min(1, Math.max(0, p[1]));
    if (L.safeBottom && L.block) y = Math.min(y, L.safeBottom - (L.block[1] * k) / H / 2);
    onChange(round([Math.min(1, Math.max(0, p[0])), Math.max(0, y), k]));
  };
  const src = (f: string) => media(`${preview.dir}/${f}`);
  // scrolling over the picture sizes the text (a native listener: React's is passive and cannot stop the page scrolling)
  const latest = useRef({ cur, set });
  latest.current = { cur, set };
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const h = (e: WheelEvent) => {
      e.preventDefault();
      const { cur: c, set: s } = latest.current;
      s([c[0], c[1], c[2] * (e.deltaY < 0 ? 1.05 : 1 / 1.05)]);
    };
    el.addEventListener("wheel", h, { passive: false });
    return () => el.removeEventListener("wheel", h);
  }, []);
  const tw = (L.text[0] * cur[2]) / W * 100;
  const th = (L.text[1] * cur[2]) / H * 100;
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="small faint">{label}</span>
      <div ref={box}
        style={{ width, height, position: "relative", overflow: "hidden", borderRadius: 4, background: "#000", cursor: "move", touchAction: "none", userSelect: "none" }}
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, start: cur }; setDragging(true); }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          let x = d.start[0] + (e.clientX - d.x) / width;
          if (Math.abs(x - 0.5) * width <= SNAP_PX) x = 0.5;
          set([x, d.start[1] + (e.clientY - d.y) / height, d.start[2]]);
        }}
        onPointerUp={() => { drag.current = null; setDragging(false); }}
        onPointerCancel={() => { drag.current = null; setDragging(false); }}
>
        {dragging && Math.abs(cur[0] - 0.5) < 1e-4 && (
          <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", borderLeft: "1px solid rgba(90,200,255,0.95)", boxShadow: "0 0 3px rgba(0,0,0,0.8)", zIndex: 3, pointerEvents: "none" }} />
        )}
        {L.safeBottom && (
          <div title="The text stays above this line, clear of the views label and YouTube's crop"
            style={{ position: "absolute", left: 0, right: 0, top: `${L.safeBottom * 100}%`, borderTop: "1px dashed rgba(255,90,90,0.85)", zIndex: 2, pointerEvents: "none" }}>
            <span style={{ position: "absolute", right: 4, top: 2, fontSize: 10, color: "rgba(255,150,150,0.95)", textShadow: "0 0 3px #000" }}>safe line</span>
          </div>
        )}
        {exact ? (
          <img src={src(`${which}.jpg`)} alt="" draggable={false} style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }} />
        ) : (
          <>
            <img src={src(`${which}-bg.jpg`)} alt="" draggable={false} style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }} />
            <img src={src(`${which}-text.png`)} alt="" draggable={false}
              style={{ position: "absolute", left: `${cur[0] * 100 - tw / 2}%`, top: `${cur[1] * 100 - th / 2}%`, width: `${tw}%`, height: `${th}%`, pointerEvents: "none" }} />
          </>
        )}
      </div>
      <div className="row small" style={{ gap: 6 }}>
        <span className="muted">Size</span>
        <input type="range" min={40} max={200} step={1} value={Math.round(cur[2] * 100)} onChange={(e) => set([cur[0], cur[1], Number(e.target.value) / 100])} style={{ width: 110 }} />
        <span className="muted">{Math.round(cur[2] * 100)}%</span>
        <button className="small" disabled={!place} onClick={() => onChange(null)}>Reset</button>
      </div>
    </div>
  );
}
