import { Composition, type CalculateMetadataFunction } from "remotion";
import { Video } from "./Video";
import { PoseSheet } from "./PoseSheet";
import { sceneFrames, type Storyboard } from "./types";
import { Hanuman2D, TOTAL_FRAMES } from "./shorts/hanuman2d/Hanuman2D";
import { GildedPilot, PILOT_FRAMES } from "./shorts/gilded/GildedPilot";
import { AngularPilot, ANGULAR_FRAMES } from "./shorts/gilded/AngularPilot";
import { RamayanOutro, OUTRO_FPS, OUTRO_FRAMES } from "./shorts/ramayan-outro/RamayanOutro";
import { RamayanManuscript, MANUSCRIPT_FPS, MANUSCRIPT_FRAMES } from "./shorts/ramayan-outro/RamayanManuscript";

// What Remotion Studio shows before a storyboard is passed with --props (every real render passes one; the
// demo niche that used to fill this was removed on 2026-12-12).
const placeholder: Storyboard = {
  version: "1.0",
  meta: { title: "No storyboard", slug: "placeholder" },
  theme: { background: "#0b0805", text: "#e8d3a8", accent: "#d9a85a" },
  scenes: [{ id: "placeholder", narration: "", durationSec: 3, visual: { type: "text", text: "Pass a storyboard with --props" } }],
};

// Size, fps and length all come from the storyboard, so any storyboard renders
// without touching this file.
const calculateMetadata: CalculateMetadataFunction<Storyboard> = ({ props }) => {
  const fps = props.meta.fps ?? 30;
  return {
    fps,
    width: props.meta.width ?? 1080,
    height: props.meta.height ?? 1920,
    durationInFrames: props.scenes.reduce((sum, s) => sum + sceneFrames(s, fps), 0),
  };
};

export const Root = () => (
  <>
  <Composition id="Hanuman2D" component={Hanuman2D} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="GildedPilot" component={GildedPilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="AngularPilot" component={AngularPilot} durationInFrames={ANGULAR_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="PoseSheet" component={PoseSheet} durationInFrames={60} fps={30} width={1500} height={2100} />
  {/* the Ramayan niche's ending logo video (niches/ramayan/video/outro.mp4) */}
  <Composition id="RamayanOutro" component={RamayanOutro} durationInFrames={OUTRO_FRAMES} fps={OUTRO_FPS} width={1080} height={1920} />
  {/* ending option 1: the palm-leaf manuscript (owner reviews before it replaces the logo above) */}
  <Composition id="RamayanManuscript" component={RamayanManuscript} durationInFrames={MANUSCRIPT_FRAMES} fps={MANUSCRIPT_FPS} width={1080} height={1920} />
  <Composition
    id="Short"
    component={Video}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={placeholder}
    calculateMetadata={calculateMetadata}
  />
  </>
);
