# Art notes: mokosh (No Story of the Goddess Mokosh Survives)

Pipeline v3.0. Script `ideas/slavic/mokosh.script.md` (approved, gate 1). Plan `storyboards/mokosh.storyboard.json`.
OpenArt: Personal Project / folder `mokosh`.

## Budget estimate (step 1b), 2026-12-10
Cap `format.budgetCredits` 1,200. Ledger before this run: no OpenArt spend for mokosh (Claude runs only).
| Item | Count | Credits |
|---|---|---|
| Character sheet: Mokosh (idol) | 1 | 20 |
| Wardrobe sheet: Mokosh | 1 | 20 |
| Scene paintings (each one reference at most: only Mokosh has a sheet; Vladimir, Perun, Paraskeva described in full) | 10 | 240 |
| AI clips (one per beat, `maxClips` 10) | 10 | 700 |
| **Total** | | **980** (under the cap; no trims) |
Paintings with no figure (5, 6, 7, 9) and the one-figure ones without a sheet (2, 8) are priced at 24 to be safe.

## Beats (from the plan)
| id | scene | brief (short) | figures | wear | sheets |
|---|---|---|---|---|---|
| 1-hook-hill | hook | dusk hill, six idols in a row, carpenters finishing, Mokosh last, slender, faceless | Mokosh | - | mokosh |
| 2-kiev | hill | Vladimir at the palace gate pointing up the hill, ox-carts with wrapped idols | Vladimir | - | none (described) |
| 3-idols | idols | men haul Perun's idol upright (silver head, gold moustache), the others on rollers, Mokosh last | Perun, Mokosh | - | mokosh (Perun described) |
| 4-goddess | goddess | low camera at Mokosh's feet, the five male idols tower, crew packing up | Mokosh | - | mokosh |
| 5-sacrifice | sacrifice | crowd offering before the idols, a monk (the chronicler's voice) refuses | - | - | none |
| 6-spinning | spinning | 19th-c. hut, a woman sets her spindle down on a Friday, a shaft of light | - | - | none |
| 7-rule | rule | a scholar's hands lay a red cord between two open books | - | - | none |
| 8-saint | saint | chapel, icon of Paraskeva, women lighting candles | Paraskeva | - | none (described) |
| 9-kitchen | you | a family kitchen, a grandmother telling a story | - | - | none |
| 10-hill-habit | name | split frame: the idols at dawn above, the woman laying a spindle below | Mokosh | - | mokosh |

Characters: main (recurring) Mokosh, as her carved idol (1, 3, 4, 10). One-off: Vladimir, Perun (idol), Paraskeva (icon), the crowd, the monk, the women, the scholar's hands, the family.
This run (owner's pick on the Art card): Mokosh sheet + Mokosh wardrobe only. Nothing else.

## Research (step 3)
Fact sheet `ideas/slavic/mokosh.sources.md`, Characters: "Mokosh: a name in the 980 idol list, the only goddess there; the
Chronicle gives her no look, domain or story [S1 6488], [S3]; not stated: appearance, attributes, regalia (design choices)."
Gimbutas [S3] (story 11) links the name to moisture and to spinning and plaiting: a scholar's reading, not a source about
her look. The source library has no Slavic texts (fact sheet header), so there is no primary text to read further.
Everything on both sheets is therefore a design choice, listed in `art/characters/mokosh/mokosh-sheet.md`.

## Character sheets and wardrobe (step 4)
See `art/characters/mokosh/mokosh-sheet.md` and `wardrobe/wardrobe.json`.
- Mokosh sheet v1: 20 credits, history `6AaDvJbjkjQWmKdFQ4kh`, resource `AtQjSNj7EKueG9SICbOn`. The pale lime-wood idol with a
  blank face and long braid, neutral. (First try `88GiaPjXRFk7PDCBxrdX` refused by the safety filter, not charged.)
- Mokosh wardrobe v1: 20 credits, history `1mrSZcQXIkwoUD9rolL0`, resource `S8n5ubRl4GeoCISiGJqH`; 9 items, sets feast /
  flax / shared, all design choices. Not used by the plan (no `wear`; briefs say nothing on or in her hands).
- Spent this run: 40 credits (balance 12,885 -> 12,845). Video total so far: 40 of 1,200.
- Stopped here (pre-step of gate 2). No scene painted.

## Scene paintings (step 6), 2026-12-11
Studio Art-card run: the 10 planned paintings, sheets and wardrobe used as they are (unchanged, not re-made).
GPT Image 2.5 Flare, 9:16, 2k, medium, png, Personal Project / `mokosh`. Prices checked first with `openart_model_cost`:
image2image with the Mokosh sheet (`resource:AtQjSNj7EKueG9SICbOn`) 24; text2image (no sheet in the picture) 10.
Template 2 STYLE block word for word; every other figure (Perun's idol, the four other idols, Vladimir, all people,
Paraskeva's icon) described in full in the prompt. Wardrobe not used (plan `wear` is `{}` everywhere).
Fact check: the source library has no Slavic texts (fact sheet header), so the briefs were checked against the fact
sheet lines they cite only; no verse could be re-read. Design choices are the plan's own, flagged in its briefs.

| painting | mode | credits | history | resource | verdict |
|---|---|---|---|---|---|
| scene-1-hook-hill | i2i, Mokosh sheet | 24 | `lndZehI9F20dmvutg6jz` | `2mOZqtkKG48e4sNabMjI` | hit |
| scene-2-kiev | t2i | 10 | `8VYI5kGEkc4l9wXgB72Y` | `BJ1d1mOaz9ol9LDb8L21` | hit |
| scene-3-idols | i2i, Mokosh sheet | 24 | `gulvH0BnuXyTZDJ4nQ7v` | `2IBTyWb0uJe50vtcoWo5` | hit, small flags |
| scene-4-goddess | i2i, Mokosh sheet | 24 | `YCWxnV6oIKWSlcE2BI1f` | `jFZZOpKDtY6WIZjGNBc6` | hit |
| scene-5-sacrifice | t2i | 10 | `dGsasf5R9uwbw9zHRBbN` | `6TinWxMHnQTmbJMYhDcs` | hit, small flag |
| scene-6-spinning | t2i | 10 | `CyZX8htWy5dN0QWmZbsw` | `L4hJiC6D6kB7Us1cmNEq` | hit, small flag |
| scene-7-rule | t2i | 10 | `4V6Pti0p5wBwatzc5uED` | `PCJ6V7SA1MWMnbcHrxms` | hit |
| scene-8-saint | t2i | 10 | `pqy0cG0ROuU5v1jXHb0I` | `FVAZsNkCExoJhgJjEuIF` | hit, small flags |
| scene-9-kitchen | t2i | 10 | `B0mOp9AU0z6wFxRSicOs` | `e5JqK25vNzOHkrsrbIpE` | hit |
| scene-10-hill-habit | i2i, Mokosh sheet | 24 | `j68REhYBqrA9il4m9nHy` | `qYQbqYLOnbju5z5vWe1u` | hit |

Prompts: full text in each OpenArt history (one per painting, written from its plan brief).

### Review (step 7)
- **1-hook-hill**: six idols in a row, the first with the silver head, the pale braided Mokosh last at the right, narrower;
  a carpenter kneels with a mallet at her post, two men with rope and hand cart, a torch-bearer, crows lifting off. No faces.
  Matches the brief. Note: the five male idols are hooded and blank-faced here (as the brief asks), but have carved
  bearded faces in 4 and 5 (see below).
- **2-kiev**: Vladimir at the open gate pointing up the hill, red tunic, blue cloak, gold clasp, no crown; two ox-carts
  with wrapped posts, diggers on the crest, guards and courtiers. Strong. The hall roofs read a little Norse.
- **3-idols**: men haul Perun's idol upright on ropes, a pry-pole at the base; silver head (reads like a helmet) and a big
  gold moustache. Four dark idols and the pale Mokosh last, propped on rollers (leaning, not quite flat). Flags: only 5
  haulers visible (brief: 8); the far town has a tented/domed church shape, an anachronism for pagan Kiev in 980.
- **4-goddess**: low camera at Mokosh, braid and blank face clear, five broad male idols tower (silver head on the
  first); a man tamps her post with a pole, one carries a rope, one, hand on hip, looks up. Strong. The male idols have
  carved bearded faces (brief only says "faces in shadow").
- **5-sacrifice**: crowd with sheaves, loaves and a lamb, fire on a stone at the silver-headed first idol (gold moustache
  too), Mokosh last and pale; the monk on a mound, palm out, scroll in hand, in shadow. Strong. Flag: domed church shapes
  in the far town again (980).
- **6-spinning**: the woman on the bench lays her spindle down, head bowed; the older woman by the stove hushes; icon corner
  with lamp; a shaft of gold light with dust across the floor. Flag: the light comes from the right, not through the open
  door, and the women are not clearly "making way" for it. No figure of the Virgin, as asked.
- **7-rule**: two open books (old and new), illegible print, a finger on the left page, a red cord laid across to the
  right page; spindle with flax and an inkwell on the desk, brass lamp. Matches. Lower third is dark desk and sleeves.
- **8-saint**: icon in a gold frame (red veil, halo, cross), a woman in a grey shawl lighting a candle from the hanging
  lamp, two women behind with candles, cold window with the hill. Flags: the icon closely resembles a Virgin (Theotokos)
  icon, so viewers may read it as Mary; the hill crest in the window has a small dark cluster (meant to be empty);
  she lights the candle with one hand, the other on her chest rather than crossing herself; she half-kneels.
- **9-kitchen**: grandmother mid-story with both hands up, knitting on the oilcloth, the girl chin-on-fists, father at
  the pot grinning, mother with bowls. Lively and clear. Its style is softer and rounder than the planar house style.
- **10-hill-habit**: split by a fog band: six idols at dawn (silver head first, braided pale Mokosh last), one crow;
  below, the woman (cream blouse, red skirt) lays the spindle on the stone doorstep, looking up at the hill. Matches.
  Her kerchief is pale here, dark in 6.
- Consistency across the idol paintings: the male idols are blank-faced in 1 and 10 but bearded in 3 (Perun), 4 and 5.
  Mokosh herself matches her sheet in all four.

Spent this run: 156 credits (balance 12,845 -> 12,689). Video total so far: 196 of 1,200.
Stopped at **gate 2 (scenes)**: waiting for the owner's review in Studio.

## AI clips (step 8), 2026-12-11
Studio Art-card run, after gate 2. PixVerse V6, image2video, 720p, 5 s, no audio, Personal Project / `mokosh`. Price checked with
`openart_model_cost` at those settings first: 70 credits per clip. Start frame = each painting's OpenArt resource from the table above
(no painting was edited in code; there is no `edits/` folder). Every prompt opens with the lore (fact-sheet lines [S1 6488], [S2 p. 284],
[S3] and the scene's script line), then the motion, then the style tail ("Keep the painting's painted illustration style, faces, clothes and
the number of figures exactly; no morphing, no new figures, no text."). Full prompts are in each OpenArt history (and in its `prompt` field).
Objects: torch and mallet move only in the hand; the hand cart rolls only as pushed (1); ox-carts move with their oxen, the wrapped
posts stay lashed (2); Perun's idol moves only by ropes and pry-pole (3); the lamb is carried in a man's arms, nothing slaughtered (5);
the spindle stays where laid (6, 10); books, spindle, inkwell, lamp stay put, the cord moves in the hand (7); the candle moves in her
hand (8); the ladle moves in the father's hand, knitting stays on the table (9). No object moves by itself; **no lore exception**
(no source says an idol, cart or spindle moves on its own).
Painting vs plan brief (adapted to what is painted, no plan change needed): 5 the lamb is carried aloft by a man, not "led bound";
6 the spindle lies on the bench under her fingers (not on a thread she lifts); 8 there is no candle stand in the picture, so "shelf below
the icon"; 4 the three men are tamping, walking off with the rope, and hand-on-hip.

| clip | history | credits | status | verdict |
|---|---|---|---|---|
| clip-scene-1-hook-hill | `RmEKOrsieiuUV5seYZg4` | 70 | fetched | hit: carpenter kneels, rises, walks off along the crest; crows burst; torch flame streams; slow push-in. He passes behind the idols, ends at their feet (small). |
| clip-scene-2-kiev | `y1kpFQhqm76zVMWcjRJ8` | 70 | fetched | partial: carts, oxen and diggers move; but **Vladimir himself** turns and walks out through the gate (no guard strides out), and the pull-out shows a gate lintel that the painting does not have (layout change). Face stays true. |
| clip-scene-3-idols | `Lqjr0PrhByIVT8DgLz0T`, retry `l57Wq0YteX027NjKRgO1` | 0 (both refused, refunded) | **FAILED twice** | PixVerse: "The uploaded image is not compliant" on the start frame (the painting is `resource:2IBTyWb0uJe50vtcoWo5`). No clip made. |
| clip-scene-4-goddess | `ca6zVXBLIzUDMsuy8YnP` | 70 | fetched | hit: left man tamps, straightens, looks up; middle man walks off with the rope; right man follows; dust and gold light; tilt-up. |
| clip-scene-5-sacrifice | `ux1cGjcrVqzlWfLhY5XI` | 70 | fetched | hit: arms rise, the lamb is carried forward and out of sight behind the crowd, monk lowers his hand and turns away; fire, smoke, sparks. No killing. |
| clip-scene-6-spinning | `UvmssWrgSl2FKTGTCac5` | 70 | fetched | hit: both women bow, the older one folds her hands; spindle stays on the bench; light shaft and dust. |
| clip-scene-7-rule | `Z1IukYfNYxI5PIOa5DRU` | 70 | fetched | hit: the cord is drawn taut across to the right-hand page, both hands end on the pages; objects stay put. The finger does not visibly slide. |
| clip-scene-8-saint | `3z2kPJU43dNtle1WhFjk` | 70 | fetched | partial: she lights the candle, crosses herself and bows, but sets the lit candle **on the floor** by the shelf, not on it; the two women behind lower their heads but barely step forward. Icon unchanged. |
| clip-scene-9-kitchen | `HD4embCbiFZmdSXXbTTj` | 70 | fetched | hit: grandmother gestures, then smiles, girl brightens, father laughs at the pot, mother sets the bowl down and smiles. Style stays soft. The grandmother's gesturing calms after the first second. |
| clip-scene-10-hill-habit | `QhSoetuKwBGIZRwYXvDc` | 70 | fetched | hit: woman lays the spindle on the doorstep, looks up at the hill, steps into the doorway; spindle stays; crow crosses; fog and smoke drift. A second small crow shows low on the crest. |

Spent this run: 630 credits (balance 12,689 -> 12,059); the two failed clip-3 attempts were refunded. Video total so far: 826 of 1,200.
Stopped at **gate 3 (clips)**: 9 of 10 clips are ready for the owner's review in Studio; clip 3 has no clip. Not recorded in
`docs/credits-ledger.json` by this run (Studio adds its run entries).
### Clip 3 regeneration attempt, 2026-12-12 (Studio Art-card run, scene-3-idols only)
PixVerse V6, image2video, 720p, 5 s, no audio; price checked with `openart_model_cost` first: 70 credits. This time the start frame was the
painting file itself, uploaded fresh (`studio-tool.mjs file-info` 4,492,342 bytes image/png, `openart_upload_sign` purpose create-video, `upload`,
`openart_upload_metadata_get`; upload `J6e57caQmFmqchcR17mC`, 1296x2304), not the old `resource:2IBTyWb0uJe50vtcoWo5`.
History `izijfLLufbnVnxQXn8s2`: **FAILED** with the same PixVerse error as before: "The uploaded image is not compliant, please replace it
and try again" (`upstream_error` 1002). So three attempts, same refusal, from two different uploads of the same picture: the rejection is
PixVerse's check on the painting's content, not on how it was uploaded. Nothing was fetched; no clip exists for this painting.
Prompt used (lore first, then motion; saved in the history):
> Kiev, 980. Vladimir has begun to reign alone and has idols set up on the hill outside the palace courtyard: first Perun, made of wood, with a silver head and a gold moustache, then four more, and last Mokosh [S1 6488]. In this moment a crew of workmen is raising Perun's idol upright in its pit while the other five idols still lie waiting on rollers; the mood is heavy, straining effort and the weight of something enormous being made to stand.
> Motion: the four rope men on the left lean far back and heave, the ropes snapping taut around Perun's neck; at the right the pry-man shoves his pole against the idol's base, shifting his feet. Perun's idol rises slowly from its slant toward upright, silver head flashing in the low sun. Halfway, the rope man nearest the idol stumbles a step, catches himself and plants his boots, the others pull harder, heads turning up to the idol's face. At the end the idol stands almost upright and settles, shoulders heaving as the ropes slacken a little.
> Objects: the idol moves only as the ropes pull and the pole shoves it, pivoting at its base in the pit; the ropes stay tied round its neck and held in the men's hands; the pole moves only in the pry-man's hands; the other five idols, including the pale last one, lie on their rollers and do not move or roll. No lore exception (no source says an idol moves by itself).
> Setting: dust puffs from the pit edge with each heave, long grass bends, cloud shadows slide over the hill, light glints on the river. Camera: one slow push-in toward Perun's silver head. Keep the painting's style, faces, clothes and figure count exactly; no morphing, no new figures, no text.
Credits: refused before rendering, so expected refund (balance checked at the end of the run). Not recorded in `docs/credits-ledger.json` by this run.
Next step for the owner (not tried: it changes the plan or the picture, which this run may not do): (a) a repaint of scene 3 with the same brief (v2, 24 credits)
that PixVerse accepts, or (b) a clip for this beat on a different video model (another 70-ish credits, owner's choice), or (c) no clip for beat 3 (it stays a
painting with a camera move; the plan allows 9 clips).

- 2026-12-11 clip clip-scene-1-hook-hill: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/7d2c5761-dc97-4e90-8a64-d8da51faa218_seed973869317_1797024090903_457bf471.mp4 — 5.042s, 121 frames, 12.5 MB
- 2026-12-11 clip clip-scene-2-kiev: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/37a061c7-8885-4ed4-9abe-1c528f44b42e_seed2047881527_1797024098264_a18d9556.mp4 — 5.042s, 121 frames, 13.3 MB
- 2026-12-11 clip clip-scene-4-goddess: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/a9721678-03b4-4efd-ad96-fdde041541ad_seed1678101002_1797024098877_8318cfa4.mp4 — 5.042s, 121 frames, 11.9 MB
- 2026-12-11 clip clip-scene-5-sacrifice: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/ab1b7264-c696-42a6-baf9-a495c6ae8da0_seed744516224_1797024107903_3c869afd.mp4 — 5.042s, 121 frames, 13.1 MB
- 2026-12-11 clip clip-scene-6-spinning: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/f1c8686d-78cd-449c-80b4-64db9345a033_seed1154383050_1797024175212_6241fa70.mp4 — 5.042s, 121 frames, 11.0 MB
- 2026-12-11 clip clip-scene-7-rule: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/554a48dd-4f8c-43ed-91ce-913fdcbc8c20_seed805430363_1797024117114_c81f2faa.mp4 — 5.042s, 121 frames, 10.2 MB
- 2026-12-11 clip clip-scene-8-saint: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/13069153-be49-4827-b63b-e03685de22d2_seed1858251269_1797024114056_29c1d63f.mp4 — 5.042s, 121 frames, 10.5 MB
- 2026-12-11 clip clip-scene-9-kitchen: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/8e4e14df-2a0a-439a-bc2f-3ed551859cbb_seed795654815_1797024122750_43b49bbf.mp4 — 5.042s, 121 frames, 12.7 MB
- 2026-12-11 clip clip-scene-10-hill-habit: https://cdn.openart.ai/openart-ai/production/2026-12/create-video/p6budBkmDGYACOk1o7Qr/20f12024-9d94-4dca-bb6f-a7d74673bbde_seed1938881059_1797024244066_b274b83a.mp4 — 5.042s, 121 frames, 13.4 MB

## Scene 3 (3-idols): animated painting instead of a clip (owner, 2026-12-12)
PixVerse V6 refused `scene-3-idols.png` twice ("The uploaded image is not compliant"; both refunded, 0 credits). The owner chose
a free animated painting for now: depth map (`scripts/art/make_depth.py`), ripple mask on the sky and river only
(`scene-3-idols.mask.json`, `scripts/art/make_mask.py`), push-in toward Perun's head (focus 0.38, 0.14), parallax 1.2, sweep.
Storyboard scene "idols" holds it as a kept scene (`keep: true`, plan `clip: false`), so Fill leaves it alone. Preview render:
`animated/scene-3-idols.mp4` (copy of `out/trials/mokosh-scene3-painting/`). Still possible later: edit the idol (broader carved
figure; keep the silver head and gold moustache, [S1 6488]) and make a PixVerse clip (~100-110 credits).
