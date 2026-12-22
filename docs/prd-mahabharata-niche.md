# PRD: Mahabharata niche ("Curses and Choices"), with hard cuts, insert crops and a pacing check

Status: **approved by the owner 2026-12-19** (written the same day from the owner's grill answers). **All built 2026-12-19:** A (the niche,
`/new-niche mahabharata`), B (hard cuts), C (insert crops), D (the pacing warning), E (title rule, series line, default
publish time). Changes made while building are noted in the rows below.
Nothing below is built yet. Series plan: [ideas/mahabharata/backlog.md](../ideas/mahabharata/backlog.md).

## Context

The owner wants a 15-video Mahabharata series of curses and choices, each one a decision that settled Kurukshetra
before the war. The format keeps the narrated v3.1 short (paintings plus Vivix camera-led takes) and adds an edited
"hybrid" pace:
- a visual change every 2-4 s;
- **one hard cut at the reversal and one at the payoff**;
- 2-3 **free insert crops** (an eye, a hand or an object, zoomed from a painting we already have);
- a default posting time and searchable titles.

The pipeline can't do the cuts, inserts or pacing today. Since 2026-12-16 the takes forbid hard cuts ("never a
hard cut between paintings"). This PRD sets up the niche and the features it needs. Every feature is turned on by a
niche config flag, so the other niches and every existing video stay exactly as they are.

## Scope

- New niche `mahabharata`, made only through `/new-niche mahabharata`. Ramayan, lore, slavic and gods-doomsday
  don't change.
- Feature flags (niche config): `format.hardCuts`, `format.inserts`, `format.maxStillSec`, `publish.titleMustInclude`,
  `publish.defaultTime`. Today only mahabharata sets them.
- **v3.0 and v3.1 apply in full:**
  - a fact sheet, the five gates, a 1,200-credit cap, at most 10 paintings and 10 takes;
  - 45-55 s (a long cut only for a second reversal);
  - present tense, a hook of at most 12 words, a re-hook, a reversal by the middle, a send line;
  - `## Screen hook`, `plan.opener`, `plan.loopShift`, the loop;
  - a pinned binary question.

## A. Niche identity (config.json, niche.md, style-sheet.md)

