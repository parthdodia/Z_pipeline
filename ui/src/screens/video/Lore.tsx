import { useState } from "react";
import { useJobsFor, useLive } from "../../live";
import { CheckLines, FileEditor, JobInline, Markdown } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";

// The lore dossier: the video's facts from the primary sources (ideas/<niche>/<slug>.sources.md), written
// by /research and approved here before the script is written. The script, storyboard, art and kit use it.
export function LoreTab({ v, reload, niche, slug }: TabProps) {
  const { run } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const [edit, setEdit] = useState(false);
  const jobs = useJobsFor(slug);
  const d = v.dossier;
  const stage = v.stages.find((s: any) => s.key === "sources");
  const chat = `/research ${niche} ideas/${niche}/${slug}.md`;
  const lastCheck = jobs.find((j) => j.command === "check-dossier");
  const savedCheck = v.lastRuns?.["check-dossier"];

  if (!d) {
    return (
      <div className="col">
        <div className="panel">
          <div className="empty">{stage?.state === "skipped" ? "This video was made before lore dossiers; its facts are in the script's Sources." : "No lore dossier yet."}</div>
          <p className="small muted" style={{ marginTop: 8 }}>
            The dossier comes first: Claude opens the primary texts (in published translation) and writes the whole story in the source's
            order, versions that disagree, what people believe vs what the sources say, and what the text says about each character, each line
            with its source. You check and approve it; the script, the storyboard, the art and the upload kit are then written from it.
          </p>
        </div>
        {stage?.state !== "skipped" && (
          <div className="panel">
            <ClaudeRun v={v} niche={niche} slug={slug} stage="research" label="Research the lore" chat={chat} disabledReason={v.idea ? null : "No idea file"} />
          </div>
        )}
      </div>
    );
  }

  const approved = stage?.state === "done";
  return (
    <div className="grid2" style={{ alignItems: "start" }}>
      <div className="panel" style={{ minWidth: 0 }}>
        <div className="panel-head">
          <h3>Lore dossier</h3><code className="small faint">{d.path}</code>
          {!edit && <button className="right" onClick={() => setEdit(true)}>Edit</button>}
        </div>
        {edit
          ? <FileEditor path={d.path} initial={d.text} rows={30} onCancel={() => setEdit(false)} onSaved={() => { setEdit(false); reload(); }} />
          : <Markdown text={d.text} />}
      </div>
      <div className="col" style={{ minWidth: 0 }}>
        <div className="panel">
          <div className="panel-head">
            <h3>Approval</h3>
            <span className={`badge ${approved ? "ok" : "needs"}`}>{approved ? "approved" : d.status || "draft"}</span>
          </div>
          <p className="small muted">{stage?.detail}</p>
          <div className="row">
            <button onClick={() => run("check-dossier", { niche, slug })}>Run checks</button>
            {approved
              ? <button disabled={!!busy} onClick={() => call("sources", { action: "clear" }, "Dossier back to draft")}>Back to draft</button>
              : <button className="primary" disabled={!!busy} onClick={() => call("sources", { action: "approve" }, "Lore dossier approved")}>{busy ? "Checking…" : "Approve dossier"}</button>}
          </div>
          <div style={{ marginTop: 8 }}>{lastCheck ? <JobInline id={lastCheck.id} /> : savedCheck && <CheckLines results={savedCheck.results} />}</div>
          <p className="small faint" style={{ marginTop: 8 }}>Approving runs the checks first. Changing the dossier after the script was approved marks the script out of date.</p>
        </div>
        <div className="panel">
          <h3>Sources</h3>
          <ul className="md">
            {d.sources.map((s: any, i: number) => (
              <li key={i} className="small"><strong>{s.id ?? "?"}</strong> {s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.text.replace(s.url, "").replace(/[—-]\s*$/, "").trim()}</a> : s.text}</li>
            ))}
          </ul>
          <p className="small faint">{d.story.length} story lines, citing {d.storyCites.join(", ") || "nothing"}.</p>
        </div>
        <div className="panel">
          <RequestChanges v={v} niche={niche} slug={slug} stage="research" placeholder="e.g. Add Apollodorus's version and say which is older; check the line about the shuttle against Ovid 6.130." />
          <hr />
          <ClaudeRun v={v} niche={niche} slug={slug} stage="research" label="Redo research" chat={chat} disabledReason={v.idea ? null : "No idea file"} />
        </div>
      </div>
    </div>
  );
}
