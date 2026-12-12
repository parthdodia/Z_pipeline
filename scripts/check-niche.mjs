// Usage: node scripts/check-niche.mjs <niche-name>
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, loadNiche, readJson, report, seekProblem } from "./lib.mjs";

const name = process.argv[2];
if (!name) { console.error("Usage: node scripts/check-niche.mjs <niche-name>"); process.exit(1); }
const errors = [], warnings = [];
const { cfg, error } = loadNiche(name);
if (error) errors.push(error);
for (const f of ["niche.md", "style-sheet.md"]) {
  const p = join(ROOT, "niches", name, f);
  if (!existsSync(p)) errors.push(`niches/${name}/${f} missing`);
}
if (cfg) {
  if (cfg.name !== name) errors.push(`config.json name "${cfg.name}" does not match folder "${name}"`);
  if (cfg.format.minSec >= cfg.format.maxSec) errors.push("format.minSec must be less than maxSec");
  if (cfg.accuracy.sourcesRequired && !cfg.accuracy.acceptableSources) warnings.push("sourcesRequired is true but acceptableSources is empty");
  // the current intro/outro, and the old ones kept for videos made before the niche dropped them
  for (const [k, b] of [...Object.entries(cfg.bookends ?? {}), ...Object.entries(cfg.legacyBookends ?? {})]) {
    if (!existsSync(join(ROOT, b.file))) errors.push(`bookends.${k}: clip not found at ${b.file}`);
    if (b.video && !existsSync(join(ROOT, b.video))) errors.push(`bookends.${k}: video not found at ${b.video}`);
    else if (b.video) {
      const p = seekProblem(join(ROOT, b.video));
      if (p) errors.push(`bookends.${k}: ${b.video} has ${p}. Fix: node scripts/video/make_seekable.mjs ${b.video}`);
    }
  }
  if (cfg.music) {
    if (!existsSync(join(ROOT, cfg.music.file))) errors.push(`music: file not found at ${cfg.music.file}`);
    if (!cfg.music.license) warnings.push("music: no license note (say where the track comes from)");
  }
}
const pron = join(ROOT, "niches", name, "pronunciations.json");
if (existsSync(pron)) {
  try {
    const w = readJson(pron).words ?? {};
    for (const [k, e] of Object.entries(w))
      if (!["testing", "approved", "as-written"].includes(e?.status) || (!e.say && e.status !== "as-written"))
        errors.push(`pronunciations.json: "${k}" needs a status of testing, approved or as-written, and a "say" unless as-written`);
    const testing = Object.keys(w).filter((k) => w[k].status === "testing");
    if (testing.length) warnings.push(`pronunciations still in testing (not used by the voice): ${testing.join(", ")}`);
  } catch (e) { errors.push(`pronunciations.json is not valid JSON: ${e.message}`); }
}
report(`niche ${name}`, errors, warnings, `niche ${name}`);
