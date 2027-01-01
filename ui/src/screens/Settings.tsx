import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { post, type Settings, type ClaudeStage } from "../api";
import CreditUsage from "./CreditUsage";
import { useLive } from "../live";
import { CreditLine } from "../components/credits";
import TodoList from "./TodoList";
import NicheGuide from "./NicheGuide";

export default function SettingsScreen() {
  const { tab = "general" } = useParams();
  const nav = useNavigate();
  return (
    <div className="col" style={{ gap: 0 }}>
      <h2>Settings</h2>
      <div className="tabs" role="tablist">
        {[["general", "General"], ["niches", "Channel"], ["credits", "Credit usage"], ["todo", "To do"]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => nav(k === "general" ? "/settings" : `/settings/${k}`)}>{l}</button>
        ))}
      </div>
      {tab === "credits" ? <CreditUsage /> : tab === "niches" ? <NicheGuide /> : tab === "todo" ? <TodoList /> : <GeneralSettings />}
    </div>
  );
}

const MODEL_CHOICES: [string, string][] = [
  ["claude-sonnet-5-5", "Sonnet 5.5"], ["claude-opus-5-5", "Opus 5.5"], ["claude-fable-5-2", "Fable 5.2"], ["claude-haiku-5-5", "Haiku 5.5"],
];
const STAGE_MODELS: [string, string, string][] = [
  ["research", "Lore research", "recommended Opus: finds and reads the primary sources; every later step relies on it"],
  ["draftLore", "Draft script (from the lore)", "recommended Sonnet: writes from the approved dossier, no research"],
  ["draft", "Draft script (older videos, no dossier)", "recommended Opus: researches facts and sources itself"],
  ["names", "Names on the web", "recommended Sonnet: looks up how each name is said, after the script is approved"],
  ["art", "Art: sheets and painting prompts", "recommended Opus: its prompts spend OpenArt credits (paintings: it writes the prompts, then the next model paints them)"],
  ["artQuick", "Art: painting, clips and edits", "recommended Sonnet: submits the written prompts, waits, saves, reviews; clips and edits; half Opus's price"],
  ["audio", "ElevenLabs: narration and music", "recommended Sonnet: starts one ElevenLabs take, waits, saves it; writes the music prompt from the script"],
  ["storyboard", "Storyboard plan", "recommended Sonnet: copies the script, plans the paintings; the validator checks it"],
  ["fill", "Fill storyboard", "recommended Sonnet: puts the approved paintings in and sets the camera"],
  ["briefs", "Clip briefs", "recommended Sonnet: short motion briefs for the AI clips table (runs on its own when briefs are missing)"],
  ["publish", "Make kit", "recommended Sonnet: texts from the approved script"],
  ["ideas", "Get more ideas (backlog)", "recommended Sonnet: new backlog rows for one group, each checked in the source library"],
  ["fix", "Fixes: text (script, plan, sounds, kit, failed jobs)", "recommended Sonnet: the Something's wrong box on those cards; reads the checks and changes a few lines"],
  ["fixVisual", "Fixes: pictures (preview, storyboard, art)", "recommended Opus: it has to look at frames and judge what is wrong"],
  ["pipeline", "Pipeline proposals", "recommended Opus: proposes changes to the pipeline's code, applied only by your button"],
];

