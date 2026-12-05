# Pipeline flow: v2.2 (2026-11-25)

How a niche becomes finished vertical shorts. This is the one manual; `project-status.md` is the log
of how it got here. Claude writes (in chat or from LoreScroll Studios), OpenArt (GPT Image 2.5 Flare,
PixVerse V6; paid credits) paints and animates, and everything else is free and runs on this machine:
Kokoro speaks, faster-whisper times the captions, Depth Anything makes depth maps, the music is made
in code, Remotion renders.

A one-page view of this manual (private Artifact): https://claude.ai/artifact/JxcEPvBc2SqvB8RBHquQks.
When this file changes, update that page too.

```
niche ─► lore dossier from the primary sources ─► [lore OK] ─► script ─► [script OK]
      ─► names: web check, respellings (+ names added by hand) ─► [every name OK]
      ─► storyboard plan: scenes + planned paintings ─► [plan OK]
      ─► art: character sheets ─► [sheets OK] ─► paintings ─► [each OK] ─► AI clips (optional) ─► [each OK]
               ─► [art set OK] ─► fill the storyboard (no gate)
      ─► voice + captions + music ─► preview ─► [preview OK] ─► final MP4
      ─► upload kit ─► [kit OK] ─► the owner uploads ─► results after ~7 days
```

Every gate in [brackets] waits for the owner's explicit OK; nothing skips one, and no Claude run ever
approves anything.

## At a glance

| # | Stage | Chat command | Studio | Output | Gate |
|---|---|---|---|---|---|
| 0 | Niche (once) | `/new-niche <name>` | - | `niches/<name>/` | - |
| 1a | Lore dossier | `/research <niche> <idea>` | Lore tab | `ideas/<niche>/<slug>.sources.md` | lore |
| 1 | Script | `/draft <niche> <idea>` | Script tab | `ideas/<niche>/<slug>.script.md` | script |
| 1b | Names | `/pronounce` | Names tab | `niches/<niche>/pronunciations.json` | each name |
| 2 | Storyboard plan | `/storyboard <script>` | Storyboard tab | `storyboards/<slug>.storyboard.json` | plan |
| 3 | Art | `/art <script>` | Art tab, boxes 1-5 | `art/characters/`, `art/videos/<slug>/` | sheets, paintings, clips, art set |
| 3b | Fill | `/storyboard fill <script>` | Art tab, box 6 | the storyboard, filled | - |
| 4 | Sound, preview, final | `/produce <storyboard>` | Sound, Preview tabs | `out/<slug>-preview.mp4`, `FinalCut/<NN>-<name>/<slug>-vN.mp4` | preview |
| 5 | Kit, upload, results | `/publish <voiced storyboard>` | Final & Kit tab | `upload-details.txt`, two thumbnails | kit |

---

## 0. Niche (once per channel)

`niches/<name>/`: `niche.md` and `style-sheet.md` (the human brief and feel), `config.json` (what the
code enforces), `pronunciations.json`, `voice/` and `video/` (intro and outro), `music/`. Keep
`niche.md`, `style-sheet.md` and `config.json` in agreement. Check: `node scripts/check-niche.mjs <name>`.

Lore settings (`niches/lore/config.json`):

| Setting | Value |
|---|---|
| Length | 35-70 s in total; about 90-135 words of script (`check-script` reaches 70 s at about 135-140) |
| Voice | Kokoro `af_nicole`, speed 1.2; `wordsPerSecond` 2.4 (measured at the old speed 1.15) |
| Hook | at most 16 words; sources required; scripture and later tradition kept apart |
| Paintings | at most 10 per video (`maxPaintings`) |
| Intro | `video/intro.mp4` (question mark) + "Have you ever wondered why?", then 0.4 s. The video is cut at the end of the intro scene with a 0.3 s fade (`videoEndsWithScene`), so the hook opens on scene 1 |
| Outro | 1.0 s after the last line (`pauseBeforeSec`), then `video/outro.mp4` (logo, sound at 35%) + "Every myth hides a reason, and every reason tells a story." The last story picture stays on through the pause and the outro video fades in over it (0.5 s, from the sign-off voice); the outro scene's own picture is never shown. |
| Captions | on for the script, off over the intro and outro |
| Music | a video's own score (`make_score.py`), made by default when the storyboard plan is approved; the owner approves it or regenerates (Music card). Until then the niche default `music/lore-ambience.wav` (ours). 0.10 under speech, about +4 dB in pauses of 0.9 s or more, 1 s fade in, 2 s fade out |
| Sources | Indian, Greek, Norse and Egyptian primary texts in published translation (`accuracy.acceptableSources`) |
| Output | 1080x1920 portrait, 30 fps |

