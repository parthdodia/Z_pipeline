import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, post, type BacklogCard } from "../api";
import { useData, useLive } from "../live";
import { FileEditor, Modal } from "../components/ui";
import { ClaudeJobView } from "../components/claude";

interface BacklogData { path: string | null; cards: BacklogCard[]; groups: string[]; worksheet: string | null; ideas: IdeaFile[]; mix: { ramayana: number; mahabharata: number; next: string } | null }
const EPICS = ["ramayana", "mahabharata"], HOOK_TYPES = ["paradox", "bodily", "family"];
const cap = (x?: string | null) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : "");
interface IdeaFile { slug: string; path: string; text: string; hasScript: boolean; hasSources: boolean; title: string | null; topic: string | null; episode: number | null; rank: number | null; archived: boolean; epic: string | null; hookType: string | null }

/**
 * Discard a backlog idea (not started yet): the row leaves the backlog and its topic goes on the
 * file's "Discarded ideas" list. Two clicks, so a stray one does nothing.
 */
export function DiscardIdea({ niche, card, onDone }: { niche: string; card: BacklogCard; onDone?: () => void }) {
  const { toast } = useLive();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  if (card.started) return null;
  const stop = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); };
  if (!ask) return <button className="small ghost right" title="Remove this idea from the backlog" onClick={(e) => { stop(e); setAsk(true); }}>Discard</button>;
  return (
    <span className="row right" style={{ gap: 4 }} onClick={stop}>
      <span className="small muted">Discard?</span>
      <button className="small danger" disabled={busy} onClick={async (e) => {
        stop(e); setBusy(true);
        try { await post(`/backlog/${niche}/discard`, { line: card.line, topic: card.topic }); toast(`Discarded: ${card.topic}`, "ok"); onDone?.(); }
        catch (err: any) { toast(err.message, "err"); }
        finally { setBusy(false); setAsk(false); }
      }}>Yes</button>
      <button className="small" onClick={(e) => { stop(e); setAsk(false); }}>No</button>
    </span>
  );
}

/** "Get more ideas" for one backlog group: a Claude run that adds checked rows to that table only. */
function MoreIdeas({ niche, group }: { niche: string; group: string }) {
  const { run, jobs, meta } = useLive();
  const [count, setCount] = useState(5);
  const job = Object.values(jobs).filter((j) => j.command === "ideas" && j.args?.niche === niche && j.args?.group === group)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  const busy = job?.state === "running" || job?.state === "queued";
  const enabled = meta?.settings.claudeRuns !== false;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row" style={{ gap: 6 }}>
        <select value={count} onChange={(e) => setCount(+e.target.value)} disabled={busy} title="How many new ideas">
          {[3, 5, 10].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="small" disabled={busy || !enabled} title={enabled ? "Claude adds new ideas to this group, each checked in the source library" : "Claude runs are off (Settings)"}
          onClick={() => run("ideas", { niche, group, count })}>{busy ? "Getting ideas…" : "Get more ideas"}</button>
      </div>
      {job && (busy || !job.dismissed) && <ClaudeJobView j={job} />}
    </div>
  );
}

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().split(/[\s_-]+/).slice(0, 4).join("-").replace(/[^a-z0-9-]/g, "");

/** Fill the worksheet's first lines from a backlog row (the rest stays for /draft). */
function prefill(ws: string, c: BacklogCard | null) {
  if (!c) return ws;
  const put = (line: string, re: RegExp, val: string) => (re.test(line) && val ? `${line.replace(/\s+$/, "")} ${val}` : line);
  let hookDone = false;
  return ws.split("\n").map((l) => {
    let x = l;
    x = put(x, /^Figure:\s*$/, c.topic);
    x = put(x, /^Mythology and source text.*:\s*$/, [c.myth, c.source].filter(Boolean).join(": "));
    x = put(x, /^Everyone knows.*:\s*$/, c.everyoneKnows);
    x = put(x, /^The reason nobody knows:\s*$/, c.reason ? `${c.reason} (to verify)` : "");
    if (!hookDone && /^\s*1\.\s*$/.test(x) && c.hook) { x = `${x.replace(/\s+$/, "")} ${c.hook}`; hookDone = true; }
    return x;
  }).join("\n") + (c.watch ? `\nWatch out for: ${c.watch}` : "");
}

