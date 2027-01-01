import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Fonts shipped with the renderer (renderer/public/fonts). Add a face here to use it in a theme.
const FONT_FACES = `
@font-face { font-family: "Cinzel"; src: url("${staticFile("fonts/cinzel/Cinzel.ttf")}") format("truetype"); font-weight: 400 900; }
`;
import { sceneFrames, type LoopShift, type Overlay, type Storyboard } from "./types";
import { SceneView } from "./scenes/SceneView";
import { Captions } from "./Captions";
import { Painting, type PaintingVisual } from "./paintings/Painting";
import { Clip, type ClipVisual } from "./clips/Clip";
import { OneTakeTrack, oneTakeSchedule, TakeTrack, takeSchedule, transitionSchedule } from "./clips/OneTake";
import { InsertTrack, insertSchedule } from "./clips/Insert";
import { SceneTitle } from "./paintings/Painting";
import { HOOK_TEXT_SEC, HookText } from "./HookText";
import { LETTERING_FACES } from "./lettering";
import { LoopShiftLayer } from "./LoopShift";
import { musicLevelAt, musicLevels, speechSpans } from "./music";
import { SoundEffects } from "./sfx";
import { runCameras } from "./camera";
import { Fragment, useMemo } from "react";

// Fill the vertical frame whatever the source shape: a 9:16 clip is scaled up, a landscape
// file is centre-cropped (a portrait clip pillarboxed inside 16:9 loses only its black bars).
const FILL = { width: "100%", height: "100%", objectFit: "cover" as const };

