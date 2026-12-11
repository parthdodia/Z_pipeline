import { useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { media, fmtSec, post, type BacklogCard, type Card, type NeedsYou } from "../api";
import { useData, useLive } from "../live";
import { CardBadges } from "../components/ui";
import { DiscardIdea } from "./Ideas";
import { BudgetBar } from "../components/budget";

interface BoardData { niche: string; cards: Card[]; backlog: BacklogCard[]; needsYou: NeedsYou }

export default function Board() {
  const { niche, archive, meta } = useLive();
  const { data, error, reload } = useData<BoardData>(`/board?niche=${encodeURIComponent(niche)}`);
  // uploaded videos leave the board; they are listed on the Uploaded page (top bar)
  const columns = (meta?.columns ?? []).filter((c) => c.key !== "uploaded");
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const uploaded = data.cards.filter((c) => c.column === "uploaded").length;
  const cards = data.cards.filter((c) => c.column !== "uploaded" && (archive || !c.archived));
  const hidden = data.cards.filter((c) => c.column !== "uploaded").length - cards.length;
  const openBacklog = data.backlog.filter((b) => !b.started);
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row">
        <h2 style={{ margin: 0 }}>Board: {niche}</h2>
        <span className="muted small">{cards.length} video{cards.length === 1 ? "" : "s"} in progress{hidden ? ` · ${hidden} archived (tick Archive to show)` : ""}{uploaded ? <> · {uploaded} uploaded (<Link to="/uploaded">see Uploaded</Link>)</> : null}</span>
      </div>
      <div className="board">
        {columns.map((col) => {
          const here = cards.filter((c) => c.column === col.key);
          return (
            <section key={col.key} className="column" aria-label={col.label}>
              <div className="column-head">{col.label}<span className="right faint">{here.length || ""}</span></div>
              <div className="column-body">
                {col.key === "idea" && openBacklog.length > 0 && (
                  <details className="backlog-group">
                    <summary>Backlog ({openBacklog.length})</summary>
                    {openBacklog.slice(0, 30).map((b) => (
                      <div key={b.line} className="mini-card row" style={{ gap: 4 }}>
                        <Link to={`/ideas?start=${b.line}`} style={{ color: "var(--text)", flex: 1, minWidth: 0 }} title={b.reason}>
                          <strong>{b.topic}</strong>{b.myth && <span className="faint"> · {b.myth}</span>}
                        </Link>
                        <DiscardIdea niche={niche} card={b} onDone={reload} />
                      </div>
                    ))}
                  </details>
                )}
                {here.map((c) => <VideoCard key={c.slug} c={c} onDone={reload} />)}
                {!here.length && col.key !== "idea" && <div className="empty">–</div>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function VideoCard({ c, onDone }: { c: Card; onDone: () => void }) {
  // what the video needs from the owner, said on the card (the first stage waiting for them)
  const need = c.stages.find((s) => s.state === "needs-you" || s.state === "stale");
  return (
    <Link to={`/video/${c.niche}/${c.slug}`} className={`card ${c.archived ? "archived" : ""}`} style={{ ["--nc" as any]: c.color }} title={c.next}>
      {c.thumb && <div className="thumb" style={{ backgroundImage: `url("${media(c.thumb)}")` }} />}
      <div className="body">
        <div className="title">{c.title}</div>
        <div className="slug">{c.slug}</div>
        <div className="small muted">{c.lengthSec ? `${c.lengthIsEstimate ? "~" : ""}${fmtSec(c.lengthSec)}` : ""}</div>
        <CardBadges c={c} />
        {c.budget && c.budget.cap != null && c.budget.spent > 0 && <BudgetBar spent={c.budget.spent} cap={c.budget.cap} compact />}
        {need && <div className="ask small"><strong>{need.label}:</strong> {need.detail}</div>}
        <DiscardVideo c={c} onDone={onDone} />
      </div>
    </Link>
  );
}

/**
 * Discard a video from any column (owner, 2026-11-30): its files move to archive/discarded/<niche>/<slug>-<time>/
 * with a manifest (nothing is deleted). Studio refuses it while a job runs, and for a video with a rendered final.
 */
function DiscardVideo({ c, onDone }: { c: Card; onDone: () => void }) {
  const { toast } = useLive();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const stop = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); };
  if (!ask) return <button className="small ghost" style={{ alignSelf: "flex-start" }} title="Take this video off the board (its files move to archive/discarded/)" onClick={(e) => { stop(e); setAsk(true); }}>Discard</button>;
  return (
    <span className="row" style={{ gap: 4 }} onClick={stop}>
      <span className="small muted">Discard?</span>
      <button className="small danger" disabled={busy} onClick={async (e) => {
        stop(e); setBusy(true);
        try { const r = await post<{ to: string }>(`/discard/${c.niche}/${c.slug}`, { confirm: c.slug }); toast(`Discarded ${c.title}: files moved to ${r.to}`, "ok"); onDone(); }
        catch (err: any) { toast(err.message, "err"); }
        finally { setBusy(false); setAsk(false); }
      }}>Yes</button>
      <button className="small" onClick={(e) => { stop(e); setAsk(false); }}>No</button>
    </span>
  );
}
