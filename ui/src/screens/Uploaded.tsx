import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { media, small, fmtSec, post, today } from "../api";
import { useData, useLive } from "../live";
import { RunResults } from "../components/runResults";

interface Result { date: string; platform: string; views: number; avgViewPct?: number | null; likes?: number | null; comments?: number | null; subsGained?: number | null; day?: number; viewedVsSwipedPct?: number | null; weakestBeat?: number | null; notes?: string; window?: string; avgWatchSec?: number | null; skipRatePct?: number | null; shares?: number | null; saves?: number | null; follows?: number | null }
interface UploadedVideo {
  niche: string; slug: string; title: string; archived: boolean; number: number | null; folder: string | null;
  date: string; daysAgo: number; youtube: string | null; instagram: string | null; durationSec: number | null;
  final: { file: string; path: string } | null; thumb: string | null; results: Record<string, Result>; resultsCount: number;
}

const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
/** the older videos of the two epics: their numbers as they stand are what the new format is compared with */
const isBaseline = (v: { niche: string }) => /^(ramayan|mahabharata)$/.test(v.niche);
const n = (x: number | null | undefined) => (x == null ? "–" : x.toLocaleString());

/** Latest results for one platform, or when to record them (about a week after upload). */
function ResultCell({ r, v }: { r?: Result; v: UploadedVideo }) {
  if (r) return (
    <div className="small">
      <strong>{n(r.views)}</strong> views{r.day != null && <span className="faint"> (day {r.day})</span>}{r.avgViewPct != null && <> · {r.avgViewPct}% viewed</>}{r.viewedVsSwipedPct != null && <> · {r.viewedVsSwipedPct}% viewed vs swiped</>}{r.weakestBeat != null && <> · weakest beat {r.weakestBeat}</>}
      <div className="faint">{[r.likes != null && `${n(r.likes)} likes`, r.comments != null && `${n(r.comments)} comments`, r.shares != null && `${n(r.shares)} shares`, r.saves != null && `${n(r.saves)} saves`, r.follows != null && r.subsGained == null && `+${n(r.follows)} follows`, r.subsGained != null && `+${n(r.subsGained)} subs`].filter(Boolean).join(" · ")}{r.likes != null || r.comments != null || r.subsGained != null || r.shares != null || r.saves != null || r.follows != null ? " · " : ""}{fmtDate(r.date)}</div>
    </div>
  );
  return <span className="small faint">{v.daysAgo >= 7 ? "record now" : `from ${fmtDate(new Date(Date.parse(v.date) + 7 * 86400000).toISOString().slice(0, 10))}`}</span>;
}

/**
 * The results log (day 7 since v3.0; 48 hours added 2026-12-29): two days and a week after upload, the owner types the numbers in here. The weakest beat
 * (from the retention graph) is read by /draft for the next scripts.
 */
function Day7Form({ v, onDone }: { v: UploadedVideo; onDone: () => void }) {
  const { toast } = useLive();
  const blank = { platform: "youtube", window: isBaseline(v) ? "baseline" : v.daysAgo >= 5 ? "7d" : "48h", date: today(), views: "", avgWatchSec: "", skipRatePct: "", shares: "", saves: "", follows: "", viewedVsSwipedPct: "", avgViewPct: "", likes: "", comments: "", weakestBeat: "", notes: "" };
  const [r, setR] = useState(blank);
  const [busy, setBusy] = useState(false);
  const f = (k: keyof typeof blank, label: string, w = 90, type = "number") => (
    <label className="field small">{label}<input type={type} value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} style={{ width: w }} /></label>
  );
  return (
    <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
      <label className="field small">Platform
        <select value={r.platform} onChange={(e) => setR({ ...r, platform: e.target.value })}><option value="youtube">YouTube</option><option value="instagram">Instagram</option></select>
      </label>
      <label className="field small">Reading
        <select value={r.window} onChange={(e) => setR({ ...r, window: e.target.value })}><option value="48h">48 hours</option><option value="7d">7 days</option>{isBaseline(v) && <option value="baseline">Baseline (numbers today)</option>}</select>
      </label>
      {f("date", "Date", 130, "date")}
      {f("views", "Views")}
      {r.platform === "youtube" && f("viewedVsSwipedPct", "Viewed vs swiped %")}
      {f("avgViewPct", "Avg viewed %")}
      {f("avgWatchSec", "Avg watch, s")}
      {r.platform === "instagram" && f("skipRatePct", "Skip rate %")}
      {f("likes", "Likes")}
      {f("shares", "Shares")}
      {f("saves", "Saves")}
      {f("follows", "Follows gained")}
      {f("comments", "Comments")}
      {f("weakestBeat", "Weakest beat (1-10)")}
      {f("notes", "Notes", 220, "text")}
      <button className="primary" disabled={busy || r.views === ""} onClick={async () => {
        setBusy(true);
        try { await post(`/results/${v.niche}/${v.slug}`, r); toast("Results recorded", "ok"); setR(blank); onDone(); }
        catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
      }}>Record</button>
    </div>
  );
}

