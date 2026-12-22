# Art prompt templates (Rama style)

The exact wording that produced the approved Kumbhakarna and Ravana sheets and the
"The Brother Who Was Awake" paintings. Fill the `<...>` parts; keep STYLE word for word.
Model: GPT Image 2.5 Flare (`gpt-image-2-5-flare`) on OpenArt, project "Personal Project",
one folder per video.

## STYLE block (every prompt)

> STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat,
> hard-edged planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately
> designed shadow shapes. Bold geometric shape language: straight lines and angles set against a
> few graceful curves. Visible dry-brush painterly texture inside the flat planes, streaky
> brushstrokes and slightly ragged painted edges, no outlines. Warm golden key light and soft cool
> violet-indigo shadow planes.

(On a character sheet, the last sentence reads: "Lighting is identical on every figure and face:
a warm golden key light from the upper left and soft cool violet-indigo shadow planes.")

## 1. Character sheet (text2image, 16:9, 4k, medium, png: 20 credits)

Layout (owner, 2026-12-12): four full bodies (front, three-quarter front, side profile, back) and two
face close-ups (front, three-quarter): six figures in all. Sheets made before this keep their old layout (four full bodies
with both profiles, plus front and profile face close-ups); they stay valid and are not remade.

> A character model sheet from a stylized 2D animated feature film: <NAME, who they are>, in
> <their look for this sheet>. One sheet, two areas, nothing overlapping.
>
> LEFT TWO-THIRDS OF THE SHEET: the same character drawn four times side by side at exactly
> the same scale and height, evenly spaced, each a complete full-length standing figure from the top
> of the <crown/hair> to the bare feet: (1) front view facing the viewer, (2) three-quarter front
> view, the body and face turned halfway toward the LEFT edge of the sheet, both eyes visible,
> (3) side profile facing LEFT, his nose pointing toward the left edge of the sheet, (4) back view.
> <Neutral pose; what the hands hold>. Same costume, proportions and lighting in all four.
>
> RIGHT THIRD OF THE SHEET: two larger head-and-shoulders close-ups of the same face, stacked one
> above the other with a clear gap: top, the face from the front looking at the viewer; bottom,
> the face in three-quarter view, turned halfway toward the LEFT edge of the sheet, both eyes
> visible. They must match the full-body figures exactly.
>
> CHARACTER: <build; skin; face, eyes, teeth; hair; expression; crown, jewellery; clothes and
> colours; weapon. Each detail from the text or flagged as a design choice. For a supporting
> character, end with what they must NOT share with the main character: "He must NOT have ...">.
> The back view clearly shows <back details>.
>
> STYLE: <sheet version of the STYLE block>
>
> BACKGROUND: a plain, flat, warm light-grey parchment background, with no scenery and clear gaps
> between all the figures and faces, so the sheet works as a clean reference.
>
> Horizontal 16:9 sheet. Every figure and face fully visible, nothing cropped, feet and <crown>
> inside the frame. Not a 3D render, not photorealistic, not low-poly. No text, no labels, no
> numbers, no arrows, no border, no watermark.

### 1a. Neutral character sheet (for characters dressed from a wardrobe)
Template 1 with a plain base costume: "<a simple plain sleeveless ankle-length chiton of soft cool
pale grey linen, no border, no ornament, a thin plain cord at the waist, plain sandals>. No helmet,
no headdress, no armour, no weapon, no shield, no jewellery, no cloak, nothing in the hands: both hands
open and relaxed at the sides in every full-body view." Pick the base colour against the character
rules (e.g. Athena: grey, never Arachne's undyed oatmeal). From an existing sheet with an outfit:
image2image from it, "Keep exactly as it is: the layout, poses, background, light, style, and her
identity (face, eyes, skin, hair, build). Change ONLY her costume, to a plain neutral base garment so
her outfits can be added later: remove <each outfit item>...". 16:9, 4k: 34 credits (Athena v3, 2026-11-24).

## 1b. Wardrobe sheet (text2image, 16:9, 4k, medium, png: 20 credits)

> A costume and prop design sheet from a stylized 2D animated feature film, for <NAME, who they
> are>: no person, no body, no face, no head, no hands, no mannequin, no dress form, only the items
> themselves. <N> separate items laid out in a clean, evenly spaced grid, each alone in its own
> space with wide empty gaps of plain background all around it, nothing touching, nothing
> overlapping, nothing cut off by the edge, each shown whole from the front at one consistent
> scale, as if for a costume department:
>
> TOP ROW, OUTFIT ONE (<everyday / court dress>), left to right: (1) <garment, colour, cloth,
> border; "shown full length as if worn by an invisible figure, hollow inside"> ... SECOND ROW,
> OUTFIT TWO (<battle / travel outfit>), left to right: (4) <a clearly different garment, armour,
> helmet> ... BOTTOM ROW, left to right: (8) <signature jewellery and props that go with either
> outfit> ... ALONG THE VERY BOTTOM, laid horizontally with clear space above it: (11) <a long
> signature weapon>.
>
> No other items. <What the character must not have (colours/items of the other characters)>.
>
> STYLE: <STYLE block; last sentence: "Lighting is identical on every item: a warm golden key light
> from the upper left and soft cool violet-indigo shadow planes.">
>
> BACKGROUND: a plain, flat, warm light-grey parchment background, completely empty around every
> item, no cast shadows joining items, no table, no floor, no scenery.
>
> Horizontal 16:9 sheet. Not a 3D render, not photorealistic, not low-poly. No text, no labels, no
> numbers, no arrows, no border, no watermark.

At least two outfits on every wardrobe sheet (`art/README.md`): one row per outfit, shared items
(signature weapons, jewellery, props) below them. An add-on sheet for a character whose wardrobe has
one outfit holds just the new outfit(s) and any missing items. Tag each item's `set` in `wardrobe.json`.
Long items (spears) go along the bottom; pairs (armbands) come out as two pieces. Cut with
`ui/tools/cut_wardrobe.py`, name with `studio-tool name-items` (see `art/README.md`).

## 2. Scene painting (image2image, 9:16, 2k, medium, png: 24 credits with one reference, 38 with two; 33 measured with a kit card + a sheet)

References: each character's sheet as `resource:<id>`, labelled "<Name> character sheet"; or, for a
figure the plan dresses with `wear`, their uploaded kit card, labelled "<Name> kit card" (one reference
per figure either way).

Figure line for a kit card (used for Athena, 2026-11-24, both paintings dressed exactly as asked):

> <NAME> (<first/second> reference, the <Name> kit card, applies ONLY to her): <who, size>. Take her
> FACE, HAIR AND BODY from the character sheet at the TOP of her kit card: <key look>. DRESS HER ONLY
> IN THE ITEMS SHOWN BELOW THE SHEET on the kit card: the <item> (bottom left of the card) worn as
> <...>, and the <item> (bottom right of the card) <held/draped ...>. The plain <base garment> on the
> sheet is only a base and must NOT appear. No <every wardrobe item not on the card>: in this scene
> she wears only <...>. She must NOT have <the other figures' looks>.

Add to FORMAT: "Do not copy the plain parchment background, the sheet layout or the item layout of
the references."

> A single finished illustration from a stylized 2D animated feature film with <N> different
> characters, each taken from his own attached character sheet. The <N> must look completely
> different from each other: never mix their skin, faces, hair, crowns, jewellery or clothes.
>
> <MAIN> (first sheet, the <Main> sheet, applies ONLY to him): <key look from his sheet>. <Size,
> and what he wears or doesn't wear in this beat>.
>
> <OTHER> (second sheet, applies ONLY to him): <full description>. — For a figure WITHOUT a sheet,
> describe them in full instead, contrasting with the main character.
>
> HANDS AND OBJECTS (owner, 2026-12-21): <for every figure, where EACH of his hands is and what it
> holds, e.g. "his left hand grips the bow at arm's length; his right hand is back beside his right cheek
> after the release, attached to his own bent right arm">. <Every countable thing as a numeral and a word,
> where it is and that the number is exact, e.g. "exactly 7 (seven) arrows, no more and no fewer">. <Every
> key prop: where it rests or who holds it>. Nothing else is in the picture: no extra hands, arms, legs or
> heads, no hand without its own visible arm and body, no hand of anyone outside the frame, no figures,
> animals, weapons or objects beyond those named here; nothing duplicated, floating or cut off mid-body.
>
> SCENE: <place, time, architecture (say "ancient South Indian temple architecture" for Indian
> settings, or the model drifts to Gothic or East Asian)>. <Camera position; who is where; the
> action of this beat; mood and light>.
>
> STYLE: <STYLE block>
>
> FORMAT: vertical 9:16 frame for a phone-screen short, cinematic composition with clear
> foreground, middle ground and background layers for parallax. Faces and key action in the upper
> two-thirds; the bottom fifth holds only floor or shadow. Not a 3D render, not photorealistic, not
> low-poly. No text, no letters, no labels, no border, no watermark. Do not copy the plain
> parchment background or the sheet layout of the references.

## 3. Background plate (text2image, 9:16, 2k, medium, png: 10 credits), optional

> A background painting from a stylized 2D animated feature film. SCENE: <place>. STYLE: <STYLE
> block>. FORMAT: vertical 9:16 background plate for a phone-screen animated short. No people, no
> characters, no animals, no figures of any kind. Clear layers of foreground, middle ground and far
> background for parallax, with an open, uncluttered area in the lower middle where a character will
> be placed later. Not a 3D render, not photorealistic, not low-poly. No text, no letters, no labels,
> no border, no watermark.

Lessons: scene paintings usually paint their own setting, so plates are rarely needed; the
Starter plan runs 4 images at a time (submit in rounds of 4).
