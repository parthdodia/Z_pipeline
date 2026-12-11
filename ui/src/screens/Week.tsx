import { Link } from "react-router-dom";
import { media } from "../api";
import { useData, useLive } from "../live";
import { tabFor } from "../App";
import { BudgetBar } from "../components/budget";

interface WeekVideo {
  niche: string; slug: string; title: string; color: string; column: string; next: string; thumb: string | null;
  gate: string | null; gateDetail: string | null; running: boolean; failed: boolean; spent: number; cap: number | null; uploaded: boolean;
}
interface WeekData {
  weekOf: string; target: string; uploadedThisWeek: number; videos: WeekVideo[];
  batches: { key: string; label: string; videos: { niche: string; slug: string; title: string }[] }[];
}

// the stage each gate opens on a video page
const GATE_TAB: Record<string, string> = { script: "script", scenes: "art", clips: "clips", preview: "preview", kit: "final" };

/**
 * The week view (v3.0 home screen, 2026-12-08). Target 4-5 videos a week; gates are approved in batches by type
 * (all scripts in one sitting, all scene sets in one, and so on), so the batches come first.
 */
export default function Week() {
  const { meta } = useLive();
  const { data, error } = useData<WeekData>("/week");
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const col = (k: string) => meta?.columns.find((c) => c.key === k)?.label ?? k;
  const inProgress = data.videos.filter((v) => !v.uploaded);
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row">
        <h2 style={{ margin: 0 }}>This week</h2>
        <span className="muted small">from Monday {data.weekOf} · target {data.target} · {data.uploadedThisWeek} uploaded so far · {inProgress.length} in progress · <Link to="/board">Board</Link></span>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>Gates to approve, in batches</h3><span className="small muted">Approve all of one kind in one sitting. Nothing else waits for you.</span></div>
        <div className="row" style={{ gap: 10, alignItems: "stretch", flexWrap: "wrap" }}>
          {data.batches.map((b) => (
            <div key={b.key} className="panel" style={{ flex: "1 1 170px", margin: 0, padding: "10px 12px" }}>
              <div className="row small"><strong>{b.label}</strong><span className={`badge ${b.videos.length ? "needs" : "plain"} right`}>{b.videos.length}</span></div>
              {b.videos.length ? (
                <ul className="small" style={{ margin: "6px 0 0", paddingLeft: 16 }}>
                  {b.videos.map((v) => <li key={`${v.niche}/${v.slug}`}><Link to={`/video/${v.niche}/${v.slug}/${GATE_TAB[b.key] ?? "overview"}`}>{v.title}</Link></li>)}
                </ul>
              ) : <div className="small faint" style={{ marginTop: 6 }}>none waiting</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>Videos this week</h3><span className="small muted">credits spent against each video's cap</span></div>
        {!data.videos.length && <div className="empty">No videos in progress. Start one from <Link to="/ideas">Ideas</Link>.</div>}
        <div className="col" style={{ gap: 6 }}>
          {data.videos.map((v) => (
            <Link key={`${v.niche}/${v.slug}`} to={`/video/${v.niche}/${v.slug}/${v.gate ? tabFor(v.gate === "scenes" ? "art" : v.gate) : "overview"}`}
              className="row" style={{ gap: 10, color: "var(--text)", padding: "6px 8px", borderRadius: 6, background: "var(--panel-2)", borderLeft: `3px solid ${v.color}` }} title={v.next}>
              {v.thumb ? <div style={{ width: 34, height: 60, borderRadius: 4, background: `center/cover url("${media(v.thumb)}")`, flex: "none" }} /> : <div style={{ width: 34, height: 60, flex: "none" }} />}
              <div className="col" style={{ gap: 2, flex: 1, minWidth: 0 }}>
                <strong className="small">{v.title} <span className="faint" style={{ fontWeight: 400 }}>· {v.niche}</span></strong>
                <span className="small muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {v.uploaded ? "Uploaded this week" : v.gate ? v.gateDetail : v.next}
                </span>
              </div>
              <span className="badge plain">{v.uploaded ? "Uploaded" : col(v.column)}</span>
              {v.gate && <span className="badge needs">needs you</span>}
              {v.running && <span className="badge run">running</span>}
              {v.failed && <span className="badge fail">failed job</span>}
              <BudgetBar spent={v.spent} cap={v.cap} compact />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
