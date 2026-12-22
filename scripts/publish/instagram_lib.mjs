// Shared bits for the Instagram publish scripts (docs/publishing-automation.md). Instagram API with Instagram Login
// (graph.instagram.com, no Facebook Page). No dependencies: Node's fetch.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const SECRETS = join(ROOT, ".secrets");
export const TOKEN_FILE = join(SECRETS, "instagram-token.json");
export const GRAPH = "https://graph.instagram.com/v27.0";
const DAY = 86400000;

export function readToken() {
  if (!existsSync(TOKEN_FILE)) return null;
  try { return JSON.parse(readFileSync(TOKEN_FILE, "utf8")); } catch { return null; }
}
export function saveToken(t) {
  mkdirSync(SECRETS, { recursive: true });
  writeFileSync(TOKEN_FILE, JSON.stringify(t, null, 2) + "\n", { mode: 0o600 });
}

/** A JSON call; throws with Meta's own message on an error. */
export async function graph(token, method, path, body) {
  const res = await fetch(path.startsWith("http") ? path : `${GRAPH}${path}`, {
    method, headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) {
    const e = j.error ?? {};
    throw new Error(`Instagram API ${res.status}: ${e.error_user_msg ?? e.message ?? res.statusText}${e.code ? ` (code ${e.code}${e.error_subcode ? `/${e.error_subcode}` : ""})` : ""}`);
  }
  return j;
}

/** The account behind a token (the IG user id that publishing uses). */
export async function whoAmI(token) {
  const me = await graph(token, "GET", "/me?fields=user_id,username,account_type");
  return { id: String(me.user_id ?? me.id), username: me.username ?? "", accountType: me.account_type ?? "" };
}

/**
 * The saved long-lived token, refreshed when it is over a day old (a refresh gives another 60 days; Meta refuses
 * a token under 24 hours old or already expired).
 */
export async function accessToken() {
  const t = readToken();
  if (!t?.access_token) throw new Error("Not connected to Instagram. Run: node scripts/publish/instagram_auth.mjs");
  const now = Date.now();
  if (t.expiresAt && Date.parse(t.expiresAt) <= now) throw new Error("The Instagram token has expired. Generate a new one in the Meta dashboard and run node scripts/publish/instagram_auth.mjs again.");
  if (now - Date.parse(t.refreshedAt ?? t.savedAt ?? 0) > DAY) {
    try {
      const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(t.access_token)}`);
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.access_token) {
        t.access_token = j.access_token;
        t.refreshedAt = new Date(now).toISOString();
        t.expiresAt = new Date(now + Number(j.expires_in ?? 60 * 86400) * 1000).toISOString();
        saveToken(t);
      } else console.log(`WARN could not refresh the Instagram token: ${j.error?.message ?? r.status} (using the current one)`);
    } catch (e) { console.log(`WARN could not refresh the Instagram token: ${e.message} (using the current one)`); }
  }
  return t;
}
