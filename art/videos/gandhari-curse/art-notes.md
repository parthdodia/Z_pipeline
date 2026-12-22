# Art notes: gandhari-curse (mahabharata, pipeline v3.0/v3.1, camera-led takes, hard cuts)

## Estimate (step 1b, 2026-12-19, before any spend)
Cap: `format.budgetCredits` 1,200 (assumed from the v3.0 default; not re-read from the niche config in this run). Ledger: no OpenArt spend recorded for this video yet (Claude runs only).

| Item | Count | Credits |
|---|---|---|
| Gandhari neutral character sheet (template 1a) | 1 | 20 |
| Gandhari wardrobe sheet (template 1b, two sets) | 1 | 20 |
| Krishna sheet + wardrobe | reused (`characters/krishna/`) | 0 |
| Paintings with two figures (1-6, Gandhari + Krishna kit cards) | 6 x 38 | 228 |
| Paintings with one figure (7, 8: Krishna; clansmen and Jara described) | 2 x 24 | 48 |
| Painting 9 (no figures) | 1 x 24 (upper bound) | 24 |
| Camera-led takes (Vivix W1, 2 paintings a take; cuts after 4 and 8): {1,2} {3,4} {5,6} {7,8} {9} | 5 x ~90 | ~450 |
| **Total** | | **~790** (under the cap, no trims) |

