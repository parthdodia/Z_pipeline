import { RulesPanel, FixHistory } from "../../components/fix";
import { useState } from "react";
import { fmtTime } from "../../api";
import { useJobsFor, useLive } from "../../live";
import { StateBadge, FileEditor, JobState } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";
import { Link } from "react-router-dom";
import { BudgetBar } from "../../components/budget";

export function OverviewTab({ v, reload, niche, slug }: TabProps) {
  const { call, busy } = useGate(niche, slug, reload);
  const jobs = useJobsFor(slug).slice(0, 8);
  const { jobsReady } = useLive();
  const st = v.status;
  return (
    <div className="grid2">
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Stages</h3></div>
          <table className="t">
            <tbody>
              {v.stages.filter((s: any) => !v.reel || s.state !== "skipped").map((s: any) => (
                <tr key={s.key}><td style={{ width: 110 }}><strong>{s.label}</strong></td><td style={{ width: 110 }}><StateBadge s={s} /></td><td className="muted">{s.detail}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Recent jobs</h3><Link to="/jobs" className="right small">All jobs</Link></div>
          {!jobs.length && <div className="empty">{jobsReady ? "No jobs run for this video from Studio yet." : "Loading jobs…"}</div>}
          {jobs.map((j) => (
            <Link key={j.id} to={`/jobs/${j.id}`} className="row small" style={{ color: "var(--text)", padding: "3px 0" }}>
              <JobState j={j} /> {j.label} <span className="faint">{fmtTime(j.createdAt)}</span>
            </Link>
          ))}
        </div>
        {!st.uploaded && !v.reel && <div className="panel"><RulesPanel v={v} niche={niche} slug={slug} /></div>}
        {(v.fixes?.length ?? 0) > 0 && <div className="panel"><FixHistory v={v} niche={niche} slug={slug} reload={reload} /></div>}
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Video</h3></div>
          <div className="kv">
            <div>Niche</div><div>{niche}</div>
            <div>Slug</div><div><code>{slug}</code></div>
            <div>Final</div><div>{st.final ? `${st.final.folder}/${st.final.file}` : v.final?.versions?.length ? v.final.folder : "–"}</div>
            <div>Uploaded</div><div>{st.uploaded ? <>{st.uploaded.date} {st.uploaded.youtube && <a href={st.uploaded.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>} {st.uploaded.instagram && <a href={st.uploaded.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}</> : "–"}</div>
            <div>Credits</div><div>{v.budget ? <BudgetBar spent={v.budget.spent} cap={v.budget.cap} /> : st.credits?.spent ?? "–"}</div>
            <div>Status file</div><div><code className="small">ideas/{niche}/{slug}.status.json</code></div>
          </div>
          <hr />
          <div className="row">
            {st.archived
              ? <button disabled={!!busy} onClick={() => call("archive", { action: "restore" }, "Restored from the archive")}>Restore from archive</button>
              : <button disabled={!!busy} onClick={() => call("archive", { action: "archive" }, "Archived (tick Archive in the top bar to see it)")}>Archive</button>}
          </div>
        </div>
        {v.nicheInfo?.locked && !v.reel && (
          // v3.0: the look and the voice are locked per niche (config.json); only the voice speed can change per video (Sound card)
          <div className="panel">
            <div className="panel-head"><h3>Style and voice</h3><span className="badge plain">locked by the niche</span></div>
            <div className="kv">
              <div>Look</div><div>{v.nicheInfo.locked.look ?? "–"}</div>
              <div>Colours</div><div className="row" style={{ gap: 4 }}>{Object.entries(v.nicheInfo.locked.colours ?? {}).filter(([, c]) => c).map(([k, c]) => <span key={k} title={`${k}: ${c}`} style={{ width: 16, height: 16, borderRadius: 3, background: String(c), border: "1px solid var(--border)" }} />)}</div>
              <div>Font</div><div className="small">{v.nicheInfo.locked.font ?? "–"}</div>
              <div>Voice</div><div>{v.nicheInfo.locked.voice ?? "–"} <span className="faint">({v.nicheInfo.locked.engine}, {v.nicheInfo.locked.lang}, speed {v.nicheInfo.locked.speed})</span>
                {v.voiceSettings?.speed != null && <div className="small">This video: speed {v.voiceSettings.speed} (Sound card)</div>}</div>
            </div>
            <p className="small faint" style={{ marginTop: 6 }}>Change them in niches/{niche}/config.json (Library), never per video.</p>
          </div>
        )}
        <div className="panel">
          <div className="panel-head"><h3>History</h3></div>
          <div className="col" style={{ gap: 4, maxHeight: 420, overflow: "auto" }}>
            {[...st.history].reverse().map((h: any, i: number) => (
              <div key={i} className="small"><span className="faint nowrap">{fmtTime(h.at)}</span> · {h.event} {h.by && h.by !== "owner" && <span className="faint">({h.by})</span>}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function IdeaTab({ v, reload, niche, slug }: TabProps) {
  const [edit, setEdit] = useState(false);
  if (!v.idea) return <div className="panel"><div className="empty">No idea file for this video (ideas/{niche}/{slug}.md).</div></div>;
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head">
          <h3>Idea</h3><code className="small faint">{v.idea.path}</code>
          {!edit && <button className="right" onClick={() => setEdit(true)}>Edit</button>}
        </div>
        {edit ? <FileEditor path={v.idea.path} initial={v.idea.text} rows={24} onCancel={() => setEdit(false)} onSaved={() => { setEdit(false); reload(); }} />
          : <pre>{v.idea.text}</pre>}
      </div>
      <div className="panel">
        {/* the fact sheet comes first (no gate); the 10-beat script is written from it */}
        {v.ok.sourcesOk ? (
          <>
            <ClaudeRun v={v} niche={niche} slug={slug} stage="draft" label={v.script ? "Redraft script" : "Draft script"} chat={`/draft ${niche} ${v.idea.path}`} />
            <p className="small faint" style={{ marginTop: 8 }}>Claude writes ideas/{niche}/{slug}.script.md{v.dossier ? " from the fact sheet" : ""} as a 10-beat draft and stops at gate 1; you review and approve it on the Script card.</p>
          </>
        ) : (
          <>
            <ClaudeRun v={v} niche={niche} slug={slug} stage="research" label={v.dossier ? "Redo the fact sheet" : "Write the fact sheet"} chat={`/research ${niche} ${v.idea.path}`} />
            <p className="small faint" style={{ marginTop: 8 }}>Next: Claude writes the 1-page fact sheet into ideas/{niche}/{slug}.sources.md (no gate; you read it with the script at gate 1). The script is written from it.</p>
          </>
        )}
      </div>
    </div>
  );
}
