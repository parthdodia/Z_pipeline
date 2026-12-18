// Claude stages (design §8): headless `claude -p` runs of the existing skills, with a fixed tool
// list per stage (--permission-mode dontAsk refuses everything else), session ids saved so the
// owner's change requests continue the same conversation, and credit tracking for art.
import { HttpError, assertSlug } from "./security.mjs";
import {
  exists, readText, readScript, scriptRel, ideaRel, voicedRel, finalFor, listNiches, niche, atomicWrite, setSection, backup, sbRel, readJsonSafe, paintings,
  clips, artReadiness, planStatus, dossierRel, readDossier, openNames, namesToLookUp, namesRel, backlog, DISCARDED_HEADING, storyboardDrift, mtime, lengthInfo,
} from "./files.mjs";

/**
 * The fact sheet the script is written from (v3.0: no gate, so any fact sheet counts); an older long dossier
 * counts only while it is approved and unchanged since. null otherwise.
 */
function approvedDossier(n, slug) {
  if (!exists(dossierRel(n, slug))) return null;
  const d = readDossier(n, slug);
  if (d.factSheet) return d;
  return d.status === "approved" && loadStatus(n, slug)?.gates?.sources?.hash === d.hash ? d : null;
}
import { planOf, isPlaceholder, storyboardLabelProblems, LABEL_MAX, videoFormat, takesOf } from "../../scripts/lib.mjs";

/** Camera-led takes (owner, 2026-12-16) for this video, or null (a clip per painting; older videos). */
const takesFor = (n, slug) => takesOf(videoFormat(niche(n).cfg?.format, slug));
/** What a take run is told (art/README.md "Camera-led takes"; the art skill, step 8 "Takes"). */
const TAKE_RULES = "Camera-led takes (owner, 2026-12-16; art/README.md \"Camera-led takes\", skill step 8 \"Takes\"): ONE take per take group, model vivix-w1, mode element2video, 720p, 9:16, the group's paintings and the painting it lands on as Image 1..n references (visualReferences with their OpenArt URLs), its length from its scenes (up to 15 s), quoted with openart_model_cost first. The CAMERA tells the story: one clear, brisk camera move per painting (push-in, crane, arc, tracking, parallax drift, rack focus; an arc is a quarter-orbit in about 3 s, never sluggish), the figures almost still like a painting that breathes, moving only where the story needs it (a held sword trembles, lips as he speaks). Every hand-over is one continuous camera move that morphs into the next painting through its bridge (owner: never a hard cut; say \"no cut, one continuous shot\" at each hand-over). Time marks from the scenes' planned seconds. The paintings' style block in every prompt (flat 2D planes, dry-brush, not a 3D render). Fetch with node scripts/art/fetch_clip.mjs <url> <slug> clip-scene-<first painting id> (it removes the soundtrack).";
import { listDir } from "./files.mjs";

/** The newest character sheet file of a character (art/characters/<name>/<name>-sheet-vN.png), or null. */
const latestSheet = (name) => listDir(`art/characters/${name}`, (d) => d.isFile())
  .filter((f) => /-sheet-v\d+\.png$/.test(f))
  .sort((a, b) => Number(a.match(/-v(\d+)\.png$/)[1]) - Number(b.match(/-v(\d+)\.png$/)[1])).pop() ?? null;

/** The newest wardrobe sheet of a character (art/characters/<name>/wardrobe/<name>-wardrobe-vN.png), or null. */
const latestWardrobe = (name) => listDir(`art/characters/${name}/wardrobe`, (d) => d.isFile())
  .filter((f) => /-wardrobe-v\d+\.png$/.test(f))
  .sort((a, b) => Number(a.match(/-v(\d+)\.png$/)[1]) - Number(b.match(/-v(\d+)\.png$/)[1])).pop() ?? null;

/**
 * Images changed in code (ui/tools/local_edit.py, or by hand in chat): their pixels differ from anything on
 * OpenArt, so a clip or an OpenArt edit must upload the file instead of reusing an old resource:<id>.
 * Known from the recipes in the folder's edits/ (each names its "out" image).
 */
function editedInCode(dir) {
  const out = new Set();
  for (const f of listDir(`${dir}/edits`, (d) => d.isFile()).filter((f) => f.endsWith(".json"))) {
    const o = readJsonSafe(`${dir}/edits/${f}`)?.out;
    if (typeof o === "string") out.add(o.split("/").pop());
  }
  return out;
}

/** Owner's rule (2026-11-29): when a new version shows a different scene than its plan, the plan is updated with it. */
const planFollows = (slug) => `Plans follow the paintings (owner, 2026-11-29): if a new version of a scene painting shows a different scene from its plan's brief (another setting, action, figures, outfits or composition, not just a fix of the same picture), update that plan in the same run so the brief, the clip brief and every later step match the painting. Write art/videos/${slug}/edits/plan-<plan id>.json with a "reason" and only the fields that change: "brief" (what the painting now shows, fact-checked in the source text, design choices labelled), "figures" (main character first), "wear" (each figure's wardrobe item ids, as on their kit cards), "animate" (the clip brief, under 400 characters). Then run node ui/tools/studio-tool.mjs plan-update ${slug} <plan id> <that file>. Narration, titles and captions never change this way. Say in your summary that the plan changed; the owner sees it at gate 2.`;

/** How a run puts a local image on OpenArt (a start frame or a reference) when no resource matches it. */
const UPLOAD_HOW = "To use a local image on OpenArt: node ui/tools/studio-tool.mjs file-info <file> (its size in bytes and content type), then openart_upload_sign (mediaType image, that size and content type; purpose create-video for a clip's start frame), then node ui/tools/studio-tool.mjs upload <signURL> <file>, then openart_upload_metadata_get; pass its visualReference (as the startFrame for a clip). Use an existing resource:<id> only when the notes give it for this exact file and the file was not edited in code since.";

/**
 * Owner's rule (2026-11-27, art/README.md "Every clip prompt opens with the lore"): the image-to-video
 * model sees only the painting, so each clip prompt first tells the story at that moment from the lore.
 */
/** Owner's rule (2026-12-07, art/README.md "Objects behave as objects"): props keep their place unless someone moves them. */
const objectsFirst = "Owner's rule (art/README.md, \"Objects behave as objects\", 2026-12-07): for every prop in the painting that matters to the beat (a mortar, cart, throne, cauldron, weapon, bowl, boat), write its behaviour into the brief and the prompt: where it rests, whether it stays put, and who moves it and how. A set-down object stays exactly where it is (\"the cauldron stands on the fire and does not move, slide or lift\"); a held tool moves only with the hand holding it (\"he stirs it with the ladle in his hand\"); a ridden or pulled object moves with its rider or animal, the rider staying in or on it. Nothing floats, glides, slides or drifts on its own unless the lore says it does. Name these objects and their places even though the prompt otherwise avoids a list of things that stay still. The lore always wins (owner, 2026-12-07): check the fact sheet for every moving object first; when the source says an object moves by itself or carries someone (a flying chariot, a self-moving hut, a mortar a witch rides), follow the source over this rule and every Studio default, cite the line, say exactly how it moves and who is in or on it (\"she rides standing inside the iron mortar, which carries her forward as she pushes it along with the pestle\"), and flag it in your summary (\"lore: she rides the mortar [S1]\"). Modern retellings do not count.";
const loreFirst = (n, slug) => `Owner's rule (art/README.md, "Every clip prompt opens with the lore"): open each clip prompt with two or three plain sentences of lore context, taken from the fact sheet ${exists(dossierRel(n, slug)) ? dossierRel(n, slug) : `(or the script ${scriptRel(n, slug)} and its Sources)`} and the scene's script line: where we are in the story, what has just happened, who each figure is, and the emotion of the moment. Then the motion. Anyone dead, asleep or unconscious is named and stays completely still in the prompt's words ("lies dead and does not move at all: no breathing, no head or wing movement"); a figure the story has already left exits or stays small; nothing happens that the text has not reached yet.`;

/**
 * Focused art runs from the Art tab's Generate buttons: each does one part of the /art skill for this
 * video only, then stops at that part's gate. sheets = steps 1-4, paintings = steps 5-7, clips = step 8.
 */
