# Art notes: ragnarok (gods-doomsday, v3.0, one take)

## Budget estimate (cap 1,200 credits, `format.budgetCredits`)
Prices: Studio's `COST` (sheet 20, painting 24 / 38, clip 70); sheet price checked with `openart_model_cost`
(GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20). Clip prices with an end frame are NOT quoted yet
(the one-take rule asks for an `openart_model_cost` quote before the first clip spend).

| Item | Count | Credits |
|---|---|---|
| Character sheets: fenris-wolf, surt, odin (this run) | 3 x 20 | 60 |
| Thor: sheet + wardrobe exist (sleipnir video); all five `wear` items exist | 0 | 0 |
| Paintings 1-9 (each has 0 or 1 sheet/kit reference; 0-figure paintings counted at 24 too) | 9 x 24 | 216 |
| Transition clips: 5 s for 1, 3, 4, 5, 6; 10 s likely for 2, 7, 8, 9 (scenes 10.9-12.7 s), est. 140 each | 5 x 70 + 4 x 140 | 910 |
| Already in the ledger for ragnarok (OpenArt) | | 0 |
| **Total estimate** | | **1,186** |

Under the cap, but only by 14. No trims made. If the end-frame clip quote comes in above 70 / 140, the trim
order (one-take) is: 10 s clips down to 5 s where the run allows (0.5x-1.2x), then drop the loop clip only.

