/** A sound effect from renderer/public/sfx/catalog.json: a bed under the scene or a one-shot at `at` seconds (after `word`, when given). */
export type SfxCue = { sound: string; at?: number; word?: string; volume?: number };
/** A planned picture (storyboard plan, approved before art); see schema/storyboard.schema.json. */
export type LoopShift = "grade-night" | "grade-ash" | "grade-red" | "flicker-off" | "flicker-on" | "darken";
export type Plan = {
  id: string; brief: string; figures?: string[]; setting?: string; clip?: boolean; transition?: string;
  /** v3.1 (owner, 2026-12-16): the first painting opens close on a face, an eye or an impossible object. */
  opener?: "face" | "eye" | "object";
  /** v3.1: the last painting (the loop) comes back with one change made in code (LoopShift.tsx). */
  loopShift?: LoopShift;
};
export type Motion = "push-in" | "pull-out" | "pan-left" | "pan-right" | "rise" | "fall";
/** One-take niches (owner, 2026-12-12): hold, one fast move starting on `word` (else 1 s in), hold. */
export type Snap = { word?: string; motion?: Motion; sec?: number };
/** One-take niches: the painting's one punch-in, a hard cut to a closer view of `focus` on `word` (else at the scene's start). */
export type Punch = { focus: { x: number; y: number }; zoom?: number; word?: string };
/** Insert crop (owner, 2026-12-19; niche format.inserts): a short close-up cut from an approved painting, shown over the
 * take from `word` for `sec` s (default 1), then back. `painting`: the plan id it is cut from (default: the scene's own). */
export type Insert = { word: string; focus: { x: number; y: number }; zoom?: number; sec?: number; painting?: string };

export type Visual =
  | { type: "text"; text: string; emphasis?: string }
  | { type: "stat"; value: string; label: string }
  | { type: "bars"; title?: string; items: { label: string; value: number }[] }
  | { type: "image"; src: string; caption?: string }
  | { type: "figure"; figure: string; caption?: string }
  | { type: "scene"; scene: string; title?: string; caption?: string }
  | {
      type: "painting";
      /** Full-screen painting (public path), shown cover-fit. Missing while the picture is only planned. */
      src?: string;
      /** The planned picture this scene shows (scenes with the same id share one painting). */
      plan?: Plan;
      /** Depth map for parallax (public path; scripts/art/make_depth.py). Without it the camera still moves, flat. */
      depth?: string;
      motion?: "push-in" | "pull-out" | "pan-left" | "pan-right" | "rise" | "fall";
      /** Point of interest the camera moves toward (0..1 across and down the painting). */
      focus?: { x: number; y: number };
      /** Parallax strength, 0..2 (default 1). */
      parallax?: number;
      /** Firelight flicker on warm, bright parts. */
      flicker?: boolean;
      /** One slow band of warm light crossing the painting. */
      sweep?: boolean;
      /** Flowing ripple where a mask is white (scripts/art/make_mask.py): clouds, cloth, water, flame. */
      ripple?: {
        /** Motion mask (public path), white = moves. */
        mask: string;
        /** Size of the ripple, 0..3 (default 1). */
        strength?: number;
        /** How fast it flows, 0..3 (default 1). */
        speed?: number;
        /** Size of the waves, 0.25..4 (default 1; bigger = smaller, busier waves). */
        scale?: number;
      };
      title?: string;
      caption?: string;
      /** Where the title and caption sit: top (default) or middle of the frame. */
      textPosition?: "top" | "middle";
      /** v3.1 (owner, 2026-12-16): the screen hook, 3-6 words on the first frame for HOOK_TEXT_SEC (first scene only). */
      hook?: string;
      /** The owner picked this picture in Studio; Fill leaves it (not used by the renderer). */
      keep?: boolean;
      /** Sound effects for this picture (renderer/src/sfx.tsx). */
      sfx?: SfxCue[];
      /** One-take niches: the fast camera move (Video.tsx resolves the word). */
      snap?: Snap;
      /** One-take niches: the second framing (one per painting). */
      punch?: Punch;
    }
  | {
      type: "clip";
      /** AI video clip made from an approved painting (public path, .mp4 with a keyframe on every frame;
       * scripts/art/fetch_clip.mjs). Shown cover-fit, muted. Missing while only planned. */
      src?: string;
      /** Length of the clip file in seconds (fetch_clip.mjs prints it; the validator checks it). */
      clipSec?: number;
      plan?: Plan;
      /** Clip shorter than its scenes: "slow" (default) plays it slower, down to 0.6x, then holds the
       * last frame; "hold" plays at normal speed, then holds the last frame. */
      fit?: "slow" | "hold" | "stretch";
      /** One-take niches: the painting this clip ends on (the next run's painting, or the first for the loop). */
      endSrc?: string;
      /** One-take niches (owner, 2026-12-13): the clip's own start painting. A clip too short for its run (below
       * 0.5x) opens on it, held live, and plays in the run's last part at 0.8x. Unused when the clip fits. */
      lead?: {
        src: string; depth?: string;
        /** The dolly (owner, 2026-12-13; fill sets it on every one-take clip): a slow one-way push
         * toward this point (painting uv) with depth parallax over the hold, eased back out while the clip plays.
         * With it, the lead is used whenever the clip would play below 0.8x. */
        dolly?: { x: number; y: number; zoom?: number };
      };
      /** Owner, 2026-12-14: seconds into the clip where it turns into the next painting (endSrc). When every
       * scene has one, the video is drawn as one track with each seam on the next scene's first frame
       * (clips/OneTake.tsx). */
      seam?: number;
      /** Continuous takes (owner, 2026-12-17, trial): on a take's first scene, seconds over which this take fades in
       * over the one before, which keeps playing under it (a superimposed hand-over). Default: half a second
       * (owner, 2026-12-21; was 4 frames, which popped). match_takes.py sets 0.5-1 s by how well the frames match. */
      blend?: number;
      /** Seamless joins (owner, 2026-12-21; docs/seamless-joins.md): on a take's first scene, its brightness at the
       * start of its fade as a factor of its own (the outgoing take's landing over this take's opening, 0.6-1.6); it
       * eases to 1 by the end of the fade plus half a second, so a darker or brighter landing does not pop.
       * match_takes.py --write sets it where the two differ by 5 % or more. */
      tone?: number;
      /** Hard cuts (owner, 2026-12-19; niche format.hardCuts): on a take's first scene, the take switches in on this
       * scene's first frame with no fade (match_takes.py --write sets it). */
      cut?: boolean;
      /** Insert crop (owner, 2026-12-19; niche format.inserts): clips/Insert.tsx. */
      insert?: Insert;
      /** Camera-led takes (owner, 2026-12-16): this scene's part of a take that spans several scenes, as seconds
       * into the file (from: default 0; to: default the file's end). seam stays a time in the whole file. */
      from?: number;
      to?: number;
      /** One-take niches: a light fast push over the clip's own motion. */
      snap?: Snap;
      /** The clip's last frame as a still (scripts/art/clip_tail.mjs), animated like a painting (depth parallax,
       * camera) once the clip has played, so a scene longer than its clip keeps moving instead of freezing
       * (owner, 2026-12-10). Without it the last frame holds. */
      tail?: { src: string; depth?: string; motion?: "push-in" | "pull-out" | "pan-left" | "pan-right" | "rise" | "fall" };
      title?: string;
      caption?: string;
      /** Where the title and caption sit: top (default) or middle of the frame. */
      textPosition?: "top" | "middle";
      /** v3.1 (owner, 2026-12-16): the screen hook, 3-6 words on the first frame for HOOK_TEXT_SEC (first scene only). */
      hook?: string;
      /** The owner picked this picture in Studio; Fill leaves it (not used by the renderer). */
      keep?: boolean;
      /** Sound effects for this picture (renderer/src/sfx.tsx). */
      sfx?: SfxCue[];
    };

