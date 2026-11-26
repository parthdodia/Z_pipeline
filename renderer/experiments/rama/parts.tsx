// Shared pieces for the Rama experiments: dusk backdrop, dust, and a figure layer with
// warm/violet grading, a moving light sweep and an optional cloth-hem flutter.
import React from "react";
import { AbsoluteFill, random, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const SHEET = "assets/ramayan/rama/rama-body-sheet-v1-clean.png";
export const FONT_FACES = `@font-face { font-family: "Cinzel"; src: url("${staticFile("fonts/cinzel/Cinzel.ttf")}") format("truetype"); font-weight: 400 900; }`;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Lamp flicker, 0.85..1.1, smooth. */
export const flicker = (t: number, seed = "lamp") =>
  1 + 0.08 * noise2D(seed, t * 1.7, 0) + 0.04 * noise2D(seed, t * 6.3, 3);

export const Backdrop: React.FC<{ t: number; drift?: number }> = ({ t, drift = 0 }) => {
  const f = flicker(t);
  return (
    <AbsoluteFill style={{ transform: `translateX(${drift}px) scale(${1 + 0.02 * ease(t / 6)})` }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1b1533 0%, #251b40 42%, #150f24 78%, #0d0916 100%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 24% 20%, rgba(255,186,104,${0.34 * f}) 0%, rgba(255,150,80,${0.12 * f}) 26%, transparent 55%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 18% at 50% 93%, rgba(255,160,80,${0.22 * f}) 0%, transparent 70%)` }} />
      {/* faint painterly grain */}
      <AbsoluteFill style={{ opacity: 0.1, mixBlendMode: "overlay" }}>
        <svg width={W} height={H}>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves={2} seed={7} /></filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(5,3,10,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Warm dust motes; `front` draws the larger, blurred ones that pass in front of the figure. */
export const Dust: React.FC<{ t: number; front?: boolean; count?: number }> = ({ t, front = false, count = 60 }) => {
  const motes = new Array(count).fill(0).map((_, i) => {
    const k = `${front ? "f" : "b"}${i}`;
    const x0 = random(`x${k}`) * W;
    const y0 = random(`y${k}`) * H;
    const size = front ? 5 + random(`s${k}`) * 7 : 1.5 + random(`s${k}`) * 3.5;
    const speed = 8 + random(`v${k}`) * 18;
    const x = x0 + 40 * noise2D(`nx${k}`, t * 0.25, 0) + t * 6;
    const y = ((y0 - t * speed) % H + H) % H;
    // brighter near the warm light in the upper left
    const warm = clamp01(1.2 - Math.hypot(x / W - 0.3, y / H - 0.25) * 1.6);
    const tw = 0.5 + 0.5 * noise2D(`tw${k}`, t * 1.3, 0);
    const op = (front ? 0.35 : 0.55) * (0.35 + 0.65 * warm) * tw;
    return (
      <div key={k} style={{
        position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%",
        background: "rgba(255,214,150,1)", opacity: op,
        filter: front ? "blur(3px)" : "blur(0.6px)", boxShadow: "0 0 6px rgba(255,190,110,0.8)",
      }} />
    );
  });
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{motes}</AbsoluteFill>;
};

type FigureProps = {
  src: string;
  width: number;
  height: number;
  t: number;
  mirror?: boolean;
  /** Light-sweep position, 0..1 across the figure; null = no sweep. */
  sweep?: number | null;
  /** Cloth-hem flutter band as fractions of the figure height; null = off. */
  flutter?: { start: number; peak: number; end: number; amp: number } | null;
  breathe?: boolean;
};

const maskStyle = (src: string): React.CSSProperties => ({
  WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`,
  WebkitMaskSize: "100% 100%", maskSize: "100% 100%",
  WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat",
});

/** The keyed figure plus grading layers, all masked to the figure's own alpha. */
export const Figure: React.FC<FigureProps> = ({ src, width, height, t, mirror = false, sweep = null, flutter = null, breathe = true }) => {
  const f = flicker(t);
  const breath = breathe ? 1 + 0.0045 * Math.sin((t / 4.2) * Math.PI * 2) : 1;
  const img = (style: React.CSSProperties, key?: string) => (
    <img key={key} src={src} style={{ position: "absolute", left: 0, top: 0, width, height, ...style }} />
  );

  // Body: split into top / flutter band (slices) / bottom so the hem can sway.
  let body: React.ReactNode;
  if (!flutter) {
    body = img({});
  } else {
    const SL = 36;
    const y0 = flutter.start * height, y1 = flutter.end * height;
    const sh = (y1 - y0) / SL;
    const slices = new Array(SL).fill(0).map((_, i) => {
      const yc = (i + 0.5) / SL * (flutter.end - flutter.start) + flutter.start;
      const w = yc < flutter.peak
        ? ease((yc - flutter.start) / (flutter.peak - flutter.start))
        : ease((flutter.end - yc) / (flutter.end - flutter.peak));
      const dx = flutter.amp * w * (Math.sin(t * 2.1 - yc * 18) * 0.7 + noise2D("hem", t * 0.9, yc * 6) * 0.5);
      return (
        <div key={i} style={{ position: "absolute", left: 0, top: Math.floor(y0 + i * sh), width, height: Math.ceil(sh) + 2, overflow: "hidden", transform: `translateX(${dx}px)` }}>
          <img src={src} style={{ position: "absolute", left: 0, top: -Math.floor(y0 + i * sh), width, height }} />
        </div>
      );
    });
    body = (
      <>
        {img({ clipPath: `inset(0 0 ${height - y0}px 0)` }, "top")}
        {slices}
        {img({ clipPath: `inset(${y1}px 0 0 0)` }, "bottom")}
      </>
    );
  }

  return (
    <div style={{
      position: "relative", width, height,
      transform: `${mirror ? "scaleX(-1) " : ""}scaleY(${breath})`, transformOrigin: "50% 100%",
      filter: `drop-shadow(0 0 ${28 * f}px rgba(255,170,90,0.28)) drop-shadow(0 30px 40px rgba(0,0,0,0.45))`,
    }}>
      {body}
      {/* grade into the dusk scene: warm key upper-left, violet shadow lower-right */}
      <div style={{ position: "absolute", inset: 0, ...maskStyle(src), mixBlendMode: "soft-light",
        background: `linear-gradient(${mirror ? 225 : 135}deg, rgba(255,190,110,${0.55 * f}) 0%, rgba(255,190,110,0) 45%, rgba(70,40,140,0.65) 100%)` }} />
      <div style={{ position: "absolute", inset: 0, ...maskStyle(src), mixBlendMode: "multiply",
        background: "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,1) 70%, rgba(120,95,150,1) 100%)" }} />
      {sweep !== null && (
        <div style={{ position: "absolute", inset: 0, ...maskStyle(src), mixBlendMode: "screen",
          background: `linear-gradient(112deg, transparent ${lerp(-40, 110, sweep) - 14}%, rgba(255,210,140,${0.5 * f}) ${lerp(-40, 110, sweep)}%, transparent ${lerp(-40, 110, sweep) + 14}%)` }} />
      )}
    </div>
  );
};
