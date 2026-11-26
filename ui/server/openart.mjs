// OpenArt balance checks: a tiny headless `claude -p` run (Haiku) that may call only
// openart_account_get, read-only. Runs when Studio starts, after every job, and on "Check now".
// Checks that pile up are merged into one; only the balance and plan name are kept (never the
// account details the tool also returns).
import { spawn } from "node:child_process";
import { ROOT } from "../../scripts/lib.mjs";
import { broadcast } from "./events.mjs";
import { getSettings, getCredits, setCredits, setCreditCheck } from "./settings.mjs";
import { addCheckCost } from "./credits.mjs";

const TOOL = "mcp__claude_ai_OpenArt__openart_account_get";
const MODEL = "claude-haiku-5-5";
const TIMEOUT_MS = 90_000;
const DEBOUNCE_MS = 3_000;

let running = null;   // the reason of the check in progress
let again = null;     // a reason that arrived while one was running
let timer = null;

const publish = () => broadcast("credits", { credits: getCredits() });

/** Ask for a check soon. Calls within a few seconds of each other become one check. */
export function requestCreditCheck(reason, { now = false, force = false } = {}) {
  if (!getSettings().creditChecks && !force) return false;
  if (running) { again = reason; return true; }
  clearTimeout(timer);
  timer = setTimeout(() => run(reason), now ? 0 : DEBOUNCE_MS);
  return true;
}

function run(reason) {
  timer = null;
  running = reason;
  setCreditCheck({ checking: true, error: null });
  publish();
  const argv = [
    "-p", "Call openart_account_get once. Then reply with only the JSON {\"credits\": <balance>}.",
    "--model", MODEL, "--output-format", "stream-json", "--verbose",
    "--permission-mode", "dontAsk", "--allowedTools", TOOL, "ToolSearch",
  ];
  let child;
  try {
    child = spawn("claude", argv, { cwd: ROOT, shell: false, windowsHide: true, env: { ...process.env, NO_COLOR: "1" } });
  } catch (e) { return done(reason, { error: `could not start claude: ${e.message}` }); }
  child.stdin?.end();
  let buf = "", balance = null, plan = null, cost = null, err = "";
  const kill = setTimeout(() => { err = "timed out"; try { child.kill(); } catch { /* gone */ } }, TIMEOUT_MS);
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buf += chunk;
    const lines = buf.split(/\r?\n/);
    buf = lines.pop();
    for (const line of lines) {
      let m;
      try { m = JSON.parse(line); } catch { continue; }
      if (m.type === "user") {
        for (const b of m.message?.content ?? []) {
          if (b.type !== "tool_result" || b.is_error) continue;
          const text = typeof b.content === "string" ? b.content : (b.content ?? []).map((x) => x.text ?? "").join(" ");
          const c = text.match(/"credits"\s*:\s*(\d+(?:\.\d+)?)/);
          if (c && /"plan"|"uid"/.test(text)) { balance = Number(c[1]); plan = text.match(/"plan"\s*:\s*"([^"]*)"/)?.[1] ?? null; }
        }
      } else if (m.type === "result") {
        cost = m.total_cost_usd ?? null;
        if (m.is_error && !err) err = String(m.result ?? m.subtype ?? "error").slice(0, 200);
      }
    }
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (d) => { if (err.length < 300) err += d; });
  child.on("error", (e) => { err = e.message; });
  child.on("close", () => {
    clearTimeout(kill);
    if (cost != null) { try { addCheckCost(cost); } catch (e) { console.error("balance check cost:", e.message); } }
    if (balance != null) done(reason, { balance, plan });
    else done(reason, { error: err.trim().split("\n")[0]?.slice(0, 200) || "OpenArt did not return a balance (is the OpenArt connector signed in?)" });
  });
}

function done(reason, r) {
  if (r.balance != null) {
    const before = getCredits().balance;
    setCredits(r.balance, `OpenArt account, checked ${reason}`, { plan: r.plan });
    setCreditCheck({ checking: false, error: null });
    if (before != null && before !== r.balance) console.log(`OpenArt balance: ${before} -> ${r.balance} (${reason})`);
  } else {
    setCreditCheck({ checking: false, error: r.error });
    console.error(`OpenArt balance check failed (${reason}): ${r.error}`);
  }
  running = null;
  publish();
  if (again) { const next = again; again = null; requestCreditCheck(next); }
}
