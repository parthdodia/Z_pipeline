// Background score for one video (scripts/music/make_score.py): one is made by default when the
// storyboard plan is approved, in the style of the video's mythology with its climax on the plan's key
// action beat. The owner approves it, or regenerates until they like one.
import { useState } from "react";
import { media, post, put } from "../../api";
import { useJobsFor, useLive } from "../../live";
import { JobInline } from "../../components/ui";
import { useGate } from "../Video";
import { ElevenRun } from "../../components/claude";

const name = (p: string | null | undefined) => (p ? p.split("/").pop() : "");
const label = (m: any, key: string | null) => m.styles.find((s: any) => s.key === key)?.label ?? key ?? "?";

export function MusicPanel({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload: () => void }) {
  const { toast } = useLive();
  const { call, busy: gateBusy } = useGate(niche, slug, reload);
  const m = v.music;
  const jobs = useJobsFor(slug).filter((j) => j.command === "music");
  const [style, setStyle] = useState<string>(m?.style ?? m?.styles?.[0]?.key ?? "hindu");
  const [key, setKey] = useState("auto");
  const [climax, setClimax] = useState<string>("auto");
  const [span, setSpan] = useState<number>(m?.autoClimax?.scenes ?? 2);
  const [vol, setVol] = useState<number>(m?.chosenVolume ?? m?.nicheDefault?.volume ?? 0.1);
  const [busy, setBusy] = useState(false);
  if (!m) return null;
  const sbPath = v.storyboard?.path;
  const chosen = m.chosen as string | null;
  const usingOwn = !!chosen && chosen.startsWith(`assets/${slug}/music-`);
  const pending = m.pending || jobs.some((j) => j.state === "running" || j.state === "queued");
  // The niche default is copied to assets/<slug>/music.<ext> by the voice step.
  const voicedMatches = !m.inVoiced || (usingOwn ? m.inVoiced.src === chosen : /\/music\.\w+$/.test(m.inVoiced.src));
  const current = m.tracks.find((t: any) => t.src === chosen);
  const approved = usingOwn && m.approved?.file === name(chosen);
  const auto = m.autoClimax as { scene: string; scenes: number } | null;

  const tune = async (apply: boolean) => {
    try {
      await post(`/tune/${niche}/${slug}`, { style, key, apply, climax, climaxScenes: span });
      toast(apply ? `Making a new ${label(m, style)} score; it will be put in use when it is done.` : `Making a ${label(m, style)} score to compare.`);
    } catch (e: any) { toast(e.message, "err"); }
  };
  const choose = async (music: string | null, musicVolume?: number) => {
    if (!sbPath) return;
    setBusy(true);
    try {
      const r = await put("/file", { path: sbPath, audio: musicVolume === undefined ? { music } : { music, musicVolume } });
      toast(music ? `Music set to ${name(r.music)}. Approve it if you like it; run voice again before the preview.` : "Back to the niche's default music. Run voice again.", "ok");
      reload();
    } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  const scoreInfo = (t: any) => t?.score
    ? [t.score.mode && t.score.key ? `${t.score.mode} in ${t.score.key}` : null, t.score.bpm ? `${t.score.bpm} bpm` : null,
       t.score.climax ? `climax at ${t.score.climax}` : null].filter(Boolean).join(" · ")
    : null;

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Music</h3>
        <span className="small muted">a score for this video in the style of its mythology, its climax on the story's key action, under the voice</span>
        {usingOwn && <span className={`badge ${approved ? "ok" : "plain"} right`}>{approved ? "approved" : "not approved yet"}</span>}
      </div>
      {/* ElevenLabs niches (owner, 2026-12-21): two ElevenLabs takes, each looped at the video's length, listed below */}
      {v.eleven && (
        <div className="callout small col" style={{ gap: 6 }}>
          <span>This niche's music comes from ElevenLabs: two 70-second takes, each looped at the video's exact length; they appear in the list below to pick from.</span>
          <ElevenRun v={v} niche={niche} slug={slug} stage="music" label="Make the music (ElevenLabs)" primary={!usingOwn}
            disabledReason={!v.eleven.matches ? "Record the narration first (Scene Planning card)" : !v.eleven.voiced ? "Run voice first: the loop is cut to the voiced length" : null} />
        </div>
      )}
      {!m.nicheHasMusic && <div className="callout small">This niche has no background music in its config, so no score is made by default. You can still make one here.</div>}
      <div className="grid2">
        <div className="col">
          <h4>In use</h4>
          {usingOwn ? (
            <div className="col" style={{ gap: 6 }}>
              <div className="row small">
                <span className="badge ok">{current?.style ? label(m, current.style) : "this video's own"}</span>
                <span className="mono">{name(chosen)}</span> at {m.chosenVolume ?? "default"} volume
              </div>
              {scoreInfo(current) && <div className="small faint">{scoreInfo(current)}</div>}
              <audio controls preload="none" src={media(`renderer/public/${chosen}`, current?.mtime)} />
              <div className="row">
                {approved
                  ? <button className="small" disabled={gateBusy !== null} onClick={() => call("music", { action: "clear" }, "Music approval cleared")}>Unapprove</button>
                  : <button className="primary" disabled={gateBusy !== null || pending} onClick={() => call("music", {}, `Music approved: ${name(chosen)}`)}>Approve this tune</button>}
                <button disabled={!sbPath || pending} onClick={() => tune(true)}>Regenerate</button>
              </div>
            </div>
          ) : m.nicheDefault ? (
            <div className="col" style={{ gap: 6 }}>
              <div className="row small"><span className="badge plain">niche default</span><span className="mono">{m.nicheDefault.file}</span> at {m.nicheDefault.volume}</div>
              <span className="small faint">{m.nicheDefault.license}</span>
              <span className="small muted">{pending ? "This video's own score is being made." : "No score of its own in use. One is made by default when the storyboard plan is approved; or generate one now."}</span>
              {!pending && <div><button className="primary" disabled={!sbPath} onClick={() => tune(true)}>Generate score</button></div>}
            </div>
          ) : <div className="empty">No music yet.</div>}
          {pending && <div className="callout gold small">Making a score… Run voice waits until it is done.</div>}
          {m.inVoiced && !voicedMatches && !pending && (
            <div className="callout stale small">The last voice run used {name(m.inVoiced.src)}. Run voice again (top of this tab) so the new tune is used, then render the preview.</div>
          )}
          {usingOwn && (
            <div className="row" style={{ marginTop: 6 }}>
              <label className="field">Volume under the voice ({vol.toFixed(2)})
                <input type="range" min={0} max={0.3} step={0.01} value={vol} onChange={(e) => setVol(+e.target.value)} style={{ width: 220 }} />
              </label>
              <button className="small" disabled={busy || vol === m.chosenVolume} onClick={() => choose(chosen, vol)} style={{ alignSelf: "flex-end" }}>Save volume</button>
              <button className="small" disabled={busy} onClick={() => choose(null)} style={{ alignSelf: "flex-end" }}>Back to the niche default</button>
            </div>
          )}
          {jobs[0] && <JobInline id={jobs[0].id} />}
        </div>
        <div className="col">
          <h4>Score options</h4>
          <div className="row">
            <label className="field">Mythology
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                {m.styles.map((s: any) => <option key={s.key} value={s.key}>{s.label}{m.detected?.style === s.key ? " (detected)" : ""}</option>)}
              </select>
            </label>
            <label className="field">Key
              <select value={key} onChange={(e) => setKey(e.target.value)}>
                <option value="auto">Auto</option>
                {m.keys.map((k: string) => <option key={k} value={k}>{k.replace(/\d/g, "").replace("b", "♭")}</option>)}
              </select>
            </label>
          </div>
          <div className="row">
            <label className="field">Climax starts at
              <select value={climax} onChange={(e) => setClimax(e.target.value)}>
                <option value="auto">Auto{auto ? ` (${auto.scene}, ${auto.scenes} scenes)` : " (about two thirds in)"}</option>
                {(m.scenes ?? []).map((id: string) => <option key={id} value={id}>{id}</option>)}
                <option value="">No set scene (about two thirds in)</option>
              </select>
            </label>
            {climax !== "auto" && climax !== "" && (
              <label className="field">Lasts
                <select value={span} onChange={(e) => setSpan(+e.target.value)}>
                  {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} scene{n === 1 ? "" : "s"}</option>)}
                </select>
              </label>
            )}
          </div>
          <div className="small faint">
            {m.styles.find((s: any) => s.key === style)?.instruments}.
            {m.detected ? <> Detected <strong>{label(m, m.detected.style)}</strong> from: {m.detected.because.join(", ")}.</> : " No mythology detected from the idea or script; pick one."}
            {" "}Auto climax: the plan's first key action beat after the opening.
          </div>
          <div className="row">
            <button className={usingOwn ? "" : "primary"} disabled={!sbPath || pending} onClick={() => tune(true)}>{usingOwn ? "Regenerate (new score, use it)" : "Generate score (use it)"}</button>
            <button disabled={!sbPath || pending} onClick={() => tune(false)}>Make one to compare</button>
          </div>
          <span className="small faint">Each score is new (theme, mode, key and chords change each time): composed in code by scripts/music/make_score.py and played with the GeneralUser GS instruments (licensed for commercial music) through FluidSynth, so it is ours. It is as long as the video and follows the story: intro, theme, build, climax, the theme again, quiet ending. Old tunes are kept below; nothing is overwritten.</span>
        </div>
      </div>
      <h4 style={{ marginTop: 14 }}>This video's tunes</h4>
      {!m.tracks.length && <div className="empty">None yet.</div>}
      <table className="t">
        <tbody>
          {[...m.tracks].sort((a: any, b: any) => b.mtime - a.mtime).map((t: any) => (
            <tr key={t.file}>
              <td className="small" style={{ width: 300 }}>
                <div className="mono">{t.file}</div>
                {t.kind === "score"
                  ? <div className="faint">{label(m, t.style)} score · variation {t.seed}{scoreInfo(t) ? ` · ${scoreInfo(t)}` : ""}</div>
                  : t.style && <div className="faint">{label(m, t.style)} loop (old generator) · key {t.key === "auto" ? "auto" : String(t.key).replace("b", "♭")} · variation {t.seed}{t.seconds ? ` · ${t.seconds} s` : ""}</div>}
              </td>
              <td><audio controls preload="none" src={media(t.path, t.mtime)} /></td>
              <td style={{ width: 190 }}>
                {chosen === t.src
                  ? <span className={`badge ${approved ? "ok" : "plain"}`}>{approved ? "in use, approved" : "in use"}</span>
                  : <button className="small" disabled={busy || !sbPath} onClick={() => choose(t.src)}>Use this one</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small faint" style={{ marginTop: 8 }}>Changing the tune keeps the storyboard's approval (only the music changes); a different tune needs approving again. The voice step runs again to use it, and you hear it under the voice in the preview.</p>
    </div>
  );
}
