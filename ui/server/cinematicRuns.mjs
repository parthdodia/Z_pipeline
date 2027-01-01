// Claude runs of the cinematic niche (docs/prd-cinematic-niche.md): the shot sheet, the music, the boards, the clips and
// the kit. Same stage names as the narrated niches (draft, music, art, publish), so sessions, credits and the ledger
// work as for every video; buildClaude (claude.mjs) asks here first. `h` = claude.mjs's tool-list helpers.
import { HttpError } from "./security.mjs";
import { readJsonSafe, exists, dossierRel, ideaRel, finalFor, finalFolders, niche, readCommentOptions } from "./files.mjs";
import { loadStatus } from "./status.mjs";
import { spentOn, elevenBudgetFor } from "./credits.mjs";
import { isCine, shotsRel, readShots, panelOf, pictureOf, stillsOf, problemsOf, musicEdits, rapStyles } from "./cinematic.mjs";
import { shotsHash, isRap, isChant, chorusAnswer, prologueText } from "../../scripts/cinematic/lib.mjs";

const sheetOk = (n, slug) => { const d = readShots(n, slug); return !!d && loadStatus(n, slug)?.gates?.script?.hash === shotsHash(d); };
const needCredits = (args) => { if (args.confirmCredits !== true || !(Number(args.estimate) > 0)) throw new HttpError(409, "Confirm the credit estimate first."); };

/** What an art run works on: board numbers, or clip ids; only what exists on the sheet, only what is missing unless named. */
function targetsOf({ n, slug }, args) {
  const doc = readShots(n, slug), want = Array.isArray(args.targets) ? args.targets.map(String).slice(0, 30) : [];
  if (args.part === "boards") {
    const all = [...new Set(doc.clips.map((c) => c.board))].sort((a, b) => a - b);
    return want.length ? all.filter((b) => want.includes(String(b))) : all.filter((b) => doc.clips.some((c) => c.board === b && !panelOf(slug, c.id)));
  }
  if (args.part === "panel") return doc.clips.filter((c) => want.includes(c.id) && panelOf(slug, c.id)).map((c) => c.id).slice(0, 1); // one picture, painted again (PRD L22)
  return want.length ? doc.clips.filter((c) => want.includes(c.id)).map((c) => c.id) : doc.clips.filter((c) => !pictureOf(slug, c.id)).map((c) => c.id);
}

const PICTURE_RULES = [
  "Facts first: read each shot's verse (node scripts/sources/show.mjs <library id> <ref>) and take every object, wound, position, garment and person from it, read literally. What the text does not say is the shot sheet's design choice, never your own new fact. Read \"continuity\" and \"wear\": what a figure has lost stays lost.",
  "Indian chariots, bows, armour and round Indian shields; name and refuse European ones. No blood, open wounds or severed heads. The painted bronze-gold 2D look of niches/cinematic/style-sheet.md and the art/README.md style block, never a 3D render or a photograph.",
];
const SAFE = (doc) => isRap(doc)
  ? "Faces, hands, weapons and the action in the upper two thirds of the 9:16 picture: the lyrics stand across the lower third in every shot, so only cloth, ground, dust or dark goes there. No text in the picture."
  : "Square-safe: faces, hands, weapons and the action inside the middle square of the 9:16 picture. The top fifth is calm (sky, dust, dark) in every shot that carries a text card: the lettering goes there. No text in the picture.";
const HANDS = "Hands (PRD L11): each hand has five fingers and holds exactly what the clip's \"holds\" says, in the way the thing is really held; each figure wears exactly its \"wear\"; what the text says they drop or lose leaves them in the clip that shows it.";

