# LoreScroll Studios: design document (v0.2, 2026-12-08: pipeline v3.0, five gates)

## Context
The pipeline works, but it runs through chat commands and a dozen folders: it's hard to see
what exists, what stage each video is at, and what is waiting for the owner. **LoreScroll Studios**
is a local web app that shows the whole pipeline on one board and runs each step from buttons,
with every approval gate as a click. The owner answered a design interview (decisions below).
This session only writes the document; building starts in a new session.

Status: **design approved by the owner 2026-11-23. Session 1 (phases 1 + 2) and session 2 (phase 3,
Claude stages) built 2026-11-23** (see `docs/project-status.md` 7o and 7p). **v0.2 (2026-12-08):** pipeline
v3.0, from `lorescroll-studio-revamp-v3.md`; the changes are summarised in "v0.2" below and folded into
sections 4, 5, 7, 8 and 11. Where an older dated note below disagrees with v0.2, v0.2 wins.

## v0.2: five gates (2026-12-08)

**For new videos only (owner, 2026-12-08).** Each video's evaluation carries `legacy: true` when it was made before
v3.0 (a hooks-format script; before a script, a long lore dossier; or a storyboard with neither). For those, the
board, the gates and the cards keep the v0.1 behaviour: the dossier gate (`sources`), the names gate and the plan
start after the last name (`startPlanWhenNamesDone`), the storyboard approval, the per-item art actions and the
art-set approval, the Fill button, the old Script card (`ScriptLegacy.tsx`), no credit cap and no per-video voice
speed. Their Needs-you items are grouped as "Older videos"; the Week view's gate batches hold v3.0 videos only.
- **Five gates, nothing else waits for the owner:** (1) script, (2) scenes, (3) clips, (4) final preview,
  (5) upload kit. The fact sheet (no dossier gate), the names (a review line), the storyboard plan (built
  automatically after gate 1), per-item sheet/painting/clip approvals, the art-set approval and Fill (automatic
  after gate 3) no longer have a click. Old approvals of them stay in status files as history.
- **Gates object** in `status.json`: `script`, `scenes` (new), `clips` (new), `preview`, `kit`. The scenes and
  clips gates also write the legacy `art.paintings`, `art.sheets`/`wardrobes`, `art.clips` and `art.approvedAt`
  fields, so plan status, fill and the voice keep working; `sources` and `storyboard` are kept, never written.
- **Automatic steps** (server, `edits.mjs` / `index.mjs`): after gate 1 the names web check and the storyboard
  plan run (one after the other: one job per video at a time); when the first plan run ends, the default score (`afterPlan`); gate 2 queues the
  clip briefs; gate 3 (or a single regenerated clip approved after it) queues Fill when planned pictures remain
  or newer approved art is due (`startFill`).
- **Budget:** hard cap `format.budgetCredits` (1,200) per video. The credit dialog estimates the whole video
  (sheets + wardrobes + paintings + one clip per beat) and trims without asking: 2-reference paintings to
  1 reference (38 -> 24), then 9 clips; then the owner decides. A run whose estimate would pass the cap is
  refused by the server (`claude.mjs` art check, `credits.mjs spentOn`). Budget bars on the Week view, board
  cards, the Art card and Overview. Prices: sheet 20, wardrobe 20, painting 24 (1 ref) / **38** (2 refs; was
  30 in v0.1), clip 70, edit 30.
- **Home is the Board** (`/`, also `/board`). The Week view (gates batched by type, credits against the cap) was
  removed (owner, 2026-12-20: not needed for now; `ui/src/screens/Week.tsx` and `weekView` are in git history).
- **Board columns** (one per step again, owner 2026-12-11): Idea · Script · Scene Planning · Art · Sound & Preview · Final Kit (Uploaded leaves the board).
- **Needs you** grouped by gate (`groups` in the needs-you payload), then "out of date / other".
- **Video page timeline** (one card per step again, owner 2026-12-11; the grouped v3.0 cards felt cramped; the five
  gates are unchanged): Overview · Idea · Fact sheet · Script · Scene Planning · Art (character sheets, scenes, clips)
  · Storyboard · Sound · Preview · Final Kit.
- **Script card:** titles, the 10 beats with their roles and word counts, the quote, sources; the Hooks and
  Endings panels and their fix callouts are gone (older scripts show their hooks folded, read-only).
- **Voice speed per video** (Sound card): `status.voice.speed` -> `make_voice.py --speed`; the voice shows out
  of date until it is run again at that speed. The niche config speed is unchanged (Ramayan 0.94; test at 1.0).
- **Day-7 results** on the Uploaded page (Log day 7): views, viewed vs swiped %, average viewed %, likes,
  comments, weakest beat (1-10), notes; stored in `status.results` with `day` (days after upload).
- **Locked style and voice** shown on Overview (from the niche config; never per video).

---

## 1. Decisions (from the owner's interview)

