// Usage: node scripts/cinematic/check-shots.mjs ideas/<niche>/<slug>.shots.json
// Checks a cinematic shot sheet: lyrics or beats, counts, verses, cards, cuts and cost (docs/prd-cinematic-niche.md).
import { existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import { ROOT, loadNiche, readJson, report } from "../lib.mjs";
import { isCinematic, shotProblems } from "./lib.mjs";

const file = process.argv[2];
const m = file && relative(ROOT, resolve(ROOT, file)).replace(/\\/g, "/").match(/^ideas\/([a-z0-9_-]+)\/([a-z0-9-]+)\.shots\.json$/);
if (!m) { console.error("Usage: node scripts/cinematic/check-shots.mjs ideas/<niche>/<slug>.shots.json"); process.exit(1); }
const [rel, n, slug] = m;
const label = `${n}/${slug}`;
if (!existsSync(resolve(ROOT, rel))) report(label, [`${rel} not found`], [], label);
const { cfg, error } = loadNiche(n);
if (error) report(label, [error], [], label);
if (!isCinematic(cfg)) report(label, [`niche ${n} is not cinematic (format.style)`], [], label);
let doc;
try { doc = readJson(resolve(ROOT, rel)); } catch (e) { report(label, [`not valid JSON: ${e.message}`], [], label); }
const r = shotProblems(doc, cfg, { dossierPath: resolve(ROOT, `ideas/${n}/${slug}.sources.md`) });
const i = r.info;
if (i) console.log(`${i.seconds} s, ${i.scenes} scenes, ${i.shots} shots, ${i.clips} clips, ${i.lines ? `${i.lines} lines` : `${i.cards} cards`}, ${i.showy} showy transitions; about ${i.cost.total} credits`);
report(label, r.errors, r.warnings, `${label}: shot sheet`);