/** A line as it is sent: what the crowd chants stands in round brackets, the usual way to mark backing voices (PRD L20). */
const sungText = (l) => {
  const answer = l.speaker === "both" ? chorusAnswer(l) : null;
  return l.speaker === "crowd" ? `(${l.text})` : answer ? `${l.text.slice(0, l.text.lastIndexOf(answer))}(${answer})` : l.text;
};
/** The style of a run: a chant sheet is always a chant, any other sheet never is. */
const styleFor = (doc, all, asked) => (isChant(doc) ? "chant" : all.styles[asked] ? asked : all.default);
/** The lyrics as ElevenLabs gets them: the sheet's lines under one note for the rapper (more notes made it skip lines). */
function songText(doc, style, from = 1) {
  const L = doc.lyrics.filter((l) => l.n >= from).map(sungText);
  return from > 1 ? ["[Verse - starts instantly, full beat, hard aggressive rap]", ...L, "", "[One huge final drum hit]"].join("\n") : [style.start, ...L, "", style.end].join("\n");
}
/** The run that makes a rap: the beat first, then the rap on that beat (owner, 2026-12-29; PRD L17). */
function beatFirstPrompt({ n, slug }, C, doc, id, style) {
  const music = "node_type \"music\", model_id \"eleven_music_v2_5\", generations_count 1";
  const beat = { duration_seconds: C.rap.seconds - 2, instrumental: true, lyrics_type: "instrumental" };
  const rap = { duration_seconds: C.rap.seconds, instrumental: false, lyrics_type: "custom", lyrics: songText(doc, style) };
  const poll = "Poll mcp__elevenlabs__creative_get_flow_run_status with the flow_id and session_ids, pausing with node ui/tools/studio-tool.mjs wait <poll_after_seconds> between calls, until all_completed or has_failures is true. Do not copy the links anywhere: Studio records them.";
  return [
    `Make the rap of the reel "${slug}" with ElevenLabs Music, in two generations: the BEAT first, then the RAP on that beat. ONE of each (owner, 2026-12-28; another only when the owner asks). The pictures are cut to it.`,
    "Everything is decided: send the prompts and the parameters below exactly as they stand. Change nothing, except where the owner's note for this run asks for it; never change a word of the lyrics (they are approved).",
    "1. Call mcp__elevenlabs__account_get_usage once. Remaining credits = character_limit minus character_count; if fewer than the estimate below, stop and say so.",
    `2. The beat. Call mcp__elevenlabs__creative_generate_in_flow ONCE: ${music}, no flow_id, model_parameters ${JSON.stringify(beat)}. Keep the flow_id and the node_id of the result. Never call it again to retry: every call is charged.`,
    `The beat's prompt:\n${style.beatPrompt}`,
    `3. ${poll}`,
    `4. Run node ui/tools/cinematic_tool.mjs save-beat ${slug} <the beat's generation id> ${id}. It saves the beat as beat-N and checks its tempo. If it prints ERROR, stop here and report it: never pay for a rap on a bad beat.`,
    `5. The rap. Call mcp__elevenlabs__creative_generate_in_flow ONCE more: ${music}, flow_id = the beat's flow_id, connect_from = [the beat's node_id], model_parameters ${JSON.stringify(rap)}. Never without connect_from: the rap must be made on the beat. Never call it again to retry.`,
    `The rap's prompt:\n${style.rapPrompt}`,
    `6. ${poll}`,
    `7. Run node ui/tools/cinematic_tool.mjs save-rap ${slug} <the rap's generation id> ${id} beat-N, with the name step 4 gave.`,
    "It downloads the take, checks every line of the lyrics against it, adds the build-up and sets the shot times. It can take a minute. Report its OK and WARN lines word for word.",
    "8. Call mcp__elevenlabs__account_get_usage again.",
  ].join("\n");
}
/** The run that makes a rap, or the ending of one that skipped its last lines (owner, 2026-12-28; PRD L4, L5). */
function rapPrompt({ n, slug, args }, C) {
  const doc = readShots(n, slug), all = rapStyles(n), id = styleFor(doc, all, args.style);
  const old = args.ending ? musicEdits(slug, doc).find((e) => e.tag === args.ending) : null;
  if (!old) return beatFirstPrompt({ n, slug }, C, doc, id, all.styles[id]);
  const style = all.styles[old.style] ?? all.styles[id], from = Math.max(2, old.missing[0] - 2);
  const seconds = Math.max(12, 4 * (doc.lyrics.length - from + 1));
  const params = { duration_seconds: seconds, instrumental: false, lyrics_type: "custom", lyrics: songText(doc, style, from) };
  return [
    `Make the missing ending of ${old.tag} for the reel "${slug}" with ElevenLabs Music: one short take of its last lines. Studio joins it to the take.`,
    "Everything is decided: send the prompt and the parameters below exactly as they stand. Change nothing, except where the owner's note for this run asks for it; never change a word of the lyrics (they are approved).",
    "1. Call mcp__elevenlabs__account_get_usage once. Remaining credits = character_limit minus character_count; if fewer than the estimate below, stop and say so.",
    `2. Call mcp__elevenlabs__creative_generate_in_flow ONCE: node_type "music", model_id "eleven_music_v2_5", generations_count 1, no flow_id, model_parameters ${JSON.stringify(params)}. Never call it again to retry: every call is charged.`,
    `The prompt:\n${style.endingPrompt}`,
    "3. Poll mcp__elevenlabs__creative_get_flow_run_status with the flow_id and session_ids, pausing with node ui/tools/studio-tool.mjs wait <poll_after_seconds> between calls, until all_completed or has_failures is true. Do not copy the links anywhere: Studio records them.",
    `4. Run node ui/tools/cinematic_tool.mjs save-ending ${slug} ${old.tag} <generation id>.`,
    "It downloads the take, checks every line of the lyrics against it, adds the build-up and sets the shot times. It can take a minute. Report its OK and WARN lines word for word.",
    "5. Call mcp__elevenlabs__account_get_usage again.",
  ].join("\n");
}

