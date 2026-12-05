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

/** Final, Kit and Uploaded share one card on a video page (the other cards use the stage labels from the server). */
export const CARD_LABEL: Record<string, string> = { final: "Final Kit", kit: "Final Kit", uploaded: "Final Kit" };
/** Kit and Uploaded live under the Final Kit card. */
const MERGED_INTO_FINAL = ["kit", "uploaded"];
/** Names live on the Script card (owner, 2026-11-26). */
const MERGED_INTO_SCRIPT = ["names"];

/**
 * The cards across the top of a video page are the only way to switch views: Overview first, then
 * one per stage, with Final, Kit and Uploaded shown as one Final Kit card (its state is the first of
 * the three that is not done yet).
 */
function cardsFor(v: any) {
  const stages: any[] = v.stages;
  const finalGroup = stages.filter((s) => s.key === "final" || MERGED_INTO_FINAL.includes(s.key));
  const open = finalGroup.find((s) => s.state !== "done" && s.state !== "skipped");
  const finalCard = open ?? finalGroup[finalGroup.length - 1];
  // the Script card shows the script's state until it is approved, then the names' state
  const scriptGroup = stages.filter((s) => s.key === "script" || MERGED_INTO_SCRIPT.includes(s.key));
  const scriptCard = scriptGroup.find((s) => s.state !== "done" && s.state !== "skipped") ?? scriptGroup[0];
  const needs = v.needsYou ?? 0;
  return [
    { key: "overview", label: "Overview", cls: "overview", st: needs ? `${needs} need${needs === 1 ? "s" : ""} you` : "Summary", title: v.next },
    ...stages.filter((s) => !MERGED_INTO_FINAL.includes(s.key) && !MERGED_INTO_SCRIPT.includes(s.key)).map((s) => {
      const shown = s.key === "final" && finalCard ? finalCard : s.key === "script" && scriptCard ? scriptCard : s;
      const part = shown.key !== s.key ? shown.label : null; // e.g. "Kit" when the final is done but the kit is not
      return { key: s.key, label: CARD_LABEL[s.key] ?? s.label, cls: shown.state,
        st: part ? `${part} · ${stateLabel(shown)}` : stateLabel(shown), title: part ? `${part}: ${shown.detail}` : shown.detail };
    }),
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
  if (error) return <div className="col"><div className="callout err">{error}</div><Link to="/">Back to the board</Link></div>;
  if (!v) return <div className="muted">Loading…</div>;
  const go = (t: string) => nav(`/video/${niche}/${slug}/${t}`);
  // old links (…/kit, …/uploaded) open the Final Kit card, …/names the Script card
  const view = MERGED_INTO_FINAL.includes(tab) ? "final" : MERGED_INTO_SCRIPT.includes(tab) ? "script" : tab;
  const p = { v, reload, niche, slug };
  return (
    <div>
      <div className="video-head">
        <div className="col" style={{ gap: 4 }}>
          <div className="small muted"><Link to="/">Board</Link> / {niche}</div>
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
      {view === "overview" && <OverviewTab {...p} />}
      {view === "idea" && <IdeaTab {...p} />}
      {view === "sources" && <LoreTab {...p} />}
      {view === "script" && <ScriptTab {...p} />}
      {view === "art" && <ArtTab {...p} />}
      {view === "storyboard" && <StoryboardTab {...p} mode="plan" />}
      {view === "fill" && <StoryboardTab {...p} mode="fill" />}
      {view === "voice" && <VoiceTab {...p} />}
      {view === "preview" && <PreviewTab {...p} />}
      {view === "final" && <FinalTab {...p} />}
      </div>
    </div>
  );
}

export interface TabProps { v: any; reload: () => void; niche: string; slug: string }
