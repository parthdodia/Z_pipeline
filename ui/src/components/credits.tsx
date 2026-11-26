// The OpenArt balance as Studio last read it, with when, and a way to check again.
import { post, type Credits } from "../api";
import { useLive } from "../live";

/** "11:38", "yesterday 16:02" or "Nov 21": when the balance was read. */
export function checkedWhen(c: Credits | null | undefined) {
  const iso = c?.checkedAt;
  if (!iso) return c?.date ?? "";
  const d = new Date(iso), now = new Date();
  const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === now.toDateString()) return time;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `yesterday ${time}`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Ask the server to read the balance from OpenArt now (about 10 s; the result arrives live). */
export async function checkCredits(reason?: "art estimate") {
  try { await post("/credits/check", reason ? { reason } : {}); return true; } catch { return false; }
}

/** One line: balance, when it was read, checking / failed, and a Check button. */
export function CreditLine({ c, compact = false }: { c: Credits | null | undefined; compact?: boolean }) {
  const { toast } = useLive();
  const when = checkedWhen(c);
  const title = [
    c?.source ? `${c.source}${c.checkedAt ? ` at ${new Date(c.checkedAt).toLocaleString()}` : ""}` : "",
    c?.error ? `Last check failed: ${c.error}` : "",
  ].filter(Boolean).join("\n");
  return (
    <span className="row small" style={{ gap: 6, display: "inline-flex" }} title={title || undefined}>
      <span>{c?.balance != null ? <><strong>{c.balance.toLocaleString()}</strong> credits</> : "balance unknown"}</span>
      {when && <span className="faint">{compact ? when : `checked ${when}`}</span>}
      {c?.checking && <span className="faint" aria-live="polite">· checking…</span>}
      {!c?.checking && c?.error && <span className="badge fail"title={`Last check failed: ${c.error}`}>check failed</span>}
      <button className="small ghost" disabled={!!c?.checking} aria-label="Check the OpenArt balance now" title="Read the balance from OpenArt now"
        onClick={async (e) => { e.preventDefault(); e.stopPropagation(); if (!(await checkCredits())) toast("Could not start a balance check", "err"); }}>
        ↻
      </button>
    </span>
  );
}