This run (owner's pick on the Art card): sheets for fenris-wolf, surt, odin only. 60 credits, matching the
owner's confirmed estimate of about 60.

## Beats table (from `storyboards/ragnarok.storyboard.json`)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-wolves | hook | two unnamed wolves swallow sun and moon, stars falling, ridge shaking | none (wolves described in full) | | |
| 2-fetters | fetters | Fenris-wolf loose on a shattered hill, broken chain, sea floods in, Midgard-serpent rears | Fenris-wolf | | fenris-wolf (this run) |
| 3-jaws | jaws | wolf's jaws from earth to heaven, fire from eyes and nostrils | Fenris-wolf | | fenris-wolf (this run) |
| 4-surt | heaven | heaven split, Surt rides out in fire, sword brighter than the sun | Surt | | surt (this run) |
| 5-vigrid | vigrid | Loki leads frost-giants and Hel's people; Odin rides first, golden helmet, Gungner | Odin | | odin (this run) |
| 6-thor | thor | serpent dead on the shore, Thor nine paces on, sinking; Loki and Heimdal fall | Thor | tunic-dark-red, belt-megingjord, mjolnir, gauntlet-iron-1, gauntlet-iron-2 | thor (exists) + wardrobe (exists) |
| 7-vidar | vidar | Vidar tears the wolf's jaws apart, gleam of Odin's helmet, Gungner in the ash | Fenris-wolf | | fenris-wolf (this run); Vidar described in full |
| 8-fire | fire | Surt flings fire over the earth, black sun, earth sinking | Surt | | surt (this run) |
| 9-green | green | green earth risen, Lif and Lifthraser step out of the grove at dawn | none (described in full) | | |

Characters: main character the Fenris-wolf (paintings 2, 3, 7); recurring Surt (4, 8); one-painting figures with a
sheet Odin (5, sheet asked for by the owner) and Thor (6, existing). Described in full, no sheet: the two
sun/moon wolves, the Midgard-serpent, Loki, the frost-giants and Hel's people, Heimdal, Vidar, the sons of
Muspel, Lif and Lifthraser.

## Research (fact sheet `ideas/gods-doomsday/ragnarok.sources.md`, Characters)
- **Fenris-wolf**: breaks loose; jaws from earth to heaven, fire from eyes and nostrils; swallows Odin; killed by
  Vidar [S1 1.16.6, 1.16.10]. Not stated: colour, fur, size in numbers (design choices).
- **Surt**: leader of the sons of Muspel, fire before and behind him, a sword brighter than the sun; burns the
  world [S1 1.16.7, 1.16.10]; the poem: "the sun of the battle-gods shone from his sword" [S2 1.52]. Not stated:
  face, body, size, clothes (design choices).
- **Odin**: rides first in a golden helmet and bright mail (byrnie), with his spear Gungner; swallowed by the wolf
  [S1 1.16.9-1.16.10]. Not stated in the fact sheet: face, age, beard, horse.
  - Flag: the Prose Edda elsewhere says Odin left one of his eyes as a pledge at Mimer's well
    (prose-edda-anderson 1.6.9-1.7.1, checked with `scripts/sources/search.mjs`). The plan's brief for
    5-vigrid paints him without an eye-patch because the fact sheet does not mention the eye, so the sheet
    follows the plan (two eyes, no patch). Say if you want the lost eye shown; it would be a sheet edit.

## Character sheets (this run)
All three: GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png, 20 credits each, template 1 (new 2026-12-12
layout: four full bodies + two face close-ups). Not neutral sheets: none of the three is dressed with `wear` in
the plan. OpenArt: Personal Project / folder `ragnarok`. Details per sheet in `art/characters/<name>/<name>-sheet.md`.

| Character | File | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| fenris-wolf | `art/characters/fenris-wolf/fenris-wolf-sheet-v1.png` | HiUNFFXYLus4HypWUQ5q | jAxuZdnBtT94VozgUo93 | 20 | all six views, one head/four legs, no chain; fur leans brown-grey, nostril flames faint |
| surt | `art/characters/surt/surt-sheet-v1.png` | Sde1mv1ZHx9Pjm5kSlMM | WChnq5Ze63YcV2Zoi2LM | 20 | all six views, sword in right hand throughout; flame beard reads a little like ginger hair |
| odin | `art/characters/odin/odin-sheet-v1.png` | exdkP3WP0zZr5U0KZXKW | YgsehcaFnpiz7pvbBXWX | 20 | all six views, golden helmet, bright mail, Gungner; two eyes (plan), mail lilac in the shadows |

Spent this run: 60 credits (balance 12,059 before). No wardrobes: no figure in this run is dressed with `wear`.

Open points for gate 2:
- Painting 1-hook-wolves plans its two unnamed wolves "ash-grey and black", the same as the Fenris-wolf sheet. A
  different fur for them (soot-black, bone-pale) would keep the hook from reading as the Fenris-wolf.
- Odin's lost eye (Prose Edda 1.6.9-1.7.1) is not shown, following the plan; say if you want it.
- Still to make for this video (not in this run, owner's choice): nothing else needs a sheet. Thor's sheet and the
  five wardrobe items in 6-thor's `wear` already exist (sleipnir video, still waiting for the owner's approval there).

## Scene paintings (2026-12-12, art run steps 5-7)
GPT Image 2.5 Flare, 9:16, 2k, medium, png. image2image with one reference (24 credits) for the paintings with a
plan figure; text2image (10 credits, quoted with `openart_model_cost`) for 1-hook-wolves and 9-green, which have no
plan figure, so no reference is needed. Estimate 7 x 24 + 2 x 10 = 188; owner's confirmed cap for the run 216.
OpenArt: Personal Project / `ragnarok`. STYLE block from `art/prompt-templates.md`, with its light sentence
changed to the niche's ash-and-ember palette (`niches/gods-doomsday/style-sheet.md`); 9-green says the palette softens
to dawn. The briefs were checked against prose-edda-anderson 1.16.5-1.16.10 (`scripts/sources/show.mjs`): they match.
Thor's prompt does not use his name ("a huge, broad red-bearded warrior", as `thor-sheet.md` advises).

Kit card: `kits/scene-6-thor-thor.png` (thor-sheet-v1 + tunic-dark-red, belt-megingjord, mjolnir, gauntlet-iron-1,
gauntlet-iron-2; 3,609,062 bytes), uploaded as upload `PzHYPp3PoDHasGj41Adq`.

| Painting | Mode / reference | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| scene-1-hook-wolves | text2image, none | Z5sNRsOY6lCTDK3YwyuR | Lm6WeeWo2hd0ftGR3OyK | 10 | Hit. Both wolves leaping across the sky, one head each; left jaws close on a large bone-white sun (upper centre, clear for the loop), right on the moon; orange star streaks; uprooted trees, flying boulders, a toppling peak. Wolves are soot-black, so they read apart from the ash-grey Fenris-wolf. Bottom fifth is black ridge. |
| scene-2-fetters | i2i, fenris-wolf sheet | tcp8GjinVr1kTiA6WOhb | KvmLK1fOHUeg39XtsWgA | 24 | Hit. Wolf on model, face-on, both burning eyes in the upper right (fire licks at the eyes); the Midgard-serpent rears from a black flood on the left, jaws open; broken glowing chain links at his paws and in the bottom fifth. Wolf reads life-size next to the serpent rather than vast, and his expression is a calm, slight smirk, not rage. |
| scene-3-jaws | i2i, fenris-wolf sheet | nEAObf1ObQHXk2URFoj9 | h6TMyYVakQeeEwylZU0e | 24 | Partial. Huge open mouth, lower jaw planted on cracked earth, fire from eye and nostrils, red-lit gap in the centre. But the head points straight up (reads as a howl), the upper jaw stays inside the frame instead of rising out of it into the cloud, only one eye shows, and the lower teeth reach into the bottom fifth. |
| scene-4-surt | i2i, surt sheet | X4KwnhVNAYlzlERera1X | Sc52r0KRiEnjzVazE0Vq | 24 | Hit. Surt on model (rock skin, molten cracks, flame beard, plate kilt), one head, two arms, riding a burning horse down out of a fiery rent; sword raised, blazing white-gold at the upper centre. Eight Muspel riders (asked 4-5). A glowing blade-like shard below the horse could read as a second sword. |
| scene-5-vigrid | i2i, odin sheet | SCbsMGFagCAwv2kHPfku | UoWKb9gCv1ktH9LQA8RQ | 24 | Hit. Odin on model (golden helmet, grey beard, ring mail, blue cloak, two eyes) galloping on a grey horse, Gungner levelled; Loki (dark hair, clean-shaven, black cloak) points the host on; pale ice-rimed frost-giants and grey hollow-eyed dead behind; a far wolf on the horizon. Loki rides a horse (the brief left this open). Odin's spear points left, across the frame, toward the far wolf. |
| scene-6-thor | i2i, Thor kit card | VSnV1EPVIExUeRqB9rAY | 0Pqi4LT5xlVagqQ7jjwC | 24 | Hit. Thor on model, dressed exactly from the card (dark-red tunic, plated belt, both gauntlets, hammer resting on the sand), kneeling, head bowed, venom dripping from his beard; dead serpent head with venom in the left foreground; Loki and Heimdal fighting in silhouette on the ridge; Odin and the wolf tiny on the horizon. The serpent's eye is open and fairly bright rather than dull; about seven footprints show, running toward the camera rather than from the serpent's head, and they fill the bottom fifth. |
| scene-7-vidar | i2i, fenris-wolf sheet | qJxIP6CkjGyeYf9jvpOi | 1kENEQGCB9DVmXPa0A4W | 24 | Hit. Vidar (ash-blond, clean-shaven, grey-blue tunic, dark vest) plants the strip-leather shoe on the lower jaw and hauls the upper jaw up; golden gleam deep in the throat; the spear lies flat in the ash in the bottom fifth. His hand grips the top of the muzzle rather than the teeth; the mouth reads open more than torn. |
| scene-8-fire | i2i, surt sheet | VWzk0UXhBMeTCA0uLF8e | gZ9mLMXQQqv7ApH7Dw5o | 24 | Hit, one flag. Surt from behind on a black crag flings a great arc of fire over hills and a burning village; black sun with an ember rim (upper right, not centre); falling stars; the black sea rising with steam. Flag: the village has church-like steeples, which suits a medieval Christian town more than the Norse world; the planned village was a design choice anyway. His lowered left hand holds an unclear dark object. |
| scene-9-green | text2image, none | F6cuyYWgp69poLgN51Dd | 8enQUBv4PdZw6aX6D7kY | 10 | Hit for the story, style drift. Green hill risen from the sea with water falling off its edges, dew in the grass, an eagle, a large pale sun at the upper centre (good for the loop); Lif and Lifthraser (a man and a woman, plain undyed wool, barefoot) step from the grove looking about. The look is softer and rounder than the house's planar carved-wood style, and the grove looks alive rather than singed. |

Spent: 184 credits by the account balance (11,999 before, 11,815 after); estimated 188. No repaints. No plan changes:
every painting shows its plan's scene. `scenes-contact.jpg` made.

## Clips (2026-12-13, art run step 8, one painting only: scene-1-hook-wolves)
Owner's run: the clip for painting 1 only. One take: PixVerse V6 image2video, 720p, 5 s, no audio, start frame
`resource:Lm6WeeWo2hd0ftGR3OyK` (scene-1-hook-wolves, no edits/ recipe, so the notes' resource is exact), end frame
`resource:KvmLK1fOHUeg39XtsWgA` (scene-2-fetters, the next painting). Quoted with `openart_model_cost` at these exact
settings: 70 credits (the same as a plain clip; matches the owner's confirmed estimate of about 70). OpenArt: Personal
Project / `ragnarok`. Scene runs 5.9 s, so the 5.04 s clip needs no 10 s version.
Lore flag: no object moves by itself in this beat; the trees and boulders move because the earth shakes [S1 1.16.5].
Nobody is dead or asleep.

### clip-scene-1-hook-wolves (end painting: scene-2-fetters)
History `wJxU3KACLUQ7JME3YVdq`, resource `6Whg5EGMks7hsUxQwFIV`, 70 credits. Prompt:

> The end of the world in Norse myth, as the old prophecy tells it: at the last battle of the gods, one wolf swallows the sun and the other swallows the moon, the stars are hurled from heaven, and the earth shakes so hard that trees are torn up by the roots. This is the very first moment of the doom, a prophecy of dread and awe. The two giant wolves are unnamed sky wolves, the size of mountains, each with one head and four legs.
>
> Motion, in order: First the large wolf at the upper left snaps its jaws shut on the bone-white sun; the sun's glow is chewed away and goes dark and the whole sky dims to ash and ember. Then the smaller wolf at the right closes its jaws on the pale moon, which goes dark too. Both wolves keep leaping through the sky, bodies twisting, fur streaming in the wind, forelegs reaching, ember eyes burning. Stars rain down as streaks of hot orange sparks. Below, the ridge shakes: the uprooted trees tumble end over end with their roots in the air, boulders and dust are thrown up, the far mountain topples and the dust drifts across the slope.
>
> Camera: it tips down from the wolves, following the falling stars. The star trails thin into long streaks of white sea-foam, the dark ground gives way to a black sea breaking in white surf over a stony shore, and the shot settles exactly on the second picture: a vast ash-grey wolf with burning orange eyes standing on a broken hill in the right half, a black sea wave rolling in from the left with the great green-black Midgard-serpent heaving up out of the foam, jaws open, and broken glowing chain links at the wolf's paws. The fallen chain links lie where they fell and do not move.
>
> Keep the painted, dark ash-and-ember style, bone-white light and molten orange highlights. No morphing of the wolves into other animals, no extra wolves, no people, no text.

Fetched with `fetch_clip.mjs` as `clips/clip-scene-1-hook-wolves.mp4` (5.04 s, 121 frames); frames in
`clips/clip-scene-1-hook-wolves-frames.jpg`.
Verdict: **Partial, recommend a redo.** The end lands exactly on painting 2 (wolf, serpent, chain links in place), and the
sea transition works. But the beat's own action is missing: the sun is never swallowed (at 1.3 s it still glows whole behind
the large wolf, which has turned to run past it with closed jaws) and the moon stays bright too. At about 2.5 s the large
wolf is a blurred dark mass seen from behind with a stray tail shape, and the wave that follows is a bright teal, much
lighter than the ash-and-ember paintings (style drift). No extra wolves or people.
A redo would be `-v2` (70 credits). **Not made in this run:** it would take the run to 140 credits, over the owner's
confirmed 70. Suggested change for a redo: split the beat so the jaws closing on the sun happens in the first 1.5 s
with the sun's disc shrinking to a dark ring, and ask for "dark, near-black sea with white foam" instead of "black sea".
- 2026-12-13 clip clip-scene-1-hook-wolves: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/e388a42e-6d59-4179-8123-36c524459006_seed1868892108_1797186864805_400d7cbc.mp4 — 5.042s, 121 frames, 8.6 MB

## Clips (2026-12-13, art run step 8, one painting only: scene-2-fetters)
Owner's run: the clip for painting 2 only. One take: PixVerse V6 (`pixverseV6`) image2video, 720p, 5 s, no audio, start
frame `resource:KvmLK1fOHUeg39XtsWgA` (scene-2-fetters; no edits/ recipe, so the notes' resource is exact), end frame
`resource:h6TMyYVakQeeEwylZU0e` (scene-3-jaws, the next painting). Quoted with `openart_model_cost` at these settings:
70 credits (a 10 s version quotes 140, over the owner's confirmed ~70, so it was not made). OpenArt: Personal Project / `ragnarok`.
**Length flag:** the scene runs 10.9 s and the clip is 5.04 s, so the renderer would play it at 0.46x, just under the
one-take range of 0.5x-1.2x. Either accept it (it gets a `tail`), or make a 10 s version (140 credits, own run).
Lore flag: no object moves by itself in this beat. The chain lies where it fell (the link drops, then stays); the
boulder stays put; the sea and the serpent move because the text says they do [S1 1.16.5]. Nobody is dead or asleep.

### clip-scene-2-fetters (end painting: scene-3-jaws)
History `0DT6VyIa6LHbdA8MR2gC`, resource `m4mPXdDXl5Ob8o3T1x2x`, 70 credits. Prompt:

> The end of the world in Norse myth, as the old prophecy tells it: at the last battle of the gods every bond and fetter snaps, and the Fenris-wolf, the great wolf the gods chained, breaks loose. The sea rushes over the land as the Midgard-serpent writhes in giant rage. This is the moment of the breaking free, a prophecy of dread and awe: the wolf is not rushing, he is rising, calm and terrible, and the serpent thrashes in fury. The picture has exactly one vast ash-grey wolf with one head and four legs, and one vast green-black serpent.
>
> Motion, in order: First the thick iron chain hanging from the split boulder at the wolf's front paws gives way: its last glowing link snaps and drops onto the ground. The fallen chain and its broken links then lie exactly where they fell, in the mud and surf at the bottom of the frame, and do not move, slide or lift again. The split boulder stays where it is. Then the Fenris-wolf rises up on the shattered hill, his body lifting and his shoulders rolling, his lowered head turning to face the camera, the ember-orange eyes flaring and fire flashing from them, fur streaming in the wind. At the same time the dark sea pours over the land from the left, white foam surging across the fields and splintered timber, and the Midgard-serpent heaves up out of the waves, coils twisting and glistening, its head thrashing back with jaw open, spray flying off it. Ash and sparks blow across the hill.
>
> Camera: a slow, then fast push toward the wolf, straight into his burning eye at the upper right of the frame. The orange eye fills the screen, its fire swallows the picture, and the eye opens out into the wolf's gaping jaws seen from the ground, exactly the second picture: a single enormous ash-grey wolf head in three-quarter profile, the lower jaw with its teeth planted on cracked earth, the upper jaw rising out of the top of the frame into black storm cloud, a dark red-lit mouth in the centre, fire from both eyes and nostrils, embers dripping from the teeth. The shot arrives exactly on that picture and holds. Keep the lower fifth of the frame calm.
>
> Keep the painted, dark ash-and-ember style, bone-white spray and molten orange highlights. The sea is dark, near-black, with white foam, not bright blue or teal. No morphing of the wolf into other animals, no second wolf, no people, no ship, no text.

Fetched with `fetch_clip.mjs` as `clips/clip-scene-2-fetters.mp4` (5.04 s, 121 frames); frames in
`clips/clip-scene-2-fetters-frames.jpg`. Spent: 70 credits (balance 11,745 before, 11,675 after).
Verdict: **Good, with two flags; acceptable for gate 3.** It starts exactly on painting 2 and ends exactly on painting 3
(open jaws, upper jaw out of the top, red-lit mouth, fire at the eyes and nose, embers). One wolf, one head, throughout; no
extra figures or text; the serpent rears, thrashes and spray flies; the sea sweeps across. The chain links lie where they
fell at 0 s and 1.3 s and stay put. Flags: (1) the camera does not push into the eye: the wolf instead steps toward the
camera, face-on and snarling at 3.8 s with both eyes flaring, then the frame cuts to the jaws, so the "eye opens onto the
jaws" idea is a quick swap rather than a travel; (2) the last link's snap is not seen (the links already lie at the paws in
the first frame), and at about 2.5 s the wolf is a lighter tan, side-on and howling-like, with a teal-green sea, a brief
style and fur drift that settles by 3.8 s. Recommendation: keep; a redo (`-v2`, 70 credits) would only be worth it for
the eye push, and the length question above is the bigger choice.
- 2026-12-13 clip clip-scene-2-fetters: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/aa3808ff-d46b-4085-a648-5fb8d3233b47_seed948302477_1797187195069_4b6d59fa.mp4 — 5.042s, 121 frames, 9.8 MB

## Clips (2026-12-13, art run step 8, paintings 3-9: seven transition clips)
Owner's run: one clip each for scene-3-jaws to scene-9-green. One take: PixVerse V6 (`pixverseV6`) image2video, 720p, 5 s,
no audio. Start frame = the painting's own resource (no edits/ recipe exists, so the notes' resources are exact), end frame
= the next painting's resource (9 loops to scene-1-hook-wolves). Quoted with `openart_model_cost` (start + end frame,
720p, 5 s, no audio): 70 credits each, 7 x 70 = **490**, exactly the owner's confirmed ~490. OpenArt: Personal Project /
`ragnarok`. Balance 11,675 before, 11,185 after (490 spent). 10 s versions (140 each) were not made: over the confirmed amount.
The batch tool was refused in this run, so each clip was submitted with the single-video tool; same settings.
**Length flag (one-take range 0.5x-1.2x):** every clip is 5.04 s. Scene lengths and playback speed: 3 jaws 8.6 s (0.59x),
4 surt 8.6 s (0.59x), 5 vigrid 10 s (0.50x), 6 thor 10 s (0.50x), 7 vidar 10.9 s (0.46x), 8 fire 11.4 s (0.44x), 9 green
12.7 s (0.40x). The last three are below 0.5x; accept it (each gets a `tail`) or make 10 s versions (140 each, own run).
Lore flags: no object moves by itself in these beats. Surt's sword moves only with his hand and his burning horse carries him
[S1 1.16.7]; Odin rides the grey horse with Gungner in his hand [S1 1.16.9]; Thor's hammer rests on the sand; Vidar's spear
lies in the ash. Dead and still: the Midgard-serpent and Thor (6), the Fenris-wolf once Vidar has torn the jaws (7), Loki and
Heimdal once fallen (6) [S1 1.16.10]. Nobody is asleep.

| Clip | History | Resource | End painting | Credits |
|---|---|---|---|---|
| clip-scene-3-jaws | uPGz3Glnpbotj7hSjsVv | KNtVytmfkE26OeicrQgt | scene-4-surt | 70 |
| clip-scene-4-surt | iDo1kWbHVaMNMY3n2Ztj | oF5HFnoGLxGLMoxEgW5p | scene-5-vigrid | 70 |
| clip-scene-5-vigrid | yD7WsvNCQS1Moi721EHZ | EAY036jYzhoqcH2X5MXw | scene-6-thor | 70 |
| clip-scene-6-thor | 2YUiwgoQICCzJC1vNAEF | rbvLIten7X8Cd6DI7XG2 | scene-7-vidar | 70 |
| clip-scene-7-vidar | c4iDq50cQAoFtecbvUuA | qRCBat7EXC3m0WcDFxef | scene-8-fire | 70 |
| clip-scene-8-fire | PNR7CAM5Vuqa2sXpMIEE | LGyhpqKuEfxyrfTiL4wE | scene-9-green | 70 |
| clip-scene-9-green | MFh6ySZUjFqUVCnVd0PZ | grSjDRPi2QBVRslMH1so | scene-1-hook-wolves (loop) | 70 |

Every prompt has the same shape: (1) the lore at that moment, two or three sentences (fact sheet + the scene's script line,
who is who, the emotion); (2) "Motion, in order" (cause before effect, every figure moving, wind/fire/ember/cloud/water
motion); (3) "Camera" (the plan's transition, ending "exactly on the second picture", described in words, lower fifth calm);
(4) the style line and what must not happen. The full prompts are the `prompt` field of each history above (OpenArt keeps
them); their wording:

- **3-jaws:** lore: the Fenris-wolf broken loose, jaws earth to heaven, fire from his eyes; heaven about to split. Motion: the
  jaws spread wider, upper jaw rising into the cloud, lower grinding on the cracked earth, dust bursting; fire flares from eyes
  and nostrils, embers drip from the teeth; ash blows, fur streams. Camera: rushes into the red-lit gap between the jaws, up
  into a black rent in the sky, lands on painting 4 (Surt's sword held in his raised hand, the horse carries him).
- **4-surt:** lore: heaven split, the sons of Muspel ride through, Surt first, fire before and behind, sword brighter than the
  sun [S1 1.16.6-1.16.7]. Motion: the rent tears wider; Surt rides out on his burning horse and sweeps the sword down in his
  right hand, the sons of Muspel behind; burning clouds roll. Camera: flares into the white light, pulls back and down over
  the clouds to Vigrid, lands on painting 5.
- **5-vigrid:** lore: Loki leads the frost-giants and the people of Hel; Odin rides first against the wolf in a golden
  helmet with Gungner [S1 1.16.7, 1.16.9]. Motion: Loki flings out his arm, the host surges; Odin spurs his grey horse,
  Gungner levelled in his hand, cloak streaming; banners, dust, embers. Camera: pushes into Odin's eye under the helmet,
  follows his gaze to the shore, lands on painting 6 (Thor's hammer rests on the sand).
- **6-thor:** lore: Thor has slain the serpent, walked nine paces and falls dead from its venom; Loki and Heimdal kill each
  other [S1 1.16.10]. Motion: serpent's head lies still; Thor staggers, sinks, falls forward and lies dead and still; on the
  ridge Loki and Heimdal strike and fall in silhouette; hammer stays on the sand; dust, ash, embers. Camera: rises and pulls
  back over the plain to the wolf's jaws on the horizon, lands on painting 7.
- **7-vidar:** lore: the wolf has swallowed Odin; Vidar sets a foot on the lower jaw, seizes the upper and tears the mouth
  apart [S1 1.16.10]. Motion: Vidar heaves, the mouth splits wider; the eye-fire gutters and dies, the head sags and lies
  dead and still; the spear in the ash stays put; ash and embers. Camera: pushes into the red glow, which swells into
  painting 8's flung fire.
- **8-fire:** lore: Surt flings fire over the earth and burns the world; the sun turns black, earth sinks in the sea
  [S1 1.16.10, S2 1.57]. Motion: Surt hurls his arm out; the sheet of fire rolls over the earth under the black sun; the black
  sea rises and closes over the burning land, stars whirl down, steam; Surt stands still and huge. Camera: pulls back as the
  last embers sink, the water becoming painting 9's sea.
- **9-green:** lore: the earth rises from the sea, green; Lif and Lifthraser, hidden in Hodmimer's-holt, live on the morning
  dew [S1 1.17.10-1.17.11]. Motion: the sea draws off the hill, grass shows; the two step out of the grove, look about, kneel to
  drink the dew; mist drifts, a bird flies. Camera: rises up the dawn sky to the sun, where the wolves' jaws close on it:
  painting 1 (the loop).

Reviewed from the frame strips (`clips/clip-scene-N-...-frames.jpg`; faces at 0 / 1.3 / 2.5 / 3.8 / 4.9 s). Every clip starts
on its painting and ends on the next one; none shows text.
- **clip-scene-3-jaws: Good, one flag.** One wolf, one head. The jaws spread and dust bursts at 1.3 s, fire licks at the eyes
  and nose, the head turns face-on and snarling at 2.5 s, then the frame swaps to Surt (3.8 s) and settles on painting 4. The
  camera does not travel through the gap between the jaws: the push is a quick swap, as with clip 2.
- **clip-scene-4-surt: Good, one flag.** Surt rides out, the sword sweeps at 1.3 s, riders follow, cloud pulls past, and the
  shot lands on Vigrid and Odin (painting 5). Flag: at 2.5 s the sky is a cool blue-grey, lighter than the ash-and-ember
  paintings, and Surt is small in the cloud.
- **clip-scene-5-vigrid: Good, the best of the set.** Loki's arm is flung, the host surges, Odin gallops with Gungner
  levelled and his cloak streaming; the push into his eye works (3.8 s) and the shot lands on Thor kneeling by the serpent
  (painting 6). Flag: the eye close-up shows a lined, brown-browed face, a little different from the painting's grey-bearded
  Odin.
- **clip-scene-6-thor: Partial.** Thor sinks and falls forward (2.5 s) and the serpent's head and the hammer stay put at
  1.3 s. Misses: Loki and Heimdal's deaths are not clear (one raises a weapon at 1.3 s, a dust burst at 2.5 s); and the
  "rise and pull back" is a hard swap: at 3.8 s the frame is already Vidar kicking the wolf's jaw, so the camera never rises
  over the plain. Ends exactly on painting 7. Acceptable; a redo (`-v2`) would only fix the camera.
- **clip-scene-7-vidar: Partial, recommend a redo.** Vidar's heave, hair and tunic whip, the spear stays in the ash at
  0 / 1.3 / 2.5 s. But the wolf does not die: at 1.3-2.5 s the head swings to the camera snarling, its eyes still burning,
  which is the opposite of "the eye-fire gutters and the head sags and goes still". Then the frame swaps to Surt (3.8 s) and
  lands on painting 8. A redo would say, as a first sentence of the motion, "the wolf's head does not turn or snarl: its eye
  glow dies out and the head sags", and cut the push into the glow.
- **clip-scene-8-fire: Partial, one artifact.** Surt hurls his arm and the fire rolls over the land at 0-1.3 s; the sea rises
  with steam at 2.5 s; ends on painting 9. Flags: Surt does not stand still, he turns to face the camera with arms out at
  2.5 s (asked for "stands still and huge"); at 3.8 s a faint ghost of his head hangs in the dawn sky above the hill, a
  dissolve artifact; the last frame already shows the two people walking, slightly beyond painting 9.
- **clip-scene-9-green: Good, one flag.** The two walk down the slope, kneel low with mist at 2.5 s (the kneel to drink is
  more a crouch), and the frame then darkens into the two black wolves leaping, jaws closing on the sun (4.9 s), which is
  painting 1 (the loop works). Flag: at 3.8 s two heads of hair of Lif and Lifthraser stay at the bottom edge of the wolf
  frame, a leftover from the swap.

Recommendation for gate 3: keep 3, 4, 5, 9; keep 6 and 8 if the cut/ghost are acceptable; redo 7 (70 credits, own run).
Costs and the owner's 490 are used up; any redo needs a new confirmed amount. Clips fetched with `fetch_clip.mjs` to
`clips/clip-scene-N-...mp4` (5.042 s, 121 frames each) and copied to `renderer/public/assets/ragnarok/`. The credits ledger
was not edited by hand (Studio records its run); the seven clips are 490 credits.
- 2026-12-13 clip clip-scene-3-jaws: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/80aae5e8-35c3-42aa-89ed-1bf4cd6b6a98_seed1456044886_1797188379004_af105620.mp4 — 5.042s, 121 frames, 10.4 MB
- 2026-12-13 clip clip-scene-4-surt: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/95c26e88-6bb6-424c-9c43-d59dfc27ac42_seed1282874581_1797188387548_0f6ad165.mp4 — 5.042s, 121 frames, 9.2 MB
- 2026-12-13 clip clip-scene-5-vigrid: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a6b5f2b9-fe41-4f16-a839-567dfb818bf1_seed639802018_1797188392046_bd5be736.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-13 clip clip-scene-6-thor: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/1d392579-fcfc-421a-89d2-055ac1d11ca8_seed670959332_1797188395981_e91316d7.mp4 — 5.042s, 121 frames, 10.6 MB
- 2026-12-13 clip clip-scene-7-vidar: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/897f9b74-485c-4ff8-bec8-7f373f2ecff3_seed1963668758_1797188400232_4aebf708.mp4 — 5.042s, 121 frames, 10.9 MB
- 2026-12-13 clip clip-scene-8-fire: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/4bfb74d6-8551-4328-a18d-1812817fb356_seed18936438_1797188404427_8ae0a166.mp4 — 5.042s, 121 frames, 10.5 MB
- 2026-12-13 clip clip-scene-9-green: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/8a2a1e16-e990-4a67-bff6-25e09e85c858_seed449385551_1797188407284_f8a8b12d.mp4 — 5.042s, 121 frames, 10.0 MB
- 2026-12-13 clip clip-scene-3-jaws: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/80aae5e8-35c3-42aa-89ed-1bf4cd6b6a98_seed1456044886_1797188379004_af105620.mp4 — 5.042s, 121 frames, 10.4 MB
- 2026-12-13 clip clip-scene-4-surt: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/95c26e88-6bb6-424c-9c43-d59dfc27ac42_seed1282874581_1797188387548_0f6ad165.mp4 — 5.042s, 121 frames, 9.2 MB
- 2026-12-13 clip clip-scene-5-vigrid: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a6b5f2b9-fe41-4f16-a839-567dfb818bf1_seed639802018_1797188392046_bd5be736.mp4 — 5.042s, 121 frames, 9.4 MB
- 2026-12-13 clip clip-scene-6-thor: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/1d392579-fcfc-421a-89d2-055ac1d11ca8_seed670959332_1797188395981_e91316d7.mp4 — 5.042s, 121 frames, 10.6 MB
- 2026-12-13 clip clip-scene-7-vidar: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/897f9b74-485c-4ff8-bec8-7f373f2ecff3_seed1963668758_1797188400232_4aebf708.mp4 — 5.042s, 121 frames, 10.9 MB
- 2026-12-13 clip clip-scene-8-fire: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/4bfb74d6-8551-4328-a18d-1812817fb356_seed18936438_1797188404427_8ae0a166.mp4 — 5.042s, 121 frames, 10.5 MB
- 2026-12-13 clip clip-scene-9-green: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/8a2a1e16-e990-4a67-bff6-25e09e85c858_seed449385551_1797188407284_f8a8b12d.mp4 — 5.042s, 121 frames, 10.0 MB
