# Archive

Files kept but out of the way. Nothing here is used by the pipeline as it stands.

## renderer-assets/

Per-video asset folders moved out of `renderer/public/assets/` on 2026-11-24. Remotion copies the
whole `public/` folder on every render, so old folders there slow every render down.

**Media cleared (owner, 2026-12-17):** to free space, every voice, music, clip, painting and depth file in these
folders was deleted (3.1 GB); only the small tracked `.json` sidecars remain. The finals are in `FinalCut/` and the
paintings and clips in `art/videos/<slug>/`. To re-render one of these videos: copy its paintings and clips from
`art/` into `renderer/public/assets/<slug>/`, make the depth maps again, and rerun the voice (make_voice.py) and its
music; the "Needed to render" column below describes the old folders.

| Folder | What it is | Needed to render |
|---|---|---|
| `kumbhakarna-loyalty/` | Video #11 (uploaded 2026-11-23): voice, paintings, depth maps, intro/outro, music. Final MP4 is in `FinalCut/11-kumbhakarna-loyalty/` | A re-render of `storyboards/kumbhakarna-loyalty.voiced.storyboard.json` |
| `hanuman-devotion/` | Old Hanuman short (archived on the board) | The `Hanuman2D` composition and the old Hanuman storyboard |
| `kumbhakarna-pipeline-test/` | Intro/outro test before the Kumbhakarna video | `experiments/voice-test/kumbhakarna/kumbhakarna-pipeline-test.voiced.storyboard.json` |
| `ramayan/`, `rama-voice-test/` | Ramayana / Rama experiments | `renderer/experiments/rama/*` and `experiments/ramayan/voice-test/` |
| `gilded-ai/` | Gilded style pilot image | Gilded experiments |
| `demo/` | Demo niche voice test | `storyboards/demo.voiced.storyboard.json` |
| `clip-test/` | First AI clip (PixVerse V6, Zeus and Prometheus), 2026-11-24; kept source in `experiments/painting-test/clips/` | `experiments/painting-test/clip-test.storyboard.json` |
| `aos-si/` | Uploaded 2026-12-08: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/29-aos-si-2/first-version/` | A re-render of `storyboards/aos-si.voiced.storyboard.json` |
| `aos-si-2/` | Uploaded 2026-12-13: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/29-aos-si-2/` | A re-render of `storyboards/aos-si-2.voiced.storyboard.json` |
| `arachne/` | Uploaded 2026-11-25: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/13-arachne/` | A re-render of `storyboards/arachne.voiced.storyboard.json` |
| `baba-yaga/` | Uploaded 2026-12-07: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/27-baba-yaga-2/first-version/` | A re-render of `storyboards/baba-yaga.voiced.storyboard.json` |
| `baba-yaga-2/` | Uploaded 2026-12-12: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/27-baba-yaga-2/` | A re-render of `storyboards/baba-yaga-2.voiced.storyboard.json` |
| `chernobog/` | Uploaded 2026-12-10: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/28-chernobog-2/first-version/` | A re-render of `storyboards/chernobog.voiced.storyboard.json` |
| `chernobog-2/` | Uploaded 2026-12-14: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/28-chernobog-2/` | A re-render of `storyboards/chernobog-2.voiced.storyboard.json` |
| `dasharatha-curse/` | Uploaded 2026-12-01: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/18-dasharatha-curse/` | A re-render of `storyboards/dasharatha-curse.voiced.storyboard.json` |
| `dasharatha-sacrifice/` | Uploaded 2026-12-02: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/19-dasharatha-sacrifice/` | A re-render of `storyboards/dasharatha-sacrifice.voiced.storyboard.json` |
| `kumbhakarna-brother/` | Uploaded 2026-12-05: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/22-kumbhakarna-brother/` | A re-render of `storyboards/kumbhakarna-brother.voiced.storyboard.json` |
| `leshy/` | Uploaded 2026-12-11: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/26-leshy/` | A re-render of `storyboards/leshy.voiced.storyboard.json` |
| `maricha-deer/` | Uploaded 2026-12-04: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/21-maricha-deer/` | A re-render of `storyboards/maricha-deer.voiced.storyboard.json` |
| `pandora/` | Uploaded 2026-11-24: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/12-pandora/` | A re-render of `storyboards/pandora.voiced.storyboard.json` |
| `sleipnir/` | Uploaded 2026-11-26: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/14-sleipnir/` | A re-render of `storyboards/sleipnir.voiced.storyboard.json` |
| `the-minotaur/` | Uploaded 2026-11-27: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/15-the-minotaur/` | A re-render of `storyboards/the-minotaur.voiced.storyboard.json` |
| `valmiki-first-verse/` | Uploaded 2026-11-29: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/16-valmiki-first-verse/` | A re-render of `storyboards/valmiki-first-verse.voiced.storyboard.json` |
| `vishnu-born-human/` | Uploaded 2026-11-30: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/17-vishnu-born-human/` | A re-render of `storyboards/vishnu-born-human.voiced.storyboard.json` |
| `vishvamitra-asks-rama/` | Uploaded 2026-12-03: voice, paintings, clips, depth maps, music (moved 2026-12-14). Final MP4 in `FinalCut/20-vishvamitra-asks-rama/` | A re-render of `storyboards/vishvamitra-asks-rama.voiced.storyboard.json` |

**To use one again,** move its folder back to `renderer/public/assets/<name>/`. After a video is
uploaded, its own folder can be moved here the same way (its final stays in `FinalCut/`).

## skills/ (2027-01-01)
`new-niche/`: the retired `/new-niche` skill. One channel, no new niches (`docs/prd-hindu-epics-single-niche.md`).

## discarded/ (owner, 2026-11-30)
Videos taken off the board with Studio's **Discard** button: `discarded/<niche>/<slug>-<time>/` holds every file the
video had, at the same relative paths, and `manifest.json` lists them. To restore one, move each listed file or
folder back to its path in the project; the video returns to the board. Nothing here is used by the pipeline.
