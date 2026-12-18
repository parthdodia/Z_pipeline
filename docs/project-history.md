# Project history: LoreScroll Studios, from the first test to now

Written 2026-12-18 from the session records, `docs/project-status.md`, the PRDs and idea notes, `FinalCut/README.md`,
the credits ledger and git. It tells the story of the project: where it started, what got in the way, what changed
and why, and every idea that came up along the way. For how the pipeline works today, read
[pipeline-flow.md](pipeline-flow.md). For the day-by-day build log, read [project-status.md](project-status.md).

## In one page

**What it is.** A local system that turns a story idea into a finished vertical short for **The Lore Scroll**
(YouTube and Instagram). Claude researches and writes; OpenArt paints the scenes and animates them; code does the
voice, captions, music, sound effects, camera, timing and the final render; a local web app, **LoreScroll Studios**,
runs it all with buttons and approval gates. The owner approves at the gates and uploads by hand.

**Where it started.** A guide PDF ("Faceless Automation Channel: Claude Video Editing Setup") and an empty Remotion
project on 2026-11-15. The first video was text cards on a dark background.

**Where it is now (2026-12-18).**
- 22 finished shorts in `FinalCut/` (numbers 11-22 and 26-35), across four niches: lore, ramayan, slavic and gods-doomsday.
- Three more videos in the works: Deucalion, Sekhmet and Ra.
- Pipeline v3.1: five gates and retention rules for 45-55 s shorts.
- Camera-led continuous takes: one cinematic shot through the whole video.
- Real recorded sound effects, a shared wardrobe library, and a git repo on GitHub without the media.

**Spend so far (from the ledger).**
- About **21,500 OpenArt credits**, roughly 600-1,200 per video.
- About **$277 of Studio Claude runs**. This excludes chat sessions, which the ledger does not count.
- Voice, captions, music, sound effects and rendering cost nothing; they run locally.

### Timeline at a glance

| Dates | Phase | Headline |
|---|---|---|
| Nov 15 | 1. Setup and style tests | Renderer, free voice and captions; Hanuman shorts drawn in code; the "gilded facet" pilot |
| Nov 20-21 | 2. Finding the look | Rama character sheet on OpenArt; code rigs looked cheap; AI image-to-video won |
| Nov 21-23 | 3. The first real pipeline (v1.0) | Kumbhakarna video: script blueprint, voice, names, intro/outro, painted scenes, music, upload kit |
| Nov 23-26 | 4. Pipeline Studio | The web app; Pandora, Arachne, Sleipnir, Minotaur; plan before paint, wardrobes, AI clips, real music |
| Nov 25-26 | 5. Facts first | Lore dossier before the script; a local library of primary sources; git repo |
| Nov 26-Dec 5 | 6. Ramayan: The Why | A second niche: Sanskrit verses, own outro, raga music, names gate, action in every painting |
| Dec 5-11 | 7. Slavic, v3.0 and the story format | Five gates; low views led to story-style scripts, loops, Griffy thumbnails, label rules |
| Dec 12-15 | 8. The Gods' Doomsday | One-take camera, the dolly, seams; real sound effects with librosa; transition bridges |
| Dec 16-17 | 9. Retention and continuous takes | Vivix 15 s takes, camera over characters, v3.1 retention rules, seamless joins, wardrobe library |

---

## Phase 1: Setup and style tests (2026-11-15)

**What we did**
- Set up the project from the guide PDF and a starter zip, kept entirely inside the project folder. Rules from day
  one: no global installs, personal project only, nothing on Covenant House systems.
- Built the renderer on **Remotion**: one fixed code engine that reads a JSON storyboard, so videos change by data,
  never by code.
- Free, local voice and captions: **Kokoro** text-to-speech and **faster-whisper** for word timings.
- The first test was a 4-scene demo of text cards.
- **Hanuman devotion short:** a bronze-statue look with nine animated illustrations drawn in code. This added the
  `scene` visual type.
- **Hanuman 2D shadow-theatre short:** built from the voiceover alone, in the style of South Indian leather
  puppetry, with every movement cued to a spoken word. The owner: "the preview looks absolutely amazing".
- **Gilded Facet pilot (5 s):** a home-made 3D facet engine in code, with blinks, breathing, hair sway and lamp
  light across the facets.

