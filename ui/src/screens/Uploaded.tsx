import { Link } from "react-router-dom";
import { media, fmtSec } from "../api";
import { useData } from "../live";

interface Result { date: string; platform: string; views: number; avgViewPct?: number | null; likes?: number | null; comments?: number | null; subsGained?: number | null }
interface UploadedVideo {
  niche: string; slug: string; title: string; archived: boolean; number: number | null; folder: string | null;
  date: string; daysAgo: number; youtube: string | null; instagram: string | null; durationSec: number | null;
  final: { file: string; path: string } | null; thumb: string | null; results: Record<string, Result>; resultsCount: number;
}

const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
const n = (x: number | null | undefined) => (x == null ? "–" : x.toLocaleString());

/** Latest results for one platform, or when to record them (about a week after upload). */
function ResultCell({ r, v }: { r?: Result; v: UploadedVideo }) {
  if (r) return (
    <div className="small">
      <strong>{n(r.views)}</strong> views{r.avgViewPct != null && <> · {r.avgViewPct}% viewed</>}
      <div className="faint">{[r.likes != null && `${n(r.likes)} likes`, r.comments != null && `${n(r.comments)} comments`, r.subsGained != null && `+${n(r.subsGained)} subs`].filter(Boolean).join(" · ")}{r.likes != null || r.comments != null || r.subsGained != null ? " · " : ""}{fmtDate(r.date)}</div>
    </div>
  );
  return <span className="small faint">{v.daysAgo >= 7 ? "record now" : `from ${fmtDate(new Date(Date.parse(v.date) + 7 * 86400000).toISOString().slice(0, 10))}`}</span>;
}

export default function Uploaded() {
  const { data, error } = useData<{ videos: UploadedVideo[] }>("/uploaded");
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const vids = data.videos;
  const total = vids.reduce((a, v) => a + (v.durationSec ?? 0), 0);
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row">
        <h2 style={{ margin: 0 }}>Uploaded</h2>
        <span className="muted small">{vids.length} video{vids.length === 1 ? "" : "s"} · {fmtSec(total)} in total · results from Final Kit › Record results</span>
      </div>
      {!vids.length ? <div className="panel"><div className="empty">Nothing uploaded yet. A video appears here once it is marked uploaded on its Final Kit card.</div></div> : (
        <div className="panel" style={{ overflowX: "auto" }}>
          <table className="t">
            <thead>
              <tr><th></th><th>#</th><th>Video</th><th>Uploaded</th><th>Length</th><th>YouTube</th><th>Instagram</th><th>Final file</th></tr>
            </thead>
            <tbody>
              {vids.map((v) => (
                <tr key={`${v.niche}/${v.slug}`}>
                  <td>{v.thumb && <img src={media(v.thumb)} alt="" loading="lazy" style={{ width: 54, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4, display: "block" }} />}</td>
                  <td className="nowrap">{v.number ?? "–"}</td>
                  <td style={{ maxWidth: 300 }}>
                    <Link to={`/video/${v.niche}/${v.slug}/final`}><strong>{v.title}</strong></Link>
                    <div className="small faint">{v.niche}{v.archived ? " · archived" : ""}</div>
                  </td>
                  <td className="nowrap small">{fmtDate(v.date)}<div className="faint">{v.daysAgo === 0 ? "today" : `${v.daysAgo} day${v.daysAgo === 1 ? "" : "s"} ago`}</div></td>
                  <td className="nowrap small">{fmtSec(v.durationSec)}</td>
                  <td>
                    {v.youtube ? <a href={v.youtube} target="_blank" rel="noreferrer" className="small">Open on YouTube ↗</a> : <span className="small faint">no link</span>}
                    <ResultCell r={v.results.youtube} v={v} />
                  </td>
                  <td>
                    {v.instagram ? <a href={v.instagram} target="_blank" rel="noreferrer" className="small">Open on Instagram ↗</a> : <span className="small faint">no link</span>}
                    <ResultCell r={v.results.instagram} v={v} />
                  </td>
                  <td className="small">{v.final ? <a href={media(v.final.path)} target="_blank" rel="noreferrer" className="mono">{v.final.file}</a> : "–"}<div className="faint mono">{v.folder}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
