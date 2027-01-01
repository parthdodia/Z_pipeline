---
name: publish
description: Build the upload kit for a finished video - the lore description (the whole story), the YouTube title, brief description, tags and settings, the Instagram caption, and two thumbnails - in its FinalCut folder, then wait at gate 5 (the kit). Adds empty day-7 results fields for the Uploaded page.
argument-hint: <storyboards/slug.voiced.storyboard.json>
disable-model-invocation: true
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Voiced storyboard: `$0`. Run after `/produce` has rendered the final.

1. **Find the folder.** The final lives in `FinalCut/<NN>-<slug>/` (the folder whose
   `video.json` has this slug; `npm run render` created it). If there is no final yet, stop and
   say so. Read the approved script `ideas/<niche>/<slug>.script.md` (narration and Sources).
2. **Title.** Under ~60 characters, a question or a sharp claim, true to the video (the hook is
   a good start). Give 2 alternatives, one that matches the thumbnail's angle.
The kit has three boxes (owner, 2026-11-26): the **lore description** (the whole story, kept as the
video's record and reused for the long-form video), and the **YouTube** and **Instagram** text,
which stay brief and are based on the script (the long-form videos carry the details).
**Niche options (owner, 2026-12-14; config `publish`):** `"loreDescription": false` (gods-doomsday): leave out
step 3 and the LORE DESCRIPTION banner; the kit has only YOUTUBE and INSTAGRAM (Shorts viewers rarely open the
description, so the long retelling is not worth its fact-checking). `"instagramHook": true` (gods-doomsday): the
Instagram caption's first line is a one-line hook in fresh words (the strangest true image plus why it matters,
e.g. "Two wolves will swallow the sun and the moon: this is how the Norse said the world ends."), never the
script's phrasing; the `<emoji> <Name> — <title>` line comes second. Only that first line shows before "more".
`"filmLink"` (gods-doomsday, owner 2026-12-14): only for a slug in `filmLink.episodes`, add one context line just
before the closing quote in the YouTube description and the Instagram caption, naming `filmLink.name` and tying
the myth to it without claiming the film is based on it (e.g. "Before Avengers: Doomsday, the original doomsday:
how the Norse texts say Thor, Odin and Loki meet their end."; name only gods the fact sheet has); add
`filmLink.hashtag` after the main hashtags (never in the first three) and the film's name to the tags. Other
episodes never name the film. Every episode of the niche gets `#Doomsday` and its mythology's doomsday hashtag.
`"titleMustInclude"` (mahabharata, owner 2026-12-19; `docs/prd-mahabharata-niche.md` E1): the YouTube title (and
each alternative) holds these words for search; `"{mainCharacter}"` is the first name in the fact sheet's
`## Characters`. Keep the v3.1 shape, the hook as a question, and add the words after a bar: "Why Did Gandhari Curse
Krishna? | Mahabharata". `"seriesLine"` (mahabharata, E2): put it word for word on its own line as the closing line
of the YouTube description (just before the choice line and the hashtags) and of the Instagram caption (just before
its hashtags); never in the title, the thumbnail or the narration. `check_kit.mjs` (step 8) refuses a kit that breaks
either rule. `"defaultTime"` (E3) needs nothing in the kit: Studio's Publish dialog pre-fills that time.

**The retention kit (pipeline v3.1, owner 2026-12-16; `docs/prd-retention-v3.1.md`).** For new videos (the script has
a `## Screen hook`); older videos keep the rules below unchanged. Where these differ from the steps below, these win:
- **Instagram caption, line 1 = the hook as a question**, in fresh words, in every niche (Ramayan's proven
  captions were questions: "Why did Krishna let his own city drown?"). True to the fact sheet; not the title and not
  the script's sentence. The `<emoji> <Name> — <title>` line comes second.
- **Line 3 = the comment choice:** one binary choice from the story, both sides true to the fact sheet ("Arrow or
  curse — which would you pick?"). Not a yes/no question. Then the 2-4 sentences, the closing line and the sources.
- **YouTube Shorts:** the YouTube **title is the hook question** (under 60 characters, the point in the first ~40,
  which is what shows on a Short), with the alternatives below it. The YOUTUBE section gets a
  `PINNED COMMENT:` line with the same choice line (I pin it after uploading). The YouTube description carries
  **3 hashtags**; the full list goes in the tags.
- **The first comment (owner, 2026-12-17)** is that same choice line, word for word, in three places: the Instagram
  caption's line 3, the **last line of the YouTube description before its hashtags**, and the `PINNED COMMENT:` line.
  Its shape: the story's own two-way dilemma, both sides from the fact sheet (two choices a character faced, two
  readings the text allows, or two characters "who was right?"), at most ~15 words, ending "which would you
  pick?" / "who was right?" / "which would you choose?". No yes/no, no "like and subscribe", no begging for
  comments, no claim the text doesn't make. I post and pin it myself after uploading, on YouTube and Instagram;
  Claude and Studio never post comments.
- **Comment options (owner, 2026-12-17): I pick the comment in Studio before approving the kit.** Write
  `FinalCut/<NN>-<slug>/comment-options.json` with **6-8 options in at least 4 different ending styles**, every side
  from the fact sheet, each with the fact-sheet lines it comes from:
  ```json
  { "current": "<the text of option 1, exactly as the kit carries it>",
    "options": [ { "id": 1, "style": "Which would you choose?", "text": "...", "from": "fact sheet 7-10, 12" } ] }
  ```
  Ending styles to vary across: `Which would you choose?`, `Who was right?`, `Worse fate`, `Braver`,
  `Which hits harder?`, `Team A or team B`, `One word`, `Would you have...?`, `A reading` (two readings the text
  allows, e.g. "Ending or beginning?"). Put option 1's text in the kit's three places (and the notes' COMMENT CHOICE),
  word for word, so Studio can swap it when I pick another. Never write `chosen`: only my pick in Studio sets it.
  When remaking a kit, write the file afresh (no `chosen`), so I pick again.
- **Hashtags 5-8** in the Instagram caption and the lore description (they classify; they don't spread the
  reel). The required ones count inside the 8: `#TheLoreScroll`, and in gods-doomsday `#Doomsday`, the
  mythology's doomsday hashtag and `filmLink.hashtag` for its episodes.
- **The vertical thumbnail is the first frame:** painting 1 (the opener) with the screen hook's words
  (`--lines` from `## Screen hook`, one starred word), so the cover and the opening match. The 16:9 thumbnail
  keeps step 7's rules.

**The Epic Paradox kit** (niche `hindu-epics`, config `format.paradox`; `check_kit.mjs` refuses a kit without these). On
top of the retention kit:
- **YouTube title:** the hook as a question, then the epic after a bar; `"{epic}"` in `titleMustInclude` is the epic in the
  script's Notes: "Why Did Bharata Refuse a Kingdom? | Ramayana". The main character's name is in it too.
- **The send line** (the Notes' `Send:`, word for word) goes on its own line in **every** video, whether or not the voice
  speaks it: in the Instagram caption just before the series line, and under `PINNED COMMENT:` on the line after the
  choice line. Not in `comment-options.json` and not in the YouTube description. The voice is the only thing that differs
  between spoken and caption videos, so the test stays fair.
- **Thumbnails:** painting 1 with the screen hook's words, its *starred* word as the starred line; the niche config gives
  Yatra One in the flat `cream-gold` palette, so pass no `--style` or `--palette`.
- **Hashtags:** the epic's own first (`#Ramayana` or `#Mahabharata`), then the main figure.
- The choice line may ask who was right; the carry line and the descriptions never judge.

**The verse block** (only when the fact sheet, or an older video's dossier, has a `## The verse` section with a verse; the
ramayan niche, owner 2026-11-26, and `hindu-epics` Ramayana videos). Copy it from the fact sheet exactly, never from memory and never
retyped from another site:
```
<the verse in Devanagari, its two lines as two lines, ending ॥>
<the transliteration>
— Valmiki Ramayana, <Kanda name> Kanda <sarga>.<shloka>

"<Griffith's lines>" (tr. Ralph T. H. Griffith, 1870-74)
What it means: <the fact sheet's Meaning, in one or two plain sentences>
```
The `📜 Sources:` line then also names `Sanskrit text: Wikisource`. If the fact sheet says "none", or has
no verse section, there is no verse block. (In the YouTube description the block comes after the title
line and is spaced out with blank lines: see step 4.)

**The opening emoji (owner, 2026-12-07).** The title line of the lore description, the YouTube description
and the Instagram caption starts with one emoji. 📜 belongs to the ramayan niche (and stays the default where a
niche's `niche.md` says nothing). A niche whose `niche.md` has an "Opening emoji" rule (slavic) uses one emoji
for that tale instead: its key image, true to the fact sheet (Baba Yaga 🔥 for the fire she gives). The same emoji
opens all three title lines of one video; the `📜 Sources:` line keeps its scroll. Name the emoji in your
summary so the owner can change it.

3. **Lore description** (the whole story, its title, its hashtags; under 5,000 characters):
   - First line: the title (step 2). Blank line. Then the verse block, if there is one, and a blank
     line. Then `<emoji> <Name> — <Video title in the channel's words> | The Lore Scroll`.
   - Paragraph 1: how they are usually remembered, "yet what's often overlooked is...".
   - Then **the complete lore, told fresh** (owner's rule, 2026-11-25): a descriptive retelling
     of the whole myth, beginning to end, in 4-6 paragraphs (short CAPS section headings are
     fine), roughly 2,000-3,500 characters. It is NOT the narration reworded: do not reuse the
     script's sentences or phrasing, and include the scenes the 60-second video had to skip
     (who they were, where, the warning or setup, what each side did, what exactly happened at
     the end). Every detail must come from the primary source. When the video has a fact sheet
     (`ideas/<niche>/<slug>.sources.md`; older videos: the lore dossier), retell its story in fresh words
     and use only what it and its cited sources have (the fact sheet is one page: open its linked primary
     passages, `scripts/sources/show.mjs`, for the scenes it compresses). Without one, read
     the full passage named in the script's Sources (e.g. the Perseus pages it links). Keep only what
     the text says; nothing from memory. Label later retellings as retellings, exactly as the video does.
   - The video's closing line, quoted as its message (not a new claim).
   - `📜 Sources:` one line naming the texts and chapters (the fact sheet's Sources when there is one, else the script's).
   - About 20-25 hashtags, the three most important first, `#TheLoreScroll` among them.
4. **YouTube description** (owner's rule, 2026-11-26: brief, based on the script), about 800-1,400
   characters plus the verse block. **Always this exact layout** (owner's final, 2026-11-30; the
   reference is the DESCRIPTION in `FinalCut/17-vishnu-born-human/upload-details.txt`), one blank line between
   blocks:
   ```
   <emoji> <Name> — <Video title in the channel's words> | The Lore Scroll      (📜 in ramayan; see "The opening emoji")

   <verse, Devanagari, each half-verse on its own line, as in the dossier>      (verse block: only when
                                                                                  the dossier has one)
   <transliteration, one line per verse>

   — Valmiki Ramayana, <Kanda name> Kanda <ref>

   "<Griffith's lines>" (tr. Ralph T. H. Griffith, 1870-74)

   What it means: <one or two plain sentences, from the dossier's Meaning>

   Lore:
   <paragraph 1: how it is usually told, "Yet what's often overlooked is ...">

   <paragraph 2: what the video tells, in fresh words, 3-5 sentences>

   "<the video's ending line(s) (its chosen ending, or the verdict in older videos), quoted as its message>"

   📜 Sources: <the texts, books and translator in one line>; Sanskrit text: Wikisource.

   <about 15-25 hashtags on one line, the three most important first>
   ```
   - The title line is first (it is what shows in the preview); the verse block follows it.
   - Paragraphs: never the script's sentences or phrasing; nothing the video does not cover (those
     details belong in the lore description); every fact from the script's Sources, no new claims.
   - Hashtags: the main figures and the epic first, then `#HinduMythology`-type topics, then the
     channel set `#TheLoreScroll #MythLore #MythExplained #MythologyShorts #Shorts`.
   - Without a verse (niches or videos with none): the same layout without the verse block, the
     reference, the translation and "What it means"; the `Lore:` label stays.
5. **Tags** for the separate Tags box: ~15 comma-separated phrases, under 500 characters.
6. **Instagram caption** (brief, based on the script, under 2,200 characters in all):
   `<emoji> <Name> — <Video title in the channel's words>`, 2-4 sentences from the script's beats in
   fresh words (it may share wording with the YouTube description, never with the script), the
   closing line, a short sources line, then about 15-20 hashtags (owner, 2026-11-25: Instagram
   accepts more than 5 in a caption). With a verse block: the English first line stays first (the
   caption is cut after a line or two), then the verse block, then the rest.
7. **Thumbnail.** Pick the painting that best sells the story (from `art/videos/<slug>/`, the
   version the video uses). **The picture is the hook (owner, 2026-12-11):** show the lore's main character
   (the creature, god or witch the video is about) big in the frame, face clear and ideally looking out at
   the viewer, or the main twist or mystery itself (Baba Yaga holding out the glowing skull; the changeling
   in the cradle; the Leshy filling the frame between the firs). Never pick a scene of ordinary people doing
   something ordinary (a traveller on a path, a man pulling on a boot), even when it carries the hook.
   Faces and the key object go in its upper half: the script puts the text
   between about 55% and 79% of the height, where the phone grids can show it (owner, 2026-11-27:
   text at the very bottom was hidden by the views label and YouTube's crop).
   **Thumbnail text (owner's rule, 2026-11-23): catchy, famous, clickable.** Use 2-4 words people
   already know and search for: the myth's popular name or its famous object or image, so a
   viewer recognises it instantly and wants the story behind it. The video then delivers the
   twist; the thumbnail does not spoil it.
   - Good: `PANDORA'S|*BOX*` (the video reveals it was a jar), `ACHILLES'|*HEEL*`,
     `THOR'S|*HAMMER*`, `WHY|*MEDUSA*|HAS SNAKES`, `KUMBHAKARNA'S|*SLEEP*`.
   - Avoid: abstract or negative claims (`IT WASN'T CURIOSITY`), the twist itself, unknown
     names alone, more than 4 words.
   - Still true to the video: name what the video is about and never promise something it does
     not deliver (the famous phrase is fine when the video itself uses it, as Pandora's hook
     asks "why did she open the box?").
   - **Story-format niches (slavic; lore and ramayan from 2026-12-12; owner, 2026-12-11) use their own rule instead:** the strangest true
     moment in 2-4 words (`SHE CAME HOME|WITH A|*SKULL*`), and a title that adds the name without
     repeating the thumbnail. See the niche's `niche.md`, section "Thumbnail and title".
   - Wrap the one key word in stars. Add `--name` only if the main character's name is not
     already in the text.
   Propose the painting and text to me in one line (with one alternative), then run:
   `.venv/Scripts/python.exe scripts/publish/make_thumbnail.py <painting.png> FinalCut/<NN>-<slug> --lines "LINE|*BIG WORD*|LINE" [--name <MAIN CHARACTER>]`
   Look at both thumbnails yourself: nothing cut off, no face or key object covered, and readable at
   phone-grid size (about 310 px wide; Studio's Kit card shows it).
   **One standard text size (owner, 2026-12-11):** the script never shrinks or enlarges text to fit, so
   every thumbnail on the channel looks the same. At most 3 lines and one starred line; stars go around a
   whole line, never a word inside one. Text that is too long is refused, not shrunk: shorten it or split
   it with `|` (`SHE CAME HOME|WITH A|*SKULL*`).
   **Style per niche (owner, 2026-12-11):** the script reads the niche's config `thumbnail.style` through the
   kit folder's `video.json` (`--style` overrides it); a niche without one gets `yatra` in `silver-bronze` (the
   default since 2026-12-24, owner; `cinzel-gold` before):
   - `cinzel-gold`: Cinzel, white-to-yellow starred word, gold lines. Vertical 150 / 96 / 80 px
     (starred word / other lines / `--name`), 16:9 116 / 74 / 62: about 8 letters starred, 13 per line.
   - `griffy-fire` (slavic, lore): Griffy (`renderer/public/fonts/griffy`, SIL OFL), the starred word in a fire
     gradient with a warm glow, cream lines, dark outline and drop shadow; 16:9 text on a dark warm panel
     fading into the painting. Vertical 260 / 106 / 88 px, 16:9 200 / 76 / 66: Griffy is wide, so the
     starred word holds about 6 letters (FACE, SKULL, BABY); other lines about 13.
   - **LoreScroll fonts (owner, 2026-12-17; gods-doomsday and lore):** our own fonts (`fonts/build_fonts.py`,
     copies in `renderer/public/fonts/lorescroll`), picked by the video's mythology through config
     `thumbnail.byMythology` (the script reads it from the storyboard's score name, `music-<mythology>-...`; `--mythology`
     overrides): `rune` (Norse), `rune-doom` (Norse in gods-doomsday), `epic` (Indian; its headline bar's line ends are
     added automatically), `carved` (Egyptian, Greek), `doom` (any other); lore's Slavic stories keep `griffy-fire`.
     **`yatra` (owner, 2026-12-23):** Yatra One (Google Fonts, SIL OFL, `renderer/public/fonts/yatra-one`), a bold brush
     sans that reads fastest in the phone grid; any mythology, epic's sizes and panel layout.
     `cream-gold` (The Epic Paradox, 2027-01-01): flat gold word, flat cream lines, no glow.
     Colours: `silver-bronze` (silver starred word, bronze-gold lines, warm glow; the default since 2026-12-23) or
     `gold-silver` (gold starred word, silver lines, blue glow, navy panel); config `thumbnail.palette`, or `--palette` for one video
     (gold-silver stands out on fiery or golden paintings, silver-bronze on snow, stone and interiors). 16:9: the
     panel layout. Fixed sizes, about 6 letters in the starred word and 13 per line (epic a little fewer); the
     printed `style:` line says which font, palette and mythology were used.
7b. **Music credit (CC BY samples; owner, 2026-11-30).** Read the sidecar `.json` of the video's music
   (`renderer/public/assets/<slug>/<audio.music>.json`). When it has a `credit` (e.g. the tabla samples:
   `Tabla samples: "Tabla strokes dataset" by Subodh Deolekar (Zenodo, DOI 10.5281/zenodo.4327350), CC BY 4.0.`),
   add that line, word for word, on its own line right after the `📜 Sources:` line in the lore description,
   the YouTube description and the Instagram caption. The licence requires it; never drop it to save space.
8. **Write** `FinalCut/<NN>-<slug>/upload-details.txt` using the layout of
   `FinalCut/14-sleipnir/upload-details.txt`: header (video number, video file, thumbnails),
   LORE DESCRIPTION (its own `====` banner, before YOUTUBE; Studio reads it as the first box),
   YOUTUBE (title + alternatives, description, tags, other settings: not made for kids;
   altered/synthetic content question is the owner's call; category; language; "Related video":
   link the channel's long-form video on this lore when there is one), INSTAGRAM (cover, caption).
   When the owner asks to rewrite one box only, change that section and nothing else.
   **Then check it (owner, 2026-12-14: "the description must be a story, not the same as the script"):**
   `node scripts/publish/check_kit.mjs FinalCut/<NN>-<slug>/upload-details.txt`. It refuses any sentence in the
   lore description, the YouTube description or the Instagram caption that shares 5 or more words in a row with
   the script's narration (a change of tense does not count as fresh), outside the quoted closing line and quoted
   source lines. Retell each flagged sentence in fresh words (same facts, from the fact sheet) and run it again
   until it passes. Never show the owner a kit that fails it.
9. Add or update the video's row in `FinalCut/README.md`.
9b. **No results block in the kit** (owner, 2026-12-10): the Instagram caption ends with its hashtags, and the file ends
   there. Day-7 results are recorded only on Studio's Uploaded page (the status file's `results`).
10. Show me the title, both thumbnails and the file path. This is **gate 5 (upload kit)**. **Stop and wait**
   for my OK or changes. Uploading is mine to do; never post anything.
