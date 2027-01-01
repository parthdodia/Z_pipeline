// "painting" visual: a full-screen painted scene brought to life in code ("living illustration").
// A WebGL shader moves a virtual camera over the painting (push-in, pull-out, pan, rise, fall).
// With a depth map (scripts/art/make_depth.py, white = near) near parts move more than far ones,
// so the flat painting gains depth (2.5D parallax). Optional firelight flicker and one slow light
// sweep. Consecutive scenes with the same painting continue one camera move (see Video.tsx).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme, Visual } from "../types";
import { snapProgress, type RunCamera } from "../camera";
import { HOOK_TEXT_SEC } from "../HookText";
import { CREAM, GOLD, flat } from "../lettering";

/** A painting with its file (a planned one without src is drawn as a placeholder card by SceneView). */
export type PaintingVisual = Extract<Visual, { type: "painting" }> & { src: string };
export type Motion = NonNullable<PaintingVisual["motion"]>;

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform float uHasDepth;
uniform vec2 uCover;    // share of the painting visible at scale 1 (cover fit)
uniform vec2 uCenter;   // painting uv at the centre of the frame
uniform float uScale;   // camera zoom, 1 = cover fit
uniform vec2 uOffset;   // parallax shift at full depth difference
uniform float uZoom;    // extra zoom for near parts (dolly)
uniform float uFocus;   // depth that does not move
uniform float uFlicker; // 1 = steady
uniform float uSweep;   // -1 = off, else 0..1 across the frame
uniform sampler2D uMask;    // ripple mask, white = moves
uniform float uHasRipple;
uniform float uTime;        // seconds x speed
uniform float uRipple;      // largest shift, share of the painting's width
uniform float uRippleScale; // waves across the painting's width
uniform float uAspect;      // painting width / height
float depthAt(vec2 s) { return uHasDepth > 0.5 ? texture2D(uDepth, s).r : uFocus; }
// value noise + fbm: deterministic, so every render of a frame is identical
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
void main() {
  vec2 b = uCenter + (uv - 0.5) * uCover / uScale;
  vec2 s = b;
  for (int i = 0; i < 6; i++) {
    float d = depthAt(s) - uFocus;
    s = b - uOffset * d - (b - uCenter) * uZoom * d;
  }
  // ripple: flowing, domain-warped noise nudges where the painting is read, only inside the mask
  if (uHasRipple > 0.5) {
    float m = texture2D(uMask, clamp(s, vec2(0.001), vec2(0.999))).r;
    if (m > 0.002) {
      vec2 p = vec2(s.x, s.y / uAspect) * uRippleScale; // square waves: y in width units
      float t = uTime;
      vec2 q = vec2(fbm(p + t * vec2(0.10, 0.04)), fbm(p + vec2(5.2, 1.3) - t * vec2(0.06, 0.09)));
      vec2 w = vec2(fbm(p + 1.8 * q + vec2(1.7, 9.2) + t * 0.07), fbm(p + 1.8 * q + vec2(8.3, 2.8) - t * 0.05)) - 0.5;
      s += vec2(w.x, w.y * uAspect) * 2.0 * uRipple * m;
    }
  }
  s = clamp(s, vec2(0.001), vec2(0.999));
  vec3 rgb = texture2D(uColor, s).rgb;
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  // firelight: only the warm, bright parts breathe
  float warm = smoothstep(0.35, 0.9, max(rgb.r, rgb.g)) * clamp((rgb.r - rgb.b) * 2.0, 0.0, 1.0);
  rgb *= 1.0 + (uFlicker - 1.0) * warm;
  // one soft band of warm light crossing the frame
  if (uSweep >= 0.0) {
    float x = (uv.x * 0.55 + uv.y * 0.45) - mix(-0.35, 1.35, uSweep);
    rgb += vec3(1.0, 0.8, 0.5) * 0.2 * exp(-x * x / 0.006) * (0.35 + 0.65 * lum);
  }
  // gentle vignette
  vec2 q = (uv - 0.5) * vec2(1.0, 0.62);
  rgb *= mix(1.0, 0.8, smoothstep(0.28, 0.62, length(q)));
  gl_FragColor = vec4(rgb, 1.0);
}`;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error(`Could not load ${src}`));
    i.src = src;
  });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Deterministic firelight: a few incommensurate sines (same result on every render). */
const flickerAt = (t: number) =>
  1 + 0.05 * Math.sin(t * 7.3) + 0.03 * Math.sin(t * 13.1 + 1.7) + 0.02 * Math.sin(t * 23.7 + 0.4);

export type Camera = { scale: number; center: [number, number]; offset: [number, number]; zoom: number };

/** Camera for progress k (0..1 over the whole run of scenes using this painting). */
export const cameraAt = (motion: Motion, k: number, focus: { x: number; y: number }, parallax: number, eased = true): Camera => {
  // one-take snaps (camera.ts) shape their own progress, so they skip the smooth ease
  const e = eased ? ease(k) : Math.min(1, Math.max(0, k));
  const fx = focus.x, fy = focus.y;
  const P = 0.03 * parallax;
  switch (motion) {
    case "pull-out":
      return { scale: lerp(1.17, 1.05, e), center: [lerp(fx, 0.5, e * 0.6 + 0.4), lerp(fy, 0.5, e * 0.6 + 0.4)], offset: [0, 0], zoom: lerp(0.07, 0, e) * parallax };
    case "pan-left":
      return { scale: 1.14, center: [lerp(0.56, 0.44, e), lerp(0.5, fy, 0.3)], offset: [lerp(P, -P, e), 0], zoom: 0.02 * parallax };
    case "pan-right":
      return { scale: 1.14, center: [lerp(0.44, 0.56, e), lerp(0.5, fy, 0.3)], offset: [lerp(-P, P, e), 0], zoom: 0.02 * parallax };
    case "rise":
      return { scale: 1.12, center: [lerp(0.5, fx, 0.3), lerp(0.56, 0.44, e)], offset: [0, lerp(P, -P, e)], zoom: 0.02 * parallax };
    case "fall":
      return { scale: 1.12, center: [lerp(0.5, fx, 0.3), lerp(0.44, 0.56, e)], offset: [0, lerp(-P, P, e)], zoom: 0.02 * parallax };
    case "push-in":
    default:
      return { scale: lerp(1.05, 1.17, e), center: [lerp(0.5, fx, e * 0.6), lerp(0.5, fy, e * 0.6)], offset: [0, 0], zoom: lerp(0, 0.07, e) * parallax };
  }
};

type GL = { gl: WebGLRenderingContext; prog: WebGLProgram; cover: [number, number]; aspect: number; hasMask: boolean };

/** Ripple settings for one frame (null = off). */
type Ripple = { strength: number; scale: number; time: number } | null;

const Canvas = ({ src, depth, mask, width, height, cam, flicker, sweep, ripple }: {
  src: string; depth?: string; mask?: string; width: number; height: number; cam: Camera; flicker: number; sweep: number | null; ripple: Ripple;
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender(`painting ${src}`));
  const [st, setSt] = useState<GL | null>(null);

  useEffect(() => {
    let dead = false;
    Promise.all([
      loadImage(staticFile(src)),
      depth ? loadImage(staticFile(depth)) : Promise.resolve(null),
      mask ? loadImage(staticFile(mask)) : Promise.resolve(null),
    ])
      .then(([color, dep, msk]) => {
        if (dead || !ref.current) return;
        const gl = ref.current.getContext("webgl", { preserveDrawingBuffer: true, alpha: false });
        if (!gl) throw new Error("WebGL unavailable (render with --gl=angle)");
        const sh = (type: number, code: string) => {
          const s = gl.createShader(type)!;
          gl.shaderSource(s, code); gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
          return s;
        };
        const prog = gl.createProgram()!;
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const tex = (unit: number, img: HTMLImageElement, name: string) => {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.uniform1i(gl.getUniformLocation(prog, name), unit);
        };
        tex(0, color, "uColor");
        tex(1, dep ?? color, "uDepth");
        gl.uniform1f(gl.getUniformLocation(prog, "uHasDepth"), dep ? 1 : 0);
        tex(2, msk ?? color, "uMask");
        // cover fit: crop whichever side of the painting is too long for the frame
        const ia = color.width / color.height, fa = width / height;
        const cover: [number, number] = ia > fa ? [fa / ia, 1] : [1, ia / fa];
        setSt({ gl, prog, cover, aspect: ia, hasMask: !!msk });
      })
      .catch((e) => cancelRender(e));
    return () => { dead = true; };
  }, [src, depth, mask, width, height]);

  useLayoutEffect(() => {
    if (!st) return;
    const { gl, prog, cover, aspect, hasMask } = st;
    const u = (n: string) => gl.getUniformLocation(prog, n);
    // keep the view inside the painting
    const hx = cover[0] / cam.scale / 2, hy = cover[1] / cam.scale / 2;
    const cx = Math.min(1 - hx, Math.max(hx, cam.center[0]));
    const cy = Math.min(1 - hy, Math.max(hy, cam.center[1]));
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u("uCover"), cover[0], cover[1]);
    gl.uniform2f(u("uCenter"), cx, cy);
    gl.uniform1f(u("uScale"), cam.scale);
    gl.uniform2f(u("uOffset"), cam.offset[0], cam.offset[1]);
    gl.uniform1f(u("uZoom"), cam.zoom);
    gl.uniform1f(u("uFocus"), 0.35);
    gl.uniform1f(u("uFlicker"), flicker);
    gl.uniform1f(u("uSweep"), sweep ?? -1);
    gl.uniform1f(u("uHasRipple"), hasMask && ripple ? 1 : 0);
    gl.uniform1f(u("uTime"), ripple?.time ?? 0);
    gl.uniform1f(u("uRipple"), 0.012 * (ripple?.strength ?? 0));
    gl.uniform1f(u("uRippleScale"), 5 * (ripple?.scale ?? 1));
    gl.uniform1f(u("uAspect"), aspect);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.finish();
  });

  useEffect(() => { if (st) continueRender(handle); }, [st, handle]);

  return <canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%", display: "block" }} />;
};

/**
 * One painting scene. `runOffset`/`runFrames` place this scene inside the run of consecutive
 * scenes that share the painting, so the camera keeps moving across them without a jump.
 * `fadeIn`/`fadeOut` are frame counts (0 = cut or continue).
 */
export const Painting = ({ visual, theme, frames, runOffset, runFrames, fadeIn, fadeOut, camera, fixedCam }: {
  visual: PaintingVisual; theme: Theme; frames: number; runOffset: number; runFrames: number; fadeIn: number; fadeOut: number;
  /** One-take niches: the run's snaps and punch-in (camera.ts); without them the camera drifts in one move. */
  camera?: RunCamera | null;
  /** A camera set by the caller for this frame (a one-take clip's lead painting, Clip.tsx); replaces the moves. */
  fixedCam?: Camera;
}) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const runF = runOffset + f;
  const k = runFrames > 1 ? runF / (runFrames - 1) : 0;
  // hold, snap, hold: the run's first snap sets the move unless the visual names one
  const snapK = camera ? snapProgress(runF, runFrames, camera.snaps) : null;
  const motion = visual.motion ?? camera?.snaps[0]?.motion ?? "push-in";
  const base = cameraAt(motion, snapK ?? k, visual.focus ?? { x: 0.5, y: 0.42 }, visual.parallax ?? 1, snapK === null);
  // the punch-in: a hard cut to a closer framing of its focus (the second and last framing of this painting)
  const pu = camera?.punch && runF >= camera.punch.at ? camera.punch : null;
  const cam = fixedCam ?? (pu ? { ...base, scale: base.scale * pu.zoom, center: [pu.focus.x, pu.focus.y] as [number, number] } : base);
  const t = runF / fps;
  const flicker = visual.flicker ? flickerAt(t) : 1;
  // the sweep crosses once, through the middle of the run
  const sk = (k - 0.25) / 0.5;
  const sweep = visual.sweep && sk >= 0 && sk <= 1 ? sk : null;
  const rp = visual.ripple;
  const ripple: Ripple = rp ? { strength: rp.strength ?? 1, scale: rp.scale ?? 1, time: t * (rp.speed ?? 1) } : null;

  const opacity = Math.min(
    fadeIn > 0 ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1,
    fadeOut > 0 ? interpolate(f, [frames - fadeOut, frames], [1, 0], clamp) : 1,
  );
  return (
    <AbsoluteFill style={{ opacity, backgroundColor: theme.background, overflow: "hidden" }}>
      <Canvas src={visual.src} depth={visual.depth} mask={rp?.mask} width={width} height={height} cam={cam} flicker={flicker} sweep={sweep} ripple={ripple} />
      <SceneTitle title={visual.title} caption={visual.caption} theme={theme} position={visual.textPosition} afterSec={visual.hook ? HOOK_TEXT_SEC : 0} />
    </AbsoluteFill>
  );
};

// Devanagari (a Sanskrit verse on screen, owner 2026-11-27): the theme's font (Cinzel) has no Devanagari letters,
// and letter-spacing or capitals break the headline bar that joins them. Such a line gets Windows' Devanagari
// font, normal spacing and room for the vowel signs above and below.
const DEVANAGARI = /[ऀ-ॿ]/;
// A verse line is long, so it is drawn smaller than a Latin title, to keep each half-verse on one row.
const devaStyle = (s: string | undefined, theme: Theme, fontSize: number) => (s && DEVANAGARI.test(s)
  ? { fontFamily: `"Nirmala UI", "Mangal", "Noto Serif Devanagari", ${theme.fontFamily}`, letterSpacing: 0, textTransform: "none" as const, lineHeight: 1.4, fontSize }
  : {});

// a danda (। ॥) never starts a row: the space before it becomes a no-break space
const keepDanda = (s?: string) => (s && DEVANAGARI.test(s) ? s.replace(/\s+([।॥])/g, " $1") : s);

// A context label shows for this long, then fades out so the picture is clear for the rest of the scene
// (owner, 2026-12-11).
const LABEL_HOLD_SEC = 3.2;
const LABEL_FADE_SEC = 0.6;

/**
 * Title and caption over a full-screen picture (paintings and clips); eases in over the scene's first frames.
 * position: "top" (default, from 150 px down) or "middle" (centred in the frame, above the spoken captions'
 * band; owner, 2026-11-27). The right side stays clear of the Shorts buttons either way.
 * A context label (owner, 2026-12-11) is a one-row "chapter tag": 60 px gold capitals, a thin gold rule, an
 * optional 40 px caption, shown for about 3 s and then faded out. A Sanskrit verse (Devanagari) keeps the
 * larger verse setting and stays for the whole scene, since it is read with the narration.
 */
export const SceneTitle = ({ title: t, caption: c, theme, position = "top", afterSec = 0 }: { title?: string; caption?: string; theme: Theme; position?: "top" | "middle"; afterSec?: number }) => {
  const { fps } = useVideoConfig();
  // v3.1: on the first scene the label waits for the screen hook (afterSec = HOOK_TEXT_SEC), then shows as usual
  const f = useCurrentFrame() - Math.round(afterSec * fps);
  const title = keepDanda(t), caption = keepDanda(c);
  if ((!title && !caption) || f < 0) return null;
  const verse = DEVANAGARI.test(`${title ?? ""}${caption ?? ""}`);
  const holdF = LABEL_HOLD_SEC * fps;
  const textIn = interpolate(f, [6, 20], [0, 1], clamp) * (verse ? 1 : interpolate(f, [holdF, holdF + LABEL_FADE_SEC * fps], [1, 0], clamp));
  const shadow = "0 3px 8px rgba(0,0,0,.9), 0 0 30px rgba(0,0,0,.7)";
  const middle = position === "middle";
  // The Epic Paradox (theme.lettering): Shirorekha Mandir, flat cream and gold; a verse keeps its Devanagari font. The
  // font has its own headline bar, so no rule under the title
  // (a letter is at most about 0.67 of its size wide on average: each line is as large as fits one row, up to its own limit)
  const fit = (s: string, most: number) => Math.floor(Math.min(most, 850 / (0.67 * s.length)));
  const epic = (s: string, color: string, size: number, top: number) => (
    <div style={{ fontFamily: `"Shirorekha Mandir", ${theme.fontFamily ?? "serif"}`, fontSize: size, lineHeight: 1.1, marginTop: top, textTransform: "uppercase", whiteSpace: verse ? undefined : "nowrap", ...devaStyle(s, theme, 46), ...flat(color, size > 60 ? 5 : 4), ...(verse ? { fontWeight: 700 } : {}) }}>
      {s.replace(/[‘’]/g, "'")}
    </div>
  );
  if (theme.lettering) return (
    <AbsoluteFill style={{
      padding: middle ? "0 130px 0 86px" : "170px 130px 0 86px", justifyContent: middle ? "center" : "flex-start", alignItems: "center", textAlign: "center",
      opacity: textIn, transform: `translateY(${lerp(24, 0, interpolate(f, [6, 20], [0, 1], clamp))}px)`,
    }}>
      {title && epic(title, GOLD, fit(title, 78), 0)}
      {caption && epic(caption, CREAM, fit(caption, title ? 54 : 66), title ? 12 : 0)}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{
      padding: middle ? "0 130px 0 86px" : "150px 130px 0 86px", justifyContent: middle ? "center" : "flex-start", alignItems: "center", textAlign: "center",
      opacity: textIn, transform: `translateY(${lerp(24, 0, interpolate(f, [6, 20], [0, 1], clamp))}px)`,
    }}>
      {title && (verse ? (
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, color: theme.accent, letterSpacing: "0.06em", textTransform: "uppercase", textShadow: shadow, ...devaStyle(title, theme, 46) }}>
          {title}
        </div>
      ) : (
        <>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.05, color: theme.accent, letterSpacing: "0.08em", textTransform: "uppercase", textShadow: shadow }}>
            {title}
          </div>
          <div style={{ width: 140, height: 3, marginTop: 14, background: theme.accent, boxShadow: "0 2px 8px rgba(0,0,0,.8)", opacity: 0.9 }} />
        </>
      ))}
      {caption && (verse ? (
        <div style={{ fontSize: 48, fontWeight: 700, marginTop: 18, color: theme.text, textShadow: shadow, ...devaStyle(caption, theme, 46) }}>{caption}</div>
      ) : (
        <div style={{ fontSize: 40, fontWeight: 700, marginTop: title ? 12 : 0, color: theme.text, letterSpacing: "0.04em", textShadow: shadow }}>{caption}</div>
      ))}
    </AbsoluteFill>
  );
};
