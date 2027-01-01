// The results of the run (docs/prd-hindu-epics-single-niche.md 9.3): every new video against the pass bar, averages by
// epic, hook type and send mode, the hook-type warning, the sequel hint, the review at 10 and 30, and the baseline.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api";
import { useData, useLive } from "../live";

type Mean = { n: number; avg: number | null };
type Reading = { date: string | null; views: number | null; skipRatePct: number | null; avgWatchSec: number | null; shares: number | null; likeRatePct: number | null } | null;
interface Group { key: string; platform?: string; videos: number; judged: number; passed: number; views: Mean; skipRatePct: Mean; avgWatchSec: Mean; shares: Mean; likeRatePct: Mean }
interface HookType { type: string; retired: boolean; warn: boolean; fails: number }
export interface RunData {
  niche: string; bar: { platform: string; window: string; skipRatePctBelow: number; minAvgWatchSec: number; minShares: number; sequelViews: number } | null;
  rows: { niche: string; slug: string; title: string; date: string; epic: string | null; hookType: string | null; sendMode: string | null; run: number | null; readings: Record<string, Record<string, Reading>>; verdict: string }[];
  averages: Record<"epic" | "hookType" | "sendMode", Group[]> | null; hookTypes: HookType[];
  sequels: { slug: string; title: string; platform: string; views: number; due: string }[];
  review: { at: number; uploaded: number; judged: number; passed: number; goOn: boolean | null } | null;
  baseline: { videos: number; missing: { niche: string; slug: string; title: string; needs: string[] }[]; averages: Group[] };
}
const cap = (x?: string | null) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : "–");
const PLATFORM: Record<string, string> = { youtube: "YouTube", instagram: "Instagram" };
const WINDOW: Record<string, string> = { "48h": "48 hours", "7d": "7 days" };
const day = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });

function useChoice(reload: () => void) {
  const { toast } = useLive();
  const [busy, setBusy] = useState(false);
  return { busy, choose: async (body: any, said: string) => {
    setBusy(true);
    try { await post("/channel", body); toast(said, "ok"); reload(); } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  } };
}

function HookLine({ h, reload }: { h: HookType; reload: () => void }) {
  const { busy, choose } = useChoice(reload);
  if (h.retired) return (
    <div className="callout small row">{cap(h.type)} hooks are retired.
      <button className="small right" disabled={busy} onClick={() => choose({ hookType: h.type, choice: "clear" }, `${cap(h.type)} hooks are back in use`)}>Use again</button></div>
  );
  if (!h.warn) return null;
  return (
    <div className="callout stale small row">
      <span><strong>{cap(h.type)} hooks missed the pass bar {h.fails} times in a row.</strong> Retire the type, or keep using it until the next result.</span>
      <span className="row right" style={{ gap: 6 }}>
        <button className="small" disabled={busy} onClick={() => choose({ hookType: h.type, choice: "retired" }, `${cap(h.type)} hooks retired`)}>Retire</button>
        <button className="small" disabled={busy} onClick={() => choose({ hookType: h.type, choice: "keep" }, `Keeping ${h.type} hooks`)}>Keep using</button>
      </span>
    </div>
  );
}

/** On the Script card: only says something when this script's hook type is failing or retired. Never blocks. */
export function HookTypeWarning({ type }: { type: string }) {
  const { data, reload } = useData<RunData>("/run-results");
  const h = data?.hookTypes.find((x) => x.type === type);
  return h ? <HookLine h={h} reload={reload} /> : null;
}

function Cell({ r }: { r: Reading }) {
  if (!r) return <span className="faint">–</span>;
  return (
    <div className="small">{r.views != null ? <><strong>{r.views.toLocaleString()}</strong> views</> : "no views"}
      <div className="faint">{[r.skipRatePct != null && `skip ${r.skipRatePct}%`, r.avgWatchSec != null && `watch ${r.avgWatchSec} s`, r.shares != null && `${r.shares} shares`, r.likeRatePct != null && `likes ${r.likeRatePct}%`].filter(Boolean).join(" · ")}</div>
    </div>
  );
}

/** An average, always with how many videos it rests on. */
const M = ({ m, unit = "" }: { m: Mean; unit?: string }) => (m.avg == null ? <span className="faint">–</span> : <>{m.avg.toLocaleString()}{unit} <span className="faint">({m.n})</span></>);

function Averages({ groups, first, judged }: { groups: Group[]; first: string; judged?: boolean }) {
  return (
    <table className="t small">
      <thead><tr><th>{first}</th><th>Videos</th>{judged && <th>Passed</th>}<th>Views</th><th>Skip rate</th><th>Avg watch</th><th>Shares</th><th>Like rate</th></tr></thead>
      <tbody>{groups.map((g) => (
        <tr key={`${g.key}/${g.platform ?? ""}`}><td>{cap(g.key)}{g.platform && ` · ${PLATFORM[g.platform]}`}</td><td>{g.videos}</td>{judged && <td>{g.judged ? `${g.passed} of ${g.judged}` : "no data"}</td>}
          <td><M m={g.views} /></td><td><M m={g.skipRatePct} unit="%" /></td><td><M m={g.avgWatchSec} unit=" s" /></td><td><M m={g.shares} /></td><td><M m={g.likeRatePct} unit="%" /></td></tr>
      ))}</tbody>
    </table>
  );
}

