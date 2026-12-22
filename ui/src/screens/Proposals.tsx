// Pipeline proposals (docs/prd-in-app-fixes.md): a fix run found the cause in the pipeline's code and wrote new copies
// of the files it would change. The owner reads the change and applies or discards it; Apply checks the code and puts
// the old files back if a check fails.
import { useState } from "react";
import { Link } from "react-router-dom";
import { fmtTime } from "../api";
import { useData, useLive } from "../live";
import { JobInline, Markdown } from "../components/ui";

interface Proposal {
  id: string; title: string; md: string | null; files: string[]; state: "open" | "incomplete" | "applied" | "failed" | "discarded" | "reverted";
  created: string | null; appliedAt?: string; fails?: string[]; diff: string | null;
}
const STATE: Record<Proposal["state"], string> = { open: "waiting for you", incomplete: "being written", applied: "applied", failed: "checks failed: old files back", discarded: "discarded", reverted: "reverted" };

export default function Proposals() {
  const { run, jobs } = useLive();
  const { data, error } = useData<{ proposals: Proposal[] }>("/proposals");
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState<"open" | "all">("open");
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const list = data.proposals.filter((p) => shown === "all" || ["open", "incomplete", "failed"].includes(p.state));
  const jobFor = (id: string) => Object.values(jobs).filter((j) => j.command === "proposal" && j.args?.id === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="panel">
        <div className="panel-head">
          <h2 style={{ margin: 0 }}>Pipeline proposals</h2>
          <span className="small muted">changes to the pipeline's code that a fix run found it needs; nothing changes until you press Apply</span>
          <span className="right row small">
            <button className={`small ${shown === "open" ? "primary" : ""}`} onClick={() => setShown("open")}>Waiting</button>
            <button className={`small ${shown === "all" ? "primary" : ""}`} onClick={() => setShown("all")}>All</button>
          </span>
        </div>
        <p className="small muted">A proposal comes from a card's "Something's wrong" box when the cause is in the code (the renderer, a script, Studio). Apply puts the new files in place and checks them (syntax, typecheck); if a check fails, the old files go straight back. Revert puts back the files an applied proposal replaced. After a change to Studio's server, close Studio and start it again.</p>
      </div>
      {!list.length && <div className="empty">{shown === "open" ? "No proposals waiting." : "No proposals yet."}</div>}
      {list.map((p) => {
        const j = jobFor(p.id);
        const busy = !!j && (j.state === "running" || j.state === "queued");
        return (
          <div key={p.id} className="panel">
            <div className="panel-head">
              <h3 style={{ cursor: "pointer" }} onClick={() => setOpen(open === p.id ? null : p.id)}>{p.title}</h3>
              <span className={`badge ${p.state === "applied" ? "ok" : p.state === "failed" ? "fail" : "plain"}`}>{STATE[p.state]}</span>
              <span className="small faint">{p.id}{p.created ? ` · ${fmtTime(p.created)}` : ""}</span>
              <span className="right row">
                {["open", "failed"].includes(p.state) && <button className="primary" disabled={busy || !p.md || !p.files.length} onClick={() => run("proposal", { action: "apply", id: p.id })}>Apply</button>}
                {["open", "failed", "incomplete"].includes(p.state) && <button disabled={busy} onClick={() => run("proposal", { action: "discard", id: p.id })}>Discard</button>}
                {p.state === "applied" && <button disabled={busy} onClick={() => run("proposal", { action: "revert", id: p.id })}>Revert</button>}
              </span>
            </div>
            <div className="small muted">Files: {p.files.length ? p.files.map((f) => <code key={f} style={{ marginRight: 6 }}>{f}</code>) : "none yet"}</div>
            {p.fails?.length ? <div className="callout err small">Failed checks: {p.fails.join("; ")}</div> : null}
            {j && <div style={{ marginTop: 8 }}><JobInline id={j.id} /></div>}
            {(open === p.id || (p.state === "open" && list.length === 1)) && (
              <div className="col" style={{ marginTop: 10, gap: 10 }}>
                {p.md ? <Markdown text={p.md} /> : <div className="empty">The run has not written proposal.md yet.</div>}
                {p.diff && <pre className="joblog" style={{ maxHeight: 520, whiteSpace: "pre" }}>{p.diff}</pre>}
              </div>
            )}
            {open !== p.id && !(p.state === "open" && list.length === 1) && <button className="small ghost" onClick={() => setOpen(p.id)}>Show the change</button>}
          </div>
        );
      })}
      <p className="small faint">Proposals live in <code>proposals/</code> in the project folder (not in git). <Link to="/jobs">Jobs</Link> has each Apply's checks.</p>
    </div>
  );
}
