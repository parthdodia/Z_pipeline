# Seamless joins: the rules (owner, 2026-12-21)

Camera-led takes must hand over to each other with no visible cut, every time, without the owner checking by hand.
Five parts do this. The prompt rules (1) make good takes likely; the take check (2) catches a bad take the moment it
arrives; the join timing (3) cuts and fades at the right frame with matched brightness; the render guard (4) makes sure
no render uses stale joins; the preview check (5) finds anything abrupt in the finished video and fixes the joins it can.
Nothing here spends credits on its own: a take that fails is remade only by the owner.

## 1. Writing take prompts (the art run's write step; `art/README.md` "Camera-led takes")

1. **Open exactly on Image 1, already moving** (owner, 2026-12-24; `docs/prd-takes-first-joins.md` part C1). Frame 0
   is Image 1's composition, framing and pose: the same distance, the same angle, the figures where the painting has
   them, and the camera is already moving from that frame (no settling start, no still first second: a take that
   starts from rest makes a stall at its join). Write it as "0 s: exactly Image 1 (same framing, same pose), the camera
   already moving". Never open wider, closer, or on another pose and "arrive" later.
2. **Land early and stay landed.** The landing image fills the take's last 2.5-3 s, not its last second: the bridge
   ends about 3 s before the take's end, and the final seconds keep Image N's framing and pose while the world moves
   (cloth, smoke, water, breathing) and the camera drifts gently. Write "the take must end on it". The held landing is
   for the take check and the join timing only: a join is always cut before or at the bridge's peak, while moving, so
   the hold is never shown (part 3).
   **Transitions end still moving** (owner, 2026-12-24; part C3): a transition clip reaches its end frame only in its
   last 0.3 s, the camera still travelling. `match_takes.py --write` finds where a transition comes to rest and writes
   `until` on its storyboard entry; the renderer plays it only to there.
3. **One bridge per hand-over, named.** The bridge fills the whole frame for about a third of a second (a glare, a
   cloth across the lens, spray, smoke, a swung object) and clears onto the next image. Say "no cut, one continuous
   shot" at every hand-over.
4. **The loop lands on take 1's real first frame.** The last take's landing reference is
   `node ui/tools/studio-tool.mjs first-frame <slug> <take 1's clip>`; describe that frame as it is (pose, framing),
   never as the painting was meant to be.
5. **Keep the grade.** Same time of day and light as the images; no darkening or flash on the landing that the next
   take does not open with.

## 2. The take check (`scripts/art/check_takes.py <slug>`)

Studio runs it after every take run (and the owner can press **Check takes** on the Clips grid). In a chat, run it
after fetching takes:
`.venv/Scripts/python.exe -I scripts/art/check_takes.py <slug>`. It writes `art/videos/<slug>/clips/take-check.json`.

| Check | Measured on | Limit (mean squared difference of 48x84 thumbnails) | Fails the take |
|---|---|---|---|
| Opening | the take's first second vs its first painting | 0.022 (good 0.001-0.005, off-pose 0.032-0.040) | yes |
| Landing | the take's last 4 s vs the next take's first second (the loop: take 1's); the landing painting when the next take is not made yet | 0.016 (good 0.0002-0.003, never landed 0.039-0.046) | yes, unless the next take is the one that opens off its painting (then that take fails) |
| Bridge | a frame before the landing far from both sides | 0.02 or more | no (warning: the join falls back to a matched cut) |
| Brightness | landing frame vs next opening, mean brightness | 0.10 | no (warning: the fade matches it, part 3) |

A failed take is shown in red on its clip card with the reason. **The owner decides the remake** (no automatic
remakes, owner 2026-12-21). When take 1 is remade, the loop take is checked against its new first frame and usually needs
a remake too.

## 3. Join timing (`scripts/art/match_takes.py <storyboard> --write`; renderer `clips/OneTake.tsx` TakeTrack)

- Each take is cut just before its bridge's peak and the next take fades in on top while the first keeps playing.
- **Fade length:** 0.5 s where take k's landing frame and take k+1's opening match; longer as their picture or
  brightness differ, up to 1 s (`blend` on the incoming take's first scene). A per-join floor in
  `art/videos/<slug>/joins-overrides.json` (`{"<scene id>": {"blend": 1.0}}`) is never undercut (part 5 writes it).
- **Brightness match:** where the landing and the opening differ by 5 % or more, the incoming take starts at the
  landing's brightness and eases to its own over the fade plus half a second (`tone`, 0.6-1.6). At the loop it ends at
  take 1's own brightness on the last frame, which is frame 0's.
- **No 4-frame joins:** a take with no `blend` fades over 0.5 s (was 4 frames, which popped).
- Speeds stay within 0.6-1.5x per scene (0.75-1.35x preferred); the report flags anything outside.

## 4. The render guard (Studio, `ui/server/joins.mjs`)

Studio records what the joins were timed for: every scene's clip file (size and time), its voiced length, and the join
overrides. Before a preview or final render is queued, when any of that changed since, the joins are re-timed first (the
same video's jobs run in order). The joins are also re-timed after every voice run and every Fill of a voiced video.
The Preview card says whether the joins are current.

## 5. The preview check (`scripts/video/check_cuts.py <slug>`)

Studio runs it after every preview render (and the owner can press **Check the preview**). It compares each frame with
the frame 0.13 s later; a change of at least 0.06 that is at least 3x the largest change 0.27-0.6 s before and after is
a pop (bridges and camera moves change steadily, a pop stands alone). Calibrated on gandhari-curse: the 4-frame joins
popped at 26.6 s (7.9x) and at the loop (4.1x); ordinary motion stayed under 2.4x. Result: `out/<slug>-preview-cuts.json`.

- A pop at a join: Studio sets that join's fade to the longest (1 s, with the brightness match), re-times the joins and
  renders the preview again by itself, once per join.
- A pop that is still there with the longest fade: the Preview card names the take that lands there; the owner remakes it.
- A pop inside a take (not at a join): reported for the owner to look at.

## Who does what

| Step | Who | Credits |
|---|---|---|
| Prompt rules | the art run (write step) | none |
| Take check | Studio, after every take run | none |
| Remake a failed take | **the owner** | the take's cost |
| Join timing, brightness match | Studio (after voice, Fill, and before any render with stale joins) | none |
| Preview check and the one automatic longer fade | Studio, after every preview render | none |
