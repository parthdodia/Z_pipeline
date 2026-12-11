# Revamp v3.0: review notes (2026-12-08)

Notes on `lorescroll-studio-revamp-v3.md` (the v3.0 instruction document), written before it was run.
The owner chose to build v3.0 exactly as the document says and keep these as possible changes for later.

## Where the document is wrong

1. **The Maricha example fails its own format.** It has 12 blank-line paragraphs, not 10, no spoken comment
   question, and its "you" line is in paragraph 11, not beat 9 or 10. (153 words is right.)
2. **The Maricha quote is not a published translation's wording.** The dossier gives 3.41.17 as
   "Having killed me, Rama will soon kill you..." marked "(my reading)"; the example's "Kill me, and Rama will
   soon kill you too." is a third wording presented as what "Valmiki records". The quote beat needs a named
   published translation's exact words (Griffith, for example).
3. **Ramayan #4 (dasharatha-sacrifice) is already uploaded.** §0 says published scripts are left alone; §4 asks
   for a rewrite. Built as a new file so the published script is untouched.
4. **Chernobog has no dossier / fact sheet**, and Helmold is not in `sources/`. A research run comes first;
   the Tschan (1935) translation's copyright needs checking.
5. **The app walkthrough approves gates for the owner** (§5 item 5) on an existing video's status file. Do it on
   a throwaway copy, or the owner clicks.
6. **Existing status files carry the old gates** (`sources`, `names`, `storyboard`, art). The app must keep
   reading them; `check-dossier` must keep passing the old long dossiers.
7. **"Keep every other rule exactly" is not possible word for word**: the clip-prompt and plan-follows-paintings
   rules mention the approved dossier and the plan approval.
8. **The `slavic` niche is not named** but holds Chernobog, Baba Yaga and Aos Si and has `endingShapes` too.

## Risks worth deciding

- **Spend before anything is shown:** with no plan gate, sheets + 10 paintings (about 280-420 credits) are spent
  before the owner sees anything after the script. Suggest keeping a spend click (Generate), not a gate.
- **10 clips per video:** the painting camera / depth motion becomes barely used; more clips decoding raises
  the renderer's "No frame found" failures; beats of about 5.8 s against 5 s clips need holds or slowdowns.
- **The cap is tight:** all 2-reference paintings = 1,120 before any retry; one rejected clip = 1,190.
  "Drop to 9 clips" breaks "one beat = one clip".
- **Ramayan names lose the owner's sign-off** (decided 2026-11-26). Low risk: a re-voice is local and free.
- **A 1-page fact sheet may be thin** for the kit's whole-story description and painting fact-checks
  (`show.mjs` still reaches the primary text).
- **Size:** one large uncommitted batch on top of the owner's own uncommitted work. Suggest three phases with
  a commit between: repo + checks, skills, app.

## Suggested v3.1 fixes

Correct the Maricha example (10 beats, spoken question, cited quote); move the 1.0 pace test to a new Ramayan
video; research before the Chernobog script; make the app read old status files; walk the gates on a test
copy; keep a spend click before art; add `slavic` to the config changes.

## Decision: v3.0 is for new videos only (owner, 2026-12-08)

"I don't want to change any old videos, this must be used for new videos." Done the same day:

- The v3.0 rewrite of the uploaded Ramayan #4 (`dasharatha-sacrifice-v3`: fact sheet, 10-beat script, status) was
  moved to `archive/discarded/ramayan/dasharatha-sacrifice-v3-<time>/` with a manifest; nothing was deleted. The
  published `dasharatha-sacrifice` was never touched. The Ramayan 1.0 voice-speed test now waits for a new Ramayan video.
- Chernobog stays a v3.0 video: it had no script before the revamp (it is new).
- Checks: `check-script.mjs` hands hooks-format scripts to `check-script-v2.mjs` (the old checker, unchanged); every
  old script, dossier and storyboard gives byte-identical check output to the pre-revamp scripts.
- Configs: lore, ramayan and slavic have their hook and ending fields back (and ramayan `names.autoApprove: false`),
  used only for old-format scripts; the schema allows them again, marked pre-v3.0.
- Studio: each video is `legacy` or v3.0; old videos get their old stages, gates, cards and Claude-run rules (each
  skill's `legacy-v2.md`). Every existing video's board stages match the pre-revamp Studio (plus a skipped Clips row).
- Not recoverable: the slavic niche's pre-v3.0 `niche.md` / `script-guide.md` (never in git). Only aos-si (at the
  preview) is an old slavic video still in progress, and its remaining steps do not use them.