// An overlay that fades in over its first `fadeIn` frames (the outro video over the last picture) and/or
// out over its last `fade` frames (an intro video cut at the end of its scene).
const Fading = ({ frames, fade, fadeIn = 0, children }: { frames: number; fade: number; fadeIn?: number; children: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const opacity = Math.min(
    fade ? interpolate(frame, [frames - fade, frames], [1, 0], c) : 1,
    fadeIn ? interpolate(frame, [0, fadeIn], [0, 1], c) : 1,
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

// The outro: when a bookend video plays over the outro scene (make_voice.py starts it with the sign-off
// voice, after the pause), the outro scene's own picture is never shown. The last story picture stays
// on through the pause (held, not re-timed: its clip keeps its approved speed) and the outro video
// fades in over it. Before, the outro scene's picture flashed for the pause and the video cut in hard.
const OUTRO_FADE_SEC = 0.5;

type OutroCover = { scene: number; overlay: number; holdFrames: number; fadeFrames: number };

const outroCover = (sb: Storyboard, fps: number): OutroCover | null => {
  const i = sb.scenes.length - 1;
  if (i < 1 || sb.scenes[i].clip !== "outro") return null;
  const start = sb.scenes.slice(0, i).reduce((n, s) => n + sceneFrames(s, fps), 0);
  const end = start + sceneFrames(sb.scenes[i], fps);
  const overlay = (sb.overlays ?? []).findIndex((o) => {
    const f = Math.round(o.startSec * fps);
    return f >= start && f < end;
  });
  if (overlay < 0) return null;
  const fadeFrames = Math.round(OUTRO_FADE_SEC * fps);
  // hold until the video is fully in (a frame of margin)
  return { scene: i, overlay, holdFrames: Math.round(sb.overlays![overlay].startSec * fps) - start + fadeFrames + 1, fadeFrames };
};

// The intro, the same way (owner, 2026-11-26: intro/outro scenes have no picture of their own): when a
// bookend video plays over the first `intro` scene, that scene's picture is not drawn, and the next
// scene's picture appears, frozen on its first frame, under the intro video's fade-out, then plays from
// its start when its scene begins (it no longer plays unseen under the intro).
type IntroCover = { scene: 0; lead: number };

const introCover = (sb: Storyboard, fps: number): IntroCover | null => {
  if (sb.scenes.length < 2 || sb.scenes[0].clip !== "intro") return null;
  const end = sceneFrames(sb.scenes[0], fps);
  const o = (sb.overlays ?? []).find((x) => Math.round(x.startSec * fps) < end);
  if (!o) return null;
  const oEnd = Math.round(o.startSec * fps) + Math.max(1, Math.round(o.durationSec * fps));
  const opaqueUntil = oEnd - Math.round((o.fadeOutSec ?? 0) * fps);
  return { scene: 0, lead: Math.max(0, Math.min(end, end - opaqueUntil)) };
};

const OverlayVideo = ({ o, fps, total, fadeInFrames = 0 }: { o: Overlay; fps: number; total: number; fadeInFrames?: number }) => {
  const from = Math.round(o.startSec * fps);
  const len = Math.max(1, Math.round(o.durationSec * fps));
  const volume = o.volume ?? 1;
  const fade = Math.round((o.fadeOutSec ?? 0) * fps);
  return (
    <>
      <Sequence from={from} durationInFrames={len} name={`overlay ${o.src}`}>
        <Fading frames={len} fade={fade} fadeIn={fadeInFrames}>
          <OffthreadVideo src={staticFile(o.src)} style={FILL} volume={volume} muted={volume === 0} />
        </Fading>
      </Sequence>
      {o.holdLastFrame && from + len < total ? (
        <Sequence from={from + len} name={`hold ${o.src}`}>
          <AbsoluteFill>
            <Freeze frame={len - 1}>
              <OffthreadVideo src={staticFile(o.src)} style={FILL} muted />
            </Freeze>
          </AbsoluteFill>
        </Sequence>
      ) : null}
    </>
  );
};

// Painting and clip scenes: consecutive scenes with the same painting (or the same clip) form one
// "run" and share one continuous camera move (or one playthrough of the clip); a change of
// picture crossfades over XFADE frames (the outgoing scene is held under the incoming one);
// anything else fades from or to the background.
const XFADE = 12;
const EDGE_FADE = 8;
// One take (format.camera "one-take"; owner, 2026-12-12): a clip with an endSrc ends on the painting the next
// picture starts from, so the join needs only a few frames to hide small differences; and when the last clip
// lands back on the first painting (the loop), the video neither fades in nor out, so the replay is seamless.
const JOIN_FADE = 3;
// The dolly (owner, 2026-12-13; on when a clip has lead.dolly, which fill sets in one-take videos): the AI's last frame only approximates the next
// painting (redrawn details, softer), so the join dissolves over half a second instead of 3 frames.
const JOIN_FADE_DOLLY = 15;

type PaintRun = { runOffset: number; runFrames: number; fadeIn: number; fadeOut: number; extend: number; runStart: number };

const paintingRuns = (scenes: Storyboard["scenes"], fps: number, cover: OutroCover | null, intro: IntroCover | null): (PaintRun | null)[] => {
  const src = (i: number) => {
    if (cover && i === cover.scene) return null; // covered by the outro video: not drawn
    if (intro && i === intro.scene) return null; // covered by the intro video: not drawn
    const v = scenes[i]?.visual;
    // a planned picture with no file yet is not part of a run (SceneView draws a placeholder card)
    return v && (v.type === "painting" || v.type === "clip") && v.src ? `${v.type}:${v.src}` : null;
  };
  const out: (PaintRun | null)[] = [];
  const joinFade = scenes.some((sc) => sc.visual?.type === "clip" && !!sc.visual.lead?.dolly) ? JOIN_FADE_DOLLY : JOIN_FADE;
  const endsOn = (k: number) => { const v = scenes[k]?.visual; return v?.type === "clip" && !!v.endSrc; };
  // the loop: the last picture is a one-take clip, and nothing is drawn after it
  const lastPic = [...scenes.keys()].reverse().find((k) => src(k));
  const loop = lastPic !== undefined && lastPic === scenes.length - 1 && endsOn(lastPic);
  let i = 0;
  while (i < scenes.length) {
    const s = src(i);
    if (!s) { out.push(null); i++; continue; }
    let j = i;
    while (j + 1 < scenes.length && src(j + 1) === s) j++;
    const lens = scenes.slice(i, j + 1).map((sc) => sceneFrames(sc, fps));
    const runFrames = lens.reduce((a, b) => a + b, 0);
    const prev = src(i - 1), next = src(j + 1);
    const inJoin = endsOn(i - 1) ? joinFade : XFADE, outJoin = endsOn(j) ? joinFade : XFADE;
    let off = 0;
    for (let n = i; n <= j; n++) {
      const last = n === j;
      const held = last && !!cover && n === cover.scene - 1; // stays on under the outro video's fade-in
      out.push({
        runOffset: off,
        runFrames,
        // the first picture after a covered intro is revealed by the intro video's fade-out
        fadeIn: n === i ? (prev ? inJoin : (intro && n === intro.scene + 1) || (loop && i === 0) ? 0 : EDGE_FADE) : 0,
        fadeOut: last && !next && !held && !loop ? EDGE_FADE : 0,
        extend: held ? cover!.holdFrames : last && next ? outJoin : 0,
        runStart: i,
      });
      off += lens[n - i];
    }
    i = j + 1;
  }
  return out;
};

export const Video = (sb: Storyboard) => {
  const { fps, durationInFrames } = useVideoConfig();
  const cover = outroCover(sb, fps);
  const intro = introCover(sb, fps);
  const runs = paintingRuns(sb.scenes, fps, cover, intro);
  // one-take snaps and punch-ins per run (camera.ts); empty for other niches, which keep their drift
  const cams = runCameras(sb, fps, runs.map((r) => r?.runStart ?? -1));
  // depend on the parts used: the props object itself is new on every render
  const spans = useMemo(() => speechSpans({ captions: sb.captions, scenes: sb.scenes } as Storyboard, fps), [sb.captions, sb.scenes, fps]);
  const music = musicLevels(sb);
  // Owner, 2026-12-14: the seam-aligned one take, drawn as one track (clips/OneTake.tsx)
  const oneTake = useMemo(() => oneTakeSchedule(sb, fps), [sb, fps]);
  // Owner, 2026-12-17: camera-led takes play continuously and cut on matching frames (clips/OneTake.tsx TakeTrack)
  const takes = useMemo(() => takeSchedule(sb, fps), [sb, fps]);
  // Owner, 2026-12-21: quick transitions between takes, played at 2x over the pause after their scene (docs/prd-quick-transitions.md)
  const transitions = useMemo(() => transitionSchedule(sb, fps), [sb, fps]);
  // Owner, 2026-12-19: insert crops over the picture (clips/Insert.tsx; niche format.inserts)
  const inserts = useMemo(() => insertSchedule(sb, fps), [sb, fps]);
  // v3.1 (owner, 2026-12-16): the screen hook on the first spoken scene, the loop shift on the last painting, and a
  // loop score (audio.musicLoop) played without fades; storyboards without them render as before
  const firstSpoken = sb.scenes.findIndex((s) => !s.clip);
  const hookText = firstSpoken >= 0 ? ((sb.scenes[firstSpoken].visual as { hook?: string } | undefined)?.hook ?? "") : "";
  const hookFrom = firstSpoken > 0 ? sb.scenes.slice(0, firstSpoken).reduce((a, sc) => a + sceneFrames(sc, fps), 0) : 0;
  const planOfScene = (s: Storyboard["scenes"][number]) => (s.visual as { plan?: { loopShift?: LoopShift } } | undefined)?.plan;
  const lastPlanned = [...sb.scenes].reverse().find((s) => planOfScene(s));
  const shiftKind = lastPlanned ? planOfScene(lastPlanned)?.loopShift : undefined;
  const fadeIn = sb.audio?.musicLoop ? 0.05 : 1, fadeOut = sb.audio?.musicLoop ? 0.05 : 2;
  let cursor = 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: sb.theme.background,
        backgroundImage: sb.theme.look === "bronze" ? "radial-gradient(circle at 50% 30%, #2a2420 0%, #120f0d 70%, #070605 100%)" : undefined,
        fontFamily: sb.theme.fontFamily ?? "Inter, Arial, sans-serif",
      }}
    >
      <style>{sb.theme.lettering ? FONT_FACES + LETTERING_FACES : FONT_FACES}</style>
      {takes ? <TakeTrack takes={takes} theme={sb.theme} transitions={transitions} /> : oneTake && <OneTakeTrack items={oneTake} theme={sb.theme} />}
      {inserts.length > 0 && <InsertTrack items={inserts} theme={sb.theme} />}
      {oneTake && sb.scenes.map((scene, i) => {
        const frames = sceneFrames(scene, fps);
        const from = sb.scenes.slice(0, i).reduce((a, sc) => a + sceneFrames(sc, fps), 0);
        const v = scene.visual as ClipVisual;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={frames} name={scene.id}>
            <SceneTitle title={v.title} caption={v.caption} theme={sb.theme} position={v.textPosition} afterSec={v.hook ? HOOK_TEXT_SEC : 0} />
          </Sequence>
        );
      })}
      {!oneTake && sb.scenes.map((scene, i) => {
        const frames = sceneFrames(scene, fps);
        const from = cursor;
        cursor += frames;
        if ((cover && i === cover.scene) || (intro && i === intro.scene)) return null; // under its bookend video
        const run = runs[i];
        const v = scene.visual;
        const content = run && v?.type === "painting"
          ? <Painting visual={v as PaintingVisual} theme={sb.theme} frames={frames} runOffset={run.runOffset}
              runFrames={run.runFrames} fadeIn={run.fadeIn} fadeOut={run.fadeOut} camera={cams[i]} />
          : run && v?.type === "clip"
          ? <Clip visual={v as ClipVisual} theme={sb.theme} frames={frames} runOffset={run.runOffset}
              runFrames={run.runFrames} fadeIn={run.fadeIn} fadeOut={run.fadeOut} camera={cams[i]} />
          : <SceneView scene={scene} theme={sb.theme} frames={frames} />;
        const extend = run ? run.extend : cover && i === cover.scene - 1 ? cover.holdFrames : 0;
        // the first picture after a covered intro: shown frozen on its first frame under the intro's fade-out
        const lead = intro && i === intro.scene + 1 ? Math.min(intro.lead, from) : 0;
        return (
          <Fragment key={scene.id}>
            {lead > 0 && (
              <Sequence from={from - lead} durationInFrames={lead} name={`${scene.id} (under the intro fade)`}>
                <Freeze frame={0}>{content}</Freeze>
              </Sequence>
            )}
            <Sequence from={from} durationInFrames={frames + extend} name={scene.id}>{content}</Sequence>
          </Fragment>
        );
      })}

      {(sb.overlays ?? []).map((o, i) => (
        <OverlayVideo key={`${o.src}-${i}`} o={o} fps={fps} total={durationInFrames} fadeInFrames={cover?.overlay === i ? cover.fadeFrames : 0} />
      ))}

      {shiftKind && <LoopShiftLayer kind={shiftKind} total={durationInFrames} />}

      {hookText && (
        <Sequence from={hookFrom} durationInFrames={Math.round(HOOK_TEXT_SEC * fps)} name="screen hook">
          <HookText text={hookText} theme={sb.theme} />
        </Sequence>
      )}

      {sb.captions && sb.captions.length > 0 ? <Captions words={sb.captions} theme={sb.theme} hideUntil={hookText ? hookFrom / fps + HOOK_TEXT_SEC : 0} /> : null}

      {sb.audio?.voice ? <Audio src={staticFile(sb.audio.voice)} /> : null}
      {/* sound effects: the scenes' sfx cues, under the voice (sfx.tsx) */}
      <SoundEffects sb={sb} fps={fps} total={durationInFrames} spans={spans} />
      {sb.audio?.music ? (
        <Audio
          src={staticFile(sb.audio.music)}
          loop
          // keep counting frames across loops, so the speech timing and fades stay on the video's clock
          loopVolumeCurveBehavior="extend"
          // approved level under speech, a little higher in long pauses (music.ts); fade in over 1 s
          // and out over the last 2 s so the music never starts or stops abruptly (a loop score: 50 ms declicks only)
          volume={(f) => musicLevelAt(f / fps, spans, music.base, music.gap) * Math.min(1, f / fps / fadeIn, (durationInFrames - f) / (fadeOut * fps))}
        />
      ) : null}
    </AbsoluteFill>
  );
};