| Topic | Decision |
|---|---|
| Name | **LoreScroll Studios** (renamed from Pipeline Studio, owner 2026-11-29; "Studio" for short) |
| Logo | A square made of the two letters in a gold square border: a gold L forms the left side and base, a champagne S fills the rest (metallic gradients, depth). `ui/public/brand/logo.svg` (full, 64 px and up) and `logo-small.svg` (16-48 px: browser tab, top bar; also `ui/public/favicon.svg`); PNG and ICO renders (and `ui/public/favicon.ico`) from `ui/brand/make_logo.py`. Bump the `?v=` in `ui/index.html` when the icon changes. |
| Claude stages | **Integrated**: buttons run Claude Code headless (`claude -p`) and stream the output; gates are Approve buttons |
| First build session | **Dashboard + actions** (phases 1 and 2); Claude stages (phase 3) next |
| Launch | **Double-click** `start-studio.bat` in the project root: starts the server, opens the browser |
| Look | **Clean studio dark**: neutral dark, sans-serif, gold only as the accent |
| Niches (replaced 2027-01-01: one channel, no switcher; `docs/prd-hindu-epics-single-niche.md` 10) | **All niches, lore first**: niche switcher, lore default |
| Editing | **Edit everything** (with the safety rules in §6) |
| Alerts | **In-app badge + chime** and **Windows notification** |
| Access | **This PC only** (127.0.0.1), no login |
| Edited approved script | **Back to draft + flag** everything built from it as out of date |
| Credits | **Confirm with estimate** before any art run; **credits on the dashboard** |
| Feedback to Claude | **Request-changes box** that continues the same Claude session |
| Analytics | **Not now** |
| Gate record | **One status file per video**: `ideas/<niche>/<slug>.status.json` |
| Claude permissions | **Per-stage tool list**; anything else is refused |
| Backlog | **Cards + "Start this video"** (creates the idea file with the worksheet) |
| Old work | **Archive shelf** (Hanuman, test renders hidden by default) |
| Art actions | **Approve / set aside** (moves to `old/`, never deletes) + repaint note |
| Preview review | **Timestamped notes** that feed the request-changes box |
| Uploaded | **Date + YouTube URL + Instagram URL**; also fills the FinalCut index row |

---

## 2. Principles (non-negotiable; from CLAUDE.md)
1. **Files are the source of truth.** The app reads the existing folders; the only new data is
   each video's `.status.json` and the app's own `ui/state/`. Chat commands keep working
   side by side.
2. **No new pipeline logic.** Buttons run the existing scripts and skills; the app never
   reimplements checks, voice or rendering. `renderer/src/`, `scripts/`, `schema/` are untouched.
3. **Fixed command list.** The server runs only whitelisted commands with argument arrays
   (`spawn`, no shell). No free-form command box.
4. **Never delete, never overwrite renders, never post.** There is no delete endpoint;
   "set aside" moves files to `old/`; final renders always get a new version; upload stays manual.
5. **Never write voiced storyboards** (`durationSec`, `captions`, `overlays` come only from
   `make_voice.py`). One exception: the music level the owner sets live on the Preview card
   (`audio.musicVolume`, `musicGapVolume`), written to the storyboard and then the voiced storyboard.
6. **Owner-only approvals.** Every approval is a click by the owner, recorded with a timestamp;
   Claude runs never approve gates or pronunciations.
7. **Local only.** Listens on 127.0.0.1; dependencies in `ui/node_modules`; npm cache
   `.cache/npm`; nothing global.

---

## 3. Architecture

```
start-studio.bat ──► node ui/server/index.mjs  (127.0.0.1:4000)
                       │  serves ui/dist (built React app)
                       │  /api/*      JSON: board, video, files, edits, approvals
                       │  /api/events SSE: file changes, job output, alerts
                       │  /media/*    range-served mp4/wav/png from allowed folders
                       ├─ watcher (chokidar) on ideas/ art/ storyboards/ out/ FinalCut/ niches/
                       ├─ job runner: queue → spawn(node|.venv python|claude) → logs
                       └─ status store: ideas/<niche>/<slug>.status.json
browser (React) ◄── SSE pushes; board refreshes live
```

**Stack** (versions pinned to match `renderer/`):
- Client: Vite + React 18.3.1 + TypeScript 5.6.3, built to `ui/dist`. No UI framework;
  plain CSS with tokens. Small libs only (react-router, a markdown renderer).
- Server: plain Node ESM (`.mjs`, like `scripts/`), Node 24. `node:http` + a tiny router (or
  Hono), `chokidar` for watching. Reuses `scripts/lib.mjs` (`parseScript`, `namesIn`, etc.)
  by import; never copies its logic.
- Folder layout:
  ```
  ui/
    package.json  .npmrc (cache=../.cache/npm)  vite.config.ts  tsconfig.json
    server/  index.mjs  router.mjs  board.mjs  status.mjs  jobs.mjs  commands.mjs
             claude.mjs  files.mjs  security.mjs  watcher.mjs
    src/     main.tsx  App.tsx  screens/  components/  api.ts  theme.css
    schema/  status.schema.json
    state/   jobs/<id>.log  jobs.json  credits.json  settings.json   (git-ignored)
  start-studio.bat
  ```
- `start-studio.bat`: if `ui/node_modules` is missing, runs `npm install --prefix ui`; if
  `ui/dist` is older than `ui/src`, builds; starts the server; opens `http://127.0.0.1:4000`.
  If the port is busy with a running Studio, just opens the browser.

---

## 4. Data model

### 4.1 Stage inference (files first)
| Stage | Evidence | Gate (who) |
|---|---|---|
| Idea | `ideas/<n>/<slug>.md`, or a backlog row | Start (owner) |
| Fact sheet | `<slug>.sources.md` (v3.0 fact sheet; older videos: the long dossier); `check-dossier` | none (read at gate 1) |
| Script | `<slug>.script.md`, `## Status` draft / approved | **Gate 1: Approve script** (owner) |
| Names | `namesIn(narration)` against `pronunciations.json`; a review line on the Script card | none: Studio applies high-confidence web respellings; the owner can change any |
| Scene plan | `storyboards/<slug>.storyboard.json` exists and matches the approved script | none (built automatically after gate 1) |
| Scenes | character sheets (pre-step) + every planned `art/videos/<slug>/scene-*.png` | **Gate 2: Make clips from these** |
| Clips | `art/videos/<slug>/clips/*.mp4`, one per beat | **Gate 3: Approve the clips** (a regenerated one alone) |
| Fill | no planned pictures left in the storyboard | none (automatic after gate 3) |
| Voice | `.voiced.storyboard.json` + `.voice-report.md`, at the video's speed | (report reviewed) |
| Preview | `out/<slug>-preview.mp4` matching the voiced storyboard (its hash without the music level, from `out/<slug>-preview.json`; older previews: newer than it) | **Gate 4: Approve preview** (records the music level) |
| Final | `FinalCut/*/video.json` with this slug + `<slug>-vN.mp4` | (automatic after approval) |
| Kit | `upload-details.txt` + both thumbnails | **Gate 5: Approve kit** |
| Uploaded | `status.json → uploaded` | **Mark uploaded** (owner) |

