# Voice lab: deeper storyteller voice for the lore channel (2026-11-21)

Script: `voice_lab.py`. Samples: `samples/` (all speak the same Fenrir passage at 0.9x speed).
`00-*-channel-clip.wav` are clips of the channel's current narrator for comparison.

Measurements (pitch by autocorrelation; rough, and the channel clips have music under them, so
their bass share is not comparable):

| Voice | Median pitch | Range (10-90%) | Note |
|---|---|---|---|
| Channel narrator (Fenrir / Medusa) | 92 / 88 Hz | 80-120 Hz | Deep, with natural rise and fall |
| am_michael (current lore config) | 124 Hz | 101-164 | Clearly lighter than the channel |
| am_onyx | 90 Hz | 84-105 | Closest pitch; narrow range, may sound flat |
| deep-am_onyx (-1.5 semitones + warmth) | 83 Hz | 78-103 | Deepest |
| bm_lewis | 104 Hz | 91-132 | British, a little more expressive |
| blend-onyx-george | 111 Hz | 98-134 | British storyteller colour |
| deep-blend-onyx-george | 101 Hz | 90-122 | Deep plus some expressiveness; closest range to the channel |

"deep-*" = spoken about 9% faster, then resampled 9% slower: pitch drops about 1.5 semitones and the
final tempo stays 0.9x; then a +3.5 dB low-shelf at 170 Hz. Using a blend or a deep voice in the
real pipeline needs a small change to `scripts/voice/` (owner approval).

## Owner liked 01 am_michael and 14 deep-blend-onyx-george (2026-11-21)

Female counterparts: `voice_lab_female.py`, samples in `samples-female/` (same passage, 0.9x).

| Voice | Median pitch | Range | Note |
|---|---|---|---|
| 01 af_heart | 203 Hz | 173-258 | Plain and natural, like 01; Kokoro's most polished voice |
| 04 af_kore | 154 Hz | 128-236 | Lower and the most expressive plain voice |
| 03 af_nicole | 160 Hz | 142-193 | Low but breathy and much slower (20 s vs 12-13 s): whisper style |
| 11 deep-blend-kore-emma | 152 Hz | 132-207 | Counterpart to 14: deep, warm, wide rise and fall |
| 12 deep-blend-heart-isabella | 188 Hz | 161-229 | Brighter version of the same idea |
| 13 deep-blend-nicole-emma | 152 Hz | 135-170 | Deep and soft, but flatter |

## af_nicole at faster speeds (owner liked af_nicole)
Samples in `samples-nicole/`. Same 40-word passage. Pitch stays about 158-160 Hz at every speed.

| Kokoro speed | Length | Words a second |
|---|---|---|
| 0.90 | 20.2 s | 1.98 |
| 1.10 | 17.2 s | 2.33 |
| 1.20 | 16.0 s | 2.49 |
| 1.30 | 14.8 s | 2.71 (the channel narrator's pace) |
| 1.40 | 12.7 s | 3.16 |
| 1.55 | 11.8 s | 3.40 |
