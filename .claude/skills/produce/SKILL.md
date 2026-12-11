---
name: produce
description: Generate the voice and captions for a filled storyboard, render a preview (gate 4), then the final video.
argument-hint: <storyboards/slug.storyboard.json>
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/validate-storyboard.mjs *)
---

**Old videos keep their old rules (owner, 2026-12-08).** v3.0 is for new videos only. For a video made before it (its script has `## Hooks` hook options, or, before it has a script, its `ideas/<niche>/<slug>.sources.md` is the long lore dossier rather than a 1-page fact sheet), follow [legacy-v2.md](legacy-v2.md) in this folder, the skill as it was before v3.0, instead of these steps. Never rewrite an old video in the v3.0 format.

Storyboard: `$0`

1. Run `node scripts/validate-storyboard.mjs $0`. Stop if it fails. If it reports paintings that
   are "planned but not made yet", the storyboard is still a plan: say the next step is `/art`
   (then `/storyboard fill`), and stop.
2. Find the project's Python: `.venv/bin/python` (macOS/Linux) or `.venv\Scripts\python.exe`
   (Windows). If neither exists, show me the "Voice and captions" setup from README.md and stop.
3. Names never block the voice (v3.0): if the validator warned about unchecked names, mention them and go on;
   a wrong name is heard at the preview and fixed with `/pronounce` and a re-voice.
   **Speed:** the voice uses the video's own speed when one is set (Studio's Sound card writes it to
   `ideas/<niche>/<slug>.status.json` as `voice.speed`; the Ramayan pace test sets 1.0), else the niche config's.
   Run `<python> scripts/voice/make_voice.py $0` and, when a per-video speed is set, add `--speed <that speed>`.
   Never change the niche config's speed yourself.
4. Show me the voice report (`storyboards/<slug>.voice-report.md`):
   - If its Captions line says ESTIMATED, tell me plainly that Whisper didn't run and why.
   - If words are flagged, list them. Whisper often mishears names the voice says correctly,
     so ask me to listen to those scenes first.
   - Names to fix go in the niche's pronunciation dictionary, never in the script (the script
     and captions keep the real spelling). Follow the `/pronounce` skill: test versions, play
     compare.wav, I pick, approve only my pick, then rerun step 3.
   - If the report lists pronunciations still in testing, remind me they are not used yet.
   - Tell me the Music line (which track and volume, or none). The niche's music is added
     automatically; to change it, edit `music` in the niche's config.json and rerun step 3.
5. Render a preview from `renderer/`:
   `npm run render -- ../storyboards/<slug>.voiced.storyboard.json --preview`
   Tell me the file path and ask me to watch it. This is **gate 4 (final preview)**. **Stop and wait.**
6. Only after I approve the preview (gate 4), render the final:
   `npm run render -- ../storyboards/<slug>.voiced.storyboard.json`
   It writes `FinalCut/<NN>-<name>/<slug>-vN.mp4`: the video's numbered folder (a new video
   gets the next channel number) and the next free version N. Report the file path, duration
   and size. Never delete or overwrite earlier versions.
7. Next step: `/publish $0` builds the upload kit (gate 5) (title, description, tags, Instagram caption,
   thumbnails) in the same folder.
