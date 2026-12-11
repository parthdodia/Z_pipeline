# Art notes: chernobog (pipeline v3.0)

## Budget estimate (cap 1,200 credits, `niches/slavic/config.json` format.budgetCredits)
Studio prices (`COST` in `ui/src/components/claude.tsx`). Ledger: no OpenArt spend recorded for chernobog before this run.

| Item | Count | Each | Credits |
|---|---|---|---|
| Character sheet: Helmold (new) | 1 | 20 | 20 |
| Wardrobe sheets | 0 (no figure has `wear`) | 20 | 0 |
| Scene paintings with Helmold (5, 6: one figure, one reference) | 2 | 24 | 48 |
| Scene paintings with no sheet figure (1, 2, 3, 4, 7, 8, 9, 10) | 8 | 24 | 192 |
| AI clips, one per beat (format.maxClips 10) | 10 | 70 | 700 |
| **Total** | | | **960** |

Under the cap: no trims needed.

## Beats table (from `storyboards/chernobog.storyboard.json`)
| id | scenes | brief (short) | figures | wears | sheets |
|---|---|---|---|---|---|
| 1-hook-shadow | hook | featureless black silhouette on a ridge above a lit feasting hall | none | none | none |
| 2-feast-bowl | feast | Slavic feast, the shallow bowl passed hand to hand | none (crowd, described in full) | none | none |
| 3-curse-bowl | curse | a feaster holds the bowl high and speaks the curse | none (described in full) | none | none |
| 4-fortune-fields | fortune | split sky: golden harvest vs storm over the same field | none | none | none |
| 5-helmold-writes | helmold | Helmold writing at a desk by candlelight | Helmold | none | helmold |
| 6-quote-ink | quote | close-up: Helmold's hand lifts the quill, ink bead at the nib | Helmold (hand and sleeve) | none | helmold |
| 7-nothing-clearing | nothing | lit temple with idol vs an empty dark clearing | none | none | none |
| 8-print-shop | white | 16th-century print shop, pressman and apprentice | none (unnamed) | none | none |
| 9-horned-page | horned | reader's hands turn a page showing a printed horned devil | none | none | none |
| 10-bowl-last | close | empty hall, the bowl left on the table, silhouette beyond the door | none | none | none |

Characters: Helmold is the only figure with a sheet (recurs in 5 and 6). Zcerneboch is never a character: a featureless
silhouette stand-in (style sheet ban: no horns, no face). Feasters, the speaker, the woman, the pressman, the apprentice,
the reader and the priests are one-off figures described in full in their prompts.

## Research: Helmold
- Fact sheet: "a Christian priest of Bosau; he calls the custom a 'mirabilis error', a strange error" [S1 I.52], [S2];
  he wrote between 1164 and 1168, the chronicle runs to 1171 [S2 p. 177-178], [S1 preface].
- Not stated in the sources: his age, face, build, hair, clothes. Every look detail below is a design choice.