| # | Decision (owner, 2026-12-19) |
|---|---|
| A1 | **Voice:** same as Ramayan: `kokoro`, `bm_lewis`, speed 0.94, `en-gb`, whisper align. |
| A2 | **Look:** Ramayan's bronze and gold. `theme` copied from `niches/ramayan/config.json` (`look: bronze`, Cinzel). |
| A3 | **Music:** a score for each video, `make_score.py` hindu style, `--loop` (v3.1), climax on the reversal beat. `music.perVideo: true`. |
| A4 | **Thumbnail:** the LoreScroll `epic` font (`thumbnail.byMythology` with `hindu: epic`), gold-silver palette. |
| A5 | **Format:** `format.style: "story"`, `format.camera: "one-take"`, `format.takes` from `_template` (Vivix W1, element2video, 720p, 2 paintings a take, up to 15 s, ~90 credits). Aim for 7-9 paintings and about 4 takes. No intro, no outro. |
| A6 | **Hooks:** statements, not questions. The series plan's 15 hooks are starting points, each checked against its fact sheet at `/draft` (at most 12 words). |
| A7 | **Series line**, "One curse. One choice. Kurukshetra was decided long before the war.": in the YouTube description and the Instagram caption (E2), and in a playlist description the owner pastes in by hand. Never spoken, never on the thumbnail. |
| A8 | **Sources:** Ganguli's translation (1883-96, all 18 books in `sources/`) is the baseline for every fact. Other translations (M. N. Dutt, critical-edition summaries) are used only to flag where they disagree. A later telling, if used, is named in the script. Blogs, fan wikis, TV serials and AI summaries never count. |
| A9 | **Folk tales** (Barbarika, Shakuni's bone dice, Gandhari's gaze) are not part of the 15. A later "not in the text" sub-series may cover them, with an on-screen `TRADITION, NOT VYASA` label and the named source (Skanda Purana etc.). Those sources must be added to `sources/` first. |
| A10 | **Character sheets** are made when a video first needs them, never in advance. After that they're reused: Krishna (videos 1, 3, 5, 11, 12, 14), Karna (4, 8, 12, 13), Bhishma (7, 9, 10), Arjuna, Yudhishthira. Wardrobe comes from `art/wardrobes/hindu/` first. |
| A11 | **Video 1 (Gandhari)** is kept, centred on the curse: Gandhari's grief and Krishna accepting it. Dwarka sinking is only the payoff, 36 years later, so it doesn't repeat `fall-of-dwarka` (gods-doomsday). Where it fits, art from that video is reused. |
| A12 | **Order:** as in the series plan, but **13 (Indra's bargain) comes before 12 (Ghatotkacha)**, so viewers see the spear given before it is spent. |
| A13 | **Kill rule:** after video 5 the owner reviews the day-7 numbers. If watch % is flat, stop and review before spending on 6-15. Written in niche.md. Studio blocks nothing. |
| A14 | **Language:** Ramayan's banned phrases and blocked topics, plus the template's list. |
| A15 | **Restraint (video 10, Draupadi):** the angle is her legal question in the court. No disrobing imagery as the hook, the first frame or the thumbnail. Written in style-sheet.md. |

## B. Hard cuts (where niche config has `format.hardCuts: ["reversal", "payoff"]`)

| # | Requirement |
|---|---|
| B1 | **Plan:** `/storyboard` groups the takes so that the reversal paragraph (script Notes `Reversal: ¶N`) and the payoff paragraph each **start a take**. The painting *before* each of them gets `transition: "cut"` (the plan's existing value, so no new `join` field; decided while building, 2026-12-19), and `takeGroups` starts a new take after it. The other joins keep the superimposed bridge (`bridge`, `transition`). |
| B2 | **Joins:** `scripts/art/match_takes.py --write` handles a `cut` join differently. There is no bridge peak and no `blend`. The outgoing take ends exactly on the scene boundary, the first word of the reversal or payoff scene. The incoming take starts at `from: 0`, on its own painting. It writes `cut: true` on the incoming scene's clip visual. |
| B3 | **Renderer:** in `renderer/src/clips/OneTake.tsx`, `takeSchedule` and `TakeTrack` give an incoming scene with `cut` a `blendF` of 0, so the take switches on that frame with no fade. The loop join (last take into take 1) is never a cut. |
| B4 | **Schema:** add a `cut` boolean to the clip visual in `schema/storyboard.schema.json` (next to `blend` and `seam`) (plan items reuse `transition: "cut"`). Add `cut` to `renderer/src/types.ts`, and `format.hardCuts` to `schema/niche-config.schema.json`. |
| B5 | **Checks:** in `scripts/validate-storyboard.mjs`, on a niche with `hardCuts` there are at most 2 cuts, and they must sit on the reversal and payoff scenes. On any other niche a `cut` is refused. `transitionLook` (`scripts/lib.mjs`) counts a cut as its own look, so the "no two transitions in a row alike" rule still works around it. |
| B6 | **Clip prompts:** a take that opens on a cut starts on its painting at full composition, with no morph in. The take that ends at a cut needs no landing bridge. This is added to `art/README.md` "Camera-led takes". |

## C. Insert crops (where niche config has `format.inserts: { "min": 2, "max": 3, "sec": 1 }`)

| # | Requirement |
|---|---|
| C1 | **Field:** a new optional `insert` on a clip scene: `{ "word": <narration word>, "focus": { "x", "y" } (0..1), "zoom": 1.5-4 (default 2.2), "sec": 0.6-1.5, "painting": <plan id, default the scene's own> }` (built with a focus point and zoom like the existing `punch`, instead of a crop box; 2026-12-19). It's a crop of an existing approved painting and costs no credits. |
| C2 | **Renderer:** `TakeTrack` draws the insert over the take. It cuts in on the word, cuts out after `sec`, and pushes in slowly (about 4%), with depth parallax when a `.depth.png` exists. It reuses the punch-in framing from `renderer/src/paintings/Painting.tsx`. The take keeps playing underneath, so its timing and seams don't move. |
| C3 | **Fill:** `/storyboard fill` picks 2-3 inserts: an eye, a hand or an object the narration names on that word. Never in the first 2 s (the hook and screen hook), never across a seam, cut or the loop. Studio's scene editor can move or remove an insert. That's a visual-only change, copied into the voiced storyboard by `syncVoiced` with no new voice run. |
| C4 | **Checks:** `validate-storyboard.mjs` checks that the count is within min-max, the crop is inside the painting, the word is in the scene's narration, and the insert doesn't overlap a seam, cut or the loop. |

## D. Pacing check (a warning, never an error)

| # | Requirement |
|---|---|
| D1 | When niche config has `format.maxStillSec: 4`, `validate-storyboard.mjs` builds a timeline of change events from the voiced timings and **warns** on any gap longer than 4 s. Change events are: a seam, a cut, an insert in or out, a `snap`, a label appearing, and an SFX one-shot `hit`. |
| D2 | Fill closes gaps first with a snap or an insert, within C's limits. Studio's Storyboard card lists any gaps that remain, and the owner decides. |

## E. Upload kit and publishing

| # | Requirement |
|---|---|
| E1 | **Searchable title:** niche config `publish.titleMustInclude` (the existing `publish` block, not a new `kit` one; 2026-12-19): `["Mahabharata", "{mainCharacter}"]`. Checked by `scripts/publish/check_kit.mjs`. The YouTube title is the v3.1 hook question plus "Mahabharata" and the main character's name, e.g. "Why Did Gandhari Curse Krishna? \| Mahabharata". The `/publish` check refuses a title missing either one. The main character is the first one in the fact sheet's characters section. |
| E2 | **Series line:** the closing line of the YouTube description (before the choice line and hashtags) and of the Instagram caption. |
| E3 | **Default schedule:** niche config `publish.defaultTime: { "tz": "America/New_York", "time": "09:00" }` (that is 7:30 pm IST). The Final card's Publish dialog pre-fills the next 9:00 ET slot as `publishAt` (uploaded private, scheduled by YouTube). The owner can change or clear it before confirming. Files: `ui/src/screens/video/Final.tsx` and `ui/server/publish.mjs`, which already refuses a time that isn't in the future. |

## F. Build order (after this PRD is approved)

1. `/new-niche mahabharata`, with section A as the interview answers. Move the series plan to
   `ideas/mahabharata/backlog.md` (13 before 12). Run `node scripts/check-niche.mjs mahabharata`.
2. Schema and types: `cut`, `insert`. Add the niche-config fields (`hardCuts`, `inserts`, `maxStillSec`,
   `publish.titleMustInclude`, `publish.defaultTime`) to `schema/niche-config.schema.json`.
3. Hard cuts (B). Test on a **copy** of an existing takes storyboard (sekhmet-destruction) in `out/`, never on a
   live video.
4. Insert crops (C).
5. Pacing warning (D).
6. Upload kit and schedule (E): the `/publish` skill and its check, and the Final card.
7. Docs: `docs/pipeline-flow.md`, `art/README.md` (cuts and inserts in takes), the CLAUDE.md workflow line, and a
   `docs/project-status.md` entry.
8. Videos 1-5: `/research` fact sheets, each trap checked in Ganguli. Then `/draft`, and all five scripts at gate 1
   in one sitting.

## G. Verification

- `check-niche` passes for mahabharata and still passes for every other niche.
- `validate-storyboard.mjs` gives the same results as before on every existing storyboard, because the flags are
  off elsewhere.
- A preview render of the test copy (`render.mjs`, frames with `ui/tools/fix_tool.mjs frames`):
  - the hard cut lands on the reversal's first-word frame;
  - the insert shows for `sec` on its word;
  - the loop is still seamless (the last frame matches the first).
- The pacing warning fires on a test storyboard with a gap of more than 4 s, and stays quiet once the gap is closed.
- A Publish dry run: the title check refuses a title without "Mahabharata" or the main character. The Publish
  dialog pre-fills the next 9:00 ET.

## H. Open items (checked at /research, not blocking)

- Video 8: "five days too late". Verify the timing wording before using it.
- Video 14: the 100 or 101 count of Shishupala's insults. Verify the exact wording.
- Video 11: describe the darkness as the text gives it. Call it an "eclipse" only if the source says so.
- Video 5: Yudhishthira's chariot touching the earth. Check it in Ganguli's edition.
- Video 2: Eklavya's rebirth as Dhrishtadyumna isn't treated as fact.
- Video 3: no "still seen today" folk claims about Ashvatthama.
