// Voice + captions + depth parallax on the clean Rama front view (test only, sample text).
// Voice and captions come from scripts/voice/make_voice.py run on
// experiments/ramayan/voice-test/rama-voice-test.storyboard.json.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "../../src/Captions";
import type { CaptionWord, Theme } from "../../src/types";
import voiced from "../../../experiments/ramayan/voice-test/rama-voice-test.voiced.storyboard.json";
import { useCutouts } from "./cutout";
import { DepthFigure } from "./depth";
import { Backdrop, Dust, FONT_FACES, FPS, SHEET, W, ease, flicker, lerp } from "./parts";

const FIG_H = 1560;
const FIG_TOP = 230;
const DEPTH = "assets/ramayan/rama/rama-front-depth.png";

export const VOICED_SEC = voiced.scenes.reduce((s, sc) => s + sc.durationSec, 0);
const words = voiced.captions as CaptionWord[];
const theme = voiced.theme as Theme;

export const RamaVoicedDepth: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cut = useCutouts(SHEET, 4);
  if (!cut) return null;
  const figW = (cut.w / cut.h) * FIG_H;
  const left = (W - figW) / 2;

  const k = ease(t / VOICED_SEC);
  // slow arc from left to right with a small rise, plus a gentle dolly-in
  const offset: [number, number] = [lerp(-0.03, 0.03, k), 0.008 * Math.sin(k * Math.PI)];
  const sweepT = (t - 5.2) / 3.2;
  return (
    <AbsoluteFill style={{ background: "#0d0916", overflow: "hidden", fontFamily: theme.fontFamily }}>
      <style>{FONT_FACES}</style>
      <Backdrop t={t} drift={lerp(22, -22, k)} />
      <Dust t={t} />
      <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.07, k)})`, transformOrigin: "540px 620px" }}>
        <div style={{ position: "absolute", left, top: FIG_TOP, filter: `drop-shadow(0 0 ${26 * flicker(t)}px rgba(255,170,90,0.26)) drop-shadow(0 30px 40px rgba(0,0,0,0.45))` }}>
          <DepthFigure colorSrc={cut.views[0]} depthFile={DEPTH} width={figW} height={FIG_H}
            offset={offset} zoom={lerp(0, 0.05, k)} flicker={flicker(t)}
            sweep={sweepT >= 0 && sweepT <= 1 ? sweepT : null} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${lerp(-40, 40, k)}px) scale(1.15)` }}>
        <Dust t={t} front count={12} />
      </AbsoluteFill>
      <Captions words={words} theme={theme} />
      <Audio src={staticFile(voiced.audio.voice)} />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ease(t / 0.5) }} />
    </AbsoluteFill>
  );
};
