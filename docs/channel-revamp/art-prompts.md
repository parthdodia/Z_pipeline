# Channel art prompts: logo and banner

Written 2026-11-30 for the decisions in [`../channel-revamp.md`](../channel-revamp.md): logo direction 1
(scroll and eye), banner option B (one painting made for the banner). The owner generates these in their own
tool. The STYLE paragraph is the channel's house style, word for word from `art/prompt-templates.md`, so the
art matches the videos.

Both images have **no lettering**. "The Lore Scroll" and the tagline are added afterwards in gold Cinzel, the
way `scripts/publish/make_thumbnail.py` does it.

---

## 1. Logo (profile picture, YouTube and Instagram)

**Settings:** square 1:1, at least 2048 x 2048 (scaled down to 800 x 800 for upload), high quality, PNG.

```
A circular emblem for a mythology storytelling channel, painted as a single bold icon, centred in a
square canvas. An old golden parchment scroll is curled around into a perfect closed ring, like a
wreath: the parchment band runs all the way round, its two rolled wooden-handled ends meeting at the
bottom of the ring, slightly overlapping, the paper edges softly worn. Inside the ring, filling about
half of its open centre, is one large, calm, wide-open human eye, seen from the front and
symmetrical: an almond-shaped eye with a heavy upper lid, a glowing warm gold iris made of a few
sharp radiating planes, a deep black pupil, and a tiny bright highlight. A thin crack of pale violet
light runs through the iris like a small lightning fork, very subtle. Faint golden light rays fan out
from behind the eye onto the inner edge of the scroll. The whole emblem (scroll ring and eye) sits
well inside a central circle that covers about 80 percent of the canvas width, with an even margin
of empty background all around it, so nothing important touches the corners or edges. Bold, simple
silhouette that still reads clearly when shown as a tiny circle 100 pixels wide: large shapes, strong
contrast between the gold scroll and the dark background, no fine detail at the edges.

STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged
planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow
shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves.
Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged
painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes.

BACKGROUND: a deep indigo-violet field, darkest at the corners, with a soft warm glow directly behind
the emblem. Nothing else in the background.

Not a 3D render, not photorealistic, not a flat vector logo, not clip art, no tribal tattoo shapes,
no wings, no flames. No text, no letters, no words, no runes, no writing on the scroll, no numbers,
no border, no frame, no watermark.
```

Notes:
- The eye and the violet light keep a link to the old purple eye logo, so regular viewers still
  recognise the channel; the gold-on-indigo palette is the videos' own.
- If the tool keeps drawing writing on the parchment, add "the parchment is completely blank" near the
  start. If the eye comes out creepy, add "a serene, wise, kindly eye".
- The same image, scaled to 150 x 150, can be the video watermark.

---

## 2. Banner (YouTube channel art)

**Settings:** wide 16:9, as large as the tool allows (4K; the upload is 2560 x 1440, under 6 MB), high
quality, PNG.

**Where things must land.** Phones show only the centre strip of the banner, **1546 x 423 of 2560 x 1440**:
the middle 60 percent of the width and the middle 29 percent of the height (from 35 percent to 65 percent
down). Desktops show that full-width middle band. So every face sits on the horizontal centre line, and the
very centre stays calm for the name and tagline. The prompt says this in plain words, since most image
tools cannot take exact coordinates.

