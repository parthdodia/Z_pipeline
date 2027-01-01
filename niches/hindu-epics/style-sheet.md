# Style sheet: hindu-epics

One look for both epics. Colours, font, voice and limits live in `config.json`; this file is the part code can't check.
Painting and clip rules for every video are in `art/README.md`; join rules are in `docs/seamless-joins.md`.

**Painted look:** full-screen paintings in the bronze-gold style: angular planes like carved wood, warm golden key light,
violet-indigo shadows.

## Characters
- Every design is our own. Never based on a TV serial's or film's casting, costumes or posters.
- Recurring figures keep one sheet across the channel, so viewers recognise them: Rama, Sita, Lakshmana, Bharata, Hanuman,
  Ravana, Krishna, Karna, Bhishma, Arjuna, Yudhishthira, Draupadi. When clothes change with the story (palace, exile,
  war), use a neutral sheet plus wardrobe items, from `art/wardrobes/hindu/` first.
- Supporting characters never resemble the main character of that video (skin, face, hair, crown, jewellery, garment
  colours).
- **Shiva and Vishnu in new videos:** light or silhouette, never an invented face. Krishna and Rama are shown as people.
- **Krishna:** a peacock feather upright in his topknot in every painting, except when he wears a crown. The feather is
  later tradition, so briefs call it a design choice. His dress follows the story moment; use the text where it describes
  it (yellow robes at his death, Ganguli 16.4.7).
- On a battlefield every fighting warrior wears armour, and no two share it (`art/README.md`, "Battle dress").
- Revered figures are painted with dignity: no comic poses. Violence is shown by its moment, not its wound.
- **Draupadi:** her face, the silent elders, the dice on the floor. Never disrobing imagery.

## Check in every painting and clip
- Hands: five fingers, a believable grip.
- Bows: the string runs to both tips.
- No extra arms or limbs, unless the text gives a figure more.
- No gore in close-up.
- Every detail comes from the fact sheet and the cited verse, read literally. Where the text is silent, the brief says "a
  design choice".

## Opening frame
- **The screen hook sits in the bottom third, so the character's head and main body, and the action, stay in the top two
  thirds** (owner, 2027-01-01). The brief says so, and keeps the bottom third calm: cloth, ground, water, smoke or dark
  background, never a face, a hand or the key object. The first take keeps that framing for its first 3 seconds.
- Painting 1 is close on a face, an eye or an impossible object (`plan.opener`). The face is large enough to read on a
  phone with the sound off.
- The camera is already moving in the first frame.
- Never lead with Krishna's chariot.

## Camera
- One Vivix take per two paintings. The camera never stops: brisk push-in, crane, arc, parallax.
- The world stays alive: people breathe and react, and at least three things around them keep moving. The dead stay still.
- Every hand-over is one continuous move through a bridge: one thing fills the frame (a face, a blade, a flame, a robe, a
  wave) and the next painting opens on its match, large in frame. Vary the kind from one hand-over to the next.
- At most 3 quick transitions, over the words, never cutting a word. Hard cuts and insert crops are off.
- Every painting names its move, with the hero move on the reversal or the payoff. For example, a **low-angle push** for a
  vow, a **crane-down** from the battlefield to one figure, a **pull-back** from the dice to the whole hall, a **short
  arc** for two people facing each other, **overhead** for a closing formation. Never a 360 orbit, a drone fly-through or
  a spiral.
- The strongest visual change is at the reversal.
- The last take lands on take 1's real first frame.

## Recurring places (config `format.locations.recurring`)
Each gets one sheet in `art/locations/hindu/` the first time a video needs it (20 credits, inside that video's cap). The
description comes from the fact sheet where the text says anything; the rest is a design choice, noted as one.
- Ramayana: `hindu/ayodhya`, `hindu/mithila`, `hindu/lanka`
- Mahabharata: `hindu/hastinapura-sabha`, `hindu/kurukshetra` (made), `hindu/dwaraka`, `hindu/prabhasa`
- Both: `hindu/forest-hermitage`; also made: `hindu/ganga-bank`, `hindu/mahendra-hermitage`, `hindu/sal-forest-clearing`

## Pacing
- Something changes every 2-4 seconds: a camera move, a label, a sound, a hand-over. Nothing stays the same for more than
  4 seconds.
- The shortest sentences come just before the payoff.

## On-screen text
- **Screen hook:** 3-6 words in the bottom third, from the first frame for 3 seconds. Yatra One, flat cream `#F3E5C3`, one
  noun in gold `#E8B64C`, dark outline, no glow. Captions start after it. The script marks the gold word in stars:
  `HE REFUSED THE *THRONE*`.
- **Labels:** Shirorekha Mandir in the same colours. A one-row tag for about 3 seconds: a name, place, time or moment.
  Title at most 18 characters, caption at most 30, at most two names, no full stops.
- **Never a source on screen.** The one exception is the folk-tale label: `TRADITION, NOT VYASA` or `TRADITION, NOT
  VALMIKI`.
- **Names first:** a person or place the voice gives only by role gets its name on screen where it first appears.
- **Time jumps** are worth a label ("36 YEARS LATER").
- **The verse** (Ramayana videos that have one): in the scene where it is spoken, first half as title, second half as
  caption, exactly as in the fact sheet, in Nirmala UI.
- The hook and the climax line stay clean.

## Captions
- Uppercase Cinzel, up to 4 words at a time, the current word in pale gold `#f3cf6a`, above the platform buttons and clear
  of faces.

## Cover and thumbnail
- Painting 1 plus the screen hook, in the same lettering (Yatra One, palette `cream-gold`), on every video.

## Music and sound
- An ElevenLabs loop in the hindu style, low under the voice, swelling at the reversal. No lyrics.
- One sound effect per scene at most, only for what is in the picture or the text: a bowstring, a conch, fire, rain, a
  murmuring hall. The reversal, loop and quick-transition sounds count towards it. In the first 3 seconds only one impact,
  and only when the hook is bodily. validate-storyboard checks both (config `sfx.maxPerScene`, `sfx.openingSec`).