function GeneralSettings() {
  const { meta, reloadMeta, toast } = useLive();
  const [s, setS] = useState<Settings | null>(null);
  const [credits, setCredits] = useState("");
  const [perm, setPerm] = useState(() => ("Notification" in window ? Notification.permission : "unsupported"));
  useEffect(() => { if (meta) setS(meta.settings); }, [meta]);
  if (!s) return <div className="muted">Loading…</div>;
  const save = async (patch: Partial<Settings>) => {
    try { const r = await post<Settings>("/settings", patch); setS(r); reloadMeta(); toast("Settings saved", "ok"); }
    catch (e: any) { toast(e.message, "err"); }
  };
  return (
    <div className="col" style={{ maxWidth: 720 }}>
      <div className="panel col">
        <label className="row"><input type="checkbox" checked={s.sound} onChange={(e) => save({ sound: e.target.checked })} /> Chime when a job finishes or something needs you</label>
        <label className="row"><input type="checkbox" checked={s.notifications} onChange={(e) => save({ notifications: e.target.checked })} /> Windows notifications</label>
        <div className="row small muted" style={{ paddingLeft: 24 }}>
          Browser permission: {perm}
          {perm === "default" && <button className="small" onClick={async () => setPerm(await Notification.requestPermission())}>Allow notifications</button>}
          <span>When no Studio tab is open, the server shows a Windows notification itself.</span>
        </div>
        <label className="row"><input type="checkbox" checked={s.claudeRuns} onChange={(e) => save({ claudeRuns: e.target.checked })} /> Claude runs from Studio (draft, art, storyboard, kit) <span className="small faint">headless, using this PC's Claude Code login; each stage may only use its own tools</span></label>
        <div className="col" style={{ paddingLeft: 24, gap: 6 }}>
          <div className="small muted">Model per stage (applies to the next run). Price per million tokens in/out: Sonnet 5.5 $2/$10, Opus 5.5 $4/$20, Fable 5.2 $8/$40.</div>
          {STAGE_MODELS.map(([stage, label, why]) => (
            <label key={stage} className="row small">
              <span style={{ width: 120 }}>{label}</span>
              <select value={s.models[stage]} onChange={(e) => save({ models: { ...s.models, [stage]: e.target.value } })}>
                {MODEL_CHOICES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
              <span className="faint">{why}</span>
            </label>
          ))}
        </div>
        <div className="row">
          <label className="field">Port (next start)<input type="number" value={s.port} min={1024} max={65535} onChange={(e) => setS({ ...s, port: +e.target.value })} style={{ width: 120 }} /></label>
          <label className="field">Extra warning when an art estimate is above (credits, 0 = off)<input type="number" value={s.creditConfirmAbove} min={0} onChange={(e) => setS({ ...s, creditConfirmAbove: +e.target.value })} style={{ width: 160 }} /></label>
          <button style={{ alignSelf: "flex-end" }} onClick={() => save({ port: s.port, creditConfirmAbove: s.creditConfirmAbove })}>Save</button>
        </div>
      </div>
      <div className="panel col">
        <h3>OpenArt credits</h3>
        <div className="row"><CreditLine c={meta?.credits} /></div>
        {meta?.credits.source && <p className="small faint">{meta.credits.source}{meta.credits.plan ? ` · ${meta.credits.plan} plan` : ""}</p>}
        {meta?.credits.error && <div className="callout err small">The last check failed: {meta.credits.error}. The balance shown is the last one read. Check that the OpenArt connector is signed in for Claude Code, or type the balance below.</div>}
        <label className="row"><input type="checkbox" checked={s.creditChecks} onChange={(e) => save({ creditChecks: e.target.checked })} /> Read the balance from OpenArt when Studio starts and after every job
          <span className="small faint">a read-only Claude Haiku run, about 10 s and under 1 cent each; counted under Credit usage as "Balance checks"</span></label>
        <p className="small muted">Art runs also read it at their start and end. If OpenArt can't be reached, type the balance here.</p>
        <div className="row">
          <input type="number" min={0} value={credits} onChange={(e) => setCredits(e.target.value)} placeholder="balance" style={{ width: 140 }} aria-label="Credit balance" />
          <button disabled={credits === ""} onClick={async () => {
            try { await post("/credits", { balance: Number(credits) }); setCredits(""); reloadMeta(); toast("Balance saved", "ok"); } catch (e: any) { toast(e.message, "err"); }
          }}>Save balance</button>
        </div>
      </div>
      <div className="panel small muted">
        LoreScroll Studios listens on 127.0.0.1 only. State lives in <code>ui/state/</code> (jobs, logs, settings, backups); approvals live in each video's <code>ideas/&lt;niche&gt;/&lt;slug&gt;.status.json</code>.
      </div>
    </div>
  );
}
