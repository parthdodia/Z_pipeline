# PRD: quick transitions and shot planning (owner, 2026-12-21)

**Status:** approved by the owner and built (2026-12-21). Eklavya is the pilot. Part J (the order for new videos)
approved and built the same day; it replaces part A's timing (the shot plan moves into the scene plan) and the
separate Plan / Make buttons for new videos.

**Where it came from:** the owner's idea on 2026-12-21, after Eklavya's takes were approved:
- Vivix W1 is the cheapest video model and the account has credits to spare.
- Short cinematic clips can carry the hand-over from one scene to the next. They play at 2x, so each is quick.
- Continuous shots stay where the moment continues.
- After the scenes are made, one high-quality picture holds all the transition frames. It is cropped and each crop
  is used as a reference.
- The video may run to 60 s, which gives the words and the viewer room to breathe.

**Applies to:** Mahabharata only, through a niche config flag (`format.transitions`), as with camera moves.

**The pilot:** Eklavya's thumb gets **only the quick transitions**. It keeps its approved script, narration, scenes,
takes and music choice. See "Eklavya pilot" below.

---

## Terms
- **Hand-over:** the change from one painting's scene to the next. A video with 7 paintings has 6, plus the loop
  (the last frame back to the first).
- **Continuous shot:** a Vivix take, as now. It plays through its paintings and morphs through each bridge in one
  move. It may now run anywhere from 5 to 15 s and carry 1 to 3 paintings, not always 2.
- **Quick transition:** a 5 s Vivix clip played at 2x, so 2.5 s on screen. The cut goes into it. It shows only
  background motion and lands exactly on the next scene's first frame.

## Why
- **The morph is the weak point.** In a continuous take the bridge from one painting to the next is where faces
  warp and props slide. Where the story jumps in place or time, a cut into fast background motion reads as cinema
  and needs no morph.
- **Breathing room.** A 2.5 s beat with no voice, carried by music and a whoosh, lets a turn land before the next
  line. The words don't move. The pause sits between scenes.
- **Cheap.** A 5 s Vivix image-to-video clip at 720p costs about 25 credits.

---

## A. The shot plan (after gate 2, before any clip)
A new step runs after the owner approves the scenes. It looks at the approved paintings and decides each hand-over.

| Choice | When | What it is |
|---|---|---|
| **continuous** | same place or the same people, the moment carries on; always for the loop | a take of 5-15 s through 1-3 paintings, its bridge morphing, as now |
| **quick** | a jump in place or time, or an action beat (an arrow in flight, a dog running off) | a 2.5 s transition, cut in, landing on the next scene |

Rules:
- At most 4 quick transitions in a video (10 s), and never more than the length limit allows (part E).
- Never in the first 2 s (the hook), and never at the loop.
- No two quick transitions in a row look alike: the no-repeat rule for transitions covers them too.
- A quick transition shows **no new story event**. What it shows is the moment between two scenes, and it must be
  in the source: the dog runs back to the princes [1.134.10], yes; an invented chase, no. The facts and the
  violence rule apply as everywhere ("violence by its moment, not its wound").
- **Motion only, no figure in focus.** At 2x a face flickers and breathing looks frantic. Good subjects: an arrow in
  flight, a whip pan through trunks, a crane from overhead to eye level, leaves or dust sweeping across the lens,
  sky and light turning, water, fire, a banner.
- Each choice is written into the plan with a one-line reason. The Storyboard card shows a badge on each hand-over:
  continuous or quick.

## B. The transition sheet (one picture, 6 panels)
- **One image:** GPT Image 2.5 Flare, image2image, 4:5, 4k, medium, png. That's 22 credits at today's price; it is
  quoted first.
- **Layout:** 3 panels across and 2 down, each a 9:16 frame, separated by thin plain black gutters, with no text or
  numbers. Each panel crops to about 1,100 x 1,950 px, more than enough for a 720p clip.
- **References:** the approved paintings on either side of each quick hand-over, at most 6. That keeps the light,
  palette and style the same as the scenes.
- **Each panel is the first frame after a cut:** the start of a transition's motion (the arrow leaving the string,
  the canopy seen from overhead).
- **Fewer than 6 transitions:** the spare panels are alternatives, two per transition when there are three. The
  owner picks one.
- **Cropping:** a tool crops the panels at the gutters (`ui/tools/transition_sheet.mjs crop <slug>`). It saves
  `art/videos/<slug>/transitions/sheet-v1.png` and `panel-1.png` ... `panel-6.png`, and never overwrites.

## C. The transition clip
- **Settings:** Vivix W1, image2video, 5 s, 720p, 9:16.
  - **Start frame:** the cropped panel.
  - **End frame:** the next take's real first frame (`studio-tool first-frame`). That is the same frame the next
    take opens on, so the landing is exact.
