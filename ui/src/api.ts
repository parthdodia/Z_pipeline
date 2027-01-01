// Talking to the Studio server.
let token = document.querySelector('meta[name="studio-token"]')?.getAttribute("content") ?? "";
const STALE_TOKEN = "write refused: missing or wrong token";

/** Studio makes a new token each time it starts; a tab opened before that picks up the new one. */
async function refreshToken() {
  const r = await fetch("/api/token", { credentials: "same-origin", cache: "no-store" });
  if (!r.ok) return false;
  const t = (await r.json())?.token;
  if (typeof t !== "string" || !t) return false;
  token = t;
  return true;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

/**
 * Read-only lock for an uploaded video's page: while set, every write from the page is refused here with a message,
 * except the few that belong after an upload (recording results, the upload links, archiving). The page sets it while
 * the video is uploaded and not reopened, and clears it when it closes.
 */
let writeLock: string | null = null;
const AFTER_UPLOAD = /^\/(results|uploaded)\/|^\/gate\/[^/]+\/[^/]+\/archive$|^\/credits\//;
export function setWriteLock(message: string | null) { writeLock = message; }

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown } = {}, retried = false): Promise<T> {
  const method = opts.method ?? (opts.body !== undefined ? "POST" : "GET");
  if (writeLock && method !== "GET" && !AFTER_UPLOAD.test(path)) throw new ApiError(423, writeLock);
  const r = await fetch(`/api${path}`, {
    method,
    credentials: "same-origin",
    headers: method === "GET" ? {} : { "Content-Type": "application/json", "X-Studio-Token": token },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  let data: any = null;
  try { data = await r.json(); } catch { /* empty */ }
  // The server refuses a stale token before doing anything, so one retry with the new token is safe.
  if (r.status === 403 && data?.error === STALE_TOKEN && !retried && await refreshToken()) return api<T>(path, opts, true);
  if (!r.ok) throw new ApiError(r.status, data?.error ?? `${r.status} ${r.statusText}`);
  return data as T;
}

export const post = <T = any>(path: string, body: unknown = {}) => api<T>(path, { method: "POST", body });
/** Send a file as the request body (an image the owner made; owner, 2026-12-21). Same token and lock as api(). */
export async function upload<T = any>(path: string, file: Blob, retried = false): Promise<T> {
  if (writeLock && !AFTER_UPLOAD.test(path)) throw new ApiError(423, writeLock);
  const r = await fetch(`/api${path}`, {
    method: "POST", credentials: "same-origin",
    headers: { "Content-Type": file.type || "application/octet-stream", "X-Studio-Token": token },
    body: file,
  });
  let data: any = null;
  try { data = await r.json(); } catch { /* empty */ }
  if (r.status === 403 && data?.error === STALE_TOKEN && !retried && await refreshToken()) return upload<T>(path, file, true);
  if (!r.ok) throw new ApiError(r.status, data?.error ?? `${r.status} ${r.statusText}`);
  return data as T;
}
export const put = <T = any>(path: string, body: unknown = {}) => api<T>(path, { method: "PUT", body });

/** URL for a project file served by /media (allowed folders only). */
export const media = (p: string | null | undefined, v?: number | null) =>
  p ? `/media/${p.split("/").map(encodeURIComponent).join("/")}${v ? `?v=${Math.round(v)}` : ""}` : "";
/** A small copy of a picture for a grid or a table (ui/server/smallPictures.mjs); zoom always opens media(), the full file. */
export const small = (w: 240 | 720, p: string | null | undefined, v?: number | null) => {
  const u = media(p, v);
  return u && /\.(png|jpe?g|webp)$/i.test(p!) ? `${u}${u.includes("?") ? "&" : "?"}w=${w}` : u;
};

export const fmtSec = (s: number | null | undefined) => (s == null ? "–" : `${s.toFixed(1)} s`);
export const fmtTime = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function lsGet(k: string, d: string) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }
export function lsSet(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }

// ---------- types (the parts the client uses) ----------
export type StageState = "done" | "needs-you" | "todo" | "stale" | "waiting" | "skipped";
export interface Stage { key: string; label: string; column: string; gate?: string; state: StageState; detail: string; stale?: boolean; names?: string[]; notNeeded?: boolean; info?: boolean }
export interface Card {
  slug: string; niche: string; title: string; archived: boolean; color: string; column: string; stages: Stage[];
  next: string; needsYou: number; outOfDate: number; running: boolean; failed: { id: string; label: string; summary: string } | null;
  thumb: string | null; lengthSec: number | null; lengthIsEstimate: boolean;
  ok: Record<string, boolean>;
  budget?: { spent: number; cap: number | null };
  /** the last "Check against today's rules" (docs/prd-in-app-fixes.md) */
  rules?: { at: string | null; errors: number; warns: number; id: string } | null;
  /** made before v3.0: keeps the rules it was made under (owner, 2026-12-08) */
  legacy?: boolean;
}
export interface BacklogCard { line: number; group: string; topic: string; everyoneKnows: string; reason: string; source: string; hook: string; myth: string; watch: string; epic: string; hookType: string; started: string | null; niche?: string }
export interface Job {
  id: string; command: string; args: any; label: string; lane: string; niche: string | null; slug: string | null;
  state: "queued" | "running" | "ok" | "failed" | "cancelled"; createdAt: string; startedAt: string | null; endedAt: string | null;
  exitCode: number | null; progress: { pct: number; what: string } | null; summary: string | null;
  results: { ok: string[]; warn: string[]; error: string[] }; outputs: string[]; dismissed: boolean; cmdline: string;
  claude?: { sessionId: string | null; costUsd: number | null; turns: number | null; denials: string[]; lastText: string; balances: number[]; creditsSpent?: number | null };
}
export interface NeedsItem { niche: string; slug: string; stage: string; gate?: string | null; title: string; detail: string }
/** v3.0: grouped by the five gates (script, scenes, clips, preview, kit), then "other" (out of date). */
export interface NeedsYou { total: number; items: NeedsItem[]; groups?: { key: string; label: string; items: NeedsItem[] }[] }
export type ClaudeStage = "research" | "draft" | "art" | "storyboard" | "labels" | "fill" | "briefs" | "publish" | "fix";
export interface Settings { port: number; sound: boolean; notifications: boolean; claudeRuns: boolean; creditConfirmAbove: number; creditChecks: boolean; models: Record<string, string> }
/** The OpenArt balance: checkedAt is when it was read; checking/error describe the latest check. */
export interface Credits {
  balance: number | null; date: string | null; checkedAt?: string | null; source: string | null; plan?: string | null;
  checking?: boolean; error?: string | null; errorAt?: string | null;
}
export interface Meta {
  /** the one niche new videos go to; the others are older formats (archived) */
  channel: string;
  niches: { name: string; color: string; painted: boolean; archived: boolean }[];
  columns: { key: string; label: string }[];
  stages: { key: string; label: string; column: string; gate?: string }[];
  gates?: { key: string; label: string; stages: string[] }[];
  settings: Settings; credits: Credits;
  needsYou: NeedsYou; running: number;
}
