# PRD: one-take camera style for The Gods' Doomsday

| | |
|---|---|
| Status | Phases 0-3 built 2026-12-12 (schema, validator, renderer, skills, Studio); phase 4 (the paid trial) waits for episode 1's approved paintings. 2026-12-13: R4a, the lead, added after Ragnarök's 5 s clips came out too short for their voiced scenes; R4b, the dolly, approved by the owner after the out/trials/ragnarok-dolly renders (v3) |
| Niche | `gods-doomsday` only, behind a config switch; other niches unchanged |
| Decisions | [gods-doomsday-camera-style.md](gods-doomsday-camera-style.md) (owner, 2026-12-12) |
| Touches | `schema/`, `scripts/`, `renderer/src/`, storyboard and art skills, Studio (`ui/`): a pipeline change the owner asked for |

## 1. Summary
Each gods-doomsday video plays as **one continuous take**: every AI clip starts on one approved painting
and ends on the next, and the last clip lands back on the first painting so the replay is seamless. On
top of that the camera follows a **hold, snap, hold** rhythm: it rests, makes one fast move on a chosen
narration word, and rests again. Paintings can show a **second framing** (a punch-in). The paintings
stay the anchors (gate 2); the clips are the transitions between them (gate 3).

## 2. Why
- Today a video is a row of separate shots: painting scenes drift slowly, clips start on their painting
  and end wherever the model leaves them, and scenes crossfade. It reads as a slideshow with motion.
- The idea comes from Instagram reels about another creator's camera grammar. The useful parts are a
  camera that feels like it moves through a 3D world, fixed frames ("pins") that stop the model's camera
  from floating, and motion that comes in short bursts.
- The series targets film fans new to myth, who are used to cinematic, continuous camera work.

## 3. Goals
1. One continuous take per video: no visible seam between clips, and a seamless loop on replay.
2. Motion in bursts: a fast move every scene, landing on a narration word, with holds around it.
3. Characters stay on model through every transition (the references reach clips through the paintings).
4. The budget stays as it is: at most 10 paintings, 10 clips and 1,200 credits per video.
5. The five gates stay as they are, and a bad clip can still be redone alone.

## 4. Non-goals
- Copying the other creator's art style (flat comic), characters, stories or 90-105 s length.
- New vendors (Kie AI, direct MiniMax API) or clips with more than two pinned frames.
- Orbit shots (they need 4 pins and front, side and back paintings).
- Any change to other niches before the owner opens the style to them.
- An A/B test: the owner adopted the style for the whole series.

## 5. How it works (one video)
1. **Plan (automatic after gate 1):** the storyboard plan designs up to 10 paintings as a **sequence**.
   Each painting can be reached from the one before it (a shared element, a matching composition or a
   threshold), and each pair gets a transition type. The last pair is the loop (painting N back to 1).
   Each scene names a **snap word** and a move.
2. **Character sheets and paintings, then gate 2** (as today): the owner approves the paintings, which
   are now the pins.
3. **Transition clips, then gate 3:** clip k uses `startFrame` = painting k and `endFrame` = painting k+1
   (PixVerse V6). That makes 10 clips: 9 transitions plus the loop. They are submitted together, and any one
   can be redone alone.
4. **Fill (automatic):** puts each clip into its painting's scenes, with the painting it lands on.
5. **Voice, then render:** each clip is sped up or slowed down so that painting k+1 arrives exactly when its
   scene starts, and the camera snaps on each scene's word.

## 6. Requirements

