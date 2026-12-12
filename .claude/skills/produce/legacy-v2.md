<!-- Pre-v3.0 version of this skill, kept for videos made before 2026-12-08 (owner, 2026-12-08: v3.0 is for
new videos only; old videos keep the rules they were made under). This is SKILL.md exactly as it was before the
v3.0 revamp (git HEAD 585bd26). Use it only for a video whose script has hook options (## Hooks) or, before it
has a script, whose ideas/<niche>/<slug>.sources.md is the long lore dossier (not a 1-page fact sheet). Do not
change it. Where its config fields are named (maxHookWords, hookStartsWith, endingShapes, maxEndingWords,
names.autoApprove), they are still in the niche config for these videos. Where it points to
niches/<niche>/niche.md or script-guide.md, read niches/<niche>/legacy-v2/ instead when that folder exists (lore,
ramayan); the slavic niche has no pre-v3.0 copy (its files were never in git), so use its current files. -->
<!-- 2026-12-12 (owner): lore and ramayan now follow the slavic story format (lore without intro/outro; ramayan keeps its outro in bookends). For an old video of those niches, the config's old values are in format.legacy (style, minSec, maxSec, wordsMin, wordsMax) and lore's old intro/outro in legacyBookends: read them wherever this file says format or bookends. The scripts apply them themselves (scripts/lib.mjs legacyView). -->


---
name: produce
description: Generate the voice and captions for an approved storyboard, render a preview, then the final video.
argument-hint: <storyboards/slug.storyboard.json>
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/validate-storyboard.mjs *)
---

Storyboard: `$0`

1. Run `node scripts/validate-storyboard.mjs $0`. Stop if it fails. If it reports paintings that
   are "planned but not made yet", the storyboard is still a plan: say the next step is `/art`
   (then `/storyboard fill`), and stop.
2. Find the project's Python: `.venv/bin/python` (macOS/Linux) or `.venv\Scripts\python.exe`
   (Windows). If neither exists, show me the "Voice and captions" setup from README.md and stop.
3. Names first: if the validator in step 1 warned about names not checked for pronunciation,
   stop and run the `/pronounce` flow for them (Hindu and Sanskrit names especially). Continue
   only when every name is approved or kept as written, or I say to go ahead anyway.
   Then run `<python> scripts/voice/make_voice.py $0`.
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
   Tell me the file path and ask me to watch it. **Stop and wait.**
6. After I approve, render the final:
   `npm run render -- ../storyboards/<slug>.voiced.storyboard.json`
   It writes `FinalCut/<NN>-<name>/<slug>-vN.mp4`: the video's numbered folder (a new video
   gets the next channel number) and the next free version N. Report the file path, duration
   and size. Never delete or overwrite earlier versions.
7. Next step: `/publish $0` builds the upload kit (title, description, tags, Instagram caption,
   thumbnails) in the same folder.
