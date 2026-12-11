import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { post, fmtSec, lsGet, lsSet, setWriteLock } from "../api";
import { useData, useLive } from "../live";
import { CardBadges, stateLabel } from "../components/ui";
import { OverviewTab, IdeaTab } from "./video/Overview";
import { ScriptTab } from "./video/Script";
import { LoreTab } from "./video/Lore";
import { ArtTab } from "./video/Art";
import { StoryboardTab } from "./video/Storyboard";
import { VoiceTab, PreviewTab } from "./video/VoicePreview";
import { FinalTab } from "./video/Final";

/**
 * v3.0 video page timeline (2026-12-08): Overview, Idea, Fact sheet, Script, Art, Sound & Preview, Final Kit.
 * Each card groups stages; its state is the first of its stages that is not done yet. Art and Sound & Preview
 * have sub-views (the plan, the scenes and clips grid, the filled storyboard; the sound, the preview).
 */
const GROUPS: { key: string; label?: string; stages: string[]; subs?: { key: string; label: string; stages: string[] }[] }[] = [
  { key: "idea", stages: ["idea"] },
  { key: "sources", label: "Fact sheet", stages: ["sources"] },
  { key: "script", stages: ["script", "names"] },
  { key: "art", label: "Art", stages: ["storyboard", "art", "clips", "fill"], subs: [
    { key: "storyboard", label: "Scene plan", stages: ["storyboard"] },
    { key: "art", label: "Scenes & clips (gates 2 and 3)", stages: ["art", "clips"] },
    { key: "fill", label: "Storyboard (filled)", stages: ["fill"] },
  ] },
  { key: "voice", label: "Sound & Preview", stages: ["voice", "preview"], subs: [
    { key: "voice", label: "Sound", stages: ["voice"] },
    { key: "preview", label: "Preview (gate 4)", stages: ["preview"] },
  ] },
  { key: "final", label: "Final Kit", stages: ["final", "kit", "uploaded"] },
];
/** The card a stage (or an old link's tab) belongs to. */
export const groupOf = (tab: string) => GROUPS.find((g) => g.key === tab || g.stages.includes(tab))?.key ?? tab;
/** The sub-view a stage opens inside its card. */
const subOf = (tab: string) => { for (const g of GROUPS) for (const s of g.subs ?? []) if (s.key === tab || s.stages.includes(tab)) return s.key; return null; };
const openIn = (stages: any[]) => stages.find((s) => s.state !== "done" && s.state !== "skipped");

function cardsFor(v: any) {
  const stages: any[] = v.stages;
  const needs = v.needsYou ?? 0;
  return [
    { key: "overview", label: "Overview", cls: "overview", st: needs ? `${needs} need${needs === 1 ? "s" : ""} you` : "Summary", title: v.next },
    ...GROUPS.map((g) => {
      const mine = stages.filter((s) => g.stages.includes(s.key));
      if (!mine.length) return null;
      const shown = openIn(mine) ?? mine[mine.length - 1];
      const label = g.label ?? mine[0].label;
      const part = mine.length > 1 && shown.label !== label ? shown.label : null;
      return { key: g.key, label, cls: shown.state, st: part ? `${part} · ${stateLabel(shown)}` : stateLabel(shown), title: part ? `${part}: ${shown.detail}` : shown.detail };
    }).filter(Boolean) as { key: string; label: string; cls: string; st: string; title: string }[],
  ];
}

/** POST a gate action; returns true on success. */
export function useGate(niche: string, slug: string, reload: () => void) {
  const { toast } = useLive();
  const [busy, setBusy] = useState<string | null>(null);
  const call = useCallback(async (gate: string, body: any, okText?: string) => {
    setBusy(`${gate}:${body?.action ?? ""}`);
    try {
      await post(`/gate/${niche}/${slug}/${gate}`, body);
      if (okText) toast(okText, "ok");
      reload();
      return true;
    } catch (e: any) { toast(e.message, "err"); return false; } finally { setBusy(null); }
  }, [niche, slug, reload, toast]);
  return { call, busy };
}

