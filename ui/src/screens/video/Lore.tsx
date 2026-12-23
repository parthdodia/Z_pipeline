import { FixBox } from "../../components/fix";
import { useState } from "react";
import { useJobsFor, useLive } from "../../live";
import { CheckLines, FileEditor, JobInline, Markdown, nextCls } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";

// The fact sheet (v3.0, 2026-12-08; older videos: the long lore dossier): the video's facts with their sources
// (ideas/<niche>/<slug>.sources.md), written by /research. No gate: it is checked by check-dossier and read at the
// script gate. The quote and the survives-vs-reconstruction lines are shown first, since the script stands on them.
export function LoreTab({ v, reload, niche, slug }: TabProps) {
  const { run } = useLive();
  const [edit, setEdit] = useState(false);
  const jobs = useJobsFor(slug);
  const d = v.dossier;
  const stage = v.stages.find((s: any) => s.key === "sources");
  const chat = `/research ${niche} ideas/${niche}/${slug}.md`;
  const lastCheck = jobs.find((j) => j.command === "check-dossier");
  const savedCheck = v.lastRuns?.["check-dossier"];
  const { call, busy } = useGate(niche, slug, reload);

  if (!d) {
    return (
      <div className="col">
        <div className="panel">
          <div className="empty">{stage?.state === "skipped" ? "This video was made before fact sheets; its facts are in the script's Sources." : "No fact sheet yet."}</div>
          <p className="small muted" style={{ marginTop: 8 }}>
            The fact sheet comes first, on one page: the story in 8-12 short lines, each with its [S#] source; the sources (primary texts first,
            with translator, year and licence); what survives vs what is a reconstruction; the quotable line with its exact citation (or "No
            quotable line survives in any source"); a candidate hook line; and two lines on each character. It has no gate: the script is
            written from it, and you read both at gate 1.
          </p>
        </div>
        {stage?.state !== "skipped" && (
          <div className="panel">
            <ClaudeRun v={v} niche={niche} slug={slug} stage="research" label="Write the fact sheet" chat={chat} disabledReason={v.idea ? null : "No idea file"} />
          </div>
        )}
      </div>
    );
  }

  const line = (x: any) => (typeof x === "string" ? x : x?.text ?? JSON.stringify(x));
  // a video made before v3.0 keeps its dossier approval (owner, 2026-12-08: old videos keep their old rules)
  const legacyGate = !!v.legacy && !d.factSheet;
  const approved = stage?.state === "done";
  return (
    <div className="grid2" style={{ alignItems: "start" }}>
      <div className="panel" style={{ minWidth: 0 }}>
        <div className="panel-head">
          <h3>{d.factSheet ? "Fact sheet" : "Lore dossier (older format)"}</h3><code className="small faint">{d.path}</code>
          {!edit && <button className="right" onClick={() => setEdit(true)}>Edit</button>}
        </div>
        {edit
          ? <FileEditor path={d.path} initial={d.text} rows={30} onCancel={() => setEdit(false)} onSaved={() => { setEdit(false); reload(); }} />
          : <Markdown text={d.text} />}
      </div>
      <div className="col" style={{ minWidth: 0 }}>
        {d.factSheet && (
          <div className="panel">
            <div className="panel-head"><h3>The quote</h3></div>
            {(d.quote ?? []).length
              ? (d.quote as any[]).map((q, i) => <div key={i} className="callout gold" style={{ fontSize: 14 }}>{line(q)}</div>)
              : <div className="callout">No quote section yet.</div>}
            <h3 style={{ marginTop: 12 }}>What survives vs what is a reconstruction</h3>
            {(d.survives ?? []).length
              ? <ul className="md">{(d.survives as any[]).map((x, i) => <li key={i} className="small">{line(x)}</li>)}</ul>
              : <div className="small faint">No lines yet.</div>}
            {d.hookCandidate && <><h3 style={{ marginTop: 12 }}>Hook candidate</h3><div className="small">{d.hookCandidate}</div></>}
          </div>
        )}
        {legacyGate ? (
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
              : <button className={`primary${nextCls(v, "approve-sources")}`} disabled={!!busy} onClick={() => call("sources", { action: "approve" }, "Lore dossier approved")}>{busy ? "Checking…" : "Approve dossier"}</button>}
          </div>
          <div style={{ marginTop: 8 }}>{lastCheck ? <JobInline id={lastCheck.id} /> : savedCheck && <CheckLines results={savedCheck.results} />}</div>
          <p className="small faint" style={{ marginTop: 8 }}>This video was made before v3.0 and keeps its dossier approval. Approving runs the checks first. Changing the dossier after the script was approved marks the script out of date.</p>
        </div>
        ) : (
        <div className="panel">
          <div className="panel-head">
            <h3>Checks</h3>
            <span className="badge plain">no gate</span>
          </div>
          <p className="small muted">{stage?.detail}</p>
          <div className="row">
            <button onClick={() => run("check-dossier", { niche, slug })}>Run checks</button>
          </div>
          <div style={{ marginTop: 8 }}>{lastCheck ? <JobInline id={lastCheck.id} /> : savedCheck && <CheckLines results={savedCheck.results} />}</div>
          <p className="small faint" style={{ marginTop: 8 }}>v3.0: the fact sheet is not approved on its own; you read it with the script at gate 1. Changing it after the script was approved marks the script out of date.</p>
        </div>
        )}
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
          <FixBox v={v} niche={niche} slug={slug} area="sources" reload={reload}
            hint="Claude fixes the fact sheet from the local source library (never an invented quote) and runs its check. A changed fact sheet marks the script out of date. Undo puts it back."
            placeholder="e.g. Line 5 cites S2 but the passage is in S3; the quote doesn't match Griffith's wording." />
        </div>
        <div className="panel">
          <RequestChanges v={v} niche={niche} slug={slug} stage="research" placeholder="e.g. Add Apollodorus's version and say which is older; check the line about the shuttle against Ovid 6.130." />
          <hr />
          <ClaudeRun v={v} niche={niche} slug={slug} stage="research" label={legacyGate ? "Redo research" : "Redo the fact sheet"} chat={chat} disabledReason={v.idea ? null : "No idea file"} />
        </div>
      </div>
    </div>
  );
}
