// Side-by-side of the four AI video test clips (labels: model and credits).
import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";

const CLIPS = [
  { file: "veo31-lite-v1.mp4", label: "Veo 3.1 Lite · 80 · start frame" },
  { file: "pixverse-v6-v1.mp4", label: "PixVerse V6 · 70 · start frame" },
  { file: "kling3-omni-v1.mp4", label: "Kling 3 Omni · 125 · sheets" },
  { file: "seedance2-mini-v1.mp4", label: "Seedance 2.0 Mini · 200 · sheets" },
];

export const ModelCompare: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {CLIPS.map((c, i) => (
      <div key={c.file} style={{ position: "absolute", left: (i % 2) * 540, top: Math.floor(i / 2) * 960, width: 540, height: 960, overflow: "hidden" }}>
        <OffthreadVideo src={staticFile(`assets/ramayan/video-test/${c.file}`)} style={{ width: 540, height: 960 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, padding: "10px 14px", background: "rgba(0,0,0,0.55)", color: "#f3cf6a", fontFamily: "Arial, sans-serif", fontSize: 26, fontWeight: 700 }}>{c.label}</div>
      </div>
    ))}
  </AbsoluteFill>
);
