// The Script card as it was before v3.0 (git HEAD 585bd26), for videos made before 2026-12-08: hook and ending
// options, Use this one, the hook/ending fixes, the old checks (owner, 2026-12-08: old videos keep the rules they
// were made under; v3.0 is for new videos only). Script.tsx shows it when the video is legacy (v.legacy).
// Do not change it for v3.0.
import { useState } from "react";
import { put, fmtSec } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { CheckLines, JobInline } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";
import { NamesSection } from "./Names";

const SECTIONS: { key: string; label: string; raw: (s: any) => string }[] = [
  { key: "title", label: "Title", raw: (s) => s.title },
  { key: "hooks", label: "Hooks", raw: (s) => s.raw.hooks },
  { key: "chosen hook", label: "Chosen hook", raw: (s) => s.raw.chosen },
  { key: "endings", label: "Endings", raw: (s) => s.raw.endings },
  { key: "chosen ending", label: "Chosen ending", raw: (s) => s.raw.chosenEnding },
  { key: "narration", label: "Narration", raw: (s) => s.raw.narration },
  { key: "sources", label: "Sources", raw: (s) => s.raw.sources },
  { key: "notes", label: "Notes", raw: (s) => s.raw.notes },
];

function SectionEditor({ path, section, initial, onDone }: { path: string; section: string; initial: string; onDone: () => void }) {
  const { toast } = useLive();
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <div className="col">
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={section === "title" || section.startsWith("chosen") ? 2 : 10} />
      <div className="row">
        <button className="primary" disabled={busy || text === initial} onClick={async () => {
          setBusy(true);
          try {
            const r = await put("/file", { path, section, body: text });
            toast(r.backToDraft ? "Saved. The script went back to draft; later stages are out of date." : `Saved ${section}`, r.backToDraft ? "info" : "ok");
            onDone();
          } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
        }}>Save {section}</button>
        <button onClick={onDone}>Cancel</button>
        <span className="small faint">Checks run after saving. Editing hooks, narration or sources of an approved script sends it back to draft.</span>
      </div>
    </div>
  );
}

/** The narration must open with the chosen hook (check-script). Offers the server's proposed fix; nothing is saved until the owner clicks. */
function HookFix({ s, reload }: { s: any; reload: () => void }) {
  const { toast } = useLive();
  const [busy, setBusy] = useState(false);
  const fix = s.hookFix;
  if (!fix) return null;
  const firstLine = (t: string) => t.split("\n").find((l) => l.trim()) ?? "";
  return (
    <div className="callout stale" style={{ marginTop: 10 }}>
      <div className="small"><strong>The narration doesn't open with hook {s.chosen}.</strong> check-script will refuse it. Studio can put the hook at the start (replacing the {fix.replaced}; the rest of the narration stays):</div>
      <div className="small muted" style={{ margin: "6px 0" }}>Now: <em>{firstLine(s.raw.narration)}</em><br />After: <em>{firstLine(fix.narration)}</em></div>
      <div className="row">
        <button className="primary small" disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            const r = await put("/file", { path: s.path, section: "narration", body: fix.narration });
            toast(r.backToDraft ? "Narration now opens with the hook. The script went back to draft." : "Narration now opens with the hook", r.backToDraft ? "info" : "ok");
            reload();
          } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
        }}>Put hook {s.chosen} at the start</button>
        <span className="small faint">Or edit the narration yourself.</span>
      </div>
    </div>
  );
}

/** The narration must end with the chosen ending (check-script). The mirror of HookFix. */
function EndingFix({ s, reload }: { s: any; reload: () => void }) {
  const { toast } = useLive();
  const [busy, setBusy] = useState(false);
  const fix = s.endingFix;
  if (!fix) return null;
  const lastLine = (t: string) => [...t.split("\n")].reverse().find((l) => l.trim()) ?? "";
  const tail = (t: string) => { const l = lastLine(t); return l.length > 160 ? "…" + l.slice(-160) : l; };
  return (
    <div className="callout stale" style={{ marginTop: 10 }}>
      <div className="small"><strong>The narration doesn't end with ending {s.chosenEnding}.</strong> check-script will refuse it. Studio can put the ending at the close (replacing the {fix.replaced}; the rest stays):</div>
      <div className="small muted" style={{ margin: "6px 0" }}>Now: <em>{tail(s.raw.narration)}</em><br />After: <em>{tail(fix.narration)}</em></div>
      <div className="row">
        <button className="primary small" disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            const r = await put("/file", { path: s.path, section: "narration", body: fix.narration });
            toast(r.backToDraft ? "Narration now ends with the ending. The script went back to draft." : "Narration now ends with the ending", r.backToDraft ? "info" : "ok");
            reload();
          } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
        }}>Put ending {s.chosenEnding} at the close</button>
        <span className="small faint">Or edit the narration yourself.</span>
      </div>
    </div>
  );
}

