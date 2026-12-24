// Fixes from Studio (owner, 2026-12-17; docs/prd-in-app-fixes.md): "Something's wrong" on every card (a Claude fix
// run for one video and one card, with Undo and escalation buttons), the instant fix buttons, and the rules check.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { media, post, fmtTime, type Job } from "../api";
import { useJobsFor, useLive } from "../live";
import { ClaudeJobView } from "./claude";
import { CopyButton, JobInline, Lightbox } from "./ui";

export type FixArea = "preview" | "storyboard" | "plan" | "art" | "sounds" | "script" | "sources" | "kit" | "job" | "pipeline";
export interface FixRecord {
  job: string; area: FixArea; kind: "fix" | "check"; message: string; at: number | null; scene: string | null; target: string | null; startedAt: string; undone: string | null;
  files: string[];
  changes: null | { endedAt: string; state: string; changed: string[]; added: string[]; notes: string[]; needs: { kind: "credits" | "script" | "voice" | "pipeline"; text: string }[];
    cause: string | null; images?: string[]; summary: string | null; costUsd: number | null };
}

const isFixJob = (j: Job, area: FixArea) => j.command === "claude" && j.args?.stage === "fix" && j.args?.area === area;
export const useFixJob = (slug: string, area: FixArea) => useJobsFor(slug).find((j) => isFixJob(j, area)) ?? null;
const busyJob = (j: Job | null) => !!j && (j.state === "running" || j.state === "queued");

/** Start a fix run. */
export function useStartFix(niche: string, slug: string) {
  const { run } = useLive();
  return (area: FixArea, args: { message?: string; at?: number | null; scene?: string | null; target?: string | null; kind?: "fix" | "check"; job?: string; from?: string }) =>
    run("claude", { stage: "fix", niche, slug, area, ...args });
}

export interface FixPrefill { key: number; text?: string; at?: number | null; scene?: string | null }

/**
 * The "Something's wrong" box: say what looks or sounds wrong (with the time or scene), and a Claude fix run for this
 * card finds the cause and fixes what it may; the latest fix of this card shows below with its Undo and next steps.
 */