```
A wide, cinematic panoramic painting for a mythology storytelling channel: four gods and legends from
four world mythologies, standing in one long row across the image, with a glowing open scroll between
them in the exact centre. Shown from the waist up, all at the same scale, their heads all at the same
height: every face sits on the horizontal centre line of the image, eyes level with the middle of the
picture, so all four faces fall inside the middle third of the image height. The upper third is open
sky; the lower third is their bodies and robes.

EXACT CENTRE: a large, old, golden parchment scroll held open in the air, unrolled horizontally, its
rolled ends to left and right, the parchment completely blank and glowing softly from within, casting
warm gold light onto the figures nearest it. The scroll and a calm band of soft light around it take
up the middle quarter of the image width. No figure overlaps it.

LEFT OF THE SCROLL, from the left edge inward:
(1) ODIN of Norse myth, an old, tall, broad-shouldered king with a long grey-white beard and a
weathered face, one eye open and the other covered by a dark leather eyepatch, a wide-brimmed dark
grey wanderer's hat, a deep blue-grey travelling cloak with a fur collar over iron-grey mail, holding
a tall spear upright. Beside and behind him, the head and chest of SLEIPNIR, his great pale grey
horse, with a flowing silver-white mane; two black ravens circle in the sky above them.
(2) PANDORA of Greek myth, a young woman with light olive skin, dark brown hair in a simple braided
knot, a calm and curious expression, in a soft terracotta-red Greek chiton with a plain gold border,
holding a tall clay storage jar (a pithos, not a box) against her hip, its lid lifted a crack with a
thin wisp of dark smoke rising from it.

RIGHT OF THE SCROLL, from the scroll outward:
(3) ANUBIS of Egyptian myth, a tall god with the head of a black jackal, tall pointed ears, alert
gold eyes, a broad gold-and-lapis collar on bare dark-bronze shoulders, a white linen kilt, holding a
was-sceptre upright.
(4) HANUMAN of Hindu myth, a powerful monkey god with a strong, gentle face, warm reddish-orange fur
and skin, a golden crown, gold armlets and a saffron-orange dhoti, holding a large golden mace (gada)
over one shoulder, his long tail curling up behind him.

All four look toward the viewer or slightly toward the central scroll, calm and dignified, each
clearly different in colour, build and silhouette. Faces are well lit and fully visible, never
cropped, never hidden by props. Behind them, a soft painted horizon of their four worlds blending
into one another: snowy northern mountains on the far left, white Greek columns, desert pyramids,
then Indian temple towers on the far right, all low and hazy so they stay behind the figures.

STYLE: angular, planar-shaded design. Every form is simplified into a few large, flat, hard-edged
planes, like carved wood, with only 2 to 3 tones per surface and crisp, deliberately designed shadow
shapes. Bold geometric shape language: straight lines and angles set against a few graceful curves.
Visible dry-brush painterly texture inside the flat planes, streaky brushstrokes and slightly ragged
painted edges, no outlines. Warm golden key light and soft cool violet-indigo shadow planes.

SKY AND LIGHT: a deep indigo-violet twilight sky, darker toward the top corners, with the warm gold
glow of the scroll spreading outward from the centre.

Wide horizontal 16:9 panorama. Not a 3D render, not photorealistic, not a collage. No text, no
letters, no words, no runes, no hieroglyphs, no writing on the scroll, no numbers, no logo, no border,
no watermark.
```

Notes:
- **Characters.** These are the four the proposal named, one per mythology. Pandora (not Medusa) because
  she has her own video on the channel; Hanuman (not Shiva) because he carries the Hindu videos and the
  Ramayan series. The jar is drawn as a pithos on purpose: the channel's Pandora video says it was never
  a box.
- **If the faces come out too high** (the usual mistake), add "the figures are lower in the frame, the
  top of their heads only slightly above the middle of the image". If a figure gets cropped at the edge,
  add "a margin of sky beyond the outer figures at both side edges".
- **If the tool refuses a name** (some refuse named gods), describe the figure without the name;
  the descriptions are enough on their own.
- **If the tool gives several options,** pick the one whose four faces sit closest to the middle line.

---

## After generating

Send me the two images (drop them in `docs/channel-revamp/`) and I will:
1. Add "THE LORE SCROLL" and the tagline in gold Cinzel inside the phone-safe centre of the banner.
2. Make the device previews again (TV, desktop, phone, as `banner_mock.py` did) and a profile-circle
   preview of the logo at YouTube's and Instagram's real sizes, so you can check faces and legibility.
3. Export the upload files: banner 2560 x 1440 JPG under 6 MB, logo 800 x 800 PNG, watermark 150 x 150.

Nothing is uploaded for you; you upload the files and paste the description and Instagram bio from
[`../channel-revamp.md`](../channel-revamp.md).
