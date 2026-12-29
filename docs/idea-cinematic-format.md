# Idea (draft): cinematic, no-narration format

Replaced by [prd-cinematic-niche.md](prd-cinematic-niche.md) (2026-12-26); kept for its notes on video models and sound.

Status: **draft idea, not approved, nothing built** (2026-12-17). Discussed only; come back to it later.
Nothing here changes the pipeline or any niche until the owner approves a PRD.

## The idea

Make the stories like a film or series, not a narrated short: no voice, the historic action shown as it happens.
First candidate: **Samudra Manthan** (devas and asuras churn the ocean for amrit).

Sources: Mahabharata Adi Parva (Astika Parva) is already in `sources/` (Ganguli, 1896). Bhagavata Purana Book 8
and Vishnu Purana 1.9 are not in the library yet. The versions differ in details (who the tortoise is, how Rahu is
caught, Mohini), so the fact sheet must pick one.

## What would change

| Stage | Now | Cinematic |
|---|---|---|
| Script (gate 1) | One paragraph per scene, spoken | A screenplay or shot list: action, framing (wide, close, insert), length and sound cues per shot. No spoken words. |
| Timing | Set by the voice (make_voice.py) | Set by shot lengths and the music: the score is cut to the picture, or the picture to the music's beats |
| Motion | "Camera over characters": figures nearly still | The action is the story (rope pulled, mountain turning, poison, Shiva drinking, Mohini). Purposeful, but not still. |
| Editing | One continuous camera move, no hard cuts | Film editing: wide → close → reaction, match cuts, smash cuts on impacts, sound across cuts (J/L cuts) |
| Clarity | The narrator explains | Visual grammar plus labels (existing label rules: "DEVAS", "ASURAS", "VASUKI"), the screen hook, maybe a few silent-film title cards |

**Main risk: confusion.** Every shot must read instantly. Samudra Manthan suits this: 8-12 shots around 3-4 turns
(the churning starts → Halahala and Shiva → the amrit rises and the asuras grab it → Mohini's trick and Rahu).

**Conflicts with the 2026-12-16 rule** ("figures hardly move", because big motion lost viewers). So this would be a
separate format with its own rules, not a change to the existing one: a new niche with config
`format.style: "cinematic"`, so the old niches stay untouched. Needs pipeline changes (screenplay check instead of
check-script, a cut-based renderer track, no voice step, timing from music and shots), owner approval first.

## Video models (OpenArt, default-config prices seen 2026-12-17; confirm with openart_model_cost)

| Model | Credits/clip | Why |
|---|---|---|
| Kling 4.0 | 375 | Consistent characters, precise camera, up to 10 image refs, 3-30 s |
| Kling 4.0 Flash | 250 | Same references at 720p: value pick |
| Seedance 2.5 Draft | 300 | Built for AI short dramas, multi-shot, 480p upgradable to 1080p |
| Vivix W1 (current) | 25-40 | Cheap, likely weak at multi-figure action |

A ~50 s film with ~12 shots: roughly 3,000-4,500 credits with retakes (an estimate). Over the 1,200 cap, so the format
needs its own budget, set by the owner.

## Cinema-level sound: the layers

1. **Ambience beds**: ocean roar, wind over water. We have wind, waves and rumble; would need deep-ocean and churning water.
2. **Foley**: rope creaking under strain, scales sliding, feet bracing, cloth. Mostly missing from the library.
3. **Hard effects**: mountain grinding on the tortoise's shell, Vasuki's hiss, poison sizzle, the chakra, the conch.
4. **Designed sounds**: sub drops, risers before reveals, impacts on cuts, silence before the big hit.
5. **Score**: the weakest link today (`make_score.py` through the GeneralUser soundfont). Options: VSCO 2 Community
   Edition (CC0 orchestral samples) through an sfz player in `tools/`, real Indian instrument samples (shehnai,
   mridangam, tanpura, conch), or licensed library music.
6. **Native audio from video models** (Seedance, Kling 3, Veo 3.1, MAGI-2, Vivix): a sync guide or foley layer,
   prompted "no music"; quality uneven, never the final sound.

**The mix**: a mixing step in `.venv`: `pedalboard` (EQ, compression, big reverbs), panning to on-screen position,
ducking the music under hits, final loudness -14 LUFS and -1 dBTP checked with `pyloudnorm`.

## Open decisions for the owner

- **Processed sounds**: does the 2026-12-14 rule (real, openly licensed recordings only, none made in code) allow
  layering and processing real recordings (a lion's roar pitched down for Vasuki)? Working reading: yes; to confirm.
- AI-generated sound effects, including the video models' own audio: allowed or not?
- The budget cap for this format.
- Dialogue: none, or a few subtitled lines?

## Suggested path when we come back

1. Pilot: write the Samudra Manthan fact sheet and screenplay (no credits). Then 3 test shots (the churning wide shot,
   Shiva drinking the poison, Mohini serving) on Kling 4.0 Flash and on Seedance 2.5 Draft, roughly 1,500-2,000
   credits, only after the owner's OK.
2. Hand-mix those shots with layered sound to hear the target quality.
3. If it works: write `docs/prd-cinematic.md`, then build the niche, the screenplay check, the cut-based track and
   the mixing step.
