# Rap style: the default for this niche

The prompts are in `niches/cinematic/rap-styles.json`; Studio sends them word for word with the approved lyrics (**Make
the rap**, Music and boards card). To change a style, edit it there.

| Style | Sound | Reference |
|---|---|---|
| `indian` (the default) | Indian rap voice, English words; dhol, nagara, tabla, shehnai, sarangi, conch, deep bass | `art/videos/karna-vs-arjuna/music/rap-5.mp3` (owner, 2026-12-28: "this sounds good") |
| `epic` | Epic war score: orchestra, war drums, suspense strings, conch, sarangi; Indian rap voice. No dhol, dholak, tumbi or tabla (owner, 2026-12-28: the dice game in `indian` sounded like a Punjabi bhangra mix) | `art/videos/dice-game/music/rap-6.mp3` (owner, 2026-12-28: "this is perfect, this is what i want") |
| `war` | The American-sounding war rap | `rap-4.mp3` (owner, 2026-12-28: the second take of both pairs) |

A prompt gives the style, not the same voice or beat every time. Compare a new take with its reference.

- **One take** per video; another only when the owner asks (owner, 2026-12-28). About 345 ElevenLabs credits.
- When a take skips its last lines, Studio says so and offers a separate ending (about 120 credits), joined on the beat.
- **Lyrics in English.** Hinglish is on hold until the reviews of the first upload are in (owner, 2026-12-28).
- **Beat first, then the rap** (how rap-6 was made, 2026-12-28, in chat; Studio does not do this yet): an instrumental at 120 bpm
  (`beat-1.mp3`, 40 s), then a second music generation with that beat as its `audio` input and the lyrics under one single
  section note, with no drop or verse notes. All 18 lines were rapped with no gaps. About 615 credits for both.