function StartForm({ niche, card, worksheet, onClose }: { niche: string; card: BacklogCard | null; worksheet: string | null; onClose: () => void }) {
  const { toast } = useLive();
  const nav = useNavigate();
  const [f, setF] = useState({
    slug: card ? slugify(card.topic) : "", topic: card ? [card.topic, card.reason && `: ${card.reason}`].filter(Boolean).join("") : "",
    for: "", point: "", epic: card?.epic ?? "", hookType: card?.hookType ?? "", worksheet: prefill(worksheet ?? "", card),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const slugOk = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug);
  // names are unique across every video ever made here (the server refuses a used one): say so while typing
  const [name, setName] = useState<{ slug: string; taken: string | null; suggest: string } | null>(null);
  useEffect(() => {
    if (!slugOk) { setName(null); return; }
    let live = true;
    const t = setTimeout(() => api<any>(`/name/${f.slug}`).then((r) => live && setName(r)).catch(() => {}), 250);
    return () => { live = false; clearTimeout(t); };
  }, [f.slug, slugOk]);
  const taken = name?.slug === f.slug ? name.taken : null;
  const ok = slugOk && !taken && f.topic.trim() && f.epic;
  return (
    <Modal title={card ? `Start this video: ${card.topic}` : "New idea"} onClose={onClose}>
      <div className="col">
        {card && <div className="callout small">Backlog row: everyone knows “{card.everyoneKnows}”. Source to open: {card.source || "–"}. Nothing in the backlog is verified; /draft checks it against the source.</div>}
        <div className="row">
          <label className="field" style={{ flex: 1 }}>Slug (file name)<input value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} placeholder="shiva-bow-test" /></label>
          <label className="field">Epic<select value={f.epic} onChange={(e) => setF({ ...f, epic: e.target.value })}><option value="">Choose</option>{EPICS.map((x) => <option key={x} value={x}>{cap(x)}</option>)}</select></label>
          <label className="field">Hook type<select value={f.hookType} onChange={(e) => setF({ ...f, hookType: e.target.value })}><option value="">Decide at the script</option>{HOOK_TYPES.map((x) => <option key={x} value={x}>{cap(x)}</option>)}</select></label>
        </div>
        {taken && <div className="callout stale small row">The name {f.slug} is already used by {taken}. <button className="small" onClick={() => setF({ ...f, slug: name!.suggest })}>Use {name!.suggest}</button></div>}
        <label className="field">Topic<input value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} /></label>
        <label className="field">For (who is watching)<input value={f.for} onChange={(e) => setF({ ...f, for: e.target.value })} placeholder="people who know the scene but not the reason" /></label>
        <label className="field">One point to remember<input value={f.point} onChange={(e) => setF({ ...f, point: e.target.value })} /></label>
        <label className="field">Worksheet (from niches/{niche}/script-guide.md §11)<textarea rows={16} value={f.worksheet} onChange={(e) => setF({ ...f, worksheet: e.target.value })} /></label>
        {err && <div className="callout err">{err}</div>}
        <div className="row">
          <button className="primary" disabled={!ok || busy} onClick={async () => {
            setBusy(true); setErr(null);
            try {
              const r = await post(`/ideas/${niche}`, { ...f, backlogLine: card?.line ?? null });
              toast(`Created ${r.idea}`, "ok");
              nav(`/video/${niche}/${r.slug}/idea`);
            } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
          }}>Create idea</button>
          <button onClick={onClose}>Cancel</button>
          <span className="small faint">Writes ideas/{niche}/{f.slug || "<slug>"}.md and its status file{card ? "; marks the backlog row" : ""}.</span>
        </div>
      </div>
    </Modal>
  );
}

type NextRow = { key: string; title: string; desc: string; tag: string | null; idea?: IdeaFile; card?: BacklogCard };

/**
 * The ideas not started yet, best first (owner, 2026-12-21): idea files with no fact sheet or script, by their
 * `- Rank: N` line, then their series episode (the posting order the owner set), then name; then the backlog's
 * open rows in the file's order. The epic the 2-to-1 mix asks for next comes first. Create starts the fact sheet run for an idea file, or the start form for a
 * backlog row.
 */
