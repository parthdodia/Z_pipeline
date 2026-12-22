# PRD: one combined wardrobe sheet per video (owner, 2026-12-19)

**Status:** approved by the owner on 2026-12-19 ("add them automatically, write the PRD and build it") and built on
the same day.

## Why
Before this change, each character who needed a missing item got their own wardrobe sheet (20 credits each). Each of
those sheets also had to show at least two complete outfits (rule of 2026-11-25). A video with three under-dressed
characters paid for three sheets, mostly full of items it never used. The shared wardrobe library
(`art/wardrobes/`, 2026-12-17) now does the job the two-outfit rule was meant to do: build up reusable clothes.

## What changes (new plans only)
1. **The scene plan checks the library first.** While writing the plan, `/storyboard` picks every figure's `wear`
   from `art/wardrobes/<mythology>/catalog.json` (`wardrobe_library.mjs find`). A close match counts: an existing
   "maroon dhoti" is used when the script only says "a dhoti". An item is new only when the fact sheet names
   something specific the library lacks, or when it is a character's signature item.
2. **Missing items go in one list.** The plan writes a storyboard-level `wardrobe.make` list. Each entry has:
   - `ref`: either `"<mythology>/<id>"`, a new generic item for the library, or a bare `<id>`, a signature item of
     one figure;
   - `for`: the figure it is made for (required for a signature item);
   - `folder`: where the item goes, one of the eight library folders (clothing, armour, weapons, jewellery,
     headwear, footwear, props, tack);
   - `pair`: true for two matching pieces, such as sandals (library items only);
   - `description`: what to paint;
   - `basis`: the fact-sheet line, or "design choice".

   A plan that has a `wardrobe` object (even `{"make": []}`) uses the combined sheet. A plan without one (every
   video planned before 2026-12-19) keeps the per-character wardrobes.
3. **One sheet for the whole video.** The art run's character step paints every missing item on one sheet,
   `art/videos/<slug>/wardrobe/<slug>-wardrobe-vN.png` (template 1b, items only, 20 credits). It holds at most 12
   items, because past that the model draws them too small or merges them. A video that needs more gets a second
   sheet (`-vN` with the next number).
4. **Each cut item is filed where it belongs.** After `cut_wardrobe.py`, `wardrobe_library.mjs file <slug> cut-vN
   01=<ref> 02+03=<ref> ...` copies:
   - generic items into the library, `art/wardrobes/<mythology>/<folder>/<id>.png`, with a catalog entry marked
     `review: "new"` and `madeFor: <slug>`;
   - signature items into `art/characters/<name>/wardrobe/items/<id>.png` and that character's `wardrobe.json`
     (created if missing).

   It never overwrites. Files that already exist stop the run.
5. **New library items join automatically** (owner's choice, 2026-12-19). They are usable by the next video at
   once. When the owner approves gate 2 for the video that made them, Studio marks them `review: "approved"`. The
   Library > Wardrobe library tab shows unreviewed items with a "new" badge.
6. **The two-outfit rule is retired for these videos.** Nothing is painted that the plan does not wear. Videos
   planned before keep their per-character wardrobes and Studio's add-on offer.

## Checks
- `validate-storyboard.mjs`, for plans with `wardrobe`:
  - **Errors:** a worn item that exists nowhere and is not in `wardrobe.make`; a `make` entry without a description,
    or with a bad folder; a signature item without `for`.
  - **Warnings:** a `make` entry nobody wears; more than 12 items (two sheets).
  - A library ref listed in `make` is not a "missing library item" error.
- Studio's Art card shows one "Wardrobe sheet for this video" row (the items, what is filed, the credits). Paintings
  wait until every item is filed, as they waited for character wardrobes before.

## Not changing
Kit cards (`kit_card.py`) and the plan's `wear` syntax are unchanged. Once filed, a library item and a signature
item are found exactly as before. The budget estimate counts 20 credits per combined sheet.
