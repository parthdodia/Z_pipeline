// Sound effects (owner, 2026-12-09): the sfx cues of painting and clip scenes, from the library in
// public/sfx/ (made by scripts/sfx/make_sfx.py). A bed (a loop: rain, fire, a river) plays under its scene
// and runs on without a break through the following scenes that have the same bed, changing level smoothly
// if their volumes differ; it fades in and out at the run's ends. A one-shot plays once at its moment: `at`
// seconds into the scene, or after the cue's `word` is spoken (from the captions, so it follows a new voice run).
// Everything dips a little under speech (the same speech spans as the music) so the narration stays clear,
// and audio.sfxVolume scales it all (set at the preview).
import { Audio, Sequence, staticFile } from "remotion";
import catalog from "../public/sfx/catalog.json";
import { musicLevelAt, type Span } from "./music";
import { sceneFrames, type SfxCue, type Storyboard } from "./types";

type Entry = { file: string; loop: boolean; seconds: number };
const SOUNDS = (catalog as { sounds: Record<string, Entry> }).sounds;

const BED_VOLUME = 0.35;
const SHOT_VOLUME = 0.6;
const BED_DUCK = 0.55; // beds under speech: about -5 dB
const SHOT_DUCK = 0.85;
const FADE_IN = 0.6; // seconds
const FADE_OUT = 0.8;
const RAMP = 0.4; // level change between scenes of one run

type Bed = { sound: string; start: number; end: number; lastScene: number; levels: { from: number; vol: number }[] };
type Shot = { sound: string; from: number; frames: number; vol: number; key: string };

const cuesOf = (sb: Storyboard, i: number): SfxCue[] => {
  const v = sb.scenes[i].visual as { sfx?: SfxCue[] } | undefined;
  return sb.scenes[i].clip ? [] : (v?.sfx ?? []);
};

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/** Seconds after the scene's start at which `word` is first spoken in it (0 if it is not found). */
export function wordStart(sb: Storyboard, word: string, start: number, end: number): number {
  const want = norm(word);
  const w = (sb.captions ?? []).find((c) => c.start >= start - 0.05 && c.start < end && norm(c.text) === want);
  return w ? Math.max(0, w.start - start) : 0;
}

export function sfxPlan(sb: Storyboard, fps: number, total: number) {
  const beds: Bed[] = [];
  const shots: Shot[] = [];
  const open = new Map<string, Bed>();
  let cursor = 0;
  sb.scenes.forEach((scene, i) => {
    const from = cursor;
    const frames = sceneFrames(scene, fps);
    cursor += frames;
    const here = new Set<string>();
    for (const [k, cue] of cuesOf(sb, i).entries()) {
      const e = SOUNDS[cue.sound];
      if (!e) continue; // validate-storyboard refuses unknown sounds before a render
      const at = from + Math.round(((cue.word ? wordStart(sb, cue.word, from / fps, (from + frames) / fps) : 0) + (cue.at ?? 0)) * fps);
      if (e.loop) {
        here.add(cue.sound);
        const vol = cue.volume ?? BED_VOLUME;
        const run = open.get(cue.sound);
        if (run && run.lastScene === i - 1) {
          run.end = from + frames;
          run.lastScene = i;
          run.levels.push({ from: at, vol });
        } else {
          const b: Bed = { sound: cue.sound, start: at, end: from + frames, lastScene: i, levels: [{ from: at, vol }] };
          beds.push(b);
          open.set(cue.sound, b);
        }
      } else {
        const len = Math.ceil(e.seconds * fps) + 2;
        shots.push({ sound: cue.sound, from: at, frames: Math.max(1, Math.min(len, total - at)), vol: cue.volume ?? SHOT_VOLUME, key: `${scene.id}-${k}` });
      }
    }
    // a bed missing from this scene ends its run
    for (const [id, b] of open) if (!here.has(id) && b.lastScene !== i) open.delete(id);
  });
  return { beds: beds.filter((b) => b.end > b.start), shots: shots.filter((s) => s.from < total) };
}

/** A bed's level at absolute frame t: the level of the scene it is in, ramping from the one before. */
function bedLevel(b: Bed, t: number, fps: number): number {
  let idx = 0;
  for (let k = 0; k < b.levels.length; k++) if (b.levels[k].from <= t) idx = k;
  const cur = b.levels[idx];
  if (idx === 0) return cur.vol;
  const prev = b.levels[idx - 1].vol;
  const x = Math.min(1, (t - cur.from) / (RAMP * fps));
  return prev + (cur.vol - prev) * x;
}

export const SoundEffects = ({ sb, fps, total, spans }: { sb: Storyboard; fps: number; total: number; spans: Span[] }) => {
  const { beds, shots } = sfxPlan(sb, fps, total);
  const master = sb.audio?.sfxVolume ?? 1;
  return (
    <>
      {beds.map((b) => {
        const len = b.end - b.start;
        return (
          <Sequence key={`bed-${b.sound}-${b.start}`} from={b.start} durationInFrames={len} name={`sfx ${b.sound}`}>
            <Audio
              src={staticFile(SOUNDS[b.sound].file)}
              loop
              loopVolumeCurveBehavior="extend"
              volume={(f) => {
                const t = b.start + f;
                const edge = Math.min(1, f / (FADE_IN * fps), (len - f) / (FADE_OUT * fps));
                return Math.max(0, master * bedLevel(b, t, fps) * edge * musicLevelAt(t / fps, spans, BED_DUCK, 1));
              }}
            />
          </Sequence>
        );
      })}
      {shots.map((s) => (
        <Sequence key={`shot-${s.key}`} from={s.from} durationInFrames={s.frames} name={`sfx ${s.sound}`}>
          <Audio src={staticFile(SOUNDS[s.sound].file)}
            volume={(f) => master * s.vol * musicLevelAt((s.from + f) / fps, spans, SHOT_DUCK, 1)} />
        </Sequence>
      ))}
    </>
  );
};
