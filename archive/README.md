# Archive

Files kept but out of the way. Nothing here is used by the pipeline as it stands.

## renderer-assets/

Per-video asset folders moved out of `renderer/public/assets/` on 2026-11-24. Remotion copies the
whole `public/` folder on every render, so old folders there slow every render down.

| Folder | What it is | Needed to render |
|---|---|---|
| `kumbhakarna-loyalty/` | Video #11 (uploaded 2026-11-23): voice, paintings, depth maps, intro/outro, music. Final MP4 is in `FinalCut/11-kumbhakarna/` | A re-render of `storyboards/kumbhakarna-loyalty.voiced.storyboard.json` |
| `hanuman-devotion/` | Old Hanuman short (archived on the board) | The `Hanuman2D` composition and the old Hanuman storyboard |
| `kumbhakarna-pipeline-test/` | Intro/outro test before the Kumbhakarna video | `experiments/voice-test/kumbhakarna/kumbhakarna-pipeline-test.voiced.storyboard.json` |
| `ramayan/`, `rama-voice-test/` | Ramayana / Rama experiments | `renderer/experiments/rama/*` and `experiments/ramayan/voice-test/` |
| `gilded-ai/` | Gilded style pilot image | Gilded experiments |
| `demo/` | Demo niche voice test | `storyboards/demo.voiced.storyboard.json` |
| `clip-test/` | First AI clip (PixVerse V6, Zeus and Prometheus), 2026-11-24; kept source in `experiments/painting-test/clips/` | `experiments/painting-test/clip-test.storyboard.json` |

**To use one again,** move its folder back to `renderer/public/assets/<name>/`. After a video is
uploaded, its own folder can be moved here the same way (its final stays in `FinalCut/`).

## discarded/ (owner, 2026-11-30)
Videos taken off the board with Studio's **Discard** button: `discarded/<niche>/<slug>-<time>/` holds every file the
video had, at the same relative paths, and `manifest.json` lists them. To restore one, move each listed file or
folder back to its path in the project; the video returns to the board. Nothing here is used by the pipeline.
