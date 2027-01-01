// Settings > Niches (owner, 2026-12-26): what each niche is, in its own brief's words, and how Studio goes from facts to
// scenes to a finished video. The steps are built from the niche's config, so they stay true when a setting changes.
import { listNiches, niche, exists, readText } from "./files.mjs";
import { retentionOf } from "../../scripts/lib.mjs";
import { isCinematic } from "../../scripts/cinematic/lib.mjs";
import { slugsIn } from "./board.mjs";
import { loadStatus } from "./status.mjs";

/** The first paragraph(s) under a heading of niche.md, as plain text. */
function under(md, re, most = 1) {
  const lines = md.split(/\r?\n/);
  const i = lines.findIndex((l) => /^##\s/.test(l) && re.test(l));
  if (i < 0) return null;
  const body = [];
  for (const l of lines.slice(i + 1)) { if (/^##?\s/.test(l)) break; body.push(l); }
  return body.join("\n").trim().split(/\n\s*\n/).filter(Boolean).slice(0, most).join("\n\n") || null;
}
const bullets = (text) => (text ?? "").split(/\n(?=\s{0,1}[-*]\s)/).map((x) => x.replace(/^\s*[-*]\s+/, "").replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);

const step = (title, text, who, gate = null) => ({ title, text, who, gate });

function narratedSteps(cfg) {
  const F = cfg.format, R = retentionOf(F), T = F.takes, el = cfg.tts?.engine === "elevenlabs-take";
  const len = R ? `about ${R.targetSec} seconds` : `${F.minSec}-${F.maxSec} seconds`;
  return [
    step("Fact sheet", "Claude reads the primary source in the local library and writes one page: the story in 8-12 short facts, each with its book and verse, what is attested and what is a reconstruction, and one exact quote. A check looks up every quote word for word.", "Claude"),
    step("Script", `Claude tells the story from the fact sheet only (${len}${F.wordsMin ? `, ${F.wordsMin}-${F.wordsMax} words` : ""}). Every sentence is matched to its fact before you see it.`, "Claude", "Gate 1: you approve the script"),
    step("Facts to scenes", `The script is split into scenes, at most ${F.maxPaintings ?? 10} paintings. For each one Claude writes a brief: the most dramatic moment the source gives, who is there, what they wear, the place${F.cameraMoves ? ", the camera move" : ""} and how it hands over to the next. Anything the text does not say is marked as a design choice.`, "Automatic"),
    ...(el ? [step("Narration", `${cfg.tts.voiceName ?? "The ElevenLabs voice"} reads the whole script in one take; every word is checked against it.`, "Your button, ElevenLabs credits")] : []),
    step("Pictures", `Character sheets first, so a face stays the same; then one painting per scene, painted from its brief with those sheets as references. The hard cap is ${F.budgetCredits ?? "no"} OpenArt credits a video.`, "Your button, OpenArt credits", "Gate 2: you approve the paintings"),
    step("Pictures to video", T ? `The paintings become camera moves: one ${T.seconds} second take for every ${T.paintings} paintings, moving from one picture into the next.${F.transitions ? " Short, fast transition clips go between some of them." : ""}` : "Each painting becomes one moving clip.", "Your button, OpenArt credits", "Gate 3: you approve the clips"),
    step("Sound", `${el ? "The recorded take is cut to the scenes" : "The narration is spoken by the Kokoro voice on this computer"}; captions are timed to each word; an ElevenLabs music loop and sound effects from our own library go under it.`, "Automatic, plus your music button"),
    step("Preview and final", "The scenes, voice, captions, music and sounds are put together at full size. After your approval the same cut is rendered as the final.", "Studio, on this computer", "Gate 4: you approve the preview"),
    step("Upload kit", "Titles, descriptions, tags, the first comment and two thumbnails, written from the fact sheet. Nothing is posted until you press Publish.", "Claude", "Gate 5: you approve the kit"),
  ];
}

function rapSteps(cfg) {
  const F = cfg.format, C = F.cinematic, R = C.rap;
  return [
    step("Fact sheet", "The same as every niche: Claude reads the primary source and writes one page of facts, each with its book and verse, and one exact quote that is checked word for word.", "Claude"),
    step("Facts to lyrics and shots", `Instead of a script there is a shot sheet. The story is told in ${R.lines.join("-")} rhyming lines of rap, each tied to its verse, and every line gets its pictures (${R.shots.join("-")} shots). A check refuses a verse that is not in the fact sheet, an ending that is not shown, and clothes or armour that change off screen.`, "Claude", "Gate 1: you approve the lyrics and the shots"),
    step("The rap comes first", "ElevenLabs makes the beat first (an epic war score), then one rap on that beat in an Indian voice; another only when you ask. Studio checks that every line is rapped, offers to make the ending when the last lines are missing, puts four beats of build-up in front, and times every shot to its line. A reel may open with a prologue: one or two sentences spoken by the narrator over a drone and distant drums, with the rap's build-up already running under the last words.", "Your button, ElevenLabs credits"),
    step("Shots to pictures", "Claude paints boards of six panels, one panel for each clip, using the approved character sheets. They play as a slideshow cut to the rap, so the story and the rhythm can be judged before the clips are paid for. This is where to check the hands.", "Your button, OpenArt credits", "Gate 2: you approve the boards and pick the rap"),
    step("Pictures to clips", `Each panel becomes a 5 second clip, at most ${C.maxClips}. Most of each clip is played, at up to ${R.maxSpeed}x. A bad clip is remade alone; one that moves the wrong way is reversed for free. The hard cap is ${F.budgetCredits} OpenArt credits a video.`, "Your button, OpenArt credits", "Gate 3: you approve the clips"),
    step("Cut to the rap", "Studio cuts the shots together on the beat, with sound effects, and the lyrics at the bottom, each word lit as it is rapped (in a chant, on the beat). Full screen, 9:16.", "Studio, on this computer", "Gate 4: you approve the preview"),
    step("Upload kit", "The descriptions tell what happens in the reel, with its names and sources, plus titles, tags, the first comment and two thumbnails. Nothing is posted until you press Publish.", "Claude", "Gate 5: you approve the kit"),
  ];
}

function cinematicSteps(cfg) {
  const F = cfg.format, C = F.cinematic, beat = 60 / C.bpm;
  if (C.track === "rap" && C.rap) return rapSteps(cfg);
  return [
    step("Fact sheet", "The same as every niche: Claude reads the primary source and writes one page of facts, each with its book and verse, and one exact quote that is checked word for word.", "Claude"),
    step("Facts to shots", `Instead of a script there is a shot sheet: ${C.scenes.join("-")} scenes, ${C.shots.join("-")} shots, about ${C.targetSec} seconds. Every shot names the verse it comes from, or says it is a design choice; ${C.cards.join("-")} text cards of ${C.cardWords.join("-")} words carry what the picture can't. It lists what was moved or left out. A check refuses a verse that is not in the fact sheet and a quote that is not exact.`, "Claude", "Gate 1: you approve the shot sheet"),
    step("Music first", `ElevenLabs makes ${C.music.takes === 1 ? "one take" : `${C.music.takes} takes`} of drums (another one only if you ask). Studio measures it and lays it on the reel's shape: hook, build, drop, turn, breath, second build, climax. It says when a take has no real drop or no real quiet part.`, "Your button, ElevenLabs credits"),
    step("Shots to pictures", `Claude paints boards of six panels, one panel for each clip, using the approved character sheets. The panels play as a slideshow cut to the music, so the story and the rhythm can be judged before the clips are paid for.`, "Your button, OpenArt credits", "Gate 2: you approve the boards and pick the music"),
    step("Pictures to clips", `Each panel becomes a 5 second clip, at most ${C.maxClips}, with one action at full speed. Only its moving middle is used; one clip can give two shots. A bad clip is remade alone. The hard cap is ${F.budgetCredits} OpenArt credits a video.`, "Your button, OpenArt credits", "Gate 3: you approve the clips"),
    step("Cut to the beat", `Studio cuts the shots together: every cut lands on a beat (every ${beat} seconds), with whip pans, flashes, wipes, slow motion into a hit, the text cards and sound effects. No narration and no captions.`, "Studio, on this computer", "Gate 4: you approve the preview"),
    step("Upload kit", "The descriptions tell what happens in the reel, with its names and sources, plus titles, tags, the first comment and two thumbnails. Nothing is posted until you press Publish.", "Claude", "Gate 5: you approve the kit"),
  ];
}

export function nicheGuide() {
  return listNiches().map((n) => {
    const { cfg, error, color } = niche(n);
    if (!cfg) return { name: n, color, error, archived: false };
    const md = exists(`niches/${n}/niche.md`) ? readText(`niches/${n}/niche.md`) : "";
    const F = cfg.format, cine = isCinematic(cfg), R = retentionOf(F);
    const slugs = slugsIn(n), st = slugs.map((s) => loadStatus(n, s));
    const el = cfg.tts?.engine === "elevenlabs-take";
    return {
      name: n, color, error: null, archived: !!cfg.archived, cinematic: cine,
      what: under(md, /one-line description/i), audience: bullets(under(md, /audience/i)), pillars: bullets(under(md, /content pillars/i)),
      sources: cfg.accuracy?.acceptableSources ?? null,
      kind: cine ? (F.cinematic.track === "rap" ? "Rap reel" : "Wordless reel cut to music") : F.style === "story" ? "Narrated story" : "Narrated, 10 beats",
      numbers: [
        ["Length", cine ? (F.cinematic.track === "rap" ? `${F.cinematic.rap.lengthSec.join("-")} s` : `about ${F.cinematic.targetSec} s`) : R ? `about ${R.targetSec} s` : `${F.minSec}-${F.maxSec} s`],
        ["Pictures", cine ? `${(F.cinematic.track === "rap" ? F.cinematic.rap : F.cinematic).shots.join("-")} shots from up to ${F.cinematic.maxClips} clips` : `up to ${F.maxPaintings ?? "–"} paintings`],
        ["Voice", cine ? (F.cinematic.track === "rap" ? "a rap, made with ElevenLabs" : "none") : el ? cfg.tts.voiceName ?? "ElevenLabs" : `Kokoro, ${cfg.tts?.voice ?? ""}`],
        ["Credit cap", F.budgetCredits ? `${F.budgetCredits} OpenArt credits a video` : "none"],
        ["Videos", `${slugs.length} (${st.filter((s) => s?.uploaded).length} uploaded)`],
      ],
      steps: cine ? cinematicSteps(cfg) : narratedSteps(cfg),
      files: ["niche.md", "style-sheet.md", "script-guide.md", "config.json"].filter((f) => exists(`niches/${n}/${f}`)).map((f) => `niches/${n}/${f}`),
    };
  });
}
