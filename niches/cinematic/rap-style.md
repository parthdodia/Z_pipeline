# Rap style: the default for this niche

The prompts are in `niches/cinematic/rap-styles.json`; Studio sends them word for word with the approved lyrics (**Make
the rap**, Music and boards card). To change a style, edit it there.

| Style | Sound | Reference |
|---|---|---|
| `indian` | Indian rap voice, English words; dhol, nagara, tabla, shehnai, sarangi, conch, deep bass | `art/videos/karna-vs-arjuna/music/rap-5.mp3` (owner, 2026-12-28: "this sounds good") |
| `epic` (the default) | Epic war score: orchestra, war drums, suspense strings, conch, sarangi; Indian rap voice. No dhol, dholak, tumbi or tabla (owner, 2026-12-28: the dice game in `indian` sounded like a Punjabi bhangra mix) | `art/videos/dice-game/music/rap-6.mp3` (owner, 2026-12-28: "this is perfect, this is what i want") |
| `war` | The American-sounding war rap | `rap-4.mp3` (owner, 2026-12-28: the second take of both pairs) |
| `chant` (only for a sheet with `"style": "chant"`; untested, Muse review 2026-12-29) | Female lead in Hinglish, first person; a crowd of women chants the two-word answer; epic trap, half-time kick and snare, war drums, dhol, taiko, temple bell, tanpura | None yet: the Amba chorus test comes first |

A prompt gives the style, not the same voice or beat every time. Compare a new take with its reference.

- **One take** per video; another only when the owner asks (owner, 2026-12-28). About 615 ElevenLabs credits, beat and rap.
- When a take skips its last lines, Studio says so and offers a separate ending (about 120 credits), joined on the beat.
- **Lyrics in English.** Hinglish is on hold until the reviews of the first upload are in (owner, 2026-12-28). The one exception is the `chant`
  test (2026-12-29): Hinglish in Roman script, on screen exactly as approved. Studio can't hear it, so its captions sit on
  the beat and the owner checks by ear that every line is there.
- **Beat first, then the rap** (owner, 2026-12-29; as rap-6 was made): **Make the rap** makes an instrumental at 120 bpm
  (`beat-N.mp3`, 40 s) and checks it, then a second generation raps the lyrics with that beat as its `audio` input, under one
  single note with no drop or verse notes (those made it skip lines). The `indian` and `war` prompts for this are untested.
