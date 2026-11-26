---
name: new-niche
description: Set up a new niche folder (brief, style sheet, config) by interviewing the user.
argument-hint: <niche-name>
disable-model-invocation: true
allowed-tools: Read Bash(node scripts/check-niche.mjs *)
---

Create the niche `$0`.

1. If `niches/$0/` already exists, stop and ask whether to edit it instead.
2. Copy `niches/_template/` to `niches/$0/` and set `"name": "$0"` in `config.json`.
3. Interview me, at most 4 questions per message, until you can fill every section of
   `niche.md` and `style-sheet.md`: one-line description, audience, 3-5 content pillars,
   tone, words to avoid, whether facts need sources and which sources count, off-limits
   topics, hook style, visual mix, colours (offer a palette if I have none), voice.
   Never invent facts about my audience or goals; ask.
4. For the voice, offer to make samples:
   `<python> scripts/voice/sample_voices.py "<a line in the niche's tone>" af_heart am_michael bf_emma`
   where `<python>` is `.venv/bin/python` or `.venv\Scripts\python.exe`. Files land in
   `out/voice-samples/`.
5. Fill `niche.md` and `style-sheet.md` in my words. Put everything code can check in
   `config.json`: length range, colours, voice, `sourcesRequired`, banned phrases (keep the
   template's list and add mine), blocked topic words.
6. Run `node scripts/check-niche.mjs $0` and fix until it passes.
7. Show me a short summary of the niche and the config values. Next step: `/draft $0 "<idea>"`.