export default function Uploaded() {
  const { data, error, reload } = useData<{ videos: UploadedVideo[] }>("/uploaded");
  const { niche: channel } = useLive();
  const [old, setOld] = useState(true);
  const [logging, setLogging] = useState<string | null>(null);
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const older = data.videos.filter((v) => v.niche !== channel).length;
  const vids = data.videos.filter((v) => old || v.niche === channel);
  const total = vids.reduce((a, v) => a + (v.durationSec ?? 0), 0);
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row">
        <h2 style={{ margin: 0 }}>Uploaded</h2>
        <span className="muted small">{vids.length} video{vids.length === 1 ? "" : "s"} · {fmtSec(total)} in total · results at 48 hours and 7 days: Log results on a row (or Final Kit › Record results)</span>
      </div>
      <RunResults onLog={(x) => { setOld(true); setLogging(`${x.niche}/${x.slug}`); setTimeout(() => document.getElementById(`up-${x.slug}`)?.scrollIntoView({ block: "center" }), 50); }} />
      <div className="row"><h3 style={{ margin: 0 }}>All uploaded videos</h3>
        <label className="row small muted" style={{ gap: 6 }}><input type="checkbox" checked={old} onChange={(e) => setOld(e.target.checked)} /> Older formats ({older})</label></div>
      {!vids.length ? <div className="panel"><div className="empty">Nothing uploaded yet. A video appears here once it is marked uploaded on its Final Kit card.</div></div> : (
        <div className="panel" style={{ overflowX: "auto" }}>
          <table className="t">
            <thead>
              <tr><th></th><th>#</th><th>Video</th><th>Uploaded</th><th>Length</th><th>YouTube</th><th>Instagram</th><th>Final file</th></tr>
            </thead>
            <tbody>
              {vids.map((v) => (
                <Fragment key={`${v.niche}/${v.slug}`}>
                <tr id={`up-${v.slug}`}>
                  <td>{v.thumb && <img src={small(240, v.thumb)} alt="" loading="lazy" style={{ width: 54, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4, display: "block" }} />}</td>
                  <td className="nowrap">{v.number ?? "–"}</td>
                  <td style={{ maxWidth: 300 }}>
                    <Link to={`/video/${v.niche}/${v.slug}/final`}><strong>{v.title}</strong></Link>
                    <div className="small faint">{v.niche === channel ? "The Epic Paradox" : `older format: ${v.niche}`}{v.archived ? " · archived" : ""}</div>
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
                  <td className="small">{v.final ? <a href={media(v.final.path)} target="_blank" rel="noreferrer" className="mono">{v.final.file}</a> : "–"}<div className="faint mono">{v.folder}</div>
                    <button className="small" style={{ marginTop: 4 }} onClick={() => setLogging(logging === `${v.niche}/${v.slug}` ? null : `${v.niche}/${v.slug}`)}>{logging === `${v.niche}/${v.slug}` ? "Close" : "Log results"}</button></td>
                </tr>
                {logging === `${v.niche}/${v.slug}` && <tr><td colSpan={8}><Day7Form v={v} onDone={() => { setLogging(null); reload(); }} /></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
