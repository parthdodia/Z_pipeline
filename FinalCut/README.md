# FinalCut

Approved, finished videos only, one numbered folder per video (the channel's video number).
Each folder is a complete upload kit:

```
FinalCut/<NN>-<name>/
  <slug>-vN.mp4                     the final video (1080x1920, 30 fps, under 60 s)
  upload-details.txt                YouTube title, description, tags, settings + Instagram caption
  thumbnail-vertical-1080x1920.jpg  Shorts thumbnail / Instagram cover
  thumbnail-16x9-1280x720.jpg       16:9 thumbnail, if YouTube asks for one
  video.json                        number, slug, title, niche (links the folder to its storyboard)
```

- The final render creates or finds the folder: `npm run render -- ../storyboards/<slug>.voiced.storyboard.json`
  (from `renderer/`). A new video gets the next number (highest + 1); a re-render goes into the
  same folder as the next version. Nothing here is ever overwritten or deleted.
- `/publish storyboards/<slug>.voiced.storyboard.json` writes the upload kit (text + thumbnails).
- Previews and test renders stay in `out/`.

| # | Folder | Title | Niche | Length | Rendered | Uploaded |
|---|---|---|---|---|---|---|
| 11 | `11-kumbhakarna/` | The Brother Who Was Awake (`kumbhakarna-loyalty-v1.mp4`) | lore | 54.1 s | 2026-11-22 | 2026-11-23 ([YouTube](https://www.youtube.com/shorts/0Zle0zAU9Rg), [Instagram](https://www.instagram.com/p/DgEk4bdOilu/)) |
| 12 | `12-pandora/` | Zeus's Price for Fire (`pandora-v1.mp4`) | lore | 51.9 s | 2026-11-23 | 2026-11-24 ([YouTube](https://youtube.com/shorts/1jPQjsvSWcI?feature=share), [Instagram](https://www.instagram.com/p/DgIOHUHOrC1/)) |
| 13 | `13-arachne/` | Why Athena Punished Arachne (`arachne-v1.mp4`) | lore | n/a | 2026-11-24 | 2026-11-25 ([YouTube](https://youtube.com/shorts/RqS8JVJqD_0), [Instagram](https://www.instagram.com/p/DgLHslyO5eU/)) |
| 14 | `14-sleipnir/` | Odin's best horse was born from a trick (`sleipnir-v2.mp4`) | lore | 61.4 s | 2026-11-26 | 2026-11-26 ([YouTube](https://youtube.com/shorts/4WXMjX6w1To), [Instagram](https://www.instagram.com/reel/DgNcWmdub3w/)) |
| 15 | `15-the/` | The Minotaur was a king's broken promise (`the-minotaur-v1.mp4`) | lore | 63.5 s | 2026-11-26 | 2026-11-27 ([YouTube](https://youtube.com/shorts/6TX6mRMA1HI?feature=share), [Instagram](https://www.instagram.com/p/DgQeBw6upx0/)) |
| 16 | `16-valmiki/` | Why was Valmiki asked to write the Ramayana? (`valmiki-first-verse-v1.mp4`) | ramayan | 50.4 s | 2026-11-27 | 2026-11-29 ([YouTube](https://youtube.com/shorts/Wz18cCo7xzw?feature=share), [Instagram](https://www.instagram.com/reel/DgUGzZfuCUb/)) |
| 17 | `17-vishnu/` | Why did a god have to be born as a man to stop Ravana? (`vishnu-born-human-v1.mp4`) | ramayan | 63.0 s | 2026-11-30 | 2026-11-30 ([YouTube](https://youtube.com/shorts/TNXLa7a4iXs), [Instagram](https://www.instagram.com/p/DgX5J4uuU7p/)) |
| 18 | `18-dasharatha/` | Why did Dasharatha believe one arrow would kill him? (`dasharatha-curse-v1.mp4`) | ramayan | 65.2 s | 2026-11-30 | 2026-12-01 ([YouTube](https://youtube.com/shorts/CYBxsCNRKtM), [Instagram](https://www.instagram.com/p/DgaQF0nOKt8/)) |
| 19 | `19-dasharatha/` | Why did Dasharatha go to another kingdom for a hermit's son? (`dasharatha-sacrifice-v1.mp4`) | ramayan | 66.5 s | 2026-12-01 | 2026-12-02 ([YouTube](https://youtube.com/shorts/KYkwwZ72L5M), [Instagram](https://www.instagram.com/p/Dgc5CX5u4AQ/)) |
| 20 | `20-vishvamitra/` | Why did Dasharatha give his son to a sage? (`vishvamitra-asks-rama-v1.mp4`) | ramayan | 68.5 s | 2026-12-03 | 2026-12-03 ([YouTube](https://youtube.com/shorts/GIRb_0scZQY), [Instagram](https://www.instagram.com/p/DgfcPrPuEb5/)) |
| 21 | `21-maricha/` | Why did Maricha choose to die by Rama's arrow? (`maricha-deer-v1.mp4`) | ramayan | 71.8 s | 2026-12-03 | 2026-12-04 ([YouTube](https://youtube.com/shorts/DIHM8yWgja8), [Instagram](https://www.instagram.com/p/Dgh5e7EObX7/)) |
| 22 | `22-kumbhakarna/` | Why did Kumbhakarna warn Ravana, then fight for him? (`kumbhakarna-brother-v1.mp4`) | ramayan | 63.7 s | 2026-12-05 | 2026-12-05 ([YouTube](https://youtube.com/shorts/U78GF9PoUUc), [Instagram](https://www.instagram.com/reel/Dgkxi7gu9sx/)) |
| 23 | `23-baba/` | Why did Baba Yaga threaten to eat a girl, then give her fire? (`baba-yaga-v1.mp4`) | slavic | 80.3 s | 2026-12-07 | 2026-12-07 ([YouTube](https://youtube.com/shorts/KOTUlAf2E0I), [Instagram](https://www.instagram.com/p/Dgp4VTDOk7v/)) |
| 24 | `24-aos/` | Why were the fairies who took children called "good"? (`aos-si-v1.mp4`) | slavic | 95.2 s | 2026-12-08 | 2026-12-08 ([YouTube](https://youtube.com/shorts/6_sfrS7HDQU), [Instagram](https://www.instagram.com/p/Dgsc5Ahuz8t/)) |
| 25 | `25-chernobog/` | Chernobog's Whole Mythology Is One Sentence (`chernobog-v1.mp4`) | slavic | 81.6 s | 2026-12-10 | 2026-12-10 ([YouTube](https://youtube.com/shorts/9-Vd7mu-vOY), [Instagram](https://www.instagram.com/p/Dgxh52rOyK3/)) |
| 26 | `26-leshy/` | The Leshy Can Wear Your Friend's Shape (`leshy-v1.mp4`) | slavic | 78.0 s | 2026-12-10 | 2026-12-11 ([YouTube](https://youtube.com/shorts/e-JUUBJQeIM), [Instagram](https://www.instagram.com/reel/Dg0Kheouk8j/)) |
| 27 | `27-baba/` | Sent to Baba Yaga for Fire (`baba-yaga-2-v1.mp4`; story-format remake of 23) | slavic | 74.6 s | 2026-12-11 | 2026-12-12 ([YouTube](https://youtube.com/shorts/9RbZRStV3Wg), [Instagram](https://www.instagram.com/p/Dg2t6IrukCE/)) |
| 28 | `28-chernobog/` | Chernobog: The Black God Has No Story (`chernobog-2-v1.mp4`; story-format remake of 25) | slavic | 86.2 s | 2026-12-11 | 2026-12-14 ([YouTube](https://youtube.com/shorts/26BO4LtKM9k), [Instagram](https://www.instagram.com/reel/Dg7uaehT_1O/)) |
| 29 | `29-aos/` | What Was in Mrs. Sullivan's Cradle? (`aos-si-2-v1.mp4`; story-format remake of 24) | slavic | 74.3 s | 2026-12-11 | 2026-12-13 ([YouTube](https://youtube.com/shorts/kDVoV6uezaQ), [Instagram](https://www.instagram.com/reel/Dg5JosQzbPI/)) |
| 30 | `30-mokosh/` | Mokosh, the Only Goddess on Vladimir's Hill (`mokosh-v1.mp4`) | slavic | 77.6 s | 2026-12-12 | not yet (kit awaiting gate 5) |
| 31 | `31-ragnarok/` | The Wolf Will Swallow the Sun: The Norse Doomsday (`ragnarok-v1.mp4`) | gods-doomsday | 92.1 s | 2026-12-14 | not yet (kit awaiting gate 5) |