## Character sheets
### Helmold (`art/characters/helmold/`): new, made 2026-12-08 (this run)
- Plan has no `wear` for Helmold, so a single dressed sheet (template 1), not a neutral one; no wardrobe.
- Design choices (flagged): about fifty; lean, rounded scholar's shoulders; pale weathered skin; long narrow face, deep-set
  grey eyes, heavy dark brows, clean-shaven, stern disapproving mouth (from "mirabilis error"); clerical tonsure with
  greying dark-brown ring of hair (the plan's brief); ankle-length plain dark brown-black wool cassock with a flat hood,
  narrow leather belt, dark leather shoes; ink-stained right fingertips; no jewellery or cross. The plan's brief says
  "dark wool habit"; I painted a plain priest's cassock, since Helmold was a parish priest (presbyter) of Bosau, not a
  monk in the sources; the owner can ask for a monk's habit instead.
- Model GPT Image 2.5 Flare, text2image, 16:9, 4k, medium, png: 20 credits. OpenArt: Personal Project / chernobog.
- History ID: 52QWHDKZxWTKZFFwj8c5, resource `resource:1OwSFEcLC2mTQLhZK92c`. Saved as
  `art/characters/helmold/helmold-sheet-v1.png` + `.jpg`; prompt and review in `helmold-sheet.md`.
- Verdict: usable. Clean layout, one head and two arms everywhere, face consistent, tonsure clear. Small misses: hair
  reads brown rather than greying, looks nearer 45 than 50, shading softer than the house style, ink stains barely
  visible. Waiting for the owner's review at gate 2.

## Scene paintings (2026-12-09, this run): waiting for gate 2
Model GPT Image 2.5 Flare, 9:16, 2k, medium, png. OpenArt: Personal Project / chernobog. Prices checked with
openart_model_cost: text2image 10 credits (no sheet figure), image2image with the Helmold sheet 24. Total 8 x 10 + 2 x 24 = 128
(the estimate above assumed 24 for every painting: 240; the actual cost is 112 lower). Prompts: template 2 with the STYLE block; figureless
paintings as text2image with every figure described in full; 5 and 6 as image2image with `resource:1OwSFEcLC2mTQLhZK92c`
(Helmold sheet v1). Exact prompts are stored with each OpenArt history id.
Fact check: the sources library has no Slavic texts, so the briefs were checked against the fact sheet's lines and Latin
quotes ([S1 I.52]); nothing in the plan's briefs contradicts them. Everything not in the sources is a design choice, as
labelled in each brief.

| Plan id | File | History id | Resource | Credits | Verdict |
|---|---|---|---|---|---|
| 1-hook-shadow | scene-1-hook-shadow.png | i4dbZeEDmVc75jMEZ3Ve | resource:Gv2vokSuqU7I4vRhTUUO | 10 | Hit. Featureless black giant with a gold rim, arm reaching toward the lit hall far below; no horns, no face. Seen side-on, not from behind its shoulder. |
| 2-feast-bowl | scene-2-feast-bowl.png | narsZs05xGDm3QTANv9s | resource:DYbAx5bqZigV7lXkwBAJ | 10 | Hit. The bowl is handed from the bearded man to the woman; the hall is cheering with tankards raised. No idols. The table also has food bowls (design). |
| 3-curse-bowl | scene-3-curse-bowl.png | qSg8dDXEKDnLXwzA19sk | resource:X6hSoBpvAjAxLDl1WqoO | 10 | Hit. Strong: the speaker holds the bowl overhead, shouting; the frightened faces, the boy and the woman react. The style is close to the house planes. |
| 4-fortune-fields | scene-4-fortune-fields.png | FLmvEGx1R1nXUZYOLYZB | resource:BblEH5dXU1a3gBUQwAcl | 10 | Hit. Gold harvest on the left (the child waves on the cart, the woman holds up a basket); on the right, the storm, hail and lightning, a reaper runs, thatch flies, a cow bolts. No god shapes in the sky. |
| 5-helmold-writes | scene-5-helmold-writes.png | fnSJX8RBFYdUPqj5mYAO | resource:QCv9i9YQBp2D7ZLFQM6f | 24 | Hit. Matches the sheet (tonsure, long face, brown habit with a cowl). Writing by candle, crucifix, arched window. His expression is stern, though milder than "disapproval"; the robe reads as a monk's habit (see the sheet note). |
| 6-quote-ink | scene-6-quote-ink.png | bKGhhLrWHucxyK6jjonz | resource:v6peLUZB4gLqIuG59JwA | 24 | Hit with one miss: an ink bead falls from the nib beside the wet last word; the script is illegible; a horn inkhorn; ink-stained fingers. MISS: the quill has a metal dip-pen nib (later period; a 12th-century quill is cut from the feather itself). Fix: an edit or a code touch-up of the nib if the owner minds. |
| 7-nothing-clearing | scene-7-nothing-clearing.png | ghwT0nIT36Xu7eYIBfSB | resource:d7KyjiGC682UVt0xPMO2 | 10 | Hit. Lit temple, bearded idol, two white-robed priests with bread and a jug, a villager with a goat; the right half is an empty moonlit clearing with an owl. Note: the goat has small natural horns, and a carved beast head sits on the roof ridge (design); no horned figure. |
| 8-print-shop | scene-8-print-shop.png | 0fIGHxeznNOgR3NwLJ9H | resource:0dnVDqC9xG556Yse4Erb | 10 | Hit. The pressman hauls the bar; the apprentice hangs a fresh sheet on the line; the sheets are illegible blocks; book shelf, ink balls. |
| 9-horned-page | scene-9-horned-page.png | KLS6WDQonxZ9TultE0i1 | resource:qZcDPoti4sf15bwN4K1p | 10 | Hit. Flat printed devil (ram horns, bat wings, red eyes, flames) in a gilded border; a hand turns the page; the bowl stands beside the book. Small miss: this bowl is deeper than the shallow one in 2 and 3. |
| 10-bowl-last | scene-10-bowl-last.png | d6RWXDyIXFAxYhBJNRFg | resource:HHqThQ6y76frZ7o8Yxfi | 10 | Usable. Empty hall, embers, one bowl lit on the table, the woman turning away pulling her shawl tight; the silhouette stands in the moonlit doorway. Misses: the silhouette has no gold rim light and reads as a small cloaked person rather than painting 1's giant shape; the bowl is deeper than in 2 and 3; the lower third is plain table (fine for captions). |

None of the paintings was edited in code; each `resource:<id>` above is the clip start frame for its painting.
`scenes-contact.jpg`: all ten in plan order.

## AI clips (2026-12-09, this run): made and reviewed, waiting for gate 3 (clips)
PixVerse V6 (`pixverseV6`), image2video, 720p, 5 s, no audio: 70 credits each (openart_model_cost at those settings),
10 clips = 700 (the confirmed estimate). OpenArt: Personal Project / chernobog. Start frame of each clip = its approved
painting, via the resource ids in the table above (none edited in code, so no upload). The openart batch tool was refused
in this run, so clips were submitted one by one; the plan's limit is 8 videos running at once, so 9 and 10 went in after
the first round finished.
Lore check: no object in these ten scenes moves by itself or carries anyone in the source ([S1 I.52], [S2]); no "lore wins"
exception. Props: the bowl (2 passed from hand to hand, 3 held overhead and never released, 9 set on the table and still,
10 set down by the woman and still), the cart (4, stays put), ink pot / inkhorn and parchment (5, 6, stay put; only the
quill moves in his hand), the idol (7, stays upright), the press (8, only bar, screw and platen move under the pressman's
hands). Nobody in these scenes is dead, asleep or unconscious. The black god is only ever the featureless silhouette (1, 10).
Where the painting and the plan's clip brief differ, the prompt follows the painting: 1 is seen side-on (the push-in is
"from behind its shoulder" as briefed); 5 has a small black ink pot, not an inkhorn (the horn inkwell is in 6); 9 has the
reader's other hand holding the book, not resting on the table.

