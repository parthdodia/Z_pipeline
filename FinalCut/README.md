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
