# Fixes inside Studio: plan

Status: **built** (2026-12-17, owner: "proceed with implementing the plan"); all five phases. Where everything is,
and what was settled for the four questions, is at the end ("As built").

## The goal

When something looks wrong, fix it from Studio without opening a chat with Claude. You point at the problem, Studio
finds the cause, fixes what it safely can and tells you what it changed. If the fix needs credits or a pipeline code
change, it hands you a button with the cost or the change attached.

## What Studio can already fix

| Where | Fix that exists today |
|---|---|
| Script | Request changes (Claude), Edit, **Suggest trims** when the voice is over the cap |
| Names | Change a respelling, add a missed name, check names on the web |
| Scene Planning | Update the words, Remake the scene plan |
| Art | Repaint note, Edit (OpenArt), Edit in code, Set aside, regenerate one clip |
| Storyboard | Edit pictures, camera and labels; **Shorten labels** (Claude) |
| Preview | Music level; Request changes (storyboard run) |
| Sounds panel | Change a sound, its level and timing; pick another recording |
| Final Kit | Edit text, Remake thumbnails |
| Jobs | Run again |

Everything that went wrong this week fell outside these: the join at 25 s, the loop not closing, Deucalion's
length (before Suggest trims existed), and bringing old videos up to a new rule.

## The design: one Fix engine, used on every card

### 1. "Something's wrong" (a Claude fix run)
One box, the same on every card:

- **Where.** Filled in for you: the card, plus the time (click the preview player), the scene, the painting or
  take, or the word.
- **What you see.** In your own words ("the two pictures don't line up").
- **Evidence.** Gathered by Studio before the run starts, so Claude sees what you saw:
  - frames just before and after the spot;
  - the scene and take at that time, with their seam, blend and speed;
  - the check results for the card (validate, check-script, match_takes, vary.py, the job log).
- **The run.** A headless Claude run with a tool list for that card only (table below):
  1. Finds the cause and fixes what lies within this video's own files.
  2. Re-runs the checks.
  3. Reports back: the cause, what it changed, before and after.
- **Undo.** Every changed file is backed up first (`ui/state/backups/`, as edits are today). One **Undo this fix**
  button puts them all back.

What a fix run **never** does:
- approve a gate;
- spend OpenArt credits;
- change pipeline code (`renderer/src/`, `scripts/`, `schema/`, `ui/`);
- change narration without sending the script back to gate 1.

When the real fix is one of those, the run stops and Studio shows an **escalation**:
- **Needs credits.** "Regenerate take 4 (about 90 credits)", with the brief already written, ready for you to press.
- **Needs the script.** "Trim paragraph 3" goes to gate 1, as Suggest trims does now.
- **Needs a pipeline change.** A **proposal** card (section 3).

### 2. Instant buttons (no Claude, free)
These are the fixes that come up again and again, as plain script runs:

| Button | Card | What it runs |
|---|---|---|
| **Recheck joins** | Storyboard, Clips grid | `match_takes.py --write`, then a table: each join's speed, landing score and peak time, with weak ones marked |
| **Check this video against today's rules** | Overview | validate-storyboard, check-script, labels, transitions, sounds (vary.py), length; a list of what is out of date, each with a Fix button |
| **Fix render file** | Preview, Jobs | `make_seekable.mjs` on a clip that fails "No frame found" |
| **Check sound repeats** | Sounds panel | `vary.py <slug>`, with a swap button for each repeat |
| **Re-measure** | Script, Scene Planning | `make_voice.py --measure` / `measure-script` |

### 3. Pipeline proposals (later, phase 3)
Some problems are in the pipeline code, not the video, like the join rule this week. For those:

1. The fix run writes a **proposal**: the changed files in a separate copy (a git worktree), a plain-English
   summary, and the proof: typecheck, a test render of the problem spot (frames side by side, before and after),
   and the checks on every video it touches.
2. Studio shows it on a **Proposals** page with **Apply** and **Discard**. Applying is your OK for the code change,
   so the CLAUDE.md rule ("no code changes unless I ask") still holds.