| Plan id | Clip name | History id | Credits |
|---|---|---|---|
| 1-hook-shadow | clip-scene-1-hook-shadow | 7ZcE8uLnOPlwpYohLm34 | 70 |
| 2-feast-bowl | clip-scene-2-feast-bowl | CtspiVbxshPX8voxpQ2B | 70 |
| 3-curse-bowl | clip-scene-3-curse-bowl | hlYbCXrVkSDyUh2WMeEh | 70 |
| 4-fortune-fields | clip-scene-4-fortune-fields | 2wwhND90j8pgC3JRk8tS | 70 |
| 5-helmold-writes | clip-scene-5-helmold-writes | x3lzTMte1tVUacmrRPW1 | 70 |
| 6-quote-ink | clip-scene-6-quote-ink | pGSxnuOObYmrXct1nln0 | 70 |
| 7-nothing-clearing | clip-scene-7-nothing-clearing | u7vLoCiNxtWmXzEmE5zC | 70 |
| 8-print-shop | clip-scene-8-print-shop | e7J3eWJgnlb17y4LLpdZ | 70 |
| 9-horned-page | clip-scene-9-horned-page | Y32o8CI7HPxovZdsQISP | 70 |
| 10-bowl-last | clip-scene-10-bowl-last | 2s2ObngrSgFigGANPyXy | 70 |