**Ramayan settings** (`niches/ramayan/`, from 2026-11-26): the "Ramayan: the Why" series on the same
channel. Every Ramayana topic now goes here: the reason the text gives for a famous event or choice.

| Setting | Value |
|---|---|
| Same as lore | `theme` (so thumbnails and captions match), hook ≤16 words, ≤10 paintings, the default music (lore's, by path), FinalCut numbering |
| Voice | **Kokoro `bm_lewis`** (British male; owner, 2026-11-28), speed 0.94, `en-gb`, about 2.7 words a second; `wordsPerSecond` 2.6 (from the samples, to check on the first voice run). Name respellings carry over; re-listened in Lewis via `out/pronunciation/ramayan/review.wav` |
| Length | a little past a minute for more story (owner, 2026-11-26); `check-script` allows 45-75 s in total; the ending adds about 6 s, so about 130-155 words with Lewis, ending included |
| Different | its own `niche.md` with the series rules (the why must be in the text; every version named; explain, don't excuse), `script-guide.md`, backlog `ideas/ramayan/backlog.md`, `pronunciations.json` (seeded from lore's approved Hindu names) |
| Intro and outro | no intro: the video opens on the hook. **Its own ending** (owner, 2026-11-28): 1 s after the last line, `niches/ramayan/video/outro.mp4` (from 2026-11-29: the title card, a palm-leaf manuscript with रामायण, a bow-and-arrow seal, a diya and RAMAYAN / THE WHY, animated with PixVerse V6 from the owner's painted image; 1080x1920, 5 s, made seekable; the download in `video/originals/`, the earlier code-made sun logo in `video/old/`) with the tag "This is Ramayan: The Why." (`voice/outro.wav`, bm_lewis 0.94, Ramayan = raa-MAA-yun). Just before it, each script's **chosen ending**: /draft offers seven endings, one in each shape (Mirror, Irony, Words come true, Short flip, What it set in motion, Last image, Question answered; config `endingShapes`) and I pick one on the Script card, as with the hooks (owner, 2026-12-01; the old verdict → callback close is retired) |
| Names | `names.autoApprove: false`: the web check only suggests; the owner approves every name before the storyboard plan |
| Sources | Valmiki as the baseline (`ramayan-griffith`, books 1-6); later tellings named. Book 7 and the Ramcharitmanas are not in the library yet |
| Blocked words | current-politics words (`language.blockedTopics`); never the trending film's title or cast |
| Music | **one series tune** (owner, 2026-11-28): `make_score.py --style ramayan --mode <raga>` (sitar, bansuri, santoor, strings, choir, hand drums; Yaman, Bhupali, Desh, Shivaranjani or Hamsadhwani; never Bhairav), 80 s, in `niches/ramayan/music/`; picked or generated in Library > Music; `music.perVideo: false` (no automatic tune per video) |
| The verse | the dossier's `## The verse`: the Sanskrit shloka where the reason is spoken, from `ramayana-sanskrit` (Sanskrit Wikisource, all seven kandas), checked letter for letter by `check-dossier`, approved with the lore. It opens the YouTube and lore descriptions (Devanagari, transliteration, ref, Griffith's lines, meaning), and appears on screen in the scene where it is spoken or named: title = first half, caption = second (the renderer sets Devanagari in Nirmala UI, 46 px) |
| Slugs | plain and unique across all niches (`kaikeyi-exile`); no shared prefix, since FinalCut folders take the slug's first word. In Studio, pick `ramayan` in the niche dropdown |

## 1. Lore dossier, then the script

**Idea:** Studio's Ideas screen (backlog card → **Start this video**) writes `ideas/<niche>/<slug>.md`
with a worksheet. Its "to verify" lines are leads, not facts.

**Lore dossier** (`/research`; Studio: Lore card, **Research the lore**, Opus): Claude searches the **local
source library** first (`sources/`: public-domain primary texts with their book and line numbers;
`scripts/sources/search.mjs`, `show.mjs`), quotes only from it, and uses the web only for what it lacks.
It writes `ideas/<niche>/<slug>.sources.md`:

| Section | What it holds |
|---|---|
| Sources | `[S1]` author, work, book and lines, translator and year, site, link, date opened |
| The story | the whole myth in the source's order, 8-15 lines, each citing `[S# book.lines]`, short exact quotes (25 words or fewer) |
| Versions that disagree | other versions and which is older; later retellings labelled |
| What people believe vs what the sources say | where the hook and the ending come from |
| Characters | what the text says about looks, clothes and props; what it leaves out (design choices) |
| Not in the sources | popular details the texts don't have; open questions |

Check: `node scripts/check-dossier.mjs <dossier>` (sections, every source with an id and link, every story
line citing a listed source, quote length; quotes from a library source, marked `(library: <id>)`, must
appear word for word at the cited lines).

**The library** (`sources/README.md`; Studio: Library › Sources), 13 works:
- Greek (Perseus): Ovid's *Metamorphoses* (More 1922), Apollodorus (Frazer 1921), Hesiod's *Theogony* and
  *Works and Days* (Evelyn-White 1914), Homer's *Iliad* and *Odyssey* (Murray).
- Indian (Project Gutenberg): the *Mahabharata* (Ganguli, all 18 books), Valmiki's *Rámáyan* (Griffith).
- Egyptian (Project Gutenberg): Budge's *Legends of the Gods* (the Destruction of Mankind, Isis and Ra, ...).
- Norse: the *Poetic Edda* (Bellows 1923) and the *Prose Edda* (Brodeur 1916) from Wikisource; the older
  Thorpe (1866) and Anderson (1880) translations from Project Gutenberg.

Not in it (web instead): the Ramcharitmanas (Growse) and the Vishnu Purana (Wilson) exist only as scans
with OCR errors. **▶ Gate: lore approval** (Lore card, **Approve dossier**).
Every later step takes its facts from it: the script, the storyboard briefs, the art research, the clip
briefs and the kit's "complete lore". Editing it after the script was approved marks the script out of date.

**Script** (`/draft`; Studio: Script card, **Draft script**, Sonnet, no web tools):
1. **Facts:** only from the approved dossier; every Sources line cites its `[S#]` ids; no new research. A
   fact the dossier lacks goes back to `/research`. (Videos made before dossiers keep their old scripts.)
2. **Hooks:** three in different styles; the best one is recommended, with a reason. I pick the
   opening: **Use this** on any hook (Script card) sets it and rewrites the narration's opening.
2b. **Endings** (niches with `format.endingShapes`: ramayan and lore; owner 2026-12-01): seven endings, one in
   each shape (Mirror, Irony, Words come true, Short flip, What it set in motion, Last image, Question
   answered; menu in the niche's script-guide, beat 7). One is recommended (preferring a shape the last
   two videos didn't use); I pick with **Use this**, and Studio rewrites the narration's close. Each
   option shows the video's estimated length with it.
3. **Narration:** opens with the chosen hook word for word (and ends with the chosen ending); written for
   the ear; real spellings; no intro or outro lines (the bookends add them); pauses go in `## Notes`.
4. Check: `node scripts/check-script.mjs <script>` (hook, endings, length incl. intro/outro, banned phrases,
   unchecked names; with a dossier, every `[S#]` must exist in it). Studio: **Draft script (Claude)**, edit by section, **Run checks**,
   **Put hook N at the start** / **Put ending N at the close** if the narration drifted from them.
   Picking another hook or ending after approval sends the script back to draft (approve it again; then
   **Update scene plan from script** if the storyboard exists).

**Names** (always, for Hindu, Sanskrit and other non-English names): each name ends up **approved** (a
respelling) or **kept as written** before the storyboard plan. **▶ Gate: every name** (owner,
2026-11-26): after the script approval, Studio's web check (Claude "names" run) suggests a respelling for
each unchecked name, with IPA and sources (no test clips: owner, 2026-11-27). In lore Studio approves the
high-confidence ones; in ramayan (`names.autoApprove: false` in its config) every name waits for the owner.
The Script card shows one line per name ("Valmiki says “vaal-MEE-kee” [approved]") with an Approve button.
Names the scanner missed (lower-case words, a name only at sentence starts) are added by hand there, with an
optional respelling ("Add and approve" saves it at once); they are kept in
`ideas/<niche>/<slug>.names-added.json` (Studio writes it) and count in the names gate and the checks. Until
every name is approved, the storyboard plan is locked; approving the last one starts the storyboard plan run.
`scan` lists them. Testing is by hand and optional (Change > Test how it sounds: 0 = as written, then
respellings). Respellings: hyphens split syllables
(`RAA-vun`), CAPITALS mark the stress, pieces are read as English words, exact phonemes go between
slashes. The script and captions keep the real spelling; only the voice hears the respelling.

**▶ Gate: script approval** (Status `approved`).

## 2. Storyboard plan

The storyboard comes before any art, so the owner approves the shot list before credits are spent.

- Scenes: `intro` (`"clip": "intro"`, the intro text), the hook alone, pauses from the Notes
  (`"narration": ""`), script lines (1-2 sentences, words copied exactly), `outro`.
- The `intro` and `outro` scenes have **no picture** (no `visual`; owner, 2026-11-26): their bookend video
  plays over them. Studio shows the bookend video as their thumbnail; the validator warns if one has a
  picture, and the renderer ignores it (older storyboards). The hook's picture appears under the intro
  video's fade-out and plays from its start with the hook; the last story picture holds under the outro
  video's fade-in.
- `theme` and `audio.tts` copied from the niche config.
- Each picture is a **planned painting**: a `painting` visual with a `plan` and no file yet.

```json
"visual": { "type": "painting", "title": "A great jar",
  "plan": { "id": "5-jar", "brief": "Pandora alone in a dim storeroom, both hands on the lid of a huge clay jar, lamp light",
            "figures": ["Pandora"], "wear": { "Pandora": ["bridal-veil"] }, "clip": false,
            "animate": "Pandora lifts the lid; a dark mist curls out; slow push in." } }
```

| Field | Meaning |
|---|---|
| `id` | `<N>-<beat>`; also the file the art run makes: `art/videos/<slug>/scene-<id>.png` |
| `brief` | what the painting shows: who, the action, the place, camera, mood |
| `figures` | named figures, main character first |
| `wear` | per figure, the wardrobe items they wear in this painting (props only where the story has them) |
| `clip` | one of the 2-3 strongest action beats: an AI clip candidate |
| `animate` | one or two sentences on what an AI clip of it would show (not covered by the approval) |

Rules: one painting covers 1-3 consecutive scenes (about 4-8 s); intro, hook and pause share the hook's
painting (the strongest image); the ending may return to an earlier one; at most `maxPaintings`.
On-screen text: context labels on about two thirds of the scenes, **names first** (owner, 2026-12-01): a
person or place the narration gives only by role ("a hermit's son", "that kingdom") shows its dossier name
where it first appears (title = name, caption = who or where: "RISHYASRINGA" / "THE HERMIT'S SON",
"ANGA" / "KING LOMAPADA'S LAND").
Check: `node scripts/validate-storyboard.mjs <storyboard> --plan` (adds the plan checks; without
`--plan` a planned painting is an error).

Studio's Storyboard tab is the **story breakdown**: line by line, narration, planned painting with its
brief, on-screen text and seconds (the camera column appears after Fill). Edit a scene to change a
brief or on-screen text; **Approve plan**.

**▶ Gate: plan approval.** It covers scenes, narration, the plans (minus `animate`) and on-screen text.
Filling in the pictures later keeps it; changing a brief needs it again.

## 3. Art (painted niches)

Rules and folders: `art/README.md`; prompt wording: `art/prompt-templates.md`. Style: the Rama style
(angular planes like carved wood, dry-brush texture, warm golden key light, violet-indigo shadows).
One OpenArt folder per video (Personal Project / `<slug>`); every file is also saved in the project.

Studio's **Art tab** runs top to bottom. Each **Generate** button shows the credit breakdown first,
then makes only that part and stops for review:

1. **Character sheets.** What is missing, and **Generate all**. Then a card per character in the plan
   with **Approve for this video** and **Edit**.
   - *Character sheet* (`characters/<name>/<name>-sheet-vN.png`): who they are, four full bodies + two
     faces. A character the plan dresses with `wear` has a **neutral** sheet (plain base garment, no
     props, empty hands).
   - *Wardrobe sheet* (`characters/<name>/wardrobe/<name>-wardrobe-vN.png`): no person, only their
     items (garments, armour, helmets, weapons, jewellery), cut into `wardrobe/items/<id>.png` and
     listed in `wardrobe.json` (kind, description, source or design choice).
   - Supporting characters never resemble the main character (skin, face, hair, crown, jewellery,
     garment colours); their colours complement his.
2. **Planned paintings.** The plan's table (id, what it shows, figures, wears, scenes, seconds, art
   status) and **Generate all**, once the sheets are approved.
   - One reference per figure: the character sheet, or for a figure with `wear` a **kit card**
     (`videos/<slug>/kits/`): the sheet plus only that painting's items, uploaded to OpenArt. So a
     weapon or helmet appears only where the plan lists it.
   - Every figure without a reference is described in full; faces above the bottom fifth (captions).
3. **Scene paintings.** **Approve / Edit / Repaint note / Set aside** each one.
4. **AI clips** (optional). One row per approved painting with its brief (`animate`; written by the
   plan, or by a small "Write clip briefs" run that starts on its own when one is missing), **Edit
   brief**, then **Generate selected** or **Generate all**. The run turns each brief into a detailed
   image-to-video prompt (PixVerse V6, 720p, 5 s, no audio) and logs it.
5. **Scene videos.** Every clip with **Approve / Edit / Set aside**.
6. **Fill the storyboard.** A checklist, **Approve art set**, then **Fill storyboard (Claude)**.

**Edit** on any sheet, wardrobe, painting or clip makes one new version from that item (image to
image, or a remade clip) and changes only what was asked; when the run ends, the earlier versions move
to `old/` (never deleted). An edited sheet or wardrobe needs approving again.

**▶ Gates:** sheets and wardrobes for this video; each painting; each clip; the art set.

### Fill (no gate)
Puts the approved art into the planned scenes; nothing the plan approval covers changes.
- The newest approved painting per plan id is copied to `renderer/public/assets/<slug>/` and gets a
  depth map (`scripts/art/make_depth.py`).
- Painting scenes get `src`, `depth`, a camera `motion` (push-in, pull-out, pan-left, pan-right, rise,
  fall), a `focus` point, and optionally `flicker` / `sweep`. Scenes in a row with the same painting
  continue one camera move; a new painting crossfades in.
- A clip candidate with an approved clip becomes a `clip` scene; scenes in a row with the same clip
  play it once, slowed to fit (down to 0.6x), then hold the last frame.
- Check: `validate-storyboard` without `--plan`. A repaint approved after the fill marks it out of date.

## 4. Sound, preview, final

1. **Voice** (`scripts/voice/make_voice.py`; Studio: Sound tab, **Run voice**; refused while a name is
   unchecked, a tune is being made, or a planned painting is still unfilled):
   - Kokoro speaks each scene; approved respellings go in as exact phonemes.
   - Intro and outro play their saved clips with the configured pauses; their videos are timed as
     overlays (the intro cut at its scene, the outro held to its end).
   - Scene length = 0.12 s lead-in + speech + 0.30 s tail (at least 1.2 s).
   - faster-whisper times every word; captions show the script's words. The voice report lists real
     differences as "Words to check" (small ones in ordinary words are marked minor; names and
     meaning flips like never/ever always count).
   - Writes `voice.wav` + one WAV per scene, `<slug>.voiced.storyboard.json`, `<slug>.voice-report.md`.
2. **Music:** the video's own score, made by default when the storyboard plan is approved (Music card:
   **Approve this tune**, Regenerate, Make one to compare, pick the climax scene, pick or set the volume).
   Run voice again after a change.