/** The run that records the spoken prologue (owner, 2026-12-28; PRD L15): one take, the niche's narrator, the sheet's words. */
function prologuePrompt({ n, slug }, C) {
  const tts = niche(n).cfg.tts, text = prologueText(readShots(n, slug));
  return [
    `Record the spoken prologue of the reel "${slug}" with ElevenLabs: ONE take. No music in this run.`,
    "Everything is decided: send the text exactly as it stands (it is approved). Change nothing, except the notes in square brackets where the owner's note for this run asks for another delivery.",
    "1. Call mcp__elevenlabs__account_get_usage once. Remaining credits = character_limit minus character_count; if fewer than the estimate below, stop and say so.",
    `2. Call mcp__elevenlabs__creative_generate_speech ONCE: voice_id "${tts.voice}", model_id "${tts.model}", generations_count 1, no flow_id. Never call it again to retry: every call is charged.`,
    `The prompt:\n${C.rap.prologue.tags} ${text}`,
    "3. Poll mcp__elevenlabs__creative_get_flow_run_status with the flow_id and session_ids, pausing with node ui/tools/studio-tool.mjs wait <poll_after_seconds> between calls, until all_completed or has_failures is true. Do not copy the links anywhere: Studio records them.",
    `4. Run node ui/tools/cinematic_tool.mjs save-prologue ${slug} <generation id>. It downloads the take, checks its words, puts the drone and the drums under it and works out where the rap starts. Report its OK and WARN lines word for word.`,
    "5. Call mcp__elevenlabs__account_get_usage again.",
  ].join("\n");
}