### Clip review (frames read at full size, 2026-12-09)
All ten: 5.04 s, 720x1280, keyframes fixed, copied to `renderer/public/assets/chernobog/`. Balance 14,614 -> 13,914 (700).
| Clip | Verdict |
|---|---|
| 1 | Good. The silhouette leans and the arm reaches toward the hall, the gold rim holds, mist and smoke move; the push-in crops the figure at the end. No face, no horns. |
| 2 | Good. The bowl goes from the bearded man's hands into the woman's and on; always held. Fire, smoke and laughter move. The dolly shifts some background faces a little. |
| 3 | Good. The bowl stays in both hands throughout; the speaker shouts and turns his head; the boy and woman react; the push-in from below holds faces. |
| 4 | Good with two drifts: the camera moves in rather than pulling back, and a hatted man runs in from the right foreground (the painting's runners; no new figure type). The harvest side is calm, the storm side is chaos; thatch tears; the cow bolts. |
| 5 | Usable but subtle. He writes, lifts the quill and shakes his head slightly; the ink pot and parchment stay put. Little motion beyond the head and hand; the candle and the shadow move. |
| 6 | Good. The ink bead swells, falls, spreads beside the last word; the parchment and inkhorn stay. Known miss from the painting: the quill has a metal pen nib (not a period quill). |
| 7 | Good. The priests climb and carry the bread and jug into the doorway, the villager and the goat leave frame left, the idol stays, the clearing stays empty, the owl crosses. The pan is slight: the clearing is only seen at the right edge. |
| 8 | Good. The pressman hauls the bar, the platen presses, the apprentice hangs and fetches a sheet. At the end the pressman, not the apprentice, bends to the bed for the sheet; fine. Sheets stay illegible. |
| 9 | Usable. The page turns and settles on the horned devil, which stays flat. Miss: in the second half the right hand lies across the picture and covers part of it; the other hand does not stay put. The bowl stays still. |
| 10 | Usable with two misses. The woman sets the bowl down, pulls her shawl tight and walks to the door; the bowl stays put; embers and smoke move. MISS 1: the camera pushes in on the bowl instead of pulling out. MISS 2: the faint silhouette in the doorway is gone after about 2 s (it should stand motionless). A retry (`-v2`, 70 credits) would take this run past the 700 cap, so it was not made; the owner can ask for it. |

### Prompts (each opens with the lore, then start / middle / end, setting motion, one camera move)
**1-hook-shadow.** In the twelfth century a priest named Helmold wrote down a single sentence about a Slavic god, Zcerneboch,
the black god. Nothing survives of how he looked, so he appears only as a featureless black silhouette with no face and no
horns. Here the vast silhouette stands on a moonlit ridge above a valley and looks down at one small hall glowing far below;
the mood is ominous and quiet. Start: the silhouette stands still, mist at its feet. Middle: it leans slowly forward and its
raised arm reaches further toward the hall, fingers spreading, its gold rim light flickering faintly. End: it holds the reach
while the small hall below stays unchanged. Mist crawls round its feet, the pines sway in the wind, smoke streams from the
hall roof far below, a cloud slides across the moon. The camera pushes in slowly from behind its shoulder. Keep it a plain
featureless silhouette, with the hall, valley and moon as painted. No new figures, no horns, no face, no morphing, no text.

**2-feast-bowl.** A Slavic feast in the twelfth century: at their feasts and drinking bouts the Slavs carry a bowl around the
table. Here the bowl is being handed along in warmth and laughter, before any curse is spoken. Start: the bearded man in the
white tunic holds the shallow wooden bowl in both hands, out across the table. Middle: the smiling woman in the white
headscarf takes it in both hands, so the bowl passes from his hands into hers, and she turns toward her neighbour to pass it
on; the bowl is always held in someone's hands, never floating or sliding. End: neighbours lean in, laugh and thump the
table, tankards swing and rise. Firelight flickers on the faces, sparks rise into the rafters, smoke drifts up. The camera
dollies slowly along the table. Keep the faces, costumes and hall as painted; the same people only, no morphing, no text.

**3-curse-bowl.** At these feasts, Helmold writes, the Slavs speak over the bowl words that are not of blessing but of
cursing, in the name of a good god and a bad god. Here a bearded feaster stands holding the wooden bowl high overhead in both
hands and shouts the curse; the room is tense and afraid. Start: he stands with the bowl raised, mouth open mid-shout.
Middle: his chest heaves as he shouts and he turns his head across the room, eyes wide. End: the feasters flinch, lean in,
grip the table and murmur; the woman in the headscarf clutches a neighbour's sleeve; the boy stares up at him. The bowl stays
in his two hands the whole time and he never lets go of it. Firelight flares and sinks on his face, smoke curls in the
rafters, sparks lift. The camera pushes slowly in from below. Keep the faces, costumes and hall as painted; the same figures
only, no morphing, no text.

**4-fortune-fields.** The Slavs held that all good fortune comes from a good god and all bad fortune from a bad one. Here one
field shows both: golden harvest on the left, a black storm on the right. Start: the harvest is peaceful and the storm wall
looms at the edge of the field. Middle: on the left, reapers swing their sickles, the golden grain bows in the wind, the woman
smiles beside the hay cart and the child sitting on it laughs and waves; on the right, the black storm wall rolls in, hail
whips down and lightning forks. End: the running reapers drop their sacks and flee, the man ducks his head and runs, thatch
tears from a hut roof, a cow bolts. The cart stays where it stands on the left. Clouds race, grass flattens, dust blows. The
camera pulls back slowly. Keep the faces and costumes as painted; no gods or figures in the sky, no new figures, no
morphing, no text.

**5-helmold-writes.** Helmold, a Christian priest of Bosau, wrote his chronicle of the Slavs between 1164 and 1168; in its
chapter on the rite of the Slavs he calls their bowl-and-curse custom a strange error. Here he sits at his desk by
candlelight, writing, stern and troubled. Start: the quill scratches across the parchment in his right hand. Middle: he
pauses, lifts the quill and dips it in the black ink pot, then frowns and shakes his head slightly, his shoulders and head
moving. End: he bends again and writes on. The ink pot and the parchment stay on the desk; only the quill moves, in his hand.
The candle flame flickers, his shadow wavers on the stone wall, wind rattles the arched window and stirs the hood of his
habit. The camera pushes slowly in on his face. Keep his face, tonsure and brown cassock as painted; the same single figure,
no morphing, no new text.

**6-quote-ink.** Helmold writes down the bad god's name, Zcerneboch, that is, the black god; it appears only once in his whole
chronicle. Here, close on his ink-stained hand, he has just written the name in a line of script. Start: the hand holds the
feather quill pressed to the parchment. Middle: the hand lifts the quill slowly from the page and a bead of ink swells at
the nib. End: the bead falls onto the page beside the last word and spreads slightly into a wet black spot, while the hand
hovers. The parchment and the horn inkwell stay where they are; only the quill moves, in his hand. The candle flame
flickers, shadows sway across the page, a small moth circles the flame. The camera pushes slowly in on the wet black word.
Keep the hand, sleeve and script as painted; no new letters, no morphing, no extra figures.

**7-nothing-clearing.** Helmold gives other Slavic gods temples, idols, priests and sacrifices, but gives the black god no
image, no temple, no horns and no story. Here the left half shows a lit temple with a carved bearded idol in its doorway, and
the right half shows an empty dark clearing where nothing stands for him. Start: torches burn at the temple and the clearing
lies dark and still. Middle: the two white-robed priests climb the steps with their bread and jug, and the villager climbs
after them leading the goat by its rope, the goat stepping up the slope. End: the priests reach the doorway as the torches
flare. The carved idol stands steady in the doorway. On the right the clearing stays empty: grass ripples, an owl glides
across, mist drifts. Wind stirs the torch smoke and the white robes. The camera pans slowly from the lit temple to the dark
empty clearing. No figure ever appears in the clearing; no new figures, no morphing, no text.

**8-print-shop.** Around 1538 a chronicle of Pomerania names a white god, and in 1554 a printed book sets the pair side by
side, white and black god. Here, in a sixteenth-century print shop, such pairings are being printed, busy and industrious.
Start: the pressman, hands on the press bar, stands at the wooden screw press while the apprentice reaches up to hang a
printed sheet on the line. Middle: the pressman hauls the bar toward himself, leaning and stepping back, the screw turns and
the platen presses down; the apprentice finishes hanging the sheet. End: the platen lifts, the apprentice hurries to the
press and peels the fresh sheet off, then carries it toward the line. The press frame and table stay where they stand; only
the bar, screw and platen move, under the pressman's hands. The lamp flame flickers, dust drifts in the light, the hanging
sheets sway. The camera pushes slowly in. Keep the faces, aprons and shop as painted; the same two men only, no morphing, no
readable text.

**9-horned-page.** The horned Chernobog people know today is not in Helmold: no image, horns or story of the black god
survives in his text, so the horned picture came later. Here a reader at a lamp-lit table turns the page of a printed book,
and a horned-devil picture is revealed; the mood is uneasy and questioning. Start: the right hand holds the page edge,
mid-turn. Middle: the page turns over and settles, revealing the printed horned-devil drawing in its gilded border, flat and
unmoving like any printed drawing. End: the other hand stays resting on the book's edge, the fingers settling. The wooden
bowl stands exactly where it is beside the book on the table and does not move. The lamp flame flickers, page edges lift and
settle in a draught, shadows shift across the table. The camera pulls out slowly from the page. Keep the book, hands,
sleeves and bowl as painted; the devil picture does not come to life, no new figures, no morphing, no readable text.

**10-bowl-last.** Of the whole Slavic custom, Helmold's one sentence is all that is left: a bowl, a curse, a name. Here, after
the feast, the hall is empty and the fire has burned low; the mood is quiet and uneasy. Start: the woman in the dark shawl
stands at the table with her hand on the wooden bowl. Middle: she sets the bowl down and her hand leaves it, and she pulls
her shawl tight around her shoulders. End: she turns and walks away across the hall and out through the open door into the
night; the bowl stays still on the table exactly where she left it. Embers glow and dim, smoke drifts up, a draught moves
her shawl and the flames; far out in the dark the faint silhouette stands motionless while mist moves round it. The camera
pulls out slowly from the bowl toward the open door. Keep the hall, bowl and woman as painted; no new figures, no morphing,
no text.

## Spend log
| Date | What | Credits |
|---|---|---|
| 2026-12-08 | Helmold sheet v1 (text2image 16:9 4k medium) | 20 |
| 2026-12-09 | Scene paintings 1-10 (8 text2image at 10, 2 image2image at 24; balance 14,742 -> 14,614) | 128 |
| 2026-12-09 | AI clips 1-10 (PixVerse V6 image2video 720p 5 s no audio, 70 each; balance 14,614 -> 13,914) | 700 |
- 2026-12-09 clip clip-scene-1-hook-shadow: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/f410756a-8bd9-4ebc-afb0-b8f3f86facd8_seed965072720_1796845983206_d9e5bc3f.mp4 — 5.042s, 121 frames, 10.3 MB
- 2026-12-09 clip clip-scene-2-feast-bowl: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/4aabbaca-70ba-4445-8633-b3a7eb44352b_seed1202994920_1796845927276_65d4260a.mp4 — 5.042s, 121 frames, 13.1 MB
- 2026-12-09 clip clip-scene-3-curse-bowl: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a6ed7258-9a2f-46e0-9c32-e766dc43a9f1_seed602612635_1796845925048_f2fc9ae2.mp4 — 5.042s, 121 frames, 11.5 MB
- 2026-12-09 clip clip-scene-4-fortune-fields: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a710c6a2-1b2a-48ee-a902-0279562e1c70_seed1577421378_1796845933604_d98b1afe.mp4 — 5.042s, 121 frames, 12.3 MB
- 2026-12-09 clip clip-scene-5-helmold-writes: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/d9da6a79-8e08-49b0-9a03-a135f1dda743_seed1344384801_1796845934803_b3fc4e0f.mp4 — 5.042s, 121 frames, 9.6 MB
- 2026-12-09 clip clip-scene-6-quote-ink: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/3619df17-bd58-4287-a6aa-97abb8e55a2d_seed723960614_1796845942632_c083ae5a.mp4 — 5.042s, 121 frames, 10.4 MB
- 2026-12-09 clip clip-scene-7-nothing-clearing: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/95c3f522-c86f-4eeb-a119-e9a8964d85d3_seed578816663_1796845937734_4599e22d.mp4 — 5.042s, 121 frames, 12.7 MB
- 2026-12-09 clip clip-scene-8-print-shop: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a3ba8bf1-f4c6-448b-8c24-f1af18790249_seed1956670371_1796845944988_24f39726.mp4 — 5.042s, 121 frames, 12.2 MB
- 2026-12-09 clip clip-scene-9-horned-page: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/28fd3823-8d8c-4015-ac27-fcfeb18c4c6a_seed598684059_1796846085431_561a9292.mp4 — 5.042s, 121 frames, 11.5 MB
- 2026-12-09 clip clip-scene-10-bowl-last: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/15a707cb-ef93-422e-b9fd-bf92e0e936ba_seed1876571834_1796846087201_455c98a0.mp4 — 5.042s, 121 frames, 10.2 MB
