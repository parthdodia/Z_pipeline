# Style sheet: mahabharata

Colours, font, voice and length limits live in `config.json`. This file is the part code can't check: how the
videos should feel. The painted look is the channel's (`niches/ramayan/style-sheet.md`, `art/README.md`).

**Painted look:** full-screen paintings in the bronze-gold style: angular planes like carved wood, warm golden key
light, violet-indigo shadows. On-screen text stays gold, serif, spaced.

## Characters
- Every design is our own. Never based on a TV serial's or film's casting, costumes or posters (B.R. Chopra,
  Star Plus or any other).
- The recurring cast (Krishna, Karna, Bhishma, Arjuna, Yudhishthira, Draupadi) keep one sheet across the whole
  series, so viewers recognise them. Characters whose clothes change with the story (court, exile, war) get a
  neutral sheet plus wardrobe items, from `art/wardrobes/hindu/` first.
- Supporting characters never resemble the main character of that video (skin, face, hair, crown, jewellery,
  garment colours).
- **Krishna (owner, 2026-12-19):**
  - His signature peacock feather (Krishna's own wardrobe item `peacock-feather`) is upright in his topknot in every
    painting, whatever else he wears. When he wears a crown, there is no feather.
  - The feather is later tradition (the Vrindavan Krishna of the Bhagavata Purana and temple images), not the
    Mahabharata. Briefs flag it as a design choice.
  - His dress follows the story moment, not one outfit for the whole video: the same outfit within one continuous
    event, a different one when years pass or the setting changes. The text gives his dress rarely (yellow robes at
    his death, Ganguli 16.4.7); use it where it does, and label the rest as design choices.
- Deities and revered figures are painted with dignity: no comic poses, no gore. Violence is shown by its moment,
  not its wound (Eklavya's knife at the thumb, not the cut; Ashvatthama's forehead, not an open wound in close-up).
- **Draupadi (video 10):** her face, the silent elders, the dice on the floor. Never disrobing imagery, in any
  painting, clip or thumbnail.

## Camera: one take with camera-led takes (owner, 2026-12-15 and 2026-12-16)
- One Vivix take per two paintings. The camera does the moving (brisk push-in, crane, arc, tracking, parallax);
  the world stays alive (owner, 2026-12-21: everyone alive breathes and moves a little, the people around react, at
  least three things in the surroundings keep moving, the camera never stops; `art/README.md`). Joins are superimposed bridges (`niches/gods-doomsday/style-sheet.md`, the model).
- **Hard cuts and insert crops: off** (owner, 2026-12-21, after Gandhari's preview: the cuts with their frozen holds
  and the 1 s close-ups felt sudden). Every join, the reversal and payoff included, is a bridge; the loop lands on
  take 1's real first frame.
- Never lead a video with Krishna's chariot.
- **Camera moves (owner, 2026-12-21; `art/README.md` "Camera moves"):** every painting names its move; the hero
  move sits on the reversal or the payoff. Examples: a **low-angle push** for Drona demanding the thumb, Bhishma's vow,
  Krishna answering Gandhari; a **crane-down** from Kurukshetra to one figure, or from the sabha to Draupadi; a
  **pull-back** from the dice to the whole hall, or from the thumb to Eklavya alone; a **short arc** for Kunti and Karna,
  Karna and Indra; **overhead** for the Chakravyuha closing or the fallen field. Never a 360 orbit, a drone fly-through
  or a spiral.

## Recurring places (owner, 2026-12-21; config `format.locations.recurring`)
The places the series returns to; each gets one location sheet (`art/locations/hindu/`) the first time a video needs
it. Its description comes from that video's fact sheet where the text says anything; the rest is a design choice,
noted in its basis.
- `hindu/hastinapura-sabha`: the Kuru assembly hall at Hastinapura (the dice game, Draupadi's question).
- `hindu/kurukshetra`: the battlefield (Bhishma, Abhimanyu, Jayadratha, Karna, Drona).
- `hindu/dwaraka`: Krishna's city by the sea (Gandhari's curse, its payoff).
- `hindu/forest-hermitage`: a forest hermitage with its huts (the exile years).
- `hindu/sal-forest-clearing`: a clearing in a sal forest, no huts (made for Eklavya's thumb, 2026-12-21; used by six of
  its paintings, so it needs no place on this list; any later forest scene without a hermitage reuses it).
- `hindu/prabhasa`: the shore where the Yadavas fell.

## Hook
- **Screen hook (pipeline v3.1):** 3-6 words in large white capitals with a gold rule, on from the first frame for
  3 s. A paradox, never the title, never the spoken words ("SHE CURSED A GOD", "THE PRICE WAS A THUMB").
- **The first frame:** a face, an eye or an object, close (`plan.opener`): Gandhari's blindfold, Eklavya's knife,
  Ashvatthama's forehead.
- The spoken hook is a statement of at most 12 words (series plan hooks, checked against the fact sheet).

## Pacing
- A visual change every 2-4 s: a camera move, a label, a sound hit, a seam. Nothing on screen
  stays the same for more than 4 s (validate-storyboard warns; config `format.maxStillSec`).
- The hook scene stands alone, under 3 s.
- The shortest sentences come just before the payoff.

## On-screen text
- Short phrases in gold capitals, never full sentences.
- **Context labels (owner, 2026-12-11 and 2026-12-12):** a one-row chapter tag (title at most 18 characters,
  caption at most 30) for about 3 s. Only a name, place, time or moment; never a source; at most two names in a
  row; no full stops.
- **Names first:** a person the narration gives only by role gets the name on screen where they first appear
  ("SHIKHANDI" / "AMBA REBORN", if the fact sheet says so).
- **Time jumps** are worth a label here: many payoffs land decades later ("36 YEARS LATER").
- No verse on screen for now (no Sanskrit text in the library).

## Captions
- Uppercase serif, 3-4 words, the current word highlighted in pale gold.

## Visual mix
- Open on the curse's or the choice's strongest image. The payoff may return to an earlier painting, now seen
  differently.
- Stats only for real numbers from the source (36 years, 100 insults, if the text says so).

## Music and sound
- A score for each video in the hindu style, looped, with its climax on the reversal, low under the voice.
- Sound effects (real CC0 recordings, added by Fill) only for what is in the picture or the text: conches, bows,
  chariot wheels, fire, wind.
