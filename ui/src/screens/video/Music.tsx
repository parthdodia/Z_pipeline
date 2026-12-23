// Background music for one video: ElevenLabs only (owner, 2026-12-23; the code-made score is retired). Make the music
// makes two 70 s ElevenLabs takes, each looped at the voiced video's exact length; the owner picks one and approves it.
// Tunes made before (code scores, series tunes) stay listed and playable, so older videos keep theirs.
import { useState } from "react";
import { media, put } from "../../api";
import { useJobsFor, useLive } from "../../live";
import { JobInline, nextCls } from "../../components/ui";
import { useGate } from "../Video";
import { ElevenRun } from "../../components/claude";

const name = (p: string | null | undefined) => (p ? p.split("/").pop() : "");
const isEleven = (f: string | null | undefined) => !!f && /(^|\/)music-eleven-/.test(f);

export function MusicPanel({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload: () => void }) {
  const { toast } = useLive();
  const { call, busy: gateBusy } = useGate(niche, slug, reload);
  const m = v.music;
  const jobs = useJobsFor(slug).filter((j) => j.command === "music");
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
  const E = m.eleven ?? {};
  const tracks = [...m.tracks].sort((a: any, b: any) => b.mtime - a.mtime);
  const elevenLoops = tracks.filter((t: any) => isEleven(t.file));
  const older = tracks.filter((t: any) => !isEleven(t.file));

  const choose = async (music: string | null, musicVolume?: number) => {
    if (!sbPath) return;
    setBusy(true);
    try {
      const r = await put("/file", { path: sbPath, audio: musicVolume === undefined ? { music } : { music, musicVolume } });
      toast(music ? `Music set to ${name(r.music)}. Approve it if you like it; run voice again before the preview.` : "Back to the niche's default music. Run voice again.", "ok");
      reload();
    } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  const row = (t: any, pick: boolean) => (
    <tr key={t.file}>
      <td className="small" style={{ width: 300 }}>
        <div className="mono">{t.file}</div>
        {!isEleven(t.file) && <div className="faint">made before ElevenLabs music (kept for the videos that use it)</div>}
      </td>
      <td><audio controls preload="none" src={media(t.path, t.mtime)} /></td>
      <td style={{ width: 190 }}>
        {chosen === t.src
          ? <span className={`badge ${approved ? "ok" : "plain"}`}>{approved ? "in use, approved" : "in use"}</span>
          : <button className={`small${pick ? nextCls(v, "pick-music") : ""}`} disabled={busy || !sbPath} onClick={() => choose(t.src)}>Use this one</button>}
      </td>
    </tr>
  );

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Music</h3>
        <span className="small muted">made with ElevenLabs for this video, looped at its exact length, under the voice</span>
        {usingOwn && <span className={`badge ${approved ? "ok" : "plain"} right`}>{approved ? "approved" : "not approved yet"}</span>}
      </div>
      <div className="callout small col" style={{ gap: 6 }}>
        <span>Two 70-second ElevenLabs takes from one prompt, each looped at the video's exact length; they appear below to pick from. Run voice once first (the loop is cut to the voiced length), then run voice again after picking.</span>
        <ElevenRun v={v} niche={niche} slug={slug} stage="music" label="Make the music (ElevenLabs)" primary={!elevenLoops.length}
          disabledReason={E.needTake ? "Record the narration first (Scene Planning card)" : !E.voiced ? "Run voice first: the loop is cut to the voiced length" : null} />
      </div>
      <div className="col">
        <h4>In use</h4>
        {usingOwn ? (
          <div className="col" style={{ gap: 6 }}>
            <div className="row small">
              <span className={`badge ${isEleven(chosen) ? "ok" : "plain"}`}>{isEleven(chosen) ? "ElevenLabs" : "made before ElevenLabs music"}</span>
              <span className="mono">{name(chosen)}</span> at {m.chosenVolume ?? "default"} volume
            </div>
            <audio controls preload="none" src={media(`renderer/public/${chosen}`, current?.mtime)} />
            <div className="row">
              {approved
                ? <button className="small" disabled={gateBusy !== null} onClick={() => call("music", { action: "clear" }, "Music approval cleared")}>Unapprove</button>
                : <button className="primary" disabled={gateBusy !== null || pending} onClick={() => call("music", {}, `Music approved: ${name(chosen)}`)}>Approve this music</button>}
            </div>
          </div>
        ) : m.nicheDefault ? (
          <div className="col" style={{ gap: 6 }}>
            <div className="row small"><span className="badge plain">niche default</span><span className="mono">{m.nicheDefault.file}</span> at {m.nicheDefault.volume}</div>
            <span className="small muted">No music of its own yet: make it with ElevenLabs above, then pick a loop.</span>
          </div>
        ) : <div className="empty">No music yet.</div>}
        {m.inVoiced && !voicedMatches && !pending && (
          <div className="callout stale small">The last voice run used {name(m.inVoiced.src)}. Run voice again (top of this tab) so the new music is used, then render the preview.</div>
        )}
        {usingOwn && (
          <div className="row" style={{ marginTop: 6 }}>
            <label className="field">Volume under the voice ({vol.toFixed(2)})
              <input type="range" min={0} max={0.3} step={0.01} value={vol} onChange={(e) => setVol(+e.target.value)} style={{ width: 220 }} />
            </label>
            <button className="small" disabled={busy || vol === m.chosenVolume} onClick={() => choose(chosen, vol)} style={{ alignSelf: "flex-end" }}>Save volume</button>
          </div>
        )}
        {jobs[0] && <JobInline id={jobs[0].id} />}
      </div>
      <h4 style={{ marginTop: 14 }}>ElevenLabs loops</h4>
      {!elevenLoops.length && <div className="empty">None yet: press Make the music.</div>}
      <table className="t"><tbody>{elevenLoops.map((t: any) => row(t, true))}</tbody></table>
      {older.length > 0 && (
        <details style={{ marginTop: 10 }}>
          <summary className="small muted">Older music ({older.length}), made before ElevenLabs music</summary>
          <table className="t"><tbody>{older.map((t: any) => row(t, false))}</tbody></table>
        </details>
      )}
      <p className="small faint" style={{ marginTop: 8 }}>Changing the music keeps the storyboard's approval (only the music changes); different music needs approving again. The voice step runs again to use it, and you hear it under the voice in the preview.</p>
    </div>
  );
}
