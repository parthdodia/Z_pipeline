// ui/state/settings.json and ui/state/credits.json
import { readJsonSafe, atomicWrite } from "./files.mjs";
import { HttpError } from "./security.mjs";

/** Models a Studio Claude run may use (claude --model). See docs/pipeline-flow.md, "Which Claude model where". */
export const MODELS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-haiku-5-5"];
/** Opus where judgement matters (facts, art prompts that spend credits); Sonnet for the mechanical stages. */
export const DEFAULT_MODELS = { research: "claude-opus-5-5", draftLore: "claude-sonnet-5-5", draft: "claude-opus-5-5", names: "claude-sonnet-5-5", art: "claude-opus-5-5", storyboard: "claude-sonnet-5-5", fill: "claude-sonnet-5-5", briefs: "claude-sonnet-5-5", artQuick: "claude-sonnet-5-5", audio: "claude-sonnet-5-5", publish: "claude-sonnet-5-5", ideas: "claude-sonnet-5-5",
  // fix runs (docs/prd-in-app-fixes.md): Sonnet for text fixes, Opus where it must look at pictures, and for pipeline proposals
  fix: "claude-sonnet-5-5", fixVisual: "claude-opus-5-5", pipeline: "claude-opus-5-5" };
const DEFAULTS = { port: 4000, sound: true, notifications: true, claudeRuns: true, creditConfirmAbove: 0, creditChecks: true, models: DEFAULT_MODELS };

export const getSettings = () => {
  const s = { ...DEFAULTS, ...(readJsonSafe("ui/state/settings.json") ?? {}) };
  // Only known stages, and only models from MODELS: a stale or hand-edited entry falls back to the default.
  const stored = s.models && typeof s.models === "object" ? s.models : {};
  const models = Object.fromEntries(Object.entries(DEFAULT_MODELS).map(([stage, def]) =>
    [stage, Object.hasOwn(stored, stage) && MODELS.includes(stored[stage]) ? stored[stage] : def]));
  return { ...s, models };
};

export function saveSettings(body) {
  const s = getSettings();
  if ("port" in body) {
    const p = Number(body.port);
    if (!Number.isInteger(p) || p < 1024 || p > 65535) throw new HttpError(400, "port 1024-65535");
    s.port = p;
  }
  for (const k of ["sound", "notifications", "claudeRuns", "creditChecks"]) if (k in body) s[k] = !!body[k];
  if ("creditConfirmAbove" in body) {
    const n = Number(body.creditConfirmAbove);
    if (!Number.isFinite(n) || n < 0) throw new HttpError(400, "credit threshold must be 0 or more");
    s.creditConfirmAbove = n;
  }
  if (body.models && typeof body.models === "object") {
    for (const [stage, m] of Object.entries(body.models)) {
      if (!Object.hasOwn(DEFAULT_MODELS, stage)) throw new HttpError(400, `unknown stage: ${stage}`);
      if (!MODELS.includes(m)) throw new HttpError(400, `model must be one of ${MODELS.join(", ")}`);
      s.models[stage] = m;
    }
  }
  atomicWrite("ui/state/settings.json", JSON.stringify(s, null, 2) + "\n");
  return s;
}

const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Store the OpenArt balance. `checkedAt` is the exact time it was read (the top bar shows it). */
export function setCredits(balance, source, { plan = null } = {}) {
  const prev = readJsonSafe("ui/state/credits.json") ?? {};
  const c = { balance, date: localDate(), checkedAt: new Date().toISOString(), source, plan: plan ?? prev.plan ?? null };
  atomicWrite("ui/state/credits.json", JSON.stringify(c, null, 2) + "\n");
  return c;
}

// Whether a balance check is going, and why the last one failed (memory only; a restart checks again).
let check = { checking: false, error: null, errorAt: null };
export function setCreditCheck(s) { check = { ...check, ...s, errorAt: s.error ? new Date().toISOString() : s.error === null ? null : check.errorAt }; }

export const getCredits = () => ({
  balance: null, date: null, checkedAt: null, source: null, plan: null,
  ...(readJsonSafe("ui/state/credits.json") ?? {}),
  ...check,
});

/** The owner types the balance (when the automatic check cannot reach OpenArt). */
export function saveCredits(body) {
  const n = Number(body?.balance);
  if (!Number.isFinite(n) || n < 0) throw new HttpError(400, "balance must be a number");
  return setCredits(n, "entered by owner");
}
