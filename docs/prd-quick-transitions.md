# PRD: quick transitions and shot planning (owner, 2026-12-21)

**Status:** approved by the owner and built (2026-12-21). Eklavya is the pilot. Part J (the order for new videos)
approved and built the same day; it replaces part A's timing (the shot plan moves into the scene plan) and the
separate Plan / Make buttons for new videos. Part K (the transitions storyboard, owner 2026-12-22) approved and built
the next day: it brings back the owner's review of the transitions after the scenes, before any clip is made.
Part L (transitions anywhere, owner 2026-12-22) approved and built the same day: it replaces the fixed two-painting
takes and the pause-only transitions for new Mahabharata videos (Eklavya keeps its own through `videoLimits`).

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
- Niche config: `format.retention.transitionsMaxSec: 7.5`, `format.retention.maxTotalSec: 60` (raised to 65 by the owner, 2026-12-22, only to make room for the transitions; the narration keeps its cap). The length line on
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

## K. The transitions storyboard (owner, 2026-12-22)
The owner's original idea (2026-12-21) was to make the transition picture **after the scenes**, look at it, and only
then decide where a transition goes and where the shot stays continuous. Part J moved that decision into the scene plan
and painted the sheet inside the Make the clips run, so the owner first saw the transitions at gate 3, after the takes
and clips were paid for. Part K puts the review back, between gate 2 and Make the clips. It is a review, not a gate:
Make the clips still works without it (then it paints the sheet itself, as in part J).

| Step | What happens | Waits for the owner? |
|---|---|---|
| 1-3 | Script, scene plan (suggests the quick hand-overs, counted in the length), sheets and paintings | Gates 1 and 2 |
| 4. Transitions storyboard | The Clips card shows the video as a strip in playing order: each take's approved paintings, and at every join between two takes either **continuous** or a **quick transition** (its motion, reason, opening panel and landing painting). The loop stays continuous. | the owner looks; nothing blocks |
| 4a. Switch a join | **Add a breath** / **Make continuous** on any join between takes. Studio writes the painting's `plan.handover` and the storyboard's `transitions` entry (`ui/tools/transition_sheet.mjs handover`, backup kept), then measures the length again from the recorded take (free). Refused over `format.transitions.max`, `retention.transitionsMaxSec` or `retention.maxTotalSec`, after the last scene, inside a take, or once the takes on either side are made. | no |
| 4b. Make the transition storyboard | One art run (art model, about 22 credits): writes `prompts/transitions.json` for exactly the storyboard's quick transitions (`"board": true`), paints one 6-panel sheet of their opening frames with the approved paintings as references, crops it, sets its default panel pick and makes each end frame (the next take's approved painting). No clip is made. Run again after a switch adds a transition the sheet lacks. | no |
| 4c. Review | The panels appear in the strip; the owner re-picks a panel or switches a join | no |
| 5. Make the clips | The takes and transition clips together. With a finished board (every quick transition has a panel and a prompt) the take run keeps `prompts/transitions.json` as it is and the making run paints no sheet: only end frames and clips. The credit estimate then has no sheet line. | no |
| 6 on | Gate 3 in playing order, Fill, transitions added, voice, joins: as part J | Gates 3-5 |

- The joins are where one take ends and the next begins (takes are fixed runs of `format.takes.paintings`); a quick
  transition is never put inside a take, so switching never changes how the paintings are grouped or how many takes
  there are, and costs no extra take.
- A switched-off transition keeps its prompt and panels in `prompts/transitions.json` under `dropped`; switching it on
  again brings them back.
- Length: total cap `retention.maxTotalSec` 65 s (owner, 2026-12-22, raised from 60 only to make room for the
  transitions; the narration keeps its own cap).

**Built:** `transition_sheet.mjs handover`; Studio command `transitions-handover` (then `measure`);
`transitionsBoard` in `ui/server/files.mjs` (payload `transitions.board`); the storyboard variant of the
`transitions` art run and `boardReady` in `ui/server/claude.mjs`; the `TransitionsBoard` strip on the Art card's
Planned clips panel; the credit dialog drops the sheet once the board is made.

## L. Transitions anywhere (owner, 2026-12-22) — approved and built
**The owner's words:** the breathing transitions can happen anywhere. It is not a rule to make 15 s takes and put a
transition only between two of them. The sheet has six panels, so use up to six, wherever they help, and shorten the
scenes around them: p1-t1-p2-p3-t2-p4-t3-p5-p6-t4 is as valid as p1-p2-t1-p3-p4-t2. The start frame can be p1 and the
end frame t1. They are there for dramatic effect: a camera move that changes the scene, a fast swoosh to another
character. The whole video may run to 60-65 s if the transitions need it.

### L1. Where
- A transition can sit between **any two neighbouring paintings**, not only where a two-painting take ends. Never
  inside the hook's first 2 s, never after the last painting (the loop stays continuous), and at least about 4 s
  apart, so each painting is seen with its words.
- Up to **6** a video (one per sheet panel; `format.transitions.max` becomes 6). "As many as help" is the default:
  each one marks a turn in the story (a new place or time, a new character taking the moment, the reversal, the
  payoff). A video may use fewer.
- Claude proposes all of them on the transitions storyboard (part K) with a reason each; the owner switches any off,
  moves or adds one before anything goes to Vivix.
