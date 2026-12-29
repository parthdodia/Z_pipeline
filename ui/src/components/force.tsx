/**
 * Force approve (owner, 2026-12-24): the owner's own override on any of the five gates. It approves the gate even
 * where Studio's checks would refuse (check-script errors, the length caps, a stale voice or preview, a missing
 * thumbnail or comment pick). The server marks the approval forced and writes what it overrode into the history.
 * Forcing the script also lets the video run past its length caps.
 */
export function ForceApprove({ gate, what, call, busy, extra }: {
  gate: "script" | "scenes" | "clips" | "preview" | "kit";
  what: string;
  call: (gate: string, body: any, okText?: string) => Promise<boolean>;
  busy: string | null;
  /** one more line for the confirm box (what this gate's force also does) */
  extra?: string;
}) {
  const go = () => {
    const msg = [
      `Force approve ${what}?`,
      "",
      "This approves it even where Studio's checks would refuse it. What it overrides is written in the video's history.",
      ...(extra ? ["", extra] : []),
    ].join("\n");
    if (window.confirm(msg)) call(gate, { action: "approve", force: true }, `${what[0].toUpperCase()}${what.slice(1)} force approved`);
  };
  return (
    <button className="small danger" disabled={!!busy} onClick={go}
      title="Your override: approve this gate even where the checks refuse it (the history records what was overridden)">
      Force approve
    </button>
  );
}