export default function VideoPage() {
  const { niche = "", slug = "", tab = "overview" } = useParams();
  const nav = useNavigate();
  // An uploaded video is finished: its page is read-only, and what is still open shows as not needed, until the
  // owner reopens it here (remembered per video in this browser)
  const reopenKey = `studio.reopened.${niche}/${slug}`;
  const [reopened, setReopenedState] = useState(() => lsGet(reopenKey, "0") === "1");
  useEffect(() => setReopenedState(lsGet(reopenKey, "0") === "1"), [reopenKey]);
  const setReopened = (b: boolean) => { lsSet(reopenKey, b ? "1" : "0"); setReopenedState(b); };
  const { data: v, error, reload } = useData<any>(`/video/${niche}/${slug}${reopened ? "?live=1" : ""}`);
  const uploaded: { date: string } | null = v?.status?.uploaded ?? null;
  const locked = !!uploaded && !reopened;
  useEffect(() => {
    setWriteLock(locked ? "This video is uploaded, so its page is read-only. Click Reopen at the top of the page to change it." : null);
    return () => setWriteLock(null);
  }, [locked]);
  if (error) return <div className="col"><div className="callout err">{error}</div><Link to="/board">Back to the board</Link></div>;
  if (!v) return <div className="muted">Loading…</div>;
  const go = (t: string) => nav(`/video/${niche}/${slug}/${t}`);
  // a stage key in the link (…/clips, …/names, …/kit) opens its card, and its sub-view inside that card
  const view = tab === "overview" ? "overview" : groupOf(tab);
  const group = GROUPS.find((g) => g.key === view);
  const sub = group?.subs ? (subOf(tab) ?? group.subs[0].key) : null;
  const p = { v, reload, niche, slug };
  return (
    <div>
      <div className="video-head">
        <div className="col" style={{ gap: 4 }}>
          <div className="small muted"><Link to="/board">Board</Link> / {niche}</div>
          <h1>{v.title}</h1>
          <div className="row small muted">
            <code>{slug}</code>
            {v.lengthSec ? <span>{v.lengthIsEstimate ? "~" : ""}{fmtSec(v.lengthSec)}</span> : null}
            <CardBadges c={v} />
          </div>
        </div>
        <div className="right callout gold" style={{ maxWidth: 520 }}><strong>Next:</strong> {v.next}</div>
      </div>
      <div className="timeline" role="tablist" aria-label="Stages">
        {cardsFor(v).map((c) => (
          <button key={c.key} role="tab" aria-selected={c.key === view} className={`tl-step ${c.cls} ${c.key === view ? "current" : ""}`} onClick={() => go(c.key)} title={c.title}>
            <span className="lbl">{c.label}</span>
            <span className="st">{c.st}</span>
          </button>
        ))}
      </div>
      {uploaded && (
        <div className={`callout ${locked ? "" : "gold"} row finished-note`}>
          {locked
            ? <span className="small"><strong>Uploaded {uploaded.date}.</strong> This page is read-only, and anything still open here was not needed for this video. Recording results, the upload links and archiving still work.</span>
            : <span className="small"><strong>Reopened.</strong> Uploaded {uploaded.date}; changes are allowed again and open items count as needing you.</span>}
          <button className="small right" onClick={() => setReopened(!reopened)}>{locked ? "Reopen to change" : "Close again"}</button>
        </div>
      )}
      <div className={locked ? "finished" : undefined}>
      {group?.subs && (
        <div className="row" role="tablist" aria-label={`${group.label} views`} style={{ gap: 6, margin: "0 0 10px" }}>
          {group.subs.map((x) => {
            const st = openIn(v.stages.filter((s: any) => x.stages.includes(s.key))) ?? v.stages.find((s: any) => x.stages.includes(s.key));
            return <button key={x.key} role="tab" aria-selected={x.key === sub} className={`small ${x.key === sub ? "primary" : ""}`} onClick={() => go(x.key)} title={st?.detail}>{x.label}{st ? ` · ${stateLabel(st)}` : ""}</button>;
          })}
        </div>
      )}
      {view === "overview" && <OverviewTab {...p} />}
      {view === "idea" && <IdeaTab {...p} />}
      {view === "sources" && <LoreTab {...p} />}
      {view === "script" && <ScriptTab {...p} />}
      {view === "art" && sub === "art" && <ArtTab {...p} />}
      {view === "art" && sub === "storyboard" && <StoryboardTab {...p} mode="plan" />}
      {view === "art" && sub === "fill" && <StoryboardTab {...p} mode="fill" />}
      {view === "voice" && sub === "voice" && <VoiceTab {...p} />}
      {view === "voice" && sub === "preview" && <PreviewTab {...p} />}
      {view === "final" && <FinalTab {...p} />}
      </div>
    </div>
  );
}

export interface TabProps { v: any; reload: () => void; niche: string; slug: string }
