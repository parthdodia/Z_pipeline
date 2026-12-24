# PRD: takes first, joins in motion (owner, 2026-12-24)

**Status:** built (owner, 2026-12-24: "build the PRD, over the words between takes"; decisions 1-3 taken as proposed,
4 built as a report; see "As built" at the end). Bhishma's bed of arrows (`bhishma-arrows`) is the first video: its
three transitions now play over the words.

**Where it came from:** the owner, after the last three posted reels: Gandhari's curse felt natural and well put
together, while Ashvatthama and Abhimanyu had "small pauses/cuts making it look forced". The owner also loved
Eklavya's court-to-forest transition, a seamless jump followed by one unbroken shot.

---

## Evidence

### What was built
| Video | Built as | Seams between separately made clips |
|---|---|---|
| Gandhari (38) | 4 two-painting takes (element2video), changes inside a take are frame-filling bridges | 3 + loop |
| Eklavya (39) | 4 two-painting takes + 3 **pause** transitions at the joins between takes | 6 + loop |
| Ashvatthama (40) | 7 one-painting clips (part L chain) + 6 transitions | 12 + loop |
| Abhimanyu | 7 one-painting clips (part L chain) + 4 transitions over the words | 10 + loop |

### Motion scan of the finals (2026-12-24)
Each frame was compared with the one before it (15 per second, smoothed over 0.33 s). "Near-still" means under 35% of
the video's median motion for at least 0.4 s.

| Video | Near-still stretches | Share of the video | Where |
|---|---|---|---|
| Gandhari | 2 | 9% | both **inside** a take, during a slow push |
| Eklavya | 4 | 8% | right after the transitions land (16.7 s, 49.7 s) and inside take 2 |
| Ashvatthama | 6 | 19% | at transition landings, plus 6.3 s in the last 11 s |
| Abhimanyu | 7 | 17% | every transition landing (16.1, 24.9, 32.2, 33.9, 40.1 s), plus the first frames and one near 13.6 s |

**What the scan shows:** stillness inside a continuous move reads as calm. Stillness **at a seam** reads as a stop.

### The cause
Every separately made clip **ends at rest**: the model settles on its end frame, and the take rules ask it to hold
the landing for 2.5-3 s. It also **starts from rest**: it opens on the still painting, and image2video eases out of a
still frame. Put two such clips side by side and you get a 1-2 s stall: settle, fade, start up.
`match_takes.py` already trims a chain clip's still landing before a transition. It does **not** trim the
transition's own settled tail, and the next clip still starts from rest.

Gandhari avoids this twice over:
1. Most painting changes happen **inside one shot**, through a frame-filling bridge (the hand, the shawl, the glare,
   the iron bolt).
2. Its joins between takes are cut **before the bridge's peak, while the camera is moving**, so a take's held landing
   is never shown.

**Correction (2026-12-24):** an earlier chat answer said Abhimanyu's clips played at up to 1.7x. That figure used
the whole clip length. The real cut points (`seam`) give 0.83-1.33x for Abhimanyu, and Gandhari plays at
0.63-1.12x. So playback speed does **not** explain the difference. The seams do.

---

## A. Takes first (the default for new Mahabharata videos)
- Paintings are grouped into **two-painting camera-led takes** (`format.takes`, element2video, about 90 credits for
  15 s). A change of painting inside a take is a frame-filling bridge, as today.
- A **quick transition** goes only at a join between takes, and only where the story **jumps in time or place**
  (a flashback, decades later, nights passing, a new land). At most 3 a video. Every other join is continuous.
