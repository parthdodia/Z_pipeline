# Baseline before the single-channel change

Phase 0 of [docs/prd-hindu-epics-single-niche.md](../../docs/prd-hindu-epics-single-niche.md), 2027-01-01, made from
commit `e7958c8`. Used after every later phase to show that old videos didn't change.

## Checks
    node experiments/hindu-epics-baseline/checks.mjs compare

191 checks: every niche, script, fact sheet, shot sheet, storyboard and upload kit. 88 already failed before the change,
mostly because uploaded videos' media is deleted after upload. What matters is "no differences". Working on a video
(Amba, Abhimanyu) or uploading it also shows up here, so read each difference before blaming the code.

## Renders
    node experiments/hindu-epics-baseline/renders.mjs render amba-shikhandi after
    node experiments/hindu-epics-baseline/renders.mjs render maricha-deer after
    .venv/Scripts/python.exe experiments/hindu-epics-baseline/compare_renders.py out/baseline-hindu-epics/<slug>-before.mp4 out/baseline-hindu-epics/<slug>-after.mp4

- Run one render at a time. They use frozen copies of the inputs, so they still work after Amba is uploaded.
- The references and inputs are in `out/baseline-hindu-epics/` (about 600 MB, **only on this PC**, not in git). Don't delete
  that folder until phase D is accepted.
- Maricha is rendered without sound: its voice and music were deleted after upload, and only the picture is compared.
- Abhimanyu's inputs are frozen as a spare; it has no reference render.

## Test stills of the new lettering
    node experiments/hindu-epics-baseline/lettering.mjs

Writes `out/baseline-hindu-epics/stills/`: three screen hooks, three labels and a verse, in test words over Amba's pictures.

## Control: the same code rendered twice
The first 300 frames were rendered a second time (`*-control.mp4`) and compared with the full reference:
- Typical (median) frame: **0.0, identical**, for both videos. So rendering gives the same picture every time.
- Only the last second or so of the short clip differs (at most 1.8 of 255 per frame, worst block 4.3), most likely the
  encoder treating the end of a file differently. A wrong frame would measure 4-5.

So a full-length render after a change should measure about 0. Look at any frame above 1, or any block above 5.