/** "Use this" on a hook or an ending: sets the pick and rewrites the narration's opening or close in one save. */
function UseOption({ s, kind, index, reload }: { s: any; kind: "hook" | "ending"; index: number; reload: () => void }) {
  const { toast } = useLive();
  const [busy, setBusy] = useState(false);
  return (
    <button className="small right" disabled={busy} title={`Make this the ${kind}: the narration ${kind === "hook" ? "opens" : "ends"} with it`} onClick={async () => {
      setBusy(true);
      try {
        const r = await put("/file", { path: s.path, choose: { kind, index } });
        toast(r.backToDraft ? `${kind === "hook" ? "Hook" : "Ending"} ${index} chosen. The script went back to draft; approve it again.` : `${kind === "hook" ? "Hook" : "Ending"} ${index} chosen`, r.backToDraft ? "info" : "ok");
        reload();
      } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
    }}>{busy ? "…" : "Use this"}</button>
  );
}

export function ScriptTabLegacy({ v, reload, niche, slug }: TabProps) {
  const { run } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const [editing, setEditing] = useState<string | null>(null);
  const jobs = useJobsFor(slug);
  const s = v.script;
  const draftBlocked = !v.idea ? "No idea file" : !v.ok.sourcesOk ? "Approve the lore dossier first (Lore card)" : null;
  if (!s) return <div className="col"><div className="panel"><div className="empty">No script yet.</div>{v.dossier && <p className="small muted" style={{ marginTop: 8 }}>The script is written only from the approved lore dossier; its Sources lines cite the dossier's [S#] ids.</p>}</div><div className="panel"><ClaudeRun v={v} niche={niche} slug={slug} stage="draft" chat={`/draft ${niche} ideas/${niche}/${slug}.md`} disabledReason={draftBlocked} /></div></div>;
  const stage = v.stages.find((x: any) => x.key === "script");
  const lastCheck = jobs.find((j) => j.command === "check-script");
  const savedCheck = v.lastRuns["check-script"];
  const lim = v.nicheInfo.limits;
  const tooLong = lim && (s.estimateSec > lim.maxSec || s.estimateSec < lim.minSec);
  const editBtn = (k: string) => editing !== k && <button className="small right" onClick={() => setEditing(k)}>Edit</button>;
  const ed = (k: string) => editing === k && <SectionEditor path={s.path} section={k} initial={SECTIONS.find((x) => x.key === k)!.raw(s)} onDone={() => { setEditing(null); reload(); }} />;
  return (
    <div className="col">
    <div className="grid2" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Title</h3>{editBtn("title")}</div>
          {ed("title") || <div style={{ fontSize: 17 }}>{s.title}</div>}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Hooks</h3><span className="small muted">the opening · chosen: {s.chosen || "–"}</span>{editBtn("hooks")}</div>
          {ed("hooks") || ed("chosen hook") || s.hooks.map((h: string, i: number) => (
            <div key={i} className={`hook ${i + 1 === s.chosen ? "chosen" : ""}`}>
              <strong>{i + 1}.</strong><span>{h}</span>
              {s.hookSec?.[i] != null && i + 1 !== s.chosen && <span className="small faint" title="Estimated video length with this hook">~{fmtSec(s.hookSec[i])}</span>}
              {i + 1 === s.chosen ? <span className="badge needs right">chosen</span> : !editing && <UseOption s={s} kind="hook" index={i + 1} reload={reload} />}
            </div>
          ))}
          {!editing && <HookFix s={s} reload={reload} />}
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>Narration</h3>
            <span className="small muted">{s.words} words · ~{fmtSec(s.estimateSec)}{s.bookendSec ? ` incl. ${s.bookendSec.toFixed(1)} s intro/outro` : ""}{lim ? ` · limit ${lim.minSec}-${lim.maxSec} s` : ""}</span>
            {tooLong && <span className="badge fail">outside the limit</span>}
            {editBtn("narration")}
          </div>
          {ed("narration") || <div className="narration">{s.raw.narration.split(/\n+/).map((l: string, i: number) => <p key={i}>{l}</p>)}</div>}
        </div>
        {(s.endingShapes || s.endings?.length > 0) && (
          <div className="panel">
            <div className="panel-head"><h3>Endings</h3><span className="small muted">the close, before the series tag · chosen: {s.chosenEnding || "–"}</span>{editBtn("endings")}</div>
            {ed("endings") || ed("chosen ending") || (s.endings?.length
              ? s.endings.map((e: { shape: string; text: string }, i: number) => (
                <div key={i} className={`hook ${i + 1 === s.chosenEnding ? "chosen" : ""}`}>
                  <strong>{i + 1}.</strong>{e.shape && <span className="badge plain" style={{ whiteSpace: "nowrap" }}>{e.shape}</span>}<span>{e.text}</span>
                  {s.endingSec?.[i] != null && i + 1 !== s.chosenEnding && <span className="small faint" title="Estimated video length with this ending">~{fmtSec(s.endingSec[i])}</span>}
                  {i + 1 === s.chosenEnding ? <span className="badge needs right">chosen</span> : !editing && <UseOption s={s} kind="ending" index={i + 1} reload={reload} />}
                </div>
              ))
              : <div className="empty">No ending options: this script was written before the ending choice. Redraft it (or Request changes: "give me an ending in every shape") to get three to pick from.</div>)}
            {!editing && <EndingFix s={s} reload={reload} />}
            {s.endingShapes && !editing && <p className="small faint" style={{ marginTop: 6 }}>Shapes: {s.endingShapes.join(" · ")} (menu in niches/{niche}/script-guide.md). After the ending, the voice step adds the series tag.</p>}
          </div>
        )}
        <div className="panel">
          <div className="panel-head"><h3>Sources</h3>{editBtn("sources")}</div>
          {ed("sources") || (s.sources.length ? <ul className="md">{s.sources.map((x: string, i: number) => <li key={i} className="small">{x}</li>)}</ul> : <div className="empty">none</div>)}
          {v.dossier && !editing && <p className="small faint">[S#] refers to the lore dossier's sources (Lore card).</p>}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Notes</h3>{editBtn("notes")}</div>
          {ed("notes") || (s.raw.notes ? <pre className="small">{s.raw.notes}</pre> : <div className="empty">none</div>)}
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Approval</h3><span className={`badge ${s.status === "approved" ? "ok" : "needs"}`}>Status: {s.status || "?"}</span></div>
          <p className="small muted">{stage.detail}</p>
          <div className="row">
            <button onClick={() => run("check-script", { niche, slug })}>Run checks</button>
            {stage.state === "done"
              ? <button disabled={!!busy} onClick={() => call("script", { action: "clear" }, "Script back to draft")}>Back to draft</button>
              : <button className="primary" disabled={!!busy} onClick={() => call("script", { action: "approve" }, "Script approved")}>{busy ? "Checking…" : "Approve script"}</button>}
          </div>
          <p className="small faint" style={{ marginTop: 8 }}>Approve runs check-script first and refuses on errors, then Claude checks the names on the web{v.nicheInfo?.namesAutoApprove === false ? " and every name waits for your approval (below)" : " and Studio approves the high-confidence ones (below)"}. When every name is approved, Studio builds the storyboard plan.</p>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Checks</h3></div>
          {lastCheck ? <JobInline id={lastCheck.id} /> : savedCheck ? <CheckLines results={savedCheck.results} /> : <div className="empty">Not run from Studio yet.</div>}
        </div>
        <div className="panel">
          <RequestChanges v={v} niche={niche} slug={slug} stage="draft" placeholder="e.g. Make hook 3 sharper; cut the Indra sentence; use the Shastri chapter for the curse." />
          <hr />
          <ClaudeRun v={v} niche={niche} slug={slug} stage="draft" label="Redraft script" chat={`/draft ${niche} ideas/${niche}/${slug}.md`} disabledReason={draftBlocked} />
        </div>
      </div>
    </div>
    <NamesSection v={v} niche={niche} slug={slug} reload={reload} />
    </div>
  );
}