function CreateNext({ niche, ideas, cards, next, onStart }: { next: string | null; niche: string; ideas: IdeaFile[]; cards: BacklogCard[]; onStart: (c: BacklogCard) => void }) {
  const { run, meta, toast } = useLive();
  const nav = useNavigate();
  const claudeOn = meta?.settings.claudeRuns !== false;
  const big = 1e9;
  const rows: NextRow[] = [
    ...ideas.filter((i) => !i.hasSources && !i.hasScript && !i.archived)
      .sort((a, b) => (a.rank ?? big) - (b.rank ?? big) || (a.episode ?? big) - (b.episode ?? big) || a.slug.localeCompare(b.slug))
      .map((i) => ({ key: i.slug, title: i.title ?? i.slug, desc: i.topic ?? '', tag: [cap(i.epic), cap(i.hookType)].filter(Boolean).join(' · ') || 'Idea file', idea: i })),
    ...cards.filter((c) => !c.started)
      .map((c) => ({ key: `b${c.line}`, title: c.topic, desc: c.reason || c.everyoneKnows || c.hook, tag: [cap(c.epic), cap(c.hookType)].filter(Boolean).join(' · ') || c.group, card: c })),
  ];
  const epicOf = (r: NextRow) => r.idea?.epic ?? r.card?.epic;
  if (next) rows.sort((a, b) => Number(epicOf(b) === next) - Number(epicOf(a) === next));
  const create = async (r: NextRow) => {
    if (r.card) return onStart(r.card);
    const slug = r.idea!.slug;
    if (claudeOn) {
      try { await run('claude', { stage: 'research', niche, slug, mode: 'start' }); toast(`Writing the fact sheet: ${r.title}`, 'ok'); }
      catch (e: any) { toast(e.message, 'err'); return; }
    }
    nav(`/video/${niche}/${slug}/sources`);
  };
  return (
    <div className="panel">
      <div className="panel-head"><h3>Create next</h3><span className="small faint">best first; started videos are on the board</span></div>
      {!rows.length && <div className="empty">Nothing waiting. Add a new idea, or get more ideas in the backlog below.</div>}
      {!!rows.length && (
        <table className="t">
          <thead><tr><th style={{ width: '1%' }}>#</th><th style={{ width: '30%' }}>Title</th><th>Description</th><th style={{ width: '1%' }}></th></tr></thead>
          <tbody>
            {rows.map((r, k) => (
              <tr key={r.key}>
                <td className="faint">{k + 1}</td>
                <td>
                  {r.idea ? <Link to={`/video/${niche}/${r.idea.slug}/idea`}><strong>{r.title}</strong></Link> : <strong>{r.title}</strong>}
                  {r.tag && <div className="small faint">{r.tag}</div>}
                </td>
                <td className="small">{r.desc}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className={k === 0 ? 'primary' : ''} title={r.card ? 'Write the idea file from this backlog row' : claudeOn ? 'Start the fact sheet run (Claude) and open the video' : 'Claude runs are off (Settings): opens the video'}
                    onClick={() => create(r)}>Create</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function Ideas() {
  const { niche } = useLive();
  const [params, setParams] = useSearchParams();
  const { data, error, reload } = useData<BacklogData>(`/backlog/${niche}`);
  const [form, setForm] = useState<{ card: BacklogCard | null } | null>(null);
  const [editBacklog, setEditBacklog] = useState(false);
  const startLine = params.get("start");
  useEffect(() => {
    if (data && startLine) {
      const c = data.cards.find((x) => String(x.line) === startLine);
      if (c && !c.started) setForm({ card: c });
      setParams({}, { replace: true });
    }
  }, [data, startLine, setParams]);
  const groups = useMemo(() => {
    // every backlog table, in file order, even one left empty by discards (so it can be refilled)
    const g = new Map<string, BacklogCard[]>((data?.groups ?? []).map((h) => [h, []]));
    for (const c of data?.cards ?? []) g.set(c.group, [...(g.get(c.group) ?? []), c]);
    return [...g.entries()];
  }, [data]);
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row">
        <h2 style={{ margin: 0 }}>Ideas</h2>
        {data.mix && <span className="small muted" title="Two Ramayana videos for each Mahabharata one, counted from videos with a fact sheet or a script. A hint: start any idea you like."><span className="badge needs">Next: {cap(data.mix.next)}</span> begun so far: {data.mix.ramayana} Ramayana, {data.mix.mahabharata} Mahabharata</span>}
        <button className="primary right" onClick={() => setForm({ card: null })}>New idea</button>
      </div>
      <CreateNext niche={niche} next={data.mix?.next ?? null} ideas={data.ideas} cards={data.cards} onStart={(c) => setForm({ card: c })} />
      <div className="panel">
        <div className="panel-head"><h3>Idea files</h3></div>
        {!data.ideas.length && <div className="empty">No idea files yet.</div>}
        <div className="grid3">
          {data.ideas.map((i) => (
            <Link key={i.slug} to={`/video/${niche}/${i.slug}/idea`} className="mini-card" style={{ color: "var(--text)" }}>
              <div className="row"><strong className="mono">{i.slug}</strong>{i.hasScript && <span className="badge ok right">script</span>}</div>
              <pre className="small muted" style={{ maxHeight: 90, overflow: "hidden" }}>{i.text}</pre>
            </Link>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h3>Backlog</h3>{data.path && <code className="small faint">{data.path}</code>}
          {data.path && !editBacklog && <button className="right" onClick={() => setEditBacklog(true)}>Edit backlog</button>}
        </div>
        {editBacklog && data.path && <BacklogEditor path={data.path} onDone={() => { setEditBacklog(false); reload(); }} />}
        {!data.cards.length && <div className="empty">No backlog table yet (ideas/{niche}/backlog.md).</div>}
        {groups.map(([group, cards]) => (
          <div key={group} style={{ marginBottom: 14 }}>
            <div className="row" style={{ alignItems: "flex-start" }}>
              <h4 style={{ margin: "6px 0" }}>{group} <span className="faint small">({cards.filter((c) => !c.started).length} open)</span></h4>
              <div className="right"><MoreIdeas niche={niche} group={group} /></div>
            </div>
            {!cards.length && <div className="empty">No ideas in this group. Get more ideas, or add rows with Edit backlog.</div>}
            <div className="grid3">
              {cards.map((c) => (
                <div key={c.line} className="mini-card col" style={{ gap: 4, opacity: c.started ? 0.55 : 1 }}>
                  <div className="row"><strong>{c.topic}</strong>{c.epic ? <span className="badge plain">{cap(c.epic)}</span> : c.myth && <span className="badge plain">{c.myth}</span>}{c.hookType && <span className="badge plain">{cap(c.hookType)}</span>}<DiscardIdea niche={niche} card={c} onDone={reload} /></div>
                  {c.everyoneKnows && <div className="small"><span className="faint">Everyone knows:</span> {c.everyoneKnows}</div>}
                  {c.reason && <div className="small"><span className="faint">Reason (to verify):</span> {c.reason}</div>}
                  {c.source && <div className="small"><span className="faint">Source:</span> {c.source}</div>}
                  {c.hook && <div className="small"><span className="faint">Hook:</span> <em>{c.hook}</em></div>}
                  {c.watch && <div className="small"><span className="faint">Watch out:</span> {c.watch}</div>}
                  <div className="row" style={{ marginTop: 4 }}>
                    {c.started
                      ? <Link to={`/video/${niche}/${c.started}`} className="small">Started as {c.started} →</Link>
                      : <button className="small" onClick={() => setForm({ card: c })}>Start this video</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {form && <StartForm niche={niche} card={form.card} worksheet={data.worksheet} onClose={() => setForm(null)} />}
    </div>
  );
}

function BacklogEditor({ path, onDone }: { path: string; onDone: () => void }) {
  const { data } = useData<{ text: string }>(`/file?path=${encodeURIComponent(path)}`);
  if (!data) return <div className="muted">Loading…</div>;
  return <FileEditor path={path} initial={data.text} rows={26} onCancel={onDone} onSaved={onDone} />;
}
