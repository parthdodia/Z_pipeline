/**
 * v3.0 budget bar (2026-12-08): OpenArt credits spent on one video against the niche's hard cap
 * (format.budgetCredits, 1,200), and optionally what a run about to start would add. Over the cap: red, and
 * Studio refuses the run (the estimate trims first: cheaper paintings, then 9 clips, then it asks the owner).
 */
export function BudgetBar({ spent, cap, adding = 0, compact = false, unit = "OpenArt" }: { spent: number; cap: number | null; adding?: number; compact?: boolean; unit?: "OpenArt" | "ElevenLabs" }) {
  if (cap == null) return compact ? null : <span className="small faint">No credit cap set for this niche.</span>;
  const total = spent + adding;
  const over = total > cap;
  const pct = (x: number) => `${Math.min(100, Math.max(0, (x / cap) * 100))}%`;
  const label = `${Math.round(spent)}${adding ? ` + ${Math.round(adding)}` : ""} / ${cap} ${unit} credits${over ? ` (over the cap by ${Math.round(total - cap)})` : ""}`;
  return (
    <div className="col" style={{ gap: 3, minWidth: compact ? 90 : 220 }} title={label}>
      <div role="meter" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={Math.round(total)} aria-label={`${unit} credits spent on this video`}
        style={{ position: "relative", height: compact ? 5 : 8, borderRadius: 4, background: "var(--panel-3)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, width: pct(spent), background: over ? "var(--err)" : "var(--gold)" }} />
        {adding > 0 && <div style={{ position: "absolute", top: 0, bottom: 0, left: pct(spent), width: `calc(${pct(total)} - ${pct(spent)})`, background: over ? "var(--err)" : "var(--gold)", opacity: 0.45 }} />}
      </div>
      {!compact && <span className={`small ${over ? "" : "muted"}`} style={over ? { color: "var(--err)" } : undefined}>{label}</span>}
    </div>
  );
}
