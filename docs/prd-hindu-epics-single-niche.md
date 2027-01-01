# PRD: One channel, "The Epic Paradox" (Ramayana + Mahabharata)

Status: **approved by the owner 2027-01-01, with the four defaults in section 15. Progress is at the top of section 11.**
Written 2027-01-01 from the owner's brief
(`hindu-epics-single-niche-prd-prompt.md`), a read of the code, and the owner's grill answers the same day (section 2).
Nothing was generated, spent or posted to write it.

## 1. Summary

Studio stops being a multi-niche tool. New videos all belong to one channel format: narrated Ramayana and Mahabharata
shorts, each built on one paradox and the reason the text gives for it. The six current niches are closed to new videos
but stay in place, so every old video can still be opened.

**Why.** The owner's check of 42 Instagram reels on 2027-01-01 found narrated Hindu epic reels repeatedly at 787-1,462
views, and most Slavic, Norse, Greek, doomsday and rap reels under 160. Ramayana had a 1.8-2.4% like rate, Mahabharata
0.6-0.9%. These figures come from the brief. They can't be checked in the repo, because all 37 uploaded videos have an
empty results file. Section 9 fixes that.

**Goals**
1. One place to start a video, with no niche choice.
2. One merged config, script guide, style sheet, backlog and voice for both epics.
3. A script format and checks built around the paradox, the carry line and the send-to person.
4. Results that show pass or fail for each video and each hook type.

**Non-goals**
- Deleting or rewriting any old video, script, art, ledger entry or result.
- Deleting the rap code (decided at the video 30 review).
- Any change to the five gates, Force approve, the 1,200-credit cap, or "Claude never posts".

## 2. Decisions (owner, 2027-01-01)

| # | Question | Decision |
|---|---|---|
| D1 | Where the channel lives | New folder `niches/hindu-epics/`. The six old niches stay where they are, marked `archived: true` |
| D2 | Unfinished videos | Abhimanyu and Amba finish under their mahabharata rules. Lac House and Iron Age are parked |
| D3 | Voice | ElevenLabs Cedric K, speed 1.05, one take of the whole script |
| D4 | Spoken send line | Alternate: half the videos speak it, half carry it only in the caption and pinned comment |
| D5 | Fonts | Yatra One for hook, cover and thumbnail; Shirorekha Mandir for name cards and chapter tags; Cinzel for captions |
| D6 | Source line on screen | No. Sources stay in the descriptions. Only exception: the folk-tale label |
| D7 | Sound effects | The ElevenLabs library, used sparsely: one cue per scene, only one impact under the hook |
| D8 | Series name | **The Epic Paradox.** Line: "Ramayana and Mahabharata: one choice, one price, and the reason the text gives." |
| D9 | Cadence | 4-5 videos a week, at 9:00 AM New York time on the days a video goes out |
| D10 | Failing hook type | Studio warns; the owner retires it or keeps it. Nothing is blocked automatically |
| D11 | Baseline | The owner enters current numbers for the 13 uploaded Ramayan and Mahabharata videos |
| D12 | Rap code | Hidden now; keep or delete is decided at video 30 |

## 3. Where this differs from the brief

Each row is a place where the brief conflicts with the code, an owner rule, or itself.

| Brief | Finding | This PRD |
|---|---|---|
| Move old niches to `niches/_archive/` | `listNiches()` skips folders starting with `_`. Their videos would vanish from the Board and the Uploaded page, and checks that read their config would fail | Flag in place (D1) |
| Old videos need config snapshots | Their configs never move or change, so they already keep their own rules | No snapshots. Shared code changes are switched on by new config fields only |
| Test: an uploaded video re-renders unchanged | Uploading deletes a video's media from `renderer/public/assets/`. No uploaded video can be rendered as it stands | New test method (section 12) |
| 5-7 paragraphs **and** 7-9 paintings | The pipeline makes one painting per paragraph, so both can't hold | 7-9 paragraphs, 7 by default |
| "Exactly one neutral sentence" | The brief's own example is two sentences | One carry line of at most two short sentences |
| Spoken "Send this to..." | v3.1 says the send line is never a call to action | D4. The v3.1 rule is replaced for this channel only |
| Real CC0 sound recordings | Retired by the owner on 2026-12-21; the brief repeats an outdated config note | D7 |
| Stone and Tala Patra fonts | Not in the repo and not installed on this PC | D5 |
| Small source line at the payoff | Owner rule of 2026-12-11/12: never a source on screen. The checks refuse it | D6 |
| Music about -18 dB | Today's level of 0.18 is about -15 dB | `music.volume` 0.126, which is -18 dB |
| Two fails retire a hook type | Two videos can fail by chance | D10 |
| Results need new 48h/7d fields | Already there: views, watch, skip, likes, shares, saves and follows for each platform | Add only what is missing (section 9) |
| Merge the backlogs | The Mahabharata backlog is prose, so Studio shows none of its ideas as cards | Convert it to the table format (section 6) |

