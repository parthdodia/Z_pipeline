import { useState, type MouseEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { media, fmtSec, post, lsGet, lsSet, type BacklogCard, type Card, type NeedsYou } from "../api";
import { useData, useLive } from "../live";
import { CardBadges } from "../components/ui";
import { DiscardIdea } from "./Ideas";
import { BudgetBar } from "../components/budget";

interface BoardData { niche: string; cards: Card[]; backlog: BacklogCard[]; needsYou: NeedsYou }

/** What each column is for, said under its name (an empty column then still tells you something). */
const COLUMN_HINT: Record<string, string> = {
  idea: "Ideas and fact sheets",
  script: "Gate 1: the script",
  plan: "Built after the script",
  art: "Gates 2 and 3: scenes, clips",
  voice: "Voice, music, gate 4",
  final: "Final render, gate 5",
};

/** The steps a card's progress strip shows, in order (names live on the Script card). */
const STRIP_SKIP = new Set(["names", "uploaded"]);

/**
 * The board (owner, 2026-12-11: it looked empty): every niche at once by default, with a niche filter, a
 * summary row, a column per step and picture cards with a progress strip. The niche filter is remembered.
 */
export default function Board() {
  const { archive, meta, setNiche, run, toast } = useLive();
  const [params, setParams] = useSearchParams();
  const niches = meta?.niches ?? [];
  const show = params.get("n") ?? lsGet("studio.boardNiche", "all");
  const pick = (n: string) => { lsSet("studio.boardNiche", n); setParams(n === "all" ? {} : { n }, { replace: true }); };
  const { data, error, reload } = useData<BoardData>(`/board?niche=${encodeURIComponent(show)}`);
  // uploaded videos leave the board; they are listed on the Uploaded page (top bar)
  const columns = (meta?.columns ?? []).filter((c) => c.key !== "uploaded");
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const live = data.cards.filter((c) => c.column !== "uploaded");
  const cards = live.filter((c) => archive || !c.archived);
  const hidden = live.length - cards.length;
  const uploaded = data.cards.filter((c) => c.column === "uploaded").length;
  const needs = cards.filter((c) => c.needsYou > 0 || c.outOfDate > 0 || c.failed).length;
  const running = cards.filter((c) => c.running).length;
  const spent = cards.reduce((t, c) => t + (c.budget?.spent ?? 0), 0);
  const openBacklog = data.backlog.filter((b) => !b.started);
  const colorOf = (n?: string) => niches.find((x) => x.name === n)?.color ?? "var(--gold)";
  return (
    <div className="col board-page" style={{ gap: 14 }}>
      <div className="board-top">
        <div className="col" style={{ gap: 2 }}>
          <h2 style={{ margin: 0 }}>Board</h2>
          <span className="small muted">Every video in progress, by step. Click a card to open it.</span>
        </div>
        <div className="niche-pills" role="tablist" aria-label="Niche">
          {[{ name: "all", color: "var(--muted)" }, ...niches].map((n) => (
            <button key={n.name} role="tab" aria-selected={show === n.name} className={`pill ${show === n.name ? "on" : ""}`} onClick={() => pick(n.name)}>
              {n.name !== "all" && <span className="dot" style={{ background: n.color }} />}
              {n.name === "all" ? "All niches" : n.name}
            </button>
          ))}
        </div>
      </div>
      <div className="stat-row">
        <Stat n={cards.length} label="in progress" note={hidden ? `${hidden} archived hidden` : undefined} />
        <Stat n={needs} label={needs === 1 ? "video waits for you" : "videos wait for you"} tone={needs ? "gold" : undefined} />
        <Stat n={running} label="running now" tone={running ? "run" : undefined} />
        <Stat n={openBacklog.length} label="ideas in the backlog" />
        <Stat n={uploaded} label="uploaded" link="/uploaded" />
        <Stat n={spent} label="credits spent on these" />
      </div>
      <div className="row small">
        <button className="small" disabled={!cards.length} title="Runs every check on each video shown, each problem with the button that fixes it (free; about 30 s a video). The results show on each card and its Overview."
          onClick={async () => { let n = 0; for (const c of cards) if (!c.archived && await run("rules", { niche: c.niche, slug: c.slug }, { quiet: true })) n++; toast(`Checking ${n} video${n === 1 ? "" : "s"} against today's rules`); }}>Check every video against today's rules</button>
        <span className="faint">A badge on each card says what is out of step with the pipeline as it is now; open the card's Overview for the fixes.</span>
      </div>
      {!cards.length && (
        <div className="callout gold row">
          <span className="small">No {show === "all" ? "" : `${show} `}videos in progress{openBacklog.length ? `; ${openBacklog.length} idea${openBacklog.length === 1 ? "" : "s"} wait in the backlog` : ""}.</span>
          <Link className="right small" to="/ideas" onClick={() => show !== "all" && setNiche(show)}>Start a video from Ideas →</Link>
        </div>
      )}
      <div className="board" style={{ gridTemplateColumns: `repeat(${columns.length || 1}, minmax(190px, 1fr))` }}>
        {columns.map((col) => {
          const here = cards.filter((c) => c.column === col.key);
          return (
            <section key={col.key} className={`column ${here.length ? "" : "is-empty"}`} aria-label={col.label}>
              <div className="column-head">
                <div className="col" style={{ gap: 0, minWidth: 0 }}>
                  <span>{col.label}</span>
                  <span className="hint">{COLUMN_HINT[col.key] ?? ""}</span>
                </div>
                <span className={`count ${here.length ? "has" : ""}`}>{here.length}</span>
              </div>
              <div className="column-body">
                {here.map((c) => <VideoCard key={`${c.niche}/${c.slug}`} c={c} showNiche={show === "all"} onDone={reload} />)}
                {!here.length && <div className="column-empty">Nothing at this step</div>}
                {col.key === "idea" && openBacklog.length > 0 && (
                  <details className="backlog-group">
                    <summary>Backlog ({openBacklog.length})</summary>
                    {openBacklog.slice(0, 40).map((b) => {
                      const bn = b.niche ?? show;
                      return (
                        <div key={`${bn}/${b.line}`} className="mini-card row" style={{ gap: 4 }}>
                          <Link to={`/ideas?start=${b.line}`} onClick={() => setNiche(bn)} style={{ color: "var(--text)", flex: 1, minWidth: 0 }} title={b.reason}>
                            {show === "all" && <span className="dot" style={{ background: colorOf(bn) }} />}
                            <strong>{b.topic}</strong>{b.myth && <span className="faint"> · {b.myth}</span>}
                          </Link>
                          <DiscardIdea niche={bn} card={b} onDone={reload} />
                        </div>
                      );
                    })}
                  </details>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ n, label, note, tone, link }: { n: number; label: string; note?: string; tone?: "gold" | "run"; link?: string }) {
  const nav = useNavigate();
  return (
    <div className={`stat ${tone ?? ""} ${link ? "clickable" : ""}`} onClick={link ? () => nav(link) : undefined}>
      <div className="n">{n.toLocaleString()}</div>
      <div className="l">{label}</div>
      {note && <div className="note">{note}</div>}
    </div>
  );
}

function VideoCard({ c, showNiche, onDone }: { c: Card; showNiche: boolean; onDone: () => void }) {
  // what the video needs from the owner, said on the card (the first stage waiting for them)
  const need = c.stages.find((s) => s.state === "needs-you" || s.state === "stale");
  const strip = c.stages.filter((s) => !STRIP_SKIP.has(s.key));
  const done = strip.filter((s) => s.state === "done" || s.state === "skipped").length;
  return (
    <Link to={`/video/${c.niche}/${c.slug}`} className={`card ${c.archived ? "archived" : ""} ${need ? "wants" : ""}`} style={{ ["--nc" as any]: c.color }} title={c.next}>
      <div className="thumb" style={c.thumb ? { backgroundImage: `url("${media(c.thumb)}")` } : undefined}>
        {!c.thumb && <span className="initial">{c.title.slice(0, 1)}</span>}
        <div className="shade" />
        {showNiche && <span className="niche-tag">{c.niche.charAt(0).toUpperCase() + c.niche.slice(1)}</span>}
        {c.lengthSec ? <span className="len">{c.lengthIsEstimate ? "~" : ""}{fmtSec(c.lengthSec)}</span> : null}
        <div className="title">{c.title}</div>
      </div>
      <div className="body">
        <div className="strip" title={`${done} of ${strip.length} steps done`}>
          {strip.map((s) => <span key={s.key} className={`seg ${s.state}`} title={`${s.label}: ${s.detail}`} />)}
        </div>
        <CardBadges c={c} />
        {c.rules && (c.rules.errors > 0 || c.rules.warns > 0) && <span className={`badge ${c.rules.errors ? "fail" : "plain"}`} title="From Check against today's rules: open the Overview for the fixes">{c.rules.errors ? `${c.rules.errors} to fix` : `${c.rules.warns} to look at`}</span>}
        {need
          ? <div className="ask small"><strong>{need.label}:</strong> {need.detail}</div>
          : <div className="next small">{c.next}</div>}
        {c.budget && c.budget.cap != null && c.budget.spent > 0 && <BudgetBar spent={c.budget.spent} cap={c.budget.cap} compact />}
        <div className="row foot"><span className="slug">{c.slug}</span><DiscardVideo c={c} onDone={onDone} /></div>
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
  if (!ask) return <button className="small ghost discard" title="Take this video off the board (its files move to archive/discarded/)" onClick={(e) => { stop(e); setAsk(true); }}>Discard</button>;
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