export type Scene = {
  id: string;
  narration: string;
  /** Plays the niche's fixed intro/outro voice clip (handled by make_voice.py); its bookend video plays over it. */
  clip?: "intro" | "outro";
  durationSec: number;
  source?: string;
  /** Missing on intro/outro scenes (owner, 2026-11-26): they have no picture of their own. */
  visual?: Visual;
};

export type Theme = {
  background: string;
  text: string;
  accent: string;
  fontFamily?: string;
  captionHighlight?: string;
  look?: "flat" | "bronze";
  /** The Epic Paradox lettering for the screen hook and labels (lettering.ts); absent: the theme font, as before. */
  lettering?: "cream-gold";
};

export type CaptionWord = { text: string; start: number; end: number };

/** A video laid over the scenes on the timeline (intro/outro branding; written by make_voice.py). */
export type Overlay = { src: string; startSec: number; durationSec: number; volume?: number; holdLastFrame?: boolean; fadeOutSec?: number };

/** A quick transition (owner, 2026-12-21; docs/prd-quick-transitions.md): a short clip played at `rate` over the
 * pause make_voice.py adds after scene `after` (its last `sec` seconds), cut in, landing on the next take's first frame. */
/** Part L (owner, 2026-12-22): mode "over" plays over the narration (no time added); "pause" (default) after it. */
export type Transition = { after: string; sec: number; src?: string; clipSec?: number; until?: number; rate?: number; panel?: string; motion?: string; reason?: string; sfx?: string; mode?: "over" | "pause"; kind?: string };

export type Storyboard = {
  version: "1.0";
  meta: { title: string; slug: string; niche?: string; fps?: number; width?: number; height?: number };
  theme: Theme;
  audio?: {
    voice?: string | null;
    music?: string | null;
    musicVolume?: number;
    /** Music level in pauses of 0.9 s or more (default musicVolume x 1.6, about +4 dB; set it to musicVolume to keep the music flat). */
    musicGapVolume?: number;
    /** v3.1: a loop score as long as the video: played with 50 ms declicks instead of fades. */
    musicLoop?: boolean;
    /** Overall sound-effects level (default 1). */
    sfxVolume?: number;
    tts?: { engine?: string; voice?: string; speed?: number; lang?: string; align?: "whisper" | "estimate"; whisperModel?: string };
  };
  captions?: CaptionWord[];
  overlays?: Overlay[];
  transitions?: Transition[];
  /** Part L: one clip per painting, a chain of exact frames; played as takes. */
  clipChain?: boolean;
  scenes: Scene[];
};

export const sceneFrames = (s: Scene, fps: number) => Math.max(1, Math.round(s.durationSec * fps));
