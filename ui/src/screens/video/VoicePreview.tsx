import { useEffect, useRef, useState, type RefObject } from "react";
import { ForceApprove } from "../../components/force";
import { media, fmtSec, post } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { CopyButton, JobInline, Markdown, nextCls } from "../../components/ui";
import { RequestChanges } from "../../components/claude";
import { MusicPanel } from "./Music";
import { SoundsPanel, SfxLevel, type SfxData } from "./Sounds";
import { useGate, type TabProps } from "../Video";
import { FixBox, JoinsButtons, SoundRepeats, SeekableButton, type FixPrefill } from "../../components/fix";

/**
 * v3.0: the voice speed for this video only (e.g. the Ramayan pace test at 1.0 while the niche's config stays at
 * 0.94). Saved in the status file (voice.speed) and passed to make_voice.py --speed; the voice is then out of date.
 */
function VoiceSpeed({ v, niche, slug, reload }: TabProps) {
  const { toast } = useLive();
  const cur = v.voiceSettings?.speed ?? null;
  const cfg = v.voiceSettings?.configSpeed ?? null;
  const [val, setVal] = useState<string>(cur != null ? String(cur) : "");
  const [busy, setBusy] = useState(false);
  const save = async (speed: number | null) => {
    setBusy(true);
    try { await post(`/voice-speed/${niche}/${slug}`, { speed }); toast(speed == null ? "Voice speed back to the niche's" : `Voice speed ${speed} for this video; run voice again`, "ok"); reload(); }
    catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  return (
    <div className="row small" style={{ gap: 6, marginBottom: 8 }}>
      <label className="row" style={{ gap: 6 }}>Voice speed for this video
        <input type="number" step={0.01} min={0.5} max={2} value={val} placeholder={cfg != null ? String(cfg) : ""} onChange={(e) => setVal(e.target.value)} style={{ width: 80 }} />
      </label>
      <button className="small" disabled={busy || val === "" || Number(val) === cur} onClick={() => save(Number(val))}>Save</button>
      {cur != null && <button className="small" disabled={busy} onClick={() => { setVal(""); void save(null); }}>Use the niche's ({cfg})</button>}
      <span className="faint">{cur != null ? `set to ${cur} (the niche's config: ${cfg})` : `the niche's config speed: ${cfg}`}</span>
    </div>
  );
}

export function VoiceTab({ v, niche, slug, reload }: TabProps) {
  const { run } = useLive();
  const jobs = useJobsFor(slug);
  const stage = v.stages.find((s: any) => s.key === "voice");
  const lastVoice = jobs.find((j) => j.command === "voice");
  // v3.0: names never block the voice; unchecked names are said as written (review them on the Script card)
  const unchecked: string[] = v.stages.find((s: any) => s.key === "names")?.names ?? [];
  const voice = v.voice;
  return (
    <div className="col" style={{ gap: 14 }}>
    <div className="grid2" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Voice</h3>{voice && <span className="small muted">{fmtSec(voice.total)} across {voice.scenes.length} scenes</span>}</div>
          <p className="small muted">{stage.detail}</p>
          {/* a per-video voice speed is a v3.0 setting; videos made before it keep the niche's speed (owner, 2026-12-08) */}
          {!v.legacy && <VoiceSpeed v={v} niche={niche} slug={slug} reload={reload} />}
          {unchecked.length > 0 && <div className="callout small" style={{ marginBottom: 8 }}>Said as written (no respelling set yet; nothing waits): {unchecked.join(", ")}</div>}
          <div className="row">
            <button className={`${stage.state === "done" ? "" : "primary"}${nextCls(v, "run-voice")}`} disabled={!v.storyboard || v.music?.pending || v.storyboard?.plan?.placeholders > 0}
              title={v.storyboard?.plan?.placeholders > 0 ? "Approve the clips (gate 3); fill then runs automatically" : v.music?.pending ? "A tune is being made for this video" : ""}
              onClick={() => run("voice", { slug })}>Run voice (make_voice.py)</button>
            {v.storyboard?.plan?.placeholders > 0 && <span className="small muted">{v.storyboard.plan.placeholders} scenes still show planned pictures; fill runs after gate 3.</span>}
            <span className="small faint">Writes the voiced storyboard, scene audio and captions. Never edited by hand.</span>
          </div>
          {lastVoice && <div style={{ marginTop: 10 }}><JobInline id={lastVoice.id} /></div>}
        </div>
        {voice && (
          <div className="panel">
            <div className="panel-head"><h3>Scenes</h3></div>
            {voice.voiceFile && <div className="row small" style={{ marginBottom: 8 }}><strong style={{ width: 90 }}>Whole voice</strong><audio controls preload="none" src={media(voice.voiceFile, voice.mtime)} /></div>}
            <table className="t">
              <tbody>
                {voice.scenes.map((s: any) => (
                  <tr key={s.id}>
                    <td><code>{s.id}</code><div className="small faint">{fmtSec(s.durationSec)}</div></td>
                    <td className="small" style={{ maxWidth: 260 }}>{s.narration || <em className="faint">(silent)</em>}</td>
                    <td>{s.audio && <audio controls preload="none" src={media(s.audio, voice.mtime)} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {voice.music && <p className="small muted" style={{ marginTop: 8 }}>Music: <code>{voice.music}</code> at {voice.musicVolume ?? "default"} volume</p>}
          </div>
        )}
      </div>
      <div className="panel">
        <div className="panel-head"><h3>Voice report</h3></div>
        {voice?.report ? <Markdown text={voice.report} /> : <div className="empty">No voice report yet.</div>}
      </div>
    </div>
    <MusicPanel v={v} niche={niche} slug={slug} reload={reload} />
    </div>
  );
}

/**
 * Keeps the preview's separate music track (render.mjs --preview) playing in step with the video, at
 * `gain` of the level it was rendered at: play, pause, seek, speed, mute and the player's own volume
 * all follow the video, and any drift over 0.12 s is corrected.
 */
function useMusicTrack(video: RefObject<HTMLVideoElement>, audio: RefObject<HTMLAudioElement>, gain: number, on: boolean) {
  const gainRef = useRef(gain);
  gainRef.current = gain;
  useEffect(() => {
    const vid = video.current, a = audio.current;
    if (!on || !vid || !a) return;
    const vol = () => { a.volume = Math.max(0, Math.min(1, gainRef.current * vid.volume)); a.muted = vid.muted; };
    const sync = () => { if (Math.abs(a.currentTime - vid.currentTime) > 0.12) a.currentTime = vid.currentTime; };
    const play = () => { a.currentTime = vid.currentTime; a.playbackRate = vid.playbackRate; vol(); a.play().catch(() => {}); };
    const pause = () => { a.pause(); a.currentTime = vid.currentTime; };
    const seek = () => { a.currentTime = vid.currentTime; };
    const rate = () => { a.playbackRate = vid.playbackRate; };
    const ev: [string, () => void][] = [["play", play], ["pause", pause], ["ended", pause], ["waiting", () => a.pause()],
      ["seeking", seek], ["seeked", () => { seek(); if (!vid.paused) a.play().catch(() => {}); }], ["ratechange", rate], ["timeupdate", sync], ["volumechange", vol]];
    for (const [e, f] of ev) vid.addEventListener(e, f);
    const resume = () => { if (!vid.paused) { sync(); a.play().catch(() => {}); } };
    vid.addEventListener("playing", resume);
    vol();
    if (!vid.paused) play();
    return () => { for (const [e, f] of ev) vid.removeEventListener(e, f); vid.removeEventListener("playing", resume); a.pause(); };
  }, [video, audio, on]);
  useEffect(() => { const vid = video.current, a = audio.current; if (on && vid && a) a.volume = Math.max(0, Math.min(1, gain * vid.volume)); }, [gain, on, video, audio]);
}

const dB = (x: number) => (x > 0 ? `${x >= 1 ? "+" : ""}${(20 * Math.log10(x)).toFixed(1)} dB` : "off");

export function PreviewTab({ v, reload, niche, slug }: TabProps) {
  const { run } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const jobs = useJobsFor(slug);
  const ref = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [note, setNote] = useState("");
  const [fixPrefill, setFixPrefill] = useState<FixPrefill | null>(null);
  const fixRef = useRef<HTMLDivElement>(null);
  const fixNote = (n: { t: number; text: string }) => { setFixPrefill({ key: Date.now(), text: n.text, at: n.t }); fixRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const mix = v.preview.mix as null | { stem: string; stemMtime: number; stemLevel: number; maxLevel: number; level: number; approvedLevel: number | null };
  const [level, setLevel] = useState<number>(mix?.level ?? 0.08);
  useEffect(() => { if (mix) setLevel(mix.level); }, [mix?.level, mix?.stemMtime]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = !!mix && Math.abs(level - mix.level) > 0.001;
  useMusicTrack(ref, audioRef, mix ? level / mix.stemLevel : 0, !!mix);
  // the sound effects' own track (owner, 2026-12-14), played the same way at the live sound level
  const sfx = (v.preview.sfx ?? null) as SfxData | null;
  const sfxAudioRef = useRef<HTMLAudioElement>(null);
  const [sfxLevel, setSfxLevel] = useState<number>(sfx?.level ?? 1);
  useEffect(() => { if (sfx) setSfxLevel(sfx.level); }, [sfx?.level, sfx?.stem?.mtime]); // eslint-disable-line react-hooks/exhaustive-deps
  const sfxDirty = !!sfx?.stem && Math.abs(sfxLevel - sfx.level) > 0.001;
  useMusicTrack(ref, sfxAudioRef, sfx?.stem ? sfxLevel / (sfx.stem.ref || 1) : 0, !!sfx?.stem);
  const stage = v.stages.find((s: any) => s.key === "preview");
  const lastPreview = jobs.find((j) => j.command === "preview");
  const lastFinal = jobs.find((j) => j.command === "final");
  const notes = v.preview.notes ?? [];
  const notesText = notes.map((n: any) => `- at ${n.t.toFixed(1)} s: ${n.text}`).join("\n");
  const seek = (t: number) => { if (ref.current) { ref.current.currentTime = t; ref.current.play().catch(() => {}); } };
  const saveLevel = () => call("preview", { action: "music-level", level }, `Music level ${level.toFixed(2)} saved; the final uses it`);
  const approve = async () => {
    if (dirty && !(await call("preview", { action: "music-level", level }))) return;
    if (sfxDirty && !(await call("preview", { action: "sfx", level: sfxLevel }))) return;
    await call("preview", { action: "approve" }, dirty ? `Music level ${level.toFixed(2)} saved and preview approved` : "Preview approved");
  };
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(300px, 420px) 1fr" }}>
      <div className="panel">
        {v.preview.path
          ? <video ref={ref} className="player" controls preload="metadata" src={media(v.preview.path, v.preview.mtime)} />
          : <div className="empty">No preview rendered yet.</div>}
        {mix && <audio ref={audioRef} preload="auto" src={media(mix.stem, mix.stemMtime)} />}
        {sfx?.stem && <audio ref={sfxAudioRef} preload="auto" src={media(sfx.stem.path, sfx.stem.mtime)} />}
        {v.preview.path && <p className="small faint" style={{ marginTop: 6 }}>{v.preview.path} · half resolution{mix ? " · music plays from its own track" : ""}{sfx?.stem ? " · sounds play from their own track" : ""}</p>}
        {mix && (
          <div className="col" style={{ gap: 6, marginTop: 8 }}>
            <label className="field">Music level: {level.toFixed(2)} <span className="faint">({dB(level / (mix.level || 0.01))} vs saved {mix.level})</span>
              <input type="range" min={0} max={mix.maxLevel} step={0.01} value={level} onChange={(e) => setLevel(+e.target.value)} aria-label="Music level" />
            </label>
            <div className="row">
              <button className="small" disabled={!dirty || !!busy} onClick={saveLevel}>Save level for the final</button>
              <button className="small ghost" disabled={!dirty} onClick={() => setLevel(mix.level)}>Reset to {mix.level}</button>
            </div>
            <span className="small faint">Changes are heard at once, with no new render. The saved level goes into the storyboard and the voiced storyboard, and the final is rendered with it. Saving a different level after approval clears the approval.</span>
          </div>
        )}
        {sfx?.stem && <SfxLevel sfx={sfx} level={sfxLevel} setLevel={setSfxLevel} call={call} busy={busy} />}
        {v.preview.path && !mix && v.preview.hasMusic && (
          <div className="callout small" style={{ marginTop: 8 }}>This preview has the music mixed in. Render the preview again to set the music level here without re-rendering.</div>
        )}
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Preview</h3></div>
          <p className="small muted">{stage.detail}</p>
          <div className="row">
            <button className={nextCls(v, "render-preview").trim()} disabled={!v.voice} onClick={() => run("preview", { slug })}>Render preview</button>
            {v.ok.previewOk
              ? <button disabled={!!busy} onClick={() => call("preview", { action: "clear" }, "Preview approval cleared")}>Clear approval</button>
              : <button className={`primary${nextCls(v, "approve-preview")}`} disabled={!!busy || !v.preview.path || stage.state === "stale"} onClick={approve}>{dirty ? `Approve at music level ${level.toFixed(2)}` : "Approve preview"}</button>}
            {!v.ok.previewOk && v.preview.path && <ForceApprove gate="preview" what="the preview (gate 4)" call={call} busy={busy}
              extra="It approves this render even if the voice or the preview is out of date; the final can then be rendered. Unsaved music or sound levels are not saved by it." />}
            <button className={`${v.ok.previewOk ? "primary" : ""}${nextCls(v, "render-final")}`} disabled={!v.ok.previewOk || dirty || sfxDirty}
              title={dirty ? "Save or reset the music level first" : v.ok.previewOk ? `Renders the next free -vN into FinalCut; never overwrites${mix ? `. Music at ${mix.level}` : ""}` : "Approve the preview first"}
              onClick={() => run("final", { slug })}>Render final</button>
            {v.ok.previewOk && dirty && <span className="small muted">The music level changed: save it (approve again) or reset it before the final.</span>}
          </div>
          <div className="col" style={{ marginTop: 10 }}>
            {lastPreview && <JobInline id={lastPreview.id} />}
            {lastPreview?.state === "failed" && /no frame found/i.test(lastPreview.summary ?? "") && <div className="row small">The render could not read a video frame: <SeekableButton slug={slug} /> then render again (or close other programs to free memory).</div>}
            {lastFinal && <JobInline id={lastFinal.id} />}
          </div>
        </div>
        <div className="panel" ref={fixRef}>
          <FixBox v={v} niche={niche} slug={slug} area="preview" reload={reload} prefill={fixPrefill}
            getTime={() => ref.current?.currentTime ?? null}
            placeholder="e.g. At the change to the beer scene the two pictures don't line up; or: the end doesn't loop back to the first picture." />
          <hr />
          <JoinsButtons v={v} slug={slug} />
        </div>
        {sfx && v.preview.path && <SoundsPanel sfx={sfx} slug={slug} video={ref} call={call} busy={busy} approved={!!v.ok.previewOk} />}
        {sfx && v.preview.path && (
          <div className="panel">
            <FixBox v={v} niche={niche} slug={slug} area="sounds" reload={reload} title="A sound is wrong?" getTime={() => ref.current?.currentTime ?? null}
              hint="Claude changes only the sound cues (which recording, its word, timing and level); Undo puts them back."
              placeholder="e.g. The horn comes in late on 'slays'; or: the river sound doesn't fit the beer scene." />
            <hr />
            <SoundRepeats v={v} slug={slug} />
          </div>
        )}
        <div className="panel">
          <div className="panel-head"><h3>Notes</h3><span className="small muted">timestamped, kept with the video</span>{notes.length > 0 && <span className="right"><CopyButton text={notesText} label="Copy notes for Claude" /></span>}</div>
          <div className="row">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should change here?" style={{ flex: 1 }} aria-label="Note"
              onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { call("preview", { action: "note", t: ref.current?.currentTime ?? 0, text: note }); setNote(""); } }} />
            <button disabled={!note.trim() || !v.preview.path} onClick={() => { call("preview", { action: "note", t: ref.current?.currentTime ?? 0, text: note }); setNote(""); }}>Note at current time</button>
          </div>
          <div className="col" style={{ gap: 4, marginTop: 8 }}>
            {!notes.length && <div className="empty">No notes. Pause the video where something needs fixing and add a note.</div>}
            {notes.map((n: any, i: number) => (
              <div key={i} className="row small">
                <button className="small" onClick={() => seek(n.t)}>{n.t.toFixed(1)} s</button>
                <span style={{ flex: 1 }}>{n.text}</span>
                <button className="small" onClick={() => fixNote(n)} title="Put this note in the Something's wrong box">Fix this</button>
                <button className="small ghost" onClick={() => call("preview", { action: "note-remove", index: i })} aria-label="Remove note">✕</button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <RequestChanges v={v} niche={niche} slug={slug} stage="storyboard" notes={notesText || undefined} title="Request changes (storyboard)"
            placeholder="What should change in the video? The timestamped notes go with it. Then run voice and render the preview again." />
        </div>
      </div>
    </div>
  );
}