### 6.1 Config and schema (`schema/niche-config.schema.json`, `schema/storyboard.schema.json`)
Field names below are proposals; finalise them in the build plan.
- **R1** Niche config `format.camera`: `"drift"` (default, today's behaviour) or `"one-take"`. Only
  gods-doomsday sets `"one-take"`. Everything below applies only when it is set.
- **R2** Plan `transition`: one of `push-eye` (into an eye or a detail), `pull-out` (a reveal of scale),
  `doorway` (through a threshold: door, cave mouth, crack in the ice), `match-cut` (same shape, new thing:
  snow to ash, link to chain), `cut` (a plain join where no other fits) and `loop` (the last pair only).
  It describes how this painting hands over to the next one.
- **R3** Clip visual `endSrc`: the painting the clip lands on (the next run's painting). Fill sets it.
- **R4** Clip `fit: "stretch"`: the playback rate is `clipSec / runSec`, held to **0.5x-1.2x**.
- **R4a** (owner, 2026-12-13) The lead: every one-take clip carries `lead` (its own start painting and depth map,
  set by fill). When the R4 rate would fall below 0.5x, the run opens on that painting, held live (depth breathing,
  the snaps pushing in), and the clip plays at 0.8x in the run's last part, cross-fading in over 6 frames (its first
  frame is the same painting) and still landing on `endSrc` as the next scene starts. Hold, one big move, hold.
  This replaces "make a 10 s clip" as the default fix (10 s clips stay an option); the validator accepts a slow
  clip only with a lead.
- **R4b** (owner, 2026-12-13, after trial renders in `out/trials/ragnarok-dolly/`, removed 2026-12-14) The dolly: the lead carries
  `dolly {x, y, zoom?}` (fill sets it from the painting). It replaces the hold's breathing and the snap's
  in-and-out bounce, which looked jerky:
  - the hold is a slow one-way push from full frame to 1.14x toward the point, with depth parallax that fades
    out before the hand-over; the snap word only quickens the push;
  - the lead is used whenever the clip would play below 0.8x, so clips play near natural speed;
  - the clip starts at the push's framing and eases back to full frame while it plays, so it lands full-frame on
    `endSrc`;
  - the clip's speed eases in (first 10%) and out (last 25%), so it settles onto the next painting instead of
    stopping dead, and each output frame blends the two nearest clip frames (24 fps clips in a 30 fps video had a
    repeated frame about every third frame);
  - scene joins after such clips dissolve over 15 frames, and the next lead painting starts with a short focus
    pull from the clip's softness.
  Measured on Ragnarök: the largest frame-to-frame change at a join fell from 4-19 to 2-7. Hard cuts inside an AI
  clip stay (a clip redo at gate 3).
- **R5** Scene camera `snap`: `{ "word": "<a word of this scene's narration>", "motion": "push-in" |
  "pull-out" | "pan-left" | "pan-right" | "rise" | "fall", "sec": 0.6 }`. The word is found like sfx
  word cues (`renderer/src/sfx.tsx`).
- **R6** Painting `framings`: at most **2** (the first is the default; the second is a punch-in with its own
  `focus`), switched by a hard cut on a snap or at a scene boundary.

### 6.2 Validation (`scripts/validate-storyboard.mjs`, `scripts/check-niche.mjs`)
- **R7** In one-take mode, refuse a storyboard where:
  - a clip's `endSrc` is not the next run's painting, or the last clip does not land on painting 1 (`loop`);
  - a painting has more than 2 framings;
  - a snap word is not in its scene's narration;
  - a plan item has no `transition`;
  - a clip's stretch rate would fall outside 0.5x-1.2x after voicing. The fix is a 10 s clip, or splitting
    or merging scenes.
- **R8** `--plan` mode accepts placeholders as today. check-niche accepts `format.camera`.

### 6.3 Storyboard skill (`.claude/skills/storyboard/SKILL.md`)
- **R9** In one-take mode the plan:
  - plans the paintings as a sequence, with neighbours compatible for a transition;
  - picks a `transition` per pair;
  - adds the loop;
  - names a snap word and move per scene (on the action word: "snaps", "swallows", "sounds");
  - adds a second framing only where it helps.
- **R10** The clip brief per pair says what happens **between** the two paintings, cause before effect
  ("first the horn sounds, then the wolves answer"), where key props rest and who moves them (existing
  rules), and that the caption band (just above the bottom fifth) stays calm.
- **R11** Fill sets `endSrc`, `fit: "stretch"` and the snap. It no longer makes `tail`s in this mode,
  because the next painting takes over.

### 6.4 Art skill (`.claude/skills/art/SKILL.md`, `art/README.md`)
- **R12** Clips are made painting to painting with PixVerse V6 image2video (`startFrame` + `endFrame`, 720p,
  no audio). Each prompt opens with the lore (existing rule), then the transition, written in order.
- **R13** Clip length per pair is 5 s by default, or **10 s** when the run is longer than 5 s / 0.5 =
  10 s. Clip lengths come from the plan's estimated scene times (words / `wordsPerSecond`).
- **R14** The budget estimate counts 10 clips at their real lengths. Before the first spend, quote the exact
  price with an end frame using `openart_model_cost`. Trim order when over the cap: (1) cheaper paintings,
  (2) shorter clips where stretching allows, (3) drop the loop clip (the video then ends on painting N with a
  snap), (4) stop and ask. Never drop a middle transition.
- **R15** A bad clip is redone alone, with the same two paintings and a new name (`-v2`).
- **R16** Add the cause-before-effect and calm-caption-band rules to `art/README.md` for every niche: they
  cost nothing.

### 6.5 Renderer (`renderer/src/`)
- **R17** `Clip.tsx`: `fit: "stretch"` plays the clip at the R4 rate across its run, so its last frame
  arrives on the run's last frame. No tail.
- **R18** `Video.tsx`: in one-take mode the join between a clip and the next painting run has no
  visible crossfade. The clip's last frame is meant to match the next painting; a crossfade of 2-3 frames
  hides small differences.
- **R19** `Painting.tsx` and `Clip.tsx`: the snap camera holds, then moves over `sec` (ease-out) starting
  on the snap word's time from the voiced captions, then holds. On clips it is a light overlay (scale
  only) so it does not fight the clip's own motion.
