# Rules for videos made under older pipeline versions

Moved out of CLAUDE.md on 2026-12-21 (owner: shorter standing orders, cheaper and clearer runs). Every video these
rules cover is already uploaded; read this file only when re-rendering, remaking or fixing one of them. A video keeps
the rules it was made under: never rewrite an old video in a newer format. The full CLAUDE.md as it was before the
move: `docs/archive/CLAUDE-full-2026-12-20.md`.

## How Studio and the checks tell them apart
- **Before v3.0 (2026-12-08):** the script has `## Hooks` hook options, or, before a script, the `.sources.md` is the
  long lore dossier. Studio marks the video `legacy`; its Claude runs follow each skill's `legacy-v2.md`, and
  `niches/<niche>/legacy-v2/` for lore and ramayan.
- **Before v3.1 retention (2026-12-16):** `retention: null` in the niche config's `format.videoLimits[slug]`, or
  covered by `format.legacy`.
- **Per-video limits:** a video made before a niche limit changed keeps its own in `format.videoLimits[slug]`
  (length, words, camera, takes, retention). Studio, the checks and the skills read it.

## Before v3.0
- The old script checks: `check-script.mjs` hands these scripts to `check-script-v2.mjs`. The config's hook and
  ending fields apply (three hooks, seven ending shapes: Mirror, Irony, Words come true, Short flip, What it set in
  motion, Last image, Question answered).
- The long lore dossier, approved by the owner before the script.
- A names gate: every name approved or kept as written before the storyboard plan (ramayan: every name waits for
  the owner); then Studio starts the plan.
- The storyboard plan approval; each character sheet, painting and clip approved, then the art set; Fill clicked by
  the owner.
- The niche's voice speed, and no credit cap.

## Story format and bookends (2026-12-10 / 12)
- Lore and ramayan videos made before 2026-12-12 keep the 10-beat format and their intro/outro (`format.legacy`,
  lore's `legacyBookends`). Lore's intro: question-mark video + "Have you ever wondered why?"; outro: the logo video
  + "Every myth hides a reason, and every reason tells a story."
- Ramayan videos made before v3.1 keep the outro title card and tag "This is Ramayan: The Why."

## Camera
- **Drift:** lore, ramayan and slavic videos planned before 2026-12-15 keep the `drift` camera
  (`format.videoLimits[slug].camera`).
- **One-take with a clip per painting** (gods-doomsday from 2026-12-12; ragnarok, fimbulwinter, loki-binding,
  fall-of-dwarka: `format.videoLimits[slug].takes: null`): every clip goes from its painting to the next (`endSrc`),
  the last back to the first. Clips `fit: "stretch"` to their scenes (0.5x-1.2x); a clip too short for that opens on
  its own painting held live (`lead`) with a slow one-way `dolly`, and plays at 0.8x in the scene's last part. Every
  clip names its `seam` (seconds, from `scripts/art/seam_sheet.py`'s sheets), and `renderer/src/clips/OneTake.tsx`
  puts each seam on the next scene's first word. The camera holds, snaps on a word (`snap`) and holds; a painting may
  cut once to a punch-in (`punch`). gods-doomsday scripts of that time: at most 70 s / 140 words, up to 10 scenes.
- **A clip shorter than its scene** (drift videos) gets a `tail`: its last frame, from `scripts/art/clip_tail.mjs`,
  moving like a painting until the scene ends (owner, 2026-12-10: no frozen pause).
- **PixVerse V6** clips (image2video, 720p, 5 s, 70 credits): one per painting, for videos before 2026-12-16.

## Wardrobes
- Videos planned before 2026-12-19 (no storyboard `wardrobe` object) keep per-character wardrobe sheets, each with
  at least two complete attire sets plus shared signature items, tagged by set in `wardrobe.json`.
- Videos planned before the wardrobe library (2026-12-17) keep their character wardrobes.

## Studio
- The Week view home screen was removed on 2026-12-20 (owner: not needed for now); the Board is the home screen.
