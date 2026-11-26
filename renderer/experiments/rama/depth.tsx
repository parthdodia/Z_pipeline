// Depth parallax ("2.5D camera") for a keyed figure: a WebGL shader shifts each pixel by its
// depth from a Depth Anything V2 map, so near parts (face, hands, bow) move more than far ones.
// Grading (warm key, violet shadow, light sweep) is done in the shader so it stays on the figure.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uOffset;     // camera shift in uv units at depth 1
uniform float uFocus;     // depth that stays still
uniform float uZoom;      // extra scale for near parts (dolly feel)
uniform float uFlicker;
uniform float uSweep;     // -1 = off, else 0..1 across the figure
void main() {
  // Inverse warp: find the source pixel that lands here (fixed-point iteration).
  vec2 s = uv;
  for (int i = 0; i < 8; i++) {
    float d = texture2D(uDepth, s).r - uFocus;
    s = uv - uOffset * d - (uv - vec2(0.5, 0.45)) * uZoom * d;
  }
  if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) { gl_FragColor = vec4(0.0); return; }
  vec4 c = texture2D(uColor, s);           // premultiplied
  if (c.a < 0.002) { gl_FragColor = vec4(0.0); return; }
  vec3 rgb = c.rgb / c.a;
  // warm key from upper left, violet shadow lower right, darker toward the feet
  float diag = clamp((s.x + s.y) * 0.5, 0.0, 1.0);
  vec3 warm = vec3(1.08, 0.98, 0.86) * mix(1.0, uFlicker, 0.6);
  vec3 cool = vec3(0.78, 0.74, 0.98);
  rgb *= mix(warm, cool, smoothstep(0.25, 0.95, diag));
  rgb *= mix(1.0, 0.72, smoothstep(0.72, 1.0, s.y));
  // near parts catch a touch more of the key light
  rgb *= 0.94 + 0.12 * texture2D(uDepth, s).r;
  if (uSweep >= 0.0) {
    float x = (s.x * 0.45 + s.y * 0.55) - mix(-0.3, 1.3, uSweep);
    rgb += vec3(1.0, 0.82, 0.55) * 0.28 * exp(-x * x / 0.006) * uFlicker;
  }
  gl_FragColor = vec4(rgb * c.a, c.a);
}`;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error(`Could not load ${src.slice(0, 80)}`));
    i.src = src;
  });

type Props = {
  colorSrc: string; // keyed cutout (data URL)
  depthFile: string; // public path of the depth PNG
  width: number;
  height: number;
  offset: [number, number];
  zoom?: number;
  focus?: number;
  flicker?: number;
  sweep?: number | null;
};

type GLState = { gl: WebGLRenderingContext; prog: WebGLProgram };

export const DepthFigure: React.FC<Props> = ({ colorSrc, depthFile, width, height, offset, zoom = 0, focus = 0.35, flicker = 1, sweep = null }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender(`depth ${depthFile}`));
  const [st, setSt] = useState<GLState | null>(null);

  useEffect(() => {
    let dead = false;
    Promise.all([loadImage(colorSrc), loadImage(staticFile(depthFile))])
      .then(([color, depth]) => {
        if (dead || !canvas.current) return;
        const gl = canvas.current.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true, alpha: true });
        if (!gl) throw new Error("WebGL unavailable (try --gl=angle)");
        const sh = (type: number, src: string) => {
          const s = gl.createShader(type)!;
          gl.shaderSource(s, src); gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
          return s;
        };
        const prog = gl.createProgram()!;
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const tex = (unit: number, img: HTMLImageElement, premult: boolean, name: string) => {
          const t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premult);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.uniform1i(gl.getUniformLocation(prog, name), unit);
        };
        tex(0, color, true, "uColor");
        tex(1, depth, false, "uDepth");
        setSt({ gl, prog });
      })
      .catch((e) => cancelRender(e));
    return () => { dead = true; };
  }, [colorSrc, depthFile]);

  useLayoutEffect(() => {
    if (!st) return;
    const { gl, prog } = st;
    const u = (n: string) => gl.getUniformLocation(prog, n);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u("uOffset"), offset[0], offset[1]);
    gl.uniform1f(u("uFocus"), focus);
    gl.uniform1f(u("uZoom"), zoom);
    gl.uniform1f(u("uFlicker"), flicker);
    gl.uniform1f(u("uSweep"), sweep ?? -1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.finish();
  });

  useEffect(() => { if (st) continueRender(handle); }, [st, handle]);

  return <canvas ref={canvas} width={Math.round(width)} height={Math.round(height)} style={{ width, height, display: "block" }} />;
};