- **No pauses** (owner, 2026-12-22, after the Ashvatthama preview): every transition plays over the words. A pause
  stopped the narration mid-flow (the take's word timings ran late, so a word was split across the pause; the voice
  step now cuts the take in its real silences) and the clip sat still on its panel before the transition started
  (match_takes.py now cuts a clip where it comes to rest). Each transition is superimposed at both ends (0.4 s fades,
  renderer OneTake.tsx `CHAIN_FADE_SEC`), and the narration keeps the take's own pauses between scenes (no added
  lead-in or tail). A transition goes only after a painting with at least
  5.5 s of words, so the painting is seen for 3 s before it.
- **One transition board per video** (owner, 2026-12-22): every transition is placed before the sheet is painted, so
  one 6-frame board holds them all. A board made again repaints all six frames for every transition, never a second
  board for only the new ones. Ashvatthama keeps the two boards it got before this rule (board 1 for camp, between,
  oath; board 2 for hook, ganga, gem).

### L2. What a transition does (dramatic, not only a rest)
Kinds, never two alike in a row: **whip-pan swoosh** to another character; **crane / lift** to change place;
**push through** something that fills the frame (fire, smoke, water, cloth) into the next painting; **an object's
flight** (an arrow, the gem); **light passing** for time. The movement adds no new action and nothing the lore lacks;
its **end frame may hold a face**, because it is the next painting itself. Motion blur in the middle is fine.

### L3. Over the words, or a pause
- **Over the narration (the default):** the voice keeps going; the 2.5 s transition (5 s clip at 2x) ends exactly on
  the next painting's first word, so the new picture arrives with its line. Nothing is added to the length; the
  paintings around it get shorter.
- **A pause (for silence):** as today, the narration stops for 2.5 s. For the moments that want a breath (the
  reversal's last line, before the payoff).
- Length: narration keeps its own cap; with pauses the whole video runs at most `retention.maxTotalSec` (65 s), so
  60-65 s is fine when the pauses earn it.

### L4. Every clip is two exact frames (no fades, no morph guesses)
The video becomes a chain. Each piece is one Vivix W1 **image2video** clip from a start frame to an end frame:
- a painting's own clip: from its painting to the next thing's first frame: the next painting (a continuous morph) or
  a transition's sheet panel;
- a transition: from its panel to the next painting.
So every join lands on an exact frame, which also ends the "take does not open on its painting" misses. A clip is
5-15 s (Vivix's range) and is cut to its time on screen; a painting held longer than 15 s is split in two.
`format.takes` (two paintings a take, element2video with references) stays for older videos and niches without
part L.

### L5. Cost (Vivix W1 image2video 720p: 5 credits a second, priced 2026-12-22)
A 55 s video with 7 paintings and 6 transitions: painting clips about 7 x 7 s = 49 s, about 245 credits;
6 transitions x 25 = 150; sheet 22: **about 420 credits of motion**, against about 360 + 97 for today's four takes
and three transitions. Inside the 1,200 cap.

### L6. What changes (pipeline change; built only after approval)
- Storyboard: each `transitions` entry gets `mode: "over" | "pause"` and may follow any painting; the plan's
  `handover` may be `quick` on any item. `takeGroups` becomes the chain of clips (one per painting, split past 15 s).
- Voice: pauses only for `mode: "pause"`. Renderer: a transition `over` the words starts 2.5 s before the next
  painting's first word, on top of the narration; a `pause` one as today. `match_takes.py`, `check_takes.py`,
  `check_cuts.py`: each clip opens on its start frame and lands on its end frame.
- Validator: the placement rules in L1, no two kinds alike in a row, every painting on screen at least about 2 s.
- Transitions storyboard: a switch between every two paintings, not only between takes; Claude's proposal fills it;
  the sheet's six panels are one per transition (no spare options when there are six).
- Art runs: the clip prompts are written per piece (start frame, end frame, motion); Make the clips submits the chain.
- Eklavya and every made video keep the way they were made.

### Built (2026-12-22)
- Config: `format.transitions` `anywhere: true`, `max: 6`, `minGapSec: 4`, `mode: "over"`, `clipCreditsPerSec: 5`;
  `videoLimits["eklavya-thumb"].transitions` keeps the old settings. Schemas: transition `mode`, `kind`; storyboard
  `clipChain`.
- `scripts/lib.mjs` `takesOf`: with `anywhere` a take is one painting, Vivix image2video (`chain: true`, about 40
  credits a clip in the estimate); `isPauseTransition`. `make_voice.py`: pauses only for `mode` pause.
- Renderer: a `clipChain` storyboard plays as takes; a transition plays over the last `sec` of its scene either way.
- `match_takes.py`: a chain clip into a transition plays to its end (it lands on the panel). `check_takes.py`: a clip's
  `endFrame` in `takes.json` is its landing target.
- Validator: placement between paintings, modes, kinds alike in a row, the gap, only pauses count toward the length.
- `transition_sheet.mjs handover`: quick / continuous / over / pause, `--kind`, `--motion`; sets `clipChain`.
- Studio: the transitions storyboard switches any join between two paintings and each transition's mode; the
  storyboard run proposes the places (through `handover`), then paints the sheet; the clip write step gets each
  painting's start frame, end frame and seconds from `chainPlan` (`ui/server/claude.mjs`); the making step submits
  image2video start/end frames; Make the clips waits for a finished storyboard when transitions are planned.
- Not built: splitting a painting held over 15 s into two clips (the plan keeps paintings shorter; the validator's
  pacing warning shows it).

### L7. First video
Ashvatthama: script, narration and the seven approved paintings stay (gate 2 stands). Its three planned pauses are
replaced by Claude's proposal on the storyboard; then the sheet, then Make the clips.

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
