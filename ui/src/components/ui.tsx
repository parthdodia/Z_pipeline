import { useEffect, useMemo, useRef, useState, type ReactNode, type MouseEvent as RMouseEvent } from "react";
import { marked } from "marked";
import { api, put, type Card, type Job, type Stage } from "../api";
import { useLive } from "../live";

// ---------- markdown (raw HTML in files is shown as text, never run) ----------
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
marked.use({ renderer: { html: (t: any) => esc(typeof t === "string" ? t : t.text ?? "") } });
export function Markdown({ text }: { text: string }) {
  const html = useMemo(() => {
    const out = marked.parse(text, { async: false }) as string;
    return out.replace(/<a href="(https?:)/g, '<a target="_blank" rel="noopener noreferrer" href="$1');
  }, [text]);
  return <div className="md" dangerouslySetInnerHTML={{ __html: html }} />;
}

// ---------- badges ----------
const STATE_LABEL: Record<string, string> = {
  done: "Done", "needs-you": "Needs you", todo: "To do", stale: "Out of date", waiting: "Waiting", skipped: "Skipped",
};
/**
 * The next step, highlighted (owner, 2026-12-23): " next-step" when this button performs the video's next action
 * (the board's nextAction, ui/server/board.mjs nextActionFor), else "". Append it to the button's className.
 */
export const nextCls = (v: any, ...ids: (string | null | undefined)[]) => (v?.nextAction && ids.includes(v.nextAction) ? " next-step" : "");

export const stateLabel =(s: Stage) => (s.notNeeded ? "Not needed" : s.stale && s.state === "needs-you" ? "Out of date" : STATE_LABEL[s.state]);
export function StateBadge({ s }: { s: Stage }) {
  const cls = s.state === "done" ? "ok" : s.state === "needs-you" ? (s.stale ? "stale" : "needs") : s.state === "stale" ? "stale" : s.state === "todo" ? "run" : "plain";
  return <span className={`badge ${cls}`}>{stateLabel(s)}</span>;
}
export function CardBadges({ c }: { c: Card }) {
  return (
    <div className="badges">
      {c.needsYou > 0 && <span className="badge needs">Needs you</span>}
      {c.outOfDate > 0 && <span className="badge stale">Out of date</span>}
      {c.running && <span className="badge run">Running</span>}
      {c.failed && <span className="badge fail" title={c.failed.summary}>Failed</span>}
      {c.archived && <span className="badge plain">Archived</span>}
    </div>
  );
}

// ---------- copy ----------
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button className="small" onClick={async () => {
      try { await navigator.clipboard.writeText(text); } catch {
        const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      setDone(true); setTimeout(() => setDone(false), 1500);
    }}>{done ? "Copied" : label}</button>
  );
}

// ---------- jobs ----------
export function JobState({ j }: { j: Job }) {
  const cls = j.state === "ok" ? "ok" : j.state === "failed" ? "fail" : j.state === "running" || j.state === "queued" ? "run" : "plain";
  return <span className={`badge ${cls}`}>{j.state === "ok" ? "OK" : j.state[0].toUpperCase() + j.state.slice(1)}</span>;
}

export function Progress({ j }: { j: Job }) {
  if (!j.progress) return null;
  return <div className="progress" title={`${j.progress.pct}%`}><div style={{ width: `${j.progress.pct}%` }} /></div>;
}

