import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene, Theme } from "../types";
import { Figure } from "../figures/Figure";
import { Illustration } from "../illustrations/Illustration";

// Content stays inside the safe zone: clear of the bottom fifth and right edge.
const Safe = ({ children }: { children: ReactNode }) => (
  <AbsoluteFill style={{ padding: "10% 12% 30% 8%", justifyContent: "center", alignItems: "center" }}>
    {children}
  </AbsoluteFill>
);

const withEmphasis = (text: string, emphasis: string | undefined, accent: string) => {
  if (!emphasis) return text;
  const i = text.toLowerCase().indexOf(emphasis.toLowerCase());
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <span style={{ color: accent }}>{text.slice(i, i + emphasis.length)}</span>
      {text.slice(i + emphasis.length)}
    </>
  );
};

export const SceneView = ({ scene, theme, frames }: { scene: Scene; theme: Theme; frames: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 200 } });
  const exit = interpolate(frame, [frames - 6, frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = Math.min(enter, exit);
  const y = interpolate(enter, [0, 1], [40, 0]);
  const v = scene.visual;
  // an intro/outro scene has no picture of its own (its bookend video plays over it)
  if (!v) return null;

  // Illustrated scenes fill the whole frame and handle their own text placement.
  if (v.type === "scene") {
    return <Illustration name={v.scene} title={v.title} caption={v.caption} theme={theme} frames={frames} />;
  }

  // A planned picture with no file yet (storyboard plan, before art): a plain card with its brief,
  // so a plan can be watched in Remotion Studio. Renders refuse it (the validator requires a file).
  if ((v.type === "painting" || v.type === "clip") && !v.src) {
    return (
      <Safe>
        <div style={{ opacity, width: "100%", color: theme.text, textAlign: "center", border: `3px dashed ${theme.accent}`, borderRadius: 24, padding: 48 }}>
          <div style={{ fontSize: 40, letterSpacing: "0.12em", color: theme.accent }}>PLANNED {v.type === "clip" ? "CLIP" : "PAINTING"} {v.plan?.id ?? ""}</div>
          <div style={{ fontSize: 46, marginTop: 28, lineHeight: 1.3 }}>{v.plan?.brief ?? ""}</div>
          {v.title && <div style={{ fontSize: 64, marginTop: 36, color: theme.accent }}>{v.title}</div>}
          {v.caption && <div style={{ fontSize: 44, marginTop: 12 }}>{v.caption}</div>}
        </div>
      </Safe>
    );
  }

  return (
    <Safe>
      <div style={{ opacity, transform: `translateY(${y}px)`, width: "100%", color: theme.text, textAlign: "center" }}>
        {v.type === "text" && (
          <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 1.1 }}>{withEmphasis(v.text, v.emphasis, theme.accent)}</div>
        )}

        {v.type === "stat" && (
          <>
            <div style={{ fontSize: 200, fontWeight: 900, color: theme.accent, lineHeight: 1 }}>{v.value}</div>
            <div style={{ fontSize: 68, fontWeight: 600, marginTop: 24 }}>{v.label}</div>
          </>
        )}

        {v.type === "bars" && (
          <div style={{ textAlign: "left" }}>
            {v.title && <div style={{ fontSize: 64, fontWeight: 800, marginBottom: 48 }}>{v.title}</div>}
            {v.items.map((item, i) => {
              const max = Math.max(...v.items.map((x) => x.value), 1);
              const grow = spring({ frame: frame - i * 5, fps, config: { damping: 200 } });
              return (
                <div key={item.label} style={{ marginBottom: 36 }}>
                  <div style={{ fontSize: 50, marginBottom: 8 }}>{item.label} · {item.value}</div>
                  <div style={{ height: 52, width: `${(item.value / max) * 100 * grow}%`, background: theme.accent, borderRadius: 12 }} />
                </div>
              );
            })}
          </div>
        )}

        {v.type === "figure" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <div style={{ width: 780, height: 1092 }}><Figure name={v.figure} theme={theme} frames={frames} /></div>
            {v.caption && <div style={{ fontSize: 54, fontWeight: 700, letterSpacing: theme.look === "bronze" ? "0.08em" : 0, color: theme.accent }}>{v.caption}</div>}
          </div>
        )}

        {v.type === "image" && (
          <>
            <Img src={staticFile(v.src)} style={{ maxWidth: "100%", maxHeight: 1000, borderRadius: 24, objectFit: "contain" }} />
            {v.caption && <div style={{ fontSize: 50, marginTop: 28 }}>{v.caption}</div>}
          </>
        )}
      </div>
    </Safe>
  );
};