3. **Preview** (half resolution): `npm run render -- ../storyboards/<slug>.voiced.storyboard.json --preview`
   from `renderer/` → `out/<slug>-preview.mp4`. Studio: Preview tab, timestamped notes.
   - **Music level, live:** a video with music gets its preview without the music, plus the music on its own
     (`out/<slug>-preview-music.wav`, same ducking and fades as the final; described by `out/<slug>-preview.json`;
     about 20 s extra). On the Preview card a **Music level** slider changes it while the video plays, with no
     new render; **Reset** goes back to the saved level. **Save level for the final** (or **Approve at music
     level x**) writes `audio.musicVolume` (and `musicGapVolume`, scaled) to the storyboard and the voiced
     storyboard; the next voice run keeps it and the final renders with it. Saving a different level clears the
     preview approval. Opened outside Studio, the preview file has no music. Older previews (music mixed in)
     need one new render to get the slider.

**▶ Gate: preview approval** (at the level shown on the card).

4. **Final:** the same without `--preview` → `FinalCut/<NN>-<name>/<slug>-vN.mp4` (1080x1920; never
   overwrites; a new video gets the next number, a re-render the next version). Watch renders in a
   browser or Windows Media Player (VS Code plays them without sound).

## 5. Kit, upload, results

In the video's FinalCut folder:

