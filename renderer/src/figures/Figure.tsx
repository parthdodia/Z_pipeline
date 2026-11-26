import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../types";
import { HANUMAN_BODY } from "./hanuman";
import { buildPose, POSES } from "./rig";

const BODIES: Record<string, string> = { hanuman: HANUMAN_BODY };

// Bronze look: every shape is bronze, lit by an SVG light that sweeps across the figure
// over the scene (driven by the frame, so renders are deterministic).
const bronzeCss = `
  .fig * { fill: #9a6a2e; stroke: none; }
  .fig .halo { fill: #5f4220; }
  .fig .rays { fill: none; stroke: #6e4c22; stroke-width: 4; stroke-linecap: round; }
  .fig .tail { fill: none; stroke: #9a6a2e; stroke-width: 12; stroke-linecap: round; }
  .fig .detail, .fig .gold-line { fill: none; stroke: #4a3012; stroke-width: 3; stroke-linecap: round; }
  .fig .pupil, .fig .jewel { fill: #3a2410; }
  .fig .tilak { stroke: #3a2410; stroke-width: 4; }
  .fig .muzzle, .fig .eye, .fig .gold, .fig .mace-head, .fig .cloth2, .fig .base { fill: #b8823a; }
  .fig .cloth { fill: #7d5322; }
  .fig .herb { fill: #f3cf6a; }
`;

const flatCss = `
  .fig .halo { fill: #f6b73c; opacity: .28; }
  .fig .rays { stroke: #f6b73c; stroke-width: 4; stroke-linecap: round; opacity: .65; }
  .fig .tail { fill: none; stroke: #d9622b; stroke-width: 11; stroke-linecap: round; }
  .fig .skin { fill: #e8742a; } .fig .muzzle { fill: #f6c88a; } .fig .eye { fill: #fff; } .fig .pupil { fill: #2a1a10; }
  .fig .detail { fill: none; stroke: #7a2e10; stroke-width: 2.5; stroke-linecap: round; }
  .fig .gold, .fig .mace-head { fill: #f2c230; } .fig .gold-line { fill: none; stroke: #f2c230; stroke-width: 6; stroke-linecap: round; }
  .fig .cloth { fill: #c8102e; } .fig .cloth2 { fill: #f2c230; } .fig .tilak { stroke: #c8102e; stroke-width: 4; } .fig .jewel { fill: #c8102e; }
  .fig .lotus { fill: #f28ca8; } .fig .base { fill: #f2c230; } .fig .herb { fill: #9be27a; }
`;

export const Figure = ({ name, theme, frames, hideBase = false, pose }: {
  name: string; theme: Theme; frames: number; hideBase?: boolean; pose?: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // a named pose rebuilds the figure from its jointed rig (figures/rig.ts)
  const body = pose && POSES[pose] ? buildPose(POSES[pose]) : BODIES[name];
  if (!body) return null;
  const look = theme.look ?? "flat";
  const lightX = interpolate(frame, [0, frames], [-80, 480]);
  const rayAngle = (frame / fps) * 4; // degrees; slow turn

  const filter = look === "bronze"
    ? `<filter id="bronze" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="b"/>
<feDiffuseLighting in="b" surfaceScale="8" diffuseConstant="1" lighting-color="#ffe9c0" result="l"><fePointLight x="${lightX}" y="-40" z="240"/></feDiffuseLighting>
<feComposite in="l" in2="SourceAlpha" operator="in" result="lit"/>
<feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="1.1" k2="0" k3="0" k4="0" result="shaded"/>
<feSpecularLighting in="b" surfaceScale="8" specularConstant="1.4" specularExponent="34" lighting-color="#fff3d0" result="s"><fePointLight x="${lightX}" y="-40" z="240"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="spec"/>
<feComposite in="shaded" in2="spec" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
</filter>`
    : "";

  const svg = `<svg viewBox="0 0 400 560" xmlns="http://www.w3.org/2000/svg" class="fig" style="width:100%;height:100%;overflow:visible;${look === "bronze" ? "filter:url(#bronze) drop-shadow(0 20px 18px rgba(0,0,0,.7))" : ""}">
<defs>${filter}</defs>
<style>${look === "bronze" ? bronzeCss : flatCss} .fig .rays{transform-box:view-box;transform-origin:200px 140px;transform:rotate(${rayAngle}deg)}${hideBase ? " .fig .lyr-base{display:none}" : ""}</style>
${body}
</svg>`;
  return <div style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />;
};