3. After Apply, Studio lists the videos the rule affects, with **Bring up to date** per video (or for all), like
   Deucalion and Markandeya now.

Big new features (like the wardrobe library) stay in chat. Those are design conversations, not fixes.

## Where fixes are needed, card by card

Built from what actually went wrong (project-history, "The hurdles, by theme").

| Card | Problems seen so far | Instant button | Fix run may change |
|---|---|---|---|
| **Fact sheet** | A fact without a source; a quote that doesn't match the source | Run checks (exists) | `.sources.md` |
| **Script** | Over the length cap; check-script failures (tense, hook length, missing re-hook or reversal); sentences too close to the sources | Re-measure; **Fix these failures** (sends the check results to a draft run) | the script (goes back to gate 1) |
| **Names** | A name said wrong in the preview | Click the word in the preview → **Test respellings**, plays the options | `pronunciations.json`, via `pronounce.py` only; you pick |
| **Scene Planning** | Two transitions in a row alike; a `wear` item missing from the library; plan over budget; a brief that disagrees with the source | Check plan | the storyboard plan (not narration) |
| **Art: sheets and paintings** | A supporting character looks like the main one; a prop where the story has none; a still scene instead of action; the wrong outfit | **Check this painting** (Claude compares it with the brief, the sheet and the lore and lists problems before you pay for a repaint) | repaint notes, plan update (`plan-update`) |
| **Art: clips and takes** | Objects floating; a dead figure moving; a take not landing on its painting (pose mismatch); a hard cut | **Recheck joins**; landing score shown on each clip tile | clip brief, ready to regenerate (credits = your button) |
| **Storyboard** | Seams off the word; a join showing two framings; the loop not closing; speeds near 0.6x; labels too long | Recheck joins; Shorten labels (exists) | `seam`, `from`, `blend`, `lead`, `dolly`, labels |
| **Sound (voice)** | Picture out of step with the words; a year or number read wrong; a pause in the wrong place | Re-run voice | `pronunciations.json`, punctuation via gate 1 |
| **Sounds panel** | A sound that doesn't fit the picture; a repeat; a one-shot late for its word | Check sound repeats | the storyboard's `sfx` cues |
| **Music** | Music too loud under the voice; a climax in the wrong place | Level (exists) | music settings, regenerate the score |
| **Preview** | **The main entry point**: anything you see or hear at a time; render failures | Fix render file; Make preview (exists) | routes to the card the time points at |
| **Final Kit** | Thumbnail text cut off; wrong hashtag count; a description fact not in the fact sheet | Remake thumbnails (exists); **Check kit** | `upload-details.txt`, thumbnails |
| **Jobs** | A failed run or render | **Diagnose this failure** (reads the log, says why, offers the fix: retry with fewer tabs, make_seekable, free memory) | nothing; it offers buttons |
| **Overview / Board** | Old videos behind a rule change | **Check against today's rules**; on the Board, a list of every video behind, with **Bring up to date** | per video, as the cards above |
| **Library / Niche settings** | check-niche failures; a library item in the wrong folder | Check niche (exists) | niche config and catalog, after you confirm |

## Safety and cost
- Fix runs use Sonnet by default (a Settings > Models entry, "fix"), with Opus for picture problems that need close
  looking. A per-run cost cap is shown before the run starts, and every run goes in the credits ledger, as now.
- Each fix run gets a fresh session with only its card's files writable, plus read access to the evidence.
- Every fix is written into the video's history: what you reported, what was found, what changed, the Undo link.
- A fix that would clear an approval (for example, a changed seam after gate 4) says so before it saves, and the
  gate is cleared as an edit clears it today.

## Build order

| Phase | What | Covers |
|---|---|---|
| **1** | Recheck joins, Check sound repeats, Fix render file, Re-measure, Diagnose this failure (Jobs) | The most frequent fixes, no Claude cost |
| **2** | The "Something's wrong" engine on the **Preview** card (time → scene → card scope, evidence frames, fix run, report, Undo, escalations) | This week's join and loop problems |
| **3** | The same box on Script, Scene Planning, Art, Storyboard, Sounds and Final Kit; **Check this painting**; **Fix these failures** | Every card in the table |
| **4** | **Check against today's rules** per video and on the Board, with Bring up to date | Old videos after a rule change |
| **5** | Pipeline proposals: worktree, proof, Apply or Discard | Code-level problems, without opening chat |