- **R20** A second framing is a hard cut to the second `focus`, on the snap or at a scene boundary.
- **R20a** **The seam (owner, 2026-12-14; replaces R17's timing when every clip has one).** A one-take clip
  spends its last 1.5-2 s becoming the next painting, so a clip fitted inside its own scene shows the next
  scene's picture before its words. Each clip now has `seam`, the seconds into it where it turns (picked by Fill
  from `scripts/art/seam_sheet.py`'s sheets). `clips/OneTake.tsx` draws the video as one track: every clip is
  slid so its seam lands on the next scene's first frame; each scene shows the previous clip's arrival, a dolly
  hold on its painting (push toward `lead.dolly`, depth parallax, as long as the scene allows), then its own
  clip at 0.9x (up to 1.2x where a scene is short), dissolving into the painting under it; the last clip's end
  wraps to the start (the loop). Titles and captions stay per scene. Chosen by the owner over the 50 s
  shortened script and the mid-scene hold after trials in `out/trials/ragnarok-seam/` (Ragnarok, 92 s; trial files removed 2026-12-14, the final is `FinalCut/31-ragnarok/ragnarok-v1.mp4`).
- **R21** Renders stay repeatable (exact frame per output frame, as today). A video in drift mode renders
  exactly as before.

### 6.6 Studio (`ui/`)
- **R22** The Art tab's clips table and the gate-3 grid show each clip between its start and end
  paintings, with its transition type. A bad clip can be redone alone, as today.
- **R23** The Storyboard card shows each pair's transition and each scene's snap word, editable without a
  new voice run. These are visual changes, copied into the voiced storyboard by `syncVoiced`.
- **R24** Gate hashes and approvals behave as today. Studio never approves for the owner.

## 7. Rollout
| Phase | What | Cost | Done when |
|---|---|---|---|
| 0 | Config and schema (R1-R8) | free | validators refuse the R7 cases; other niches pass unchanged |
| 1 | Renderer (R17-R21), tested on paintings and clips that already exist in a test storyboard under `out/trials/` | free | a test render shows stretch, snap and framing working; a drift-mode video renders identical to before |
| 2 | Storyboard and art skills (R9-R16) | free | a plan for episode 1 passes `--plan` with transitions, snaps and the loop |
| 3 | Studio (R22-R24) | free | gate 3 shows the pairs; redoing one clip works |
| 4 | **Trial:** one transition on episode 1's approved paintings | about 70 credits | the owner judges the join and the motion at full size |
| 5 | Episode 1 in full, through gates 3-5 | within the 1,200 cap | the owner approves the preview |
| 6 | Review after a few episodes; the owner decides on other niches | | |

Phases 0-3 run alongside episode 1's fact sheet, script and paintings (gates 1-2 do not depend on them).

## 8. Acceptance criteria
- A gods-doomsday preview plays from start to end with no visible seam between clips, and its replay
  continues without a jump.
- Every scene has one fast move on its snap word, with holds on either side.
- Faces and costumes match the character sheets in every transition, judged at full size at gate 3.
- The video's credits stay at or under 1,200 (Settings > Credit usage).
- Lore, ramayan and slavic videos validate and render exactly as before.

## 9. Measures
- The owner's verdict at gate 4 (the preview).
- Day-7 results on the Uploaded page (views, watch time where logged), compared informally with lore
  uploads. There is no formal A/B test.

## 10. Risks
| Risk | Mitigation |
|---|---|
| Transitions between very different paintings morph badly | The plan makes neighbours compatible; `match-cut` or `cut` where they cannot be; redo one clip |
| Pace: 10 transitions in 60-80 s is a new place every 6-8 s, not 2-3 s | Snaps and second framings fill the gaps; judge at the first preview |
| Stretching far from 1x looks unnatural | The 0.5x-1.2x limit; 10 s clips for long scenes; the validator flags them |
| 10 s clips push the budget toward the cap | The R14 trim order; quote prices before spending |
| The end-frame price differs from 70 credits | Quote it with a real painting before the trial |
| The renderer change breaks other niches | The config switch; the drift-mode check in phase 1 |
| The first episode carries both a real release and a new pipeline | Phases 0-3 and the trial are done before its clips are made |

## 11. Open questions for the owner
1. When a scene has no good action word, should the snap fall back to a fixed time (about 1 s in), or should
   that scene have no snap?
2. Should the second framing be a hard cut (the reel's grammar) or a fast push?
3. If the loop clip has to be dropped for budget, is ending on a still painting acceptable?
4. Cause-before-effect and the calm caption band (R16) apply to all niches now. Is that OK, or should they
   also wait?
