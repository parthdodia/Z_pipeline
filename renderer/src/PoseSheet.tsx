// Character sheet: every named pose side by side, for reviewing the rig.
// Render with: npx remotion still src/index.ts PoseSheet <out.png>
import { AbsoluteFill } from "remotion";
import { Figure } from "./figures/Figure";
import { POSE_NAMES } from "./figures/rig";
import type { Theme } from "./types";

const theme: Theme = {
  background: "#0b0805", text: "#e8d3a8", accent: "#d9a85a",
  fontFamily: "Cinzel, Georgia, serif", captionHighlight: "#f3cf6a", look: "bronze",
};

export const PoseSheet = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #2a2420 0%, #070605 100%)", fontFamily: "Georgia, serif",
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)", padding: 40, gap: 20 }}>
    {POSE_NAMES.map((name) => (
      <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 400, height: 560 }}>
          <Figure name="hanuman" pose={name} theme={theme} frames={60} />
        </div>
        <div style={{ color: theme.accent, fontSize: 40, letterSpacing: "0.08em", marginTop: 6 }}>{name.toUpperCase()}</div>
      </div>
    ))}
  </AbsoluteFill>
);
