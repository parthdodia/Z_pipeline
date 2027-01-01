// Settings > Channel (owner, 2026-12-26; one channel since 2027-01-01): what the channel is, with the older formats below it, and how Studio turns its facts into scenes and a video.
// The words come from each niche's niche.md and config.json (ui/server/nicheGuide.mjs), so they stay true to the rules.
import { useState } from "react";
import { useData } from "../live";

export default function NicheGuide() {
  const { data, error } = useData<any>("/niches");
  const [open, setOpen] = useState<string | null>(null);
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const current = data.niches.filter((x: any) => !x.archived), old = data.niches.filter((x: any) => x.archived);
  const n = data.niches.find((x: any) => x.name === open) ?? current[0] ?? data.niches[0];
  if (!n) return <div className="empty">No channel yet.</div>;
  const button = (x: any) => (
    <button key={x.name} role="tab" aria-selected={x === n} className={x === n ? "primary" : ""} onClick={() => setOpen(x.name)}>
      <span aria-hidden style={{ display: "inline-block", width: 10, height: 10, borderRadius: 5, background: x.color, marginRight: 7 }} />{x.name}
    </button>
  );
  return (
    <div className="col" style={{ maxWidth: 940 }}>
      <div className="row" role="tablist" aria-label="Channel">{current.map(button)}</div>
      {old.length > 0 && <details>
        <summary className="small muted">Archived formats ({old.length}): closed to new videos, their videos keep these rules</summary>
        <div className="row" role="tablist" aria-label="Archived formats" style={{ marginTop: 8 }}>{old.map(button)}</div>
      </details>}
      {n.error ? <div className="callout err">{n.error}</div> : (
        <>
          <div className="panel">
            <div className="panel-head"><h3>What it is</h3><span className="badge plain">{n.kind}</span></div>
            <p style={{ fontSize: 15 }}>{n.what}</p>
            <div className="kv">{n.numbers.map(([k, x]: [string, string]) => [<div key={k}>{k}</div>, <div key={`${k}v`}>{x}</div>])}</div>
            <div className="grid2" style={{ marginTop: 12 }}>
              {n.pillars.length > 0 && <div><strong className="small">What it covers</strong><ul className="md small">{n.pillars.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>}
              {n.audience.length > 0 && <div><strong className="small">Who it is for</strong><ul className="md small">{n.audience.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>}
            </div>
            {n.sources && <><strong className="small">Where the facts come from</strong><p className="small muted">{n.sources}</p></>}
          </div>
          <div className="panel">
            <div className="panel-head"><h3>How the facts become a video</h3></div>
            <ol style={{ margin: 0, paddingLeft: 22 }}>
              {n.steps.map((s: any) => (
                <li key={s.title} style={{ padding: "8px 0" }}>
                  <div className="row" style={{ gap: 8 }}><strong>{s.title}</strong><span className="small faint">{s.who}</span>{s.gate && <span className="badge needs">{s.gate}</span>}</div>
                  <div className="small muted" style={{ marginTop: 3, maxWidth: 760 }}>{s.text}</div>
                </li>
              ))}
            </ol>
          </div>
          <p className="small faint">Written from {n.files.map((f: string, i: number) => <span key={f}>{i ? ", " : ""}<code>{f}</code></span>)}. Change those files and this page follows.</p>
        </>
      )}
    </div>
  );
}
