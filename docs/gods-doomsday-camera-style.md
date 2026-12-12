# Gods-doomsday camera style: decisions (owner, 2026-12-12)

Status: **decided, not built.** A pipeline change for the `gods-doomsday` niche only, switched on by its
config; other niches untouched until it proves itself, then it may open to all niches.

Origin: notes from Instagram reels on another creator's camera grammar (flat 2D art, 3D-feeling camera;
"pins" between keyframes). We borrow the camera grammar only: not their art, characters, stories or
length. Their cost claims (Kie AI, MiniMax H3) are unverified and their vendor is not used.

## Decided
1. **Scope:** gods-doomsday only, by a config switch. Renderer + schema, storyboard + art skills, Studio.
2. **No A/B test:** the owner is convinced; adopt it for the whole series.
3. **Release week is skipped:** every episode is made in the new style, even if the first lands after the
   film's release (announced 18 Dec 2026). The owner is meanwhile remaking 3 old videos in other niches.
4. **Painting-to-painting clips (one continuous take):** clip k starts on painting k and ends on painting
   k+1 (`startFrame` + `endFrame`). Character references reach the clips through the paintings, which are
   made from the character sheets (no OpenArt model takes a locked start frame and references together,
   checked 2026-12-12). Clips can be submitted together; a bad clip is redone alone; the paintings stay the
   gate-2 pins.
5. **The loop clip:** the last clip goes from the final painting back to painting 1, so the replay is one
   unbroken take. 10 paintings -> 10 clips (9 transitions + the loop), within `maxClips` 10.
6. **Stretch to fit:** the renderer speeds or slows each clip (about 0.5x-1.2x) so it lands on painting k+1
   when scene k+1 starts; a long scene uses a 10 s clip rather than over-slowing (watch the 1,200 cap).
7. **Hold, snap, hold:** the camera holds, makes one fast move on a narration cue word named in the
   storyboard (like sfx cues), and holds again.
8. **At most 2 framings per painting** (wide + one punch-in); anything more needs a new painting.
9. **Model:** PixVerse V6 first (start + end frame; about 70 credits for 5 s at 720p; confirm the price with
   an end frame before the first spend). Another model only if the trial fails.
10. **Prompts:** cause before effect, written in order ("first the chain snaps, then Fenrir lunges");
    keep the caption band (just above the bottom fifth) calm.

## To build (each needs its own plan before code)
- Schema + renderer: the config switch; cue-word camera snap; second framing; clip time-stretch to the
  scene; transition clips that join on the shared painting.
- Storyboard skill: plan the paintings as a sequence (each next painting reachable from the last) with a
  transition type per pair (doorway glide, push into the eye, match cut, pull-out reveal) and the loop.
- Art skill: painting-to-painting clip prompts; budget estimate with 10 clips.
- Studio: the gate-3 grid shows each clip between its two paintings; redo one clip alone.
- Trial: one transition on the first episode's approved paintings before the other nine.

## Open risks
- Pace: 10 transitions over a 60-80 s video is one new place every 6-8 s; the snaps and second framings
  supply the 2-3 s rhythm in between. Judge at the first preview.
- Stretching a clip far from 1x can look unnatural; 10 s clips cost more.
- Transition clips may morph between paintings that differ a lot; the plan should make neighbours
  compatible (shared element, matching composition) and use a match cut where they cannot be.
