# FinalCut

Approved, finished videos only, one numbered folder per video (the channel's video number).
Each folder is a complete upload kit:

```
FinalCut/<NN>-<slug>/
  <slug>-vN.mp4                     the final video (1080x1920, 30 fps, under 60 s)
  upload-details.txt                YouTube title, description, tags, settings + Instagram caption
  thumbnail-vertical-1080x1920.jpg  Shorts thumbnail / Instagram cover
  thumbnail-16x9-1280x720.jpg       16:9 thumbnail, if YouTube asks for one
  video.json                        number, slug, title, niche (links the folder to its storyboard)
  first-version/                    a remake's folder only: the video it replaced, with its own kit
```

- The final render creates or finds the folder: `npm run render -- ../storyboards/<slug>.voiced.storyboard.json`
  (from `renderer/`). A new video gets the next number (highest + 1); a re-render goes into the
  same folder as the next version. Nothing here is ever overwritten or deleted.
- `/publish storyboards/<slug>.voiced.storyboard.json` writes the upload kit (text + thumbnails).
- Previews and test renders stay in `out/`.
- A remade story keeps one folder (owner, 2026-12-17): the remake's, with the video it replaced in `first-version/`.
  Numbers are never reused, so 23-25 (the first Baba Yaga, Aos Sí and Chernobog) are gaps; those videos live in
  27, 29 and 28.

**ElevenLabs commercial-use terms: NOT CONFIRMED YET** (line added 2026-12-29; the owner fills it in). It covers the voice,
music and sound effects of every video that uses ElevenLabs audio, videos already uploaded included.
Checked on: `____-__-__` · Plan: `________` · Voice / music / sound effects allowed on YouTube and Instagram: `________` · Terms page and version: `________`

| # | Folder | Title | Niche | Length | Rendered | Uploaded |
|---|---|---|---|---|---|---|
| 11 | `11-kumbhakarna-loyalty/` | The Brother Who Was Awake (`kumbhakarna-loyalty-v1.mp4`) | lore | 54.1 s | 2026-11-22 | 2026-11-23 ([YouTube](https://www.youtube.com/shorts/0Zle0zAU9Rg), [Instagram](https://www.instagram.com/p/DgEk4bdOilu/)) |
| 12 | `12-pandora/` | Zeus's Price for Fire (`pandora-v1.mp4`) | lore | 51.9 s | 2026-11-23 | 2026-11-24 ([YouTube](https://youtube.com/shorts/1jPQjsvSWcI?feature=share), [Instagram](https://www.instagram.com/p/DgIOHUHOrC1/)) |
| 13 | `13-arachne/` | Why Athena Punished Arachne (`arachne-v1.mp4`) | lore | n/a | 2026-11-24 | 2026-11-25 ([YouTube](https://youtube.com/shorts/RqS8JVJqD_0), [Instagram](https://www.instagram.com/p/DgLHslyO5eU/)) |
| 14 | `14-sleipnir/` | Odin's best horse was born from a trick (`sleipnir-v2.mp4`) | lore | 61.4 s | 2026-11-26 | 2026-11-26 ([YouTube](https://youtube.com/shorts/4WXMjX6w1To), [Instagram](https://www.instagram.com/reel/DgNcWmdub3w/)) |
| 15 | `15-the-minotaur/` | The Minotaur was a king's broken promise (`the-minotaur-v1.mp4`) | lore | 63.5 s | 2026-11-26 | 2026-11-27 ([YouTube](https://youtube.com/shorts/6TX6mRMA1HI?feature=share), [Instagram](https://www.instagram.com/p/DgQeBw6upx0/)) |
| 16 | `16-valmiki-first-verse/` | Why was Valmiki asked to write the Ramayana? (`valmiki-first-verse-v1.mp4`) | ramayan | 50.4 s | 2026-11-27 | 2026-11-29 ([YouTube](https://youtube.com/shorts/Wz18cCo7xzw?feature=share), [Instagram](https://www.instagram.com/reel/DgUGzZfuCUb/)) |
| 17 | `17-vishnu-born-human/` | Why did a god have to be born as a man to stop Ravana? (`vishnu-born-human-v1.mp4`) | ramayan | 63.0 s | 2026-11-30 | 2026-11-30 ([YouTube](https://youtube.com/shorts/TNXLa7a4iXs), [Instagram](https://www.instagram.com/p/DgX5J4uuU7p/)) |
| 18 | `18-dasharatha-curse/` | Why did Dasharatha believe one arrow would kill him? (`dasharatha-curse-v1.mp4`) | ramayan | 65.2 s | 2026-11-30 | 2026-12-01 ([YouTube](https://youtube.com/shorts/CYBxsCNRKtM), [Instagram](https://www.instagram.com/p/DgaQF0nOKt8/)) |
| 19 | `19-dasharatha-sacrifice/` | Why did Dasharatha go to another kingdom for a hermit's son? (`dasharatha-sacrifice-v1.mp4`) | ramayan | 66.5 s | 2026-12-01 | 2026-12-02 ([YouTube](https://youtube.com/shorts/KYkwwZ72L5M), [Instagram](https://www.instagram.com/p/Dgc5CX5u4AQ/)) |
| 20 | `20-vishvamitra-asks-rama/` | Why did Dasharatha give his son to a sage? (`vishvamitra-asks-rama-v1.mp4`) | ramayan | 68.5 s | 2026-12-03 | 2026-12-03 ([YouTube](https://youtube.com/shorts/GIRb_0scZQY), [Instagram](https://www.instagram.com/p/DgfcPrPuEb5/)) |
| 21 | `21-maricha-deer/` | Why did Maricha choose to die by Rama's arrow? (`maricha-deer-v1.mp4`) | ramayan | 71.8 s | 2026-12-03 | 2026-12-04 ([YouTube](https://youtube.com/shorts/DIHM8yWgja8), [Instagram](https://www.instagram.com/p/Dgh5e7EObX7/)) |
| 22 | `22-kumbhakarna-brother/` | Why did Kumbhakarna warn Ravana, then fight for him? (`kumbhakarna-brother-v1.mp4`) | ramayan | 63.7 s | 2026-12-05 | 2026-12-05 ([YouTube](https://youtube.com/shorts/U78GF9PoUUc), [Instagram](https://www.instagram.com/reel/Dgkxi7gu9sx/)) |
| 26 | `26-leshy/` | The Leshy Can Wear Your Friend's Shape (`leshy-v1.mp4`) | slavic | 78.0 s | 2026-12-10 | 2026-12-11 ([YouTube](https://youtube.com/shorts/e-JUUBJQeIM), [Instagram](https://www.instagram.com/reel/Dg0Kheouk8j/)) |
| 27 | `27-baba-yaga-2/` | Sent to Baba Yaga for Fire (`baba-yaga-2-v1.mp4`)<br>First version in `first-version/`: Why did Baba Yaga threaten to eat a girl, then give her fire? (`baba-yaga-v1.mp4`, 80.3 s, uploaded 2026-12-07 ([YouTube](https://youtube.com/shorts/KOTUlAf2E0I), [Instagram](https://www.instagram.com/p/Dgp4VTDOk7v/))) | slavic | 74.6 s | 2026-12-11 | 2026-12-12 ([YouTube](https://youtube.com/shorts/9RbZRStV3Wg), [Instagram](https://www.instagram.com/p/Dg2t6IrukCE/)) |
| 28 | `28-chernobog-2/` | Chernobog: The Black God Has No Story (`chernobog-2-v1.mp4`)<br>First version in `first-version/`: Chernobog's Whole Mythology Is One Sentence (`chernobog-v1.mp4`, 81.6 s, uploaded 2026-12-10 ([YouTube](https://youtube.com/shorts/9-Vd7mu-vOY), [Instagram](https://www.instagram.com/p/Dgxh52rOyK3/))) | slavic | 86.2 s | 2026-12-11 | 2026-12-14 ([YouTube](https://youtube.com/shorts/26BO4LtKM9k), [Instagram](https://www.instagram.com/reel/Dg7uaehT_1O/)) |
| 29 | `29-aos-si-2/` | What Was in Mrs. Sullivan's Cradle? (`aos-si-2-v1.mp4`)<br>First version in `first-version/`: Why were the fairies who took children called "good"? (`aos-si-v1.mp4`, 95.2 s, uploaded 2026-12-08 ([YouTube](https://youtube.com/shorts/6_sfrS7HDQU), [Instagram](https://www.instagram.com/p/Dgsc5Ahuz8t/))) | slavic | 74.3 s | 2026-12-11 | 2026-12-13 ([YouTube](https://youtube.com/shorts/kDVoV6uezaQ), [Instagram](https://www.instagram.com/reel/Dg5JosQzbPI/)) |
| 30 | `30-mokosh/` | Mokosh, the Only Goddess on Vladimir's Hill (`mokosh-v1.mp4`) | slavic | 77.6 s | 2026-12-12 | 2026-12-14 |
| 31 | `31-ragnarok/` | The Wolf Will Swallow the Sun: The Norse Doomsday (`ragnarok-v1.mp4`) | gods-doomsday | 92.1 s | 2026-12-14 | 2026-12-15 ([YouTube](https://youtube.com/shorts/Xaf7rzr9S24), [Instagram](https://www.instagram.com/p/Dg-RG5FOdpS/)) |
| 32 | `32-fimbulwinter/` | Fimbulwinter: The Doomsday Winter (`fimbulwinter-v3.mp4`, v3.1 cut; kit rewritten 2026-12-17) | gods-doomsday | 57.0 s | 2026-12-17 | 2026-12-17 ([YouTube](https://youtube.com/shorts/h6rXPp0uxC8), [Instagram](https://www.instagram.com/p/DhCbd--ODBI/)) |
| 33 | `33-fall-of-dwarka/` | Dwarka: The Doomsday City (`fall-of-dwarka-v1.mp4`) | gods-doomsday | 70.2 s | 2026-12-16 | 2026-12-16 ([YouTube](https://youtube.com/shorts/vNEwhSY48jQ), [Instagram](https://www.instagram.com/p/DhA3yzuOa5w/)) |
| 34 | `34-loki-binding/` | Loki: The Doomsday Prisoner (`loki-binding-v2.mp4`, v3.1 cut; kit awaiting gate 5) | gods-doomsday | 55.5 s | 2026-12-17 | 2026-12-18 ([YouTube](https://youtube.com/shorts/yRIgFOt3dEw), [Instagram](https://www.instagram.com/p/DhHbA9qzRP0/)) |
| 35 | `35-markandeya-pralaya/` | Markandeya: The Doomsday Witness (`markandeya-pralaya-v1.mp4`, v3.1 cut; kit awaiting gate 5) | gods-doomsday | 55.8 s | 2026-12-17 | 2026-12-17 ([YouTube](https://youtube.com/shorts/-K8sHPtYmdE), [Instagram](https://www.instagram.com/thelorescroll/)) |
| 36 | `36-sekhmet-destruction/` | Ra's Eye: The Doomsday Goddess (`sekhmet-destruction-v1.mp4`, v3.1 cut; kit awaiting gate 5) | gods-doomsday | 52.5 s | 2026-12-17 | 2026-12-20 ([YouTube](https://youtube.com/shorts/kfDGhMXieKQ), [Instagram](https://www.instagram.com/reel/DhJ_vLaTgOK/)) |
| 37 | `37-deucalion-flood/` | Zeus: The Doomsday Flood (`deucalion-flood-v1.mp4`, v3.1 cut; kit awaiting gate 5) | gods-doomsday | 57.5 s | 2026-12-18 | 2026-12-20 ([YouTube](https://youtube.com/shorts/yDAP8SKQ81E), [Instagram](https://www.instagram.com/p/DhMmwswOAed/)) |
| 38 | `38-gandhari-curse/` | Gandhari's Curse: The Mother Who Cursed Krishna (`gandhari-curse-v1.mp4`, v3.1 cut; kit awaiting gate 5) | mahabharata | 55.7 s | 2026-12-21 | 2026-12-22 ([YouTube](https://youtube.com/shorts/ntDcu0st5dA), [Instagram](https://www.instagram.com/reel/DhQKhUeTGYV/)) |
| 39 | `39-eklavya-thumb/` | Eklavya's Thumb: The Price Drona Asked (`eklavya-thumb-v1.mp4`, v3.1 cut; kit awaiting gate 5) | mahabharata | 59.3 s | not recorded | 2026-12-23 ([YouTube](https://youtube.com/shorts/8srbyQV95gQ), [Instagram](https://www.instagram.com/p/DhSzMFSOROA/)) |
| 40 | `40-ashvatthama-gem/` | Ashvatthama's Gem: The Curse Krishna Chose (`ashvatthama-gem-v1.mp4`, v3.1 cut; kit awaiting gate 5) | mahabharata | 56.4 s | 2026-12-22 | 2026-12-24 ([YouTube](https://youtube.com/shorts/DDYeS1GbwkY), [Instagram](https://www.instagram.com/reel/DhVTlc6znjd/)) |
| 41 | `41-karna-forgets/` | Karna's Curses: The Weapon He Forgot (`karna-forgets-v1.mp4`, v3.1 cut; kit awaiting gate 5) | mahabharata | 53.8 s | not recorded | 2026-12-26 ([YouTube](https://youtube.com/shorts/hXWbJ_pKGI4), [Instagram](https://www.instagram.com/reel/DhX47j-TqU9/)) |
| 42 | `42-drona-half-truth/` | Drona's End: Yudhishthira's Half-Truth (`drona-half-truth-v1.mp4`, v3.1 cut; kit awaiting gate 5) | mahabharata | 57.2 s | not recorded | 2026-12-27 ([YouTube](https://youtube.com/shorts/D6aed6vj7_0), [Instagram](https://www.instagram.com/reel/DhdChXvzRdd/)) |
| 43 | `43-bhishma-arrows/` | Bhishma's Bed of Arrows: The Man Who Chose His Death (`bhishma-arrows-v1.mp4`, v3.1 cut; kit awaiting gate 5) | mahabharata | 51.6 s | not recorded | 2026-12-28 ([YouTube](https://youtube.com/shorts/AVHF-DekPpc), [Instagram](https://www.instagram.com/p/Dhfts_sOMHM/)) |
| 44 | `44-karna-vs-arjuna/` | Karna vs Arjuna: The Arrow He Fired Once (`karna-vs-arjuna-v3.mp4`, rap reel, Indian-style rap `rap-5`; kit awaiting gate 5; ElevenLabs commercial-use terms: see the status line above the table) | cinematic | 43.5 s | not recorded | 2026-12-29 ([YouTube](https://youtube.com/shorts/l9QiCROg4L4), [Instagram](https://www.instagram.com/reel/DhiLy9ZTV_d/)) |
| 45 | `45-dice-game/` | The Dice Game: Draupadi's Question (`dice-game-v1.mp4`, rap reel with a spoken prologue, Indian-style rap `rap-6`; kit awaiting gate 5; ElevenLabs commercial-use terms: see the status line above the table) | cinematic | 40 s | not recorded | 2026-12-30 ([YouTube](https://youtube.com/shorts/6zWoV0QkkLw), [Instagram](https://www.instagram.com/reel/DhktbfvTk2s/)) |
| 46 | `46-amba/` | Amba Came Back: Why Did Amba (Amva) Come Back for Bhishma? (`amba-v1.mp4`, rap reel, chant-style rap `rap-1`; kit awaiting gate 5; ElevenLabs commercial-use terms: see the status line above the table) | cinematic | 40.5 s | not recorded | 2026-12-31 ([YouTube](https://youtube.com/shorts/00QEg_WSWG0), [Instagram](https://www.instagram.com/reel/DhnSPXgzLn5/)) |
| 47 | `47-fish-eye/` | The Mark in the Sky: Why Could Only Arjuna Hit the Mark? (`fish-eye-v1.mp4`, rap reel, Indian-style rap `rap-2`; kit awaiting gate 5; ElevenLabs commercial-use terms: see the status line above the table) | cinematic | 39.5 s | not recorded | 2027-01-01 ([YouTube](https://youtube.com/shorts/MPnbWR3ZLlw), [Instagram](https://www.instagram.com/p/Dhp2_HHzncc/)) |