## 4. Structure and migration

### 4.1 The new folder
`niches/hindu-epics/`, because every stage finds a video's rules through `niches/<name>/` and its files through
`ideas/<name>/`. A new top-level `channel/` folder would mean changing every one of those lookups for no gain.

| File | Content |
|---|---|
| `config.json` | The merged config (section 5) |
| `niche.md` | One brief: audience, promise, tone, accuracy, off-limits topics, publishing |
| `script-guide.md` | The full script format (section 7), written out. Both epics' guides now point to `niches/slavic/script-guide.md`; the new one must stand alone |
| `style-sheet.md` | One bronze-gold look, also standing alone (today's sheets point to lore and gods-doomsday) |
| `pronunciations.json` | The 29 ramayan and 25 mahabharata entries combined. They share no names, so nothing conflicts. Each entry keeps its status |

### 4.2 The archived flag
- New optional field `archived: true` in `schema/niche-config.schema.json`, set on cinematic, gods-doomsday, lore,
  mahabharata, ramayan and slavic. This one line is the only edit to those configs.
- `listNiches()` still returns every niche, so old videos, shared names and shared music keep working. A new
  `openNiches()` returns only the niches that accept new videos.
- **Closed means:** no new idea, no "Get more ideas", and no start from the backlog. The server refuses these with a
  clear message; hiding the buttons is not enough.
- **Still allowed in a closed niche:** every step of a video that already exists, including render, kit, publish,
  results and fixes. Abhimanyu and Amba depend on this.

### 4.3 What moves

| Item | Action |
|---|---|
| 7 unstarted Mahabharata ideas: `draupadi-question`, `ghatotkacha-spear`, `indra-armour`, `jayadratha-sunset`, `kunti-karna`, `shishupala-hundred`, `yudhishthira-dog` | Move the `.md` and `.status.json` to `ideas/hindu-epics/` and update `niche` in the status file. They have no approvals, script or art |
| Lac House, Iron Age | Stay in place; the owner clicks Archive on each |
| All other videos, art, storyboards, FinalCut, ledger | Not touched |
| Character sheets, wardrobes, locations, sources | Already shared by every niche; not touched |

### 4.4 Names must be unique across niches
Art, storyboards and finals are stored by video name alone, but Studio checks for a duplicate name only inside one niche.
With a new folder, a second `maricha-deer` would write into the old video's art. Starting a video must check **every**
niche, the archive of discarded videos included, and suggest a free name.

### 4.5 Dry-run report
`scripts/migrate-hindu-epics.mjs` prints every file it would move, create or edit, then stops. `--apply` does it.
It refuses to run if a target exists, a moved idea has any approval, or a Studio job is running. It never touches media.

## 5. The merged config

"Same" means both niches already agree.

| Setting | Ramayan | Mahabharata | Hindu Epics |
|---|---|---|---|
| Length | 40-55 s, target 50 | Same | Same, +3 s tolerance. Long cut 60 s |
| Words | 104-126; long cut 138 | Same | Same |
| `wordsPerSecond` | 2.6 | 2.6 | 2.6 (see note) |
| `maxHookWords` | 16 (12 in retention) | 12 | 12 |
| `hookStartsWith`, `endingShapes`, `maxEndingWords` | Set | None | Dropped (only pre-v3.0 scripts used them) |
| Paintings | At most 10 | At most 10 | 7-9 |
| Takes | Vivix W1, 720p, 15 s, 2 paintings, 90 credits | Same | Same |
| `maxStillSec` | None | 4 | 4 |
| Quick transitions | None | At most 3, over the words | At most 3, over the words; total video at most 65 s |
| Camera moves, location sheets | Off | On | On |
| Hard cuts, inserts | Off | Off | Off |
| `verseOnScreen` | On | Off | On, but only when the fact sheet has a verse and the voice speaks it. Mahabharata has no Sanskrit source in the library, so none there |
| Visual types | Includes `figure`, `scene` | `text`, `stat`, `painting`, `clip` | Mahabharata's list |
| Voice | Kokoro bm_lewis 0.94 | ElevenLabs Cedric K 1.05 | Cedric K 1.05 |
| Music | One shared tune | Per video, hindu style | Per video, hindu style, volume 0.126 |
| Banned phrases, blocked topics | 13 / 6 | 19 / 12 | Mahabharata's lists, which already contain all of Ramayan's |
| Sources | Griffith | Ganguli | Both, chosen by epic |
| Title must include | None | "Mahabharata", main character | `{epic}`, `{mainCharacter}` |
| Publish time | None | 09:00 New York | 09:00 New York |
| Outro | Old videos only | None | None |
| Budget | 1,200 credits | 1,200 | 1,200 |

**Note on length.** The checker uses 2.6 words a second *plus* a pause per scene, so 126 words estimates at about 55 s.
That matches the real voice: the last eight Mahabharata videos (123-126 words) measured 51.6-57.2 s, average 53.9 s.
Three of the eight ran past 55 s, all within the tolerance. The draft skill should therefore aim for 104-120 words and
treat 126 as the ceiling.

## 6. Backlog

One file, `ideas/hindu-epics/backlog.md`, in the table format Studio reads, with two new columns: **Epic** and
**Hook type**.

- **Ramayana:** the 33 unstarted topics from phases 1-6, plus `bharata-sandals`. That one is marked "started" but was
  discarded on 2026-12-12, so it goes back to open.
- **Uttara Kanda (5 topics):** listed but not startable. The library has no English book 7.
- **Mahabharata:** the 7 moved ideas, shown as already started.
- **Old hooks are only leads.** Most Ramayana rows have "Why...?" hooks, which the new format refuses. They get
  rewritten at the draft step, not in the migration.
- **Possible repeats are flagged in the "Watch out for" column, never dropped:**
  - Draupadi's question and the dice game rap (uploaded)
  - Kunti and Karna, Indra's armour and Ghatotkacha against Karna Forgets and the Karna vs Arjuna rap (both uploaded)
  - Bharata's sandals, Rama refuses Bharata and Bharata's army (one event, three topics)
- **The mix.** Ideas shows "Next: Ramayana" or "Next: Mahabharata" from the last videos started, at 2 to 1. It is a hint;
  the owner can start anything.

**Supply for 30 videos:** 20 Ramayana (34 ready) and 10 Mahabharata (**7 ready, 3 short**). "Get more ideas" needs to
fill that gap before about video 21.

## 7. Script format

All v3.1 rules stay: the fact sheet first, present tense, the re-hook, the loop, the screen hook, the length measured
before art. This section adds to them.

### 7.1 Shape (7 paragraphs by default)

| Paragraph | Job | About |
|---|---|---|
| 1 | **Hook**, a statement of at most 12 words naming a known figure and the paradox. Then the setup: who, where, what was promised | 0-10 s |
| 2 | **Re-hook:** a count, threat or secret that reopens the question | 10-15 s |
| 3-4 | **The choice**, with the character's own reason from the text, paraphrased | 15-25 s |
| 5 | **Reversal**, with the strongest visual change | By 30 s |
| 6 | **Payoff**, then the **carry line** | 35-43 s |
| 7 | **Send line** if this video speaks it, then the **loop line** | 43-50 s |

- **Carry line:** states the paradox as fact, makes sense on its own, and gives no moral or verdict. Used once, in the
  payoff.
- **Send line:** names a kind of person ("Send this to a brother"). "Share this" fails. If no real recipient comes to
  mind, the topic isn't ready.
- **Loop line:** returns to the hook's consequence in new words, or leaves a half-sentence the hook completes.
- If the text gives no reason for the choice, the topic is dropped. A motive is never invented.
- The brief's sample hooks and lines show shape only. For example, "a hundred" insults must be confirmed in Ganguli
  before any Shishupala script or screen hook uses it.

### 7.2 New lines in the script's `## Notes`

```
Epic: ramayana | mahabharata
Hook type: paradox | bodily | family
Carry: "<the carry line, word for word>"
Send to: <one kind of person>
Send: "<the send line>"
Send mode: spoken | caption
```

**Send mode** is set by Studio when the draft starts: odd run numbers spoken, even ones caption. Over every six videos,
both modes get the same 2-to-1 epic mix, so the test compares like with like. The run number is stored in the status file.

### 7.3 Checks (`check-script-v3.mjs`, only when the config has the new `format.paradox` block)

| Check | Level |
|---|---|
| Any Notes line above missing or not an allowed value | Error |
| Hook over 12 words, or a question | Error |
| Hook names nobody from the fact sheet's `## Characters` | Error |
| Carry line not word for word in the last two paragraphs, or longer than two sentences | Error |
| `spoken`: send line not in the last paragraph. `caption`: send line found in the narration | Error |
| Send line says "share this", or doesn't name the "Send to" person | Error |
| Paragraphs outside 7-9; words outside 104-126 (long cut 138) | Error |
| Banned phrase or blocked topic | Error |
| Folk tale used (Barbarika, bone dice, vajra gaze, squirrel) without the tradition label planned | Error |
| Lesson or verdict wording ("teaches us", "deserved", "was right to") | Warning |
| Mostly past tense | Warning (as today) |

**What code can't judge:** whether the paradox is strong, the carry line neutral, or the hook type honest. The draft run
states its reasoning for each in Notes, and the owner decides at gate 1.

## 8. Picture, text and sound

Every change here is switched on by a new config field. A video without that field renders exactly as today.

| # | Area | Requirement |
|---|---|---|
| P1 | Screen hook | Yatra One, cream `#F3E5C3`, one noun in gold `#E8B64C`, dark outline, no glow, in the bottom third (owner, 2027-01-01, after the test stills; first planned for the top third). Mark the noun in the script as `HE REFUSED THE *THRONE*`; the word count ignores the asterisks. Today it is Cinzel, slightly above the middle |
| P2 | Labels | Shirorekha Mandir, same flat colours. Copy the font to `renderer/public/fonts/`. Devanagari stays in Nirmala UI |
| P3 | Captions | No change: Cinzel, word highlight `#f3cf6a`, groups of 4 words, above the platform buttons |
| P4 | Folk-tale label | `TRADITION, NOT VYASA` or `TRADITION, NOT VALMIKI`. The label check allows exactly these two texts; every other source on screen is still refused |
| P5 | Cover and thumbnail | Painting 1 plus the screen hook, Yatra One, in a new flat `cream-gold` palette |
| P6 | Painting 1 | Close on a face, eye or impossible object, large in frame, with the camera already moving. Head and main body in the top two thirds, the bottom third calm for the screen hook |
| P7 | Art guards | Written into the style sheet: hands, bowstrings tied at both tips, no extra limbs, Shiva and Vishnu as light or silhouette, no gore close-ups, no disrobing, no TV or film costumes |
| S1 | Sound effects | At most one cue per scene. In the first 3 s, only one impact, and only for a `bodily` hook. The reversal, transition and loop sounds count towards the limit |
| S2 | Music | The music prompt asks for the swell at the reversal. No lyrics, no recognisable film or serial themes |

**Shiva and Vishnu:** this reverses current practice. Amba's approved Siva painting and the `narayana` character sheet both
show a full face. The guard applies to new videos only. Krishna and Rama are shown as people, as today.

**Locations:** the library has the Ganga bank, Kurukshetra, Mahendra hermitage and a sal forest clearing. The sabha,
Dwaraka, Ayodhya, Lanka and Mithila don't exist yet. Each is made when a video first needs it (20 credits, inside that
video's cap).

## 9. Results and the pass bar

### 9.1 New data
- **On the video:** epic, hook type, send-to, send mode and run number, copied from the approved script at upload.
- **In `results.json`:** a third reading, `baseline`, next to `48h` and `7d`. It has its own date and is never judged
  against the pass bar.
- Like rate is calculated from likes and views, never typed.

### 9.2 The pass bar (config `publish.passBar`)
At 48 hours: **skip rate under 40%, average watch at least 18 s, shares at least 2.** All three are needed to pass.
A missing number shows as "no data", never as a fail. YouTube's skip rate is 100 minus "viewed vs swiped".

### 9.3 What Studio shows
On the Uploaded page:
- A results table: run number, epic, hook type, send mode, both platforms at 48 h and 7 d, and pass, fail or no data.
- Averages by epic, hook type and send mode, always with the number of videos behind them.
- **Hook type warning** after two fails in a row, here and on the Script card, with **Retire** and **Keep using**.
- **Sequel hint** when a video passes 1,000 views: "Sequel due by <date, 72 hours later>".
- **Review banner** at videos 10 and 30.

## 10. Studio changes

| Screen | Change |
|---|---|
| Top bar | Niche picker removed |
| Board | Niche pills removed. Shows Hindu Epics videos plus unfinished old ones (Abhimanyu and Amba until uploaded) |
| Ideas | One list with Epic and Hook type, and the 2-to-1 hint |
| Library | No niche choice. Characters, wardrobes, locations, names and music in one place |
| Settings > Niches | Becomes **Channel**: how the format works. Old niches in a closed "Archived formats" list |
| Uploaded | All 37 old videos stay, with an "Older formats" filter; results table added |
| Credit usage | Old videos stay, grouped under "Older formats" |
| Video page | Links keep `/video/<niche>/<slug>`, so old links work |

The saved niche choice in the browser (`studio.niche`) is ignored, and the two places that default to `lore`
(`ui/src/live.tsx`, `ui/server/router.mjs`) change to `hindu-epics`.
The `/new-niche` skill is retired: moved to `archive/` and removed from Studio's tool list (`ui/server/claude.mjs`).

## 11. Build phases

| Phase | Status |
|---|---|
| 0 Safety | **Done 2027-01-01.** 191 check results and two reference renders saved: [experiments/hindu-epics-baseline](../experiments/hindu-epics-baseline/README.md) |
| A Config and content | **Done 2027-01-01.** `niches/hindu-epics/`, the archived flags, the joint backlog, the 7 moved ideas (`scripts/migrate-hindu-epics.mjs`). All 191 saved checks unchanged |
| B Studio | **Done 2027-01-01.** One channel in Studio, closed niches refused by the server, names unique across every niche, the results table, pass bar and baseline entry (`ui/server/channel.mjs`, `ui/src/components/runResults.tsx`). Tests: `experiments/hindu-epics-baseline/results.test.mjs`. The run number, and the send mode set from it, come with the draft step in C |
| C Script | **Done 2027-01-01.** The 7.3 checks (`scripts/paradox.mjs`), `{epic}` and the send line in the kit check, the folk-tale label (P4), run number and send mode set when the draft starts, and the research, draft, storyboard and publish skills. Tests: `experiments/hindu-epics-baseline/script-rules.test.mjs`. The send line is in the Instagram caption and pinned comment of every video, so the voice is the test's only difference |
| D Look and sound | **Done 2027-01-01.** `theme.lettering` (`renderer/src/lettering.ts`), the `cream-gold` thumbnail palette, the starred screen-hook word, the sound limits (`sfx.maxPerScene`, `sfx.openingSec`), the music swell at the reversal, and the art skill now reads the style sheet's guards. Test stills: `experiments/hindu-epics-baseline/lettering.mjs`. Reference renders: Amba (1,600 frames) and Maricha (2,154) are byte-for-byte identical before and after |

**All phases are built, so the 30-video run can start.**

Each phase is its own commit on branch `feature/hindu-epics`, pushed after its checks pass. To undo a phase, revert its
commit. No phase spends credits, generates media or posts.

**Phase 0: Safety (before any change)**
1. Git identity and remote: checked 2027-01-01. The author is a personal Gmail address and the remote is the owner's own
   `parthdodia/Z_pipeline`. Check again before the first push.
2. Branch from `main`, which already contains `muse-review/2026-12-29`. Leave the untracked
   `experiments/cinematic-abhimanyu/storyboard.html` out of these commits.
3. Save the output of every check on every existing script and storyboard.
4. Save reference renders (section 12). **Do this before Abhimanyu or Amba is marked uploaded**, because uploading
   deletes their media.

**Phase A: Config and content.** The new folder, schema fields, archived flags, backlog, dry-run report then migration,
and updates to `CLAUDE.md` and `docs/pipeline-flow.md`.
*Done when:* `check-niche.mjs` passes for all seven niches and the saved check output is unchanged.

**Phase B: Studio.** Section 10, closed-niche rules, unique names, and the results table and baseline entry.
*Done when:* a new idea can only be started in Hindu Epics, all 37 uploaded videos still open, and Abhimanyu and Amba
can still be rendered and published.

**Phase C: Script.** The checks in 7.3 and the draft, storyboard and publish skills.
*Done when:* one test script passes, and one broken script for each error in 7.3 is refused.

**Phase D: Look and sound.** Section 8.
*Done when:* the reference renders match and a test still shows the new hook and label style.

**Main files**

| Area | Files |
|---|---|
| Config | `schema/niche-config.schema.json`, `schema/storyboard.schema.json` (theme font fields), `niches/*/config.json` |
| Checks | `scripts/lib.mjs`, `scripts/check-script-v3.mjs`, `scripts/validate-storyboard.mjs`, `scripts/results.mjs`, `scripts/publish/check_kit.mjs` |
| Studio server | `ui/server/files.mjs`, `router.mjs`, `edits.mjs`, `board.mjs`, `claude.mjs`, `commands.mjs`, `nicheGuide.mjs` |
| Studio screens | `App.tsx`, `live.tsx`, `Board.tsx`, `Ideas.tsx`, `Library.tsx`, `NicheGuide.tsx`, `Uploaded.tsx`, `CreditUsage.tsx`, `Script.tsx` |
| Render | `renderer/src/HookText.tsx`, `paintings/Painting.tsx`, `types.ts`; `scripts/publish/make_thumbnail.py` |
| Skills | `.claude/skills/{research,draft,storyboard,art,produce,publish}/SKILL.md` |

## 12. Acceptance tests

1. **Old checks unchanged.** Every existing script and storyboard gives the same check result before and after each phase.
2. **Mahabharata render unchanged.** Amba's preview, rendered before and after phase D from the same files, matches
   frame for frame.
3. **Ramayana render unchanged.** Rebuild Maricha's media from its saved art with the free Kokoro voice, then render it
   on the old and the new code and compare. If it can't be rebuilt for free, report that and compare still frames.
4. **Limits hold.** Studio refuses art when the measured voice is over 58 s (63 s for a long cut), or when the estimate
   would pass 1,200 credits.
5. **No niche choice left.** A direct request to start an idea in an archived niche is refused by the server.
6. **No overwriting.** Starting a video named `maricha-deer` is refused.
7. **Pass bar.** Sample results show pass, fail and no data correctly, and two fails trigger the warning.
8. **Fresh clone.** Installs, builds Studio and passes the checks. Rendering needs media, which git doesn't store.

## 13. The 30-video run

- **Starts** after phase D. Abhimanyu and Amba don't count: they use the old format.
- **Length:** 6-7 weeks at 4-5 a week.
- **OpenArt:** about 20,000-25,000 credits, based on 678-848 for each of the last five uploaded Mahabharata videos.
  Ramayana videos may cost more at first, because fewer character and location sheets exist. Check the balance first.
- **ElevenLabs:** about 42,000 credits at about 1,400 a video. On 2026-12-23 the balance was 108,096, and the plan resets
  on 2027-01-21. The separate audio library idea in `docs/todo.json` would use about 69,000 of the same credits.

## 14. Risks

| Risk | What reduces it |
|---|---|
| Ramayana's better numbers may owe something to the bm_lewis voice, which this drops | Compare Ramayana results with the baseline at video 10. Voice is one config setting |
| Voice, fonts, script shape and sound all change at once, so a result can't be tied to one cause | Accepted. Only the send line is a controlled test |
| 15 videos per send mode is a small sample | Report the difference as a hint, not proof |
| Living scripture and sensitive stories (Sita's fire ordeal, Draupadi, Karna and caste) | Off-limits rules carried over in full; the owner approves every script |
| Dependence on ElevenLabs | Kokoro code stays and can be switched back on in config |
| Hidden references to old niches | Old folders don't move, and the saved check output catches breaks |

## 15. Open questions

Answered: the owner approved all four defaults on 2027-01-01.

| # | Question | Default |
|---|---|---|
| Q1 | Which platform decides pass or fail? | Instagram, since the evidence came from there. YouTube is shown beside it |
| Q2 | What result means "continue" at videos 10 and 30? The brief sets none | Continue if at least half the judged videos pass; otherwise stop and review before spending more |
| Q3 | Keep the series line in D8 exactly as written? It closes every description and caption | Yes |
| Q4 | Add an English Uttara Kanda to the library? It unlocks 5 topics, including Sita's exile | Not in this change |
