import { useState } from "react";
import { fmtTime } from "../../api";
import { useJobsFor } from "../../live";
import { StateBadge, FileEditor, JobState } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";
import { Link } from "react-router-dom";
// The plan and the fill go by their card names (Scene Planning, Storyboard); Final, Kit and Uploaded stay separate rows here.
const STAGE_ROW: Record<string, string> = { storyboard: "Scene Planning", fill: "Storyboard" };

export function OverviewTab({ v, reload, niche, slug }: TabProps) {
  const { call, busy } = useGate(niche, slug, reload);
  const jobs = useJobsFor(slug).slice(0, 8);
  const st = v.status;
  return (
    <div className="grid2">
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Stages</h3></div>
          <table className="t">
            <tbody>
              {v.stages.map((s: any) => (
                <tr key={s.key}><td style={{ width: 110 }}><strong>{STAGE_ROW[s.key] ?? s.label}</strong></td><td style={{ width: 110 }}><StateBadge s={s} /></td><td className="muted">{s.detail}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Recent jobs</h3><Link to="/jobs" className="right small">All jobs</Link></div>
          {!jobs.length && <div className="empty">No jobs run for this video from Studio yet.</div>}
          {jobs.map((j) => (
            <Link key={j.id} to={`/jobs/${j.id}`} className="row small" style={{ color: "var(--text)", padding: "3px 0" }}>
              <JobState j={j} /> {j.label} <span className="faint">{fmtTime(j.createdAt)}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Video</h3></div>
          <div className="kv">
            <div>Niche</div><div>{niche}</div>
            <div>Slug</div><div><code>{slug}</code></div>
            <div>Final</div><div>{st.final ? `${st.final.folder}/${st.final.file}` : v.final?.versions?.length ? v.final.folder : "–"}</div>
            <div>Uploaded</div><div>{st.uploaded ? <>{st.uploaded.date} {st.uploaded.youtube && <a href={st.uploaded.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>} {st.uploaded.instagram && <a href={st.uploaded.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}</> : "–"}</div>
            <div>Credits spent</div><div>{st.credits?.spent ?? "–"}</div>
            <div>Status file</div><div><code className="small">ideas/{niche}/{slug}.status.json</code></div>
          </div>
          <hr />
          <div className="row">
            {st.archived
              ? <button disabled={!!busy} onClick={() => call("archive", { action: "restore" }, "Restored from the archive")}>Restore from archive</button>
              : <button disabled={!!busy} onClick={() => call("archive", { action: "archive" }, "Archived (tick Archive in the top bar to see it)")}>Archive</button>}
          </div>
        </div>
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
        {/* the lore dossier comes first; the script is written from it once it is approved */}
        {v.ok.sourcesOk ? (
          <>
            <ClaudeRun v={v} niche={niche} slug={slug} stage="draft" label={v.script ? "Redraft script" : "Draft script"} chat={`/draft ${niche} ${v.idea.path}`} />
            <p className="small faint" style={{ marginTop: 8 }}>Claude writes ideas/{niche}/{slug}.script.md{v.dossier ? " from the approved lore dossier" : ""} as a draft and stops; you review and approve it on the Script card.</p>
          </>
        ) : (
          <>
            <ClaudeRun v={v} niche={niche} slug={slug} stage="research" label={v.dossier ? "Redo research" : "Research the lore"} chat={`/research ${niche} ${v.idea.path}`} />
            <p className="small faint" style={{ marginTop: 8 }}>Next: Claude researches the primary sources into ideas/{niche}/{slug}.sources.md and stops; you check and approve it on the Lore card. The script is written from it.</p>
          </>
        )}
      </div>
    </div>
  );
}