- **Prompt:**
  1. One line of lore: where we are going and why.
  2. The motion, brisk, in one move from the panel to the end frame.
  3. "No figures in focus, no faces, no text."
  4. The paintings' style block.
  5. "It must end exactly on the end frame."
- **Files:** prompts are written to `art/videos/<slug>/prompts/transitions.json` first, then submitted as written.
  Clips are fetched without their soundtrack as `art/videos/<slug>/clips/transition-<after scene id>.mp4`.
- **Check on arrival:** the last frame must match the end frame (`scripts/art/check_takes.py`, landing check only).
  A failed transition is remade only by the owner.

## D. Timing, voice, music and sound
- **The transition sits between two scenes.** The words, their order and the ElevenLabs take never change. The
  voice step adds a 2.5 s pause after the scene before it, using the existing per-scene pause (`pauseAfterSec`),
  and recomputes timings and captions. This is a voice run, not a hand edit.
- **No captions or labels** show during a transition.
- **The cut:** the take before plays up to its scene boundary, where its bridge would start, and is cut there, with
  no fade. The transition then plays at 2x and lands on the next take's first frame, so the next take starts with no
  join to hide. The other joins keep today's fades.
- **Sound:** one whoosh or sweep from our library on the cut (`renderer/public/sfx/catalog.json`, no repeats in a
  video). The music carries the pause.
- **Music:** the loop is cut again at the new length from the same ElevenLabs takes (`eleven_loop.py`, free). The
  70 s takes cover up to 60 s.

## E. Length
- The narration keeps today's rule: 45-55 s, measured on the take.
- Quick transitions add up to **7.5 s**. The whole video must stay at most **60 s**, and Studio refuses a plan that
  would pass it.
- Niche config: `format.retention.transitionsMaxSec: 7.5`, `format.retention.maxTotalSec: 60`. The length line on
  the Storyboard card shows "narration X s + transitions Y s = Z s".
