#!/usr/bin/env node
// One-time Instagram connection for Studio's Publish step (docs/publishing-automation.md).
//
//   node scripts/publish/instagram_auth.mjs           paste the token from the Meta dashboard (typing is hidden)
//   node scripts/publish/instagram_auth.mjs --check   show which account the saved token posts to (refreshes it if due)
//   node scripts/publish/instagram_auth.mjs --forget  delete the saved token
//
// The token comes from your Meta app: Instagram > API setup with Instagram business login > Generate token. Run this
// in your own terminal and paste it there, never into a chat. Saved in .secrets/instagram-token.json (git ignores
// .secrets/). Nothing is posted here.
import { existsSync, unlinkSync } from "node:fs";
import { TOKEN_FILE, saveToken, accessToken, whoAmI } from "./instagram_lib.mjs";

const die = (e) => { console.log(`ERROR ${e?.message ?? e}`); process.exit(1); };
process.on("uncaughtException", die);
process.on("unhandledRejection", die);

const arg = process.argv[2];
if (arg === "--forget") {
  if (existsSync(TOKEN_FILE)) { unlinkSync(TOKEN_FILE); console.log("OK Saved Instagram token deleted."); }
  else console.log("OK No saved Instagram token.");
  process.exit(0);
}
if (arg === "--check") {
  const t = await accessToken();
  const me = await whoAmI(t.access_token);
  console.log(`OK Connected to Instagram @${me.username} (${me.accountType || "account type unknown"}); token good until ${t.expiresAt?.slice(0, 10) ?? "?"}.`);
  process.exit(0);
}
if (arg) die(`unknown option ${arg}`);

const token = (await hiddenPrompt("Paste the Instagram access token from the Meta dashboard, then press Enter: ")).trim();
if (!/^[A-Za-z0-9._|-]{40,}$/.test(token)) die("that does not look like an access token (copy the whole token, nothing else)");
const me = await whoAmI(token);
if (!/^(BUSINESS|MEDIA_CREATOR|CREATOR)$/i.test(me.accountType)) console.log(`WARN account type is "${me.accountType}"; the API publishes only for Business or Creator accounts.`);
const now = Date.now();
// a dashboard token is long-lived (60 days); it is refreshed by every upload once it is a day old
saveToken({ access_token: token, user_id: me.id, username: me.username, account_type: me.accountType, savedAt: new Date(now).toISOString(), expiresAt: new Date(now + 60 * 86400000).toISOString() });
console.log(`OK Connected to Instagram @${me.username} (${me.accountType}). Token saved in .secrets/instagram-token.json.`);
console.log("Check this is the right account. If not, run with --forget and paste a token for the other one.");

function hiddenPrompt(q) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    stdout.write(q);
    if (!stdin.isTTY) { let s = ""; stdin.setEncoding("utf8"); stdin.on("data", (d) => (s += d)); stdin.on("end", () => resolve(s)); return; }
    let s = "";
    stdin.setRawMode(true); stdin.resume(); stdin.setEncoding("utf8");
    const onData = (ch) => {
      for (const c of ch) {
        if (c === "\r" || c === "\n") { stdin.setRawMode(false); stdin.pause(); stdin.off("data", onData); stdout.write("\n"); return resolve(s); }
        if (c === "\u0003") { stdout.write("\n"); process.exit(130); }
        if (c === "\u007f" || c === "\b") { s = s.slice(0, -1); continue; }
        s += c;
      }
      stdout.write(`\r${q}[${s.length} characters]`);
    };
    stdin.on("data", onData);
  });
}