**Out of date:** each approval stores a hash of what was approved (narration text, storyboard
file, voiced file). If the upstream hash changes, every later stage shows "out of date" and
its gate is cleared. File mtimes are a fallback (e.g. preview older than the voiced file).

### 4.2 `ideas/<niche>/<slug>.status.json`
```json
{
  "slug": "chernobog", "niche": "slavic", "title": "The Black God",
  "archived": false,
  "gates": {
    "script":  { "approvedAt": "2026-12-08T..", "hash": "sha1:beats+quote+sources", "basis": "sha1:fact-sheet" },
    "scenes":  { "approvedAt": "...", "files": ["scene-b1.png", "scene-b2.png"] },
    "clips":   { "approvedAt": "...", "files": ["clip-scene-b1.mp4"] },
    "art":     { "sheets": { "chernobog": "chernobog-sheet-v1.png" },
                 "paintings": { "scene-b1.png": "approved" }, "clips": { "clip-scene-b1.mp4": "approved" },
                 "approvedAt": "..." },
    "preview": { "approvedAt": "...", "hash": "sha1:voiced", "musicVolume": 0.08, "notes": [ { "t": 12.4, "text": "..." } ] },
    "kit":     { "approvedAt": "..." }
  },
  "voice":    { "speed": 1.0 },
  "final":    { "folder": "FinalCut/30-chernobog", "file": "chernobog-v1.mp4" },
  "uploaded": { "date": "2026-12-12", "youtube": "https://...", "instagram": "https://..." },
  "results":  [ { "date": "2026-12-19", "day": 7, "platform": "youtube", "views": 412, "viewedVsSwipedPct": 71, "weakestBeat": 6 } ],
  "claude":   { "draft": "<session-id>", "art": "<session-id>" },
  "history":  [ { "at": "...", "event": "gate 1: script approved", "by": "owner" } ]
}
```
- Validated against `ui/schema/status.schema.json`. Written atomically (temp file + rename).
- Created on first touch; for existing videos a one-time **backfill** builds it from files
  (Kumbhakarna: every gate approved, final and kit present, not uploaded).
- `## Status` in the script stays the record the CLI checks; the app keeps both in step.

### 4.3 Backlog
`ideas/<niche>/backlog.md` tables are parsed into cards (topic, everyone knows, reason, source,
hook). **Start this video** asks for a slug, writes `ideas/<n>/<slug>.md` (topic / for / one
point + the script-guide worksheet, prefilled from the row), creates `status.json`, and the
card moves to the Idea column. The backlog row gets a `→ started <slug>` marker.

Added 2026-11-26:
- **Discard** (top right of each backlog card, on the Ideas screen and in the board's Backlog list;
  two clicks): `POST /api/backlog/:niche/discard {line, topic}` removes the row (both must still match)
  and lists the topic under `## Discarded ideas` at the end of the file. Started rows can't be
  discarded. Studio keeps a backup of the file.
- **Get more ideas** (next to each group heading, 3, 5 or 10): the `ideas` job, a headless Claude
  run (model setting "Get more ideas", Sonnet by default) that may edit only the niche's backlog
  file. It reads the file (existing rows, discarded ideas, videos on the channel), checks each new
  idea in the source library (`search.mjs`, `show.mjs`; web only for what the library lacks), and
  adds rows to the end of that group's table. Its cost goes in the credits ledger as "Backlog ideas".
  Groups stay visible when empty, so a group can be refilled.

