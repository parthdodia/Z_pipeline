import { useNavigate, useParams, Link } from "react-router-dom";
import { post, fmtTime } from "../api";
import { useLive } from "../live";
import { CheckLines, JobLog, JobState, Progress } from "../components/ui";

export default function Jobs() {
  const { id } = useParams();
  const nav = useNavigate();
  const { jobs, toast } = useLive();
  const list = Object.values(jobs).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // plain /jobs (the Jobs tab): the job going on now, else the newest one (owner, 2026-11-30)
  const sel = id ? jobs[id] : list.find((j) => j.state === "running") ?? list[0];
  const act = async (what: string, jid: string) => {
    try { const r = await post(`/jobs/${jid}/${what}`); if (what === "retry" && r.id) nav(`/jobs/${r.id}`); }
    catch (e: any) { toast(e.message, "err"); }
  };
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(320px, 420px) 1fr" }}>
      <div className="panel" style={{ padding: 0 }}>
        <div className="panel-head" style={{ padding: "12px 14px 0" }}><h3>Jobs</h3><span className="small muted">last 100</span></div>
        {!list.length && <div className="empty" style={{ padding: 14 }}>No jobs yet.</div>}
        {list.map((j) => (
          <div key={j.id} className={`job-row ${sel?.id === j.id ? "sel" : ""}`} onClick={() => nav(`/jobs/${j.id}`)}>
            <JobState j={j} />
            <div className="col" style={{ gap: 2, flex: 1, minWidth: 0 }}>
              <span className="small">{j.label}</span>
              <span className="small faint">{fmtTime(j.createdAt)}{j.summary ? ` · ${j.summary}` : ""}</span>
              {(j.state === "running") && <Progress j={j} />}
            </div>
            {j.state === "failed" && !j.dismissed && <span className="badge fail">!</span>}
          </div>
        ))}
      </div>
      {sel ? (
        <div className="panel">
          <div className="panel-head">
            <h3>{sel.label}</h3><JobState j={sel} />
            <span className="right row">
              {(sel.state === "running" || sel.state === "queued") && <button className="danger" onClick={() => act("cancel", sel.id)}>Cancel</button>}
              {["failed", "cancelled", "ok"].includes(sel.state) && <button onClick={() => act("retry", sel.id)}>Run again</button>}
              {sel.state === "failed" && !sel.dismissed && <button onClick={() => act("dismiss", sel.id)}>Dismiss</button>}
            </span>
          </div>
          <div className="kv small" style={{ marginBottom: 10 }}>
            <div>Command</div><div className="mono">{sel.cmdline}</div>
            <div>Video</div><div>{sel.slug && sel.niche ? <Link to={`/video/${sel.niche}/${sel.slug}`}>{sel.niche}/{sel.slug}</Link> : "–"}</div>
            <div>Started</div><div>{fmtTime(sel.startedAt)} {sel.endedAt && <>· ended {fmtTime(sel.endedAt)}</>}</div>
            <div>Result</div><div>{sel.summary ?? "–"}{sel.exitCode != null && <span className="faint"> (exit {sel.exitCode})</span>}</div>
            {sel.outputs.length > 0 && <><div>Wrote</div><div className="mono">{sel.outputs.join(", ")}</div></>}
            {sel.claude && <><div>Claude</div><div>{sel.claude.costUsd != null ? `$${sel.claude.costUsd.toFixed(2)}` : "–"}{sel.claude.turns ? ` · ${sel.claude.turns} turns` : ""}{sel.claude.creditsSpent != null ? ` · ${sel.claude.creditsSpent} OpenArt credits` : ""}{sel.claude.sessionId && <span className="faint"> · session {sel.claude.sessionId}</span>}</div></>}
            {sel.claude?.denials?.length ? <><div>Refused</div><div className="small">{sel.claude.denials.join("; ")}</div></> : null}
          </div>
          {sel.state === "running" && <div style={{ marginBottom: 8 }}><Progress j={sel} /></div>}
          <CheckLines results={sel.results} />
          <div style={{ marginTop: 10 }}><JobLog id={sel.id} height={520} /></div>
        </div>
      ) : <div className="panel"><div className="empty">Pick a job.</div></div>}
    </div>
  );
}