- **More words** (up to the long cut's 138) remain a gate-1 decision for a new script. This PRD changes no word of
  any approved script.

## F. Cuts
This partly reverses the owner's 2026-12-21 "hard cuts off" for Mahabharata, **for quick transitions only**:
- A cut goes **into** a transition, on an action or a matching shape.
- Nothing is ever cut **out of** a transition: it lands on the next scene.
- `format.hardCuts` and `format.inserts` stay off.

## G. Code (build order after approval)
1. **Schema and config:**
   - `format.transitions` (on/off) in the niche config schema, and `retention.transitionsMaxSec` / `maxTotalSec`.
   - In the storyboard, a top-level `transitions: [{ after: <scene id>, src, rate: 2, sec: 2.5, panel, reason }]`.
   - In the plan, `handover: "continuous" | "quick"` with a reason.
2. **Voice:** `make_voice.py` reads `transitions` and adds the pause after each `after` scene. The length check
   counts the narration and the transitions separately.
3. **Renderer:**
   - `Video.tsx` plays each transition after its scene at `playbackRate` 2, with no captions.
   - `TakeTrack` ends the take before it at the scene boundary, with no fade.
4. **Joins:** `match_takes.py` skips the fade at a transition join. `check_cuts.py` expects a cut into each
   transition and none out of it.
5. **Tools:** `ui/tools/transition_sheet.mjs` (crop, file-info). The take check gains a landing-only mode for
   transitions.
6. **Studio:**
   - A **Plan the transitions** button on the Clips card. It runs one Claude run that writes the shot plan, the
     sheet prompt and the transition prompts, and stops.
   - The sheet and its panels, with "pick" on the alternatives.
   - The transition clips in the Clips grid, each with its own remake.
7. **Checks:** `validate-storyboard.mjs`:
   - at most 4 transitions;
   - none in the first 2 s or at the loop;
   - each `after` is a real scene;
   - the total length is at most 60 s;
   - no two transitions alike in a row.
8. **Docs:** `art/README.md` ("Quick transitions"), `docs/pipeline-flow.md`, the art and storyboard skills,
   CLAUDE.md.

## H. Gates
No new gate:
- The shot plan and the sheet are shown on the Clips card.
- The transition clips are approved at **gate 3** with the takes. Takes already approved stay approved; only the
  new clips wait.
- Gate 4 (the full preview) is where the owner judges whether the cuts feel cinematic or sudden.

## I. Budget
Per video: the sheet (about 22) plus about 25 a transition. For 3 transitions that's about 100 credits, inside the
1,200 cap. Every spend goes in `docs/credits-ledger.json`.

---

## J. The order for new videos (owner, 2026-12-21, after the Eklavya pilot)
Eklavya got its transitions after its takes were made. That cost footage (takes 1-3 had been prompted to morph into
paintings the viewer now never sees), slowed one take part to 0.6x, and added a stop outside the five gates (the
panel pick). New videos decide the hand-overs **before any art** and make takes and transitions **together**.

| Step | What happens | Waits for the owner? |
|---|---|---|
| 1. Script | As now; narration 45-55 s, knowing up to 4 x 2.5 s of transitions may follow (60 s in all) | **Gate 1** |
| 2. Scene plan (automatic) | Each painting's hand-over is `continuous` or `quick` (`plan.handover`, `handoverReason`; its `transition` line is the motion). Every quick hand-over also gets a storyboard `transitions` entry (`after`, `sec`, `motion`, `reason`, no `src` yet), so the length measure and every later voice run count the pauses from the start | no |
| 3. Sheets, then paintings | Unchanged | **Gate 2** |
| 4. Motion prompts (one run, art model) | Writes `prompts/takes.json` and, when the plan has quick hand-overs, `prompts/transitions.json` (sheet prompt + one clip prompt each). A take that ends at a quick hand-over holds its own last painting (no landing morph, the next painting is not a reference), so it can be shorter | no |
| 5. Motion making (one run, quick model) | Paints the sheet, crops it, sets its own panel pick for each transition, makes each transition's end frame from the next take's approved painting (takes open exactly on it), submits takes and transitions together, fetches and reviews | no |
| 6. Clips grid | Takes and transitions in **playing order** (Take 1, Transition 1, Take 2, ...). The owner approves, re-picks a panel or remakes a clip | **Gate 3** |
| 7. Fill, transitions, voice, joins, music | Fill as now; then the transition clips are added (`transition_sheet.mjs apply`), the voice re-run and the joins re-timed by themselves | no |
| 8. Preview, kit | As now | **Gates 4, 5** |

- The five gates stay five: Claude's panel pick is the default, overridden at gate 3.
- In Studio the Clips card has one **Make the clips** button for both; its credit estimate includes the sheet and the
  transition clips. The Quick transitions panel stays for re-picks, remakes and for older videos (like Eklavya) that
  add transitions after their takes.
- Sheet options: with 3 or fewer transitions, 2 panels each; with 4, 1 each and 2 spare alternatives.
- If a take does not open exactly on its painting, the transition before it lands wrong too: the take check flags
  it, and a remake covers both.

## Eklavya pilot (only the transitions; nothing else made again)
Eklavya's script, narration (51.8 s), seven paintings and four takes are approved and stay as they are. Today its
takes join at three places, and those are the three quick hand-overs. The hand-overs inside each take (1→2, 3→4,
5→6) are already continuous and stay so. The loop stays continuous.

| After scene | Join today (s) | Quick transition (a proposal, fact-checked at the run) |
|---|---|---|
| refused → clay | 11.97 | an overhead lift out of Drona's yard, over the canopy, dropping into the dawn forest (he went to the forest, 1.134.8) |
| dog → pupil | 23.20 | ground level along the path: the dog's dust trail racing back toward the princes' chariots (the dog runs back, 1.134.10) |
| fee → thumb | 40.80 | the knife at rest on the empty stone seen from overhead, leaves falling across it, dusk light passing (time; no thumb, no blood) |

- **Length:** 51.8 + 3 x 2.5 = **59.3 s**, under 60.
- **Sheet:** the 6 panels are 2 options per transition. The owner picks one of each.
- **Cost:** sheet 22 + 3 clips x about 25 = **about 100 credits**.
- **Steps after the build:**
  1. Plan the transitions (Clips card).
  2. Make the sheet and crop it.
  3. The owner picks the panels.
  4. Make the 3 clips and check their landings.
  5. Run the voice stage again (free; adds the pauses).
  6. Cut the music loop again at 59.3 s (free).
  7. Re-time the joins.
  8. Preview: gate 4.
- **The arrow-flight example** (bow to the dog's mouth) falls inside take 2, which is continuous. It is not a
  hand-over here, so it isn't used.

## Not changing
- The scripts' words, the ElevenLabs takes, the paintings and the approved takes.
- The five gates, the 1,200-credit cap, and the bridge and no-repeat rules for continuous shots.
- Every other niche, and every video already rendered.

## Decisions for the owner
1. Mahabharata only, through `format.transitions`? (Proposed: yes.)
2. At most 4 quick transitions and 60 s in all, the narration still 45-55 s? (Proposed: yes.)
3. 2 options per transition on the sheet when there are 3 or fewer? (Proposed: yes.)
4. The three Eklavya transitions above as the starting brief?