### Update scene plan from script (2026-11-29)
When the approved script changes after the storyboard was built, `storyboardDrift(n, slug)` (files.mjs, the
same comparison as validate-storyboard's script drift) finds the first differing word. The board then says
"The storyboard's narration is from an older script", and Scene Planning shows the difference with
**Update scene plan from script**: the `sbsync` Claude run (storyboard model, may edit only that storyboard
and run validate-storyboard / check-script). It changes only the scenes whose words changed, adds scenes for
new lines (on the neighbouring beat's planned painting; a new planned painting only when needed, within
maxPaintings), removes scenes for cut lines, and keeps pictures, camera notes, kept picks and on-screen text
that still fit; it validates until no "narration differs" error. The owner then approves the plan as usual.
**Rebuild storyboard plan** (a full re-plan) stays for when the whole plan should start over.

### The owner picks the opening and the ending (2026-12-01)
Scripts in niches whose config lists `format.endingShapes` (ramayan and lore) carry `## Endings` (one option per shape,
`1. [Shape] text`, in the config's order; seven) and `## Chosen ending`, like the hooks (`parseScript` returns
`endings: [{shape, text}]`, `chosenEnding`). The Script card shows a Hooks panel (the opening) and an
Endings panel under the narration (the close), each option with **Use this** and the video's estimated
length with it (`hookSec`, `endingSec`). **Use this** is `PUT /api/file {path, choose: {kind, index}}`
(`saveScriptSection`): it sets the chosen number and rewrites the narration's opening (`hookFix`) or close
(`endingFix`, files.mjs: swaps a listed ending, else replaces as many closing sentences as the new one has)
in one save; an approved script goes back to draft. **Put ending N at the close** mirrors the hook fix.
`scriptHash` covers the endings only when the script has them, so older approvals still match.
check-script: one ending in each configured shape, the chosen one within `maxEndingWords` and the
narration's last words; warns when another option would break the length limit, and when the narration
still uses "They will say". Scripts approved before the rule (no `## Endings`) get a warning only.

### Discard a video from the board (2026-11-30)
Every board card has **Discard** (asks Yes/No). `POST /api/discard/<niche>/<slug>` (`discardVideo`, edits.mjs) moves
everything that belongs to the video, never deleting: `ideas/<niche>/<slug>.*`, `storyboards/<slug>.*`,
`out/<slug>-preview*`, `art/videos/<slug>/`, `renderer/public/assets/<slug>/`, `archive/renderer-assets/<slug>/`,
`ui/state/fill-keep/<slug>.json`, into `archive/discarded/<niche>/<slug>-<time>/` at the same relative paths, with a
`manifest.json` (move them back to restore). Folders move file by file (a watched folder cannot be renamed whole on
Windows). Refused while a job runs for the video, and for a video with a rendered final in FinalCut/ (use Archive).
Shared files stay: character sheets, sources, the backlog, the credits ledger.

### On-screen text and the voice (2026-11-30)
- **Label rules (2026-12-12):** `labelProblems` / `storyboardLabelProblems` in `scripts/lib.mjs` (length, sources,
  lists of three or more, sentences). The router sends them as `storyboard.labels`; the scene editor shows a live
  count and the save (`edits.mjs`) refuses a typed label with an error; the voice command refuses to start while any
  label error remains; the Storyboard card lists the problems with **Shorten labels** (Claude stage `labels`: the
  storyboard is saved when it starts and, after it, everything but titles and captions is put back). Uploaded
  videos only warn.
- **Storyboard approval** covers the plan only: `storyboardHash` leaves out each visual's on-screen text
  (`ON_SCREEN_TEXT`: title, caption, textPosition, text), so editing it keeps the approval. Approvals stored with
  the older hash (text included) still match while unchanged, and the board moves them to today's hash.
- **Voice** is out of date only when what make_voice.py reads changed: the scenes without their visual, source and
  durationSec, and the music choice (`voiceCurrent`). A visual-only change (pictures, camera, on-screen text, a
  fill) is copied into the voiced storyboard by `syncVoiced` when the board is evaluated (plan approved, fill
  current), keeping the voice run's durations, captions, overlays and audio; a backup is kept and the history notes
  it. The preview then shows as out of date (render it again); the voice does not.

### Fixes from the cards (2026-12-17)
Owner: "what can we do to do every fix in the app itself". Full plan and the as-built table:
[prd-in-app-fixes.md](prd-in-app-fixes.md).
- **Something's wrong?** on every card starts the Claude stage `fix` (`args.area`: preview, storyboard, plan, art,
  sounds, script, sources, kit, job, pipeline; `kind`: fix or check). Tools and writable files per area come from
  `ui/server/fixes.mjs`; the files are copied before the run (`ui/state/fix/<slug>/runs/<job>/`), and **Undo this
  fix** puts them back. Studio's guards undo any change to the words, timings, captions or audio.
- The run reports `Cause:`, `Changed:` and `NEEDS ...:` lines; the card shows them with buttons (Art card, Send to
  the script, Run voice, Write a proposal) and the frames it looked at.
- Free buttons (commands): Recheck joins, Join report, Check sound repeats, Fix render files, Check against today's
  rules (Overview and Board), Apply / Revert / Discard a proposal (Proposals page).

### Edit in code (2026-11-29)
The Art tab's **Edit** on a scene painting or a character sheet offers two ways: **Edit in code (free)** and
**Edit with OpenArt (credits)** (image-to-image, the earlier behaviour; the only way for clips and wardrobe sheets).
Edit in code is an art-stage Claude run (`mode: "edit", method: "code"`, the art model) with no OpenArt tools and
no credit confirmation. It may write only the video's art folder and `art/characters/**`, and run
`ui/tools/local_edit.py` (zoomed coordinate grids; a JSON recipe in an `edits/` folder: fill from the background,
tile a texture, clone, colour adjust; `--draft` trials) and `contact_sheet.py`. It saves the next `-vN` (never
overwrites); Studio moves the earlier version to `old/` as after any edit. It removes, covers, moves or recolours
what is in the image; when the request needs something newly painted, it stops and points to the OpenArt edit.

### Series tune and pronunciation editing in the Library (2026-11-28)
- **Library > Music > Series tune** (niches with `music.style`): every tune in `niches/<n>/music/` with its
  raga, key, tempo and a player; **Use as series tune** (`POST /api/music/:niche/series {file}`) sets
  `music.file` (and the licence from the tune's sidecar) through the schema and check-niche. **Generate a new
  tune** runs the `series-tune` command: `make_score.py --style <music.style> --mode <raga> --seed <random>
  --seconds 80` into `niches/<n>/music/<n>-theme-<raga>-s<seed>.wav` (never overwrites). With
  `music.perVideo: false` the storyboard approval makes no tune per video, and a video tune made on the Music
  card uses the niche's style.
- **Library > Pronunciations**: each word has **Edit** (type a respelling, Test in the niche's voice with
  `pron-test`, then Approve this / Keep as written) and **Delete** (two clicks, `pron-remove` →
  `pronounce.py <niche> remove <word>`). The test clips (`out/pronunciation/<n>/<word>/`) are listed under the row.

### Finished videos, one name per step, gold buttons (2026-11-30, owner: "proceed" on the usability review)
- **Uploaded = finished.** An uploaded video's page is read-only until the owner clicks *Reopen to change* (remembered per
  video in that browser). While locked, the client refuses every write except recording results, the upload links and
  archiving (`setWriteLock` in `ui/src/api.ts`). On the board, in Needs you and on its page, a stage still open after
  upload shows as **Not needed** and no longer counts (`frozenAfterUpload` in `board.mjs`); a reopened page asks for the
  live state (`/api/video/...?live=1`). Gates and checks always use `evaluate()` itself.