This run (owner's pick on the Art card): Gandhari's sheet and wardrobe only, 40 credits. Krishna's yellow
dhoti and upper cloth on the plan come from his own wardrobe (bare ids); nothing else is made here.

## Beats (from the storyboard plan)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-blindfold | hook | opener (object): extreme close-up on Gandhari's blindfold, pointing hand, Krishna small behind smiling | Gandhari, Krishna | G: hindu/sari-lotus-pink; K: dhoti-yellow-silk, upper-cloth-yellow-silk | gandhari (new), krishna-sheet-v2 |
| 2-year-hand | year | she kneels on one knee, pointing at Krishna, red sun behind the hand | Gandhari, Krishna | same | same |
| 3-sons-field | sons | fallen princes, widows, Gandhari fallen in grief accusing, Krishna calm | Gandhari, Krishna | same | same |
| 4-curse-wide | curse | wide: she kneels upright cursing, Krishna calm, five Pandavas behind (take ends, hard cut) | Gandhari, Krishna | same | same |
| 5-smile | smile | close on Krishna's faint smile, Gandhari blurred at the edge | Krishna, Gandhari | same | same |
| 6-fault | fault | Krishna's rebuke "Arise", Gandhari kneeling, fallen crowned king | Krishna, Gandhari | same | same |
| 7-sea-melee | sea | Prabhasa shore, ringed sun, Krishna apart, clansmen fight with iron bolts | Krishna | K: yellow silk | krishna-sheet-v2 |
| 8-heel | heel | Krishna lying in Yoga, Jara drawing his bow at the heel (take ends, hard cut) | Krishna | K: yellow silk | krishna-sheet-v2 |
| 9-flood | flood | procession on the road, ocean floods Dwaraka (loop) | none | - | - |

Characters: main **Gandhari** (paintings 1-6), recurring **Krishna** (1-8, reused sheet v2 and wardrobe);
one-off figures described in full: the five Pandavas, widows, fallen princes, the fallen crowned king,
the Vrishni clansmen, Jara, the Dwaraka survivors.

## Research: Gandhari (step 3)
From the fact sheet's Characters section:
- Daughter of Suvala (king of Gandhara), wife of the blind Dhritarashtra; out of love and respect for her
  husband she blindfolds her own eyes [S1 1.110.4].
- Mother of a hundred sons; grieving, wrathful; falls to the earth in grief and curses Krishna [S1 11.25.8-11.25.11].
- Not stated: age, face, hair, skin, dress, the blindfold's colour and tie (all design choices below).

### Design choices (for the owner)
- Middle years (about 50), tall, straight-backed, regal; warm light-brown skin; strong oval face, high
  cheekbones, firm mouth; long black hair with a few grey strands, centre parting, low heavy bun.
- Blindfold: a broad strip of **dark indigo** cotton wound twice round the head, knot at the left temple,
  two short hanging ends (the plan's choice; it is on the neutral sheet because it defines her).
- Neutral base garment: plain pale oatmeal-beige cotton sari and bodice, no border, barefoot, no jewellery.
- Kept apart from Krishna: no blue skin, no yellow, no topknot, no peacock feather.

## Character sheet and wardrobe (step 4)
See `art/characters/gandhari/gandhari-sheet.md` and `art/characters/gandhari/wardrobe/wardrobe.json`.

OpenArt: Personal Project, folder `gandhari-curse` (created this run). Round 1, 2026-12-19, quoted 2 x 20 = 40 credits.

| What | File | History | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| Gandhari neutral sheet (1a) | `art/characters/gandhari/gandhari-sheet-v1.png` | YqDuAD8fbzMA3vk2Lp5I | rOiN3ZOE4NipVREZF5Fq | 20 | Good: six figures, matching, blindfold on throughout, neutral. The knot's position drifts between views; shading a little soft |
| Gandhari wardrobe (1b) | `art/characters/gandhari/wardrobe/gandhari-wardrobe-v1.png` | 1JetY1cnTr8HzRsi9EjY | DbNuGpMCg2ockOoEfoRo | 20 | Good: 11 separate pieces, all cut cleanly, all named. Layout is looser than one row per outfit (the veil sits in the top row at the right, the shawl below the diadem), and the veil's cut carries a small sliver of the shawl |

Wardrobe sets: **court** (sari-plum-silk, bodice-plum-silk, veil-rose-gauze, diadem-gold-garnet); **mourning**
(sari-ash-grey, bodice-ash-grey, shawl-slate-wool); **shared** (blindfold-indigo, earring-gold-1/-2,
necklace-gold-garnet). All are design choices apart from the blindfold [S1 1.110.4]. The plan dresses her only in
`hindu/sari-lotus-pink` (library), so none of these own items is needed by this video's paintings yet. Her kit card
(sheet + lotus-pink sari) shows the blindfold from the sheet; the plan wants "no jewellery (mourning)".

Not made in this run (owner's pick): nothing for Krishna (reused sheet v2 and wardrobe), no paintings.

## Scene paintings (step 2 of 2, run 2026-12-20)
OpenArt: Personal Project, folder `gandhari-curse`. Model `gpt-image-2-5-flare` (paintings 1-7 image2image with the
kit cards as references, painting 8 text2image), 9:16, 2k, medium, png, one image each. Every prompt, its references
and its fact-check are in `art/videos/gandhari-curse/prompts/paintings.json` (used exactly as written; nothing
reworded). Two rounds of four. Balance 6379 before, 6184 after: **195 credits for all eight** (the tool does not
report a price per painting; the quote of 12 / 10 each taken before submitting did not include the references, so the
real total was about twice the quote). Contact sheet: `art/videos/gandhari-curse/scenes-contact.jpg`.

| Painting | File | History | Resource | Verdict |
|---|---|---|---|---|
| 1-hook-blindfold | `scene-1-hook-blindfold.png` | 5Y0bknx3L1kZgA6Mr305 | yA2bnEwXc792JNDTDAUg | Good, with two flags: the knot sits at the viewer's left, i.e. her RIGHT temple (brief: left); Krishna's small shawl reads dark grey-brown, not forest green, and he smiles a little more than "barely". Blindfold, pointing hand, tear, hand on the dust all as briefed; middle band calm for lettering |
| 2-sons-date | `scene-2-sons-date.png` | mQsSIgUVOXd7mCV0Qs29 | 46OmHdgU2OrKek0zGiZk | Good: kneeling, pointing, four fallen princes in gold with marigolds, Krishna small and grave. Flags: the pointing hand is mid-frame, not upper left, and the sun is below it, not directly behind; the princes' faces touch the bottom fifth |
| 3-blame | `scene-3-blame.png` | i74qD9UPxQK8099NykLE | Ls8mTKaYxvHwjlZVSpsu | Good: fist of trickling dust, face lifted and accusing, Krishna standing, widows small behind, fringe at the left edge. Krishna looks out at us more than down at her |
| 4-curse-wide | `scene-4-curse-wide.png` | lUfG0EGvskqsrsVlEbQ1 | DRSYkyjTcp4RnBgNiy0D | Good: both arms out, palms open, five brothers (counted: five) in white, Krishna calm. Flag: a weeping widow's face sits in the bottom-left corner, inside the bottom fifth (brief: dust only) |
| 5-smile | `scene-5-smile.png` | sh8GxAgNnCh0WDBCmJm0 | WrN5Pz7sjcBpo6jcuYRW | Good: sun disc behind his head, feather rimmed with light, palm up, Gandhari blurred at lower left with blindfold and tear, men behind. Flag: the smile is warmer, closer to a smirk, than "faint and grave"; the feather tip reaches into the top fifth |
| 6-prabhasa | `scene-6-prabhasa.png` | XM8upH8k963P6zctPn2J | Mp7NYHoe24u0iLALXh1N | Good: Krishna apart on the rise in yellow, ringed sun, crimson-clad clansmen fighting with iron bolts, grey-beard against a younger man at the centre, large bolt-fist across the foreground. Flags: the sun is bright rather than shorn of splendour; the bolts read short, like blades; Krishna looks ahead more than down at the shore |
| 7-iron-grass | `scene-7-iron-grass.png` | Y56rAazUtSgIGYNMgSID | IrOGqb3NUVl89b63z47Y | Good: right arm raised with the bolt, left hand open, only man standing, fallen clansmen at his feet, prince with circlet in the foreground, ringed sun low. Flag: the prince's face is in the bottom fifth (the prompt itself placed him in the near foreground) |
| 8-sea-loop | `scene-8-sea-loop.png` | moC5Fz4ppwXyqjCpY7XB | GzzTQT0JWRIvplMiHP7K | Good: procession with carts, camel, elephants, women, child, old men looking back; Dwaraka's gopuram towers with surf breaking at its walls. Flags: the elephants are boxy and stand in the surf; the road is thin, the crowd fills the lower half; the style is more rendered than flat-planar |

All eight, general: the figures and light are strong, but the look is softer and more painterly-rendered than the
"flat carved planes" in the style block, most of all in paintings 4, 5 and 8. Gandhari reads as the same woman
throughout (indigo blindfold, grey mourning sari, slate shawl with fringe, no jewellery); her face is rather
angular and ageless. Krishna's dress follows the briefs: ochre dhoti and green shawl in 1-5, yellow silk in 6-7.

## Camera-led takes (step 8, run 2026-12-20/21)
OpenArt: Personal Project, folder `gandhari-curse`. Model `vivix-w1`, `element2video`, 720p, 9:16, one take each,
references are the approved painting files as they are now (OpenArt resources from the painting table above, no
code edits to any of them). Quoted before submitting: 70 + 90 + 90 + 45 + 45 = **340 credits** (under the 450 the
owner confirmed). Balance 6184 before, 5844 after: **340 spent**, exactly the quote. The batch tool was not allowed
in this run, so each take was submitted on its own with the same settings.

Plan: 8 paintings, hard cuts after 4 and 7 (`format.hardCuts`), so the takes are {1,2} -> 3, {3,4} (ends, cut), {5,6}
-> 7, {7} (ends, cut), {8} -> 1 (loop). Length from the scenes' planned seconds: take 1 = 4.7 + 5.1 s + a settled
second = 11 s; take 2 = 6.6 + 8.9 = 15.5 s, capped at 15; take 3 = 8.1 + 7.0 = 15.1 s plus the landing, capped at 15;
take 4 = 5.1 s, 6 s (the minimum is 5 and the form wants whole seconds); take 5 = 5.8 s, 6 s.

| Take | File | History | Resource | Paintings (Image 1..n) | Length | Credits |
|---|---|---|---|---|---|---|
| 1 | `clips/clip-scene-1-hook-blindfold.mp4` | 4S276jQKbNFs5KFkDUSd | QkazKHU4iAx4tjU10eZp | 1-hook-blindfold, 2-sons-date, lands on 3-blame | 11.5 s | 70 |
| 2 | `clips/clip-scene-3-blame.mp4` | HwOETHYWUXzCGCo3jrTR | yxOz27sJZcTHazaVP0kV | 3-blame, 4-curse-wide (ends, hard cut follows, no landing) | 15.0 s | 90 |
| 3 | `clips/clip-scene-5-smile.mp4` | pfv1zhnr9O4uOssG5OGc | 3J2gTb82RerpdrBKTYPo | 5-smile, 6-prabhasa, lands on 7-iron-grass | 15.0 s | 90 |
| 4 | `clips/clip-scene-7-iron-grass.mp4` | vhWPFuqjtN15ebHxbyfa | 9jZy1i4TZGRZOcY8vksT | 7-iron-grass (ends, hard cut follows, no landing) | 6.5 s | 45 |
| 5 | `clips/clip-scene-8-sea-loop.mp4` | 0v17FRoq38JJmIm7WILN | ct41T8owOvmAN2aB8p3N | 8-sea-loop, lands on 1-hook-blindfold (loop) | 6.5 s | 45 |

Lore flags: no object moves by itself in these takes (nothing like a flying chariot); the iron bolt in 7 stays in
Krishna's fist [S1 16.3.11]; the iron grass bolts in 6 move only in the clansmen's hands [S1 16.3.10]; the dead
(princes in 1-2, the fallen in 3-4 and 7) are named and held completely still; Gandhari is not in the Dwaraka take
(she died years earlier, [S1 15.37.9]).

### Prompts used (verbatim)
Every prompt opens with the lore, then timed parts (camera move, what the figures do, hand-over "no cut, one
continuous shot"), the objects' behaviour, the camera feel and the STYLE line.

**Take 1** (`clip-scene-1-hook-blindfold`, 11 s):
> LORE: After the great war at Kurukshetra, Gandhari, the blindfolded queen whose hundred sons lie dead, has fallen to the earth in grief and wrath before Krishna. She is about to name the day of his end, the thirty-sixth year. Krishna (deep blue skin, peacock feather in his topknot) stands calm and unmoved; the fallen young princes lie dead in the dust. Image 1 is the opening painting, Image 2 the second painting, Image 3 the painting the take lands on. 0-1 s, Image 1: the shot opens exactly on Image 1's pose: same head angle, same gaze, no turn or nod. 1-4.4 s, Image 1: Gandhari holds still like a painting that breathes: her dark indigo blindfold stays tied over her eyes, only the cloth ends, her hair, the shawl fringe and the dust stir in the wind; a tear runs down her cheek; her raised right arm and pointing forefinger stay steady, her left hand stays pressed flat on the dust. Krishna, small and soft-focus in the distance, stands calm with a faint smile. The camera slides brisk along her raised arm toward the hand until the palm and pointing finger fill the whole frame edge to edge. 4.4-5.0 s, hand-over: no cut, one continuous shot: the hand-filled frame becomes the pointing hand of Image 2 with the red sun disc behind it, and the camera draws back to reveal Gandhari risen onto one knee. 5.0-9.0 s, Image 2: her lips move as she speaks; her hand stays pointing straight at Krishna; the low red sun sits behind it as a flat disc, ash and smoke drift across it; the four fallen princes lie dead and do not move at all: no breathing, no head or hand movement, their armour and garlands stay exactly where they lie; Krishna stands small and still. The camera pulls back and drops low and brisk. 9.0-9.8 s, hand-over: no cut, one continuous shot: the end of her heavy slate-grey fringed shawl, lifted by a gust, whips across the lens and fills the whole frame edge to edge for about a third of a second, then clears to reveal Image 3. 9.8-11 s, Image 3: the shot lands and holds exactly on Image 3's pose: Gandhari fallen on the earth propped on one arm, her fist of dust held up, the grey fringed cloth large at the left edge, same head angle, same gaze, no turn or nod. Objects: the blindfold stays tied over her eyes the whole time; the shawl is worn by her and moves only in the wind; the fallen and their armour never move; ash and smoke drift. Camera feel: smooth, weighty, like a crane and dolly on a film set; brisk, no shaking, no zoom bursts. Figures almost still. STYLE: angular, planar-shaded 2D design in flat planes like carved wood, 2 to 3 tones per surface, visible dry-brush painterly texture inside the flat planes, ragged painted edges, no outlines, warm golden key light and cool violet-indigo shadow planes. Keep the painted look of the three images all the way through. Not a 3D render, no smooth CGI shading, no glow or starburst effects. Exactly two arms per figure, no morphing of faces, no new figures, no text.

**Take 2** (`clip-scene-3-blame`, 15 s, ends on its own painting, no landing):
> LORE: On the field of the dead after the Kurukshetra war, Gandhari, the blindfolded mother of a hundred sons, has fallen to the earth and blames Krishna: he had the power to stop the slaughter and chose not to. Weeping widows kneel over their dead. Then, by the merit of serving her husband, she curses him: in the thirty-sixth year he will slay his own kin and perish. Krishna (deep blue skin, peacock feather in his topknot) stays calm and unmoved; the five Pandava brothers stand silent behind him. Image 1 is the opening painting, Image 2 the second painting. The take ends on Image 2; there is no third image and no landing. 0-1 s, Image 1: the shot opens exactly on Image 1's pose: same head angle, same gaze, no turn or nod. 1-6.2 s, Image 1: Gandhari's blindfolded face, lifted, trembles; her right fist of dust tightens and the dust trickles from it; the widows behind rock slowly, birds wheel in the ash-violet sky, ash drifts; Krishna stands completely still; the fallen men lie dead and do not move at all: no breathing, no head or hand movement. The camera pushes brisk past the fallen toward her blindfolded face, covering real ground, until the dark indigo cloth fills the whole frame edge to edge. 6.2-6.8 s, hand-over: no cut, one continuous shot: the cloth-filled frame opens again on her face, now upright and kneeling with mouth wide in the curse (Image 2), the cloth a dark band across it. 6.8-11 s, Image 2: her lips move as she curses, her hair and shawl lift in the dusk wind; Krishna stands calm and unmoving; the five brothers are frozen; vultures circle slowly in the blood-red and violet sky; the fallen and the widows stay where they are. The camera arcs brisk a quarter-turn round her while pulling back, settling at about 11 s on the whole group. 11-15 s, Image 2: the camera holds still on the full composition of Image 2, and in the last second everything keeps Image 2's exact pose: Gandhari kneeling upright with both arms out, palms open, same head angle, Krishna upright facing her, the five brothers in their line. No morph at the end: the shot simply ends on this painting. Objects: the blindfold stays tied over her eyes the whole time; the dust moves only in her fist and the wind; her shawl is worn by her and moves only in the wind; the fallen stay where they lie; only hair, cloth, vultures, birds, ash and dust move. Camera feel: smooth, weighty, like a crane and dolly on a film set; brisk, no shaking, no zoom bursts. Figures almost still. STYLE: (same line as take 1, "the two images").

**Take 3** (`clip-scene-5-smile`, 15 s):
> LORE: The curse has just been spoken. With a faint smile, Krishna answers Gandhari: none but he can destroy his clan, the Vrishnis; he is already bringing it about, and her curse has aided him. The Pandavas stand stupefied. Thirty-six years later, on the sea-coast of Prabhasa, the drunken Yadava clansmen seize blades of Eraka grass that turn to iron bolts, and son kills father and father kills son while Krishna, who knows the hour, stands apart and unmoved. Image 1 is the opening painting, Image 2 the second painting, Image 3 the painting the take lands on. 0-1 s, Image 1: the shot opens directly on the whole of Image 1 at full composition: Krishna's face with his faint smile, his raised palm, Gandhari's blindfolded face blurred at the lower left edge; same head angle, same gaze, no turn or nod. 1-7.2 s, Image 1: Krishna's lips part as he answers, the faint smile held; Gandhari stays blurred at the edge, only the tear catching the light; the green shawl lifts in the wind; the five brothers behind him stay slack and still. The camera pushes brisk in on the smile, covering real ground. 7.2-7.9 s, hand-over: no cut, one continuous shot: the low red sun behind his head swells into a glare that fills the whole frame, fully white and gold edge to edge for about a third of a second, then clears onto Image 2: a sun disc ringed by three coloured circles with black ragged edges, large in a dust-covered sky over the shore. 7.9-13.3 s, Image 2: Krishna stands perfectly still on his rise of sand; below him the clansmen swing dark iron bolts and fall on one another; the tall grass lashes, dust drifts under the ringed sun, black breakers roll in. The camera sweeps brisk down the beach toward the melee. 13.3-14.0 s, hand-over: no cut, one continuous shot: a clansman's dark iron bolt, swung in his fist, sweeps across the lens like a wipe and fills the whole frame edge to edge for about a third of a second, then clears onto Image 3. 14-15 s, Image 3: the shot lands and holds exactly on Image 3's pose: Krishna in yellow silk raising the iron bolt high in his right fist, left hand open, same head angle, same gaze, no turn or nod. Objects: the iron bolts move only in the hands of the men who swing them; pierced shields and overturned wine jars lie on the sand and do not move, slide or lift; the grass, dust, sea and cloth move in the wind; Krishna holds nothing in the Prabhasa shot until Image 3. Camera feel: smooth, weighty, like a crane and dolly on a film set; brisk, no shaking, no zoom bursts. Figures almost still; the clansmen move only where the melee needs it, no one runs. STYLE: (as take 1, plus "no blood or gore").

**Take 4** (`clip-scene-7-iron-grass`, 6 s, ends on its own painting, no landing):
> LORE: At Prabhasa on the sea-coast, thirty-six years after the war, the drunken Yadava clansmen have fallen on one another with iron bolts that were grass. Krishna's own sons are slain in his sight. Filled with wrath and grief, he takes up a blade of grass that turns to iron in his hand and exterminates the rest of his clan. The clansmen lie fallen around his feet, dead and still; the strike itself is not shown, only the raised bolt and the stillness after. Image 1 is the only painting. The shot opens directly on Image 1 at full composition with no transition in, and ends on Image 1 with no transition out; there is no landing image. 0-1 s, Image 1: the shot opens on the whole painting in its exact pose: Krishna standing alone at the centre in yellow silk, his right arm raised high with the long dark iron bolt closed in his fist, left hand open at his side, stern and grieving eyes on the fallen, same head angle, same gaze, no turn or nod. 1-4 s: Krishna holds the iron bolt high, perfectly steady; his yellow upper cloth and the tall grass lash in the sea wind, dust and a few sparks drift, black breakers roll behind. The camera, low at the foot of the sand rise, pushes brisk up toward his face and the raised bolt, covering real ground. 4-6 s: the camera settles back onto the full composition of Image 1 and holds still; in the last second everything keeps Image 1's exact pose. No morph, no transition: the shot ends on this painting. Objects: the iron bolt stays closed in his raised fist the whole time and never leaves his hand; the broken shields and overturned wine jars on the sand do not move, slide or lift; the fallen clansmen, including the young prince in the foreground, lie dead and do not move at all: no breathing, no head or hand movement; only grass, dust, sparks, sea and cloth move in the wind. Camera feel: smooth, weighty, like a crane and dolly on a film set; brisk, no shaking, no zoom bursts. Figures almost still. STYLE: (as take 3, "the image").

**Take 5** (`clip-scene-8-sea-loop`, 6 s, lands on painting 1, the loop):
> LORE: After the survivors of Dwaraka have set out along the road, the ocean floods the city, still full of wealth. The people walk faster and faster, looking back in awe, saying 'Wonderful is the course of fate!' Gandhari, whose curse named this ending, died years before and is not in the picture; only the road, the procession and the drowning city carry the moment. Image 1 is the opening painting, Image 2 the painting the take lands on (the loop). 0-1 s, Image 1: the shot opens directly on the whole of Image 1 at full composition, no transition in: the long procession on the dusty road looking back toward Dwaraka and the surging black sea. 1-4.8 s, Image 1: the sea surges through the gates and streets, white waves break against the towers, which stay standing as the water rises round them; the procession quickens and the people look back over their shoulders; the carts, mules and camels roll only with their teams, the elephants walk with their handlers; wind lifts saris, hair and dust. The camera sweeps back and low over the water, brisk, covering real ground. 4.8-5.0 s: black sea and white foam fill the whole frame edge to edge. 5.0-6.0 s, hand-over (the loop, only in the last second): no cut, one continuous shot: the black sea fills the whole frame, then opens onto Image 2: the dark indigo woven cloth of a blindfold filling the frame, with the knot at the temple. The take ends on this bridge. Objects: the towers of Dwaraka stay standing; carts and animals move only with their teams and drivers; riders and walkers stay on their feet; only water, foam, cloth, hair, dust and the people's steps move. Camera feel: smooth, weighty, like a crane and dolly on a film set; brisk, no shaking, no zoom bursts. STYLE: (as take 1, "both images", "per person").

### Review (frame sheets in `clips/<name>-frames.jpg`, five frames each; not a frame-by-frame check)
- **Take 1: good.** Opens on painting 1 (prone, pointing hand large, Krishna small behind); at 2.9 s the camera is on the pointing hand and blindfold knot; by 5.8 s it is painting 2's composition (one knee, pointing, sun, fallen princes), the pose held to 8.7 s; at 11.4 s it lands on painting 3 (fist of trickling dust, Krishna standing at the right). No hard cut seen at either hand-over. The princes stay still. Faces on model, painted look kept, a little softer and more rendered than the stills.
- **Take 2: usable, with flags.** Opens on painting 3 and pushes to her face by 3.8 s, well before the planned 6.2 s; by 7.5 s it is painting 4's composition (kneeling, arms out, five brothers in white, Krishna calm) and it then holds almost the same framing to 14.9 s: the planned quarter-turn arc and pull-back is barely visible, so the second half is mostly a hold. Her face in the close frame (3.8 s) is older and more realistic than the stills, with teeth showing. Krishna at 0 s is larger than in painting 3. Ends on the whole group as briefed.
- **Take 3: good, one thing to look at.** Opens on painting 5 at full composition (smile, raised palm, Gandhari blurred at the lower left, five brothers behind), pushes in with the lips moving; at 7.5 s the whole frame is white-gold (the bridge fills the lens); at 11.3 s it is painting 6 (ringed sun, melee, Krishna on the rise); at 14.9 s it has landed on painting 7 (bolt raised, fallen at his feet). The iron-bolt swing wipe at 13.3-14.0 s fell between my sampled frames, so check that hand-over in the clip. The opening smile reads a little warmer than "faint" (the painting's own flag).
- **Take 4: good, one thing to look at.** Opens and ends on painting 7's exact pose; the bolt stays in his fist; the fallen do not move; the camera pushes up to a close on his face at 3.3 s and settles back. At 3.3 s his forehead shows a vertical tilak mark that is not in the painting (the close face is also more anime-rendered than the still). Watch it.
- **Take 5: good, one thing to look at.** Opens on painting 8; the sea surges and the waves build over the towers, the procession hurries and looks back; the last frame (6.4 s) is the dark indigo knotted cloth of painting 1's blindfold, filling the frame. The camera moves forward and low over the crowd rather than clearly "back over the water", and the black-sea-fills-the-frame moment fell between my sampled frames (at 4.9 s the crowd is still in view), so the bridge may be short. The elephants and the road stay as in the painting.
- **Not run:** `match_takes.py` (the joins check) is not on this run's command list, so the take-to-take matches, speeds and openings were not measured. Run it before gate 3.
- 2026-12-21 clip clip-scene-1-hook-blindfold: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_2f4e139811e84ad3fab14d3e72abd05f_1797828242989_fa2e69c2.mp4 — 11.542s, 277 frames, 20.2 MB
- 2026-12-21 clip clip-scene-3-blame: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_95e7d1c714d00e75c38fb64bd7d864e5_1797828298592_e6da5106.mp4 — 15.042s, 361 frames, 29.9 MB
- 2026-12-21 clip clip-scene-5-smile: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_5a128d1622483d0a70d90c74e8f02e35_1797828312962_f26e81c4.mp4 — 15.042s, 361 frames, 27.3 MB
- 2026-12-21 clip clip-scene-7-iron-grass: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_c8b81e9f4a9b1d39cf036f26cbf5a31a_1797828360233_6d83d419.mp4 — 6.542s, 157 frames, 11.8 MB
- 2026-12-21 clip clip-scene-8-sea-loop: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_e06f82525ce22f5532a94454fbfcb2d8_1797828301957_f534a9c8.mp4 — 6.542s, 157 frames, 13.1 MB
- 2026-12-21 clip clip-scene-1-hook-blindfold-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_ed14a0e04ba8f1a0c82a4e90cdf9026f_1797865418841_31bb9b64.mp4 — 12.209s, 293 frames, 21.7 MB
- 2026-12-21 clip clip-scene-3-blame-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_df1162f48e4d2cace212a3935359c397_1797865436374_1b7170a4.mp4 — 15.042s, 361 frames, 25.6 MB
- 2026-12-21 clip clip-scene-5-smile-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_0b6c2538b8f2d140dfb50a5b71918693_1797865430938_f948cb4b.mp4 — 15.042s, 361 frames, 25.9 MB
- 2026-12-21 clip clip-scene-5-smile-v3: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_00f36849f9d75634497aec41eb03f313_1797865667003_001d59bc.mp4 — 15.042s, 361 frames, 25.8 MB
- 2026-12-21 clip clip-scene-7-iron-grass-v2: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/job_b6f323fa7b91e5427176c1241b418db1_1797865661470_0f7d720b.mp4 — 12.209s, 293 frames, 18.9 MB

## Takes remade (2026-12-21, in chat; owner: "make the changes and remake the gandhari takes")
New rules: camera leads and the world is alive; hard cuts and inserts off in mahabharata; the last take lands on take 1's
real first frame. Plan edits (studio-tool plan-update, backups in ui/state/backups/storyboards/): 4-curse-wide
transition cut -> doorway with a pyre-smoke bridge into 5; 7-iron-grass cut -> push-eye into the breaking wave and on
to Dwaraka; 8-sea-loop's bridge now lands on take 1's first frame; briefs lose the hard-cut and insert lines; animate
lines rewritten. The three insert crops (blame "power", smile "smiles", iron "iron": the zoom onto empty sky at 46 s)
were removed from both storyboards. Takes {1,2}->3, {3,4}->5, {5,6}->7, {7,8}->take 1's first frame; prompts in
`prompts/takes.json` (submitted exactly as written).

| Take | File | History | Length | Credits | Review |
|---|---|---|---|---|---|
| 1 | clips/clip-scene-1-hook-blindfold-v2.mp4 | iq6OFmtx9IretywlGJHT | 12.2 s | 75 | Alive (tear, rising, smoke, birds); lands on painting 3. **Flag:** opens with Gandhari face-down under her hood and rises into painting 1's pose by about 2 s, not on painting 1 itself. |
| 2 | clips/clip-scene-3-blame-v2.mp4 | zNvNLQfSXolVmvfEt54g | 15.0 s | 90 | Good: painting 3, the curse with the brothers in white, lands on Krishna's smile (painting 5). Gandhari's face older and more rendered in the close frames. |
| 3 | clips/clip-scene-5-smile-v2.mp4 | 4DTEjjwI3Rqk4oYk7ssZ | 15.0 s | 90 | Not used: ended on the Prabhasa melee, never landed on painting 7. |
| 3 | clips/clip-scene-5-smile-v3.mp4 | 7oe8TgaPGYCMJkfAZ3mT | 15.0 s | 90 | Good: smile, glare to the ringed sun, the melee up close, lands on painting 7 from 12.5 s. A clansman's close-up at 11-12 s is large and loud. |
| 4 | clips/clip-scene-7-iron-grass-v2.mp4 | KkQ94IhLBsby9PfqC06i | 12.2 s | 75 | Wave spray to the flooding city and the procession, lands on take 1's real first frame (the loop closes). **Flag (lore):** a blue Krishna-like figure walks in the procession at about 9-11 s; Krishna is dead before the flood [S1 16.7], so he should not be there. |

Loop reference: `clips/clip-scene-1-hook-blindfold-v2-first.png` (studio-tool first-frame).
Ledger: 420 OpenArt credits (chat), balance 5844 -> 5424; video spend 995 of 1,200.
