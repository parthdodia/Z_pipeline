# PRD: Cinematic niche (no narration, cut to music)

Status: **approved and built 2026-12-26** (owner: "okay, build this niche"), with the recommendations below. No credits
spent yet. The pilot, Karna vs Arjuna, waits at gate 1. Where the build differs from the plan, see "As built" next.
Replaces the draft [idea-cinematic-format.md](idea-cinematic-format.md).

## As built

- **Studio does it all.** The build order said "pilot by hand first, app last"; the owner asked for the app now. Cards:
  Idea, Fact sheet, Shot sheet, Music and boards, Clips, Preview, Final Kit. Settings > Niches explains every niche.
- **The shot sheet is `ideas/<niche>/<slug>.shots.json`** (not `.shots.md`), checked by `scripts/cinematic/check-shots.mjs`.
  How to write one: `niches/cinematic/script-guide.md`.
- **Music:** `scripts/cinematic/edit_music.py` writes `art/videos/<slug>/music/edit-N.wav` and its `.json` (measures, drop,
  breath); there is no `beats.json`. Shot times come from the shot sheet, and the music is edited to them.
- **The cut:** `scripts/cinematic/assemble.py` (slideshow, preview in both frames, final). `renderer/src/` is untouched.
  The owner's picks (music, frame, where a shot starts in its clip) are in `art/videos/<slug>/cut.json`.
- **Pilot changes from section D:** shot 7 uses clip C6, because C2 can't show two different scenes; shot 11 leaves with
  a hard cut, so no two wipes follow each other; shots 5 and 14 share C5, framed on Arjuna's hands and bow, because in
  shot 14 the diadem is already gone; Karna also loses his head-gear and earrings (8.90.21) and has none after shot 15.
- **Not built:** an automatic check for still stretches inside a clip (J5). The owner judges those at gates 3 and 4.

## Context

The owner liked the Abhimanyu test reel (`experiments/cinematic-abhimanyu/abhimanyu-reel-v2.mp4`, 24 s): no narration,
war drums, fast cuts. What it lacked, in the owner's words: it was made from existing clips, and it was only about 25 s.
What worked best was the music.

This PRD sets up a niche made for that format from the start: every shot is planned for it, about 45 s, with the
picture cut to the music.

**What this does not promise.** The Mahabharata shorts are at 32-63 views on YouTube (2026-12-26) and we have no
watch-time data, so we don't know why. This format is a test with a stop rule (section K), not a known fix.

## The short version

| Question | Answer |
|---|---|
| Length | **44 s** (22 bars of music at 120 bpm) |
| Story scenes | **7** |
| Shots on screen | **26**, about 1.7 s each |
| Clips to generate | **18** clips of 5 s (some give two shots), plus about 4 remakes |
| Words | No narration. **5 text cards**, 3-6 words each |
| Shape | **9:16 recommended.** Of the two you named, 1:1, not 16:9 (section B) |
| Cost | About **900 OpenArt credits** a video at 720p, under the 1,200 cap, plus ElevenLabs music |
| First video | **Karna vs Arjuna**, planned shot by shot in section D |

## A. The niche

| # | Requirement |
|---|---|
| A1 | Name: `cinematic`, made through `/new-niche cinematic`. Any mythology; Mahabharata battles first. |
| A2 | New config value `format.style: "cinematic"`. Every new behaviour hangs on it, so the other niches and all existing videos stay as they are. |
| A3 | One video = **one fight or one deed**, never a whole life story. It must be understood with the sound off and without knowing the epic. |
| A4 | Look: our painted 2D epic style in bronze and gold, with stronger rim light, more dust and lower camera angles. Lettering: Cinzel, heavy weight. |
| A5 | Facts first, as everywhere: every shot names its verse. What the text doesn't say is marked "a design choice". No blood, no open wounds, no severed head on screen. |
| A6 | Kept from v3.x: fact sheet, five gates, character sheets, wardrobe library, battle dress, budget cap, upload kit. Dropped: narration, captions, the word-for-word script, camera-led 15 s takes and soft joins. |
| A7 | This niche reverses two house rules on purpose: hard cuts are **on**, and the characters fight at full speed. |