- **One name per step, everywhere in Studio:** Scene Planning (the plan, key `storyboard`), Storyboard (the fill, key
  `fill`), Final Kit (final, kit and uploaded on one card and one board column). Names sit in the Script column, as on the
  video page. Board columns: Idea, Lore, Script, Scene Planning, Art, Sound & Preview, Final Kit (Uploaded has its own page).
  The keys, URLs and the skills' own wording (`/storyboard`, "storyboard plan") are unchanged.
- **Gold means "the next thing to do".** A Claude run, Run voice and Regenerate score are gold only while their step is
  open; a disabled button is never gold; Ideas' "Start this video" is a plain button (New idea stays gold).
- **Gold, refined:** a Claude run button is gold only while its stage is *To do* (waiting for that run), not while it
  waits for the owner's review.
- **Speed:** the niche config (schema-checked) and the bookend clip lengths are cached until their files change
  (`files.mjs`); `/meta` and `/board` reuse index.mjs's Needs-you copy instead of evaluating every video again.
- **Needs you, said plainly:** a board card shows the first stage waiting for the owner and what it needs; the Needs-you
  menu names stages as Studio does (Lore, Names) and shows the niche.
- **Names on the Script card:** one panel, one compact row per name; "Add a name the scanner missed" is folded away once
  every name is checked; a settled name no longer shows its finished job.
- **Voice report:** a number in digits on one side and in words on the other ("3"/"three", "7th"/"seventh") is no
  longer a note (`scripts/voice/align.py`, owner asked 2026-11-30); real differences still are.

### Kept picks survive Fill (2026-11-27)
Fill rebuilds each scene's picture from its plan id, so it used to undo the owner's own picks (Valmiki:
the hook switched to clip 8 went back to clip 1 twice). Now a scene edit that changes a picture setting
(`type`, `src`, `depth`, `motion`, `focus`, `parallax`, `flicker`, `sweep`, `fit`) sets `visual.keep: true`;
the editor shows it as "Keep my picture" (untick to release) and the scenes table as "kept". The Fill run
is told to leave kept scenes alone, and as a guard Studio saves their visuals before the run
(`ui/state/fill-keep/<slug>.json`) and writes back any that changed afterwards, noting it in the history.
The Fill check (`planStatus` → `stale`) holds kept scenes only to "shows approved art (any painting's
clip or picture)", not to "shows this plan's newest art"; otherwise a kept pick would read as "fill
again" forever. Fill has no approval of its own: the storyboard approval covers the plan and on-screen text.

### Names gate (2026-11-26; superseded by v0.2: no names gate, the web check's high-confidence respellings apply in every niche and nothing waits)
After the script approval the web check runs (Claude "names" run). A niche whose config sets
`names.autoApprove: false` (ramayan) gets no automatic approvals; others keep the high-confidence ones.
The storyboard plan is locked until `namesOk` (every name approved or kept as written): the Claude
storyboard stage refuses, the board shows "Waits for every name", and the Storyboard tab's button says
why. When a `pron-approve` / `pron-keep` job for a video finishes and it was the last open name, Studio
starts the storyboard plan run (only if the video has no storyboard yet).

---

## 5. Screens

### 5.1 Top bar (every screen)
Niche switcher · **Needs you (n)** badge · running jobs indicator · OpenArt credits (last known,
with date) · Archive toggle · Settings.

### 5.2 Week (home, v0.2) and Board (`/board`)
Week: the five gates with the videos waiting at each (approve in batches by type), then every video in
progress with its column, the gate waiting and a budget bar. Board columns (2026-12-11): Idea · Script · Scene
Planning · Art · Sound & Preview · Final Kit (uploaded videos are on the Uploaded page).
Board (owner, 2026-12-11: it looked empty): **All niches** by default, with niche pills to filter (remembered;
`/board?n=<niche>` links one); a summary row (in progress, videos waiting for you, running, backlog ideas, uploaded,
credits spent); each column says what it is for, with a dashed "Nothing at this step" when empty; a note with a link to
Ideas when nothing is in progress. `GET /api/board?niche=all` returns every niche (backlog cards then carry `niche`).
Each card: the first painting with the title over it (a niche-coloured initial when there is none), niche tag and
length on the picture, a progress strip (one segment per step, coloured by state), badges (**Needs you**, **Out of
date**, **Running**, **Failed**), what it needs from you or its next step, the budget bar, slug; Discard shows on
hover. Click opens the video page.
Backlog cards sit at the top of the Idea column (collapsed group).

### 5.3 Video page (2026-12-11: one card per step, ten cards across the top)
| Card | Shows | Actions |
|---|---|---|
| Overview | Stage table, history, next step, budget bar, locked style and voice | Archive/restore |
| Idea | The idea file + worksheet | Edit, Write the fact sheet / Draft script (Claude) |
| Fact sheet | The fact sheet; the quote and survives-vs-reconstruction lines first; `check-dossier` results | Edit, Run checks, Request changes / Redo (Claude). No approval |
| Script | Titles, the 10 beats (role, word count, long sentences flagged), quote, sources, notes, `check-script` results; the Names review line below | Edit (§6), Run checks, **Gate 1: Approve script**, Request changes (Claude); names: Change (test and set a respelling), add a missed name, check names on the web |
| Scene Planning | The plan table, script updates (update the words / remake the plan), rebuild; no approval | |
| Art | Characters, paintings grid, clips grid, resources; gates 2 and 3 and the budget bar at the top | Generate (credit dialog with the whole-video estimate and the cap), Set aside, Repaint note, Edit; **Make clips from these** (gate 2), **Approve the clips** (gate 3), Approve this clip (a regenerated one after gate 3) |
| Storyboard | The filled storyboard (Fill runs by itself after gate 3); pictures, camera, on-screen text | Edit |
| Sound | Voice speed for this video, voice report, per-scene audio, music | Run voice |
| Preview | Player, notes, music level | Make preview; **Gate 4: Approve preview** → Render final |
| Final Kit | Final versions + player; upload-details sections with Copy; both thumbnails; results | Make kit (Claude `/publish`), Remake thumbnails, Edit text, **Gate 5: Approve kit**, **Mark uploaded**, Record results |

