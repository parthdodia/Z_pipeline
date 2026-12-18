<!-- Pre-v3.0 version of this skill, kept for videos made before 2026-12-08 (owner, 2026-12-08: v3.0 is for
new videos only; old videos keep the rules they were made under). This is SKILL.md exactly as it was before the
v3.0 revamp (git HEAD 585bd26). Use it only for a video whose script has hook options (## Hooks) or, before it
has a script, whose ideas/<niche>/<slug>.sources.md is the long lore dossier (not a 1-page fact sheet). Do not
change it. Where its config fields are named (maxHookWords, hookStartsWith, endingShapes, maxEndingWords,
names.autoApprove), they are still in the niche config for these videos. Where it points to
niches/<niche>/niche.md or script-guide.md, read niches/<niche>/legacy-v2/ instead when that folder exists (lore,
ramayan); the slavic niche has no pre-v3.0 copy (its files were never in git), so use its current files. -->
<!-- 2026-12-12 (owner): lore and ramayan now follow the slavic story format (lore without intro/outro; ramayan keeps its outro in bookends). For an old video of those niches, the config's old values are in format.legacy (style, minSec, maxSec, wordsMin, wordsMax) and lore's old intro/outro in legacyBookends: read them wherever this file says format or bookends. The scripts apply them themselves (scripts/lib.mjs legacyView). -->


---
name: publish
description: Build the upload kit for a finished video - the lore description (the whole story), the YouTube title, brief description, tags and settings, the Instagram caption, and two thumbnails - in its FinalCut folder, then wait for approval.
argument-hint: <storyboards/slug.voiced.storyboard.json>
disable-model-invocation: true
---

Voiced storyboard: `$0`. Run after `/produce` has rendered the final.

1. **Find the folder.** The final lives in `FinalCut/<NN>-<slug>/` (the folder whose
   `video.json` has this slug; `npm run render` created it). If there is no final yet, stop and
   say so. Read the approved script `ideas/<niche>/<slug>.script.md` (narration and Sources).
2. **Title.** Under ~60 characters, a question or a sharp claim, true to the video (the hook is
   a good start). Give 2 alternatives, one that matches the thumbnail's angle.
The kit has three boxes (owner, 2026-11-26): the **lore description** (the whole story, kept as the
video's record and reused for the long-form video), and the **YouTube** and **Instagram** text,
which stay brief and are based on the script (the long-form videos carry the details).

**The verse block** (only when the approved dossier has a `## The verse` section with a verse; the
ramayan niche, owner 2026-11-26). Copy it from the dossier exactly, never from memory and never
retyped from another site:
```
<the verse in Devanagari, its two lines as two lines, ending ॥>
<the transliteration>
— Valmiki Ramayana, <Kanda name> Kanda <sarga>.<shloka>

"<Griffith's lines>" (tr. Ralph T. H. Griffith, 1870-74)
What it means: <the dossier's Meaning, in one or two plain sentences>
```
The `📜 Sources:` line then also names `Sanskrit text: Wikisource`. If the dossier says "none", or has
no verse section, there is no verse block. (In the YouTube description the block comes after the title
line and is spaced out with blank lines: see step 4.)

3. **Lore description** (the whole story, its title, its hashtags; under 5,000 characters):
   - First line: the title (step 2). Blank line. Then the verse block, if there is one, and a blank
     line. Then `<emoji> <Name> — <Video title in the channel's words> | The Lore Scroll`.
   - Paragraph 1: how they are usually remembered, "yet what's often overlooked is...".
   - Then **the complete lore, told fresh** (owner's rule, 2026-11-25): a descriptive retelling
     of the whole myth, beginning to end, in 4-6 paragraphs (short CAPS section headings are
     fine), roughly 2,000-3,500 characters. It is NOT the narration reworded: do not reuse the
     script's sentences or phrasing, and include the scenes the 60-second video had to skip
     (who they were, where, the warning or setup, what each side did, what exactly happened at
     the end). Every detail must come from the primary source. When the video has a lore dossier
     (`ideas/<niche>/<slug>.sources.md`, approved before the script), retell its story in fresh words
     and use only what it has, opening its linked pages only to check a detail. Without one, read
     the full passage named in the script's Sources (e.g. the Perseus pages it links). Keep only what
     the text says; nothing from memory. Label later retellings as retellings, exactly as the video does.
   - The video's closing line, quoted as its message (not a new claim).
   - `📜 Sources:` one line naming the texts and chapters (the dossier's Sources when there is one, else the script's).
   - About 20-25 hashtags, the three most important first, `#TheLoreScroll` among them.
4. **YouTube description** (owner's rule, 2026-11-26: brief, based on the script), about 800-1,400
   characters plus the verse block. **Always this exact layout** (owner's final, 2026-11-30; the
   reference is the DESCRIPTION in `FinalCut/17-vishnu-born-human/upload-details.txt`), one blank line between
   blocks:
   ```
   📜 <Name> — <Video title in the channel's words> | The Lore Scroll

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
   version the video uses), with faces and the key object in its upper half: the script puts the text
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
   - Wrap the one key word in stars. Add `--name` only if the main character's name is not
     already in the text.
   Propose the painting and text to me in one line (with one alternative), then run:
   `.venv/Scripts/python.exe scripts/publish/make_thumbnail.py <painting.png> FinalCut/<NN>-<slug> --lines "LINE|*BIG WORD*|LINE" [--name <MAIN CHARACTER>]`
   Look at both thumbnails yourself: nothing cut off, no face or key object covered, and readable at
   phone-grid size (about 310 px wide; Studio's Kit card shows it). Prefer 2-3 words: fewer words are bigger.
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
9. Add or update the video's row in `FinalCut/README.md`.
10. Show me the title, both thumbnails and the file path. **Stop and wait** for my OK or changes.
   Uploading is mine to do; never post anything.
