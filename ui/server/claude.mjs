// Claude stages (design §8): headless `claude -p` runs of the existing skills, with a fixed tool
// list per stage (--permission-mode dontAsk refuses everything else), session ids saved so the
// owner's change requests continue the same conversation, and credit tracking for art.
import { HttpError, assertSlug } from "./security.mjs";
import {
  exists, readText, readScript, scriptRel, ideaRel, voicedRel, finalFor, listNiches, niche, atomicWrite, setSection, backup, sbRel, readJsonSafe, paintings,
  clips, artReadiness, planStatus, dossierRel, readDossier, openNames, namesToLookUp, namesRel, backlog, DISCARDED_HEADING, storyboardDrift, mtime, lengthInfo, abs,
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
import { planOf, isPlaceholder, storyboardLabelProblems, LABEL_MAX, videoFormat, takesOf, characterFolder, cameraMovesOf, locationsOf, retentionOf, parseScript, notesKeys } from "../../scripts/lib.mjs";

/** Camera-led takes (owner, 2026-12-16) for this video, or null (a clip per painting; older videos). */
const takesFor = (n, slug) => takesOf(videoFormat(niche(n).cfg?.format, slug));
// camera moves and location sheets (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md): niche format flags
// (mahabharata only for now; a video planned before keeps them off through format.videoLimits)
const cameraMovesFor = (n, slug) => cameraMovesOf(videoFormat(niche(n).cfg?.format, slug));
const locationsFor = (n, slug) => locationsOf(videoFormat(niche(n).cfg?.format, slug));
const SKIP_LIST = "a 360 or backward orbit, an FPV or drone fly-through, a spiral, a pendulum swing, a vertical arc, the camera tracking a walking figure, lip movement";
const CAMERA_RULES = `CAMERA MOVES (owner, 2026-12-21; art/README.md "Camera moves"): each painting's plan move is its main camera move, written for that painting's timed part, brisk as always: push (push-in, track, parallax; the default), low-angle-push (power, judgement: from low, pushing toward the figure), crane-down (from the wide world down to one person), pull-back (from a close object out to its consequence), short-arc (30-45 degrees around a two-person confrontation in about 3 s; stop before the faces turn far enough to morph), overhead (held or slowly descending straight down, never a spiral). The painting marked HERO MOVE is the video's one hero move: give it its move in full, the clearest move of the video; nothing else in the take changes and it costs nothing extra. Never write ${SKIP_LIST}.`;
const cameraRulesFor = (n, slug) => (cameraMovesFor(n, slug) ? CAMERA_RULES : null);
// quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): the niche's format.transitions for this video, or null
const transitionsFor = (n, slug) => videoFormat(niche(n).cfg?.format, slug)?.transitions ?? null;
/** The storyboard's planned quick transitions (PRD part J: written by the scene plan, without src). */
const plannedTransitions = (slug) => readJsonSafe(sbRel(slug))?.transitions ?? [];
/**
 * Part L (owner, 2026-12-22): the chain of clips for a video with transitions anywhere: one per painting, its start
 * frame (the approved painting), its end frame (the next painting, or the panel of the transition after it, or clip 1's
 * first frame for the loop), and its time on screen from its scenes' share of the words in the measured narration
 * (less the last sec when a transition plays over its words). seconds = the clip to generate, 5-15.
 */
export function chainPlan(n, slug, plan) {
  const sb = readJsonSafe(sbRel(slug));
  const items = plan?.items ?? [];
  if (!sb || !items.length) return [];
  const L = readJsonSafe(`storyboards/${slug}.length.json`);
  const T = transitionsFor(n, slug) ?? {};
  const doc = readJsonSafe(TRANSITIONS_FILE(slug));
  const wc = (t) => String(t ?? "").split(/\s+/).filter(Boolean).length;
  const words = sb.scenes.reduce((a, s) => a + wc(s.narration), 0) || 1;
  const narr = Number(L?.seconds ?? 0) || words / 2.4;
  const dir = `art/videos/${slug}`;
  return items.map((it, k) => {
    const last = it.scenes.at(-1);
    const tr = (sb.transitions ?? []).find((t) => t.after === last);
    const d = tr ? (doc?.transitions ?? []).find((t) => t.after === last) : null;
    const share = sb.scenes.filter((s) => it.scenes.includes(s.id)).reduce((a, s) => a + wc(s.narration), 0) / words * narr;
    const onScreen = Math.max(1, share - (tr && tr.mode === "over" ? (tr.sec ?? T.sec ?? 2.5) : 0));
    const nx = items[k + 1];
    const loop = !nx;
    const end = loop ? null : tr ? (d?.panel ?? null) : nx.approved ? `${dir}/${nx.approved}` : null;
    return {
      id: it.id, name: `clip-scene-${it.id}`, start: it.approved ? `${dir}/${it.approved}` : null, end, loop,
      endLabel: loop ? `clip 1's first frame (the loop; ${`clip-scene-${items[0].id}`})` : tr ? `the panel of the transition after "${last}" (${d?.panel ?? "not on the sheet yet"})` : `painting ${nx.id} (${nx.approved ?? "not approved"})`,
      intoTransition: tr ? last : null, kind: tr?.kind ?? d?.kind ?? null, motion: tr?.motion ?? d?.motion ?? null,
      onScreen, seconds: Math.min(15, Math.max(5, Math.ceil(onScreen + 1))),
    };
  });
}
/** PRD part K: the transitions storyboard is made and covers every planned transition (sheet painted, panel and prompt each). */
export function boardReady(slug) {
  const doc = readJsonSafe(TRANSITIONS_FILE(slug));
  const planned = plannedTransitions(slug);
  if (!doc?.sheet?.file || !planned.length) return false;
  return planned.every((p) => (doc.transitions ?? []).some((t) => t.after === p.after && t.panel && typeof t.prompt === "string" && t.prompt.trim()));
}
/** PRD part K: Make the clips waits for the transition storyboard: each clip before a transition lands on its opening
 * frame, so a chained video with planned transitions needs the board first (the board, the next step and the run agree). */
export const clipsNeedBoard = (n, slug) => !!(takesFor(n, slug)?.chain && plannedTransitions(slug).length && !boardReady(slug));
/** PRD part K: a transitions run on a video with planned transitions and no take made yet paints the storyboard sheet. */
const transitionsBoardRun = (slug, n = null) => (plannedTransitions(slug).length > 0 || !!(n && transitionsFor(n, slug)?.anywhere))
  && !listDir(`art/videos/${slug}/clips`, (d) => d.isFile()).some((f) => /^clip-scene-.+\.mp4$/i.test(f));
/** The location block of a paintings-write run (owner, 2026-12-21; PRD part B), or null. */
function locationPaintingBlock(n, slug, plan, items, targets) {
  const LO = locationsFor(n, slug), vl = plan?.videoLocations;
  const at = items.filter((i) => i.location);
  if (!LO || !vl || !at.length) return null;
  // sheet references already used by paintings outside this run count toward the cap
  const used = (readJsonSafe(PROMPTS_FILE(slug))?.paintings ?? []).filter((p) => !targets.includes(p.id) && (p.references ?? []).some((x) => x?.location)).length;
  const left = Math.max(0, vl.maxRefs - used);
  const places = [...new Set(at.map((i) => i.location))].map((ref) => vl.items.find((x) => x.ref === ref)).filter(Boolean);
  return [
    `Locations (owner, 2026-12-21; art/README.md "Location sheets"): every painting set at a known place copies that place's description into its prompt in words (architecture or land, materials, colours), then adds its own time, weather and what has happened there. The places:`,
    places.map((x) => `- ${x.ref} (${x.name}): ${x.description}${x.filed ? `; its sheet: art/locations/${x.ref.split("/")[0]}/${x.ref.split("/")[1]}/sheet-v1.png` : " (no sheet filed: words only)"}`).join("\n"),
    left > 0
      ? `At most ${left} of these paintings also take the place's sheet as a reference (about 14 credits each): only where the place is large in frame (an establishing view, a crane-down or overhead move, the payoff's wide view). Add it after the figures' references as {"location": "<mythology>/<id>", "image": "art/locations/<mythology>/<id>/sheet-v1.png"}, and say in the prompt that this image is the place's location sheet, for its look only, with no people taken from it.`
      : `This video already uses its ${vl.maxRefs} location sheet references: the places go in words only.`,
  ].join("\n");
}
/** The location sheet block of a sheets run (owner, 2026-12-21; PRD part B), or null when no sheet is to be made. */
function locationSheetBlock(slug, r, targets) {
  const vl = r.videoLocations;
  const todo = vl?.toMake.length && (!targets.length || targets.includes("locations:video")) ? vl.items.filter((x) => x.toMake) : [];
  if (!todo.length) return null;
  const make = readJsonSafe(`storyboards/${slug}.storyboard.json`)?.locations?.make ?? [];
  return {
    refs: todo.map((x) => x.ref),
    text: [
      `Location sheets (owner, 2026-12-21; art/README.md "Location sheets", art skill step 4): after the character and wardrobe sheets, paint one sheet per place below: one 16:9 image, text2image, 4k (about 20 credits; quote it with openart_model_cost first), with NO people or animals: a wide establishing view of the place across the top half, then one low or eye-level view and one high or overhead view side by side, and a strip of its materials and details along the bottom (stone, wood, cloth, banners, plants, its colours), the panels separated by thin plain parchment gaps. Neutral daylight, the place in its normal state (time of day, weather, damage, the battle or the flood belong to the paintings, not the sheet), in the niche's painted style block (2D painted, not a 3D render). No text or labels on the sheet.`,
      todo.map((x) => { const m = make.find((y) => y.ref === x.ref); return `- ${x.ref} (${x.name}): ${x.description}${m?.basis ? ` (basis: ${m.basis})` : ""}; used by paintings ${x.usedBy.join(", ") || "none"}`; }).join("\n"),
      `Save each with node ui/tools/studio-tool.mjs save-image ${slug} <id>-sheet-vN.png <url> --sub locations (the next free N), look at it, then file it: node ui/tools/location_library.mjs file ${slug} <mythology>/<id> art/videos/${slug}/locations/<id>-sheet-vN.png (it joins the shared library, marked new). A sheet with people, text or the wrong place is not filed; say which and why.`,
    ].join("\n"),
  };
}
/** What a take run is told (art/README.md "Camera-led takes"; the art skill, step 8 "Takes"). */
/** Submitting videos (owner, 2026-12-23): the plan's 8-video limit, batch submits, and no endless retries on timeouts. */
const VIDEO_ROUNDS = [
  "VIDEO ROUNDS (owner, 2026-12-23): OpenArt runs at most 8 videos at once on this plan, counting any still running. Plan the run as rounds of at most 8: submit each round in ONE openart_generate_video_batch call (2-8 requests, each {model, mode, params} exactly as openart_generate_video takes them; a single video uses openart_generate_video). Submit the next round only after enough of the earlier ones have finished to free its slots. A submission refused with \"Too many generations running\" is not a failure: it waits for the next round.",
  "TIMEOUTS: when a generation fails on OpenArt's side (e.g. \"cancelled by its Inngest timeout\"), check with openart_account_get that it was refunded, then resubmit it exactly as written ONCE. If the same clip fails a second time, do not submit it again: finish the others, and end your summary with a line \"NEEDS THE OWNER: <clip> failed twice on OpenArt (<the error>)\".",
].join("\n");

const TAKE_RULES ="Camera-led takes (owner, 2026-12-16; art/README.md \"Camera-led takes\", skill step 8 \"Takes\"): ONE take per take group, model vivix-w1, mode element2video, 720p, 9:16, the group's paintings and what it lands on as Image 1..n references (visualReferences with their OpenArt URLs), its length from its scenes (up to 15 s), quoted with openart_model_cost first. The CAMERA tells the story: one clear, brisk camera move per painting (push-in, crane, arc, tracking, parallax drift, rack focus; an arc is a quarter-orbit in about 3 s, never sluggish), and it never stops: no hold longer than about a second anywhere, never a frozen ending. THE WORLD IS ALIVE (owner, 2026-12-21; art/README.md \"Camera leads, the world is alive\"): in every timed part everyone alive breathes visibly, blinks, shifts weight and makes small natural head and hand movements, the main figure's face shows the beat's feeling; the people around them react (turn their heads, rock, grip, glance at each other); at least three things in the surroundings keep moving, named (smoke, ash, dust, embers, fire, birds, banners, grass, water, waves, clouds, hair and cloth in the wind). THE CHARACTERS ACT THE MOMENT (owner, 2026-12-22: the Ashvatthama clips were nearly all camera, the figures hardly moved): the main figure performs the action the painting and its words show, as a real movement over seconds (draws and looses the bow, swings the sword through the charge, raises the weapon and hurls it, pries the gem free and holds it out, turns and walks away, drops to the knees, reaches, points, recoils), and the figures around answer it (loose their arrows, step back, raise their hands, turn to look, bow). Only actions the source gives; no blow lands on screen, no blood or wound; no lip movement. Give the action most of the clip (about the first two thirds, the camera moving with it: a slow push, arc or track that keeps the action in frame), then the camera's move into the end frame. Nobody does big actions the story does not have (no walking off, spinning or swinging for show), and never write \"almost still\", \"holds still\" or \"frozen\" about a living figure. The dead, sleeping and unconscious stay completely still, named. Every hand-over is one continuous camera move that morphs into the next painting through its bridge (say \"no cut, one continuous shot\" at each hand-over). SEAMLESS JOINS (owner, 2026-12-21; docs/seamless-joins.md part 1): frame 0 is exactly Image 1 (same framing, same distance, same pose; never wider, closer or on another pose) and THE CAMERA IS ALREADY MOVING from frame 0 (owner, 2026-12-24; docs/prd-takes-first-joins.md part C1: no settling start, no still first second); the bridge ends about 3 s before the take's end and the last 2.5-3 s are the landing image's framing and pose (\"the take must end on it\") while the world moves and the camera drifts gently; keep the images' light and grade (no darkening or flash on the landing). Studio checks every take after the run (scripts/art/check_takes.py: opening, landing, bridge, brightness) and shows failures on the Clips grid; it never remakes on its own. Time marks from the scenes' planned seconds. The paintings' style block in every prompt (flat 2D planes, dry-brush, not a 3D render). THE LOOP (owner, 2026-12-21): the last take lands on take 1's real first frame, never on an invented close-up: its landing reference is node ui/tools/studio-tool.mjs first-frame <slug> <take 1's clip file> (the first frame of take 1's newest clip; when take 1 is remade in the same run, after it is fetched), and its bridge clears onto exactly that frame in the last second. Hard cuts (only where the niche config has format.hardCuts and the take list says \"a hard cut follows\"; no niche uses them now): that take ends on its own last painting with the camera still drifting, no landing reference and no morph; the take after opens on its own first painting at full composition. Fetch with node scripts/art/fetch_clip.mjs <url> <slug> clip-scene-<first painting id> (it removes the soundtrack).";
import { listDir } from "./files.mjs";
/** Joins in motion (owner, 2026-12-24; docs/prd-takes-first-joins.md part C3): every transition clip ends moving. */
const TR_ENDS_MOVING = "It ENDS STILL MOVING (owner, 2026-12-24; docs/prd-takes-first-joins.md part C3): the camera is still travelling as it reaches the end frame, which arrives only in the clip's last 0.3 s; no hold, no settle, no slowing to a stop on the end frame (Studio plays a clip only to where it comes to rest, so a still tail is wasted and reads as a pause).";
/** How a quick transition plays: over the narration's last words (part L; takes first, owner 2026-12-24) or in a pause. */
const trPlays = (T) => (T?.mode === "over"
  ? `played at ${T.rate ?? 2}x over the last ${T.sec ?? 2.5} s of that scene's words (the narration keeps going; it ends on the next scene's first word)`
  : `played at ${T?.rate ?? 2}x in a ${T?.sec ?? 2.5} s pause after that scene`);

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

/** The painting prompts the write step makes and the paint step submits as they are (owner, 2026-12-21). */
export const PROMPTS_FILE = (slug) => `art/videos/${slug}/prompts/paintings.json`;

/**
 * The paint step for a finished write step: the paintings it wrote a prompt for (no hold), still unpainted.
 * Returns { ids, held } or null when the write step left no usable file.
 */
export function promptsReady(job) {
  const a = job.args ?? {};
  const f = PROMPTS_FILE(a.slug);
  if (!exists(f) || (job.startedAt && mtime(f) < Date.parse(job.startedAt))) return null;
  const pf = readJsonSafe(f);
  if (!Array.isArray(pf?.paintings) || !pf.settings?.model) return null;
  const todo = new Set(artReadiness(a.slug, loadStatus(a.niche, a.slug)?.gates ?? {})?.paintingsToMake ?? []);
  const wanted = Array.isArray(a.targets) && a.targets.length ? new Set(a.targets) : null;
  const mine = pf.paintings.filter((p) => todo.has(p.id) && (!wanted || wanted.has(p.id)));
  return {
    ids: mine.filter((p) => !p.hold && typeof p.prompt === "string" && p.prompt.trim() && Array.isArray(p.references)).map((p) => p.id),
    held: mine.filter((p) => p.hold).map((p) => `${p.id} (${String(p.hold).slice(0, 120)})`),
  };
}

/**
 * Camera-led takes in two steps too (owner, 2026-12-21): the art model writes every take prompt into this file, then
 * the artQuick model submits exactly those. Studio shows them on the Clips grid.
 */
export const TAKES_FILE = (slug) => `art/videos/${slug}/prompts/takes.json`;
/** Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): the plan, sheet prompt and clip prompts. */
export const TRANSITIONS_FILE = (slug) => `art/videos/${slug}/prompts/transitions.json`;
/** The takes the write step left ready (file written after the job started): { names, held }, or null. */
export function takesReady(job) {
  const a = job.args ?? {};
  const f = TAKES_FILE(a.slug);
  if (!exists(f) || (job.startedAt && mtime(f) < Date.parse(job.startedAt) - 1000)) return null;
  const tf = readJsonSafe(f);
  if (!Array.isArray(tf?.takes)) return null;
  return {
    names: tf.takes.filter((t) => !t.hold && typeof t.prompt === "string" && t.prompt.trim() && Array.isArray(t.references) && t.references.length).map((t) => t.name),
    held: tf.takes.filter((t) => t.hold).map((t) => `take ${t.name} (${String(t.hold).slice(0, 120)})`),
    // quick transitions written in the same run (PRD part J): made together with the takes
    transitions: (() => {
      const xf = TRANSITIONS_FILE(a.slug);
      // PRD part K: a reviewed transitions storyboard is used as it is (written before this run)
      if (exists(xf) && boardReady(a.slug)) return (readJsonSafe(xf)?.transitions ?? []).filter((t) => plannedTransitions(a.slug).some((p) => p.after === t.after)).map((t) => t.name);
      if (!exists(xf) || (job.startedAt && mtime(xf) < Date.parse(job.startedAt) - 1000)) return [];
      return (readJsonSafe(xf)?.transitions ?? []).filter((t) => typeof t.prompt === "string" && t.prompt.trim()).map((t) => t.name);
    })(),
  };
}

/**
 * Focused art runs from the Art tab's Generate buttons: each does one part of the /art skill for this
 * video only, then stops at that part's gate. sheets = steps 1-4, paintings = steps 5-7, clips = step 8.
 */
/** PRD part J: the making step makes the transitions with the takes: sheet, crop, its own panel pick, end frames, clips. */
function quickTransitionsSubmitBlock(slug, trans) {
  const tf = TRANSITIONS_FILE(slug);
  // PRD part K: the sheet is painted and the panels picked on the transitions storyboard: only end frames and clips
  if (boardReady(slug)) return [
    `QUICK TRANSITIONS, made in this same run (docs/prd-quick-transitions.md part K): ${trans.join(", ")}, from ${tf}. The owner reviewed them on the transitions storyboard: use each transition's "panel" and prompt exactly; do not paint a sheet or change a pick.`,
    [
      "Do these alongside the takes, batching the uploads and submits with theirs:",
      `a. node ui/tools/transition_sheet.mjs end-frame ${slug} <after> for each (skip when its endFrame file exists).`,
      "b. Upload each panel and end frame; openart_generate_video with the clip settings (vivix-w1, image2video, 5 s, 720p, 9:16): startFrame the panel, endFrame the end frame, the prompt exactly as written.",
      `c. Fetch each with node scripts/art/fetch_clip.mjs <video url> ${slug} transition-<after> (next free -v2 if it exists). Read its -frames.jpg; say whether it opens on its panel and lands on its end frame, background movement only.`,
      `d. In art/videos/${slug}/art-notes.md: each clip's history ID and cost.`,
    ].join("\n"),
  ].join("\n\n");
  return [
    `QUICK TRANSITIONS, made in this same run (docs/prd-quick-transitions.md part J): ${trans.join(", ")}, from ${tf} (prompts written: do not rewrite them).`,
    [
      "Do these alongside the takes, batching the uploads and submits with theirs:",
      `a. The sheet: upload its "references" like the take images; openart_model_cost, then openart_generate_image with the file's sheet settings and "sheet.prompt" exactly (project "Personal Project", folder "${slug}"). When done: node ui/tools/transition_sheet.mjs save-sheet ${slug} <url>; node ui/tools/transition_sheet.mjs crop ${slug}; read the six panels.`,
      `b. For each transition, pick the panel among its "options" that best opens its motion and matches the paintings' style (no modern-looking objects, nothing against the story's direction): node ui/tools/transition_sheet.mjs pick ${slug} <after> <panel>. Your pick is the default; the owner may change it at gate 3.`,
      `c. node ui/tools/transition_sheet.mjs end-frame ${slug} <after> for each (the next take's approved painting; skip when its endFrame file exists).`,
      "d. Upload each picked panel and end frame; openart_generate_video with the clip settings (vivix-w1, image2video, 5 s, 720p, 9:16): startFrame the panel, endFrame the end frame, the prompt exactly as written.",
      `e. Fetch each with node scripts/art/fetch_clip.mjs <video url> ${slug} transition-<after> (next free -v2 if it exists). Read its -frames.jpg; say whether it opens on its panel and lands on its end frame, background movement only.`,
      `f. In art/videos/${slug}/art-notes.md: the sheet's history ID and cost, your panel picks and why, each clip's history ID and cost.`,
    ].join("\n"),
  ].join("\n\n");
}

/** PRD part J: the take write step also writes the planned quick transitions (sheet prompt + clip prompts). */
function quickTransitionsWriteBlock(n, slug) {
  const T = transitionsFor(n, slug);
  const planned = plannedTransitions(slug);
  if (!T || !planned.length) return null;
  const tf = TRANSITIONS_FILE(slug);
  // PRD part K: the owner reviewed the transitions storyboard; its prompts and panels stand
  if (boardReady(slug)) return `QUICK TRANSITIONS: the transitions storyboard is made and reviewed (${tf}: after ${planned.map((t) => t.after).join(", ")}; docs/prd-quick-transitions.md part K). Do not write or change ${tf}. Each take that ends at one of those scenes ends on its own last painting (no landing morph; the next painting is not a reference), the camera still moving to its last frame (no hold: the transition fades in over it; docs/prd-takes-first-joins.md part C).`;
  const two = planned.length <= 3;
  return [
    `QUICK TRANSITIONS (owner, 2026-12-21; docs/prd-quick-transitions.md parts B, C and J; art/README.md "Quick transitions"): the plan has ${planned.length} (after ${planned.map((t) => t.after).join(", ")}). Each is a 5 s Vivix W1 image2video clip ${trPlays(T)}: background movement only (the camera lifts, drops, travels; dust, leaves, light, water move; an object may fly), no new faces, no new actions, nothing the lore lacks; it opens on its sheet panel and ends exactly on the next take's first painting. ${TR_ENDS_MOVING} Its motion and reason come from the storyboard's "transitions" entry; check them in the cited verse.`,
    `Also write ${tf} with the Write tool, as JSON: {"made": "<ISO time>", "settings": {"sheet": {"model": "gpt-image-2-5-flare", "mode": "image2image", "aspectRatio": "4:5", "resolution": "4k", "quality": "medium"}, "clip": {"model": "vivix-w1", "mode": "image2video", "seconds": 5, "resolution": "720p", "aspectRatio": "9:16"}}, "sheet": {"prompt": "...", "references": [{"image": "art/videos/${slug}/<approved painting>"}, ...at most 6, the paintings around the transitions], "file": null}, "transitions": [{"name": "transition-<after>", "after": "<scene id>", "next": "<next scene id>", "options": [${two ? "<two panel numbers>" : "<one panel number>"}], "panel": null, "endFrame": "art/videos/${slug}/transitions/end-<after>.png", "motion": "...", "reason": "...", "sfx": "<a whoosh or wind id from renderer/public/sfx/catalog.json not used elsewhere in this video, or null>", "prompt": "<two or three lore sentences, then the movement from the start panel to the end frame (the next take's first painting, described), the camera never stops, nothing floats on its own, no hands or wounds>"}]}. Replace the file if it exists.`,
    `The sheet prompt: one image, a 3 x 2 grid of six 9:16 panels with thin solid black gutters, no text; ${two ? "two options per transition in reading order (transition 1: panels 1-2, transition 2: 3-4, ...)" : "one panel per transition in reading order, panels 5-6 alternatives for the two hardest"}; each panel that transition's opening frame in the paintings' exact style; no faces in focus, no hands, no blood.`,
  ].join("\n\n");
}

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
    const loc = locationSheetBlock(slug, r, targets);
    const vw = r.videoWardrobe;
    if (vw) {
      // one combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md)
      const doVw = vw.toMake.length > 0 && (!targets.length || targets.includes("wardrobe:video"));
      const todo = vw.items.filter((m) => !m.filed);
      const wornBy = (m) => [...new Set(plan.items.flatMap((i) => Object.entries(i.wear ?? {}).filter(([f, w]) => w.includes(m.ref) && (m.ref.includes("/") || characterFolder(f) === characterFolder(m.for ?? ""))).map(([f]) => f)))].join(", ");
      const dressed = r.figures.filter((x) => plan.items.some((i) => (i.wear?.[x.figure] ?? []).length)).map((x) => x.folder);
      return [
        `${head} steps 1 to 4 for this video only (check, plan, research, character sheets and this video's wardrobe sheet), then stop. Do not paint any scene (v3.0: the sheets are a pre-step inside the scenes gate).`,
        `Make: ${[
          sheets.length ? `new character sheets for ${sheets.join(", ")}` : null,
          doVw ? `this video's combined wardrobe sheet (${todo.length} items${vw.sheetsNeeded > 1 ? `, ${vw.sheetsNeeded} sheets of at most 12` : ""})` : null,
          loc ? `location sheets for ${loc.refs.join(", ")}` : null,
        ].filter(Boolean).join("; ") || "nothing new (say so and stop)"}. Reuse every sheet that already exists in art/characters/, every item in the wardrobe library and every place in the location library.`,
        doVw ? [
          "One combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md, art skill step 4): no per-character wardrobe sheets and no second attire set. Paint exactly these items, nothing more, on one sheet (template 1b: items only, no person, each alone on plain parchment with wide gaps, text2image 16:9 4k, 20 credits; at most 12 items a sheet):",
          todo.map((m) => `- ${m.label}${m.pair ? " (a pair: both pieces, side by side with a gap)" : ""} [${m.folder}]: ${m.description}${m.basis ? ` (basis: ${m.basis})` : ""}; worn by ${m.for || wornBy(m) || "?"}`).join("\n"),
          `Save it with node ui/tools/studio-tool.mjs save-image ${slug} ${slug}-wardrobe-vN.png <url> --sub wardrobe (the next free N). Cut it: .venv/Scripts/python.exe ui/tools/cut_wardrobe.py art/videos/${slug}/wardrobe/${slug}-wardrobe-vN.png art/videos/${slug}/wardrobe/cut-vN, look at items-contact.jpg, then file every piece: node ui/tools/wardrobe_library.mjs file ${slug} cut-vN 01=<mythology>/<id> 02+03=<mythology>/<id> 04=<character>:<id> ... (library items go into art/wardrobes/ marked new; signature items into the character's own wardrobe). Pieces that touch come out as one: say so, and remake or edit the sheet. An item that came out wrong is not filed; say which.`,
          dressed.length ? `${dressed.join(", ")} ${dressed.length === 1 ? "is" : "are"} dressed by the plan's wear: ${dressed.length === 1 ? "their sheet" : "their sheets"} must be neutral (template 1a); an existing sheet that is not neutral is reported in your summary, not remade.` : null,
        ].filter(Boolean).join("\n") : null,
        loc?.text ?? null,
        targets.length ? `The owner picked exactly what to make in this run on the Art card: ${[sheets.length ? `sheets for ${sheets.join(", ")}` : null, doVw ? "this video's wardrobe sheet" : null, loc ? "the location sheets" : null].filter(Boolean).join("; ")}. Make nothing else.` : null,
        oneOff.length ? `${oneOff.join(", ")} appear${oneOff.length === 1 ? "s" : ""} in only one painting; the owner asked for a sheet anyway, so make one.` : null,
        `Then show the sheets, the filed wardrobe items${loc ? " and the filed location sheets" : ""} and stop; the owner sees them with the paintings at gate 2.`,
      ].filter(Boolean).join("\n\n");
    }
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
  if (mode === "paintings-submit") {
    // step 2 of 2 (owner, 2026-12-21): a cheaper model paints exactly the prompts the write step wrote
    const pf = PROMPTS_FILE(slug);
    return [
      `A focused art run from LoreScroll Studios (Art card), step 2 of 2: paint the scene paintings from the prompts the write step made. Script: ${scriptRel(n, slug)}. The rules are in .claude/skills/art/SKILL.md steps 5 to 7; the prompts are already written and fact-checked, so do not research or rewrite anything.`,
      `Paint exactly these paintings from ${pf}, one each, saved as its "file": ${targets.join(", ")}. Use each "prompt" exactly as written (no rewording, shortening or additions) with its "references" in their order as Image 1, Image 2, ... and the file's "settings" (a painting's own "mode" and "params" win over them). If one cannot be submitted as written (a reference missing, a setting the model refuses), leave it out and say why; never improvise a prompt.`,
      [
        "Steps, in this order, with as few calls as possible:",
        "1. openart_account_get; openart_model_cost at the exact settings (once per reference count you will use).",
        `2. References: a "resource:<id>" goes in as it is. Every "image" path is uploaded once, even when several paintings use it: node ui/tools/studio-tool.mjs file-info <every image, in one call>; openart_upload_sign for each; node ui/tools/studio-tool.mjs upload <signURL1> <image1> <signURL2> <image2> ... (one call); openart_upload_metadata_get for each.`,
        `3. openart_generate_image_batch in rounds of at most 4 paintings (project "Personal Project", folder "${slug}").`,
        "4. node ui/tools/studio-tool.mjs wait 100 (its own call), then openart_creation_get for each pending painting; repeat wait + one round until each is COMPLETED.",
        `5. node ui/tools/studio-tool.mjs save-images ${slug} <file>=<url> <file>=<url> ... (every finished painting in one call).`,
        `6. .venv/Scripts/python.exe ui/tools/contact_sheet.py art/videos/${slug}/scenes-contact.jpg <the paintings>, Read scenes-contact.jpg, and Read a single painting only where the sheet shows a possible problem.`,
        `7. Add to art/videos/${slug}/art-notes.md, per painting: its history ID, cost and your verdict, and that its prompt is in ${pf}.`,
      ].join("\n"),
      "Review each painting honestly in your summary (likeness to the sheets, figures kept apart, the action of its brief, anything cropped) and stop at gate 2; the owner approves all the scenes in one grid.",
    ].join("\n\n");
  }
  if (mode === "paintings") {
    const items = plan.items.filter((i) => targets.includes(i.id));
    const pf = PROMPTS_FILE(slug);
    return [
      `${head} steps 5 to 7 for this video only, but in two steps (owner, 2026-12-21: the judgement on the stronger model, the mechanical work on a cheaper one). This is step 1: write the painting prompts. Step 2, a separate run Studio starts when you finish, uploads the references, submits exactly your prompts, saves the paintings and reviews them. You spend no credits and have no OpenArt tools. Use the character sheets and wardrobes as they are; do not make or change any.`,
      `Write prompts for exactly these planned paintings (not painted yet), one each:
${items.map((i) => `- ${i.id}: figures ${i.figures.join(", ")}${Object.keys(i.wear ?? {}).length ? `; wears ${Object.entries(i.wear).map(([f, w]) => `${f}: ${w.join(", ")}`).join("; ")} (kit card)` : ""}${i.move ? `; camera move ${i.move}${i.heroMove ? " (the HERO MOVE)" : ""}` : ""}${i.location ? `; at ${i.location}` : ""}`).join("\n")}`,
      cameraMovesFor(n, slug) ? "Camera moves (owner, 2026-12-21; art/README.md \"Camera moves\"): compose each painting for its move, as its brief says: low-angle-push is painted from low, looking up at the figure; overhead from straight above; crane-down a wide, high view of the place with the figure it comes down to clear in it; pull-back opens close on its object with the consequence around it; short-arc has the two figures facing each other with room around them. A low-angle move on an eye-level painting is only a zoom." : null,
      locationPaintingBlock(n, slug, plan, items, targets),
      `References: first run node ui/tools/studio-tool.mjs kit-cards ${slug} ${items.map((i) => i.id).join(" ")} (one call): it builds every kit card these paintings need and prints each card's path (SAME = one card serves several paintings). A figure with wear gets its card as {"figure", "image": <card path>}; a figure without wear gets its sheet: {"figure", "resource": "resource:<id>"} from its sheet notes (art/characters/<folder>/<folder>-sheet.md), or {"figure", "image": <sheet path>} when the notes give no resource id. One reference per figure, in the order the prompt names them (Image 1, Image 2, ...).`,
      `Each prompt is complete and final, exactly as it will be submitted: template 2 from art/prompt-templates.md, the skill's step 6 rules (the opener, one reference per figure named for its own character only, every other figure described in full, what each figure must not wear or hold, heads and arms stated, the HANDS AND OBJECTS block (owner, 2026-12-21: where each figure's every hand is and what it holds, every countable thing as an exact number in numerals and words, where each key prop rests or who holds it, then \"nothing else\": no extra or stray hands, arms or heads, no hand without its own visible arm and body, no hand reaching in from outside the frame, no figures, animals, weapons or objects beyond those named, nothing duplicated or floating), faces above the bottom fifth, action fact-checked in the cited verse and its neighbours with scripts/sources/show.mjs). If a brief shows a still or reflective moment where the text has action, or cannot work, give that painting "hold": "<the reason>" and no prompt: it is not painted and the owner decides.`,
      `Write ${pf} with the Write tool, as JSON: {"made": "<ISO time>", "settings": {"model": "<OpenArt model id>", "mode": "image2image", "params": {<every form value except prompt and references, as the template gives them>}}, "paintings": [{"id": "<plan id>", "file": "scene-<plan id>.png", "references": [...], "prompt": "...", "factCheck": "<the verse you checked, and what it says>", "hold": null}]}. A painting with no figure has "references": [] and its own "mode": "text2image" (and "params" where they differ); a painting's own mode and params win over "settings". Replace the file if it exists (it holds only the latest prompts). Do not read the paintings or any OpenArt page.`,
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
      "Then stop: your Summary line says how many prompts you wrote and names every hold with its reason. Studio starts step 2 by itself.",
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
  if (mode === "transitions" && transitionsBoardRun(slug, n)) {
    // the transitions storyboard (owner, 2026-12-22; PRD part K): after gate 2, before any take; the places are the
    // owner's (the storyboard's transitions entries), this run writes the prompts and paints the sheet for review
    const T = transitionsFor(n, slug) ?? {};
    const R = retentionOf(videoFormat(niche(n).cfg?.format, slug)) ?? {};
    const tf = TRANSITIONS_FILE(slug);
    const planned = plannedTransitions(slug);
    const two = planned.length <= 3;
    if (T.anywhere) return [
      `A focused art run from LoreScroll Studios (Clips card): the TRANSITIONS STORYBOARD for this video, part L (owner, 2026-12-22; read docs/prd-quick-transitions.md parts K and L and art/README.md "Quick transitions" first). Script: ${scriptRel(n, slug)}. No clip exists yet; nothing but the sheet is generated in this run.`,
      `First PROPOSE where the transitions go. They sit between ANY two neighbouring paintings, up to ${T.max ?? 6}: use as many as truly help the story, for dramatic effect: a whip-pan swoosh to another character, a crane or lift to change place, a push through something that fills the frame (fire, smoke, water, cloth) into the next painting, an object's flight (only one the source has), light passing for time. Never two kinds alike in a row; never in the hook's first 2 s; never after the last painting (the loop stays continuous); at least ${T.minGapSec ?? 4} s apart, so every painting is seen with its words. The movement adds no new action and nothing the lore lacks; it may land on a face (the next painting itself). The storyboard now lists ${planned.length ? `${planned.length} (after ${planned.map((t) => t.after).join(", ")})` : "none"}: a suggestion only.`,
      `Each plays OVER the narration (no time added: it plays over the last ${T.sec ?? 2.5} s of the scene before and ends on the next painting's first word, so read which words it covers). NO PAUSES (owner, 2026-12-22: a pause stopped the narration mid-flow and the picture seemed to stand still): never set one. Put a transition only after a painting whose words last at least ${(T.sec ?? 2.5) + 3} s, so the painting is seen for 3 s or more before the transition takes over (the video is ${readJsonSafe(`storyboards/${slug}.length.json`)?.seconds ?? "?"} s of narration).`,
      `Set them with node ui/tools/transition_sheet.mjs handover ${slug} <after> quick --kind=<kind> --motion=<one line> <reason>, where <after> is the last scene id of the painting before it; switch a listed one off with ... handover ${slug} <after> continuous; It refuses a place that breaks a rule; it never touches the words or the paintings.`,
      `Read the storyboard (each scene's words and plan) and look at every approved painting in art/videos/${slug}/.`,
      loreFirst(n, slug),
      `Then write ${tf} with the Write tool, as JSON: {"made": "<ISO time>", "board": true, "settings": {"sheet": {"model": "gpt-image-2-5-flare", "mode": "image2image", "aspectRatio": "4:5", "resolution": "4k", "quality": "medium"}, "clip": {"model": "vivix-w1", "mode": "image2video", "seconds": 5, "resolution": "720p", "aspectRatio": "9:16"}}, "sheet": {"prompt": "...", "references": [{"image": "art/videos/${slug}/<approved painting>"}, ...at most 6], "file": null}, "transitions": [{"name": "transition-<after>", "after": "<scene id>", "next": "<the next painting's first scene id>", "kind": "<kind>", "options": [<panel numbers>], "panel": null, "endFrame": "art/videos/${slug}/transitions/end-<after>.png", "motion": "<one line>", "reason": "<one line>", "sfx": "<a whoosh or wind id from renderer/public/sfx/catalog.json not used elsewhere in this video, or null>", "prompt": "<two or three lore sentences, then the movement from the start panel to the end frame (the next painting, described), fast, the camera never stops and is still moving as it reaches the end frame in the last 0.3 s, nothing floats on its own, no hands or wounds>"}]}: one entry for every transition you set, in order. Replace the file if it exists.`,
      `The sheet: ONE transition board per video (owner, 2026-12-22): one image, a 3 x 2 grid of six 9:16 panels with thin solid black gutters, no text; one panel per transition in reading order (panel 1 = the first transition), every transition of the video on it, the spare panels (if any) alternatives for the hardest; each panel that transition's opening frame in the paintings' exact style: where the previous painting's clip arrives and the movement begins (no faces in focus in the panel, no hands, no blood). Place all the transitions before painting it, so the six frames are used by the video's own transitions. If a board already exists, this new one still covers EVERY transition (all six frames repainted), never only the new ones; the old board stays on disk for reference.`,
      [
        "Steps, with as few calls as possible:",
        "1. The handover commands (as many as you need), then the prompts file.",
        "2. openart_account_get; openart_model_cost at the sheet settings.",
        "3. node ui/tools/studio-tool.mjs file-info <the references, one call>; openart_upload_sign each; node ui/tools/studio-tool.mjs upload <signURL> <file> ... (one call); openart_upload_metadata_get each.",
        `4. openart_generate_image (project "Personal Project", folder "${slug}"); node ui/tools/studio-tool.mjs wait 30, then openart_creation_get until it is done.`,
        `5. node ui/tools/transition_sheet.mjs save-sheet ${slug} <url>; node ui/tools/transition_sheet.mjs crop ${slug}; read the six panels; set "sheet.file" in ${tf}.`,
        `6. node ui/tools/transition_sheet.mjs pick ${slug} <after> <panel> for each (your default; the owner may change it), then node ui/tools/transition_sheet.mjs end-frame ${slug} <after> for each (free: the next painting).`,
      ].join("\n"),
      `Add to art/videos/${slug}/art-notes.md: where you put each transition and why, the sheet's history ID and cost, your panel picks. Then stop: the owner reviews the transitions storyboard on the Clips card, then presses Make the clips (one clip per painting, landing on the next painting or on its transition's panel, and the transition clips).`,
    ].join("\n\n");
    return [
      `A focused art run from LoreScroll Studios (Clips card): the TRANSITIONS STORYBOARD for this video (docs/prd-quick-transitions.md part K; art/README.md "Quick transitions"). Script: ${scriptRel(n, slug)}. No take exists yet; nothing but the sheet is generated in this run.`,
      `The places are decided (the owner's switches on the transitions storyboard): exactly the storyboard's "transitions" entries in storyboards/${slug}.storyboard.json, after ${planned.map((t) => t.after).join(", ")}. Do not add, drop or move any. Each is a 5 s Vivix W1 image2video clip ${trPlays(T)}: background movement only (the camera lifts, drops, travels; dust, leaves, light, water move; an object may fly), no new faces, no new actions, nothing the lore lacks. It opens on its sheet panel and ends exactly on the next take's first painting (the next scene's approved painting: takes open exactly on it). ${TR_ENDS_MOVING}`,
      `Read the storyboard (each scene's words, plan, handoverReason) and look at every approved painting in art/videos/${slug}/. An entry's "motion" and "reason", when given, are the plan's; keep them unless the verse or the paintings disagree (then say so in art-notes.md). An entry with no motion: write one in the same spirit.`,
      loreFirst(n, slug),
      `Write ${tf} with the Write tool, as JSON: {"made": "<ISO time>", "board": true, "settings": {"sheet": {"model": "gpt-image-2-5-flare", "mode": "image2image", "aspectRatio": "4:5", "resolution": "4k", "quality": "medium"}, "clip": {"model": "vivix-w1", "mode": "image2video", "seconds": 5, "resolution": "720p", "aspectRatio": "9:16"}}, "sheet": {"prompt": "...", "references": [{"image": "art/videos/${slug}/<approved painting>"}, ...at most 6, the paintings around the transitions], "file": null}, "transitions": [{"name": "transition-<after>", "after": "<scene id>", "next": "<the next take's first scene id>", "options": [${two ? "<two panel numbers>" : "<one panel number>"}], "panel": null, "endFrame": "art/videos/${slug}/transitions/end-<after>.png", "motion": "<one line>", "reason": "<one line>", "sfx": "<a whoosh or wind id from renderer/public/sfx/catalog.json not used elsewhere in this video, or null>", "prompt": "<two or three lore sentences, then the movement from the start panel to the end frame (the next painting, described), the camera never stops, nothing floats on its own, no hands or wounds>"}]}. Replace the file if it exists.`,
      `The sheet: one image, a 3 x 2 grid of six 9:16 panels with thin solid black gutters, no text; ${two ? "two options per transition in reading order (transition 1: panels 1-2, transition 2: 3-4, ...); spare panels are more options for the hardest" : "one panel per transition in reading order, panels 5-6 alternatives for the two hardest"}; each panel that transition's opening frame in the paintings' exact style; no faces in focus, no hands, no blood.`,
      [
        "Steps, with as few calls as possible:",
        "1. openart_account_get; openart_model_cost at the sheet settings.",
        "2. node ui/tools/studio-tool.mjs file-info <the references, one call>; openart_upload_sign each; node ui/tools/studio-tool.mjs upload <signURL> <file> ... (one call); openart_upload_metadata_get each.",
        `3. openart_generate_image (project "Personal Project", folder "${slug}"); node ui/tools/studio-tool.mjs wait 30, then openart_creation_get until it is done.`,
        `4. node ui/tools/transition_sheet.mjs save-sheet ${slug} <url>; node ui/tools/transition_sheet.mjs crop ${slug}; read the six panels; set "sheet.file" in ${tf}.`,
        `5. For each transition, pick the panel among its options that best opens its motion in the paintings' style: node ui/tools/transition_sheet.mjs pick ${slug} <after> <panel>. Your pick is the default; the owner may change it on the board.`,
        `6. node ui/tools/transition_sheet.mjs end-frame ${slug} <after> for each (free: the next take's approved painting), so the board shows where each one lands.`,
      ].join("\n"),
      `Add to art/videos/${slug}/art-notes.md: the sheet's history ID and cost, your panel picks and why. Then stop: the owner reviews the transitions storyboard on the Clips card (switches joins, re-picks panels), then presses Make the clips, which makes the takes and these transition clips together.`,
    ].join("\n\n");
  }
  if (mode === "transitions") {
    // quick transitions, step 1 (owner, 2026-12-21): where they go, the 6-panel sheet, the clip prompts
    const T = niche(n)?.cfg?.format?.transitions ?? {};
    const tf = TRANSITIONS_FILE(slug);
    return [
      `A focused art run from LoreScroll Studios (Clips card): plan this video's quick transitions and paint their sheet. Script: ${scriptRel(n, slug)}. Read docs/prd-quick-transitions.md and art/README.md "Quick transitions" first; they are the rules.`,
      `A quick transition is ${T.mode === "over" ? `a ${T.sec ?? 2.5} s beat between two takes, over the narration's last words,` : `a short pause in the narration between two takes (${T.sec ?? 2.5} s on screen)`} filled by a 5 s Vivix clip played at ${T.rate ?? 2}x: background movement only (the camera lifts, drops, travels; an object flies; light, dust, leaves, water move). No new faces, no new actions, nothing the lore lacks. It ends exactly on the next take's first frame. ${TR_ENDS_MOVING}`,
      `Read storyboards/${slug}.voiced.storyboard.json (the scenes, their words and timings, which take each scene plays) and each approved painting and take frame sheet in art/videos/${slug}/ and art/videos/${slug}/clips/. Choose at most ${T.max ?? 4} places, only between two takes, never after the last scene (the loop stays continuous), never in the first 2 s, only where a breath helps the story (a change of place or time, the moment after a reversal). Fewer is fine; none is fine.`,
      loreFirst(n, slug),
      `Write ${tf} with the Write tool, as JSON: {"made": "<ISO time>", "settings": {"sheet": {"model": "GPT Image 2.5 Flare", "mode": "image2image", "aspectRatio": "4:5", "resolution": "4k", "quality": "medium"}, "clip": {"model": "Vivix W1", "mode": "image2video", "seconds": 5, "resolution": "720p", "aspectRatio": "9:16"}}, "sheet": {"prompt": "...", "references": [{"image": "art/videos/${slug}/<approved painting>"}, ...at most 6], "file": null}, "transitions": [{"name": "transition-<after>", "after": "<scene id>", "next": "<next scene id>", "options": [<two panel numbers>], "panel": null, "endFrame": "art/videos/${slug}/transitions/end-<after>.png", "motion": "<one line>", "reason": "<one line: why a breath here>", "sfx": "<a whoosh or wind id from renderer/public/sfx/catalog.json not used elsewhere in this video, or null>", "prompt": "<the clip prompt: two or three lore sentences, then the movement from the start panel to the end frame, the camera never stops, nothing floats on its own>"}]}. Replace the file if it exists.`,
      `The sheet: one image, a 3 x 2 grid of six 9:16 panels with thin black gutters, two options per transition in reading order (transition 1: panels 1-2, transition 2: 3-4, ...), each panel the opening frame of that transition in the paintings' exact style. Steps: openart_account_get; openart_model_cost at the settings; node ui/tools/studio-tool.mjs file-info <the references, one call>; openart_upload_sign each; node ui/tools/studio-tool.mjs upload <signURL> <file> ... (one call); openart_upload_metadata_get each; openart_generate_image (project "Personal Project", folder "${slug}"); node ui/tools/studio-tool.mjs wait 30 then openart_creation_get until it is done; node ui/tools/transition_sheet.mjs save-sheet ${slug} <url>; node ui/tools/transition_sheet.mjs crop ${slug}; read the six panels; set "sheet.file" in ${tf}.`,
      `Add to art/videos/${slug}/art-notes.md: the plan, the sheet's history ID and cost, and which panel you would pick for each transition and why. Then stop: the owner picks one panel per transition on the Clips card; the clips are made in the next run.`,
    ].join("\n\n");
  }
  if (mode === "transitions-submit") {
    // quick transitions, step 2: the clips from the picked panels to the next takes' first frames
    const tf = TRANSITIONS_FILE(slug);
    return [
      `A focused art run from LoreScroll Studios (Clips card): make the quick-transition clips from ${tf}. The prompts are written: do not rewrite them. Make exactly these, one each: ${targets.join(", ")}.`,
      [
        "Steps, in this order, with as few calls as possible:",
        `1. For each: node ui/tools/transition_sheet.mjs end-frame ${slug} <after> (skip it if its endFrame file already exists).`,
        "2. openart_account_get; openart_model_cost at the clip settings.",
        "3. node ui/tools/studio-tool.mjs file-info <every panel and end frame, one call>; openart_upload_sign each; node ui/tools/studio-tool.mjs upload <signURL> <file> ... (one call); openart_upload_metadata_get each.",
        `4. openart_generate_video with the settings' model, mode image2video, 5 s, 720p, 9:16: the start frame is the transition's "panel", the end frame its "endFrame", the prompt exactly as written (project "Personal Project", folder "${slug}"). Submit in rounds of at most 8 in one openart_generate_video_batch call each (VIDEO ROUNDS below), all before checking any.`,
        "5. node ui/tools/studio-tool.mjs wait 100, then openart_creation_get for each pending clip; repeat until each is COMPLETED.",
        `6. node scripts/art/fetch_clip.mjs <video url> ${slug} <the transition's name> (if it exists, the next free -v2, -v3). Read each -frames.jpg.`,
        `7. Add to art/videos/${slug}/art-notes.md, per clip: its history ID, cost, file and your verdict.`,
      ].join("\n"),
      VIDEO_ROUNDS,
      "Review each honestly: it opens on its panel, lands exactly on the end frame, background movement only, no new faces or actions, the painted look kept. Then stop at gate 3; the owner approves them and presses Add the transitions.",
    ].join("\n\n");
  }
  if (takes && mode === "clips-submit") {
    // step 2 of 2 (owner, 2026-12-21): the cheaper model makes exactly the takes the write step wrote
    const tf = TAKES_FILE(slug);
    const trans = targets.filter((t) => t.startsWith("transition-"));
    targets = targets.filter((t) => !t.startsWith("transition-"));
    return [
      `A focused art run from LoreScroll Studios (Art card), step 2 of 2: make the camera-led takes from the prompts the write step made. Script: ${scriptRel(n, slug)}. The prompts are written and checked: do not research, rewrite, shorten or add to any of them.`,
      takes.chain
        ? `Make exactly these clips from ${tf}, one each: ${targets.join(", ")}. They are Vivix W1 image2video clips (part L, a chain of exact frames): each clip's references[0] is its startFrame and references[1] its endFrame (no visualReferences), its "seconds" the duration, its "prompt" exactly as written, the file's "settings". If one cannot be submitted as written, leave it out and say why; never improvise a prompt.`
        : `Make exactly these takes from ${tf}, one each: ${targets.join(", ")}. Use each take's "prompt" exactly as written, its "references" in their order as Image 1, Image 2, ... (visualReferences, label "Image N"), its "seconds", and the file's "settings". If one cannot be submitted as written, leave it out and say why; never improvise a prompt.`,
      [
        "Steps, in this order, with as few calls as possible:",
        "1. openart_account_get; openart_model_cost at the exact settings for each length you will use.",
        `2. References: every "image" path is uploaded once, even when several takes use it: node ui/tools/studio-tool.mjs file-info <every image, in one call>; openart_upload_sign for each; node ui/tools/studio-tool.mjs upload <signURL1> <image1> <signURL2> <image2> ... (one call); openart_upload_metadata_get for each (its visualReference, with its URL).`,
        `3. A reference {"firstFrameOf": "<take 1's clip name>"} is the loop's landing: take 1's real first frame. If take 1 is in this run, submit every other take first, and when take 1 is fetched, run node ui/tools/studio-tool.mjs first-frame ${slug} <take 1's fetched clip file>; otherwise run it now on take 1's newest clip in art/videos/${slug}/clips/. Upload the PNG it prints like the other images, then submit the loop take.`,
        `4. Submit (project "Personal Project", folder "${slug}") in rounds of at most 8 videos, takes and transitions together, each round in one openart_generate_video_batch call (VIDEO ROUNDS below), every round before checking any of it.`,
        "5. node ui/tools/studio-tool.mjs wait 100 (its own call), then openart_creation_get for every pending take in one round; repeat until each is COMPLETED.",
        `6. node scripts/art/fetch_clip.mjs <video url> ${slug} <the take's "file"> (if that file exists, the next free -v2, -v3: never overwrite). Read each -frames.jpg.`,
        `7. Add to art/videos/${slug}/art-notes.md, per take: its history ID, cost, the file, that its prompt is in ${tf}, and your verdict.`,
      ].join("\n"),
      trans.length ? quickTransitionsSubmitBlock(slug, trans) : null,
      VIDEO_ROUNDS,
      "Review each take honestly in your summary: the camera keeps moving, no hard cut at a hand-over, everyone alive moves a little and the surroundings keep moving (nobody frozen, no frozen hold), figures on model, the painted look kept, the loop take ending on take 1's first frame. Then stop at gate 3; the owner approves the clips in one grid.",
    ].filter(Boolean).join("\n\n");
  }
  if (takes?.chain) {
    // part L (owner, 2026-12-22): one image2video clip per painting, from its painting to the next painting or to its
    // transition's panel; Studio works out each painting's time on screen from the words and the measured narration
    const tf = TAKES_FILE(slug);
    const ch = chainPlan(n, slug, plan);
    const want = new Set(targets.map((f) => base(f)));
    const rows = ch.filter((c) => !want.size || want.has(c.id));
    return [
      `${head} step 8 (part L: a chain of clips, docs/prd-quick-transitions.md part L) for these paintings only, in two steps. This is step 1: write the clip prompts. Step 2, a separate run Studio starts when you finish, uploads the frames, submits exactly your prompts, fetches and reviews the clips. You spend no credits and have no OpenArt tools.`,
      rows.map((c) => `- clip ${c.name}: from painting ${c.start} to ${c.endLabel}; on screen about ${c.onScreen.toFixed(1)} s, generate ${c.seconds} s${c.intoTransition ? ` (then the ${c.kind ?? "quick"} transition after "${c.intoTransition}": ${c.motion ?? ""})` : ""}`).join("\n"),
      `Read each painting (art/videos/${slug}/, the approved versions), each end frame, the scenes' narration in storyboards/${slug}.storyboard.json, and ${TRANSITIONS_FILE(slug)} (each transition's panel, kind and motion), so every clip fits what is painted, what is said and where it must arrive.`,
      loreFirst(n, slug),
      objectsFirst,
      `Each clip is a Vivix W1 image2video clip: the start frame is its painting exactly, the end frame the given image exactly. The camera leads: a brisk move from the painting's composition that never stops and arrives exactly on the end frame's composition (the world is alive: everyone alive breathes and moves, the people around react, at least three things in the surroundings keep moving, the dead stay still). THE CHARACTERS ACT THE MOMENT (owner, 2026-12-22: the Ashvatthama clips were nearly all camera, the figures hardly moved): the main figure performs the action the painting and its words show, as a real movement over seconds (draws and looses the bow, swings the sword through the charge, raises the weapon and hurls it, pries the gem free and holds it out, turns and walks away, drops to the knees, reaches, points, recoils), and the figures around answer it (loose their arrows, step back, raise their hands, turn to look, bow). Only actions the source gives; no blow lands on screen, no blood or wound; no lip movement. Give the action most of the clip (about the first two thirds, the camera moving with it: a slow push, arc or track that keeps the action in frame), then the camera's move into the end frame. Into the next painting: one continuous move that morphs into it (the plan's transition and bridge). Into a transition: the move turns into that transition's motion and lands on its panel exactly, so the transition continues it with no cut. The loop clip lands on clip 1's real first frame. Open each prompt with two or three lore sentences from the fact sheet and the scene's words, then the movement, timed to its seconds; name where each key prop rests.`,
      cameraRulesFor(n, slug),
      `Write ${tf} with the Write tool, as JSON: {"made": "<ISO time>", "chain": true, "settings": {"model": "${takes.model}", "mode": "image2video", "resolution": "${takes.resolution}", "aspectRatio": "9:16"}, "takes": [{"name": "<the clip's name, as above>", "file": "<the same>", "paintings": ["<plan id>"], "lands": "<the next plan id, or transition-<after>, or take 1's first frame>", "seconds": <as above, 5-${takes.seconds}>, "references": [{"image": "<start frame>"}, {"image": "<end frame>"} or {"firstFrameOf": "<clip 1's name>"} for the loop], "startFrame": "<start frame path>", "endFrame": "<end frame path, or null for the loop>", "intoTransition": "<after scene id, or null>", "prompt": "...", "hold": null}]}. Replace the file if it exists.`,
      quickTransitionsWriteBlock(n, slug),
      "Then stop: your Summary line says how many clip prompts you wrote and names every hold with its reason. Studio starts step 2 by itself.",
    ].filter(Boolean).join("\n\n");
  }
  if (takes) {
    const tl = targets.map((f) => {
      const i = plan?.items.find((x) => x.id === base(f));
      const g = i?.take ?? (i?.inTake ? plan.items.find((x) => x.id === i.inTake)?.take : null);
      return g ? `- take ${g.name}: paintings ${g.ids.join(", ")}, ${g.cut ? `ending on its own last painting (a hard cut to painting ${g.lands} follows: no landing, no morph, the landing painting is not a reference)` : g.quick ? `ending on its own last painting (a QUICK TRANSITION to painting ${g.lands} follows: no landing, no morph, the landing painting is not a reference; the camera keeps drifting on the last painting to the end)` : `landing on ${g.lands}`}${g.ids.map((id) => { const it = plan.items.find((x) => x.id === id); return it?.animate || it?.move ? `\n    ${id}${it.move ? ` [move: ${it.move}${it.heroMove ? ", HERO MOVE" : ""}]` : ""}: ${it.animate ?? ""}` : ""; }).join("")}` : `- ${f}`;
    });
    const first = plan?.items?.[0];
    const tf = TAKES_FILE(slug);
    return [
      `${head} step 8 (camera-led takes) for these takes only, but in two steps (owner, 2026-12-21: the judgement on the stronger model, the mechanical work on a cheaper one). This is step 1: write the take prompts. Step 2, a separate run Studio starts when you finish, uploads the references, submits exactly your prompts, fetches and reviews the takes. You spend no credits and have no OpenArt tools.`,
      [...new Set(tl)].join("\n"),
      `Read each painting of these takes (art/videos/${slug}/, the approved versions) and the scenes' narration and planned seconds in storyboards/${slug}.storyboard.json, so every timed part fits what is painted and when it is said.`,
      loreFirst(n, slug),
      objectsFirst,
      TAKE_RULES,
      cameraRulesFor(n, slug),
      `References: each take's approved painting files in order, then what it lands on, as {"image": "art/videos/${slug}/<file>"} (Image 1, Image 2, ...). The loop take (the one landing on ${first?.id ?? "painting 1"}) lands on take 1's real first frame: its last reference is {"firstFrameOf": "${first?.take?.name ?? "clip-scene-<first id>"}"} instead of the painting, and its prompt describes landing on exactly what take 1's clip opens on (read take 1's newest -frames.jpg in art/videos/${slug}/clips/ when it exists; if take 1 is also being remade, its prompt's opening is what take 1 opens on).`,
      `Write ${tf} with the Write tool, as JSON: {"made": "<ISO time>", "settings": {"model": "${takes.model}", "mode": "${takes.mode}", "resolution": "${takes.resolution}", "aspectRatio": "9:16"}, "takes": [{"name": "<the take's name, as above>", "file": "<the clip name to fetch as: the take's name>", "paintings": [<plan ids>], "lands": "<plan id, or take 1's first frame>", "seconds": <whole seconds, at most ${takes.seconds}>, "references": [...], "prompt": "...", "hold": null}]}. Replace the file if it exists (it holds only the latest prompts). If a take cannot work as planned, give it "hold": "<the reason>" and no prompt: it is not made and the owner decides.`,
      quickTransitionsWriteBlock(n, slug),
      "Then stop: your Summary line says how many take prompts (and transition prompts) you wrote and names every hold with its reason. Studio starts step 2 by itself.",
    ].filter(Boolean).join("\n\n");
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
    if (kind === "panel") return `- ${name} of a reel's boards: art/videos/${slug}/panels/${panelOf(slug, name).file}; save the new version in the same folder as ${name}-vN.png (notes: art/videos/${slug}/art-notes.md; recipes and grids in art/videos/${slug}/edits/)`;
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
      "4. If the change needs something painted that is not in the image (a new figure, object, pose, expression, clothing or a different face), it cannot be done in code: say so, suggest the paid way (Edit with OpenArt, or Remake the scene for a reel; about 16-38 credits), and stop without saving a version. Removing, covering, moving or recolouring what is there is fine.",
      `5. Add a short entry to the image's notes file: what changed, the recipe path, "edited in code, no credits", and anything the owner should look at.`,
    ].join("\n"),
    "Then stop and say what changed; the owner compares the versions and approves in Studio.",
  ].join("\n\n");
}
import { loadStatus, updateStatus, event } from "./status.mjs";
import { FIX_AREAS, fixArgs, fixScope, fixTools, fixPrompt, fixSystem, snapshotFix, afterFix, newProposalId } from "./fixes.mjs";
import { mkdirSync } from "node:fs";
import { getSettings, getCredits, setCredits, DEFAULT_MODELS } from "./settings.mjs";
import { recordJob, spentOn } from "./credits.mjs";
import { cineStageFor, cineResearchNote, CINE_STAGES } from "./cinematicRuns.mjs";
import { isCine, shotsRel, panelOf } from "./cinematic.mjs";
import { assertOpen, assignRun, videoFacts } from "./channel.mjs";

