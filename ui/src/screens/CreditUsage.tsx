// Settings > Credit usage: where OpenArt credits and Claude usage went, per lore video.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useData, useLive } from "../live";
import { CreditLine } from "../components/credits";
import type { Credits } from "../api";

interface Entry {
  date: string; kind: "openart" | "claude" | "elevenlabs"; amount: number; credits?: number; plan?: string | null; video: string | null; niche?: string | null;
  experiment?: string; category: string; what: string; source: string; ref?: string;
}
interface Usage {
  about: string; entries: Entry[]; videos: { slug: string; niche: string; title: string }[];
  balance: Credits;
  reconcile: { plan: string; start: number; since: string; balance: number; balanceDate: string | null; usedByBalance: number; recorded: number; unrecorded: number; source: string } | null;
  ledger: string;
}

const fmtCredits = (n: number) => `${n.toLocaleString()} credits`;
const fmtUsd = (n: number) => `$${n.toFixed(2)}`;

/** Horizontal bars, one series: label, bar from the baseline, value at the bar's end, hover details. */
function Bars({ rows, unit, title }: { rows: { label: string; value: number; note?: string }[]; unit: (n: number) => string; title: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = rows.reduce((s, r) => s + r.value, 0);
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  if (!rows.length) return <div className="empty">Nothing recorded.</div>;
  return (
    <div className="bars" role="img" aria-label={`${title}: ${rows.map((r) => `${r.label} ${unit(r.value)}`).join(", ")}`}>
      {rows.map((r, i) => (
        <div key={r.label} className={`bar-row ${hover === i ? "on" : ""}`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
          <span className="bar-label" title={r.label}>{r.label}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `max(3px, calc((100% - 96px) * ${r.value / max}))` }} />
            <span className="bar-value">{unit(r.value)}</span>
          </span>
          {hover === i && (
            <span className="bar-tip" role="tooltip">
              <strong>{r.label}</strong><br />
              {unit(r.value)} · {total ? Math.round((r.value / total) * 100) : 0}% of this view{r.note ? <><br /><span className="muted">{r.note}</span></> : null}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function group(entries: Entry[], by: (e: Entry) => string, note?: (es: Entry[]) => string) {
  const m = new Map<string, Entry[]>();
  for (const e of entries) m.set(by(e), [...(m.get(by(e)) ?? []), e]);
  return [...m.entries()].map(([label, es]) => ({ label, value: Math.round(es.reduce((s, e) => s + e.amount, 0) * 100) / 100, note: note?.(es) }))
    .sort((a, b) => b.value - a.value);
}

export default function CreditUsage() {
  const { meta } = useLive();
  // Refetch (and so re-reconcile) whenever a balance check lands.
  const { data, error } = useData<Usage>("/credits", [meta?.credits.checkedAt, meta?.credits.balance]);
  const [show, setShow] = useState("all");
  const titleOf = useMemo(() => Object.fromEntries((data?.videos ?? []).map((v) => [v.slug, v.title])), [data]);
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;

  const forOf = (e: Entry) => (e.video ? titleOf[e.video] ?? e.video : e.experiment ? `Test: ${e.experiment}` : "Other");
  const sel = data.entries.filter((e) => show === "all" ? true : show === "experiments" ? !e.video : e.video === show);
  const art = sel.filter((e) => e.kind === "openart");
  const ai = sel.filter((e) => e.kind === "claude");
  const artTotal = art.reduce((s, e) => s + e.amount, 0);
  const aiTotal = ai.reduce((s, e) => s + e.amount, 0);
  const allArt = data.entries.filter((e) => e.kind === "openart").reduce((s, e) => s + e.amount, 0);
  const isOld = (x: string) => !!meta && x !== meta.channel;
  const groups = [{ label: "The Epic Paradox", videos: data.videos.filter((v) => !isOld(v.niche)) }, { label: "Older formats", videos: data.videos.filter((v) => isOld(v.niche)) }].filter((g) => g.videos.length);
  const r = data.reconcile;
  const artRows = show === "all"
    ? group(art, forOf, (es) => [...new Set(es.map((e) => e.category))].join(", "))
    : group(art, (e) => (show === "experiments" ? `${e.experiment}: ${e.category}` : e.category), (es) => `${es.length} entr${es.length === 1 ? "y" : "ies"}`);
  const aiRows = show === "all" ? group(ai, forOf) : group(ai, (e) => e.category, (es) => `${es.length} run${es.length === 1 ? "" : "s"}`);

  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row">
        <label className="field">Show
          <select value={show} onChange={(e) => setShow(e.target.value)} aria-label="Which lore">
            <option value="all">All videos and tests</option>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.videos.map((v) => <option key={v.slug} value={v.slug}>{v.title}</option>)}
              </optgroup>
            ))}
            <option value="experiments">Tests and experiments (not a video)</option>
          </select>
        </label>
        {show !== "all" && show !== "experiments" && <Link className="small" to={`/video/${data.videos.find((v) => v.slug === show)?.niche}/${show}`} style={{ alignSelf: "flex-end" }}>Open this video →</Link>}
      </div>

      <div className="tiles">
        <div className="tile">
          <div className="tile-label">OpenArt credits used</div>
          <div className="tile-value">{artTotal.toLocaleString()}</div>
          <div className="small muted">{show === "all" ? "everything recorded, Free and Starter plans" : `${allArt ? Math.round((artTotal / allArt) * 100) : 0}% of all recorded OpenArt spend`}</div>
        </div>
        <div className="tile">
          <div className="tile-label">OpenArt balance</div>
          <div className="tile-value">{data.balance.balance != null ? data.balance.balance.toLocaleString() : "?"}</div>
          <div className="small muted"><CreditLine c={meta?.credits ?? data.balance} />{r ? <div>{r.plan} plan: {r.start.toLocaleString()} from {r.since}</div> : null}</div>
        </div>
        <div className="tile">
          <div className="tile-label">Claude usage (Studio runs)</div>
          <div className="tile-value">{fmtUsd(aiTotal)}</div>
          <div className="small muted">{ai.length} run{ai.length === 1 ? "" : "s"} · API-equivalent cost Claude Code reports; chat sessions not counted</div>
        </div>
      </div>

      {show === "all" && r && (
        <div className={`callout ${r.unrecorded === 0 ? "ok" : "gold"} small`}>
          {r.plan} plan: {r.start.toLocaleString()} − balance {r.balance.toLocaleString()} = <strong>{r.usedByBalance.toLocaleString()} used</strong>.
          Recorded here: {r.recorded.toLocaleString()}.{" "}
          {r.unrecorded === 0 ? "Everything is accounted for." : r.unrecorded > 0
            ? <><strong>{r.unrecorded} credits</strong> have no record (spent outside Studio and not written in any notes).</>
            : <>The record is {-r.unrecorded} credits above what the balance shows (a top-up or a mistyped entry?).</>}
        </div>
      )}

      <div className="grid2">
        <div className="panel">
          <div className="panel-head"><h3>OpenArt credits {show === "all" ? "by video and test" : "by kind of art"}</h3><span className="small muted">{fmtCredits(artTotal)}</span></div>
          <Bars rows={artRows} unit={fmtCredits} title="OpenArt credits" />
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Claude usage {show === "all" ? "by video" : "by stage"}</h3><span className="small muted">{fmtUsd(aiTotal)}</span></div>
          <Bars rows={aiRows} unit={fmtUsd} title="Claude usage" />
        </div>
      </div>

      <div className="panel" style={{ overflowX: "auto" }}>
        <div className="panel-head"><h3>Entries</h3><span className="small muted">{sel.length} · from <code>{data.ledger}</code></span></div>
        <table className="t">
          <thead><tr><th>Date</th><th>For</th><th>Kind</th><th>What</th><th style={{ textAlign: "right" }}>Amount</th><th>Source</th></tr></thead>
          <tbody>
            {[...sel].sort((a, b) => b.date.localeCompare(a.date)).map((e, i) => (
              <tr key={(e.ref ?? "") + e.kind + i}>
                <td className="nowrap small">{e.date}</td>
                <td className="small">{forOf(e)}</td>
                <td className="small"><span className={`badge ${e.kind === "openart" ? "plain" : e.kind === "elevenlabs" ? "ok" : "run"}`}>{e.kind === "openart" ? "OpenArt" : e.kind === "elevenlabs" ? "ElevenLabs" : "Claude"}</span> {e.category}</td>
                <td className="small" style={{ maxWidth: 420 }}>{e.what}</td>
                <td className="small nowrap" style={{ textAlign: "right" }}>{e.kind === "openart" ? fmtCredits(e.amount) : e.kind === "elevenlabs" ? `${(e.credits ?? 0).toLocaleString()} cr · ${fmtUsd(e.amount)}` : fmtUsd(e.amount)}</td>
                <td className="small faint">{e.source}{e.plan ? ` · ${e.plan}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small faint">{data.about}</p>
    </div>
  );
}
