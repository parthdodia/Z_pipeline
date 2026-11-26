# Image-to-video test (2026-11-24)

Goal: see whether AI image-to-video makes painted scenes noticeably more eye-catching than the
code-only camera/parallax (and the masked ripple, `ripple-test.storyboard.json`, judged "no
considerable improvement").

- Model: PixVerse V6, image2video, 720p, 5 s, no audio. **70 credits** (in `docs/credits-ledger.json`).
- Start frame: Pandora `scene-2-price.png` (OpenArt resource `ksPTfaewwtppFDT0e9wE`, history `OHOvzRiM9jWLFS2JksS1`).
- Saved in OpenArt: Personal Project > pandora. History `X5Sdvh1qpMICy8ObgdaE`.
- Local copy: `out/experiments/i2v-pixverse-v6-price.mp4`.

Prompt intent (full text in OpenArt history): Hesiod's moment of the theft discovered. Prometheus
keeps running down the slope glancing back, cloak whipping, pebbles scattering, fire flickering in
the fennel stalk; Zeus in the clouds turns his gaze, brows draw in, raises the thunderbolt with
lightning crackling (does not throw it: Hesiod has no strike here); clouds churn; slow push-in
with an upward tilt. Keep the painting's planar style and both characters exactly as painted.

Cheapest image2video options checked the same day (5 s): MiniMax H3 Swift 480p 40, PixVerse V6
540p 50 / 720p 70 / 1080p 150, MiniMax H3 Swift 768p 75, MiniMax H3 Max Turbo 768p 100.

## Result
Owner: "that looks fab!" Real motion (Prometheus sprints, cloak and dust, sparks; Zeus consistent,
lightning crackling, bolt never thrown); faces held at full size. Style softens a little toward
smooth anime, and the slope reshapes into a path. Decisions (2026-11-24): build clip support now,
first use in the **next new video** (Pandora stays as approved), default 720p.

## Built
`clip` visual type (schema, `renderer/src/clips/Clip.tsx`, runs and crossfades in `Video.tsx`,
validator checks), `scripts/art/fetch_clip.mjs`, `/art` step 8 and `/storyboard` notes; `clip` added
to the lore niche's visual types. Test render: `out/experiments/clip-test-v1.mp4` from
`clip-test.storyboard.json` (painting -> clip over 7.8 s at 0.65x with a title -> painting).

This clip is test material, not Pandora art (Pandora stays as approved), so it lives in
`clips/` here (with its frame sheet and the raw download in `clips/originals/`); its asset copy is
in `archive/renderer-assets/clip-test/` (move that folder to `renderer/public/assets/` to re-render
the test).

Studio (same day): Art tab "AI clips" panel (tick approved paintings, **Make AI clips** with a
credit confirm, watch / frame sheet / approve / set aside per clip; the art set needs every clip
approved), Storyboard tab clip thumbnails and a clip picker in the scene editor, storyboard approval
refused while it uses an unapproved clip, headless `/art` may generate video and run
`fetch_clip.mjs` for its own video.