### 5.4 Ideas
Backlog cards per niche, idea files, **New idea** form (worksheet fields from
`niches/<n>/script-guide.md` §11), Start this video.

### 5.5 Library
Character sheets (from `art/characters/`, status from `art/README.md` table) · music tracks ·
niches (config viewer/editor with `check-niche` on save; niche.md, style-sheet, script-guide) ·
FinalCut index · pronunciations dictionary for the niche.

### 5.6 Jobs
Queue, running job with live log, history (last 100), Cancel (kills the process tree), Retry.

### 5.7 Settings
Port, sound on/off, Windows notifications on/off, Claude runs on/off, credit-confirm threshold.

**Look:** neutral dark (`#121316` bg, `#1b1d22` panels, `#e6e6e6` text), Inter/system sans,
gold `#d9a85a` for accent and the Needs-you badge, Cinzel only for the app title. Colour tokens
in CSS variables; works from 1280 px wide; keyboard reachable; no light theme in v1.

---

## 6. Editing rules ("edit everything", made safe)
| File | Editable | On save |
|---|---|---|
| Idea `.md`, backlog | yes | — |
| `.script.md` | yes, by section (hooks, chosen, narration, sources, notes) | Re-run `check-script`. If hooks/narration/sources changed on an approved script: Status → `draft`, script gate cleared, storyboard/voice/preview/kit marked **out of date** |
| `.storyboard.json` | visual fields only (type, src from the video's paintings, motion, focus, parallax, flicker, sweep, title, caption, source). **Narration is read-only** (must match the script word for word) | Re-run `validate-storyboard`; storyboard gate cleared |
| `.voiced.storyboard.json` | **never**, except the music level from the Preview card | — (rebuilt only by Run voice); a new level clears the preview approval |
| `upload-details.txt` | yes (per section) | kit gate cleared |
| `niches/<n>/config.json` | yes (form + raw JSON) | schema + `check-niche`; refuse to save if it fails |
| `niche.md`, `style-sheet.md`, `script-guide.md` | yes | — |
| `pronunciations.json` | only through `pronounce.py` commands (buttons) | — |
| Paintings, renders | no editing; paintings can be set aside (move to `old/`) | — |

Every save keeps a backup in `ui/state/backups/<path>/<timestamp>` (last 20 per file).

---

## 7. Jobs and commands (whitelist in `ui/server/commands.mjs`)
Parallel runs (owner, 2026-12-11; `jobs.mjs` `canStart`): jobs for different videos run side by side (Claude runs,
voice, depth maps, music), at most 3 at once; one video's jobs run one after another; previews and finals run one at
a time across all videos; a second voice or depth job waits for 2 GB of free memory; pronunciation jobs stay one at a
time; checks always run in parallel.

| Id | Runs (cwd = project root unless noted) |
|---|---|
| `check-niche` | `node scripts/check-niche.mjs <niche>` |
| `check-script` | `node scripts/check-script.mjs ideas/<n>/<slug>.script.md` |
| `validate` | `node scripts/validate-storyboard.mjs storyboards/<slug>[.voiced].storyboard.json` |
| `pron-scan` | `.venv\Scripts\python.exe scripts/voice/pronounce.py <n> scan <script>` |
| `pron-test` | `… pronounce.py <n> test <Word> "<say>"…` (no `--play`; audio plays in the browser) |
| `pron-approve` / `pron-keep` | `… pronounce.py <n> approve <Word> "<say>"` / `keep <Word>` (owner click only) |
| `voice` | `.venv\Scripts\python.exe scripts/voice/make_voice.py storyboards/<slug>.storyboard.json [--speed <status voice.speed>]` (v0.2: names never block it) |
| `preview` | `node scripts/render.mjs storyboards/<slug>.voiced.storyboard.json --preview` |
| `final` | `node scripts/render.mjs storyboards/<slug>.voiced.storyboard.json` (only when the preview gate is approved and current) |
| `depth` | `.venv\Scripts\python.exe scripts/art/make_depth.py <images…>` |
| `thumbs` | `.venv\Scripts\python.exe scripts/publish/make_thumbnail.py <painting> <FinalCut folder> --lines … --name …` |
| `studio` | `npm run studio` (cwd `renderer/`), opens Remotion Studio |
| `claude-*` | see §8 |

- Arguments are validated: slugs `^[a-z0-9-]+$`, niches must exist, paths must resolve inside
  the allowed folder for that command, words `^[\p{L}' -]+$`.
- Queue: one render at a time, one Claude run at a time, checks run in parallel.
- Output streamed over SSE; parsed for known lines (`OK`, `WARN`, `ERROR`, `Done:`,
  `Duration:`, Remotion progress %) to show progress bars and results.
- After a job, the watcher refreshes the board; the job result links to the files it wrote.

---

## 8. Claude stages (phase 3)
- Runs `claude -p "<prompt>" --output-format stream-json --verbose --allowedTools <stage list>`
  with cwd = project root. The stream is shown in the job log (text, tool calls, results).
- The session id is saved in `status.json → claude.<stage>`. **Request changes** runs
  `claude -p "<feedback + timestamped notes>" --resume <id> …` so Claude keeps the context.
- Gates: the skills already stop at each gate; in headless mode the run simply ends there.
  The owner approves in the UI. Approvals that are pure file changes (script Status, storyboard
  gate) are done by the server, not by Claude. Approvals that continue Claude's work (art:
  sheet approved → paint scenes) resume the session with "Approved: <items>. Continue."
- Prompts are the existing skills: `/draft <n> <idea-file>`, `/art <script>`,
  `/storyboard <script>`, `/publish <voiced>`, plus a fixed preamble: "You are running from
  LoreScroll Studios. Stop at the gate; do not approve anything; end with a one-line summary."