| File | Contents |
|---|---|
| `upload-details.txt` | Lore description: the whole story told fresh from the dossier, with the title and ~20-25 hashtags (for the long-form video or a pinned comment). YouTube: title (< ~60 characters) + 2 alternatives, a brief description based on the script in fresh words (format of `12-pandora`, `📜 Sources` line, hashtags), Tags (~15), settings (incl. Related video). Instagram: a brief caption from the script with ~15-20 hashtags, under 2,200 characters. Studio shows the three boxes with copy, edit and Rewrite (Claude, that box only) |
| `thumbnail-vertical-1080x1920.jpg`, `thumbnail-16x9-1280x720.jpg` | `scripts/publish/make_thumbnail.py`: the painting that sells the story; 2-4 catchy words true to the video, one key word large in `*stars*`; Cinzel, white-to-yellow with a thick dark outline, placed between about 55% and 79% of the height so the phone grids show it (old thumbnails move to the folder's `old/`); Studio's Kit card previews it at grid size |

**▶ Gate: kit approval.** The owner uploads; the pipeline never posts. Studio: **Mark uploaded** (date and
links), then about 7 days later **Record results** (views, average % viewed, likes, comments, subs).
Uploaded videos leave the board and are listed on the **Uploaded** page (top bar, next to Jobs): number,
title, upload date, length, YouTube and Instagram links with the latest results, and the final file.
After upload, move `renderer/public/assets/<slug>/` to `archive/renderer-assets/` (faster renders).

---

## LoreScroll Studios

`start-studio.bat` opens http://127.0.0.1:4000 (this PC only). It runs the same scripts as the chat
commands, on the same files; use either. The board shows every video's stage and what needs you.

- **Approvals** live in `ideas/<niche>/<slug>.status.json` (with hashes of what was approved) and the
  script's `## Status`. Studio records them only when the owner clicks.
- **Claude runs** are headless `claude -p` runs with a fixed tool list per stage. Commands outside it
  are blocked; Studio shows them as a folded "N commands blocked" note, and the run carries on. Runs
  use Read/Glob/Grep to read, and one plain Bash command per call (no `cd`, nothing chained).
- **Generate and Edit runs start fresh** (they don't carry the long art conversation), and say exactly
  what to make. Clip runs submit all clips first and pause ~100 s between status checks.
- **Costs:** each job shows its own Claude cost (a resumed session's running total minus its previous
  total) and OpenArt credits; Settings > Credit usage reconciles everything with the OpenArt balance,
  read automatically after every job (`docs/credits-ledger.json`).
- Writes need Studio's token; a tab opened before a restart picks up the new one by itself.

### Which Claude model where (Settings > General)

| Studio setting | Default | Why |
|---|---|---|
| Lore research | Opus 5.5 | finds and reads the primary sources; every later step relies on it |
| Draft script (from the lore) | Sonnet 5.5 | writes from the approved dossier, no research (older videos without a dossier: Opus) |
| Art: sheets and paintings | Opus 5.5 | its prompts spend OpenArt credits; likeness rules need judgement |
| Art: clips and edits | Sonnet 5.5 | submit, wait, fetch, review: mostly mechanical |
| Storyboard plan, Fill, Clip briefs, Kit | Sonnet 5.5 | structured work the validator and your approval check |

Prices per million tokens in/out: Sonnet 5.5 $2/$10, Opus 5.5 $4/$20, Fable 5.2 $8/$40 (for hard
one-offs in chat only). For a one-word fix, edit the field in Studio instead of asking Claude (free).

### OpenArt prices (GPT Image 2.5 Flare, medium; checked 2026-11-24)

| Image | Credits |
|---|---|
| Character or wardrobe sheet, new (text2image 16:9 4k) | 20 |
| Sheet made from an existing one (image2image 16:9 4k) | 34 |
| Scene painting, 9:16 2k: 1 / 2 / 3 / 4 references | 24 / 38 / 52 / 66 (two with a kit card measured 33) |
| AI clip, PixVerse V6 720p 5 s | 70 |

Always check with `openart_model_cost` at the exact settings first.

## Rules (from CLAUDE.md, in short)
- Never skip a gate; never record an approval for the owner; the owner uploads.
- Never invent facts, statistics, quotes, links or image paths; unverifiable means cut or ask.
- A storyboard's narration matches the approved script word for word; voiced storyboards' lengths and
  captions are never hand-edited (rerun the voice).
- Fix a mispronounced name in `pronunciations.json`, never by respelling the script.
- Only our own, licensed or royalty-free assets; never another creator's footage, wording or branding.
- Never delete or overwrite rendered videos; set-aside files go to `old/`.
- `renderer/src/`, `scripts/`, `schema/` change only when the owner asks for a pipeline change.

## Pre-publish checklist
- [ ] Hook lands in the first 3 seconds, with the sound off as well as on
- [ ] Every caption word matches the voice (voice report: 0 words to check, or each one listened to)
- [ ] Captions above the bottom fifth; nothing important near the right edge
- [ ] 1080x1920, 30 fps, within the niche's length (lore 35-70 s)
- [ ] Voice clear on headphones and a phone speaker; music low underneath
- [ ] Sources for every factual claim; tradition labelled as tradition
- [ ] All visuals ours or licensed for commercial use; no watermarks
- [ ] AI-content disclosure set where YouTube or Instagram asks
- [ ] Depictions of deities reviewed for respect
- [ ] The file uploaded is the approved `-vN` in `FinalCut/`

## Lessons that shaped this pipeline
1. **The voiceover is the timeline.** Word timings drive scene lengths and captions.
2. **Plan before paint.** The approved storyboard plan decides every painting before credits are spent.
3. **AI paints, code moves.** Painted stills + camera moves, parallax and light in code look best for
   the money; AI video only for 2-3 key action beats.
4. **Who and what they wear are separate.** A neutral character sheet + a wardrobe, combined per scene
   on a kit card: props only where the story has them, one reference per figure.
5. **Facts first, once.** The lore dossier is researched from the primary sources and approved before
   any writing; everything after it takes its facts from there.
6. **Check costs at the exact settings**, and keep Claude runs fresh and short; a long resumed
   conversation re-read on every step is the expensive part.
7. **Supporting characters get their own sheet and a full description**, or the model copies the main
   character onto them. Describe a style, never a creator.
8. **Previews before finals**; overlay clips need a keyframe on every frame (`make_seekable.mjs`).

## Decided against (needs a new proposal to revive)
- A second video engine (HyperFrames); full-AI-video as the default route; a code-only painted look
- Downloading other creators' reels (yt-dlp only on the owner's own channel)
- Third-party Claude skills and posting automation
- Anything made automatically that the owner didn't ask for (e.g. a tune on storyboard approval)

## Commands at a glance

```bash
# checks (project root)
node scripts/check-niche.mjs lore
node scripts/check-dossier.mjs ideas/lore/<slug>.sources.md

# the source library
node scripts/sources/search.mjs "<words>" [--work <id>] [--myth greek]
node scripts/sources/show.mjs <id> <ref>[-<ref>]
node scripts/sources/fetch.mjs --all                 # download what is missing
node scripts/sources/fetch.mjs <id> --rebuild        # re-read a saved download after a catalog rule change
node scripts/check-script.mjs ideas/lore/<slug>.script.md
node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json --plan   # a plan
node scripts/validate-storyboard.mjs storyboards/<slug>.storyboard.json          # filled in

# names
.venv/Scripts/python.exe scripts/voice/pronounce.py lore scan ideas/lore/<slug>.script.md
.venv/Scripts/python.exe scripts/voice/pronounce.py lore test <Word> "<v1>" "<v2>"
.venv/Scripts/python.exe scripts/voice/pronounce.py lore approve <Word> "<picked>"   # owner only
.venv/Scripts/python.exe scripts/voice/pronounce.py lore keep <Word>                 # owner only

# art helpers
.venv/Scripts/python.exe ui/tools/cut_wardrobe.py art/characters/<name>/wardrobe/<name>-wardrobe-vN.png art/characters/<name>/wardrobe/cut-vN
node ui/tools/studio-tool.mjs name-items <name> cut-vN 01=<item-id> 02=<item-id>
.venv/Scripts/python.exe ui/tools/kit_card.py art/videos/<slug>/kits/scene-<id>-<name>.png <sheet> <item.png> ...
node ui/tools/studio-tool.mjs upload <signed-url> <kit card>
node ui/tools/studio-tool.mjs copy-art <slug> <file.png> ...
.venv/Scripts/python.exe scripts/art/make_depth.py renderer/public/assets/<slug>/<file.png>
node scripts/art/fetch_clip.mjs <video-url> <slug> clip-scene-<id>

# music and bookends
.venv/Scripts/python.exe scripts/music/make_score.py renderer/public/assets/<slug>/music-<style>-score-s<N>-<secs>s.wav --style norse --storyboard storyboards/<slug>.storyboard.json --climax <scene-id> --climax-scenes 3 --seed <N>
node scripts/video/make_seekable.mjs niches/<name>/video/intro.mp4

# voice, render, thumbnails
.venv/Scripts/python.exe scripts/voice/make_voice.py storyboards/<slug>.storyboard.json
npm run render -- ../storyboards/<slug>.voiced.storyboard.json --preview   # from renderer/
npm run render -- ../storyboards/<slug>.voiced.storyboard.json
.venv/Scripts/python.exe scripts/publish/make_thumbnail.py <painting.png> FinalCut/<NN>-<name> --lines "LINE|*BIG*|LINE" --name <NAME>
```

## Where things live

| Path | Contents |
|---|---|
| `niches/<name>/` | brief, config, pronunciations, intro/outro voice and video, music |
| `ideas/<niche>/` | backlog, ideas, lore dossiers (`<slug>.sources.md`), scripts, `<slug>.status.json` (approvals) |
| `storyboards/` | storyboards, voiced storyboards, voice reports |
| `art/characters/<name>/` | character sheet(s), `<name>-sheet.md`, `wardrobe/` (sheet, `items/`, `wardrobe.json`), `old/` |
| `art/videos/<slug>/` | paintings, `art-notes.md`, `kits/`, `clips/`, `old/` |
| `renderer/public/assets/<slug>/` | the video's voice, music, paintings, depth maps, clips (moved to `archive/` after upload) |
| `FinalCut/<NN>-<name>/` | the final MP4(s), `upload-details.txt`, thumbnails, `video.json`; index `FinalCut/README.md` |
| `out/` | previews (`<slug>-preview.mp4`, its music `<slug>-preview-music.wav` and `.json`); `out/experiments/` tests; `out/pronunciation/` name tests |
| `sources/` | the local library of primary texts: `catalog.json`, per work the download (`raw.xml`, `raw.txt`, `raw-1.txt`..., `raw.json`), `passages.jsonl`, `meta.json` |
| `docs/` | this manual, `project-status.md` (log), `credits-ledger.json`, references |
| `scripts/`, `schema/`, `renderer/src/` | pipeline code (changed only on request) |
| `ui/`, `start-studio.bat` | LoreScroll Studios; its state in `ui/state/` |
| `.claude/skills/` | `/new-niche`, `/research`, `/draft`, `/pronounce`, `/storyboard` (plan; `fill`), `/art`, `/produce`, `/publish` |

## Where we are (2026-11-25)

| # | Video | State |
|---|---|---|
| 11 | The Brother Who Was Awake (Kumbhakarna) | uploaded 2026-11-23; record results from 2026-11-30 |
| 12 | Why Pandora Opened the Jar | uploaded 2026-11-24; record results from 2026-12-01 |
| 13 | Why Athena Punished Arachne | final `FinalCut/13-arachne/arachne-v1.mp4` and kit made; kit approval and upload pending. First video made plan-first; scenes 1 and 6 from Athena's wardrobe |

Next ideas: `ideas/lore/backlog.md`. From the next video on, recurring characters who change outfit
get a neutral sheet and a wardrobe.

New niche `ramayan` set up 2026-11-26 (`check-niche` passes). Backlog in `ideas/ramayan/backlog.md`,
produced by cluster (Ayodhya, Lanka, Kishkindha and Hanuman); first video planned: `kaikeyi-exile`.
Before wave 2 (Ravana and Kailash, the ten heads, Sita's exile, the Lakshman rekha), book 7 and the
Ramcharitmanas must be added to `sources/`.
