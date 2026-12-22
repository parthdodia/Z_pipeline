// Shared bits for the YouTube publish scripts (docs/publishing-automation.md). No dependencies: Node's fetch.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const SECRETS = join(ROOT, ".secrets");
export const CLIENT_FILE = join(SECRETS, "youtube-client.json");
export const TOKEN_FILE = join(SECRETS, "youtube-token.json");
// least privilege: upload, and read our own channel and videos (to name the channel and check an upload)
export const SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"];

export function readClient() {
  if (!existsSync(CLIENT_FILE)) throw new Error("No .secrets/youtube-client.json. Download the Desktop-app OAuth client from your Google Cloud project into it (docs/publishing-automation.md).");
  const j = JSON.parse(readFileSync(CLIENT_FILE, "utf8"));
  const c = j.installed ?? j.web ?? j;
  if (!c.client_id) throw new Error(".secrets/youtube-client.json has no client_id (download the OAuth client JSON, type Desktop app)");
  return c;
}

export function readToken() {
  if (!existsSync(TOKEN_FILE)) return null;
  try { return JSON.parse(readFileSync(TOKEN_FILE, "utf8")); } catch { return null; }
}

export function saveToken(t) {
  mkdirSync(SECRETS, { recursive: true });
  writeFileSync(TOKEN_FILE, JSON.stringify(t, null, 2) + "\n", { mode: 0o600 });
}

/** A fresh access token from the saved refresh token. */
export async function accessToken() {
  const saved = readToken();
  if (!saved?.refresh_token) throw new Error("Not connected to YouTube. Run: node scripts/publish/youtube_auth.mjs");
  const c = readClient();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: c.client_id, client_secret: c.client_secret ?? "", refresh_token: saved.refresh_token, grant_type: "refresh_token" }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (j.error === "invalid_grant") throw new Error("The YouTube sign-in has expired or was removed. Run node scripts/publish/youtube_auth.mjs again (a Google Cloud app left in Testing expires sign-ins after 7 days).");
    throw new Error(`token refresh failed: ${j.error_description ?? j.error ?? res.status}`);
  }
  return { token: j.access_token, saved };
}

/** A JSON API call; throws with Google's own message on an error. */
export async function api(token, method, url, body) {
  const res = await fetch(url, {
    method, headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json; charset=UTF-8" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`YouTube API ${res.status}: ${j.error?.message ?? res.statusText}`);
  return j;
}
