---
name: publish
description: Build the upload kit for a finished video - the lore description (the whole story), the YouTube title, brief description, tags and settings, the Instagram caption, and two thumbnails - in its FinalCut folder, then wait for approval.
argument-hint: <storyboards/slug.voiced.storyboard.json>
disable-model-invocation: true
---

Voiced storyboard: `$0`. Run after `/produce` has rendered the final.

1. **Find the folder.** The final lives in `FinalCut/<NN>-<name>/` (the folder whose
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
no verse section, there is no verse block.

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
4. **YouTube description** (owner's rule, 2026-11-26: brief, based on the script; the format of
   `FinalCut/12-pandora/upload-details.txt`), about 800-1,400 characters (plus the verse block):
   - The verse block first, if there is one (the description preview shows its Devanagari), then a blank line.
   - `<emoji> <Name> — <Video title in the channel's words> | The Lore Scroll`
   - Paragraph 1: how they are usually remembered, "yet what's often overlooked is...".
   - 1-2 short paragraphs that tell what the video tells, following the script's beats, **in fresh
     words: never the script's sentences or phrasing**. Nothing the video does not cover (those
     details belong in the lore description); every fact still from the script's Sources.
   - The video's closing line, quoted as its message.
   - `📜 Sources:` one line.
   - About 15-25 hashtags, the three most important first (they show above the title), then
     `#TheLoreScroll` and `#Shorts` among them.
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
   `.venv/Scripts/python.exe scripts/publish/make_thumbnail.py <painting.png> FinalCut/<NN>-<name> --lines "LINE|*BIG WORD*|LINE" [--name <MAIN CHARACTER>]`
   Look at both thumbnails yourself: nothing cut off, no face or key object covered, and readable at
   phone-grid size (about 310 px wide; Studio's Kit card shows it). Prefer 2-3 words: fewer words are bigger.
8. **Write** `FinalCut/<NN>-<name>/upload-details.txt` using the layout of
   `FinalCut/14-sleipnir/upload-details.txt`: header (video number, video file, thumbnails),
   LORE DESCRIPTION (its own `====` banner, before YOUTUBE; Studio reads it as the first box),
   YOUTUBE (title + alternatives, description, tags, other settings: not made for kids;
   altered/synthetic content question is the owner's call; category; language; "Related video":
   link the channel's long-form video on this lore when there is one), INSTAGRAM (cover, caption).
   When the owner asks to rewrite one box only, change that section and nothing else.
9. Add or update the video's row in `FinalCut/README.md`.
10. Show me the title, both thumbnails and the file path. **Stop and wait** for my OK or changes.
   Uploading is mine to do; never post anything.
