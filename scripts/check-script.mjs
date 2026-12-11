// Usage: node scripts/check-script.mjs ideas/<niche>/<slug>.script.md
//
// Two script formats (owner, 2026-12-08: v3.0 is for new videos; old videos keep the rules they were made under):
// - pre-v3.0 scripts have hook options (## Hooks / ## Chosen hook, and ## Endings in niches with ending shapes):
//   checked by check-script-v2.mjs, the checker as it was before the revamp, unchanged.
// - v3.0 scripts (the 10-beat format: ## Titles, ## Narration in beats, ## Quote): checked by check-script-v3.mjs.
// Exit 1 on errors.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { parseScript, isLegacyScript } from "./lib.mjs";

const file = process.argv[2];
if (!file || !existsSync(resolve(file))) { console.error("Usage: node scripts/check-script.mjs <ideas/<niche>/<slug>.script.md>"); process.exit(1); }

await import(isLegacyScript(parseScript(resolve(file))) ? "./check-script-v2.mjs" : "./check-script-v3.mjs");