// ---------- tool rules ----------
const both = (cmd) => [`Bash(${cmd})`, `PowerShell(${cmd})`];
const py = (script) => [...both(`.venv/Scripts/python.exe ${script}`), ...both(`.venv\\Scripts\\python.exe ${script}`)];
const files = (glob) => [`Write(${glob})`, `Edit(${glob})`];
const BASE = ["Read", "Glob", "Grep", "ToolSearch"];
const OPENART = [
  "account_get", "model_list", "model_form_get", "model_cost", "project_list", "folder_list", "folder_create",
  "generate_image", "generate_image_batch", "generate_video", "generate_video_batch", "creation_get", "creation_list", "creation_find", "creation_show",
  "upload_sign", "upload_metadata_get", // kit cards (one reference per figure: character sheet + only that scene's items)
].map((t) => `mcp__claude_ai_OpenArt__openart_${t}`);
/** ElevenLabs through its MCP (owner, 2026-12-21): only what a narration or music run needs; no voices, agents or deletes. */
const ELEVEN = (...t) => ["account_get_usage", "creative_get_flow_run_status", ...t].map((x) => `mcp__elevenlabs__${x}`);
export const isEleven = (n) => niche(n)?.cfg?.tts?.engine === "elevenlabs-take";
const normWords = (x) => String(x ?? "").split(/\s+/).map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, "")).filter(Boolean).join(" ");
/** The take a video's storyboard names (audio.tts.take), and whether its text still matches the narration word for word. */
export function takeFor(slug) {
  const sb = readJsonSafe(sbRel(slug));
  const take = sb?.audio?.tts?.take ?? null;
  const t = take ? readJsonSafe(take) : null;
  const said = (sb?.scenes ?? []).filter((x) => !x.clip && String(x.narration ?? "").trim()).map((x) => x.narration).join(" ");
  // eleven_v4 speech cost 0.5 credits a character (Gandhari, 2026-12-20: 686 characters, 343 credits)
  const chars = (sb?.scenes ?? []).filter((x) => !x.clip && String(x.narration ?? "").trim()).map((x) => String(x.narration).trim()).join("\n\n").length;
  return { take, matches: !!t && normWords(t.text) === normWords(said), durationSec: t?.durationSec ?? null, chars };
}
/** The Epic Paradox (PRD S2): the music swells where the story turns, the Notes' Reversal paragraph, as a rough share of
 * the video (the model follows a loose arc, not seconds; the loop may start a little into the take). */