/** Live log for one job: saved log on mount, then streamed lines. */
export function JobLog({ id, height }: { id: string; height?: number }) {
  const { jobLines, jobs } = useLive();
  // the saved log is tagged with its job id: when the view switches jobs, the old job's text is never shown under
  // the new one, and a slow answer for a job no longer selected is dropped (it used to overwrite the newer log)
  const [saved, setSaved] = useState<{ id: string; text: string; liveAt: number }>({ id: "", text: "", liveAt: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const j = jobs[id];
  const finished = !!j && !["running", "queued"].includes(j.state);
  const live = jobLines[id] ?? [];
  const liveLen = useRef(0);
  liveLen.current = live.length;
  useEffect(() => {
    let current = true;
    const at = liveLen.current; // lines streamed before this fetch are already in the saved log
    api<{ log: string }>(`/jobs/${id}/log`).then((r) => { if (current) setSaved({ id, text: r.log, liveAt: at }); }).catch(() => {});
    return () => { current = false; };
  }, [id, finished]);
  const mine = saved.id === id ? saved : { text: "", liveAt: 0 };
  const lines = finished ? mine.text : mine.text + live.slice(mine.liveAt).map((l) => l + "\n").join("");
  useEffect(() => { ref.current?.scrollTo(0, ref.current.scrollHeight); }, [lines]);
  return <div className="joblog" ref={ref} style={height ? { maxHeight: height } : undefined}>{lines || "(no output yet)"}</div>;
}

/** The latest job of a command for this video, with results and a log toggle. */
export function JobInline({ id, title }: { id: string | null | undefined; title?: string }) {
  const { jobs } = useLive();
  const [open, setOpen] = useState(false);
  if (!id || !jobs[id]) return null;
  const j = jobs[id];
  const running = j.state === "running" || j.state === "queued";
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row">
        <JobState j={j} />
        <span className="small">{title ?? j.label}</span>
        {j.summary && <span className="small muted">· {j.summary}</span>}
        <button className="small ghost right" onClick={() => setOpen(!open)}>{open ? "Hide log" : "Log"}</button>
      </div>
      {running && <Progress j={j} />}
      <CheckLines results={j.results} />
      {(open || (running && j.lane === "render")) && <JobLog id={j.id} height={260} />}
    </div>
  );
}

export function CheckLines({ results }: { results?: Job["results"] | null }) {
  if (!results) return null;
  const { ok, warn, error } = results;
  if (!ok.length && !warn.length && !error.length) return null;
  return (
    <div className="check-lines">
      {error.map((e, i) => <div key={"e" + i} className="e">ERROR {e}</div>)}
      {warn.map((e, i) => <div key={"w" + i} className="w">WARN&nbsp; {e}</div>)}
      {ok.map((e, i) => <div key={"o" + i} className="o">OK&nbsp;&nbsp;&nbsp; {e}</div>)}
    </div>
  );
}

// ---------- modal / lightbox ----------
export function Modal({ title, onClose, children, nav }: { title: string; onClose: () => void; children: ReactNode; nav?: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-label={title}>
        <div className="panel-head"><h2 style={{ margin: 0 }}>{title}</h2><div className="right modal-nav">{nav}<button className="ghost" onClick={onClose} aria-label="Close">✕</button></div></div>
        {children}
      </div>
    </div>
  );
}
/** What a lightbox opens: one picture or clip, and the group it steps through (owner, 2026-12-07). */
export type Zoom = { src: string; list?: string[] } | null;
const isVideo = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u);
const nameOf = (u: string) => decodeURIComponent(u.split("?")[0].split("/").pop() ?? "");
/** Full-screen picture or clip. With a list, ‹ › (or the arrow keys) step to the previous and next one without closing. */
export function Lightbox({ src, list, onClose }: { src: string; list?: string[]; onClose: () => void }) {
  const items = list?.length ? list : [src];
  const [i, setI] = useState(() => Math.max(0, items.indexOf(src)));
  const n = items.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (n > 1 && e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (n > 1 && e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, n]);
  const cur = items[i] ?? src;
  const stop = (e: RMouseEvent) => e.stopPropagation();
  return (
    <div className="lightbox" onClick={onClose}>
      {isVideo(cur)
        ? <video key={cur} src={cur} controls autoPlay loop muted onClick={stop} />
        : <img src={cur} alt="" />}
      {n > 1 && <>
        <button className="lb-nav lb-prev" aria-label="Previous" title="Previous (←)" onClick={(e) => { stop(e); go(-1); }}>‹</button>
        <button className="lb-nav lb-next" aria-label="Next" title="Next (→)" onClick={(e) => { stop(e); go(1); }}>›</button>
      </>}
      <div className="lb-bar" onClick={stop}>
        <span className="mono">{nameOf(cur)}</span>{n > 1 && <span className="faint"> · {i + 1} of {n}</span>}
        <button className="ghost" aria-label="Close" title="Close (Esc)" onClick={onClose}>✕</button>
      </div>
    </div>
  );
}

// ---------- editors ----------
/** Edit a whole text file through PUT /api/file (the server applies the editing rules). */
export function FileEditor({ path, initial, onSaved, onCancel, rows = 18 }: { path: string; initial: string; onSaved?: (r: any) => void; onCancel?: () => void; rows?: number }) {
  const { toast } = useLive();
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="col">
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={rows} spellCheck />
      {err && <div className="callout err">{err}</div>}
      <div className="row">
        <button className="primary" disabled={busy || text === initial} onClick={async () => {
          setBusy(true); setErr(null);
          try { const r = await put("/file", { path, content: text }); toast(`Saved ${path}`, "ok"); onSaved?.(r); }
          catch (e: any) { setErr(e.message); } finally { setBusy(false); }
        }}>Save</button>
        {onCancel && <button onClick={onCancel}>Cancel</button>}
        <span className="small faint">{path} · a backup is kept in ui/state/backups/</span>
      </div>
    </div>
  );
}

/** A disabled Claude button (phase 3) with the chat command to copy meanwhile. */
export function ClaudeHint({ label, command }: { label: string; command: string }) {
  return (
    <div className="row">
      <button disabled title="Claude runs from Studio arrive in session 2 (phase 3)">{label} (Claude)</button>
      <span className="small muted">For now, in Claude Code: <code>{command}</code></span>
      <CopyButton text={command} />
    </div>
  );
}

export function Confirm({ text, onYes, onClose, yes = "Yes" }: { text: ReactNode; onYes: () => void; onClose: () => void; yes?: string }) {
  return (
    <Modal title="Please confirm" onClose={onClose}>
      <div className="col">
        <div>{text}</div>
        <div className="row"><button className="primary" onClick={() => { onYes(); onClose(); }}>{yes}</button><button onClick={onClose}>Cancel</button></div>
      </div>
    </Modal>
  );
}