- A painting handed over "quick" ends its take (`takeGroups` already does this), so a one-painting take is allowed
  where the story needs it (Bhishma's hook and payoff).
- Part L (a clip per painting, transitions anywhere) stays available for a video that asks for it, through
  `format.videoLimits[slug].transitions.anywhere`.
- **Config:** `format.transitions.anywhere: false` for the niche (today true), `max: 3`. Bhishma has this now through
  `videoLimits["bhishma-arrows"]`.
- **Code:** `ui/server/files.mjs` line 504 lists joins with `handover: null`, so the handover tool and the transitions
  storyboard see only fixed pairs ("hook is not at a join between two takes"). It should group with the plan's real
  handovers, as `takeGroups` and the clip run do.

## B. Over the words at a join between takes
- Today `validate-storyboard.mjs` (line 709) refuses a transition "over" the narration unless the video is a part L
  chain, so takes-first videos can only pause (Eklavya's way: 2.5 s of music and a whoosh, the words stop).
- **Change:** allow `mode: "over"` between takes. The renderer's TakeTrack starts the transition 2.5 s before the next
  take's first word, on top of the narration, as the chain does (`CHAIN_FADE_SEC` fades at both ends);
  `match_takes.py` cuts the outgoing take 2.5 s earlier.
- **Until it is built:** pause. Bhishma uses pause: 50.7 s of narration + 3 x 2.5 s = 58.2 s, under the 65 s cap.
  The owner approved "each with about 2.5 s of its own time" for Bhishma (2026-12-24). The pause bugs found in
  Ashvatthama (a word split across a pause, a clip sitting still before its transition) are fixed: the voice step cuts
  in real silences, and `match_takes.py` cuts a clip where it comes to rest.

## C. Joins in motion
1. **A take starts already moving.** The first frame is still exactly the painting (the take check's opening test
   stays), but the camera is moving from frame 0: "0 s: exactly Image 1, the camera already moving". This replaces
   "0-1 s exactly Image 1, then start moving" (`docs/seamless-joins.md` rule 1, `TAKE_RULES` in `ui/server/claude.mjs`,
   `art/README.md` "Camera-led takes").
2. **The landing is generated but never shown held.** Takes still land 2.5-3 s early, so the check can measure the
   landing, but the join is always cut before or at the bridge's peak, while moving (as today for takes). When a take
   has no clear bridge, cut at the first landing frame, not after the hold.
3. **A transition ends still moving.** Its prompt asks for the landing frame in the last 0.3 s, with the camera still
   travelling ("still descending through the leaves as the clip ends": Eklavya's court-to-forest, which the take check
   flagged at 0.017 and which was the best join of the week). `match_takes.py` trims any settled tail of a transition
   clip, the same rest test it already uses for chain clips.
4. **Fades** stay 0.5-1 s with matched brightness (seamless joins part 3).

## D. The stall check
- **New:** `scripts/video/check_stalls.py <slug>`, the motion scan above. Studio runs it after every preview, next to
  `check_cuts.py` (which finds pops, not stalls). It reports any near-still stretch of 0.6 s or more that starts
  within 1 s of a join, on the Preview card.
- **Automatic fix, once per join:** trim the settled tail (C3) or start the incoming take later in its motion, re-time
  the joins, render again. If it is still there, the Preview card names the clip, and the owner decides a remake
  (no automatic remakes, as today).
- The scan script used for this PRD: `C:\Users\ParthDodia\AppData\Local\Temp\claude\s\490887539716\scratchpad\motion_scan.py`
  (copy it in when this is approved; it reads the video with PyAV and numpy, already in `.venv`).

## E. Facts first (done, 2026-12-24)
Bhishma's bed was painted as a planted fan of shafts, not the arrows through his body (6.120.18-19). The rule
"Facts first, never assume a scene" is in `CLAUDE.md`, the storyboard skill and the art skill. It belongs with this
PRD because a repaint after gate 2 also costs a remade take.

---

## What changes (after approval)
| File | Change |
|---|---|
| `niches/mahabharata/config.json` | `format.transitions.anywhere: false`, `max: 3` (Bhishma's override can then go) |
| `ui/server/files.mjs` | joins listed with the plan's real handovers (A) |
| `scripts/validate-storyboard.mjs` | "over" allowed between takes (B) |
| `renderer/src/clips/OneTake.tsx` | TakeTrack plays an "over" transition on top of the narration (B) |
| `scripts/art/match_takes.py` | outgoing take cut 2.5 s early for "over"; transition tails trimmed (B, C3) |
| `ui/server/claude.mjs`, `art/README.md`, `docs/seamless-joins.md`, art skill | the take and transition prompt rules (C1-C3) |
| `scripts/video/check_stalls.py` (new), `ui/server` preview step | the stall check (D) |

## Not changing
The five gates, the 1,200-credit cap, the take check, the bridge and no-repeat rules, the music and voice steps, and
every video already made (Gandhari, Eklavya, Ashvatthama, Abhimanyu, Karna, Drona keep their builds).

## Cost
Bhishma: 4 takes (2 of 15 s at about 90 credits, 2 single-painting takes of 8-15 s) + 1 transition board (22) +
3 transition clips (about 25 each), about 350 credits. The current part L plan would cost about the same: 6 clips
plus 3 transitions plus the board. Studio's estimate before the clips run is the real number.

## Decisions for the owner
1. Takes first as the default for new Mahabharata videos, with part L only on request? (Proposed: yes.)
2. Quick transitions only for a jump in time or place, at most 3? (Proposed: yes.)
3. Build "over the words" between takes (B), or keep pauses for takes-first videos? (Proposed: build it, then
   compare on the next video.)
4. The stall check with one automatic fix per join (D)? (Proposed: yes.)

---

## As built (2026-12-24)
- **A.** `niches/mahabharata/config.json`: `format.transitions.anywhere: false`, `max: 3`, `mode: "over"`. The four
  part L videos (abhimanyu-chakravyuha, ashvatthama-gem, drona-half-truth, karna-forgets) keep it through
  `format.videoLimits`; Bhishma's override is gone. `joinsOf()` in `scripts/lib.mjs` lists every painting boundary with
  the real handovers; `ui/server/files.mjs`, `ui/tools/transition_sheet.mjs` and the Clips card's strip (one column
  per painting, "Take n, cont." inside a take) use it, so a transition can be added at any join, which ends the take there.
- **B.** A transition between takes takes the niche's `mode` ("over" here), switchable to "pause" on the strip.
  `validate-storyboard.mjs` allows "over" without part L and checks spacing and that a transition never falls inside a
  painting. `OneTake.tsx` lays an "over" transition on top of the take's last 2.5 s with the 0.4 s fade (the take keeps
  playing underneath rather than being cut early: same picture, simpler). `make_voice.py` needed no change (it adds
  time only for "pause"). The scene plan prompt (`ui/server/claude.mjs`) writes `"mode"` on each entry.
- **C.** Prompt rules in `ui/server/claude.mjs`, `art/README.md`, `docs/seamless-joins.md` and the art skill: takes
  move from frame 0; transitions end still moving. C3: `match_takes.py` finds where a transition clip comes to rest
  and writes `until` on it (storyboard schema and `types.ts`); the renderer plays it only to there.
- **D.** `scripts/video/check_stalls.py`, run inside `check_cuts.py` after every preview: `stalls`, `stallsOk` and
  `stillShare` in `out/<slug>-preview-cuts.json`, a "Stalls" line on the Preview card. A stall must reach the join or
  start within 1 s after it (a calm stretch that ends before the join is the take's own). **Report only**: the
  automatic part is the `until` trim (C3), which runs every time the joins are timed; a take that opens from rest is
  the owner's remake. Checked: Abhimanyu's preview shows 5 stalls, one at each transition landing (the ones the owner
  saw); Gandhari's final shows none.
- Correction carried from the evidence: Abhimanyu's clips play at 0.83-1.33x, not up to 1.7x; speed is not the cause.