export function cineStage(stage, h) {
  const { BASE, files, both, py, OPENART, ELEVEN } = h;
  const search = [...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *")];
  const C = (n) => niche(n).cfg.format.cinematic;
  return {
    draft: {
      label: "Write the shot sheet",
      tools: ({ n, slug }) => [...BASE, ...files(shotsRel(n, slug)), ...search, ...both("node scripts/cinematic/check-shots.mjs *")],
      prompt: ({ n, slug }) => [
        `Write the shot sheet of the reel "${slug}" (niche ${n}): ${shotsRel(n, slug)}. This niche has no script; do not use the draft skill.`,
        readShots(n, slug) && !isRap(readShots(n, slug)) ? "This sheet is for an instrumental: keep it one, unless the owner's note asks for a rap." : `It is a ${C(n).track === "instrumental" ? "reel cut to an instrumental (section 6 of the guide), unless the idea file or the owner's note asks for a rap" : "rap reel (\"track\": \"rap\"): the lyrics tell the story. Only when the idea file or the owner's note asks for an instrumental, follow section 6 of the guide"}.`,
        `1. Read niches/${n}/script-guide.md (how to write it, the shape, the fields, the cuts), niches/${n}/niche.md, niches/${n}/style-sheet.md, ${ideaRel(n, slug)}, the fact sheet ${dossierRel(n, slug)}, and the finished example: niches/${n}/rap-example.shots.json for a rap, ideas/${n}/karna-vs-arjuna.shots.json for an instrumental.`,
        "2. Every fact comes from the fact sheet. Read each verse you use in full (node scripts/sources/show.mjs <library id> <ref>) before you describe the shot. If the story needs a fact the fact sheet lacks, stop and say so.",
        `3. Look at which approved character sheets exist (art/characters/*), and pick sound effects by id from renderer/public/sfx/catalog.json (Grep it, it is large).`,
        `4. Write the file, then run node scripts/cinematic/check-shots.mjs ${shotsRel(n, slug)} and fix it until it passes. Fix warnings too, unless there is a reason.`,
        "For a rap, match every line of the lyrics to its verse once more before you stop, word by word: no added fact, number, title, feeling or speech.",
        "Stop at gate 1. The Summary line says the story in one sentence, then what was moved in time and what was left out.",
      ].join("\n"),
      extra: ({ n, slug }) => (exists(shotsRel(n, slug)) ? `A shot sheet already exists at ${shotsRel(n, slug)}. Revise that file; change only what the request needs.` : ""),
      check: ({ n, slug }) => { if (!exists(dossierRel(n, slug))) throw new HttpError(409, "Write the fact sheet first (Fact sheet card)."); },
    },

    music: {
      label: "Make the music",
      tools: ({ slug, args }) => args?.prologue ? [...BASE, ...ELEVEN("creative_generate_speech"), ...both(`node ui/tools/cinematic_tool.mjs save-prologue ${slug} *`), ...both("node ui/tools/studio-tool.mjs wait *")] : [...BASE, ...ELEVEN("creative_generate_in_flow", "creative_get_model_guide"),
        ...both(`node ui/tools/cinematic_tool.mjs save-music ${slug} *`), ...both(`node ui/tools/cinematic_tool.mjs save-beat ${slug} *`), ...both(`node ui/tools/cinematic_tool.mjs save-rap ${slug} *`), ...both(`node ui/tools/cinematic_tool.mjs save-ending ${slug} *`), ...both("node ui/tools/studio-tool.mjs wait *")],
      prompt: ({ n, slug, args }) => {
        if (args.prologue) return prologuePrompt({ n, slug }, C(n));
        if (isRap(readShots(n, slug))) return rapPrompt({ n, slug, args }, C(n));
        const m = C(n).music;
        return [
          `Make the music for the wordless reel "${slug}" with ElevenLabs Music: ${m.takes} instrumental take${m.takes === 1 ? "" : "s, from one prompt,"} of ${m.seconds} seconds. The picture will be cut to it, so its shape matters more than anything.`,
          `1. Read ${shotsRel(n, slug)} (the story, and "music": the lead instrument and the mood) and section F of docs/prd-cinematic-niche.md (the base prompt). Read the .json files in art/videos/*/music/ of this niche's other videos, if any, so this one does not sound the same.`,
          `2. Write one prompt from the base prompt (under 1,200 characters). Keep its shape word for word in meaning: one continuous piece that never loops or repeats a section, a very quiet sparse opening, tension rising without a break, a one-beat silence, a massive drop at full power, then on to one final hit that rings out. Keep "exactly ${readShots(n, slug)?.bpm ?? C(n).bpm} bpm", "purely instrumental, no vocals" and "wide dynamic range". Change only the lead instrument, the mood and the colours. Never cues timed to the second: the model does not follow them. No artist, film or song names.`,
          "3. Call mcp__elevenlabs__account_get_usage once. Remaining credits = character_limit minus character_count; if fewer than the estimate below, stop and say so.",
          `4. Call mcp__elevenlabs__creative_generate_in_flow ONCE: node_type "music", model_id "eleven_music_v2_5", generations_count ${m.takes}, model_parameters {"duration_seconds": ${m.seconds}, "instrumental": true, "lyrics_type": "instrumental"}, your prompt, no flow_id. Never call it again to retry: every call is charged.`,
          "5. Poll mcp__elevenlabs__creative_get_flow_run_status with the flow_id and session_ids, pausing with node ui/tools/studio-tool.mjs wait <poll_after_seconds> between calls, until all_completed or has_failures is true. Do not copy the links anywhere: Studio records them.",
          `6. For each completed generation run node ui/tools/cinematic_tool.mjs save-music ${slug} <generation id>. It downloads the take, measures it and lays one unbroken stretch of it on the shot sheet, its own drop on the drop shot. Report its OK and WARN lines.`,
          "7. Call mcp__elevenlabs__account_get_usage again.",
        ].join("\n");
      },
      extra: (_c, args) => [
        "This run is not a skill and has no gate: stop when the takes are saved (or when a step fails). Never choose the music: the owner picks an edit at gate 2.",
        `The owner confirmed an estimate of about ${args.estimate} ElevenLabs credits for this run.`,
        args.prologue ? "The Summary line says how long the prologue is, when the rap starts, whether every word was heard, and the credits spent (the generation's price)." : isRap(readShots(_c.n, _c.slug)) ? "The Summary line says how long the reel is, which lines of the lyrics are missing (or that all are there), and the credits spent (the generations' prices). If lines are missing, say that Studio can make a separate ending; do not make it." : "The Summary line says, for each edit, whether it has a clear drop and a clear breath, and the credits spent (the generations' prices). If no edit has both, say that another take is needed.",
      ].join("\n"),
      check: ({ n, slug }, args) => {
        if (!sheetOk(n, slug)) throw new HttpError(409, "Approve the shot sheet first (gate 1): the music is edited to its times.");
        const doc = readShots(n, slug);
        if (args.prologue) {
          if (!prologueText(doc)) throw new HttpError(409, "The shot sheet has no prologue: write it first (Shot sheet card).");
          if (!C(n).rap?.prologue || !niche(n).cfg.tts?.voice) throw new HttpError(409, "This niche has no prologue voice.");
          if (problemsOf(n, slug, doc).errors.length) throw new HttpError(409, "The shot sheet has problems; fix them first.");
        } else if (isRap(doc)) {
          if (problemsOf(n, slug, doc).errors.length) throw new HttpError(409, "The shot sheet has problems; fix them first.");
          if (args.style != null && !rapStyles(n)?.styles?.[args.style]) throw new HttpError(400, "no such rap style");
          if (args.style != null && (args.style === "chant") !== isChant(doc)) throw new HttpError(400, isChant(doc) ? "This is a chant sheet: its style is chant." : 'The chant style needs a chant shot sheet ("style": "chant").');
          if (args.ending != null && isChant(doc)) throw new HttpError(409, "A chant has no separate ending: make another take.");
          if (args.ending != null) {
            const e = musicEdits(slug, doc).find((x) => x.rap && x.tag === args.ending);
            if (!e || e.otherLyrics) throw new HttpError(404, "no such rap of these lyrics");
            if (!e.missing.length) throw new HttpError(409, `${e.tag} raps every line: it needs no ending.`);
            if (e.missing[0] < 3 || e.missing.length !== doc.lyrics.length - e.missing[0] + 1) throw new HttpError(409, `${e.tag} skips lines that are not at its end; make another take.`);
          }
        }
        needCredits(args);
        // every ElevenLabs credit of a rap reel counts: beats, raps, endings, prologue (Muse review, 2026-12-29)
        const b = isRap(doc) ? elevenBudgetFor(slug, C(n).rap?.elevenBudget) : null;
        if (b?.cap != null && b.spent + Number(args.estimate) > b.cap) throw new HttpError(409, `Over the ElevenLabs budget: ${b.spent} credits spent on this video + this run's ${args.estimate} would pass the ${b.cap}-credit cap.`);
      },
    },

    art: {
      label: "Boards and clips",
      tools: ({ slug, args }) => [
        ...BASE, ...OPENART, ...search,
        ...files(`art/videos/${slug}/prompts/${args.part === "clips" ? "clips" : args.part === "panel" ? "panels" : "boards"}.json`), ...files(`art/videos/${slug}/art-notes.md`),
        ...both("node ui/tools/studio-tool.mjs file-info *"), ...both("node ui/tools/studio-tool.mjs upload *"), ...both("node ui/tools/studio-tool.mjs wait *"),
        ...(args.part === "clips" ? both(`node scripts/art/fetch_clip.mjs * ${slug} *`) : args.part === "panel" ? both(`node ui/tools/cinematic_tool.mjs save-panel ${slug} *`) : both(`node ui/tools/cinematic_tool.mjs save-board ${slug} *`)),
        ...py("ui/tools/contact_sheet.py *"),
      ],
      prompt: (c) => {
        const { n, slug, args } = c, t = targetsOf(c, args), dir = `art/videos/${slug}`;
        const head = `Read ${shotsRel(n, slug)} (approved), the fact sheet ${dossierRel(n, slug)}, niches/${n}/style-sheet.md, niches/${n}/script-guide.md sections 3 and 4, and section H of docs/prd-cinematic-niche.md (what we learned from the test shots).`;
        const upload = "Upload local images with node ui/tools/studio-tool.mjs file-info <file>, openart_upload_sign, node ui/tools/studio-tool.mjs upload, then openart_upload_metadata_get. Save to project \"Personal Project\", folder \"" + slug + "\" (openart_project_list, openart_folder_list; openart_folder_create if it is missing).";
        const doc = readShots(n, slug), rap = isRap(doc), rules = [...PICTURE_RULES, SAFE(doc), HANDS];
        if (args.part === "boards") return [
          `Paint ${t.length === 1 ? `board ${t[0]}` : `boards ${t.join(", ")}`} of the wordless reel "${slug}". A board is one picture with six panels, 3 across and 2 down, each panel one clip's opening picture (its "board" and "panel" numbers). Not the art skill; no separate paintings.`,
          head,
          ...rules,
          `1. Call openart_account_get. Write ${dir}/prompts/boards.json: {"boards": [{"n": 1, "prompt": "...", "references": ["<file>", ...]}]}. Each prompt: the style first; "a storyboard sheet of six separate 9:16 pictures in a grid, 3 across and 2 down, with thin plain black gaps, no borders, no numbers, no text"; then panel by panel (1-3 the top row, 4-6 the bottom row) the clip's action at its first instant, already moving, with size, angle, who and what they wear, the direction they act in, and the light. For a clip used by two shots, the panel shows the first. Two panels joined by a "match" cut have the shape or light in the same place and size.`,
          "2. References: the approved character sheet of each figure on that board (art/characters/<name>/, the newest approved version), wardrobe or location sheets where they fit; at most 6. A figure with no approved sheet is described fully in words, and named in the Summary. Our older paintings only where the shot sheet does not say they are wrong.",
          `3. ${upload}`,
          "4. For each board: openart_model_cost, then openart_generate_image with gpt-image-2-5-flare, image2image, aspect ratio 4:5, 4k, quality medium (it is a sheet, so the panels stay 9:16 each). One generation per board. Wait with studio-tool wait.",
          `5. node ui/tools/cinematic_tool.mjs save-board ${slug} <board number> <url>. It keeps the board and cuts it into panels named after the clips; it never overwrites. Read every panel large and check the hands first (fingers, grip, what they hold), then faces, clothes and facts: a fault here is copied into a clip that costs more. If anything is wrong, say so in the Summary; do not repaint without the owner.`,
          `6. Add a short entry to ${dir}/art-notes.md (date, board, model, credits, what to look at). Call openart_account_get again.`,
        ].join("\n");
        if (args.part === "panel") {
          const id = t[0], clip = doc.clips.find((x) => x.id === id), now = panelOf(slug, id);
          return [
            `Paint ONE picture of the reel "${slug}" again: ${id}, now ${now.path}. It is the opening picture of clip ${id} (board ${clip.board}, panel ${clip.panel}). Change no other picture. Not the art skill, no board, no clip.`,
            head,
            ...rules,
            args.message ? "What the owner wants changed is at the end of your instructions. Keep everything they do not name as it is in the current picture: the person, the clothes, the framing, the light and the style. If it goes against the fact sheet, follow the owner and flag it in the Summary." : `The owner gave no description: paint the same scene better. Read ${dir}/art-notes.md and put right what it says is wrong with ${id}; keep the framing, the people, the clothes, the light and the style.`,
            `1. Call openart_account_get. Read the current picture, the entry of ${id} in ${shotsRel(n, slug)} and its board's prompt in ${dir}/prompts/boards.json (the style and how these people look). Write or update ${dir}/prompts/panels.json: {"panels": [{"id": "${id}", "prompt": "...", "references": ["<file>", ...]}]} (keep the other entries). The prompt: the style, one vertical 9:16 picture, "image 1 is the current picture; keep it, except:", the change, then who and what they wear and hold. If another clip must match this one's framing (its "camera" says so), keep faces and objects in the same place and size.`,
            `2. References: the current picture first, then the approved character sheet of each figure in it (art/characters/<name>/) and the wardrobe items it needs; at most 5.`,
            `3. ${upload}`,
            "4. openart_model_cost with the references, then openart_generate_image with gpt-image-2-5-flare, image2image, aspect ratio 9:16, 2k, quality medium. ONE generation. Wait with studio-tool wait.",
            `5. node ui/tools/cinematic_tool.mjs save-panel ${slug} ${id} <url>. It saves the next version and never overwrites. Read it large next to the old one: the change, then hands, face, clothes and facts. If it is not right, say so in the Summary; do not paint again without the owner.`,
            `6. Add a short entry to ${dir}/art-notes.md (date, ${id}, what changed, credits, what to look at). Call openart_account_get again.`,
          ].join("\n");
        }
        return [
          `Make ${t.length} clip${t.length === 1 ? "" : "s"} of the wordless reel "${slug}": ${t.join(", ")}. Each is one 5 second Vivix clip from its panel. Not the art skill, no camera-led takes, no soft joins.`,
          head,
          ...rules,
          `1. Call openart_account_get. Write or update ${dir}/prompts/clips.json: {"clips": [{"id": "C1", "mode": "...", "prompt": "...", "references": ["<file>", ...], "endFrame": "<file or null>"}]} (keep the entries of clips you are not making). Each prompt opens with two sentences of the story from the fact sheet, then: the one action, already moving in the first frame and going on until the last; the camera's move, never stopping; what reacts and moves around it (dust, cloth, manes, embers, the crowd); who holds what, and that hands stay on it; the direction ("direction" in the shot sheet; one fighter always left to right, the other right to left); the horses' colour and the driver, repeated in every prompt; who is still because they are dead or unconscious. No lip movement. Read the shots that use the clip: an opening or an ending that fills the frame ("wipe") must be written into it.`,
          `Where a panel is newer than its board (a file ending in -vN), the owner had it changed: the panel and its entry in ${dir}/art-notes.md win over the shot sheet's description.`,
          "2. mode element2video: the clip's panel and the character sheets of its figures as references, each cropped or chosen so it shows only the people wanted. mode image2video: the panel as the start frame; when a shot using the clip leaves with \"through\", the next shot's panel as the end frame. If a clip with a start and an end frame times out twice (OpenArt refunds a timeout: check the balance), make it once with element2video and both pictures as references instead.",
          `3. ${upload}`,
          "4. openart_model_cost for both modes, then openart_generate_video with vivix-w1, 720p, 9:16, 5 seconds. One generation per clip, never a retry of one that is still running; submit again only after a failure or a timeout that was refunded. Wait with studio-tool wait.",
          `5. For each: node scripts/art/fetch_clip.mjs <url> ${slug} <name>, where the name is the clip id in small letters (c1), and c1-v2, c1-v3 for a remake. It never overwrites. Read its frame sheet (clips/<name>-frames.jpg) and check the action, the faces, the costume, the hands (what they hold, against \"holds\") and the direction: does the arrow, the wheel, the runner go the way the shot sheet says? If one goes backwards, say in the Summary that the free Reverse button fixes it.`,
          `6. Add a short entry to ${dir}/art-notes.md (date, clips, credits, what is wrong with any of them). Call openart_account_get again. Do not remake a bad clip without the owner: name it in the Summary and say what is wrong.`,
        ].join("\n");
      },
      extra: ({ args }) => [
        `Stop at ${args.part === "clips" ? "gate 3 (the owner watches every clip)" : "gate 2 (the owner looks at the panels)"}. The owner confirmed about ${args.estimate} OpenArt credits for this run: check the real prices first and stop if they come to more.`,
        `End with a line "CREDITS: spent <n>, balance <n>" before the Summary line.`,
      ].join("\n"),
      check: (c, args) => {
        const { n, slug } = c;
        if (!["boards", "clips", "panel"].includes(args.part)) throw new HttpError(400, "part: boards, clips or panel");
        if (!sheetOk(n, slug)) throw new HttpError(409, "Approve the shot sheet first (gate 1).");
        if (args.mode === "edit") return; // one picture edited in code: no credits
        if (problemsOf(n, slug, readShots(n, slug)).errors.length && !loadStatus(n, slug)?.gates?.script?.forced) throw new HttpError(409, "The shot sheet has problems; fix them first.");
        if (args.part === "boards" && isRap(readShots(n, slug)) && !musicEdits(slug, readShots(n, slug)).some((e) => e.current)) throw new HttpError(409, "Make the rap first: the song comes before the pictures.");
        if (args.part === "clips" && !loadStatus(n, slug)?.gates?.scenes?.approvedAt) throw new HttpError(409, "Approve the boards and the music first (gate 2).");
        if (args.part === "panel" && !targetsOf(c, args).length) throw new HttpError(404, "Pick one painted picture to remake.");
        if (!targetsOf(c, args).length) throw new HttpError(409, "Nothing to make: every picture is there. Pick the ones to make again.");
        if (args.part === "clips") {
          const kept = targetsOf(c, args).filter((id) => stillsOf(slug).has(id));
          if (kept.length) throw new HttpError(409, `Kept as a painting: ${kept.join(", ")}. Choose "Make it a clip" first.`);
        }
        needCredits(args);
        const cap = niche(n).cfg.format.budgetCredits, spent = spentOn(slug);
        if (cap && spent + Number(args.estimate) > cap) throw new HttpError(409, `Over the budget: ${spent} credits spent on this video + this run's ${args.estimate} would pass the ${cap}-credit cap.`);
      },
    },

    publish: {
      label: "Make kit",
      tools: ({ slug }) => {
        const fin = finalFor(slug);
        return [...BASE, ...both("node scripts/sources/show.mjs *"), ...files(`${fin.folder}/upload-details.txt`), ...files(`${fin.folder}/comment-options.json`), ...files("FinalCut/README.md"),
          ...py("scripts/publish/make_thumbnail.py *"), ...both("node scripts/publish/check_kit.mjs *")];
      },
      prompt: ({ n, slug }) => {
        const fin = finalFor(slug), last = fin.versions.at(-1);
        const rap = readJsonSafe(`art/videos/${slug}/cut.json`)?.music?.match(/^rap-\d+/)?.[0], spoken = rap && prologueText(readShots(n, slug));
        const example = finalFolders().filter((f) => f.details && f.folder !== fin.folder).at(-1)?.folder ?? null;
        return [
          `Write the upload kit of the reel "${slug}" into ${fin.folder}/ (video ${last.file}). The reel has no script, no narration and no voiced storyboard, so do not run the publish skill; read .claude/skills/publish/SKILL.md for the rules of the texts, the comment options and the thumbnails, and keep them, with these differences:`,
          `- The story comes from the fact sheet ${dossierRel(n, slug)}; the reel is ${shotsRel(n, slug)}. ${rap ? "The rap tells it in short lines" : "The video tells nothing in words"}, so the texts retell what happens in it, in fresh words, for someone who does not know it.`,
          `- The YouTube description and the Instagram caption carry the same story, word for word, about 150-170 words (niches/cinematic/niche.md, "Descriptions"): a two-sentence opening (what the event is remembered for, then what is overlooked), then short paragraphs that tell the story behind the title question and ANSWER it from the cited verses (who wants what, what is offered, why they choose as they do), then the outcome and a last line that comes back to the question; then the closing quote, the sources, the series line and the hashtags. Open the verses (scripts/sources/show.mjs): never restate the rap line by line. The lore description tells the same at its usual length. Good example: FinalCut/44-karna-vs-arjuna/upload-details.txt.`,
          `- The comment choice line goes only under PINNED COMMENT and in comment-options.json, never in a description or caption.`,
          `- Never tell, list or mention what the reel leaves out, changes or hides ("leftOut", "changed" and "captionMustSay" in the shot sheet), whatever the example kit does. Anything the owner should know about that goes in the owner's notes, in one line (owner, 2026-12-29).`,
          ...(rap ? [`- This version is a rap: its lyrics are on screen as captions (the "words" in art/videos/${slug}/music/${rap}.json). The texts must not copy the lyrics.`] : []),
          ...(spoken ? [`- It opens with a spoken prologue: "${spoken}" The hook question may build on it, in other words.`] : []),
          `- Instagram line 1: the hook as a question. The first comment is a two-sided question the story really leaves open.`,
          `- Thumbnails: scripts/publish/make_thumbnail.py from one of the panels in art/videos/${slug}/panels/ (the strongest face or weapon), in the niche's style; read its header for the arguments. Look at both.`,
          `- upload-details.txt has exactly the layout and headings of ${example ? `${example}/upload-details.txt` : "the publish skill"} (Studio reads it), and comment-options.json the shape of ${example ? `${example}/comment-options.json` : "the publish skill"} with "chosen": null.`,
          `- Say in the owner's notes that the music is ElevenLabs and that commercial use must be confirmed before the first upload.`,
          `Then run node scripts/publish/check_kit.mjs ${fin.folder}/upload-details.txt until it passes, and add or update this video's row in FinalCut/README.md (the last number stays the channel's).`,
        ].join("\n");
      },
      extra: ({ slug }) => `Never upload or post anything.${readCommentOptions(slug)?.chosen ? " The owner already chose a first comment: keep it." : ""} Stop at gate 5.`,
      check: ({ slug }) => { if (!finalFor(slug)?.versions?.length) throw new HttpError(409, "Render the final first."); },
    },
  }[stage] ?? null;
}

/** Extra lines for the shared research run: a reel needs to know how things look. */
export const cineResearchNote = "This fact sheet is for a reel cut to music (niche cinematic), usually with a rap that tells the story: one deed only. Add to the facts what can be SEEN, each with its verse: what each person wears and holds and when that changes, what every object is and how it works, the place, the light, the animals, the order of the blows. Say plainly how it ends and who does what to whom at the end: the reel always shows the outcome. Quote in full the short phrases that could be a line of the rap or a text card.";
export const cineStageFor = (n, stage, h) => (isCine(n) ? cineStage(stage, h) : null);
/** Narrated stages a cinematic video never runs. */
export const CINE_STAGES = new Set(["research", "draft", "music", "art", "publish", "ideas"]);