export function FixBox({ v, niche, slug, area, title = "Something's wrong?", placeholder, hint, getTime, scenes, prefill, check, target, reload }: {
  v: any; niche: string; slug: string; area: FixArea; title?: string; placeholder?: string; hint?: string;
  /** the player's current time (Preview): the box fills it in */
  getTime?: () => number | null;
  /** scene ids to pick from */
  scenes?: string[];
  prefill?: FixPrefill | null;
  /** a "check only" button: Claude looks and reports, changes nothing */
  check?: { label: string; message: string };
  target?: string | null;
  reload: () => void;
}) {
  const start = useStartFix(niche, slug);
  const job = useFixJob(slug, area);
  const [text, setText] = useState("");
  const [at, setAt] = useState<string>("");
  const [scene, setScene] = useState<string>("");
  useEffect(() => {
    if (!prefill) return;
    if (prefill.text != null) setText(prefill.text);
    if (prefill.at != null) setAt(prefill.at.toFixed(1));
    if (prefill.scene != null) setScene(prefill.scene);
  }, [prefill?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const enabled = v.claude?.enabled !== false;
  const rec = (v.fixes as FixRecord[] | undefined)?.find((r) => r.area === area) ?? null;
  const busy = busyJob(job);
  const go = async (kind: "fix" | "check") => {
    const id = await start(area, {
      kind, message: kind === "check" && !text.trim() ? check?.message ?? "" : text.trim(),
      at: at === "" ? null : Number(at), scene: scene || null, target: target ?? null,
    });
    if (id && kind === "fix") setText("");
  };
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="panel-head" style={{ marginBottom: 0 }}>
        <h3>{title}</h3>
        <span className="small muted">{hint ?? "Claude finds the cause and fixes it in this card's files; Undo puts them back. It never approves, spends credits or changes code: for those it hands you a button."}</span>
      </div>
      <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder ?? "What looks or sounds wrong?"} aria-label="What is wrong" />
      <div className="row small">
        {getTime && (
          <label className="row" style={{ gap: 6 }}>At
            <input type="number" min={0} step={0.1} value={at} onChange={(e) => setAt(e.target.value)} style={{ width: 80 }} aria-label="Time in seconds" /> s
            <button className="small" onClick={() => { const t = getTime(); if (t != null) setAt(t.toFixed(1)); }}>Use the player's time</button>
          </label>
        )}
        {scenes && scenes.length > 0 && (
          <label className="row" style={{ gap: 6 }}>Scene
            <select value={scene} onChange={(e) => setScene(e.target.value)}>
              <option value="">(any)</option>
              {scenes.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="row">
        <button className="primary" disabled={!enabled || busy || !text.trim()} onClick={() => go("fix")}>Fix it (Claude)</button>
        {check && <button disabled={!enabled || busy} title={check.message} onClick={() => go("check")}>{check.label} (Claude)</button>}
        {!enabled && <span className="small muted">Claude runs are off (Settings).</span>}
        {busy && <span className="small muted">A fix for this card is running.</span>}
      </div>
      {job && (busy || !rec || rec.job !== job.id) && <ClaudeJobView j={job} />}
      {rec && <FixReport v={v} niche={niche} slug={slug} rec={rec} reload={reload} />}
    </div>
  );
}

/** What a fix run found and changed, with Undo and a button for each next step it could not take itself. */
export function FixReport({ v, niche, slug, rec, reload, compact }: { v: any; niche: string; slug: string; rec: FixRecord; reload: () => void; compact?: boolean }) {
  const { run, toast, jobs } = useLive();
  const start = useStartFix(niche, slug);
  const [zoom, setZoom] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const x = rec.changes;
  const job = jobs[rec.job];
  if (!x) return job ? <ClaudeJobView j={job} /> : <div className="small muted">Fix {rec.job} has not finished.</div>;
  const storyboardChanged = x.changed.some((p) => /storyboards\//.test(p));
  const undo = async () => {
    setBusy(true);
    try { const r = await post(`/fix-undo/${niche}/${slug}`, { job: rec.job }); toast(`Undone: ${r.restored.join(", ") || "nothing to put back"}`, "ok"); reload(); }
    catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  const images = (x.images ?? []).map((p) => media(p));
  return (
    <div className={`callout small ${rec.undone ? "" : x.state === "ok" ? "gold" : "err"}`} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div className="row">
        <strong>{rec.kind === "check" ? "Last check" : "Last fix"}</strong>
        <span className="faint">{fmtTime(x.endedAt)}{rec.at != null ? ` · at ${rec.at.toFixed(1)} s` : ""}{rec.scene ? ` · scene ${rec.scene}` : ""}{x.costUsd != null ? ` · $${x.costUsd.toFixed(2)}` : ""}</span>
        {rec.undone && <span className="badge plain">undone</span>}
        <Link className="right small" to={`/jobs/${rec.job}`}>Log</Link>
      </div>
      {!compact && rec.message && <div className="faint">You said: {rec.message}</div>}
      {x.cause && <div><b>Cause:</b> {x.cause}</div>}
      {x.summary && <div>{x.summary}</div>}
      <div><b>Changed:</b> {x.changed.length ? x.changed.join(", ") : "nothing"}</div>
      {x.notes.map((n, i) => <div key={i} className="muted">Studio: {n}</div>)}
      {images.length > 0 && (
        <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
          {images.map((u) => <img key={u} src={u} alt="" style={{ height: 90, cursor: "zoom-in", borderRadius: 4 }} onClick={() => setZoom(u)} />)}
        </div>
      )}
      {x.needs.map((n, i) => (
        <div key={i} className="row" style={{ gap: 6, alignItems: "flex-start" }}>
          <span className="badge plain">{{ credits: "needs credits", script: "needs the script", voice: "needs the voice", pipeline: "needs a pipeline change" }[n.kind]}</span>
          <span style={{ flex: 1 }}>{n.text}</span>
          {n.kind === "credits" && <><Link to={`/video/${niche}/${slug}/art`} className="small">Open the Art card</Link><CopyButton text={n.text} label="Copy the change" /></>}
          {n.kind === "script" && <button className="small" onClick={() => run("claude", { stage: "draft", niche, slug, mode: "resume", message: `From a fix on the ${rec.area} card: ${n.text}` })}>Send to the script (Claude)</button>}
          {n.kind === "voice" && <button className="small" onClick={() => run("voice", { slug })}>Run voice</button>}
          {n.kind === "pipeline" && <button className="small" onClick={() => start("pipeline", { message: `${rec.message || "(see the fix run)"}\n\nThe fix run on the ${rec.area} card found: ${n.text}`, from: rec.job })}>Write a proposal (Claude)</button>}
        </div>
      ))}
      {!rec.undone && (
        <div className="row">
          {storyboardChanged && v.voice && <button className="small primary" onClick={() => run("preview", { slug })}>Render preview</button>}
          {x.changed.length > 0 && <button className="small" disabled={busy} onClick={undo}>Undo this fix</button>}
          {x.needs.some((n) => n.kind === "pipeline") && <Link className="small" to="/proposals">Proposals</Link>}
        </div>
      )}
      {zoom && <Lightbox src={zoom} list={images} onClose={() => setZoom(null)} />}
    </div>
  );
}

/** Recheck joins (camera-led takes): today's join rule, written into both storyboards; or a report only. */
export function JoinsButtons({ v, slug }: { v: any; slug: string }) {
  const { run } = useLive();
  const last = useJobsFor(slug).find((j) => j.command === "joins");
  const filled = (v.storyboard?.scenes ?? []).filter((s: any) => s.visual).every((s: any) => s.visual.type === "clip" && s.visual.src);
  if (!v.nicheInfo?.takes || !v.voice || !filled) return null;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row">
        <button onClick={() => run("joins", { slug, write: true })} title="Cut each join half a second before its bridge peak, fade the next take in, close the loop (match_takes.py --write). Backups are kept.">Recheck joins</button>
        <button className="small" onClick={() => run("joins", { slug })}>Join report</button>
        <span className="small faint">Times every join between takes by today's rule. Free; render the preview again after.</span>
      </div>
      {last && <JobInline id={last.id} />}
      <JoinsStatus v={v} slug={slug} />
    </div>
  );
}

/** Seamless joins (owner, 2026-12-21; docs/seamless-joins.md): are the joins current, and did the preview check find
 * an abrupt change? Studio re-times stale joins before every render and checks every preview after it renders. */
function JoinsStatus({ v, slug }: { v: any; slug: string }) {
  const { run } = useLive();
  const j = v.joins;
  if (!j) return null;
  const cc = j.cutCheck;
  return (
    <div className={`callout small ${cc && !cc.ok ? "stale" : ""}`}>
      <div><b>Joins:</b> {j.current === false ? "out of date: they are re-timed by themselves before the next render" : j.current ? "timed for the current clips and voice" : "not a camera-led take video"}</div>
      <div className="row" style={{ gap: 8 }}>
        <span><b>Preview check:</b> {!cc ? "not run yet" : cc.ok ? "smooth, no abrupt changes" : `abrupt change at ${cc.pops.map((p: any) => `${p.t} s${p.join ? ` (into ${p.join.take})` : " (inside a take)"}`).join(", ")}`}</span>
        <button className="small right" title="Scan the rendered preview frame by frame for sudden jumps. Free." onClick={() => run("cut-check", { slug })}>Check the preview</button>
      </div>
      {cc?.stalls?.length > 0 && <div><b>Stalls:</b> the picture nearly stops at {cc.stalls.map((x: any) => `${x.t} s for ${x.sec} s (${x.join.what})`).join("; ")}. A transition that settles before it lands is trimmed by the joins step (its <i>until</i>); a take that opens from rest needs a remake with the camera already moving. Not fixed by itself.</div>}
      {cc && !cc.ok && j.needsRemake?.length === 0 && <div className="faint">Studio gives a join that pops the longest fade and renders the preview again by itself (once per join).</div>}
      {j.needsRemake?.length > 0 && <div>Still abrupt with the longest fade: {j.needsRemake.map((r: any) => `${r.t} s, where ${r.take} lands`).join("; ")}. Remake that take on the Art tab's Clips grid.</div>}
    </div>
  );
}

/** Check sound repeats (vary.py). */
export function SoundRepeats({ v, slug }: { v: any; slug: string }) {
  const { run } = useLive();
  const last = useJobsFor(slug).find((j) => j.command === "sfx-vary");
  if (!v.voice) return null;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row">
        <button className="small" onClick={() => run("sfx-vary", { slug })}>Check sound repeats</button>
        <span className="small faint">No recording twice, no bed longer than its loop.</span>
      </div>
      {last && <JobInline id={last.id} />}
    </div>
  );
}

/** Fix render files: a keyframe on every frame of each video the storyboard plays ("No frame found"). */
export function SeekableButton({ slug, label = "Fix render files" }: { slug: string; label?: string }) {
  const { run } = useLive();
  return <button className="small" onClick={() => run("seekable", { slug })} title="For the random &quot;No frame found at position&quot; render error: gives every video file a keyframe on every frame (originals kept). Then render again.">{label}</button>;
}

// ---------- the rules check ----------
type Tag = "length" | "script" | "words" | "labels" | "joins" | "speed" | "retake" | "sounds" | "names" | "voice" | "plan" | "storyboard" | "preview";
const TAG_LABEL: Record<Tag, string> = { length: "length", script: "script", words: "words", labels: "labels", joins: "joins", speed: "take speed", retake: "take landing", sounds: "sounds", names: "names", voice: "voice", plan: "plan", storyboard: "storyboard", preview: "preview" };
const parseLine = (s: string) => { const m = s.match(/^\[(\w+)\]\s*(.*)$/); return m ? { tag: m[1] as Tag, text: m[2] } : { tag: "storyboard" as Tag, text: s }; };

/** "Check against today's rules": every check on this video, each problem with the button that fixes it. */
export function RulesPanel({ v, niche, slug }: { v: any; niche: string; slug: string }) {
  const { run, jobs } = useLive();
  const start = useStartFix(niche, slug);
  const live = useJobsFor(slug).find((j) => j.command === "rules");
  const j = live ?? (v.lastRuns?.rules ? jobs[v.lastRuns.rules.id] ?? null : null);
  const running = busyJob(j);
  const res = j?.results ?? v.lastRuns?.rules?.results ?? null;
  const items: { tag: Tag; text: string; level: string }[] = res ? [...res.error.map((s: string) => ({ ...parseLine(s), level: "error" })), ...res.warn.map((s: string) => ({ ...parseLine(s), level: "warn" }))] : [];
  const action = (tag: Tag, text: string) => {
    const to = (card: string, label: string) => <Link className="small" to={`/video/${niche}/${slug}/${card}`}>{label}</Link>;
    switch (tag) {
      case "length": return v.length?.trimMessage ? <button className="small" onClick={() => run("claude", { stage: "draft", niche, slug, mode: "resume", message: v.length.trimMessage })}>Suggest trims (Claude)</button> : to("storyboard", "Scene Planning");
      case "script": return <button className="small" onClick={() => start("script", { message: `The script check says: ${text}` })}>Fix (Claude)</button>;
      case "words": return to("storyboard", "Update the words");
      case "labels": return <button className="small" onClick={() => run("claude", { stage: "labels", niche, slug, mode: "start" })}>Shorten labels (Claude)</button>;
      case "joins": return <button className="small" onClick={() => run("joins", { slug, write: true })}>Recheck joins</button>;
      case "speed": return <span className="small faint">a longer or new take fixes it</span>;
      case "retake": return to("art", "Open the Art card");
      case "sounds": return <button className="small" onClick={() => start("sounds", { message: `The sound check says: ${text}` })}>Fix (Claude)</button>;
      case "names": return to("script", "Names");
      case "voice": return <button className="small" onClick={() => run("voice", { slug })}>Run voice</button>;
      case "plan": return <button className="small" onClick={() => start("plan", { message: `The plan check says: ${text}` })}>Fix (Claude)</button>;
      case "preview": return <button className="small" onClick={() => run("preview", { slug })}>Render preview</button>;
      default: return <button className="small" onClick={() => start("storyboard", { message: `The storyboard check says: ${text}` })}>Fix (Claude)</button>;
    }
  };
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="panel-head" style={{ marginBottom: 0 }}>
        <h3>Today's rules</h3>
        <span className="small muted">every check on this video, each problem with the button that fixes it (free; about 30 s)</span>
      </div>
      <div className="row">
        <button disabled={running} onClick={() => run("rules", { niche, slug })}>Check against today's rules</button>
        {j && <span className="small faint">{running ? "checking…" : `last checked ${fmtTime(j.endedAt)}: ${j.summary ?? ""}`}</span>}
      </div>
      {!running && res && !items.length && <div className="callout small gold">Everything follows today's rules.</div>}
      {!running && items.length > 0 && (
        <table className="t">
          <tbody>
            {items.map((it, i) => (
              <tr key={i}>
                <td style={{ width: 92 }}><span className={`badge ${it.level === "error" ? "fail" : "plain"}`}>{TAG_LABEL[it.tag] ?? it.tag}</span></td>
                <td className="small">{it.text}</td>
                <td style={{ width: 170 }}>{action(it.tag, it.text)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/** Every fix run of this video, newest first, each with its report and Undo (Overview). */
export function FixHistory({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload: () => void }) {
  const list = (v.fixes ?? []) as FixRecord[];
  const [open, setOpen] = useState<string | null>(null);
  if (!list.length) return null;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="panel-head" style={{ marginBottom: 0 }}><h3>Fixes</h3><span className="small muted">from the cards' "Something's wrong" boxes</span></div>
      {list.map((r) => (
        <div key={r.job} className="col" style={{ gap: 4 }}>
          <button className="ghost small" style={{ textAlign: "left" }} onClick={() => setOpen(open === r.job ? null : r.job)}>
            {fmtTime(r.startedAt)} · {r.area}{r.kind === "check" ? " (check)" : ""} · {r.message ? r.message.slice(0, 80) : "diagnose"}{r.undone ? " · undone" : r.changes ? ` · ${r.changes.changed.length} file${r.changes.changed.length === 1 ? "" : "s"} changed` : " · running"}
          </button>
          {open === r.job && <FixReport v={v} niche={niche} slug={slug} rec={r} reload={reload} />}
        </div>
      ))}
    </div>
  );
}