function artFocusPrompt(mode, n, slug, targets) {
  const plan = planStatus(slug, loadStatus(n, slug)?.gates?.art);
  const r = artReadiness(slug, loadStatus(n, slug)?.gates ?? {});
  const head = `A focused art run from LoreScroll Studios (Art card). Script: ${scriptRel(n, slug)}. The storyboard plan, storyboards/${slug}.storyboard.json (built after gate 1, no plan gate), decides the paintings. Follow .claude/skills/art/SKILL.md`;
  if (mode === "sheets") {
    // targets: the characters (folder names) the owner picked on the Art card; none = everything missing
    const want = (kind) => targets.filter((t) => t.startsWith(`${kind}:`) || (!t.includes(":") && (kind === "sheet" || r.figures.some((x) => x.folder === t && x.itemsToMake.length)))).map((t) => t.split(":").pop());
    const picked = targets.length ? r.figures.filter((x) => targets.some((t) => t.split(":").pop() === x.folder)) : null;
    const sheetFigs = picked ? picked.filter((x) => x.canSheet && want("sheet").includes(x.folder)) : null;
    const wardFigs = picked ? picked.filter((x) => x.canWardrobe && want("wardrobe").includes(x.folder)) : null;
    const sheets = sheetFigs ? sheetFigs.map((x) => x.folder) : r.sheetsToMake;
    const wardrobes = wardFigs ? wardFigs.map((x) => x.folder) : r.wardrobeSheets;
    const items = wardFigs ? wardFigs.flatMap((x) => x.itemsToMake.map((t) => `${x.folder}/${t}`)) : r.itemsToMake;
    const fullSets = wardFigs ? wardFigs.filter((x) => !x.hasWardrobe && !x.itemsToMake.length).map((x) => x.folder) : [];
    const oneOff = sheetFigs ? sheetFigs.filter((x) => !x.needsSheet).map((x) => x.folder) : [];
    const neutralNew = sheetFigs ? sheetFigs.filter((x) => wardrobes.includes(x.folder)).map((x) => x.folder) : [];
    const neutralCheck = wardFigs ? wardFigs.filter((x) => x.hasSheet).map((x) => x.folder) : [];
    return [
      `${head} steps 1 to 4 for this video only (check, plan, research, character sheets and wardrobes), then stop. Do not paint any scene (v3.0: the sheets are a pre-step inside the scenes gate).`,
      `Make: ${[
        sheets.length ? `new character sheets for ${sheets.join(", ")}` : null,
        wardrobes.length ? `wardrobe sheets (new, or an add-on with only the missing items) for ${wardrobes.join(", ")}${items.length ? `; the items the plan needs: ${items.join(", ")}` : ""}` : null,
      ].filter(Boolean).join("; ") || "nothing new (say so and stop)"}. Reuse every sheet and wardrobe item that already exists in art/characters/.`,
      wardrobes.length ? "Owner's wardrobe rule (art/README.md): every wardrobe ends up with at least two complete, clearly different attire sets (e.g. everyday or court dress and a battle or travel outfit, each with its own garments and, where it fits, armour and helmet), plus the character's signature weapon(s), jewellery and props shared by both. Lay the sheet out one row per outfit, shared items below (template 1b), and tag every item's set in wardrobe.json (\"everyday\", \"battle\", ... or \"shared\")." : null,
      picked ? [
        `The owner picked exactly what to make in this run on the Art card: ${[sheets.length ? `sheets for ${sheets.join(", ")}` : null, wardrobes.length ? `wardrobes for ${wardrobes.join(", ")}` : null].filter(Boolean).join("; ")}. Make nothing else for anyone, even if the plan needs it; the owner will generate the rest separately.`,
        oneOff.length ? `${oneOff.join(", ")} appear${oneOff.length === 1 ? "s" : ""} in only one painting; the owner asked for a sheet anyway, so make one.` : null,
        fullSets.length ? `${fullSets.join(", ")} ${fullSets.length === 1 ? "has" : "have"} no wardrobe and the plan names no items for them: make a full wardrobe (template 1b) from what the script's sources give, the rest as design choices that suit the character and the mythology (noted in basis).` : null,
        wardFigs?.some((x) => x.hasWardrobe && x.wardrobeSets.length < 2) ? `${wardFigs.filter((x) => x.hasWardrobe && x.wardrobeSets.length < 2).map((x) => x.folder).join(", ")}: the existing wardrobe has only one attire set; make an add-on wardrobe sheet (a new -wardrobe-vN, cut into a new cut-vN) with at least one more complete, clearly different set, and tag the existing items' set in wardrobe.json too (their outfit, or "shared").` : null,
        neutralNew.length ? `${neutralNew.join(", ")} also get${neutralNew.length === 1 ? "s" : ""} a wardrobe, so make ${neutralNew.length === 1 ? "that sheet" : "those sheets"} neutral (template 1a).` : null,
        neutralCheck.length ? `${neutralCheck.join(", ")} already ${neutralCheck.length === 1 ? "has a sheet" : "have sheets"}: if a sheet is not neutral (it shows an outfit the wardrobe will change), say so in your summary; do not remake it.` : null,
      ].filter(Boolean).join(" ") : null,
      "Then show the sheets (and the wardrobe items) and stop; the owner sees them with the paintings at gate 2.",
    ].filter(Boolean).join("\n\n");
  }
  if (mode === "paintings") {
    const items = plan.items.filter((i) => targets.includes(i.id));
    return [
      `${head} steps 5 to 7 for this video only, then stop at gate 2 (scenes). Use the character sheets and wardrobes as they are; do not make or change any.`,
      `Paint exactly these planned paintings (not painted yet), one each, saved as scene-<id>.png:
${items.map((i) => `- ${i.id}: figures ${i.figures.join(", ")}${Object.keys(i.wear ?? {}).length ? `; wears ${Object.entries(i.wear).map(([f, w]) => `${f}: ${w.join(", ")}`).join("; ")} (kit card)` : ""}`).join("\n")}`,
      (() => {
        // characters the owner approved without a sheet or without some wardrobe items (Approve column)
        const figs = new Set(items.flatMap((i) => i.figures));
        const noSheet = r.figures.filter((x) => figs.has(x.figure) && x.waived && !x.hasSheet).map((x) => x.figure);
        const noItems = r.figures.filter((x) => figs.has(x.figure) && x.waived && x.itemsToMake.length).map((x) => `${x.figure} (${x.itemsToMake.join(", ")})`);
        return [
          noSheet.length ? `The owner approved ${noSheet.join(", ")} without a character sheet: no reference image for ${noSheet.length === 1 ? "this figure" : "these figures"}; describe ${noSheet.length === 1 ? "them" : "each"} fully in the prompt (look, build, colours, clothing, from the script's sources and the plan's brief) and keep ${noSheet.length === 1 ? "them" : "them"} the same in every painting they appear in.` : null,
          noItems.length ? `The owner approved these characters without some wardrobe items the plan names: ${noItems.join("; ")}. Put only the items that exist on the kit card and describe the missing ones in the prompt.` : null,
        ].filter(Boolean).join("\n") || null;
      })(),
      "Then make scenes-contact.jpg, review each painting honestly in your summary, and stop at gate 2; the owner approves all the scenes in one grid.",
    ].filter(Boolean).join("\n\n");
  }
  // clips
  const base = (f) => f.replace(/(-v\d+)?\.(png|jpe?g|webp)$/i, "").replace(/^scene-/, "");
  const local = editedInCode(`art/videos/${slug}`);
  const lines = targets.map((f) => {
    const i = plan?.items.find((x) => x.id === base(f));
    return `- ${f}${local.has(f) ? " [edited in code: no OpenArt resource matches it; upload this file as the start frame]" : ""}${i?.animate ? `: ${i.animate}` : i ? ` (no brief yet: write one from the painting's brief, "${i.brief.slice(0, 160)}", and show it in your summary)` : ""}`;
  });
  const takes = takesFor(n, slug);
  if (takes) {
    const tl = targets.map((f) => {
      const i = plan?.items.find((x) => x.id === base(f));
      const g = i?.take ?? (i?.inTake ? plan.items.find((x) => x.id === i.inTake)?.take : null);
      return g ? `- take ${g.name}: paintings ${g.ids.join(", ")}, landing on ${g.lands}${g.ids.map((id) => { const it = plan.items.find((x) => x.id === id); return it?.animate ? `\n    ${id}: ${it.animate}` : ""; }).join("")}` : `- ${f}`;
    });
    return [
      `${head} step 8 (camera-led takes) for these takes only, one take each, then stop at gate 3 (clips):`,
      [...new Set(tl)].join("\n"),
      `References: the approved painting files, exactly as they are now. ${UPLOAD_HOW}`,
      loreFirst(n, slug),
      objectsFirst,
      TAKE_RULES,
      "Write the full prompt into art-notes.md with the take. Submit every take first, then wait with node ui/tools/studio-tool.mjs wait 100 (its own Bash call) and check all pending takes in one round with openart_creation_get; repeat until each is COMPLETED. Then fetch each, read its -frames.jpg and review it: the camera moves, no hard cut at a hand-over, figures on model, the painted look kept.",
    ].join("\n\n");
  }
  return [
    `${head} step 8 (AI clips) for these approved paintings only, one clip each, then stop at gate 3 (clips):`,
    lines.join("\n"),
    `Start frames: each clip starts from the approved painting file named above, exactly as it is now. ${UPLOAD_HOW}`,
    loreFirst(n, slug),
    objectsFirst,
    "For each clip, turn its brief into a detailed image-to-video prompt. Owner's rule (art/README.md, \"Every clip is a living scene\"): a start-middle-end sequence of what happens at that moment in the lore and the scene's script line (read them in the script and the storyboard), not one gesture; every visible character moves with the whole body (steps, turns, leans, rises, reaches, speaks with changing expression) and the others react; a hand gesture alone is never enough; at least two setting motions where they fit (wind in hair, cloaks, manes, grass; fire, smoke, embers; rain, snow, mist; water; clouds; birds; dust; light); one camera move. Name only what must not change (faces, costumes, the number of figures, the architecture), never a long list of things that stay still. Keep the painting's style; no morphing, no new figures, no text; nothing the source doesn't have at that moment. Write the full prompt into art-notes.md with the clip. Check the price with openart_model_cost at the exact settings first. Submit every clip first (all of them, before checking any), then wait with node ui/tools/studio-tool.mjs wait 100 (its own Bash call) and check all pending clips in one round with openart_creation_get; repeat wait + one round until each is COMPLETED. Every extra check costs a step, so never check more often than that. Then fetch each with node scripts/art/fetch_clip.mjs <url> " + slug + " clip-<painting name without extension>, and read its -frames.jpg to review it.",
  ].join("\n\n");
}

/**
 * An art edit: change only the named images (or what the owner's request names), as new versions
 * made from the current image. Never a rerun of the /art skill. targets: ["sheet:<name>", "painting:<file>"].
 */
function artEditPrompt(n, slug, message, targets) {
  const lines = targets.map((t) => {
    const [kind, name] = t.split(":");
    if (kind === "sheet") return `- character sheet art/characters/${name}/${latestSheet(name)} (its notes: art/characters/${name}/${name}-sheet.md)`;
    if (kind === "clip" && takesFor(n, slug)) return `- camera-led take art/videos/${slug}/clips/${name}: make ONE new take of the same take group (the paintings and landing painting in art-notes.md), same settings, with what the owner asked changed. ${TAKE_RULES} Check the price first; while it renders, wait with node ui/tools/studio-tool.mjs wait 100 between checks; fetch it with node scripts/art/fetch_clip.mjs <url> ${slug} ${name.replace(/(-v\d+)*\.mp4$/i, "")}-vN (next free N) and review its frames`;
    if (kind === "clip") return `- AI clip art/videos/${slug}/clips/${name}: make ONE new clip from the same approved painting (its OpenArt resource as the start frame, as in art-notes.md), same settings (PixVerse V6, image2video, 720p, 5 s, no audio), with the motion changed as asked; the prompt opens with the lore at that moment (art/README.md "Every clip prompt opens with the lore", from ${exists(dossierRel(n, slug)) ? dossierRel(n, slug) : scriptRel(n, slug)}; the dead, sleeping or unconscious named and completely still; key objects keep their place and move only when someone moves them, art/README.md "Objects behave as objects"), and follows art/README.md "Every clip is a living scene" (whole-body motion for every figure, the others reacting, at least two setting motions, one camera move, no long "stays still" list); check the price with openart_model_cost first; while it renders, wait with node ui/tools/studio-tool.mjs wait 100 between checks (not more often); fetch it with node scripts/art/fetch_clip.mjs <url> ${slug} ${name.replace(/(-v\d+)*\.mp4$/i, "")}-vN (next free N) and review its frames`;
    if (kind === "wardrobe") return `- wardrobe sheet art/characters/${name}/wardrobe/${latestWardrobe(name)} (its items: art/characters/${name}/wardrobe/wardrobe.json; after the edit, cut the new version with ui/tools/cut_wardrobe.py into cut-vN and rename the changed items with studio-tool name-items, which moves the old item files to items/old/)`;
    const local = editedInCode(`art/videos/${slug}`).has(name) ? " [edited in code: no OpenArt resource matches it; upload this file as the reference]" : "";
    return `- scene painting art/videos/${slug}/${name}${local} (its notes: art/videos/${slug}/art-notes.md)`;
  });
  return [
    "An edit request from the owner, sent from LoreScroll Studios. Do only what it asks, then stop. Do not run the other steps of /art, and do not remake, repaint or regenerate any character sheet or painting it does not name.",
    lines.length ? `Images to change:\n${lines.join("\n")}` : "The request names the images to change; if it is unclear which ones, say so and stop.",
    `The change:\n${message}`,
    "How: read art/README.md (character rules) and art/prompt-templates.md (the STYLE block; same model, aspect ratio, size and quality as the original). For each image to change make ONE new version with image2image, using the current image as the reference (resource:<id>; the resource id is in its notes file, or find it with openart_creation_find), plus the character sheets a scene painting needs. The prompt asks to keep everything else exactly as it is and changes only what was asked. If the change cannot be done as an edit (it needs a fresh generation), say so with the cost and stop. Check the price with openart_model_cost at the exact settings and say it before generating.",
    `Save each new version under the next -vN number not used in the folder or its old/ folder (never overwrite; Studio moves the earlier versions to old/ after the run): a character sheet as <name>-sheet-vN.png with node ui/tools/studio-tool.mjs save-image ${slug} <name>-sheet-vN.png <url> --character <name>, plus a preview <name>-sheet-vN-preview.jpg with ui/tools/contact_sheet.py; a scene painting as scene-<id>-vN.png. Add the prompt, history id, resource id and cost to the image's notes file.`,
    UPLOAD_HOW,
    planFollows(slug),
    "Then stop and say what changed and what it cost; the owner compares the versions and approves in Studio.",
  ].join("\n\n");
}

/**
 * An art edit done in code (owner, 2026-11-29): no OpenArt, no credits. Claude changes the named image
 * with ui/tools/local_edit.py (fill from the background, tile a texture, clone, colour), from a JSON
 * recipe kept in an edits/ folder, and saves the next -vN. targets: ["sheet:<name>", "painting:<file>"].
 */
function artCodeEditPrompt(n, slug, message, targets) {
  const lines = targets.map((t) => {
    const [kind, name] = t.split(":");
    if (kind === "sheet") return `- character sheet art/characters/${name}/${latestSheet(name)} (notes: art/characters/${name}/${name}-sheet.md; recipes and grids in art/characters/${name}/edits/)`;
    return `- scene painting art/videos/${slug}/${name} (notes: art/videos/${slug}/art-notes.md; recipes and grids in art/videos/${slug}/edits/)`;
  });
  return [
    "An edit request from the owner, sent from LoreScroll Studios, to be done IN CODE with the local image tool: no OpenArt, no credits. Do only what it asks, then stop. Do not run the other steps of /art, and do not change any image it does not name.",
    lines.length ? `Images to change:\n${lines.join("\n")}` : "The request names the images to change; if it is unclear which ones, say so and stop.",
    `The change:\n${message}`,
    [
      "How (the tool: .venv/Scripts/python.exe ui/tools/local_edit.py; run it with no arguments once to read its help):",
      "1. Read the image. Find the exact pixels with zoomed grids: local_edit.py grid <image> <edits folder>/<name>-grid-<n>.jpg <x0> <y0> <x1> <y1> [zoom], then Read the grid image. Coordinates are full-image pixels. Zoom in (4x) along every edge where the area meets something that stays (a neighbouring head, a face, a weapon), and trace the outline point by point; when unsure, leave a sliver of the removed thing rather than cutting into what stays.",
      "2. Write the recipe <edits folder>/<new file name without .png>.json: src (the current image), out (the same folder, the next -vN not used there or in old/), ops. Pick the op by what is behind the removed thing: sky, haze, smoke, plain wall -> fill, with known areas of clean background only (never a figure: by default a fill matches a 12 px ring, which picks up a neighbour's colour if the area touches one) and a texture box of clean background of the same kind; stone, brick, carving, cloth -> tile from a clean strip of the same surface; a copy of something already in the image -> clone; colour or light -> adjust. Use keep to protect a neighbour's details inside the area (e.g. dark pixels of a moustache curl). Split an area into two ops when it covers two kinds of background (stone on one side of an edge, sky on the other).",
      "3. Try it with local_edit.py apply <recipe> --draft, Read the preview (before | after) and grid the draft (<edits folder>/<recipe>-draft.png) along every edited edge at 3-4x. Fix leftovers, bleeding colour, hard seams or repeating patterns in the recipe and try again. When it is right, run apply without --draft.",
      "4. If the change needs something painted that is not in the image (a new figure, object, pose, expression, clothing or a different face), it cannot be done in code: say so, suggest the OpenArt edit (Edit with OpenArt, about 16-38 credits), and stop without saving a version. Removing, covering, moving or recolouring what is there is fine.",
      `5. Add a short entry to the image's notes file: what changed, the recipe path, "edited in code, no credits", and anything the owner should look at.`,
    ].join("\n"),
    "Then stop and say what changed; the owner compares the versions and approves in Studio.",
  ].join("\n\n");
}
import { loadStatus, updateStatus, event } from "./status.mjs";
import { getSettings, getCredits, setCredits, DEFAULT_MODELS } from "./settings.mjs";
import { recordJob, spentOn } from "./credits.mjs";

// ---------- tool rules ----------
const both = (cmd) => [`Bash(${cmd})`, `PowerShell(${cmd})`];
const py = (script) => [...both(`.venv/Scripts/python.exe ${script}`), ...both(`.venv\\Scripts\\python.exe ${script}`)];
const files = (glob) => [`Write(${glob})`, `Edit(${glob})`];
const BASE = ["Read", "Glob", "Grep", "ToolSearch"];
const OPENART = [
  "account_get", "model_list", "model_form_get", "model_cost", "project_list", "folder_list", "folder_create",
  "generate_image", "generate_image_batch", "generate_video", "creation_get", "creation_list", "creation_find", "creation_show",
  "upload_sign", "upload_metadata_get", // kit cards (one reference per figure: character sheet + only that scene's items)
].map((t) => `mcp__claude_ai_OpenArt__openart_${t}`);

/** Never allowed in any stage, whatever a skill's own allowed-tools say (deny beats allow). */
const DENY = [
  ...files("ideas/**/*.status.json"), ...files("storyboards/*.voiced.storyboard.json"), ...files("storyboards/*.voice-report.md"),
  ...files("niches/**/pronunciations.json"), ...files("ui/**"), ...files("scripts/**"), ...files("schema/**"), ...files("renderer/src/**"),
  "Skill(pronounce)", "Skill(produce)", "Skill(new-niche)",
  ...py("scripts/voice/make_voice.py *"), ...both("node scripts/render.mjs *"),
];

/**
 * Videos made before v3.0 keep the rules they were made under (owner, 2026-12-08): their runs follow the skill
 * as it was before the revamp, kept beside each skill as legacy-v2.md (hook options, the long lore dossier,
 * the names, plan and art approvals). New videos follow SKILL.md (v3.0).
 */
const LEGACY_SKILL = { research: "research", draft: "draft", names: "pronounce", art: "art", storyboard: "storyboard", sbsync: "storyboard", labels: "storyboard", briefs: "art", fill: "storyboard", publish: "publish" };
function legacyNote(stage, v) {
  const skill = LEGACY_SKILL[stage];
  if (!v?.legacy || !skill) return "";
  return "\nThis video was made before pipeline v3.0 and keeps its old rules (owner, 2026-12-08): follow .claude/skills/" + skill + "/legacy-v2.md (the skill as it was before v3.0) instead of the v3.0 steps in SKILL.md, wherever they differ. Where this message says v3.0 (fact sheet, 10 beats, five gates), the old way wins for this video: the long lore dossier, hook and ending options, and the owner's approvals of the names, the plan and the art. Never approve anything yourself.";
}

export const STAGES = {
  research: {
    label: "Write the fact sheet",
    tools: ({ n, slug }) => [
      ...BASE, "WebSearch", "WebFetch", ...files(dossierRel(n, slug)),
      // the local library of primary sources (sources/): searched first, much cheaper than web pages
      ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
      ...both("node scripts/check-dossier.mjs *"), ...both("node scripts/check-niche.mjs *"),
    ],
    prompt: ({ n, slug }) => `/research ${n} ${ideaRel(n, slug)}`,
    extra: ({ n, slug }) => [
      exists(dossierRel(n, slug))
        ? `A fact sheet (or an older dossier) already exists at ${dossierRel(n, slug)}. Revise that file; do not start a second one.`
        : `Write the 1-page fact sheet to ${dossierRel(n, slug)} (v3.0 format; no gate: stop when check-dossier passes).`,
      "Search the local library first (node scripts/sources/search.mjs, then show.mjs) and quote only from it; every web page you open costs far more. Use the web only for what the library lacks, and mark those sources as web.",
    ].join("\n"),
    check: ({ n, slug }) => { if (!exists(ideaRel(n, slug))) throw new HttpError(409, "No idea file for this video."); },
  },
  draft: {
    label: "Draft script",
    // written from the approved lore dossier: no web research then (the facts are fixed and cheaper to use)
    tools: ({ n, slug }) => [
      ...BASE, ...(approvedDossier(n, slug) ? [] : ["WebSearch", "WebFetch"]), ...files(`ideas/${n}/**`),
      ...both("node scripts/check-script.mjs *"), ...both("node scripts/check-niche.mjs *"),
      ...py(`scripts/voice/pronounce.py ${n} scan *`), ...py(`scripts/voice/pronounce.py ${n} test *`),
      // Suggest trims (v3.1): the run measures its shorter script before it stops (writes nothing in the project)
      ...both(`node ui/tools/studio-tool.mjs measure-script ${slug}`),
    ],
    prompt: ({ n, slug }) => `/draft ${n} ${ideaRel(n, slug)}`,
    extra: ({ n, slug }) => [
      exists(scriptRel(n, slug))
        ? `A script already exists at ${scriptRel(n, slug)}. Revise that file (keep its slug); do not start a second script.`
        : `Use the slug "${slug}": write the script to ${scriptRel(n, slug)}.`,
      approvedDossier(n, slug) ? `Write the script, in the niche's format (config format.style: "story" is the true story told straight, no fixed beats; otherwise the beats), only from the fact sheet ${dossierRel(n, slug)}: no new research (there are no web tools in this run); every Sources line cites its [S#] ids. If the script needs a fact the fact sheet lacks, say so and stop. Do not edit the fact sheet. Stop at gate 1.` : null,
    ].filter(Boolean).join("\n"),
    check: ({ n, slug }) => {
      if (!exists(ideaRel(n, slug)) && !exists(scriptRel(n, slug))) throw new HttpError(409, "No idea file for this video.");
      // a new video is written from its fact sheet (no gate); videos that already have a script keep working
      if (exists(dossierRel(n, slug)) ? !approvedDossier(n, slug) : !exists(scriptRel(n, slug)))
        throw new HttpError(409, exists(dossierRel(n, slug)) ? "This older lore dossier is not approved; approve it or rewrite it as a fact sheet." : "Write the fact sheet first (Fact sheet card).");
    },
  },
  names: {
    label: "Check names on the web",
    // after the owner approves the script: how each unchecked name is really said, from sources on the web
    tools: ({ n, slug }) => [
      // no pronounce.py test: no sample clips (owner, 2026-11-27); the owner tests by hand when a name looks wrong
      ...BASE, "WebSearch", "WebFetch", ...files(namesRel(n, slug)),
      ...py(`scripts/voice/pronounce.py ${n} scan *`),
    ],
    prompt: ({ n, slug }) => {
      // only names no web check has seen (owner, 2026-12-10); the owner's own "Check names" click on a list that
      // was all checked before re-checks the open ones
      const fresh = namesToLookUp(n, slug);
      const open = fresh.length ? fresh : openNames(n, slug);
      return [
        `Check on the web how these names from the approved script ${scriptRel(n, slug)} are pronounced: ${open.join(", ")}.`,
        "The narration is English, spoken by an English text-to-speech voice. For each name find the correct pronunciation:",
        "- Hindu and Sanskrit names: the usual Hindi or Sanskrit pronunciation (a final short \"a\" is usually silent in Hindi: Ravana -> RAA-vun).",
        "- Greek, Roman, Norse, Egyptian, Celtic, Japanese and other names: the standard English pronunciation that major English dictionaries give (what English-speaking viewers expect), and note the native pronunciation when it differs.",
        "Use reliable sources and open them (WebFetch) before you rely on them: Merriam-Webster, Collins, Cambridge, Oxford/Lexico, Britannica, Wiktionary (IPA), Dictionary.com, university or museum pronunciation guides. Search first, open two or three good pages per name, and stop when two sources agree. Never invent a source, URL or IPA; when sources disagree or are thin, say so and set confidence to low.",
        "Confidence decides what happens next: Studio approves \"high\" suggestions without the owner listening, so use high ONLY when at least two pages you opened give the same pronunciation and your respelling matches it syllable for syllable and in stress. Use medium when one good source gives it or sources differ slightly (stress, a vowel), low when they disagree or are thin. If unsure between two levels, pick the lower one.",
        "Turn each pronunciation into a respelling in the project's format: hyphens split syllables (spoken as ONE word), CAPITALS mark the stressed syllable (none = first syllable stressed), pieces are read as English words (\"one\" sounds like \"wun\"). Example: raa-VUH-naa.",
        "Set asWritten to true only when an ordinary English reading of the spelling already gives that pronunciation (Thor, Zeus); still give the respelling.",
        "The name scanner also lists capitalised ordinary words (Latin, Tuesdays, Labyrinth) and possessives (Statius'). For an ordinary English word, set asWritten to true and confidence to high with a short note, without web searches; for a possessive, check the name itself but keep the word exactly as listed as the key.",
        "Do not make test clips or any audio (no pronounce.py test): the owner reads each respelling and tests by hand only when one looks wrong.",
        `Write the results to ${namesRel(n, slug)} (keep entries already in it for other names) as JSON:`,
        `{"checkedAt": "<ISO date>", "names": {"<Word>": {"say": "<respelling>", "ipa": "<IPA from a source, or null>", "asWritten": false, "confidence": "high|medium|low", "note": "<one sentence: origin and what the sources say>", "sources": [{"title": "<site: page>", "url": "<url you opened>"}]}}}`,
        "Do not approve or keep any pronunciation yourself (Studio approves high-confidence ones after this run; the owner decides the rest), and do not edit the script.",
      ].join("\n");
    },
    extra: () => "This run is not a skill: there is no gate. Stop when the file is written. The Summary line lists each name with its respelling and confidence.",
    check: ({ n, slug }, _a, v) => {
      if (!v.ok.scriptOk) throw new HttpError(409, "Approve the script first.");
      if (!openNames(n, slug).length) throw new HttpError(409, "Every name in the script is already approved or kept as written.");
    },
  },
  art: {
    label: "Run art",
    tools: ({ slug }) => [
      ...BASE, "WebSearch", "WebFetch", ...files(`art/videos/${slug}/**`), ...files("art/characters/**"), ...files("art/README.md"),
      ...OPENART, ...both("node ui/tools/studio-tool.mjs save-image *"), ...py("ui/tools/contact_sheet.py *"),
      // wardrobes and kit cards: cut a wardrobe sheet, name its items, build and upload kit cards (never overwrite)
      ...py("ui/tools/cut_wardrobe.py *"), ...py("ui/tools/kit_card.py *"),
      ...both("node ui/tools/wardrobe_library.mjs find *"), ...both("node ui/tools/wardrobe_library.mjs files *"),
      ...both("node ui/tools/studio-tool.mjs name-items *"), ...both("node ui/tools/studio-tool.mjs upload *"),
      ...both("node ui/tools/studio-tool.mjs file-info *"), // a file's size and type for openart_upload_sign
      ...both(`node ui/tools/studio-tool.mjs plan-update ${slug} *`), // a repaint shows a new scene: its plan follows (owner, 2026-11-29)
      ...both("node ui/tools/studio-tool.mjs wait *"), // a pause between checks on a video that is still rendering
      // AI clips for this video only (download, keyframe fix, copy to its assets, frame sheet; never overwrites)
      ...both(`node scripts/art/fetch_clip.mjs * ${slug} clip-*`),
      // fact-check each brief in the primary text before painting (owner, 2026-11-29, art/README.md)
      ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
    ],
    prompt: ({ n, slug }) => `/art ${scriptRel(n, slug)}`,
    extra: ({ n, slug }, args) => [
      `The storyboard plan, storyboards/${slug}.storyboard.json (built automatically after gate 1; v3.0 has no plan gate), decides the paintings: paint exactly one painting per plan id (visual.plan), from its brief and figures, saved as scene-<id>.png (repaints scene-<id>-v2.png). Do not add, drop or merge paintings; if a brief cannot work, say so and stop (the owner sees plan changes at gate 2). v3.0: every beat gets a clip after gate 2 (one per plan id, at most format.maxClips).`,
      `OpenArt: save every generation in the "Personal Project" project, folder "${slug}" (create the folder if it is missing). Do not ask where to save.`,
      `Call openart_account_get at the start and again at the end of the run. Say the cost before every generation round.`,
      `The owner confirmed an estimate of about ${args.estimate} credits for this run. If the next round would take this run's total past that, stop and say so instead.`,
      `Save images with: node ui/tools/studio-tool.mjs save-image ${slug} <file-name.png> <https-url>   (character sheets: add --character <name>; wardrobe sheets: add --character <name> --sub wardrobe; it never overwrites, so name repaints -v2).`,
      `Wardrobes and kit cards (art/README.md "Character sheet and wardrobe"; skill steps 4 and 6): cut a wardrobe sheet with .venv/Scripts/python.exe ui/tools/cut_wardrobe.py art/characters/<name>/wardrobe/<name>-wardrobe-vN.png art/characters/<name>/wardrobe/cut-vN, look at items-contact.jpg, then name the pieces with node ui/tools/studio-tool.mjs name-items <name> cut-vN 01=<item-id> 02=<item-id> ... and write their kind, description and basis into art/characters/<name>/wardrobe/wardrobe.json. For a figure with plan "wear": .venv/Scripts/python.exe ui/tools/kit_card.py art/videos/${slug}/kits/<painting>-<name>.png <character sheet> <items exactly as the plan's wear names them, in its order> --character <name> (a "<mythology>/<id>" item comes from the wardrobe library art/wardrobes/, a pair adds both pieces; a bare id from the character's own wardrobe; never make a wardrobe sheet for library items), then node ui/tools/studio-tool.mjs file-info <kit card> (its size in bytes), openart_upload_sign (image/png, that size), node ui/tools/studio-tool.mjs upload <signURL> <kit card>, and openart_upload_metadata_get; pass that visualReference as the figure's single reference.`,
      `Paintings or sheets edited in code (a recipe in their folder's edits/ names them as "out") have no matching OpenArt resource: upload the file itself before using it as a reference or a clip's start frame. ${UPLOAD_HOW}`,
      planFollows(slug),
      `Previews and contact sheets: .venv/Scripts/python.exe ui/tools/contact_sheet.py <art/.../out.jpg> <images...>`,
      ...(takesFor(n, slug) ? [`${TAKE_RULES} The plan's paintings go in takes of ${takesFor(n, slug).paintings} in order (Studio's plan status lists each take: its paintings and where it lands); this replaces one clip per beat.`] : []),
      `AI clips (skill step 8): only after gate 2 (scenes approved): one clip per beat from the plan's clip brief, at most format.maxClips; when the owner's message names paintings, make clips for exactly those and no others (a regeneration). Submit them all first, then pause with node ui/tools/studio-tool.mjs wait 100 between rounds of openart_creation_get (never check more often). Then: node scripts/art/fetch_clip.mjs <video-url> ${slug} clip-<painting-name>   (it also writes art/videos/${slug}/clips/<name>-frames.jpg: read that image to review the clip).`,
      `Your last line must be JSON on its own line: {"credits": <balance at the end>, "spent": <credits spent in this run>}`,
    ].join("\n"),
    check: ({ n, slug }, args, v) => {
      if (!niche(n).painted) throw new HttpError(409, "This niche has no paintings.");
      if (!v.ok.scriptOk) throw new HttpError(409, "Approve the script first.");
      // The storyboard plan decides which paintings to make (older videos without a plan keep their paintings).
      const sb = readJsonSafe(sbRel(slug));
      if (!sb && !paintings(slug).length) throw new HttpError(409, "Build the storyboard plan first: it decides which paintings to make.");
      if (planOf(sb).length && !v.ok.sbOk) throw new HttpError(409, v.legacy ? "Approve the storyboard plan first." : "The storyboard plan does not match the approved script yet (Scene Planning).");
      // clips come after gate 2 (v3.0; videos made before it keep their old order: clips from approved paintings)
      if (args.mode === "clips" && !v.legacy && !v.ok.scenesOk) throw new HttpError(409, "Approve the scenes first (gate 2): clips are made from the approved paintings.");
      // An edit in code spends no credits (local image tool only), so it needs no credit confirmation
      if (args.mode === "edit" && args.method === "code") return;
      // v3.1 (owner, 2026-12-16): no art spend until the spoken length is measured and within the cap
      // (videos made before the retention rules have no length block: lengthInfo is null for them)
      const L = lengthInfo(n, slug, loadStatus(n, slug)?.voice?.speed ?? null);
      if (L && !L.ok) throw new HttpError(409, L.missing
        ? "Measure the length first: it runs by itself after the scene plan (Scene Planning card, Measure length)."
        : L.stale ? "The narration or the voice speed changed since the length was measured: measure it again (Scene Planning card)."
        : `Too long for art: the voice runs ${L.seconds.toFixed(1)} s, over this video's ${L.cap} s cap. Trim the script (Scene Planning card, Suggest trims; the trims come back to gate 1), then update the storyboard's words.`);
      // Every art run spends credits (continuing after a sheet approval too), so each one is confirmed.
      if (args.confirmCredits !== true || !(Number(args.estimate) > 0)) throw new HttpError(409, "Confirm the credit estimate first.");
      // v3.0 hard cap per video (format.budgetCredits): a run that would push the video over it is refused
      // (videos made before v3.0 had no cap and keep none: owner, 2026-12-08)
      const cap = v.legacy ? null : niche(n).cfg?.format?.budgetCredits;
      if (cap != null) {
        const spent = spentOn(slug);
        if (spent + Number(args.estimate) > cap) throw new HttpError(409, `Over the budget: ${spent} credits spent on this video + this run's ${args.estimate} would pass the ${cap}-credit cap. Trim (fewer references, 9 clips) or ask the owner.`);
      }
    },
  },
  storyboard: {
    label: "Build storyboard plan",
    tools: ({ slug }) => [
      ...BASE, ...files(`storyboards/${slug}.storyboard.json`),
      ...both("node scripts/validate-storyboard.mjs *"), ...both("node scripts/check-script.mjs *"),
      // action-first briefs, fact-checked in the primary text (owner, 2026-11-29, art/README.md)
      ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
      // the shared wardrobe library (owner, 2026-12-17): the plan's wear picks from it first
      ...both("node ui/tools/wardrobe_library.mjs find *"),
    ],
    prompt: ({ n, slug }) => `/storyboard ${scriptRel(n, slug)}`,
    extra: ({ slug }) => `This is the storyboard plan (skill mode "plan"): for a painted niche, pictures are planned placeholders (visual.plan, no src): one scene and one painting per beat, with a clip brief for every beat; the art is painted from them next (v3.0: no plan approval; the owner sees the paintings at gate 2). Do not copy paintings or make depth maps. Validate with: node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json --plan. Do not run /pronounce yourself; list unchecked names for the owner instead.`,
    check: (_c, _a, v) => {
      if (!v.ok.scriptOk) throw new HttpError(409, "Approve the script first (gate 1).");
      // videos made before v3.0 keep the names gate (owner, 2026-11-26): script → every name approved → storyboard
      if (v.legacy && !v.ok.namesOk) throw new HttpError(409, "Approve every name first (Names, on the Script tab).");
    },
  },
  // The script changed after the storyboard was built (owner, 2026-11-29): bring the storyboard's narration
  // in line with it, changing as little as possible, instead of rebuilding the whole plan.
  sbsync: {
    label: "Update scene plan from script",
    tools: ({ slug }) => [
      ...BASE, ...files(`storyboards/${slug}.storyboard.json`),
      ...both("node scripts/validate-storyboard.mjs *"), ...both("node scripts/check-script.mjs *"),
    ],
    prompt: ({ n, slug }) => {
      const d = storyboardDrift(n, slug);
      const sbFile = `storyboards/${slug}.storyboard.json`;
      return [
        `The approved script ${scriptRel(n, slug)} changed after ${sbFile} was built. Update the storyboard so that its narration matches the script's ## Narration word for word, and change as little else as possible.`,
        d ? `They first differ at word ${d.word}: storyboard "...${d.storyboard}..." vs script "...${d.script}...". There may be more differences after that one: compare the whole narration.` : null,
        "Read the script (Narration and Sources), the storyboard, niches/" + n + "/config.json (format, bookends) and, if it exists, the lore dossier ideas/" + n + "/" + slug + ".sources.md.",
        "How to update, scene by scene in order (the scenes' narration joined, leaving out the intro/outro bookend scenes, must equal the script's narration):",
        "- A scene whose words changed: change its narration to the script's words exactly. Keep its id, its whole visual (type, plan, src, camera, keep, title, caption, textPosition) and its source. Only if its source line or on-screen title/caption no longer fits the new words, update the source from the script's Sources and drop on-screen text that is no longer spoken; say so in the Summary.",
        "- New sentences in the script: add scenes for them (one or two sentences each, the words copied exactly), at the right place. Give them the planned painting of the beat they belong to (the same visual.plan as the neighbouring scene, its brief unchanged). Only if a new line clearly shows something no planned painting covers, add a new planned painting (visual.plan with a new id, a brief from the dossier and script, figures), keeping the total within format.maxPaintings.",
        "- Sentences the script no longer has: remove their scenes. A planned painting with no scenes left simply disappears.",
        "- Bookend scenes (\"clip\": \"intro\" / \"outro\"): leave them as they are, except copy the bookend text from the niche config exactly if it changed.",
        "- New or changed scenes get a durationSec of about words / format.wordsPerSecond + 0.5 (the voice step times them exactly later).",
        "- Never touch other scenes, never re-plan pictures that still fit, never invent facts, and never set any approval.",
        `Then run node scripts/validate-storyboard.mjs ${sbFile} --plan (without --plan when every picture is already filled) and fix until it reports no "narration differs" error.`,
      ].filter(Boolean).join("\n");
    },
    extra: () => "This run is not a skill: it only updates the storyboard to the changed script. There is no gate; stop when the storyboard validates. The Summary line lists the scenes changed, added and removed by id. The owner sees the plan at the scenes gate (v3.0: no plan approval).",
    check: ({ n, slug }, _a, v) => {
      if (!v.ok.scriptOk) throw new HttpError(409, "Approve the script first.");
      if (!exists(sbRel(slug))) throw new HttpError(409, "There is no storyboard yet: build the scene plan instead.");
      if (!storyboardDrift(n, slug)) throw new HttpError(409, "The storyboard's narration already matches the script.");
    },
  },
  briefs: {
    label: "Write clip briefs",
    tools: ({ slug }) => [...BASE, ...files(`storyboards/${slug}.storyboard.json`), ...both("node scripts/validate-storyboard.mjs *")],
    prompt: ({ n, slug }) => [
      `Write the AI clip briefs for the video "${slug}". In storyboards/${slug}.storyboard.json, every planned painting (visual.plan) that has no plan.animate gets one: under 400 characters, saying what happens in a 5-second AI image-to-video clip made from that painting.`,
      ...(takesFor(n, slug) ? ["Camera-led takes (owner, 2026-12-16; art/README.md \"Camera-led takes\"): this video's paintings are animated two at a time in one long take, and the camera does the moving. So each brief says (1) the camera move over this painting (push-in, crane, arc, tracking, parallax drift, rack focus; brisk, never sluggish), (2) the little the figures do: almost still, a painting that breathes, moving only where the story needs it (a held blade trembles, lips as he speaks), and (3) the hand-over: one continuous camera move that morphs into the next painting through the plan's bridge, never a cut. This replaces the \"living scene\" rule below for this video; the lore, the dead-stay-still and the objects rules still apply."] : []),
      "Owner's rule (art/README.md, \"Every clip is a living scene\"): play out what happens at that moment in the lore and the scene's script line as a short start-middle-end sequence, not one gesture. Every visible character moves with the whole body (steps, turns, leans, rises, kneels, reaches, speaks with changing expression) and the others react (turn, exchange glances, lean in, recoil); a hand gesture alone is never enough. Give the setting at least two motions where they fit (wind in hair, cloaks, manes, grass or trees; fire, smoke, embers; rain, snow, mist; water; drifting clouds; birds; dust; shifting light). End with one camera move that suits the beat. Look at each painting (art/videos/" + slug + "/) so the motion fits what is painted.",
      `Base each brief on the painting's brief and the narration of the scenes that show it, and only on what the script (${scriptRel(n, slug)}, with its Sources) has at that moment: nothing that happens later in the story, nothing invented, and nothing more violent than the painting's brief (keep it non-graphic).`,
      `Each brief starts with one sentence of lore context (what has just happened, the emotion of the moment), from ${exists(dossierRel(n, slug)) ? `the fact sheet ${dossierRel(n, slug)}` : "the script and its Sources"}, so the clip run can open its prompt with it (art/README.md "Every clip prompt opens with the lore"). Anyone dead, asleep or unconscious in the painting is named in the brief and does not move at all.`,
      objectsFirst,
      "Put the same animate on every scene with that plan id. Change nothing else in the file (no narration, ids, durations, titles, captions, briefs or pictures).",
      `Then run: node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json --plan   (or without --plan when every picture is already filled in).`,
    ].join("\n\n"),
    extra: () => "This run only writes the clip briefs; there is no skill gate. Stop when the briefs are written and the file validates.",
    check: ({ slug }) => { if (!planOf(readJsonSafe(sbRel(slug))).length) throw new HttpError(409, "The storyboard plans no paintings."); },
  },
  // On-screen labels that break the rules (owner, 2026-12-12): Claude rewrites only those titles and captions
  // from the fact sheet; the owner sees them on the Storyboard card and can change any by hand.
  labels: {
    label: "Shorten labels",
    tools: ({ slug }) => [...BASE, ...files(`storyboards/${slug}.storyboard.json`), ...both("node scripts/validate-storyboard.mjs *")],
    prompt: ({ n, slug }) => {
      const sb = readJsonSafe(sbRel(slug));
      const bad = storyboardLabelProblems(sb);
      return [
        `Some on-screen labels in storyboards/${slug}.storyboard.json break the label rules. Rewrite only the title and caption of these scenes:`,
        ...bad.map((p) => `- scene ${p.scene} (${p.level}): ${p.msg}`),
        `The rules (owner, 2026-12-12; storyboard skill, "On-screen labels"): a label is a one-row chapter tag in capitals, shown about 3 seconds. Title at most ${LABEL_MAX.title} characters, caption at most ${LABEL_MAX.caption}; the caption may be left out. Only four kinds: a name, a place, a time ("CENTURIES LATER", "980") or the moment ("THE SACRIFICE"). Never a source: no book, author, chronicle, scholar, translator, verse or page number, "the chronicler's words" (sources go in the description). One idea per row: the title is the thing, the caption says what it is ("PARASKEVA" / "HER NAME MEANS FRIDAY"). At most two names in a row: split three or four over title and caption, or name the one the picture shows. No full stops, no sentences.`,
        `Every label must be true to the fact sheet ideas/${n}/${slug}.sources.md and the scene's narration: no new facts, titles or numbers; where the text is a reconstruction, the label must not state it as fact. Look at the other scenes' labels so the new ones do not repeat them.`,
        "Change nothing else: no narration, ids, durations, pictures, camera, plans, sources or textPosition, and no other scene's labels.",
        `Then run node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json${(sb?.scenes ?? []).some((x) => isPlaceholder(x.visual)) ? " --plan" : ""} and fix until no label errors remain. The Summary line lists each scene: old label -> new label.`,
      ].join("\n");
    },
    extra: () => "This run only rewrites on-screen labels; there is no gate. Stop when the storyboard validates.",
    check: ({ slug }) => { if (!storyboardLabelProblems(readJsonSafe(sbRel(slug))).length) throw new HttpError(409, "Every on-screen label already follows the rules."); },
  },
  fill: {
    label: "Fill storyboard",
    tools: ({ slug }) => [
      ...BASE, ...files(`storyboards/${slug}.storyboard.json`), ...files(`renderer/public/assets/${slug}/**`),
      ...both("node ui/tools/studio-tool.mjs copy-art *"), ...py(`scripts/art/make_depth.py *`),
      ...both("node scripts/art/clip_tail.mjs *"), ...py(`scripts/art/seam_sheet.py *`),
      ...both("node scripts/validate-storyboard.mjs *"),
      // sound effects (owner, 2026-12-14; niche config sfx.auto): the library list, and real CC0 recordings for what it lacks
      ...py("scripts/sfx/make_sfx.py --list"), ...both("node scripts/sfx/fetch_freesound.mjs *"),
      ...py("-I scripts/sfx/prep_candidates.py"), ...py("-I scripts/sfx/adopt.py *"), "Read(sfx-sources/**)",
    ],
    prompt: ({ n, slug }) => `/storyboard fill ${scriptRel(n, slug)}`,
    extra: ({ n, slug }) => [
      "Fill mode: put the approved paintings (and approved clips) into the planned scenes. Never change narration, scene ids, durationSec, title, caption or plan.",
      (() => {
        const kept = (readJsonSafe(sbRel(slug))?.scenes ?? []).filter((s) => s.visual?.keep).map((s) => s.id);
        // (the list is as of queueing; the file is what counts, since the owner may keep more scenes while the run waits)
        return `Any scene whose visual has "keep": true in the storyboard file when you read it is the owner's own pick in Studio${kept.length ? ` (now: ${kept.join(", ")})` : ""}. Leave each of them exactly as it is (its whole visual), even if its plan id would give another picture, and list them as kept in your table.`;
      })(),
      "The commands, each as its own Bash call (no cd, nothing chained):",
      `  node ui/tools/studio-tool.mjs copy-art ${slug} <file.png> [<file.png> ...]     (copies paintings into renderer/public/assets/${slug}/; never overwrites)`,
      `  .venv/Scripts/python.exe scripts/art/make_depth.py renderer/public/assets/${slug}/<file.png> [...]     (name each file; no wildcards)`,
      `  node scripts/art/clip_tail.mjs ${slug} <clip.mp4> [...]     (a clip shorter than its scenes: its last frame keeps moving; set the printed "tail" on that clip visual; never add scenes for it)`,
      `  .venv/Scripts/python.exe scripts/art/seam_sheet.py storyboards/${slug}.storyboard.json     (one-take niches: a sheet per clip in art/videos/${slug}/clips/seams/; read each and set the clip's "seam", skill step "One take")`,
      `  node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json     (no --plan: every planned picture must be filled)`,
      `Approved clips are already in renderer/public/assets/${slug}/ (fetch_clip.mjs copied them); read their clipSec from art-notes.md or the clip's frames note.`,
      ...(niche(n).cfg?.sfx?.auto ? [
        "Sound effects (this niche has sfx.auto; owner, 2026-12-14): give every painting and clip scene its sfx cues (skill step 3, \"Sound effects\"), from the library: .venv/Scripts/python.exe scripts/sfx/make_sfx.py --list. Use recorded sounds (real CC0 recordings); never make a sound in code. When the story needs a sound the library lacks, get a real recording:",
        "  node scripts/sfx/fetch_freesound.mjs <target>     (search only; targets are listed in that script; it writes sfx-sources/freesound-candidates.json, read it)",
        "  node scripts/sfx/fetch_freesound.mjs --download <target>     (downloads its top picks, CC0 only)",
        "  .venv/Scripts/python.exe -I scripts/sfx/prep_candidates.py     (cuts and levels them into sfx-sources/candidates/<target>/)",
        "  .venv/Scripts/python.exe -I scripts/sfx/adopt.py <id> <Freesound id or candidate .wav>     (puts the one you choose into the library; read its candidate .json first: a real recording, not tagged synthesized, matching the scene)",
        "Choose by the recording's name, tags, description and length (field recordings first). The owner tweaks the sounds in the Sounds panel under the Preview card, so no gate waits on them. List each scene's cues in your table, and any sound you adopted with its Freesound page.",
      ] : []),
      `Use every approved clip, not only the plan's "clip": true candidates (owner's rule): every scene whose plan id has an approved clip (the newest approved version) becomes a clip scene; the painting is used only where no clip of it is approved.${(() => {
        const ok = Object.entries(loadStatus(n, slug)?.gates?.art?.clips ?? {}).filter(([, v]) => v === "approved").map(([f]) => f);
        return ok.length ? ` Approved clips for this video: ${ok.join(", ")}.` : "";
      })()}`,
    ].join("\n"),
    check: (_c, _a, v) => {
      if (!v.ok.sbOk) throw new HttpError(409, v.legacy ? "The storyboard plan is not approved (or changed)." : "The storyboard plan does not match the approved script.");
      if (!v.ok.artOk) throw new HttpError(409, v.legacy ? "Approve the art set first." : "Approve the scenes and the clips first (gates 2 and 3).");
    },
  },
  publish: {
    label: "Make kit",
    tools: ({ slug }) => {
      const fin = finalFor(slug);
      return [...BASE, "WebFetch", ...files(`${fin.folder}/upload-details.txt`), ...files("FinalCut/README.md"),
        ...py(`scripts/publish/make_thumbnail.py *`), ...both("node scripts/publish/check_kit.mjs *")];
    },
    prompt: ({ slug }) => `/publish ${voicedRel(slug)}`,
    extra: ({ slug }) => `Never upload or post anything. After writing the kit run node scripts/publish/check_kit.mjs ${finalFor(slug)?.folder ?? "FinalCut/<NN>-<slug>"}/upload-details.txt and retell every sentence it flags in fresh words until it passes (the descriptions are a story, never the script's phrasing). The video's length: add up the scenes' durationSec in storyboards/${slug}.voiced.storyboard.json, or read storyboards/${slug}.voice-report.md (do not probe the MP4).`,
    check: ({ slug }) => { if (!finalFor(slug)?.versions?.length) throw new HttpError(409, "Render the final first."); },
  },
};

const PREAMBLE = [
  "You are running headless from LoreScroll Studios. The owner reads your output and reviews the files in the Studio app; they cannot answer you during this run.",
  "Follow the skill up to its first 'stop and wait' gate, then end the run.",
  "Never approve anything: do not set any '## Status' to approved, do not approve or keep pronunciations, do not mark art, storyboards, previews or kits as approved. The owner approves in Studio.",
  "Only this stage's tools are allowed; anything else is refused. If you need another tool, say which and why, and stop.",
  "If the owner asks for a fix you cannot make with this stage's files (for example how the renderer draws transitions, timing written by the voice step, or any code in renderer/src, scripts or ui), never say it is fixed and never make a cosmetic change that only hides it. Start the Summary line with 'NOT FIXED (needs a pipeline change):', say what the code must change and where, and tell the owner to ask Claude Code for it.",
  "To read a file use the Read tool, to find or list files use Glob, to search use Grep: never cat, sed, head, ls, node -e, ffprobe or PowerShell for that (they are refused). You cannot write helper scripts.",
  "Shell commands: use the Bash tool, ONE command per call, run from the project root. Never start with cd, and never combine commands with ; && || | or redirection (> 2>&1): combined commands are refused. If a command is refused, run it again on its own in this form before giving up.",
  "A refused command is refused ALONE. Claude Code words every refusal as 'Permission to use Bash has been denied because Claude Code is running in don't ask mode', but that only means this one command is not on this run's list: Bash itself still works, and every command on the list given at the end of these instructions runs. Never stop or report 'Bash is blocked' because of one refusal: use the listed helper for the job instead (never node -e / node -p, ls, stat, cat or a script of your own), and stop only if a listed command itself fails, quoting its error.",
  "End with one line that starts with 'Summary:' saying what you made and what the owner should look at.",
].join("\n");

/**
 * The shell commands a run may use, spelled out at the end of its instructions, so a run that gets one
 * command refused knows exactly what still works (an art run once stopped, sure that "Bash is blocked",
 * after one improvised `node -p` was refused; 2026-11-29).
 */
function shellList(allowed) {
  const cmds = allowed.filter((t) => t.startsWith("Bash(") && !t.startsWith("Bash(.venv\\")).map((t) => t.slice(5, -1));
  return cmds.length
    ? `Shell commands this run may use (Bash tool, exactly in this form, * = your arguments); everything else is refused, which never blocks these:\n${cmds.map((c) => `- ${c}`).join("\n")}`
    : "This run has no shell commands: use Read, Glob, Grep and the file tools only.";
}

/**
 * Studio reads its server code once, at start. When that code is updated while it runs (a pipeline change
 * made in chat), Claude runs would still get the old instructions and tool lists (an art run, 2026-11-29,
 * missed a new helper this way and stalled), so they are refused until Studio is restarted.
 */
const LOADED_AT = Date.now();
function assertServerCurrent() {
  const changed = listDir("ui/server", (d) => d.isFile()).filter((f) => f.endsWith(".mjs") && mtime(`ui/server/${f}`) > LOADED_AT);
  if (changed.length) throw new HttpError(409, `Studio was updated after it started (${changed.join(", ")}). Close Studio and start it again (start-studio.bat), then run this again, so the run gets the new instructions.`);
}

/** Build the argv for a Claude job. args: { stage, niche, slug, mode: start|resume|fresh, message?, estimate?, confirmCredits? } */
export function buildClaude(args, ctx) {
  assertServerCurrent();
  const st = STAGES[args.stage];
  if (!st) throw new HttpError(400, `unknown Claude stage: ${args.stage}`);
  if (!getSettings().claudeRuns) throw new HttpError(409, "Claude runs are turned off in Settings.");
  const n = args.niche;
  if (!listNiches().includes(n)) throw new HttpError(400, "unknown niche");
  const slug = assertSlug(args.slug);
  const mode = ["start", "resume", "fresh", "edit", "sheets", "paintings", "clips"].includes(args.mode) ? args.mode : "start";
  const focused = ["sheets", "paintings", "clips"].includes(mode);
  const message = typeof args.message === "string" ? args.message.trim().slice(0, 8000) : "";
  if ((mode === "resume" || mode === "edit") && !message) throw new HttpError(400, "Write what should change.");
  // An edit changes only the named images (art only): sheet:<name> or painting:<file>, both must exist.
  let targets = [];
  const codeEdit = mode === "edit" && args.method === "code";
  if (mode === "edit") {
    if (args.stage !== "art") throw new HttpError(400, "Edits are for art only.");
    targets = Array.isArray(args.targets) ? args.targets.map(String).slice(0, 12) : [];
    if (codeEdit && targets.some((t) => !/^(sheet|painting):/.test(t))) throw new HttpError(400, "Edits in code are for scene paintings and character sheets (clips and wardrobe sheets: use Edit with OpenArt).");
    for (const t of targets) {
      const m = t.match(/^(sheet|painting|wardrobe|clip):([\w.-]+)$/);
      if (!m) throw new HttpError(400, `bad edit target: ${t}`);
      if (m[1] === "sheet" && !latestSheet(m[2])) throw new HttpError(404, `no character sheet for ${m[2]}`);
      if (m[1] === "wardrobe" && !latestWardrobe(m[2])) throw new HttpError(404, `no wardrobe sheet for ${m[2]}`);
      if (m[1] === "clip" && !clips(slug).some((c) => c.file === m[2])) throw new HttpError(404, `no clip ${m[2]}`);
      if (m[1] === "painting" && !paintings(slug).some((p) => p.file === m[2])) throw new HttpError(404, `no painting ${m[2]}`);
    }
  }
  const v = ctx.evaluate(n, slug);
  const c = { n, slug };
  st.check(c, { ...args, mode }, v);
  // Fill must not undo the owner's own picks ("keep" scenes): copy them when the run starts (not when it is
  // queued: the owner may change or keep scenes while it waits), put them back after the run
  const onStart = args.stage === "fill" ? () => {
    const kept = Object.fromEntries((readJsonSafe(sbRel(slug))?.scenes ?? []).filter((s) => s.visual?.keep).map((s) => [s.id, s.visual]));
    atomicWrite(`ui/state/fill-keep/${slug}.json`, JSON.stringify({ at: new Date().toISOString(), scenes: kept }, null, 2) + "\n");
  } : args.stage === "labels" ? () => {
    // the whole storyboard as it was: after the run only titles and captions may differ (afterClaude)
    atomicWrite(`ui/state/labels-before/${slug}.json`, JSON.stringify({ at: new Date().toISOString(), sb: readJsonSafe(sbRel(slug)) }) + "\n");
  } : undefined;
  const sessionId = loadStatus(n, slug)?.claude?.[args.stage] ?? null;
  const system = codeEdit
    ? `${PREAMBLE}\nThis is an edit in code: no OpenArt tools and no credits. Change images only with .venv/Scripts/python.exe ui/tools/local_edit.py (grid, apply); it never overwrites, so save each new version as the next -vN.`
    : `${PREAMBLE}\n${st.extra(c, args)}${legacyNote(args.stage, v)}`;
  const argv = [];
  // Generate buttons on the Art tab: one part of the art stage each, refused with the reason when it can't run yet
  if (focused) {
    if (args.stage !== "art") throw new HttpError(400, "Generate is for art only.");
    const r = artReadiness(slug, loadStatus(n, slug)?.gates ?? {});
    if (!r) throw new HttpError(409, "The storyboard plans no paintings.");
    const list = Array.isArray(args.targets) ? args.targets.map(String).slice(0, 40) : [];
    if (mode === "sheets" && list.length) {
      // the owner picked characters: keep only plan characters that still need a sheet or wardrobe items
      // "sheet:<folder>" / "wardrobe:<folder>"; a bare folder means its sheet plus any wardrobe items the plan lacks
      targets = list.filter((t) => {
        const [kind, folder] = t.includes(":") ? t.split(":") : ["both", t];
        const x = r.figures.find((f) => f.folder === folder);
        return !!x && (kind === "sheet" ? x.canSheet : kind === "wardrobe" ? x.canWardrobe : kind === "both" && (x.canSheet || x.itemsToMake.length > 0));
      });
      if (!targets.length) throw new HttpError(409, "The picked characters already have their sheets (reused); nothing to generate.");
    } else if (mode === "sheets" && !r.sheetsToMake.length && !r.wardrobeSheets.length && !r.itemsToMake.length) throw new HttpError(409, "Nothing to generate: every character sheet and wardrobe item exists.");
    if (mode === "paintings") {
      // v3.0: the sheets are a pre-step inside gate 2: they must exist, not be approved on their own
      if (r.sheetsToMake.length || r.wardrobeSheets.length) throw new HttpError(409, `Make the character sheets first (${[...r.sheetsToMake, ...r.wardrobeSheets.map((w) => `${w} wardrobe`)].join(", ")}).`);
      targets = list.length ? list.filter((id) => r.paintingsToMake.includes(id)) : r.paintingsToMake;
      if (!targets.length) throw new HttpError(409, "Every planned painting is painted.");
    }
    if (mode === "clips") {
      const approved = new Set(paintings(slug).map((p) => p.file).filter((f) => loadStatus(n, slug)?.gates?.art?.paintings?.[f] === "approved"));
      targets = list.filter((f) => approved.has(f));
      if (!targets.length) throw new HttpError(409, "Pick approved paintings to make clips from.");
    }
  }
  if (focused) {
    // a fresh run: the prompt says exactly what to do and art-notes.md holds the history, so the long
    // art conversation (often 200k+ tokens, re-read on every step) is not carried along
    // the owner's note for this run (Art card, owner 2026-11-30): e.g. a decision on paintings an earlier run held back
    const note = message ? `\n\nThe owner's note for this run (their decision; follow it, and still never invent facts):\n${message}` : "";
    argv.push("-p", artFocusPrompt(mode, n, slug, targets) + note);
  } else if (codeEdit) {
    argv.push("-p", artCodeEditPrompt(n, slug, message, targets));
  } else if (mode === "edit") {
    // continue the art session when there is one (it knows the prompts), but only for this edit
    argv.push("-p", artEditPrompt(n, slug, message, targets)); // fresh, like the Generate runs
  } else if (mode === "resume" && sessionId) {
    argv.push("-p", `The owner's reply, from LoreScroll Studios:\n\n${message}\n\nApply it, then stop at the skill's next gate.`, "--resume", sessionId);
  } else {
    // A fresh run of the skill; a change request without a saved session rides along in the system prompt.
    argv.push("-p", st.prompt(c));
  }
  const allowed = codeEdit ? [
    // edit in code: read and write this video's art folder and the character folders, the local image tool, previews; no OpenArt
    ...BASE, ...files(`art/videos/${slug}/**`), ...files("art/characters/**"),
    ...py("ui/tools/local_edit.py *"), ...py("ui/tools/contact_sheet.py *"),
  ] : st.tools(c);
  const sys0 = mode !== "start" && mode !== "edit" && !focused && message && !(mode === "resume" && sessionId)
    ? `${system}\nThe owner asked for these changes (apply them in this run):\n${message}` : system;
  const sys = `${sys0}\n${shellList(allowed)}`;
  // AI clips and edits are mostly mechanical (submit, wait, fetch, review): their own model setting, Sonnet by default
  // (an edit in code is precise visual work: tracing outlines on zoomed grids, so it gets the art model)
  const modelKey = codeEdit ? "art" : args.stage === "art" && (mode === "clips" || mode === "edit") ? "artQuick"
    : args.stage === "draft" && approvedDossier(n, slug) ? "draftLore" : args.stage === "sbsync" || args.stage === "labels" ? "storyboard" : args.stage;
  const model = getSettings().models[modelKey] ?? DEFAULT_MODELS[modelKey];
  argv.push(
    "--model", model,
    "--output-format", "stream-json", "--verbose",
    "--permission-mode", "dontAsk",
    "--append-system-prompt", sys,
    "--allowedTools", ...allowed,
    "--disallowedTools", ...DENY,
  );
  // Keep a copy of the files this run may rewrite (Studio backups, last 20 per file).
  const mayRewrite = { research: [dossierRel(n, slug)], draft: [scriptRel(n, slug), ideaRel(n, slug)], names: [namesRel(n, slug)], storyboard: [sbRel(slug)], sbsync: [sbRel(slug)], labels: [sbRel(slug)], fill: [sbRel(slug)], briefs: [sbRel(slug)], art: [`art/videos/${slug}/art-notes.md`, "art/README.md"],
    publish: finalFor(slug) ? [`${finalFor(slug).folder}/upload-details.txt`, "FinalCut/README.md"] : [] }[args.stage] ?? [];
  for (const f of mayRewrite) if (exists(f)) backup(f);
  const what = focused ? `generate ${mode}${targets.length ? ` (${targets.length})` : ""}` : mode === "edit" ? `${codeEdit ? "edit in code" : "edit"}${targets.length ? ` ${targets.map((t) => t.split(":")[1]).join(", ")}` : ""}` : mode === "resume" && sessionId ? "changes" : mode === "fresh" ? "new run" : "start";
  return {
    cmd: "claude", argv, niche: n, slug, parser: "claude", onStart,
    label: `Claude: ${st.label} ${slug} (${what})`,
    display: `claude -p "${argv[1].split("\n")[0].slice(0, 80)}" --model ${model} … (${args.stage} tools only)`,
  };
}

// ---------- "Get more ideas" (Ideas screen, one backlog group) ----------
/**
 * A niche-level run (no video): add new idea rows to one table of ideas/<niche>/backlog.md, each
 * checked in the local source library. It may edit only that file; it never starts a video.
 * args: { niche, group (a backlog table heading), count (1-10) }
 */
export function buildIdeasRun(args) {
  assertServerCurrent();
  if (!getSettings().claudeRuns) throw new HttpError(409, "Claude runs are turned off in Settings.");
  const n = String(args.niche ?? "");
  if (!listNiches().includes(n)) throw new HttpError(400, "unknown niche");
  const bl = backlog(n);
  if (!bl.path) throw new HttpError(404, `No backlog for ${n} (ideas/${n}/backlog.md).`);
  const group = String(args.group ?? "");
  if (!bl.groups.includes(group)) throw new HttpError(400, "That backlog group is not in the file (reload the page).");
  const count = Number(args.count ?? 5);
  if (!Number.isInteger(count) || count < 1 || count > 10) throw new HttpError(400, "count: 1 to 10");
  const rel = bl.path;
  const guide = exists(`niches/${n}/script-guide.md`) ? `niches/${n}/script-guide.md` : null;
  const prompt = [
    `Get more ideas for the "${n}" niche: add ${count} new idea rows to the end of the table under the heading "${group}" in ${rel}. Change nothing else in the file (no other table, row, heading or note).`,
    `Read first: ${rel} (every row in every table, the "Already on the channel" notes and the "${DISCARDED_HEADING.replace(/^#+\s*/, "")}" list), niches/${n}/niche.md${guide ? `, and section 1 of ${guide} (what makes a topic work)` : ""}.`,
    "Each new idea is a famous story, event or choice from this part of the story whose WHY is a good question, and the answer is a reason the source text itself gives (a character's own words, or the narration). Favour moments most viewers know and few could explain. No duplicates or near-duplicates of any row in any table, any discarded idea, or any video already on the channel.",
    "Check each idea in the local source library before adding it: node scripts/sources/search.mjs \"<words>\" (add --work <id> for the niche's main text, e.g. ramayan-griffith), then node scripts/sources/show.mjs <id> <ref> to read the passage. Use the web only for a part of the text the library does not have, and then name the page in Source. Never invent a ref, quote or reason: if you cannot find the passage, mark the Source \"to locate\" or leave the idea out. A search that finds nothing does not prove the text lacks something.",
    "Row format: the same columns as the table, in the same order. Topic: two or three plain words, unique in the file; Studio turns them into the video's slug (\"Kaikeyi exile\" -> kaikeyi-exile). Myth: as in the other rows. Everyone knows: the famous moment. The reason: the why the text gives (it stays \"to verify\" until the lore dossier checks it). Source to open: the work and refs, ending \"; read\" if you opened the passage with show.mjs, \"; found\" if only search hits, \"; to locate\" otherwise. Hook idea: a \"Why ...?\" question that names the character, 16 words or fewer, in *italics*. Watch out for: other versions to name, sensitivity, or sheet reuse; may be empty. No | characters inside a cell; keep it one valid markdown table.",
    `End with one line that starts with "Summary:" and lists the topics you added.`,
  ].join("\n\n");
  const system = [
    "You are running headless from LoreScroll Studios' Ideas screen. The owner reads your output later and cannot answer you during this run.",
    `Only these tools are allowed: Read, Glob, Grep, the source library scripts, web search and fetch, and Edit on ${rel}. Anything else is refused. Do not start a video or write any other file.`,
    "To read a file use Read; to find files use Glob; to search use Grep. Shell commands: the Bash tool, ONE command per call, from the project root; never cd, never ; && || | or redirection.",
  ].join("\n");
  const model = getSettings().models.ideas ?? DEFAULT_MODELS.ideas;
  backup(rel);
  const argv = [
    "-p", prompt,
    "--model", model,
    "--output-format", "stream-json", "--verbose",
    "--permission-mode", "dontAsk",
    "--append-system-prompt", system,
    "--allowedTools", ...BASE, "WebSearch", "WebFetch", `Edit(${rel})`,
    ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
    "--disallowedTools", ...DENY,
  ];
  return {
    cmd: "claude", argv, niche: n, slug: null, parser: "claude",
    label: `Claude: Get more ideas, ${n} · ${group.slice(0, 60)} (${count})`,
    display: `claude -p "Get more ideas: ${group.slice(0, 60)}" --model ${model} … (backlog only)`,
  };
}

// ---------- cost of one run ----------
/** The running total a Claude session had at the end of its previous Studio run (0 for a new session). */
export function priorSessionTotal(job, list = null) {
  const sid = job.claude?.sessionId;
  if (!sid) return 0;
  const all = list ?? (() => { const j = readJsonSafe("ui/state/jobs.json"); return Array.isArray(j) ? j : j?.jobs ?? []; })();
  const prior = all
    .filter((j) => j.id !== job.id && j.command === "claude" && j.claude?.sessionId === sid && j.endedAt && (!job.startedAt || j.endedAt <= job.startedAt))
    .sort((a, b) => a.endedAt.localeCompare(b.endedAt)).pop();
  // older jobs stored the running total in costUsd (before sessionTotal existed)
  return prior ? (prior.claude.sessionTotal ?? prior.claude.costUsd ?? 0) : 0;
}

// ---------- stream-json → readable log ----------
const short = (s, n = 160) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
/** Turn one stream-json line into log lines; collects session, cost, denials, credits on job.claude. */
export function parseClaudeLine(job, raw) {
  let m;
  try { m = JSON.parse(raw); } catch { return [raw]; }
  const c = (job.claude ??= { sessionId: null, costUsd: null, turns: null, denials: [], lastText: "", balances: [], reported: null });
  const out = [];
  if (m.session_id && !c.sessionId) c.sessionId = m.session_id;
  if (m.type === "system" && m.subtype === "init") {
    c.model = m.model ?? null;
    out.push(`Session ${m.session_id} · model ${m.model} · permission mode ${m.permissionMode}`);
  } else if (m.type === "assistant") {
    for (const b of m.message?.content ?? []) {
      if (b.type === "text" && b.text.trim()) { c.lastText = b.text; out.push(...b.text.split("\n").map((l) => `  ${l}`)); }
      if (b.type === "tool_use") out.push(`→ ${b.name.replace("mcp__claude_ai_OpenArt__", "OpenArt ")} ${short(JSON.stringify(b.input))}`);
    }
  } else if (m.type === "user") {
    for (const b of m.message?.content ?? []) {
      if (b.type !== "tool_result") continue;
      const text = typeof b.content === "string" ? b.content : (b.content ?? []).map((x) => x.text ?? "").join(" ");
      const bal = text.match(/"credits"\s*:\s*(\d+(?:\.\d+)?)/);
      if (bal && /"plan"|"uid"/.test(text)) c.balances.push(Number(bal[1]));
      out.push(`${b.is_error ? "✗" : "←"} ${short(text.replace(/\s+/g, " "), 200)}`);
    }
  } else if (m.type === "result") {
    // A resumed session reports its running total; the run's own cost is that minus the total the
    // session had at the end of its previous run (looked up in the saved job list).
    c.sessionTotal = m.total_cost_usd ?? null;
    c.costUsd = c.sessionTotal == null ? null : Math.max(0, Math.round((c.sessionTotal - priorSessionTotal(job)) * 1e6) / 1e6);
    c.turns = m.num_turns ?? null;
    c.denials = (m.permission_denials ?? []).map((d) => `${d.tool_name} ${short(JSON.stringify(d.tool_input ?? {}), 120)}`);
    const final = typeof m.result === "string" ? m.result : c.lastText;
    if (final) c.lastText = final;
    const rep = [...(c.lastText.matchAll(/\{\s*"credits"\s*:\s*(\d+(?:\.\d+)?)\s*,\s*"spent"\s*:\s*(\d+(?:\.\d+)?)\s*\}/g))].pop();
    if (rep) c.reported = { credits: Number(rep[1]), spent: Number(rep[2]) };
    out.push(`Result: ${m.subtype}${m.is_error ? " (error)" : ""} · ${c.turns ?? "?"} turns · $${(c.costUsd ?? 0).toFixed(2)}`);
    for (const d of c.denials) out.push(`Refused: ${d}`);
  }
  return out;
}

export function claudeSummary(job) {
  const t = job.claude?.lastText ?? "";
  const s = t.match(/Summary:\s*(.+)/)?.[1] ?? t.trim().split("\n").filter(Boolean).pop() ?? "";
  return short(s, 220);
}

// ---------- after a run ----------
export function afterClaude(job) {
  const a = job.args ?? {};
  const c = job.claude;
  if (!a.stage || !a.niche || !a.slug) return;
  // (the ledger entry is written at the end, once creditsSpent is known)
  let creditNote = "";
  if (a.stage === "art" && c) {
    const b = c.balances;
    const spent = b.length >= 2 ? Math.max(0, b[0] - b[b.length - 1]) : c.reported?.spent ?? null;
    const balance = b.length ? b[b.length - 1] : c.reported?.credits ?? null;
    if (balance != null) setCredits(balance, "OpenArt account, end of an art run");
    if (spent != null) creditNote = `; ${spent} credits spent`;
    c.creditsSpent = spent;
  }
  // After a Fill run: the owner's kept scenes come back exactly as they were before it (owner, 2026-11-27)
  let restored = [];
  if (a.stage === "fill") {
    // only this run's copy (taken when it started); a run cancelled before it started has none
    const saved = readJsonSafe(`ui/state/fill-keep/${a.slug}.json`);
    const ours = job.startedAt && saved?.at && Date.parse(saved.at) >= Date.parse(job.startedAt) - 1000;
    const snap = ours ? saved.scenes ?? {} : {};
    const sb = readJsonSafe(sbRel(a.slug));
    if (sb && Object.keys(snap).length) {
      for (const s of sb.scenes ?? []) {
        if (snap[s.id] && JSON.stringify(s.visual) !== JSON.stringify(snap[s.id])) { s.visual = snap[s.id]; restored.push(s.id); }
      }
      if (restored.length) { backup(sbRel(a.slug)); atomicWrite(sbRel(a.slug), JSON.stringify(sb, null, 2) + "\n"); }
    }
  }
  // After a labels run: everything but the titles and captions goes back to how it was (owner, 2026-12-12)
  let relabelled = [], reverted = false;
  if (a.stage === "labels") {
    const saved = readJsonSafe(`ui/state/labels-before/${a.slug}.json`);
    const ours = job.startedAt && saved?.at && Date.parse(saved.at) >= Date.parse(job.startedAt) - 1000;
    const now0 = readJsonSafe(sbRel(a.slug));
    if (ours && saved.sb && now0) {
      const after = new Map((now0.scenes ?? []).map((x) => [x.id, x]));
      const out = structuredClone(saved.sb);
      for (const sc of out.scenes ?? []) {
        const b = after.get(sc.id);
        if (!b?.visual || !sc.visual) continue;
        for (const k of ["title", "caption"]) {
          if ((b.visual[k] ?? null) === (sc.visual[k] ?? null)) continue;
          if (b.visual[k] == null || b.visual[k] === "") delete sc.visual[k]; else sc.visual[k] = b.visual[k];
          relabelled.push(`${sc.id}.${k}`);
        }
      }
      const same = JSON.stringify(out) === JSON.stringify(now0);
      if (!same) { reverted = true; backup(sbRel(a.slug)); atomicWrite(sbRel(a.slug), JSON.stringify(out, null, 2) + "\n"); }
    }
  }
  updateStatus(a.niche, a.slug, (st) => {
    if (a.stage === "labels") event(st, `on-screen labels rewritten: ${relabelled.join(", ") || "none"}${reverted ? " (other changes the run made were undone: a labels run changes only titles and captions)" : ""}`, "studio");
    if (restored.length) event(st, `Fill changed the owner's own picture picks; Studio put them back: ${restored.join(", ")}`, "studio");
    if (c?.sessionId) { st.claude ??= {}; st.claude[a.stage] = c.sessionId; }
    if (c?.creditsSpent) { st.credits ??= {}; st.credits.spent = (st.credits.spent ?? 0) + c.creditsSpent; }
    // an art run brought a plan in line with a repainted painting (studio-tool plan-update): say why the plan needs approving again
    if (a.stage === "art" && job.startedAt && mtime(sbRel(a.slug)) >= Date.parse(job.startedAt)) {
      event(st, "the art run updated the storyboard plan to match a repainted painting (the owner sees it at gate 2)", "studio");
    }
    // Guard: a Claude run never approves the script. Undo it if the file says approved without the owner.
    if (a.stage === "draft" && exists(scriptRel(a.niche, a.slug))) {
      const sc = readScript(a.niche, a.slug);
      const g = st.gates.script;
      const ownerApproved = g && g.hash === sc.hash && !(g.by?.startsWith("script file") && Date.parse(g.approvedAt) >= Date.parse(job.startedAt));
      if (sc.status === "approved" && !ownerApproved) {
        atomicWrite(scriptRel(a.niche, a.slug), setSection(readText(scriptRel(a.niche, a.slug)), "status", "draft", "Status"));
        delete st.gates.script;
        event(st, "a Claude run set the script to approved; Studio set it back to draft (only the owner approves)", "studio");
      }
    }
    // Same guard for the lore dossier: only the owner approves it.
    if (a.stage === "research" && exists(dossierRel(a.niche, a.slug))) {
      const d = readDossier(a.niche, a.slug);
      const g = st.gates.sources;
      const ownerApproved = g && g.hash === d.hash && !(g.by?.startsWith("dossier file") && Date.parse(g.approvedAt) >= Date.parse(job.startedAt));
      if (d.status === "approved" && !ownerApproved) {
        atomicWrite(dossierRel(a.niche, a.slug), setSection(readText(dossierRel(a.niche, a.slug)), "status", "draft", "Status"));
        delete st.gates.sources;
        event(st, "a Claude run set the lore dossier to approved; Studio set it back to draft (only the owner approves)", "studio");
      }
    }
    try { recordJob(job); } catch (e) { console.error("credit ledger:", e.message); }
    event(st, `Claude ${a.stage} run ${job.state}${c?.costUsd != null ? ` ($${c.costUsd.toFixed(2)})` : ""}${c?.model ? `, ${c.model}` : ""}${creditNote}`, "studio");
  });
}

export const creditsInfo = () => getCredits();
