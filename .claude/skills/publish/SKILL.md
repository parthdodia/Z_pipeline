---
name: publish
description: Build the upload kit for a finished video - YouTube title, description, tags and settings, the Instagram caption, and two thumbnails - in its FinalCut folder, then wait for approval.
argument-hint: <storyboards/slug.voiced.storyboard.json>
disable-model-invocation: true
---

Voiced storyboard: `$0`. Run after `/produce` has rendered the final.

1. **Find the folder.** The final lives in `FinalCut/<NN>-<name>/` (the folder whose
   `video.json` has this slug; `npm run render` created it). If there is no final yet, stop and
   say so. Read the approved script `ideas/<niche>/<slug>.script.md` (narration and Sources).
2. **Title.** Under ~60 characters, a question or a sharp claim, true to the video (the hook is
   a good start). Give 2 alternatives, one that matches the thumbnail's angle.
3. **YouTube description**, in the channel's format:
   - `<emoji> <Name> — <Video title in the channel's words> | The Lore Scroll`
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
   - Paragraph 4: the video's closing line, quoted as its message (not a new claim).
   - `📜 Sources:` one line naming the texts and chapters (the dossier's Sources when there is one, else the script's).
   - About 20-25 hashtags, the three most important first (they show above the title), then
     `#TheLoreScroll` and `#Shorts` among them.
4. **Tags** for the separate Tags box: ~15 comma-separated phrases, under 500 characters.
5. **Instagram caption**: a short retelling of the whole story in its own words (not the
   narration), the closing line, the sources line, and **at most 5 hashtags** (Instagram's limit).
6. **Thumbnail.** Pick the painting that best sells the story (from `art/videos/<slug>/`, the
   version the video uses), with faces in its upper part.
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
   Look at both thumbnails yourself: nothing cut off, no face covered, readable when small.
7. **Write** `FinalCut/<NN>-<name>/upload-details.txt` using the layout of
   `FinalCut/11-kumbhakarna/upload-details.txt`: header (video number, video file, thumbnails),
   YOUTUBE (title + alternatives, description, tags, other settings: not made for kids;
   altered/synthetic content question is the owner's call; category; language), INSTAGRAM
   (cover, caption).
8. Add or update the video's row in `FinalCut/README.md`.
9. Show me the title, both thumbnails and the file path. **Stop and wait** for my OK or changes.
   Uploading is mine to do; never post anything.
