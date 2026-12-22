#!/usr/bin/env node
// One-time YouTube sign-in for Studio's Publish step (docs/publishing-automation.md).
//
//   node scripts/publish/youtube_auth.mjs           sign in (opens the browser), save the token
//   node scripts/publish/youtube_auth.mjs --check   show which channel the saved token uploads to
//   node scripts/publish/youtube_auth.mjs --forget  delete the saved token (Google keeps the grant until you
//                                                   remove it at myaccount.google.com > Security > Third-party access)
//
// Needs .secrets/youtube-client.json: the "Desktop app" OAuth client downloaded from your own Google Cloud
// project (docs/publishing-automation.md, "One-time setup"). Writes .secrets/youtube-token.json (refresh token
// and the channel it belongs to). Both stay in .secrets/, which git ignores. Nothing is uploaded here.
import { createServer } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync, unlinkSync } from "node:fs";
import { TOKEN_FILE, SCOPES, readClient, saveToken, accessToken, api } from "./youtube_lib.mjs";

// a clean one-line error for Studio's job log instead of a stack trace
const die = (e) => { console.log(`ERROR ${e?.message ?? e}`); process.exit(1); };
process.on("uncaughtException", die);
process.on("unhandledRejection", die);

const arg = process.argv[2];

if (arg === "--forget") {
  if (existsSync(TOKEN_FILE)) { unlinkSync(TOKEN_FILE); console.log("OK Saved YouTube token deleted."); }
  else console.log("OK No saved YouTube token.");
  process.exit(0);
}

if (arg === "--check") {
  const { token } = await accessToken();
  const ch = await channel(token);
  console.log(`OK Connected to YouTube channel "${ch.title}" (${ch.id}).`);
  process.exit(0);
}

if (arg) { console.error(`ERROR unknown option ${arg}`); process.exit(2); }

const client = readClient();
const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const state = randomBytes(16).toString("hex");

// loopback redirect on 127.0.0.1 and a free port (Google's flow for desktop apps)
const server = createServer();
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const redirect = `http://127.0.0.1:${server.address().port}`;
const url = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
  client_id: client.client_id, redirect_uri: redirect, response_type: "code", scope: SCOPES.join(" "),
  access_type: "offline", prompt: "consent", code_challenge: challenge, code_challenge_method: "S256", state,
});

console.log("Opening the Google sign-in page. Sign in with the account that owns your channel (your personal one).");
console.log(`If the browser does not open, paste this into it:\n${url}\n`);
spawn("cmd", ["/c", "start", "", url.replace(/&/g, "^&")], { stdio: "ignore", detached: true }).unref();

const code = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("no answer from the browser in 5 minutes")), 5 * 60 * 1000);
  server.on("request", (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    if (!q.has("code") && !q.has("error")) { res.writeHead(404); return res.end(); }
    const ok = q.get("state") === state && q.get("code");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(ok ? "<p>Signed in. You can close this tab and go back to the terminal.</p>" : "<p>Sign-in failed. See the terminal.</p>");
    clearTimeout(timer);
    if (q.get("state") !== state) reject(new Error("the answer did not match this sign-in (state)"));
    else if (!ok) reject(new Error(`Google said: ${q.get("error")}`));
    else resolve(q.get("code"));
  });
}).finally(() => server.close());

const res = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ code, client_id: client.client_id, client_secret: client.client_secret ?? "", redirect_uri: redirect, grant_type: "authorization_code", code_verifier: verifier }),
});
const tok = await res.json();
if (!res.ok || !tok.refresh_token) { console.error(`ERROR token exchange failed: ${tok.error_description ?? tok.error ?? res.status}`); process.exit(1); }

const granted = String(tok.scope ?? "").split(" ");
const missing = SCOPES.filter((s) => !granted.includes(s));
if (missing.length) { console.error(`ERROR these permissions were not granted: ${missing.join(", ")}. Run again and tick every box.`); process.exit(1); }

const ch = await channel(tok.access_token);
saveToken({ refresh_token: tok.refresh_token, scope: tok.scope, channel: ch, savedAt: new Date().toISOString() });
console.log(`OK Connected to YouTube channel "${ch.title}" (${ch.id}). Token saved in ${TOKEN_FILE.replace(/\\/g, "/").split("/").slice(-2).join("/")}.`);
console.log("Check this is the right channel. If not, run with --forget and sign in again with the other account.");

async function channel(token) {
  const r = await api(token, "GET", "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true");
  const c = r.items?.[0];
  if (!c) throw new Error("this Google account has no YouTube channel");
  return { id: c.id, title: c.snippet?.title ?? "" };
}