const swellAt = (n, slug) => {
  const at = notesKeys(parseScript(abs(scriptRel(n, slug))).notes).reversalAt, sc = (readJsonSafe(voicedRel(slug))?.scenes ?? []).filter((s) => !s.clip && s.narration);
  if (!at || !sc[at - 1]) return "tension builds through the first half, one restrained swell just past the middle, where the story turns";
  const total = sc.reduce((a, s) => a + s.durationSec, 0), t = sc.slice(0, at - 1).reduce((a, s) => a + s.durationSec, 0);
  return `tension builds from the start, one restrained swell about ${Math.round(t / total * 20) * 5}% of the way through, where the story turns`;
};
/** Studio's record of the ElevenLabs results a run saw (read by ui/tools/eleven_tool.mjs save-take / save-music). */
export const ELEVEN_STATE = (jobId) => `ui/state/eleven/${jobId}.json`;

/** Never allowed in any stage, whatever a skill's own allowed-tools say (deny beats allow). */
// Anchored to the project folder (a leading "/": the run's working folder, the project root). Unanchored, "scripts/**"
// also matched proposals/<id>/files/scripts/..., so a pipeline fix run could not stage its change (owner, 2026-12-24;
// tested with claude 2.1.318: "/scripts/**" refuses scripts/ and allows the staged copy).
const rooted = (glob) => files(`/${glob}`);
const DENY = [
  ...rooted("ideas/**/*.status.json"), ...rooted("storyboards/*.voiced.storyboard.json"), ...rooted("storyboards/*.voice-report.md"),
  ...rooted("niches/**/pronunciations.json"), ...rooted("ui/**"), ...rooted("scripts/**"), ...rooted("schema/**"), ...rooted("renderer/src/**"),
  "Skill(pronounce)", "Skill(produce)",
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
      // The Epic Paradox: the run number and send mode are set here, once, so the modes alternate
      ((r) => r && `This is video ${r.run} of the run, so the Notes line is exactly "Send mode: ${r.sendMode}"${r.sendMode === "spoken" ? " (the send line is spoken in the last paragraph)" : " (no send line in the narration; it goes only in the caption and the pinned comment)"}. ${((f) => `The idea says epic: ${f.epic ?? "not set"}, hook type: ${f.hookType ?? "not set"} (a lead: pick the one doing the work).`)(videoFacts(n, slug))}`)(assignRun(n, slug)),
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
    tools: ({ n, slug }, mode) => mode === "transitions" ? [
      // quick transitions, step 1: the plan and the sheet (owner, 2026-12-21; docs/prd-quick-transitions.md)
      ...BASE, ...files(`art/videos/${slug}/prompts/**`), ...files(`art/videos/${slug}/art-notes.md`), ...OPENART,
      ...both("node ui/tools/studio-tool.mjs file-info *"), ...both("node ui/tools/studio-tool.mjs upload *"), ...both("node ui/tools/studio-tool.mjs wait *"),
      ...both(`node ui/tools/transition_sheet.mjs save-sheet ${slug} *`), ...both(`node ui/tools/transition_sheet.mjs crop ${slug}*`),
      // the transitions storyboard (PRD part K): the default panel picks and the end frames (free); part L: the proposal
      ...both(`node ui/tools/transition_sheet.mjs pick ${slug} *`), ...both(`node ui/tools/transition_sheet.mjs end-frame ${slug} *`),
      ...(transitionsFor(n, slug)?.anywhere ? both(`node ui/tools/transition_sheet.mjs handover ${slug} *`) : []),
      ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
    ] : mode === "transitions-submit" ? [
      // quick transitions, step 2: end frames, the clips, fetch
      ...BASE, ...files(`art/videos/${slug}/art-notes.md`), ...OPENART,
      ...both("node ui/tools/studio-tool.mjs file-info *"), ...both("node ui/tools/studio-tool.mjs upload *"), ...both("node ui/tools/studio-tool.mjs wait *"),
      ...both(`node ui/tools/transition_sheet.mjs end-frame ${slug} *`), ...both(`node scripts/art/fetch_clip.mjs * ${slug} transition-*`),
    ] : mode === "clips" && takesFor(n, slug) ? [
      // takes, step 1 of 2 (owner, 2026-12-21): write the take prompts; no OpenArt, no credits
      ...BASE, ...files(`art/videos/${slug}/prompts/**`),
      ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
    ] : mode === "clips-submit" ? [
      // takes, step 2 of 2: submit exactly those prompts, fetch, review; the loop's first frame
      ...BASE, ...files(`art/videos/${slug}/art-notes.md`), ...OPENART,
      ...both("node ui/tools/studio-tool.mjs file-info *"), ...both("node ui/tools/studio-tool.mjs upload *"),
      ...both("node ui/tools/studio-tool.mjs wait *"), ...both(`node ui/tools/studio-tool.mjs first-frame ${slug} *`),
      ...both(`node scripts/art/fetch_clip.mjs * ${slug} clip-*`),
      // quick transitions made with the takes (PRD part J)
      ...both(`node ui/tools/transition_sheet.mjs save-sheet ${slug} *`), ...both(`node ui/tools/transition_sheet.mjs crop ${slug}*`),
      ...both(`node ui/tools/transition_sheet.mjs pick ${slug} *`), ...both(`node ui/tools/transition_sheet.mjs end-frame ${slug} *`),
      ...both(`node scripts/art/fetch_clip.mjs * ${slug} transition-*`),
    ] : mode === "paintings" ? [
      // step 1 of 2 (owner, 2026-12-21): write the painting prompts; no OpenArt, no credits
      ...BASE, ...files(`art/videos/${slug}/prompts/**`), ...both(`node ui/tools/studio-tool.mjs kit-cards ${slug} *`),
      ...both("node scripts/sources/search.mjs *"), ...both("node scripts/sources/show.mjs *"),
    ] : mode === "paintings-submit" ? [
      // step 2 of 2: submit exactly those prompts, save, review; no research, no prompt or plan changes
      ...BASE, ...files(`art/videos/${slug}/art-notes.md`), ...OPENART,
      ...both("node ui/tools/studio-tool.mjs file-info *"), ...both("node ui/tools/studio-tool.mjs upload *"),
      ...both(`node ui/tools/studio-tool.mjs save-images ${slug} *`), ...both("node ui/tools/studio-tool.mjs wait *"),
      ...py("ui/tools/contact_sheet.py *"),
    ] : [
      ...BASE, "WebSearch", "WebFetch", ...files(`art/videos/${slug}/**`), ...files("art/characters/**"), ...files("art/README.md"),
      ...OPENART, ...both("node ui/tools/studio-tool.mjs save-image *"), ...both(`node ui/tools/studio-tool.mjs save-images ${slug} *`), ...py("ui/tools/contact_sheet.py *"),
      ...both(`node ui/tools/studio-tool.mjs kit-cards ${slug} *`), // every kit card a run needs in one call (owner, 2026-12-21)
      // wardrobes and kit cards: cut a wardrobe sheet, name its items, build and upload kit cards (never overwrite)
      ...py("ui/tools/cut_wardrobe.py *"), ...py("ui/tools/kit_card.py *"),
      ...both("node ui/tools/wardrobe_library.mjs find *"), ...both("node ui/tools/wardrobe_library.mjs files *"),
      // one combined wardrobe sheet per video (owner, 2026-12-19): file its cut pieces into the library / characters
      ...both(`node ui/tools/wardrobe_library.mjs file ${slug} *`),
      // location sheets (owner, 2026-12-21): look places up, file this video's new sheets into the shared library
      ...both("node ui/tools/location_library.mjs find *"), ...both(`node ui/tools/location_library.mjs file ${slug} *`),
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
    extra: ({ n, slug }, args) => args.mode === "transitions" || args.mode === "transitions-submit" ? [
      `OpenArt: save every generation in the "Personal Project" project, folder "${slug}" (create the folder if it is missing). Do not ask where to save.`,
      `Call openart_account_get at the start and again at the end of the run. Say the cost before every generation round.`,
      `The owner confirmed an estimate of about ${args.estimate} credits for this run. If the next generation would take this run's total past that, stop and say so instead.`,
      args.mode === "transitions" && transitionsFor(n, slug)?.anywhere ? "Change the storyboard only through node ui/tools/transition_sheet.mjs handover (where the transitions go); no painting, take, word or other plan field." : "Do not change any painting, take, plan or storyboard in this run.",
      `Your last line must be JSON on its own line: {"credits": <balance at the end>, "spent": <credits spent in this run>}`,
    ].join("\n") : args.mode === "clips" && takesFor(n, slug) ? [
      "This run writes take prompts only: it has no OpenArt tools, spends no credits and ends without the credits JSON line.",
    ].join("\n") : args.mode === "clips-submit" ? [
      `OpenArt: save every generation in the "Personal Project" project, folder "${slug}" (create the folder if it is missing). Do not ask where to save.`,
      `Call openart_account_get at the start and again at the end of the run. Say the cost before every generation round.`,
      `The owner confirmed an estimate of about ${args.estimate} credits for this run. If the next take would take this run's total past that, stop and say so instead.`,
      "Do not change any prompt, plan or painting; never repaint or edit in this run.",
      `Your last line must be JSON on its own line: {"credits": <balance at the end>, "spent": <credits spent in this run>}`,
    ].join("\n") : args.mode === "paintings" ? [
      `The storyboard plan, storyboards/${slug}.storyboard.json, decides the paintings: one painting per plan id, from its brief and figures. Do not add, drop or merge paintings; a brief that cannot work gets a "hold" with the reason.`,
      "This run writes prompts only: it has no OpenArt tools, spends no credits and ends without the credits JSON line.",
    ].join("\n") : args.mode === "paintings-submit" ? [
      `OpenArt: save every generation in the "Personal Project" project, folder "${slug}" (create the folder if it is missing). Do not ask where to save.`,
      `Call openart_account_get at the start and again at the end of the run. Say the cost before every generation round.`,
      `The owner confirmed an estimate of about ${args.estimate} credits for this run. If the next round would take this run's total past that, stop and say so instead.`,
      "Do not change any prompt, plan, sheet or kit card; never repaint or edit in this run.",
      `Your last line must be JSON on its own line: {"credits": <balance at the end>, "spent": <credits spent in this run>}`,
    ].join("\n") : [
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
      `AI clips (skill step 8): only after gate 2 (scenes approved): one clip per beat from the plan's clip brief, at most format.maxClips; when the owner's message names paintings, make clips for exactly those and no others (a regeneration). ${VIDEO_ROUNDS} Submit every round before checking any, then pause with node ui/tools/studio-tool.mjs wait 100 between rounds of openart_creation_get (never check more often). Then: node scripts/art/fetch_clip.mjs <video-url> ${slug} clip-<painting-name>   (it also writes art/videos/${slug}/clips/<name>-frames.jpg: read that image to review the clip).`,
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
      if ((args.mode === "transitions" || args.mode === "transitions-submit") && !niche(n).cfg?.format?.transitions) throw new HttpError(409, "This niche has no quick transitions (format.transitions).");
      // part L (owner, 2026-12-22): every clip lands on the next painting or on its transition's panel, so the panels come first
      if ((args.mode === "clips" || args.mode === "clips-submit") && clipsNeedBoard(n, slug)) throw new HttpError(409, "Make the transition storyboard first (Clips card): each clip before a transition lands on that transition's opening frame.");
      if ((args.mode === "clips" || args.mode === "clips-submit" || args.mode === "transitions" || args.mode === "transitions-submit") && !v.legacy && !v.ok.scenesOk) throw new HttpError(409, "Approve the scenes first (gate 2): clips are made from the approved paintings.");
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
      ...both("node ui/tools/location_library.mjs find *"), // location sheets (owner, 2026-12-21)
    ],
    prompt: ({ n, slug }) => `/storyboard ${scriptRel(n, slug)}`,
    extra: ({ n, slug }) => [`This is the storyboard plan (skill mode "plan"): for a painted niche, pictures are planned placeholders (visual.plan, no src): one scene and one painting per beat, with a clip brief for every beat; the art is painted from them next (v3.0: no plan approval; the owner sees the paintings at gate 2). Do not copy paintings or make depth maps. Validate with: node scripts/validate-storyboard.mjs storyboards/${slug}.storyboard.json --plan. Do not run /pronounce yourself; list unchecked names for the owner instead. Wardrobes (owner, 2026-12-19; skill "wear" and "wardrobe.make"): dress figures from the wardrobe library first (node ui/tools/wardrobe_library.mjs find <mythology> <words>; close matches count), and write the storyboard-level "wardrobe": {"make": [...]} listing every worn item that exists nowhere yet (it may be empty); the art run paints them all on one sheet. Battle dress (owner, 2026-12-23; skill "Battle dress"): on a battlefield every fighting warrior wears armour even when the passage does not mention it (not a non-combatant such as a charioteer who does not fight, not away from the fight, not when the source says it was taken off); no two figures in one painting share armour, and a warrior keeps the same armour across the video.`,
      // camera moves and location sheets (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md; niche format flags)
      cameraMovesFor(n, slug) ? `Camera moves (skill "Camera moves"): give every plan item a "move" chosen for what the moment means: push (the default: push, track, parallax), low-angle-push (power, judgement), crane-down (from the world down to one person), pull-back (from a close object out to its consequence), short-arc (30-45 degrees, a two-person confrontation), overhead (fate looking down; never a spiral). A move that needs an angle has it composed in the brief in plain words: low-angle-push "seen from low", overhead "seen from overhead", crane-down a wide or high view to come down from. Exactly one item has "heroMove": true, on the reversal painting (the script's Notes "Reversal: ¶N") or the payoff (the last two scenes), with one of the five moves other than push; it is written into its take, at no extra cost. Never put ${SKIP_LIST} in a clip brief (animate).` : null,
      transitionsFor(n, slug)?.anywhere ? `Transitions anywhere (owner, 2026-12-22; docs/prd-quick-transitions.md part L): every painting gets its own clip, so a quick transition may sit between ANY two neighbouring paintings, up to ${transitionsFor(n, slug).max ?? 6}, for dramatic effect (a whip-pan swoosh to another character, a crane or lift to change place, a push through fire, smoke, water or cloth into the next painting, an object's flight the source has, light passing for time; never two kinds alike in a row). Give every plan item a "handover": "continuous" (its clip morphs into the next painting; always for the last item, the loop) or "quick" with a one-line "handoverReason"; for each quick one add a storyboard-level "transitions" entry {"after": "<its last scene id>", "sec": ${transitionsFor(n, slug).sec ?? 2.5}, "mode": "over" (plays over the narration's last ${transitionsFor(n, slug).sec ?? 2.5} s and ends on the next painting's first word; no time added) or "pause" (the narration stops: only for a breath that earns it, the reversal's last line or before the payoff), "kind": "<kind>", "motion": "...", "reason": "..."}, and set "clipChain": true at the top level. Never in the hook's first 2 s, never after the last scene, at least ${transitionsFor(n, slug).minGapSec ?? 4} s apart. This is a suggestion: the owner moves them on the transitions storyboard after gate 2.` : transitionsFor(n, slug) ? `Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md parts A and J; skill "handover"): give every plan item a "handover": "continuous" (the moment carries on: same place or people; always for the last item, the loop) or "quick" (a jump in place or time, or an action beat the source gives between two scenes), with a one-line "handoverReason". A quick hand-over ends its take: its "transition" line is the motion (background movement only: the camera lifts, drops or travels; dust, leaves, light, water; an object may fly; no faces in focus, no new event, only what the source has, cited) and no bridge is needed. For each quick one also add a storyboard-level "transitions" entry {"after": "<its scene id>", "sec": ${transitionsFor(n, slug).sec ?? 2.5}, "mode": "${transitionsFor(n, slug).mode ?? "pause"}", "motion": "...", "reason": "..."} (no src: the clip is made after gate 2)${(transitionsFor(n, slug).mode ?? "pause") === "over" ? `: "over" plays over the narration's last ${transitionsFor(n, slug).sec ?? 2.5} s of that scene and lands on the next take's first word (no time added; that scene needs at least ${(transitionsFor(n, slug).sec ?? 2.5) + 1} s of words); "pause" stops the narration, only for a breath that earns it (the reversal's last line or before the payoff)` : ", so the length counts the pauses"}. Takes first (owner, 2026-12-24; docs/prd-takes-first-joins.md): at most ${transitionsFor(n, slug).max ?? 4}, only where the story jumps in time or place (fewer is fine, none is fine), never in the first 2 s, never after the last scene, no two alike.` : null,
      locationsFor(n, slug) ? `Location sheets (skill "location"): give every painting set at a recurring place its "location": "<mythology>/<id>" from the location library (node ui/tools/location_library.mjs find <mythology> <words>; close matches count). This niche's recurring places: ${(locationsFor(n, slug).recurring ?? []).join(", ") || "none listed"}. A place the library lacks gets an entry in the storyboard-level "locations": {"make": [{"ref", "name", "description", "basis"}]} (write the object even when the list is empty) only when it is on that list or used by two or more paintings; a one-off place stays as words in "setting". The description is the place in neutral daylight and its normal state, with no people (layout, architecture or land, materials, colours); basis gives the fact-sheet lines or source passages behind it, or "design choice". Keep "setting" for the time, weather and what has happened there.` : null,
    ].filter(Boolean).join(" "),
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
      ...(takesFor(n, slug) ? ["Camera-led takes (owner, 2026-12-16; art/README.md \"Camera-led takes\"): this video's paintings are animated two at a time in one long take, and the camera does the moving. So each brief says (1) the camera move over this painting (push-in, crane, arc, tracking, parallax drift, rack focus; brisk, never sluggish), (2) the world alive (owner, 2026-12-21): the main figure's small movements and feeling (lips as he speaks, a held blade trembles, a tear), the people around reacting, and at least three moving things in the surroundings (smoke, birds, banners, dust, water, cloth in the wind); nobody frozen, no big actions the story lacks, and (3) the hand-over: one continuous camera move that morphs into the next painting through the plan's bridge, never a cut. This replaces the \"living scene\" rule below for this video; the lore, the dead-stay-still and the objects rules still apply."] : []),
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
      // sound effects (owner, 2026-12-21; niche config sfx.auto): the library list only; every sound is our own ElevenLabs generation
      ...py("scripts/sfx/make_sfx.py --list"), ...py("-I scripts/sfx/vary.py *"), "Read(sfx-sources/**)",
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
        "Sound effects (this niche has sfx.auto; owner, 2026-12-21): give every painting and clip scene its sfx cues (skill step 3, \"Sound effects\") from the library, which is all our own ElevenLabs sounds, 4 versions of each (<id>, <id>-2, <id>-3, <id>-4): .venv/Scripts/python.exe scripts/sfx/make_sfx.py --list (one line per sound: bed or one-shot, what it is, and each version's character words). Pick the version whose character fits the scene and never repeat one in a video (.venv/Scripts/python.exe -I scripts/sfx/vary.py <slug>). Never make a sound in code and never fetch recordings. When the story needs a sound the library lacks, use the nearest one and end your summary with a line: NEEDS A SOUND: <id>: <what it is>.",
        ...(niche(n).cfg.sfx.maxPerScene ? [`This niche keeps sounds sparse (config sfx): at most ${niche(n).cfg.sfx.maxPerScene} cue a scene, and none at all is fine; the reversal and loop sounds count towards it (they replace the scene's own sound), and a quick transition's whoosh counts for the scene it follows. In the video's first ${niche(n).cfg.sfx.openingSec} s: nothing, except one one-shot impact when the script's Notes say "Hook type: bodily"; any other cue in scene 1 starts after that. validate-storyboard refuses more. This wins over the skill's "up to 4" and its hook hit.`] : []),
        "The owner tweaks the sounds in the Sounds panel under the Preview card, so no gate waits on them. List each scene's cues in your table.",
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
  // "Something's wrong" on a card (owner, 2026-12-17; docs/prd-in-app-fixes.md): a fix run for one video and one
  // card, its tools and files from fixes.mjs; Studio copies the files first (Undo) and checks the result (afterFix)
  fix: {
    label: "Fix",
    tools: ({ n, slug, fix, pid }) => [...BASE, ...fixTools(fix, n, slug, pid)],
    prompt: ({ n, slug, fix, pid }) => fixPrompt(fix, n, slug, pid),
    extra: ({ fix }) => fixSystem(fix),
    check: () => {},
  },
  // ElevenLabs narration (owner, 2026-12-21; docs/prd-elevenlabs.md): one take of the whole narration, like an art
  // run: Claude starts it and polls; Studio records the result from the run's output; the helper saves and checks it
  narration: {
    label: "Record the narration",
    tools: ({ slug }) => [
      ...BASE, ...ELEVEN("creative_generate_speech"),
      ...both(`node ui/tools/eleven_tool.mjs text ${slug}`), ...both(`node ui/tools/eleven_tool.mjs save-take ${slug} *`),
      ...both("node ui/tools/studio-tool.mjs wait *"),
    ],
    prompt: ({ slug }) => [
      `Record the narration of the video "${slug}" with ElevenLabs: one take of the whole approved narration.`,
      `1. Run node ui/tools/eleven_tool.mjs text ${slug}. It prints the voice_id, model_id and the narration text, exactly, between two lines.`,
      "2. Call mcp__elevenlabs__account_get_usage once. Remaining credits = character_limit minus character_count. If they are fewer than the estimate below, stop and say so.",
      "3. Call mcp__elevenlabs__creative_generate_speech ONCE with: prompt = the printed text exactly (its paragraphs separated by one blank line; nothing added, removed or respelled: no titles, audio tags, stage directions or notes), voice_id and model_id as printed, generations_count 1, no flow_id. Never call it a second time, not even to retry: every call is charged.",
      "4. Poll mcp__elevenlabs__creative_get_flow_run_status with the returned flow_id and session_ids, pausing between calls with node ui/tools/studio-tool.mjs wait <poll_after_seconds>, until all_completed or has_failures is true. Do not copy the links or the word timings anywhere: Studio records them from the result.",
      `5. Run node ui/tools/eleven_tool.mjs save-take ${slug} <the generation id>. It downloads the take, checks every word against the narration and writes the take's .json. If it reports MISMATCH or an error, stop and report it; do not make another take (the owner decides).`,
      "6. Call mcp__elevenlabs__account_get_usage again.",
    ].join("\n"),
    extra: (_c, args) => [
      "This run is not a skill and has no gate: stop when the take is saved (or when a step fails). Never approve anything.",
      `The owner confirmed an estimate of about ${args.estimate} ElevenLabs credits for this run.`,
      "Studio sets the take as this video's narration and measures the length after the run; the owner listens to it on the Scene Planning card.",
      "The Summary line gives the take's file, its length in seconds, the credits it cost (the generation's price) and the check result.",
    ].join("\n"),
    check: ({ n, slug }, args, v) => {
      if (!isEleven(n)) throw new HttpError(409, "This niche's voice is not ElevenLabs (config tts.engine).");
      if (!v.ok.scriptOk) throw new HttpError(409, "Approve the script first (gate 1).");
      if (!exists(sbRel(slug))) throw new HttpError(409, "The storyboard plan comes first: the take reads its scenes.");
      if (storyboardDrift(n, slug)) throw new HttpError(409, "The storyboard's words differ from the approved script: Update the words first.");
      if (args.confirmCredits !== true || !(Number(args.estimate) > 0)) throw new HttpError(409, "Confirm the credit estimate first.");
    },
  },
  // ElevenLabs music (owner, 2026-12-21): two 70 s instrumental takes, each saved and looped at the video's length
  music: {
    label: "Make the music",
    tools: ({ slug }) => [
      ...BASE, ...ELEVEN("creative_generate_in_flow", "creative_get_model_guide"),
      ...both(`node ui/tools/eleven_tool.mjs save-music ${slug} *`), ...both("node ui/tools/studio-tool.mjs wait *"),
    ],
    prompt: ({ n, slug }) => {
      const style = niche(n)?.cfg?.music?.style ?? null;
      const swell = niche(n)?.cfg?.format?.paradox ? swellAt(n, slug) : null;
      return [
        `Make the background music for the video "${slug}" with ElevenLabs Music: two instrumental takes of 70 seconds, from one prompt.`,
        `1. Read the approved script ${scriptRel(n, slug)} (its story, mood and where the reversal and the payoff fall) and niches/${n}/style-sheet.md. Earlier prompts the owner liked are in the .json files of art/videos/*/music/ (read one or two).`,
        `2. Write one prompt (under 900 characters): the instruments and the feel${style ? ` (this niche's music style: ${style})` : ""}, slow and restrained so it sits under a narrator, "instrumental, no vocals", continuous from the first second to the last with no silences, no fade-in and no fade-out, steady loudness, warm low end and a restrained midrange, and a loose arc only (${swell ?? "tension builds through the middle, a restrained peak about two thirds in"}, then it eases back to the opening texture at the opening's level). Never second-by-second cues: the model does not follow them. No artist, film or song names.${swell ? " Nothing that recalls a film or TV-serial theme." : ""}`,
        "3. Call mcp__elevenlabs__account_get_usage once. Remaining credits = character_limit minus character_count; if fewer than the estimate below, stop and say so.",
        "4. Call mcp__elevenlabs__creative_generate_in_flow ONCE: node_type \"music\", model_id \"eleven_music_v2_5\", generations_count 2, model_parameters {\"duration_seconds\": 70, \"instrumental\": true, \"lyrics_type\": \"instrumental\"}, your prompt, no flow_id. Never call it again to retry: every call is charged.",
        "5. Poll mcp__elevenlabs__creative_get_flow_run_status with the flow_id and session_ids, pausing with node ui/tools/studio-tool.mjs wait <poll_after_seconds> between calls, until all_completed or has_failures is true. Do not copy the links anywhere: Studio records them from the result.",
        `6. For each completed generation run node ui/tools/eleven_tool.mjs save-music ${slug} <generation id>. It downloads the take and makes its loop at the video's exact length (the Music card lists it). Report its seam line.`,
        "7. Call mcp__elevenlabs__account_get_usage again.",
      ].join("\n");
    },
    extra: (_c, args) => [
      "This run is not a skill and has no gate: stop when both takes are saved (or when a step fails). Never approve anything and never choose the video's music: the owner picks a loop on the Music card.",
      `The owner confirmed an estimate of about ${args.estimate} ElevenLabs credits for this run.`,
      "The Summary line gives your prompt in one sentence, each take's loop file with its seam report, and the credits spent (the generations' prices).",
    ].join("\n"),
    check: ({ n, slug }, args) => {
      // every niche's music comes from ElevenLabs (owner, 2026-12-23: the code-made score is retired)
      if (!exists(voicedRel(slug))) throw new HttpError(409, "Run voice first: the loop is cut to the voiced video's exact length.");
      if (isEleven(n) && !takeFor(slug).matches) throw new HttpError(409, "Record the narration first (its take must match the storyboard's words).");
      if (args.confirmCredits !== true || !(Number(args.estimate) > 0)) throw new HttpError(409, "Confirm the credit estimate first.");
    },
  },
  publish: {
    label: "Make kit",
    tools: ({ slug }) => {
      const fin = finalFor(slug);
      return [...BASE, "WebFetch", ...files(`${fin.folder}/upload-details.txt`), ...files(`${fin.folder}/comment-options.json`), ...files("FinalCut/README.md"),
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
  let st = STAGES[args.stage];
  if (!st) throw new HttpError(400, `unknown Claude stage: ${args.stage}`);
  if (!getSettings().claudeRuns) throw new HttpError(409, "Claude runs are turned off in Settings.");
  const n = args.niche;
  // wordless reels (niche cinematic; docs/prd-cinematic-niche.md) have their own runs under the same stage names
  const cine = listNiches().includes(n) && isCine(n);
  if (cine) {
    if (!CINE_STAGES.has(args.stage)) throw new HttpError(400, `This step does not exist for a cinematic video: ${args.stage}`);
    st = cineStageFor(n, args.stage, { BASE, files, both, py, OPENART, ELEVEN }) ?? { ...st, extra: (c, a) => `${STAGES.research.extra(c, a)}\n${cineResearchNote}` };
    if (args.stage === "art") st = { ...st, label: args.part === "clips" ? "Make the clips" : args.part === "panel" ? (args.mode === "edit" ? "Edit a scene in code" : "Remake a scene") : "Paint the boards" };
  }
  if (!listNiches().includes(n)) throw new HttpError(400, "unknown niche");
  const slug = assertSlug(args.slug);
  // a fix run is always a fresh run with its own instructions (no saved session)
  // (boards, clips and music of a reel are fresh runs too: the shot sheet and art-notes hold everything they need)
  // (except an edit in code of one picture of the boards: PRD L22)
  const mode = args.stage === "fix" ? "start" : cine && args.stage === "art" && args.part === "panel" && args.mode === "edit" ? "edit" : cine && ["art", "music"].includes(args.stage) ? "fresh" : ["start", "resume", "fresh", "edit", "sheets", "paintings", "paintings-submit", "clips", "clips-submit", "transitions", "transitions-submit"].includes(args.mode) ? args.mode : "start";
  const focused = ["sheets", "paintings", "paintings-submit", "clips", "clips-submit", "transitions", "transitions-submit"].includes(mode);
  const message = typeof args.message === "string" ? args.message.trim().slice(0, 8000) : "";
  if ((mode === "resume" || mode === "edit") && !message) throw new HttpError(400, "Write what should change.");
  // An edit changes only the named images (art only): sheet:<name> or painting:<file>, both must exist.
  let targets = [];
  const codeEdit = mode === "edit" && args.method === "code";
  if (mode === "edit") {
    if (args.stage !== "art") throw new HttpError(400, "Edits are for art only.");
    targets = Array.isArray(args.targets) ? args.targets.map(String).slice(0, 12) : [];
    if (cine) {
      if (!codeEdit || targets.length !== 1 || !/^panel:C\d+$/.test(targets[0])) throw new HttpError(400, "An edit in a reel is one picture of the boards, in code (Remake the scene paints it again).");
      if (!panelOf(slug, targets[0].slice(6))) throw new HttpError(404, `no picture ${targets[0].slice(6)}`);
    } else if (codeEdit && targets.some((t) => !/^(sheet|painting):/.test(t))) throw new HttpError(400, "Edits in code are for scene paintings and character sheets (clips and wardrobe sheets: use Edit with OpenArt).");
    if (!cine) for (const t of targets) {
      const m = t.match(/^(sheet|painting|wardrobe|clip):([\w.-]+)$/);
      if (!m) throw new HttpError(400, `bad edit target: ${t}`);
      if (m[1] === "sheet" && !latestSheet(m[2])) throw new HttpError(404, `no character sheet for ${m[2]}`);
      if (m[1] === "wardrobe" && !latestWardrobe(m[2])) throw new HttpError(404, `no wardrobe sheet for ${m[2]}`);
      if (m[1] === "clip" && !clips(slug).some((c) => c.file === m[2])) throw new HttpError(404, `no clip ${m[2]}`);
      if (m[1] === "painting" && !paintings(slug).some((p) => p.file === m[2])) throw new HttpError(404, `no painting ${m[2]}`);
    }
  }
  const v = ctx.evaluate(n, slug);
  const c = { n, slug, args };
  if (args.stage === "fix") {
    c.fix = fixArgs(args, n, slug);
    c.pid = c.fix.area === "pipeline" ? newProposalId() : null;
  }
  st.check(c, { ...args, mode }, v);
  // Fill must not undo the owner's own picks ("keep" scenes): copy them when the run starts (not when it is
  // queued: the owner may change or keep scenes while it waits), put them back after the run
  const onStart = args.stage === "fill" ? () => {
    const kept = Object.fromEntries((readJsonSafe(sbRel(slug))?.scenes ?? []).filter((s) => s.visual?.keep).map((s) => [s.id, s.visual]));
    atomicWrite(`ui/state/fill-keep/${slug}.json`, JSON.stringify({ at: new Date().toISOString(), scenes: kept }, null, 2) + "\n");
  } : args.stage === "fix" ? (j) => {
    // every file the fix may change is copied first (Undo); a proposal gets its folder
    if (c.pid) mkdirSync(abs(`proposals/${c.pid}/files`), { recursive: true });
    snapshotFix(j, c.fix, fixScope(c.fix, n, slug, c.pid));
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
    const vwToDo = r.videoWardrobe?.toMake.length ?? 0;
    const vlToDo = r.videoLocations?.toMake.length ?? 0; // location sheets (owner, 2026-12-21)
    if (mode === "sheets" && list.length) {
      // the owner picked characters: keep only plan characters that still need a sheet or wardrobe items
      // "sheet:<folder>" / "wardrobe:<folder>"; a bare folder means its sheet plus any wardrobe items the plan lacks
      targets = list.filter((t) => {
        if (t === "wardrobe:video") return vwToDo > 0; // this video's combined wardrobe sheet (owner, 2026-12-19)
        if (t === "locations:video") return vlToDo > 0; // this video's location sheets (owner, 2026-12-21)
        const [kind, folder] = t.includes(":") ? t.split(":") : ["both", t];
        const x = r.figures.find((f) => f.folder === folder);
        return !!x && (kind === "sheet" ? x.canSheet : kind === "wardrobe" ? x.canWardrobe : kind === "both" && (x.canSheet || x.itemsToMake.length > 0));
      });
      if (!targets.length) throw new HttpError(409, "The picked characters already have their sheets (reused); nothing to generate.");
    } else if (mode === "sheets" && !r.sheetsToMake.length && !r.wardrobeSheets.length && !r.itemsToMake.length && !vwToDo && !vlToDo) throw new HttpError(409, "Nothing to generate: every character sheet, wardrobe item and location sheet exists.");
    if (mode === "paintings") {
      // v3.0: the sheets are a pre-step inside gate 2: they must exist, not be approved on their own
      if (r.sheetsToMake.length || r.wardrobeSheets.length || vwToDo || vlToDo) throw new HttpError(409, `Make the character sheets first (${[...r.sheetsToMake, ...r.wardrobeSheets.map((w) => `${w} wardrobe`), ...(vwToDo ? [`this video's wardrobe sheet: ${r.videoWardrobe.toMake.join(", ")}`] : []), ...(vlToDo ? [`location sheets: ${r.videoLocations.toMake.join(", ")}`] : [])].join(", ")}).`);
      targets = list.length ? list.filter((id) => r.paintingsToMake.includes(id)) : r.paintingsToMake;
      if (!targets.length) throw new HttpError(409, "Every planned painting is painted.");
    }
    if (mode === "paintings-submit") {
      // step 2 of 2: only paintings the write step gave a prompt (owner, 2026-12-21)
      const pf = readJsonSafe(PROMPTS_FILE(slug));
      const ready = new Set((pf?.paintings ?? []).filter((p) => !p.hold && typeof p.prompt === "string" && p.prompt.trim()).map((p) => p.id));
      targets = list.filter((id) => r.paintingsToMake.includes(id) && ready.has(id));
      if (!targets.length) throw new HttpError(409, "No written prompts for unpainted paintings: run Generate (it writes the prompts first).");
    }
    if (mode === "clips-submit") {
      // takes, step 2 of 2: only takes the write step gave a prompt (owner, 2026-12-21)
      const tf = readJsonSafe(TAKES_FILE(slug));
      const ready = new Set((tf?.takes ?? []).filter((t) => !t.hold && typeof t.prompt === "string" && t.prompt.trim()).map((t) => t.name));
      // quick transitions made in the same run (PRD part J)
      for (const t of readJsonSafe(TRANSITIONS_FILE(slug))?.transitions ?? []) if (typeof t.prompt === "string" && t.prompt.trim()) ready.add(t.name);
      targets = list.filter((t) => ready.has(t));
      if (!targets.length) throw new HttpError(409, "No written take prompts: run Make clips (it writes the prompts first).");
    }
    if (mode === "transitions-submit") {
      // only transitions with a written prompt and a picked panel
      const tf = readJsonSafe(TRANSITIONS_FILE(slug));
      const ready = (tf?.transitions ?? []).filter((t) => t.panel && typeof t.prompt === "string" && t.prompt.trim()).map((t) => t.name);
      targets = list.length ? list.filter((t) => ready.includes(t)) : ready;
      if (!targets.length) throw new HttpError(409, "Pick a panel for each transition first (Clips card, Quick transitions).");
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
    ...BASE, ...(cine ? [...files(`art/videos/${slug}/edits/**`), ...files(`art/videos/${slug}/art-notes.md`)] : [...files(`art/videos/${slug}/**`), ...files("art/characters/**")]),
    ...py("ui/tools/local_edit.py *"), ...py("ui/tools/contact_sheet.py *"),
  ] : st.tools(c, mode);
  const sys0 = mode !== "start" && mode !== "edit" && !focused && message && !(mode === "resume" && sessionId)
    ? `${system}\nThe owner asked for these changes (apply them in this run):\n${message}` : system;
  const sys = `${sys0}\n${shellList(allowed)}`;
  // AI clips and edits are mostly mechanical (submit, wait, fetch, review): their own model setting, Sonnet by default
  // (an edit in code is precise visual work: tracing outlines on zoomed grids, so it gets the art model)
  const modelKey = c.fix ? FIX_AREAS[c.fix.area].model : codeEdit ? "art" : ELEVEN_STAGES.has(args.stage) ? "audio" : args.stage === "art" && ((mode === "clips" && takesFor(n, slug)) || mode === "transitions") ? "art"
    : args.stage === "art" && (mode === "clips" || mode === "clips-submit" || mode === "edit" || mode === "paintings-submit" || mode === "transitions-submit") ? "artQuick"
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
  const mayRewrite = { research: [dossierRel(n, slug)], draft: [cine ? shotsRel(n, slug) : scriptRel(n, slug), ideaRel(n, slug)], names: [namesRel(n, slug)], storyboard: [sbRel(slug)], sbsync: [sbRel(slug)], labels: [sbRel(slug)], fill: [sbRel(slug)], briefs: [sbRel(slug)], art: [`art/videos/${slug}/art-notes.md`, "art/README.md"],
    publish: finalFor(slug) ? [`${finalFor(slug).folder}/upload-details.txt`, `${finalFor(slug).folder}/comment-options.json`, "FinalCut/README.md"] : [] }[args.stage] ?? [];
  for (const f of mayRewrite) if (exists(f)) backup(f);
  const what = c.fix ? `${c.fix.kind === "check" ? "check" : "fix"}${c.fix.at != null ? ` at ${c.fix.at.toFixed(1)} s` : ""}${c.pid ? ` ${c.pid}` : ""}` : focused ? `${mode === "paintings" ? "write painting prompts" : mode === "paintings-submit" ? "paint from the prompts" : mode === "clips" && takesFor(n, slug) ? "write take prompts" : mode === "clips-submit" ? "make takes from the prompts" : mode === "transitions" ? (transitionsBoardRun(slug, n) ? "make the transitions storyboard" : "plan the quick transitions") : mode === "transitions-submit" ? "make the transition clips" : `generate ${mode}`}${targets.length ? ` (${targets.length})` : ""}` : mode === "edit" ? `${codeEdit ? "edit in code" : "edit"}${targets.length ? ` ${targets.map((t) => t.split(":")[1]).join(", ")}` : ""}` : mode === "resume" && sessionId ? "changes" : mode === "fresh" ? "new run" : "start";
  return {
    cmd: "claude", argv, niche: n, slug, parser: "claude", onStart,
    label: c.fix ? `Claude: Fix (${FIX_AREAS[c.fix.area].label}) ${slug} (${what})` : `Claude: ${st.label} ${slug} (${what})`,
    fix: c.fix ? { area: c.fix.area, kind: c.fix.kind, proposal: c.pid } : null,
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
  assertOpen(n);
  const bl = backlog(n);
  if (!bl.path) throw new HttpError(404, `No backlog for ${n} (ideas/${n}/backlog.md).`);
  const group = String(args.group ?? "");
  if (!bl.groups.includes(group)) throw new HttpError(400, "That backlog group is not in the file (reload the page).");
  const count = Number(args.count ?? 5);
  if (!Number.isInteger(count) || count < 1 || count > 10) throw new HttpError(400, "count: 1 to 10");
  const rel = bl.path;
  const paradox = bl.cards.some((c) => c.epic); // the channel's tables have Epic and Hook type columns
  const guide = exists(`niches/${n}/script-guide.md`) ? `niches/${n}/script-guide.md` : null;
  const prompt = [
    `Get more ideas for the "${n}" niche: add ${count} new idea rows to the end of the table under the heading "${group}" in ${rel}. Change nothing else in the file (no other table, row, heading or note).`,
    `Read first: ${rel} (every row in every table, the "Already on the channel" notes and the "${DISCARDED_HEADING.replace(/^#+\s*/, "")}" list), niches/${n}/niche.md${guide ? `, and section 1 of ${guide} (what makes a topic work)` : ""}.`,
    "Each new idea is a famous story, event or choice from this part of the story whose WHY is a good question, and the answer is a reason the source text itself gives (a character's own words, or the narration). Favour moments most viewers know and few could explain. No duplicates or near-duplicates of any row in any table, any discarded idea, or any video already on the channel.",
    "Check each idea in the local source library before adding it: node scripts/sources/search.mjs \"<words>\" (add --work <id> for the niche's main text, e.g. ramayan-griffith), then node scripts/sources/show.mjs <id> <ref> to read the passage. Use the web only for a part of the text the library does not have, and then name the page in Source. Never invent a ref, quote or reason: if you cannot find the passage, mark the Source \"to locate\" or leave the idea out. A search that finds nothing does not prove the text lacks something.",
    "Row format: the same columns as the table, in the same order. Topic: two or three plain words, unique in the file; Studio turns them into the video's slug (\"Kaikeyi exile\" -> kaikeyi-exile). Myth: as in the other rows. Everyone knows: the famous moment. The reason: the why the text gives (it stays \"to verify\" until the lore dossier checks it). Source to open: the work and refs, ending \"; read\" if you opened the passage with show.mjs, \"; found\" if only search hits, \"; to locate\" otherwise. " + (paradox ? "Epic: ramayana or mahabharata, as in the other rows of this table. Hook idea: a statement (never a question) of 12 words or fewer that names the character and holds the paradox, in *italics*. Hook type: paradox, bodily or family (the script guide says which is which)." : "Hook idea: a \"Why ...?\" question that names the character, 16 words or fewer, in *italics*.") + " Watch out for: other versions to name, sensitivity, or sheet reuse; may be empty. No | characters inside a cell; keep it one valid markdown table.",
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

// ---------- ElevenLabs results seen in a run (owner, 2026-12-21) ----------
const ELEVEN_STAGES = new Set(["narration", "music"]);
/**
 * Keep every finished generation an ElevenLabs status result shows (download links, word timings, price), and the
 * account's remaining credits, so the helper saves from Studio's record and the ledger gets the real price.
 */
function captureEleven(job, c, text) {
  let d;
  try { d = JSON.parse(text.slice(text.indexOf("{"))); } catch { return; }
  if (!d || typeof d !== "object") return;
  if (d.character_limit != null && d.character_count != null) {
    (c.elevenBalances ??= []).push(Number(d.character_limit) - Number(d.character_count));
    return;
  }
  if (!Array.isArray(d.generations)) return;
  const links = new Map((d.generation_links ?? []).map((l) => [l.generation_id, l]));
  const media = new Map((d.media ?? []).map((m) => [m.generation_id, m]));
  const items = (c.eleven ??= {});
  let added = false;
  for (const g of d.generations) {
    if (g?.status !== "completed" || !g.id || items[g.id]) continue;
    const l = links.get(g.id) ?? {}, m = media.get(g.id) ?? {};
    const url = l.download_url ?? m.url ?? g.content_url ?? null;
    if (!url) continue;
    items[g.id] = {
      id: g.id, kind: l.kind ?? m.kind ?? g.modality ?? null, url, fallbackUrl: l.fallback_download_url ?? null,
      model: g.model_id ?? m.model_id ?? null, prompt: g.prompt ?? m.prompt ?? null, duration: g.duration_secs ?? m.duration_secs ?? null,
      credits: g.price?.credits != null ? Math.round(g.price.credits * 10) / 10 : null, priceCents: g.price?.price_cents ?? null,
      voiceId: m.voice?.voice_id ?? null, voiceName: m.voice?.name ?? null, flowId: d.flow_id ?? null,
      words: Array.isArray(m.words) ? m.words.map((w) => ({ text: w.text, type: w.type, start: w.start, end: w.end })) : null,
    };
    added = true;
  }
  if (added) atomicWrite(ELEVEN_STATE(job.id), JSON.stringify({ job: job.id, slug: job.args?.slug ?? null, stage: job.args?.stage, items }, null, 1) + "\n");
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
      // the OpenArt balance is read only from openart_account_get results (a clips run once read the credit ledger,
      // whose ElevenLabs line "credits": 560 was taken for the balance: 5,624 credits recorded for a 340-credit run)
      if (b.type === "tool_use" && /openart_account_get$/.test(b.name)) (c.accountCalls ??= []).push(b.id);
      if (b.type === "tool_use") out.push(`→ ${b.name.replace("mcp__claude_ai_OpenArt__", "OpenArt ")} ${short(JSON.stringify(b.input))}`);
    }
  } else if (m.type === "user") {
    for (const b of m.message?.content ?? []) {
      if (b.type !== "tool_result") continue;
      const text = typeof b.content === "string" ? b.content : (b.content ?? []).map((x) => x.text ?? "").join(" ");
      const bal = text.match(/"credits"\s*:\s*(\d+(?:\.\d+)?)/);
      if (bal && (c.accountCalls ?? []).includes(b.tool_use_id)) c.balances.push(Number(bal[1]));
      if (ELEVEN_STAGES.has(job.args?.stage)) captureEleven(job, c, text);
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
  // ElevenLabs runs: the generations' own prices (Studio's record), for the ledger as kind "elevenlabs"
  if (ELEVEN_STAGES.has(a.stage) && c?.eleven) {
    const gens = Object.values(c.eleven);
    c.elevenCredits = Math.round(gens.reduce((s, g) => s + (g.credits ?? 0), 0));
    c.elevenUsd = Math.round(gens.reduce((s, g) => s + (g.priceCents ?? 0), 0)) / 100;
    if (gens.length) creditNote = `; ${c.elevenCredits} ElevenLabs credits (${gens.length} generation${gens.length === 1 ? "" : "s"})`;
  }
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
  // After a fix run: what it changed, the guards, its escalations (fixes.mjs)
  const fixed = a.stage === "fix" ? afterFix(job) : null;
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
    if (fixed?.changes) {
      const x = fixed.changes;
      event(st, `${fixed.kind === "check" ? "check" : "fix"} ${job.id} (${FIX_AREAS[fixed.area]?.label ?? fixed.area})${fixed.message ? `: "${fixed.message.slice(0, 120)}"` : ""}${x.cause ? `; cause: ${x.cause}` : ""}; changed: ${x.changed.join(", ") || "nothing"}${x.notes.length ? `; Studio: ${x.notes.join("; ")}` : ""}${x.needs.length ? `; needs: ${x.needs.map((n) => n.kind).join(", ")}` : ""}`, "studio");
    }
    if (c?.sessionId && a.stage !== "fix") { st.claude ??= {}; st.claude[a.stage] = c.sessionId; }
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
