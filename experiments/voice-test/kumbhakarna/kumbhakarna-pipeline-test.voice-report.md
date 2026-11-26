# Voice report: kumbhakarna-pipeline-test

- Voice: kokoro / af_nicole @ 1.15x (en-us)
- Captions: Whisper word timings, corrected against the script
- Total length: 54.4s across 12 scenes
- Speaking rate: 2.43 words/sec
- Words to check: 0
- Pronunciations: Kumbhakarna → "KUMBH-karn"; Ravana → "RAA-vun"; Brahma → "BRUH-maa"; Saraswati → "suh-RUSS-vuh-tee"; Indrasana → "in-DRAA-sun"; Indra → "IN-druh"; Nidrasana → "nid-RAA-sun" (approved, niches/lore/pronunciations.json)
- Names: all checked

| Scene | Length | Words | Review |
|---|---|---|---|
| intro | 4s → 2.10s | 5 | ok (intro clip, intro video 5.04s, no captions) |
| s1 | 4s → 5.57s | 12 | ok (said as "KUMBH-karn", said as "RAA-vun") |
| pause | 4s → 1.20s | 0 | ok |
| s2 | 4s → 3.73s | 6 | ok (said as "KUMBH-karn") |
| s3 | 4s → 5.00s | 10 | ok (said as "BRUH-maa", said as "suh-RUSS-vuh-tee") |
| s4 | 4s → 8.20s | 16 | ok (said as "in-DRAA-sun", said as "IN-druh", said as "nid-RAA-sun") |
| s5 | 4s → 6.10s | 12 | ok |
| s6 | 4s → 3.10s | 6 | ok (said as "RAA-vun") |
| s7 | 4s → 3.60s | 7 | ok (said as "RAA-vun") |
| s8 | 4s → 3.83s | 10 | ok |
| s9 | 4s → 6.87s | 18 | ok |
| outro | 4s → 5.13s | 11 | ok (outro clip, outro video 5.00s, no captions) |

Captions always show the script's words. A review note means the voice may have
mispronounced that word, or Whisper misheard it. Listen to that scene before publishing.
To fix a name, test a respelling with scripts/voice/pronounce.py; the script stays as written.
