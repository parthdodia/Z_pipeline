// Credit usage: docs/credits-ledger.json (OpenArt credits and Claude usage), kept up to date from
// Studio runs, reconciled against the last known OpenArt balance.
import { readJsonSafe, atomicWrite, listNiches } from "./files.mjs";
import { getCredits } from "./settings.mjs";

const LEDGER = "docs/credits-ledger.json";
const STAGE_LABEL = { research: "Lore research", draft: "Script drafts", art: "Art runs", storyboard: "Storyboards", sbsync: "Storyboard updates", labels: "Label fixes", fill: "Storyboard fills", briefs: "Clip briefs", publish: "Upload kits", fix: "Fixes", narration: "Narration (ElevenLabs runs)", music: "Music (ElevenLabs runs)" };

function load() {
  return readJsonSafe(LEDGER) ?? { about: "Where credits went (see Studio > Settings > Credit usage).", plans: [], entries: [] };
}
const key = (e) => (e.ref ? `${e.ref}:${e.kind}` : null);

/** Add entries that are not in the ledger yet (matched by Studio job id + kind). */
function add(entries) {
  const l = load();
  const have = new Set(l.entries.map(key).filter(Boolean));
  const fresh = entries.filter((e) => !have.has(key(e)));
  if (!fresh.length) return 0;
  l.entries.push(...fresh);
  l.entries.sort((a, b) => a.date.localeCompare(b.date));
  atomicWrite(LEDGER, JSON.stringify(l, null, 2) + "\n");
  return fresh.length;
}

const plan = (l, date) => [...(l.plans ?? [])].sort((a, b) => b.since.localeCompare(a.since)).find((p) => p.since <= date)?.name ?? null;

/** Ledger entries for one finished Studio Claude job. */
export function entriesForJob(job) {
  const a = job.args ?? {};
  const c = job.claude;
  if (!(job.command === "claude" || job.command === "ideas") || !c || !job.endedAt) return [];
  const l = load();
  const date = job.endedAt.slice(0, 10);
  const base = { date, video: a.slug ?? null, niche: a.niche ?? null, ref: job.id };
  const out = [];
  if (c.costUsd != null) {
    out.push({ ...base, kind: "claude", amount: Math.round(c.costUsd * 100) / 100, category: job.command === "ideas" ? "Backlog ideas" : STAGE_LABEL[a.stage] ?? a.stage,
      what: `${job.label}${c.turns ? `, ${c.turns} turns` : ""}`, source: "Studio Claude run" });
  }
  if (a.stage === "art" && c.creditsSpent) {
    const b = c.balances ?? [];
    out.push({ ...base, kind: "openart", amount: c.creditsSpent, plan: plan(l, date), category: "Art runs",
      what: `${(job.summary ?? "Art run").slice(0, 140)}${b.length >= 2 ? `; balance ${b[0]} -> ${b[b.length - 1]}` : ""}`, source: "Studio art run" });
  }
  // ElevenLabs runs (owner, 2026-12-21): what the generations cost, from their own prices; amount in USD
  if ((a.stage === "narration" || a.stage === "music") && c.elevenCredits) {
    out.push({ ...base, kind: "elevenlabs", amount: c.elevenUsd ?? 0, credits: c.elevenCredits, category: a.stage === "music" ? "Music" : "Narration",
      what: (job.summary ?? job.label ?? "ElevenLabs run").slice(0, 160), source: "Studio ElevenLabs run" });
  }
  return out;
}

/** Claude usage of the automatic OpenArt balance checks: one ledger entry per day, added up. */
export function addCheckCost(usd) {
  if (!(usd > 0)) return;
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const l = load();
  const ref = `balance-checks:${date}`;
  let e = l.entries.find((x) => x.ref === ref && x.kind === "claude");
  if (!e) {
    e = { date, video: null, niche: null, ref, kind: "claude", amount: 0, category: "Balance checks", what: "", source: "Studio OpenArt balance check (Haiku)", checks: 0 };
    l.entries.push(e);
    l.entries.sort((a, b) => a.date.localeCompare(b.date));
  }
  e.checks = (e.checks ?? 0) + 1;
  e.amount = Math.round((e.amount + usd) * 10000) / 10000;
  e.what = `${e.checks} OpenArt balance check${e.checks === 1 ? "" : "s"} (on start, after jobs, on request)`;
  atomicWrite(LEDGER, JSON.stringify(l, null, 2) + "\n");
}

/** Called after every Claude run. */
export function recordJob(job) { return add(entriesForJob(job)); }

/** Bring in Studio Claude runs still listed in ui/state/jobs.json (first use, or anything missed). */
export function importJobs() {
  const jobs = readJsonSafe("ui/state/jobs.json") ?? [];
  return add(jobs.filter((j) => (j.command === "claude" || j.command === "ideas") && (j.state === "ok" || j.state === "failed")).flatMap(entriesForJob));
}

/** Everything the Credit usage tab shows. */
export function usage() {
  importJobs();
  const l = load();
  const balance = getCredits();
  const titles = {};
  for (const n of listNiches()) {
    for (const e of l.entries.filter((x) => x.niche === n && x.video)) {
      if (titles[e.video]) continue;
      const st = readJsonSafe(`ideas/${n}/${e.video}.status.json`);
      titles[e.video] = { slug: e.video, niche: n, title: st?.title ?? e.video };
    }
  }
  // Reconcile OpenArt: what the current plan started with, minus today's balance, vs what is recorded.
  const current = [...(l.plans ?? [])].sort((a, b) => b.since.localeCompare(a.since))[0] ?? null;
  let reconcile = null;
  if (current && balance.balance != null) {
    const usedByBalance = current.credits - balance.balance;
    const recorded = l.entries.filter((e) => e.kind === "openart" && e.plan === current.name).reduce((s, e) => s + e.amount, 0);
    reconcile = { plan: current.name, start: current.credits, since: current.since, balance: balance.balance, balanceDate: balance.date,
      usedByBalance, recorded, unrecorded: usedByBalance - recorded, source: current.source };
  }
  return { about: l.about, plans: l.plans ?? [], entries: l.entries, videos: Object.values(titles), balance, reconcile, ledger: LEDGER };
}

/**
 * v3.0 budget (2026-12-08): OpenArt credits spent on one video so far (the ledger's openart entries for it),
 * against the niche's hard cap format.budgetCredits (1,200). Studio refuses an art run whose estimate would
 * take the video past the cap; the estimate trims first (cheaper paintings, then 9 clips; docs/pipeline-flow.md §3).
 */
export function spentOn(slug) {
  return load().entries.filter((e) => e.kind === "openart" && e.video === slug).reduce((s, e) => s + (Number(e.amount) || 0), 0);
}
/** ElevenLabs credits spent on one video so far (the ledger's elevenlabs entries: Studio runs and what was made in a chat). */
export function elevenSpentOn(slug) {
  return Math.round(load().entries.filter((e) => e.kind === "elevenlabs" && e.video === slug).reduce((s, e) => s + (Number(e.credits) || 0), 0));
}
/** A rap reel's ElevenLabs budget (format.cinematic.rap.elevenBudget); cap null = none, or a video older than the cap. */
export function elevenBudgetFor(slug, B) {
  const exempt = !!B?.exempt?.includes(slug), cap = B && !exempt ? B.credits : null, spent = elevenSpentOn(slug);
  return { spent, cap, left: cap != null ? cap - spent : null, exempt };
}
export function budgetFor(n, slug, cap) {
  const spent = spentOn(slug);
  return { spent, cap: cap ?? null, left: cap != null ? cap - spent : null };
}