Phases 1 and 2 are a good first build. Phase 5 is the largest and riskiest, so it comes last.

## Questions for the owner (settled by default when the owner said proceed; change any in Settings or ask)
1. **Fix run model:** Sonnet by default and Opus for picture problems, or Opus for every fix run?
2. **Credits:** should the escalation button for regenerating a take or painting spend credits in one click (with
   the cost shown), or always open the normal Generate dialog?
3. **Pipeline proposals (phase 5):** build them, or keep code changes in chat?
4. **After a fix:** should Studio re-render the preview by itself, or wait for you to press Make preview?

## As built (2026-12-17)

**The four questions, as built:**
1. Fix runs use **Sonnet** for text cards (script, fact sheet, plan, sounds, kit, failed jobs) and **Opus** for
   picture cards (preview, storyboard, art) and for pipeline proposals. Settings > Models: Fixes: text, Fixes:
   pictures, Pipeline proposals.
2. **Credits never in one click:** a "needs credits" result links to the Art card with the change to ask for (Copy),
   and the normal Generate or Edit dialog shows the cost.
3. **Pipeline proposals are built** (phase 5): nothing changes until Apply.
4. **No automatic re-render:** a fix that changed the storyboard shows a Render preview button.

**Where it lives:**

| Piece | File |
|---|---|
| Fix runs: areas, their tools and files, the prompt, snapshot, guards, Undo, proposals list | `ui/server/fixes.mjs` (the `fix` stage in `ui/server/claude.mjs`) |
| What is on screen at a time; preview frames; fresh frames of the storyboard as it is now (syncs the voiced storyboard first) | `ui/tools/fix_tool.mjs` (images in `ui/state/fix/<slug>/`) |
| Check against today's rules (tags: length, script, words, labels, joins, speed, retake, sounds, names, voice, plan, storyboard, preview) | `ui/tools/rules_check.mjs` (skips uploaded videos) |
| Proposals: stage, diff, apply (checks; old files back on a failure), revert, discard | `ui/tools/proposal.mjs`, folder `proposals/<id>/` (not in git) |
| Instant buttons | commands `joins`, `sfx-vary`, `seekable`, `rules`, `proposal` (`ui/server/commands.mjs`) |
| The box, the report (cause, changed files, frames, needs buttons, Undo), the rules panel, the fix history | `ui/src/components/fix.tsx` |
| Proposals page | `ui/src/screens/Proposals.tsx` (top bar: Proposals) |

**On the cards:** Preview (box with the player's time, **Fix this** on each note, Recheck joins, Fix render files
after a "No frame found" failure; a sounds box with Check sound repeats), Scene Planning (plan box), Storyboard
(box, Recheck joins), Art (box; **Check** on every painting and clip), Script (box; **Fix these failures**), Fact
sheet (box), Final Kit (box; **Check kit**), Overview (**Check against today's rules**, the fix history with Undo),
Jobs (**Diagnose** on a failed job; Fix render files on a failed render), Board (**Check every video against
today's rules**, a badge per card).

**Guards (Studio, after every fix run):** a storyboard whose scenes, words, timings, captions or audio changed is put
back whole; a sounds fix keeps only the sfx cues; a plan fix keeps only the plans; a script that changed goes back to
draft (gate 1). The run's tools cannot write the voiced storyboard, status files, pronunciations or code, and have
no OpenArt tools. Every fix goes in the video's history and the credit ledger ("Fixes").

**Tested (2026-12-17):** refusals of bad requests; snapshot, a picture change and Undo (file back byte for byte); the
words guard; every new command builds; proposals applied and reverted byte for byte, and a broken code change
refused with the old file back; one real headless check run on sekhmet-destruction at 25 s (Sonnet, $0.39, 9 turns):
it found the scene, pulled preview frames, rendered the join fresh, ran match_takes, and reported the join clean and
already on today's timing.