export function RunResults({ onLog }: { onLog: (v: { niche: string; slug: string }) => void }) {
  const { data, error, reload } = useData<RunData>("/run-results");
  const { busy, choose } = useChoice(reload);
  const [openBase, setOpenBase] = useState(false);
  useEffect(() => { if (data && !data.rows.length && data.baseline.missing.length) setOpenBase(true); }, [data?.rows.length, data?.baseline.missing.length]);
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted small">Loading the results…</div>;
  const { bar, rows, averages: avg, review, baseline: b } = data;
  return (
    <div className="col" style={{ gap: 10 }}>
      {review && (
        <div className="callout gold row">
          <span><strong>{review.at} videos are up: time to review.</strong> {review.judged ? `${review.passed} of ${review.judged} judged videos passed${review.uploaded > review.judged ? ` (${review.uploaded - review.judged} without numbers yet)` : ""}. ${review.goOn ? "At least half passed: carry on." : "Fewer than half passed: stop and review before spending more."}` : "No video has all three numbers yet, so nothing can be judged."}</span>
          <button className="small right" disabled={busy} onClick={() => choose({ reviewed: review.at }, "Review closed")}>Reviewed</button>
        </div>
      )}
      {data.hookTypes.map((h) => <HookLine key={h.type} h={h} reload={reload} />)}
      {data.sequels.map((s) => <div key={s.slug} className="callout ok small"><strong>{s.title}</strong> passed {bar!.sequelViews.toLocaleString()} views on {PLATFORM[s.platform]} ({s.views.toLocaleString()}). Sequel due by {day(s.due)}.</div>)}
      <div className="panel" style={{ overflowX: "auto" }}>
        <div className="panel-head"><h3>Results: The Epic Paradox</h3>
          {bar && <span className="small muted">Pass: {PLATFORM[bar.platform]} at {WINDOW[bar.window]}, skip rate under {bar.skipRatePctBelow}%, average watch {bar.minAvgWatchSec} s or more, {bar.minShares} shares or more</span>}</div>
        {!rows.length ? <div className="empty">No video of the new format is uploaded yet.</div> : (
          <table className="t">
            <thead><tr><th>Run</th><th>Video</th><th>Epic</th><th>Hook type</th><th>Send line</th><th>Instagram 48 h</th><th>Instagram 7 d</th><th>YouTube 48 h</th><th>YouTube 7 d</th><th>Result</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.slug}><td>{r.run ?? "–"}</td><td><Link to={`/video/${r.niche}/${r.slug}/final`}><strong>{r.title}</strong></Link></td><td>{cap(r.epic)}</td><td>{cap(r.hookType)}</td><td>{cap(r.sendMode)}</td>
                {["instagram", "youtube"].flatMap((p) => ["48h", "7d"].map((w) => <td key={p + w}><Cell r={r.readings[p][w]} /></td>))}
                <td><span className={`badge ${r.verdict === "pass" ? "ok" : r.verdict === "fail" ? "fail" : "plain"}`}>{r.verdict}</span></td></tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {avg && rows.length > 0 && (
        <div className="panel" style={{ overflowX: "auto" }}>
          <div className="panel-head"><h3>Averages</h3><span className="small muted">{PLATFORM[bar!.platform]} at {WINDOW[bar!.window]}; in brackets, how many videos have that number</span></div>
          <Averages groups={avg.epic} first="Epic" judged /><Averages groups={avg.hookType} first="Hook type" judged /><Averages groups={avg.sendMode} first="Send line" judged />
        </div>
      )}
      {b.videos > 0 && (
        <details className="panel" open={openBase} onToggle={(e) => setOpenBase((e.target as HTMLDetailsElement).open)}>
          <summary><strong>Baseline: the {b.videos} older Ramayana and Mahabharata videos</strong> <span className="small muted">{b.missing.length ? `${b.missing.length} still need numbers` : "all entered"}</span></summary>
          <p className="small muted">Their numbers as they stand today, to compare the new format with. They are never judged against the pass bar.</p>
          {b.averages.length > 0 && <Averages groups={b.averages} first="Epic" />}
          {b.missing.length > 0 && <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 8 }}>{b.missing.map((m) => <button key={m.slug} className="small" title={`Still needs: ${m.needs.map((p) => PLATFORM[p]).join(", ")}`} onClick={() => onLog(m)}>{m.title}</button>)}</div>}
        </details>
      )}
    </div>
  );
}