## B. Shape of the picture

The same picture on a phone screen:

![Four shapes on a phone](../experiments/cinematic-abhimanyu/aspect-comparison.png)

| Shape | Phone screen filled | YouTube | Verdict |
|---|---|---|---|
| **9:16** | 100% | Short | **Recommended.** Biggest picture; suits standing archers, tall banners and arrows falling from the sky |
| 3:4 | 75% | Short | A fair middle; Vivix can make it |
| **1:1** | 56% | Short | Workable, best as the framed square below |
| 16:9 | 32% | **Not a Short**: a normal video | No for these reels. Right for a long YouTube compilation later |

YouTube counts square or vertical videos up to 3 minutes as Shorts
([YouTube Help](https://support.google.com/youtube/answer/15424877?hl=en)).

| # | Requirement |
|---|---|
| B1 | **Master in 9:16** (1080x1920). A battle needs size, and 1:1 gives away almost half the screen. |
| B2 | **Every shot is square-safe:** faces, hands, weapons and the action stay inside the middle square, with only sky, dust and ground above and below. One set of clips can then make both versions at no extra credits. |
| B3 | **Framed square:** the 1:1 picture in the middle of a 9:16 frame, the title above, the text card below, on our dark bronze background. It gives the film look of 1:1 without empty black bars. |
| B4 | The pilot renders 9:16 and the framed square. The owner picks one at gate 4 by watching both on a phone. The pick becomes the niche's setting (`format.frame`: `full` or `square-framed`). |
| B5 | Only one version is posted; the same video isn't posted twice. |

## C. Structure of a 44 s reel

At 120 bpm one beat is 0.5 s and one bar is 2 s. Every cut lands on a beat.

| Part | Time | Music | Picture | Shot length |
|---|---|---|---|---|
| 1. Hook | 0-4 s | One huge hit, then a drone and a heartbeat drum | The most dangerous moment, frozen just before it happens | 2 s |
| 2. Build | 4-12 s | Drums enter and speed up; half a second of silence at the end | Two sides clash, cuts get shorter | 2 s down to 1 s |
| 3. **Drop** | 12-20 s | Full power | The hook's moment is released | 1-2 s |
| 4. Turn | 20-28 s | Still full, melody on top | The fight swings the other way | 1.5-2.5 s |
| 5. Breath | 28-34 s | Drums stop; one high string note | The human moment, almost still | 2 s |
| 6. Second build | 34-40 s | Drums return, rising | The last weapon is drawn | 2 s down to 1 s |
| 7. **Climax and end** | 40-44 s | The biggest hit, then it rings out | The blow as light, then a last image that matches the first | 1-2 s |

| # | Requirement |
|---|---|
| C1 | 40-48 s allowed; 44 s is the target. |
| C2 | 6-8 scenes, 22-28 shots, at most 19 planned clips (18 until 2026-12-28, when the pilot got a clip for the death). |
| C3 | The first frame already shows the threat and carries the first text card. No title screen, no slow opening. |
| C4 | One breath of 4-6 s with no drums. Without it the climax has nothing to rise from. |
| C5 | The last image matches the first in shape and light, so the replay feels continuous. |

## D. Pilot scene plan: Karna vs Arjuna

Source: Mahabharata, Karna Parva 8.90-8.91, Ganguli's translation, in our `sources/` library. The existing fact sheet
(`ideas/mahabharata/karna-forgets.sources.md`) covers the wheel and the death; the snake arrow, the diadem and the
armour must be added at `/research`.

**Why this fight:** it has a clear reversal (Karna is winning, then the earth takes the wheel), a bow duel can be shown
without a blow landing, and we already have sheets for Karna, Arjuna and Krishna.

**The story in one line:** Karna's one great arrow misses by a hand's breadth, and then the earth itself turns against
him.

| Shot | Time | What we see | Verse | Clip | Cut into the next shot |
|---|---|---|---|---|---|
| **Scene 1: The aim** | | | | | |
| 1 | 0-2 | Karna at full draw, the string at his ear, a blazing snake-mouthed arrow aimed past the camera, the sun behind its tip. **Card 1** | 8.90.7 | C1 | Focus slides along the arrow |
| 2 | 2-4 | Over the arrowhead: Arjuna, tiny and sharp, on his chariot with the white horses | 8.90.7, 8.90.9 | C2 | Hard cut on the hit |
| **Scene 2: The storm of arrows** | | | | | |
| 3 | 4-6 | Wide and low: two war chariots race at each other through dust | 8.90.3 | C3 | Dust wipe |
| 4 | 6-7.5 | Karna shoots again and again, too fast to count | 8.90.3 | C4 | Whip pan right |
| 5 | 7.5-9 | Arjuna answers, same speed, facing the other way | 8.90.3 | C5 | Whip pan ends here |
| 6 | 9-11 | Arrows close over the sky like a net; daylight goes out | 8.90.2-3 | C6 | Darkness covers the frame |
| 7 | 11-12 | In the dark, the two look at each other. Silence for the last half second | 8.90.6 | C2 | Black breath |
| **Scene 3: The snake arrow (the drop)** | | | | | |
| 8 | 12-13 | **DROP:** Karna releases | 8.90.8 | C1 | Flash |
| 9 | 13-14.5 | Riding with the arrow as it burns a line across the sky | 8.90.9 | C7 | Through the arrow |
| 10 | 14.5-16.5 | Krishna presses the chariot down with his feet; it sinks and the white horses kneel | 8.90.9-10 | C8 | Speed ramp into the impact |
| 11 | 16.5-18 | The arrow strikes only the diadem: gold and gems burst like a falling sun | 8.90.11-13 | C9 | Gold fills the frame |
| 12 | 18-20 | Arjuna, bareheaded and unmoved, binds his hair with a white cloth. **Card 2** | 8.90.14 | C10 | White cloth wipes the frame |
| **Scene 4: Arjuna answers** | | | | | |
| 13 | 20-22.5 | The snake flies back on its own; six arrows cut it out of the sky | 8.90.17-19 | C11 | Match cut: falling snake to flying arrows |
| 14 | 22.5-24 | Arjuna shoots volley after volley | 8.90.21 | C5 | Hard cut on the beat |
| 15 | 24-26 | Karna's armour breaks away in bright pieces | 8.90.21 | C12 | Punch-in on the beat |
| 16 | 26-28 | Karna sways, his grip loosens, the bow leaves his hand | 8.90.23 | C12 | Music cuts out |
| **Scene 5: The wheel (the breath)** | | | | | |
| 17 | 28-30 | Silence. The earth slowly swallows the left wheel. **Card 3** | 8.90.27 | C13 | Slow push, plain cut |
| 18 | 30-32 | Karna leaps down and heaves at the wheel with both arms | 8.90.33 | C14 | Plain cut |
| 19 | 32-34 | His face: tears of rage. **Card 4** | 8.90.34 | C15 | Heartbeat drum begins |
| **Scene 6: The last arrow** | | | | | |
| 20 | 34-36 | Arjuna draws the Anjalika, bright as the sun | 8.91.11-13 | C16 | Match cut: bright arrow to bright standard |
| 21 | 36-37.5 | Karna's standard is cut and falls | 8.91.9-10 | C17 | The falling cloth wipes the frame |
| 22 | 37.5-39 | Karna, hands still on the wheel, looks up | 8.91.8-9 | C14 | Hard cut |
| 23 | 39-40 | Arjuna releases | 8.91.14-15 | C16 | Flash |
| **Scene 7: The light (the climax)** | | | | | |
| 24 | 40-41 | **CLIMAX HIT:** light blazes in every direction. Nothing else is shown | 8.91.15 | C18 | White fades into sky |
| 25 | 41-43 | A light rises from the field and enters the sun. **Card 5** | 8.91.17 | C18 | Continuous |
| 26 | 43-44 | The sun alone. It sits where the arrow tip was in shot 1 | 8.91.17 | C18 | Loops to shot 1 |

**Text cards**

| Card | Shot | Text | Where it comes from |
|---|---|---|---|
| 1 | 1 | KARNA NEVER AIMS TWICE | His own words, modernised: "Karna never aimeth an arrow twice" (8.90.8) |
| 2 | 12 | IT TOOK ONLY THE CROWN | "took away his diadem only" (8.90.15) |
| 3 | 17 | THEN THE EARTH TOOK HIS WHEEL | 8.90.27 |
| 4 | 19 | "WAIT FOR A MOMENT" | Quoted from 8.90.34 |
| 5 | 25 | HIS LIGHT ENTERED THE SUN | 8.91.17 |

**What the plan changes or leaves out (please check at gate 1)**

- **Order:** shots 1-2 come before the storm on screen but after it in the text. It is a flash-forward, and the drop
  pays it off.
- **The wheel:** Karna goes to it more than once in the text (8.90.33, 8.91.6, 8.91.8). The reel shows it once.
- **Order of the end:** the text has the standard cut (8.91.9-10) and then the Anjalika drawn (8.91.11). The reel shows
  the Anjalika first, so its glow can cut to the standard.
- **Left out:** Krishna's answer listing Karna's wrongs (8.91.1-4), Karna's shaft that makes Arjuna drop his bow
  (8.91.8), and Arjuna holding back when Karna is helpless (8.90.23-24). Without Krishna's answer, Karna looks more
  innocent than the text makes him. The caption must say so in a line.
- **The death** is light only. The text is explicit (8.91.15-16); we leave it out and don't change it.
- **Clothes follow the verses:** Karna has armour in shots 1-15 and none after. Arjuna has the diadem until shot 11 and
  a white cloth after. The text still calls him "diadem-decked" later, which we read as a set title.
- **Standards:** Karna's bears an elephant's rope (8.91.9). Our older paintings show an elephant and a sun, so they can't
  be reused as they are. Arjuna is "ape-bannered".
- **Design choices:** the snake arrow's exact look, the armour's look, and Karna's driver Shalya, who has no sheet and is
  kept small or out of frame.

**Next videos, if the pilot passes** (each needs its own fact sheet first): Abhimanyu remade in full, Ghatotkacha's last
night, Hanuman's leap to Lanka, Samudra Manthan.

## E. The shot sheet (replaces the script)

| # | Requirement |
|---|---|
| E1 | File: `ideas/cinematic/<slug>.shots.md`, written only from the fact sheet. It holds the story in one line, the table in section D's form, the cards, and the "changes and left out" list. |
| E2 | Cards: 4-6 per video, 3-6 words, one idea, at least 1.5 s on screen, never over a face. Two cards never follow each other in neighbouring shots. |
| E3 | Words in quotation marks must match the source exactly. Anything reworded has no quotation marks. |
| E4 | A name label (KARNA, ARJUNA) may sit small under the figure where they first appear, under the existing label rules. |
| E5 | The Instagram caption and the YouTube description tell the story behind the title question and answer it from the verses, in about 150-170 words, with the sources; never the rap restated, what was left out, or the comment question (pinned comment only) (owner, 2026-12-29). |

## F. Music

**The music is made first, and the picture is cut to it.** ElevenLabs doesn't follow instructions timed to the second,
so we don't ask for "drop at 12 s". We ask for the shape, measure what comes back, and edit it into place.

| Step | What happens |
|---|---|
| F1 | Generate **one 60 s take** with `eleven_music_v2_5`, instrumental, using the prompt below. Another take only when the owner asks (owner, 2026-12-28; two before). |
| F2 | Measure each take: tempo, beats, loudness per beat, quiet stretches, the biggest jump (the drop) and the last hit. |
| F3 | Lay **one unbroken stretch** of the take on the timeline, its own drop exactly on the drop shot. The music is never cut up, reordered or repeated (owner, 2026-12-27: the first edits jumped and repeated). |
| F4 | If no take has a clear drop **and** a clear breath, make one more. Never fake a drop by raising the volume. |
| F5 | Write `storyboards/<slug>.beats.json`: beat times, part start times, drop, breath, climax. Shot times are read from this file. |
| F6 | The owner hears the edited version at gate 2 and picks it, or asks for another take. |

What makes the drop land: the last half second before it is **silent**, the bars before it get denser rather than
louder, and the picture holds almost still just before it bursts.

**Base prompt** (rewritten 2026-12-27: one continuous build into one drop):

> Epic orchestral trailer score with Indian war drums, purely instrumental, no vocals, exactly 120 bpm, tragic and
> heroic, dark minor raga. One continuous through-composed piece with extreme dynamics that never loops or repeats a
> section. It starts very quiet and sparse: a low tanpura drone, a soft heartbeat drum and a lone distant shehnai. The
> tension rises without a break as dhol and nagara enter one by one, strings climb higher and the rhythm gets denser
> and faster, up to a one-beat silence. Then a massive drop: thundering drums, heavy low brass, racing staccato
> strings and the shehnai theme at full power, by far the loudest part, driving on to one final huge drum hit that
> rings out. Raw, modern film score, wide dynamic range, no guitar, no synth pop, no dance beat.

Each video changes the lead instrument and the mood, so the reels don't all sound the same.

**Sound effects** come only from our ElevenLabs library: bow release, arrow whoosh, metal burst, wood creak, horses. At
most one main effect per cut, placed on the beat. During the breath, only the creak of the wheel and wind.

**Rap versions** (owner, 2026-12-28): a track with vocals is `music/rap-N.wav` plus `rap-N.json`, whose `timeline` holds
its own shot times and the stretch of each clip it plays (about 1-2.5x), and whose `words` time every word. A rap has no
text cards (owner, 2026-12-28): its words are captions at the bottom, the one being rapped highlighted, in the look of the
narration captions; `scripts/cinematic/rap_words.py <slug> rap-N` times them (the words come from the lyrics file, a line
not rapped gets none). An old `card` in a timeline is ignored. Raps are listed
under the instrumental edits; the slideshow, preview and final follow the timeline of the one picked. The drop and
breath checks and "Move a shot inside its clip" are for instrumentals only. Raps are made in a chat for now.

## G. Transitions, and how to make each one

Most cuts are **plain cuts on the beat**. Showy transitions are for the moments that matter: about 8-10 in 26 shots.

| Transition | What the viewer sees | How we make it | Use it for |
|---|---|---|---|
| **Cut on the beat** | A clean change on a drum hit | Code. Cut both clips while the camera is still moving | Default |
| **Match cut** | A shape or light stays put while the scene changes | Plan both panels with the object at the same place and size; plain cut | Weapon to weapon, sun to arrow |
| **Whip pan** | The camera whips sideways and lands elsewhere | Code: slide plus sideways blur, 4-5 frames each side, same direction | Between two fighters |
| **Dust or cloth wipe** | Something sweeps across and reveals the next shot | In the prompt: "in the last second dust fills the whole frame". The next clip opens in the same dust. Cut when the frame is full | Charges, banners |
| **Through the object** | The camera flies into an arrow or fire and out into the next place | One Vivix `image2video` clip with a start frame **and** an end frame | Once or twice a video |
| **Speed ramp** | Slow, then a sudden rush into the hit | Code: 0.5x, then 2x over the last 6-8 frames. Generate the action a little slow | Just before an impact |
| **Impact** | Flash, small shake, quick zoom | Code: 1-2 white frames, 6-frame shake, 8% punch-in | Drop, climax, at most 2 others |
| **Black breath** | Half a second of dark and silence | Code | Once, before the drop |
| **Light bloom** | White fills the frame and becomes sky | Code, or a clip prompted to end in white | The climax |

| # | Rule |
|---|---|
| G1 | The same showy transition is never used twice in a row. |
| G2 | **Cut while moving.** Vivix clips start slowly (about 1 s) and settle at the end. Use only the moving middle, about 1-4 s of a 5 s clip. |
| G3 | Keep the direction: Karna always shoots left to right and Arjuna right to left, so viewers never lose who is who. |
| G4 | Alternate the size: wide, close, detail. Two similar framings in a row look like a mistake. |
| G5 | During the breath: plain cuts only. |

## H. Pictures and clips

| Step | What happens |
|---|---|
| H1 | **Sheets:** use the ones we have. New items (snake arrow, Anjalika, Karna's standard) go on one combined sheet. |
| H2 | **Boards:** three sheets of six panels, one panel per clip. The panels are the start frames and references, so 18 separate paintings aren't needed. |
| H3 | **Clips:** 5 s, Vivix W1, 720p. Big action with a known character uses `element2video` with the character as reference. Details and "through the object" shots use `image2video` from the panel. |
| H4 | **Remakes:** budget for 4. Only the bad clip is remade. |

**Prompt rules learned from the four test shots**

- Crop each reference to only the figures wanted. Vivix copied an extra person from a wider reference.
- Describe Indian shields, clothes and armour, and exclude European ones by name. It drew European shields otherwise.
- Say that hands stay on the object. A wheel floated free of the hands for almost a second.
- Repeat the horses' colour and the driver's description in every prompt, or they change between clips.
- One action per clip, starting at once: "already moving in the first frame".

**Cost per video**

| Item | Credits |
|---|---|
| One combined sheet, plus one spare | 40 |
| 3 boards of 6 panels (about 31 each) | 93 |
| 10 `element2video` clips x 40 | 400 |
| 8 `image2video` clips x 25 | 200 |
| 4 remakes x 40 | 160 |
| **Total** | **893** (cap 1,200) |

- At 1080p the 18 clips alone cost 1,050 (65 and 50 each), which breaks the cap. Stay at 720p, as in the test reel.
- **Music:** about 450 ElevenLabs credits per 60 s take at the rate we were charged last time (285 for 38 s), so about
  900 for two. The estimate tool shows more, about 825 a take.
- Prices were checked on 2026-12-26; check again before spending.

## I. The five gates

| Gate | In this niche | What the owner looks at |
|---|---|---|
| 1. Script | **Shot sheet** | The story, the shots, the cards, what was changed or left out |
| 2. Scenes | **Boards and music** | All 18 panels in order; the music tracks to pick from; a rough slideshow of the panels cut to the music |
| 3. Clips | Clips | All clips in one grid; a bad one is remade |
| 4. Preview | Preview | 9:16 for every video; the framed square too for the pilot |
| 5. Kit | Upload kit | Title, caption with the full story, cover, comment question |

The slideshow at gate 2 matters most: it shows whether the story and the rhythm work **before** the 600 credits of
clips are spent.

## J. Pipeline changes needed

All behind `format.style: "cinematic"`. None is built; `renderer/src/`, `scripts/` and `schema/` change only after
approval.

| # | Change |
|---|---|
| J1 | Schema: the new style, `format.frame`, `format.bpm`, and shot, clip and card limits. |
| J2 | A shot-sheet check: every shot has a verse or "design choice", times add up and sit on beats, card rules, clip count, showy transitions not repeated. |
| J3 | A music step: measure, cut and lay out the takes, write `beats.json`. Grows out of the test reel's scripts. |
| J4 | An assembler: shots, trims, transitions, cards, effects, both frames. The pilot uses a cleaned-up `experiments/cinematic-abhimanyu/make_cut.py`; it moves into the renderer only if the niche continues. |
| J5 | Checks: every cut on its beat, no still stretch over 0.5 s outside the breath, no black frames except the planned one, loudness. |
| J6 | Studio: no voice, names or caption steps; gate 1 shows the shot sheet, gate 2 the boards, music and slideshow. |

## K. Measuring it, and when to stop

| # | Requirement |
|---|---|
| K1 | Make **4 videos** before judging: one video says little at our view counts. |
| K2 | On day 7, log views, average percentage viewed, likes, shares and saves from YouTube Studio and Instagram Insights. |
| K3 | Log the same numbers for the last 4 narrated Mahabharata videos **now**. Without them there is nothing to compare with. |
| K4 | **Continue** if the median of the 4 beats the narrated median on average percentage viewed **and** on shares or views. |
| K5 | **Change** if people stay but views don't move: work on the hook, cover and title. |
| K6 | **Stop** if average percentage viewed is no better than the narrated videos. |

## Build order

1. **Pilot, by hand in chat, no pipeline change:** fact sheet, shot sheet (gate 1), music and boards (gate 2), clips
   (gate 3), previews (gate 4), kit (gate 5).
2. Before the first upload, confirm that our ElevenLabs plan allows commercial use of the music.
3. If the owner likes the pilot at gate 4: `/new-niche cinematic`, then J1-J3 and J5.
4. After 2 videos: J6. After 4 videos and a "continue": J4 in the renderer.

Building the app part last means that a "stop" costs four videos, not a rebuilt Studio.

## Verification

- The pilot is 44 s (within a frame), every cut within one frame of its beat, the drop at 12 s and the climax at 40 s.
- Someone who doesn't know the story watches it with the sound off and can say who lost and why.
- Every shot and card traces to its verse.
- Spend is in `docs/credits-ledger.json` and under 1,200.
- An existing narrated storyboard still passes its checks after each change in section J.

## Decisions for the owner

| # | Decision | Recommendation |
|---|---|---|
| 1 | Shape | Master in 9:16, square-safe; compare with the framed 1:1 at gate 4 |
| 2 | Pilot | Karna vs Arjuna |
| 3 | Order of work | Pilot by hand first, then build the niche |
| 4 | Karna's side | Leave Krishna's answer out of the video and put it in the caption |

## L. Rap as the default (owner, 2026-12-28)

**Built 2026-12-28** (owner: "make the pipeline changes based on the above suggestions"). Where it differs from sections B-J,
this section wins for rap reels; those sections still hold for an instrumental.

How it works: a shot sheet with `"track": "rap"` holds the lyrics, and each shot names its `line` instead of a time
(`niches/cinematic/script-guide.md`; example `rap-example.shots.json`). **Make the rap** sends the style's prompt
(`rap-styles.json`), the beat first and then the rap on it with the approved lyrics (L17); `scripts/cinematic/rap_take.py` checks every line, adds the build-up, shortens
long gaps by whole bars, ends on a hit and times the shots. Changed shots are re-timed for free; changed lyrics need a new
take. Karna vs Arjuna keeps its older sheet and its raps.

| # | Change |
|---|---|
| L1 | Rap is the default; an instrumental stays an option for quiet stories. Default style: `epic`, as in the dice game's rap-6 (owner, 2026-12-29); `indian`, as in rap-5, and `war`, as in rap-4, can be picked (`niches/cinematic/rap-style.md`). |
| L2 | The shot sheet holds the lyrics, each line tied to its verse; gate 1 approves both. 16-18 rhyming lines: threat, fight, reversal, fall, last image. |
| L3 | A 4-beat build-up (2 s) of four half-second action shots, then the rap. |
| L4 | A **Make the rap** button: **one take** (owner, 2026-12-28), another only when the owner asks. `takes` in the config is 1, for instrumentals too. |
| L5 | Every take is checked against the lyrics. Missing lines are reported with the price of a separate ending, which is joined on. |
| L6 | The song comes before the pictures: words are timed on each recording before joining, then the shot times are built from them. Each line shows what it says. |
| L7 | Most of each clip is used, at up to about 2.5x. |
| L8 | The shot sheet fails without a clip for the outcome. A violent blow is hidden in light, never skipped. |
| L9 | Every change of clothes or armour happens on screen, in its own clip. |
| L10 | No text cards: lyrics at the bottom, white with a dark outline, each word bright red as it is rapped (owner, 2026-12-28; `format.cinematic.rap.text`) (a rap sheet with cards is refused). |
| L11 | Before clips are paid for: check hands on the boards, and list what each person holds, wears and drops, against the text. |
| L12 | Check the direction of movement in every clip; a free **Reverse** button. |
| L13 | After two timeouts with a start and end frame, use the reference method. |
| L14 | Length 38-44 s; full screen only, no framed square. |
| L16 | Descriptions (owner, 2026-12-29): the same 120-200 word story on YouTube and Instagram, answering the title question from the verses; no comment question, nothing about what was left out. Format: `niches/cinematic/niche.md` "Descriptions"; checked by `check_kit.mjs` (`publish.story`). |
| L17 | **Beat first** (owner, 2026-12-29): **Make the rap** makes an instrumental, checks its tempo (`beat_check.py`), then makes the rap with that beat as its audio input, the lyrics under one single note. Files `beat-N.mp3` and `rap-N`; about 615 credits for both. The rap file has the music mixed in. The Rap panel plays each beat and names the raps made on it. |
| L18 | **ElevenLabs cap** (Muse review, 2026-12-29): 1,500 credits a reel for beats, raps, endings, prologue and tests together (`format.cinematic.rap.elevenBudget`), refused like the OpenArt cap: the ledger's spend plus the run's estimate. Tests made in a chat count only when they are in `docs/credits-ledger.json` under the video's slug. Reels started before it are exempt. |
| L19 | **Hook gate** (Muse review, 2026-12-29): gate 1 stops when line 1 does not name the main character, when neither of the first two lines has a bodily consequence (a word list, `hookFlags`) or the chorus answer, or when `screenHook` is missing or over 6 words. Flags, not errors: **Force approve** passes them. |
| L20 | **Chant** (Muse review, 2026-12-29; untested): a fourth rap style, only for a sheet with `"style": "chant"`: a female lead in Hinglish with a crowd that answers. The sheet gets a `chorus` section (anywhere, lines may repeat there only) and a `speaker` for each line; what the crowd says goes to ElevenLabs in round brackets. Captions are timed on the beat grid, a line every four beats, not by Whisper (`base.en` knows only English), so Studio cannot tell whether a line is missing: the owner listens. `rap_take.py ... --shift N` moves the captions by N beats when the rapper starts late. No separate ending. Pictures (owner, 2026-12-29): a chorus line with two shots cuts on the crowd's answer, a verse line on its commas (else on the beat); a shot's `fx` freezes its first `freezeFrames` frames while it zooms in 12%, and shows `text`, the answer, big in Yatra One exactly while it is chanted, in place of its caption; verse captions are smaller (`captionSize` in `rap-styles.json`). |
| L21 | **Keep as painting** (owner, 2026-12-29): on the Clips card a clip can stay its approved painting, shown with a camera push (8% a second), so only the shots that need movement cost credits. The choice is `stills` in `art/videos/<slug>/cut.json`, never in the shot sheet, so gates 1 and 2 stay approved; changing it after gate 3 clears gates 3 and 4. A clip marked this way is never submitted; "Make it a clip" undoes it. |
| L22 | **Edit one scene** (owner, 2026-12-29): each picture under Boards has an edit icon. It opens a box for what should change, with **Edit in code (free)** (`ui/tools/local_edit.py`) and **Remake the scene** (one OpenArt picture from the current one, about 30 credits, `cinematic_tool.mjs save-panel`). The new version is `panels/C4-v2.png`; the old one stays. Gate 2 is approved again, the slideshow is remade by itself, and a clip made from the older picture is marked on the Clips card; it is remade only on the owner's click. |
| L15 | An optional spoken prologue (owner, 2026-12-28): one or two sentences by the niche's narrator over a low drone and distant drums, before the rap. The rap's build-up starts under its last words (`format.cinematic.rap.prologue.overlapSec`, 1.5 s, moved to the next beat) and is held down until the voice ends. Its words, verses and picture are `prologue` in the shot sheet, approved at gate 1; the recording is a separate ElevenLabs take, so changing it never touches the rap. It adds about 5 s; the whole reel stays under 48 s. |

New order: fact sheet; shot sheet and lyrics (gate 1); one rap take, its check and the shot times; boards, the rap and a
slideshow (gate 2); clips (gate 3); preview (gate 4); kit (gate 5).

**On hold until the reviews of the first upload are in:** Hinglish lyrics (the Indian voice in English is the default now), except the chant
test (L20).