**Hurdles**
- **Python versions.** The system Python 3.15 was too new, so the project uses its own Python 3.13 environment.
- **Library conflicts.** `av` 19 broke faster-whisper, so it is pinned.
- **Windows console.** It crashed on a printed arrow character; fixed with UTF-8 output.
- **VS Code's video preview plays our MP4s with no sound.** Watch renders in a browser or media player instead.
- **The look wasn't there yet.** The owner wanted an angular, planar-shaded style (a stylised geometric look). Code
  alone got "slightly better but not what I want".

**Ideas raised:** three.js and combining libraries for the look; OpenArt for the art itself.

## Phase 2: Finding the look (2026-11-20 to 11-21)

**What we did**
- Wrote the findings into a playbook and an illustrated-workflow guide (v2), now in [archive/](archive/).
- The owner asked for a "Cinematic Devotional 3D" primary style. Rule: describe a style by its traits, never name a
  creator or copy a reference.
- **The Ramayan experiment:**
  - The idea was a series built on Ramcharitmanas verses.
  - Rama got a character sheet (full body front, back and sides, plus face close-ups) on OpenArt. The owner: "This
    looks absolutely amazing!"
  - Free motion tests followed: depth parallax with Depth Anything V2, and a cut-out rig made from a body-parts sheet.
- **OpenArt plans.** The owner moved from the Free plan (about 20 credits left) to **Starter (4,000 credits)** on
  2026-11-21, and later to Pro.
- **AI image-to-video comparison:** PixVerse, MiniMax, Veo, Kling and Seedance. "The videos look good."
- **Channel review of The Lore Scroll:**
  - The direction became painted stills in the channel's own style, brought to life by free code motion, with an AI
    clip only for real action.
  - The script blueprint **"Every myth hides a reason"** was agreed.
- **Voice:** many voices were auditioned. The owner picked **af_nicole**, set to 1.1 and then 1.15.

**Hurdles**
- The code-built rig "looks subpar". This settled a long-standing rule: **AI paints, code moves**.
- On the Free plan, AI video was out of reach; the cheapest clip cost 50 credits.

## Phase 3: The first real pipeline, v1.0 (2026-11-21 to 11-23)

The Kumbhakarna video (FinalCut 11) built most of the pipeline.

**What we did**
- **Script:**
  - Opens on a "why" hook: "Have you wondered why...".
  - Fixed **intro and outro clips**: "Have you ever wondered why?" and the sign-off.
  - The owner's intro and outro **videos** play over them.
- **Pronunciation tool** (`pronounce.py`): test respellings, approve one, and only approved respellings are spoken.
  The rule from then on: always check Hindu and Sanskrit names.
- **Characters:**
  - One combined 4K character sheet (full body and face) for the main character.
  - Supporting characters painted inside each scene to save credits.
  - A separate Ravana sheet for reuse.
- **The `painting` visual type:** full-screen paintings with camera moves and depth parallax.
- **Background music,** made in code for free (`make_ambience.py`).
- **Pipeline v1.0 and a flowchart.** Finished videos go in a `FinalCut/` folder.
- **The publish kit:** an upload-details text file plus two thumbnails with text.
- **Uploaded 2026-11-23,** the first video out of the pipeline.

**Hurdles and fixes**
- **"The pronunciation thing didn't work"** the first time. Fixed and tested word by word; the owner now hears just
  the word, not the sentence, to save time.
- **Ravana looked exactly like Kumbhakarna:** same complexion, face and jewellery. This became a permanent rule:
  supporting characters never resemble the main character, their colours complement his, and every other figure is
  fully described in the prompt.
- **Video length and format.** The length came in a little over 55 s, and the owner set the rules: under 60 s, every
  video 1080x1920 portrait.

**Ideas raised:** automating uploads (asked; the decision stands that the owner uploads by hand); a script-style
guide and an idea backlog (both written).

## Phase 4: Pipeline Studio (2026-11-23 to 11-26)

The owner found the terminal "a bit boring" and asked for a local app with buttons. The design came from a
question-and-answer session ([ui-app-design.md](ui-app-design.md)) and was built over two sessions.

**What we did**
- **Studio:**
  - A board of video cards with stages and approval gates, plus a jobs page.
  - Claude stages run in the background with a fixed set of tools each.
  - A credit balance that stays current.
  - A **Credit usage** tab per video.