| Stage | Allowed tools |
|---|---|
| draft | Read, Write/Edit in `ideas/<n>/`, WebSearch, WebFetch, `Bash(node scripts/check-script.mjs *)`, `Bash(node scripts/check-niche.mjs *)`, pronounce.py `scan`/`test` |
| names | Read, WebSearch, WebFetch, Write/Edit only `ideas/<n>/<slug>.names.json`, pronounce.py `scan` (no `test`: no sample clips, owner 2026-11-27). Starts by itself when the owner approves a script with unchecked names (Claude runs on); no skill and no gate. Writes suggestions with sources only; never approves or keeps. Names the owner adds by hand on the Script card go to `ideas/<n>/<slug>.names-added.json` (POST /api/names/<niche>/<slug>, add/remove; only Studio writes it) and count in the names gate. When the run ends, Studio (`autoApproveNames`, owner's choice 2026-11-26) approves each still-open name whose suggestion is `confidence: "high"`: `pron-approve` when it has a respelling and two or more opened source URLs, `pron-keep` when `asWritten`; logged in the video's history. Medium and low stay for the owner. Default model Sonnet. |
| art | Read, Write/Edit in `art/`, OpenArt generate/get/folder tools, WebFetch, image download to `art/videos/<slug>/` |
| storyboard | Read, Write in `storyboards/` and `renderer/public/assets/<slug>/`, `make_depth.py`, `validate-storyboard.mjs` |
| publish | Read, Write in `FinalCut/<NN>-<name>/`, `make_thumbnail.py` |

- **Credits:** before an art run the dialog shows an estimate (sheet 20; wardrobe 20; scene painting 24 with
  one reference, 38 with two; clip 70; × planned count), the whole video against its 1,200-credit cap with the
  automatic trims (v0.2), and the last known balance; Confirm to start. Over the cap: refused.
  The art prompt asks Claude to end with a JSON line `{"credits": <balance>, "spent": <n>}`;
  the server saves it to `ui/state/credits.json` and the video's `credits.spent`.
- To verify first (build session spike): `/skill` invocation inside `claude -p` for skills with
  `disable-model-invocation: true`; claude.ai OpenArt connector availability in headless runs;
  exact `--allowedTools` patterns for MCP tools.
- Runs use the Claude Code login already on this machine, same as chat.

**Spike results (session 2, 2026-11-23):**
- Skills run inside `claude -p` when the prompt starts with their slash command, including those
  with `disable-model-invocation: true`. Studio's rules go in `--append-system-prompt`, so the
  skill's `$ARGUMENTS` stay clean.
- `--permission-mode dontAsk` refuses every tool not on `--allowedTools`; refusals come back in
  the result's `permission_denials` and are shown on the job.
- The claude.ai OpenArt connector works headless (it loads through ToolSearch). The exact tool
  name is the allow pattern, e.g. `mcp__claude_ai_OpenArt__openart_account_get`; others are refused.
- Path rules such as `Write(ideas/lore/**)` are relative to the project root. `--disallowedTools`
  beats a broader allow (and a skill's own `allowed-tools`), so every run denies status files,
  voiced storyboards, pronunciations.json, `ui/`, `scripts/`, `schema/`, `renderer/src/`,
  make_voice.py, render.mjs and the pronounce/produce/new-niche skills.
- Both `Bash(...)` and `PowerShell(...)` forms are listed, since runs on this PC may use either.
- Headless runs have no general shell, so two narrow helpers live in `ui/tools/`:
  `studio-tool.mjs save-image` (download one image into the video's art folder; images only,
  never overwrites) and `copy-art` (paintings into `renderer/public/assets/<slug>/`, never
  overwrites), plus `contact_sheet.py` (previews and contact sheets inside `art/`).
- Credits: the art prompt calls `openart_account_get` at the start and end; Studio takes the
  balance from those results (falling back to the run's final JSON line) and saves it to
  `ui/state/credits.json` and the video's `credits.spent`. Every art run, continuations too,
  needs a confirmed estimate.
- A draft run that sets the script's Status to approved is undone by Studio (owner-only approvals);
  while a Claude draft run is going, Studio does not record approvals from the script file.

---

## 9. Alerts
- **Needs you** count = gates waiting + failed jobs + out-of-date items. Shown in the top bar,
  on cards and in the browser tab title (`(2) LoreScroll Studios`).
- Chime (short local sound file) when a job finishes or a gate opens; toggle in Settings.
- **Windows notification** via the browser Notification API (permission asked once); if no
  Studio tab is open, the server falls back to `node-notifier` (local dependency).

---

## 10. Security (local only)
- Binds to `127.0.0.1` only. Rejects requests whose `Host` isn't `127.0.0.1:<port>` or
  `localhost:<port>` (DNS-rebinding guard) and POSTs whose `Origin` isn't the app.
- A per-launch random token in a cookie for all `/api` writes.
- Path safety: every path is resolved and must stay inside the project and inside the folder
  allowed for that operation; `..`, absolute paths and symlinks out are refused.
- `/media` serves only: `FinalCut/`, `out/`, `art/`, `renderer/public/assets/`,
  `niches/*/{voice,video,music}/`. No `.secrets/`, `.venv/`, `models/`, `.cache/`.
- No delete endpoint. No shell. No upload to any platform.

---

## 11. API (server)
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/board?niche=` | cards with stage, badges |
| GET | `/api/video/:niche/:slug` | everything for the video page (parsed files + status) |
| GET | `/api/backlog/:niche` · `/api/library/:niche` · `/api/jobs` | lists |
| POST | `/api/ideas/:niche` | new idea / start from backlog row |
| PUT | `/api/file` | save an editable file (§6 rules applied server-side) |
| POST | `/api/gate/:niche/:slug/:gate` | approve / clear a gate: v0.2 `script`, `scenes`, `clips`, `preview`, `kit` (+ `music`, `archive`, `art` repaint note); `sources` and `storyboard` answer "no gate" |
| POST | `/api/art/:slug/aside` | move a painting to `old/` |
| POST | `/api/uploaded/:niche/:slug` | date + links; updates FinalCut index row |
| GET | `/api/week` | v0.2 home: gates batched by type, videos in progress, credits vs cap |
| POST | `/api/voice-speed/:niche/:slug` | v0.2: `{speed}` (0.5-2, or null for the niche's) |
| POST | `/api/results/:niche/:slug` | results (v0.2 day-7 fields: `viewedVsSwipedPct`, `weakestBeat`; `day` computed) |
| POST | `/api/jobs` | `{command, args}` from the whitelist |
| POST | `/api/jobs/:id/cancel` | stop |
| GET | `/api/events` | SSE: `files`, `job`, `alert` |
| GET | `/media/*` | range-served files |

---

## 12. Build plan
**Session 1: phases 1 + 2**
1. Scaffold `ui/` (package.json pinned, `.npmrc`, Vite, server skeleton), `start-studio.bat`,
   `.gitignore` entries (`ui/node_modules`, `ui/dist`, `ui/state/`).
2. Server: security middleware, file readers reusing `scripts/lib.mjs`, stage inference,
   status store + backfill, watcher + SSE, media range serving.
3. Client: theme, top bar, Board, Video page read views, Ideas, Library, Jobs.
4. Actions: job runner + whitelist, checks, voice, preview, final, depth, thumbnails,
   pronunciation test/approve/keep, gates, editing rules, set aside, mark uploaded, alerts.
5. Docs: README (LoreScroll Studios section), `docs/pipeline-flow.md` (UI as an alternative way
   to run each stage), CLAUDE.md Files list (`ui/`, `status.json`), project-status entry.

**Session 2: phase 3** — Claude runner, per-stage tool lists, request-changes with resume,
credit confirm and tracking, Claude-run buttons on Idea/Script/Art/Storyboard/Kit tabs.

**Later (not designed yet):** YouTube/Instagram stats, upload automation, phone access.

---

## 13. Verification
- `start-studio.bat` on a clean checkout installs, builds, starts and opens the browser.
- Board shows Kumbhakarna at **Kit** with Uploaded empty; Hanuman only with Archive on;
  text-file-editor (demo niche) at Storyboard when switching niche.
- Final video plays and seeks (range requests); Copy buttons copy the right sections.
- Run `check-script` on Kumbhakarna → OK; run on Hanuman → the known 74 s error shows as Failed.
- Edit Kumbhakarna's narration in a scratch copy niche/slug → Status becomes draft, later stages
  "out of date"; revert → stays draft until approved again.
- Preview render job streams progress and the board updates when `out/<slug>-preview.mp4` lands;
  final render refuses until the preview is approved; a final creates `-v2`, never overwrites.
- Pronunciation test plays in the browser; approve writes `pronunciations.json` via pronounce.py.
- Security: request with `Host: evil.com` → 403; `/media/../.venv/…` → 400; POST without token
  → 403; nothing listens on non-loopback interfaces (`netstat`).
- `renderer/src/`, `scripts/`, `schema/` unchanged (compare file hashes before/after).

## First comment picker (2026-12-17)

The publish run writes `FinalCut/<NN>-<slug>/comment-options.json` (6-8 comment lines in at least 4 ending styles, each
with the fact-sheet lines it comes from). The Upload kit card shows two dropdowns, **Ending style** and **Comment**;
**Use this comment** (`POST /kit-comment/:niche/:slug {id}`, `pickComment` in ui/server/edits.mjs) swaps the line
everywhere in upload-details.txt (Instagram line 3, the end of the YouTube description, PINNED COMMENT, the notes) and
records the pick. **Approve kit** is refused until a line is picked. Kits made before have no options file and are
unchanged. Studio never posts the comment; the owner posts and pins it.

## Thumbnail editor (2026-12-18)

Remake thumbnails on the Final card has Lettering style and Colours dropdowns and a live editor for both
thumbnails: drag the text to move it, scroll over it or use the slider to size it (40-200%), Reset for the standard
place. While dragging, the browser moves the text alone (`<v|w>-text.png`) over the picture; about half a second
after the last change `POST /thumb-preview` (ui/server/thumbs.mjs) runs `make_thumbnail.py --preview` into
`ui/state/thumbs/<slug>/<key>/` and the exact picture replaces it. Make thumbnails passes the places as
`--v-place` / `--w-place`. The kit folder is touched only by Make thumbnails.

## Speed (2027-01-01)
Studio answers one request at a time, so anything slow holds up every click. Keep these in place:
- **One look, one read:** code that goes over many videos runs inside `scan()` (`ui/server/files.mjs`). The FinalCut folders and each
  storyboard's niche are read once and shared until the look ends.
- **Niche settings** always come from `loadNicheCached`; `loadNiche` checks the whole schema again on every call.
- **Needs you** skips uploaded and archived videos, and is counted at most every 3 s (`refreshNeeds`, `ui/server/index.mjs`). The pages
  reload at most every 2 s while a run keeps saving files (`watcher.mjs`).
- **Uploaded videos' cards are kept** until their files, jobs or settings change, and for 10 minutes at most (`board`, `forgetCards`).
  A new folder that changes a card must be in the watcher's list or in `cardKey`.
- **Small pictures:** grids use `small(240 | 720, path)` from `ui/src/api.ts`; zoom uses `media(path)`, the full file. Copies are made on
  first use into `ui/state/small/` (safe to delete); until one is ready the page gets the full picture.
- **A final's length** is read from the MP4's header, never the whole file.
- Test: `node --test experiments/hindu-epics-baseline/studio-speed.test.mjs`.