- **Pandora (12), Arachne (13), Sleipnir (14) and the Minotaur (15).**
- **Music:**
  - A tune per video in the style of its mythology, generated by default; the owner approves it or regenerates.
  - Sleipnir's tune "sounded like a horn, no actual music". This led to **real composed music**: `make_score.py`
    plays scores written in code through the GeneralUser GS soundfont and FluidSynth. "These sound fantastic."
- **Plan before paint** (owner's idea, 2026-11-24): the storyboard is planned first with painting placeholders, then
  exactly those paintings are made, then filled in. Before this, the number of paintings was guessed.
- **Character sheet + wardrobe** (owner's idea): Athena carried her weapon in every scene. Now each character has a
  neutral sheet plus a wardrobe sheet of outfits, armour and weapons, combined per scene on a "kit card", so props
  appear only where the story has them.
- **AI clips:**
  - The ripple and mask shader in code showed "no considerable improvement".
  - A 70-credit PixVerse V6 test: "that looks fab!". AI clips became part of the Art tab.
  - Clip briefs are shown before spending, and every figure and the background move (wind, fire, rain).
- **The Art tab was rebuilt** after the owner felt "stuck" and "confused". The steps are now:
  1. Character sheets, with select and generate.
  2. Planned paintings.
  3. Scene paintings.
  4. Clip briefs, then clips.
  5. Approve-all buttons throughout.

  It was later split into tabs: Characters, Scenes, Clips and Resources.
- **Thumbnails:** catchy, curiosity text ("Pandora's Box"), showing the main character, readable on phones.
- **Descriptions:**
  - A full **lore description** that tells the whole story.
  - A brief **YouTube description** in fresh words, not the script's.
  - An **Instagram caption** under 2,200 characters, with more hashtags.
- **The music level** became a live slider on the Preview card, so there's no re-render to try a level.
- **An Uploaded page** next to Jobs: a table of titles, lengths and links.

**Hurdles and fixes**
- **Render failures ("No frame found at position").**
  - The cause: overlay videos without a keyframe on every frame. Fixed with `make_seekable.mjs`, and the checks now
    refuse such clips.
  - It came back later when memory was low, so renders now use fewer tabs and retry with one.
- **A Claude job cost $6.65 and produced nothing.**
  - The fix: check costs at the exact settings first, and keep Claude runs short and fresh.
  - A long resumed conversation, re-read on every step, was the expensive part.
- **Music generated without being asked.** Fixed; tunes come only from the button or by default at the right step.
- **"Write refused: missing or wrong token"** when the owner edited settings. A stale-token bug, fixed.
- **Intro and outro joins.**
  - There was a gap between the intro and the hook, the first scene flashed for a split second, and there was no
    pause before the outro.
  - The ending was asked for "several times", so the rule now: intro and outro scenes carry no picture; the bookend
    video plays over them.
- **Approving characters.** The owner couldn't approve Athena's sheet (status-file error) and couldn't move on until
  every sheet was generated. Fixed with versions, archiving and an approve column.
- **Clips not used.** Clips that weren't on the suggested list never made it into the storyboard; fixed.
- **Tool refusals.** Claude runs were refused commands outside their stage's tool list (for example `ffprobe`).
  The lists were widened where safe.

**Ideas raised and their outcome**
- **Other art tools** (Dreamina, Artlist, zsky.ai): compared on price; "let's stick with OpenArt".
- **Automating YouTube uploads:** not built; the owner uploads by hand.
- **More voices:** male voices similar to af_nicole were tested.

## Phase 5: Facts first, and a repo (2026-11-25 to 11-26)

**What we did**
- **The lore dossier before the script** (owner's idea): the whole story from the primary sources, every line cited,
  approved before any writing. Every later step takes its facts from it.
- **A local source library** (owner's idea): public-domain primary texts downloaded from Perseus, Project Gutenberg
  and Wikisource, searched locally first, with quotes checked word for word. It covers Greek, Norse, Egyptian and
  Indian works, and later the full Sanskrit Valmiki Ramayana.
- **Niche ideas** ([niche-ideas.md](niche-ideas.md)): one channel, many niches tied by "Every myth hides a reason".
  The candidates: Turning Points, Myth vs Science, famous lives, and others. A note on the playlist name went in too.
- **Long-form "illustrated audiobook"** ([long-form-videos.md](long-form-videos.md)): 8-15 minute 16:9 videos
  telling a whole story. Tested on Pandora's opening at speed 1.2, telling one version only so nothing breaks the
  flow. Parked.
- **Git:**
  - The repo is private on GitHub (`parthdodia/Z_pipeline`) under a personal identity.
  - Sleipnir's media went into a release zip as a reference project.
  - Since 2026-12-06 all media is ignored; only code and text are pushed.
- **Names on the Script card:**
  - After the script is approved, Claude looks up each name on the web: respelling, pronunciation and sources.
  - Studio auto-approves high-confidence matches, and Approve all handles the rest.

**Hurdles:**
- **Repo size.** It would have been about 900 MB with all media; cut to 473 MB by moving Sleipnir's media to a
  release.
- **GitHub sign-in.** The GitHub CLI keeps switching to another account, so pushes switch to `parthdodia` and back.

## Phase 6: Ramayan: The Why (2026-11-26 to 12-05)

Started because the Ramayana was trending in India. The series answers the **why** behind events people know: why
Kaikeyi asked for the exile, why Kumbhakarna fought for Ravana. Videos 16-22: Valmiki's first verse, Vishnu born as a
man, Dasharatha's curse, Dasharatha's sacrifice, Vishvamitra asks for Rama, Maricha the deer, and Kumbhakarna.

**What we did**
- **Backlog:** sorted by phase of the epic, the top five "why" stories per phase, "get more ideas", and discard
  buttons.
- **Sanskrit verses:**
  - Shown on screen in Devanagari in the scene where they fit.
  - Each description opens with the verse, its transliteration and Griffith's translation.
- **No intro.**
  - The ending is a short story hook, then the tag "This is Ramayan: The Why".
  - The tag plays over a title-card video: the owner's painted image, animated with PixVerse, with the letters
    appearing as the lamp's ember passes.
- **Voice and music:**
  - The **bm_lewis** voice.
  - **One series tune** in ragas: sitar, bansuri, santoor, strings and choir; never Bhairav.
- **Names:** a names gate, where every Ramayan name waits for the owner. Names can also be added by hand, and the
  sample clips were dropped ("unnecessarily adding more compute and time").
- **On-screen text:**
  - It can sit at the top or the middle.
  - Context labels in gold capitals ("THE CONFESSION", "YEARS EARLIER").
  - **Names first:** the name of anyone the narration calls only by role ("RISHYASRINGA / THE HERMIT'S SON").
- **Seven ending shapes** to choose from (2026-12-01), because "all the videos are having the similar ending". Later
  retired by v3.0's loop ending.
- **The fusion score trial:**
  - Modelled on a reference channel's mood: sitar and tabla lead, piano, synth pad, changing per scene mood.
  - Real tabla samples (CC BY 4.0, credited in every description).
- **LoreScroll Studios:** the app was renamed and given an L-and-S square logo in a gold border, also used as the
  browser tab icon.
- **Channel revamp** ([channel-revamp.md](channel-revamp.md)): logo, banner and description proposals. The channel
  description was updated; the rest is paused.

**Hurdles and fixes**
- **A dead bird moving in a clip.** The rule now: every clip prompt opens with the lore at that moment, and anyone
  dead, asleep or unconscious stays completely still.
- **A "thinking" scene instead of the real battle** (Ravana remembering, rather than Rama and Ravana on the
  battlefield). The rule now: **every painting shows action**, the most dramatic moment the source gives, fact-checked
  against the verse.
- **Edit and Fill bugs:**
  - "Edit with Claude" always remade the whole scene; fixed so edits change only what was asked.
  - **Fill storyboard undid the owner's picks** (clip 8 went back to clip 1). Fixed with `keep: true`.
  - No way to update the scene plan after a script change; a button was added.
  - Changing on-screen text needed a new approval and a new voice run; visual-only changes now copy straight into
    the voiced storyboard.
- **Scripts read like the sources.** The rule now: tell it as a captivating story in fresh words, with every fact
  unchanged and every sentence matched to its source line.
- **Hooks:** always a compelling **why** question, to fit "Ramayan: The Why".
- **Character sheets:** adult and child versions (boy Rama, adult Lakshmana), a single-headed Ravana, and Maricha
  as the deer. Heads were removed from one painting in code, not on OpenArt.
- **Jobs and labels.** Jobs opened a random old job, not the latest. Long names broke the label alignment. Both fixed.

## Phase 7: Slavic, v3.0 and the story format (2026-12-05 to 12-11)

**What we did**
- **The Slavic niche** came from the owner's plan: Baba Yaga, Chernobog, Aos Sí, Leshy, Mokosh.
- **Pipeline v3.0** (2026-12-08), from the owner's revamp document ([revamp-v3-review-notes.md](revamp-v3-review-notes.md)):
  - **Five gates only:** script, scenes, clips, final preview, upload kit. Everything else runs on its own.
  - A one-page **fact sheet** replaces the long dossier.
  - A 10-beat script.
  - A **1,200-credit cap** per video.
  - At most 10 paintings and 10 clips.
  - **Old videos keep their old rules;** v3.0 applies to new videos only.
- **Objects behave as objects:** Baba Yaga's mortar moved with her. **But the lore always wins:** she does ride her
  mortar in the tale.
- **Studio:**
  - Next and previous arrows inside the scene and clip viewer.
  - Emoji openers in descriptions.
  - Day-7 results removed from the Instagram caption.
  - The "clip candidate" label dropped, since every scene gets a clip.
- **Sound effects, first trial** (2026-12-09): sounds made in code (rain, river, fire, arrow), cued to words.

**The views problem and the story format (2026-12-10)**
- The Slavic videos weren't getting views, and feedback said viewers weren't watching to the end.
- The answer was the **story format:**
  - No fixed beats; the true story told straight, one paragraph per scene.
  - No intro or outro.
  - **The last line meets the first,** so the video loops and counts as fully watched.
- Applied first to Slavic, then to all niches (2026-12-12), with Ramayan keeping its outro.
- Baba Yaga, Aos Sí and Chernobog were **remade** with their existing clips. The first versions are kept in
  `first-version/`.

**Other changes**
- **Thumbnails:** five font designs, then a shortlist (Amarante, Almendra SC, Griffy); **Griffy** won, at a
  standard size, always showing the main character or the twist. The Leshy thumbnail used the spirit scene.
- **Label rules:**
  - A one-row "chapter tag" (title up to 18 characters, caption up to 30) that shows for about 3 seconds and fades.
  - Only names, places, times or moments; never a source.
  - Checked in one place, with a **Shorten labels** button.
- **Script changes after approval:** **Update the words** (instant) or **Remake the scene plan**.
- **Years read as years:** "fifteen thirty-eight", "the eleven sixties".
- **Names are looked up once per niche.**
- **Jobs run in parallel,** not in a queue.
- **A clip shorter than its scene** gets a moving "tail" from its last frame, instead of a frozen pause.

**Hurdles**
- **"The previous design was much better."** v3.0 had folded the separate cards into five gates. The owner asked
  for separate Scene plan, Art, Storyboard, Sound and Preview cards again (2026-12-11), and the board page was
  redesigned.
- **Leshy's music sounded happy** for a mysterious creature; it was redone.
- **A clip failed to generate** (Chernobog scene 3). It was animated in Studio instead.
- **A run failed on long labels,** which led to the label rules.

## Phase 8: The Gods' Doomsday (2026-12-12 to 12-15)

A series tied to *Avengers: Doomsday*: real world-ending myths (Ragnarök, Fimbulwinter, Dwarka, Loki's binding,
Markandeya and the pralaya). Titles hint at "doomsday", and hashtags reach doomsday searches.

**What we did**
- **The one-take camera** ([prd-gods-doomsday-camera-style.md](prd-gods-doomsday-camera-style.md)):
  - Inspired by reels about another creator's camera grammar: flat paintings, but a camera that moves like it's in a
    3D world.
  - After a question-and-answer session and a PRD, every clip goes from its painting to the next, the last back to
    the first, so the video loops.
- **Character sheets** became 6 figures: 4 full body (front, 3/4, side, back) and 2 face close-ups.
- **The demo niche was removed,** and every niche follows the Slavic rules.
- **Real sound effects** (2026-12-14):
  - The code-made sounds failed: swords "sounding like bells", chains "like a wind chime".
  - The rule now: **real recordings only,** open-licensed (CC0 or public domain), from Freesound and Wikimedia
    Commons, with source and licence recorded.
  - A **Sounds panel under the Preview card** lets the owner change sounds, levels and timing, and the preview plays
    them from their own track.
- **librosa** (2026-12-15):
  - It measures each sound for even loudness and early starts, so hits land on their word.
  - It led to **no repeats:** several recordings per sound, picked per scene.
- **Transition bridges:**
  - The Dwarka clips (a face zoom into another character, a sword swing into the next scene) became the model.
  - One thing fills the frame at the end of a clip and the next painting opens on its match.
  - The one-take camera was extended to every niche for new videos (2026-12-15).

**Hurdles and fixes, the hardest stretch so far**
- **"Hold and snap" looked weird.** The owner liked a slow push-in, so a **dolly** move replaced it: "much better".
- **A flicker or jolt at every join,** because the clip's end frame and the next scene's start didn't line up.
- **Clips and narration stopped aligning** ("it used to align perfectly").
  - Trials with pauses were rejected: "too many pauses, it's killing the essence".
  - A shorter script came next. One render was "worse than before".
- **The answer was the "long seam":** the video plays as one track and each clip turns into the next painting
  exactly on the next scene's first word. "This is much better." Ragnarök (31) was finished with it.
- The niche's scripts were capped at **70 s** (later 45-55 s under v3.1) so that 10 clips fit.
- **Failed tags:** a "failed" tag stuck on a video after a good render. It now clears itself.
- **Disk space:** test renders took it up; they were cleaned out.

**Ideas raised:**
- **Repos researched** (Opuscar, Shotcraft, Blender MCP, Manim, PixelFX, librosa, React Three Rapier): only librosa
  was adopted.
- **A landscape painting used for parallax** (the scene in a third, background in the rest), or **removing the subject
  in code** to make a background layer: discussed, not built.
- **One continuous 60 s video from a single model:** researched.

## Phase 9: Retention and continuous takes (2026-12-16 to 12-17)

**What we did**
- **Vivix W1 takes:**
  - A 15 s test across Dwarka's scenes 4-6. The first try drifted into 3D, so it was redone with proper references.
    The owner: "freakin amazing".
  - The new default: **one take per two paintings,** about 90 credits for up to 15 s, which allows longer videos
    for the same credits.
- **Camera over characters:**
  - Big character motion was making viewers leave, so in camera-led takes the **camera tells the story** (brisk
    push-ins, cranes, arcs) and figures stay almost still.
  - Never a hard cut: the camera morphs into the next painting.
- **Image models compared:** GPT Image 2.5 Flare stays the primary image model.
- **Retention rules, v3.1** ([prd-retention-v3.1.md](prd-retention-v3.1.md)):
  - The data: the Ramayan reels (57-69 s) got 1,115-1,462 plays; the newer Slavic and doomsday reels (68-92 s) got
    59-270.
  - The new rules: **45-55 s**, present tense, a hook of at most 12 words, a re-hook, a reversal by the middle, a
    send line, the loop, and a 3-6 word **screen hook** on the first frame.
  - A **length check before any art spend,** with a **Suggest trims** button that sends the script back to gate 1.
    It was added after Deucalion measured 61 s against a 58 s cap.
  - Instagram leads with the hook as a question, a binary comment choice, and 5-8 hashtags.
  - Fimbulwinter and Loki's binding were rewritten under v3.1 from their existing clips.
- **Seamless joins** (2026-12-17), worked out frame by frame:
  - **No two transitions in a row alike:** two glows in a row, then two eye zooms, were rejected.
  - **Takes cut where the frames match,** pose included: a bowed head cut to a raised one looked off.
  - **Cut at the bridge's peak** (the white of the flash) and fade the next take in over 0.5 s on top. "I like B
    better... this is 100% now, looks amazing."
  - **The last take returns to painting 1** only at the very end.
- **Clean-up:**
  - Test renders deleted.
  - **Uploading a video now cleans up** its previews and render copies, keeping FinalCut, all the art and every text
    file.
  - FinalCut folders are getting full names: the index already lists `15-the-minotaur`, but on disk the folder is
    still `15-the`. First versions were merged into their remakes' folders.
- **The wardrobe library** ([wardrobe-library-sort.md](wardrobe-library-sort.md)): one folder per mythology with
  eight sorted folders (clothing, armour, weapons, jewellery, headwear, footwear, props, tack). There are 258
  shared items, and scenes pick from it first without a new wardrobe sheet.

**Hurdles:**
- The preview failed to render.
- Clip 3 of Fimbulwinter was remade.
- Whisper seemed to reload its model every run (it loads from the local cache; it doesn't download again).
- Wardrobes weren't showing up in Ra's scenes; the owner was satisfied once it was explained.

**Ideas raised:**
- **Two characters on one sheet** when each needs only one outfit, to save credits.
- **A cinematic, no-narration format** ([idea-cinematic-format.md](idea-cinematic-format.md)): stories told like a
  film with cinema-level sound, starting with Samudra Manthan. Saved as a draft.

---

## The hurdles, by theme

| Theme | What went wrong | What fixed it |
|---|---|---|
| Rendering | Random "No frame found" failures; failures when memory ran low | Keyframes on every frame (`make_seekable`); fewer render tabs and a retry |
| Cost | A Claude run billed $6.65 for nothing; credits spent before the plan was fixed | Price checks at exact settings; short fresh runs; plan before paint; a 1,200-credit cap; a length check before art |
| Character consistency | Supporting characters copied the main one; props everywhere | Separate sheets, full descriptions, a wardrobe per character, kit cards, now a shared library |
| Clip accuracy | A dead bird moving; floating objects; thinking scenes instead of action | The lore at that moment in every clip prompt; objects behave as objects (unless the lore says otherwise); action in every painting |
| Facts | Scripts read like the sources, or drifted from them | A dossier or fact sheet first; a local source library; a story in fresh words with the facts unchanged |
| Pronunciation | Names mispronounced; the first tool didn't work; checks repeated | A tested respelling dictionary; a web check; auto-approval where confident; looked up once per niche |
| Studio usability | A confusing Art tab; Fill undoing picks; edits remaking whole scenes; too few, then too many gates | Rebuilt tabs; `keep: true`; edits limited to the change; separate cards restored |
| Transitions | Flicker and jolts at joins; clips out of step with the words; repeated transitions; mismatched poses | Dolly moves; the seam on each scene's first word; varied transitions; frame and pose matching; cuts at the bridge peak |
| Sound | Music that didn't fit; code-made effects that sounded fake and repetitive | Soundfont scores per mythology; real open-licensed recordings; librosa levels and timing; variants |
| Views | Long Slavic and doomsday videos lost viewers | The story format, the loop, camera over characters, v3.1 retention rules (45-55 s) |

## Ideas we discussed and where they stand

| Idea | Date | Status |
|---|---|---|
| Automate YouTube and Instagram uploads | Nov 23, 25 | Not built; the owner uploads by hand |
| Other AI art tools (Dreamina, Artlist, zsky.ai) | Nov 25 | Compared; staying on OpenArt |
| Meta's Muse AI | Dec 5 | Asked about; not connected |
| New niches: Turning Points, Myth vs Science, famous lives and more | Nov 26 | Ideas in [niche-ideas.md](niche-ideas.md) |
| Long-form illustrated audiobook (8-15 min, 16:9) | Nov 26 | Voice test done; parked ([long-form-videos.md](long-form-videos.md)) |
| Channel revamp: logo, banner, description | Nov 27, Dec 1 | Description updated; logo and banner paused ([channel-revamp.md](channel-revamp.md)) |
| Seven ending shapes | Dec 1 | Built, then retired by the v3.0 loop ending |
| Captions-only videos with scene music | Dec 9 | Discussed; sound effects came out of it |
| Landscape scenes or subject removal for parallax | Dec 13 | Discussed; not built |
| One continuous 60 s video from a single model | Dec 14 | Researched; Vivix 15 s takes adopted instead |
| Fusion score (sitar, tabla, piano, synth) | Nov 30 | Trial on Dasharatha's Curse; waiting for the owner's verdict |
| Two characters on one sheet | Dec 17 | Discussed |
| Cinematic no-narration format (Samudra Manthan) | Dec 17 | Draft idea ([idea-cinematic-format.md](idea-cinematic-format.md)) |

**Decided against** (each needs a new proposal to bring back):
- A second video engine.
- Full AI video as the default.
- A look made only in code.
- Downloading other creators' reels.
- Third-party skills.
- Posting automation.

## The tools, then and now

| Job | First | Now |
|---|---|---|
| Video engine | Remotion, text cards | Remotion, with paintings, clips, continuous takes, seams, sound tracks |
| Voice | Kokoro am_michael | Kokoro af_nicole (lore and others), bm_lewis (ramayan); per-video speed |
| Captions | faster-whisper word timings | The same, with years read as years and a respelling dictionary |
| Art | Shapes drawn in code | OpenArt GPT Image 2.5 Flare: character sheets, wardrobes, kit cards, a wardrobe library |
| Motion | Code drift and parallax | PixVerse clips, then Vivix W1 camera-led takes; depth parallax for holds |
| Music | Ambience made in code | Soundfont scores per mythology (FluidSynth); a Ramayan series tune; the fusion trial |
| Sound effects | None | Real CC0 recordings, measured with librosa, mixed per scene |
| Research | The web | A local primary-source library first, the web for what it lacks |
| Control | Terminal | LoreScroll Studios: board, cards, gates, jobs, credit usage, uploaded page |
| Storage | Local folder | Git repo on GitHub (code and text; media stays local) |

## Videos made

| # | Video | Niche | Uploaded |
|---|---|---|---|
| 11 | The Brother Who Was Awake (Kumbhakarna) | lore | Nov 23 |
| 12 | Zeus's Price for Fire (Pandora) | lore | Nov 24 |
| 13 | Why Athena Punished Arachne | lore | Nov 25 |
| 14 | Odin's best horse was born from a trick (Sleipnir) | lore | Nov 26 |
| 15 | The Minotaur was a king's broken promise | lore | Nov 27 |
| 16 | Why was Valmiki asked to write the Ramayana? | ramayan | Nov 29 |
| 17 | Why did a god have to be born as a man to stop Ravana? | ramayan | Nov 30 |
| 18 | Why did Dasharatha believe one arrow would kill him? | ramayan | Dec 1 |
| 19 | Why did Dasharatha go to another kingdom for a hermit's son? | ramayan | Dec 2 |
| 20 | Why did Dasharatha give his son to a sage? | ramayan | Dec 3 |
| 21 | Why did Maricha choose to die by Rama's arrow? | ramayan | Dec 4 |
| 22 | Why did Kumbhakarna warn Ravana, then fight for him? | ramayan | Dec 5 |
| 26 | The Leshy Can Wear Your Friend's Shape | slavic | Dec 11 |
| 27 | Sent to Baba Yaga for Fire (remake; first version Dec 7) | slavic | Dec 12 |
| 28 | Chernobog: The Black God Has No Story (remake; first version Dec 10) | slavic | Dec 14 |
| 29 | What Was in Mrs. Sullivan's Cradle? (Aos Sí remake; first version Dec 8) | slavic | Dec 13 |
| 30 | Mokosh, the Only Goddess on Vladimir's Hill | slavic | Dec 14 |
| 31 | The Wolf Will Swallow the Sun: The Norse Doomsday (Ragnarök) | gods-doomsday | Dec 15 |
| 32 | Fimbulwinter: The Doomsday Winter (v3.1 cut) | gods-doomsday | Dec 17 |
| 33 | Dwarka: The Doomsday City | gods-doomsday | Dec 16 |
| 34 | Loki's Binding: The Doomsday Prisoner | gods-doomsday | rendered, no upload recorded yet |
| 35 | Markandeya: The Doomsday Witness | gods-doomsday | rendered, no upload recorded yet |
| next | Deucalion's flood, Sekhmet, Ra | gods-doomsday | in progress |

Numbers 23-25 are gaps: they belonged to the first Baba Yaga, Aos Sí and Chernobog, which now live inside their
remakes' folders.

## What comes next (open threads)

- The owner's verdict on the **fusion score** (sitar and tabla) before it replaces the Ramayan series tune.
- The **sound-effects trial verdict** on Dasharatha's Curse, which decides whether effects are added only on request
  in some niches.
- The first full videos built with **Vivix continuous takes** and **v3.1 retention rules**, followed by day-7 results
  on the Uploaded page to see if retention improves.
- **Using the wardrobe library** in new plans, and the two-characters-per-sheet saving.
- Parked ideas to revisit: the **channel revamp** (logo and banner), **long-form videos**, the **cinematic
  no-narration format** and the **new niches**.
