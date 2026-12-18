// The Sounds panel under the Preview card (owner, 2026-12-14): the sound-effect cues Fill chose, scene by scene,
// to tweak after the first preview: change, move, re-level, add or remove a sound, or use another recording for
// this video. The overall level is heard live over the preview's separate sound track (render.mjs --preview);
// a cue change is saved into both storyboards and then only that sound track is rendered again (seconds).
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { media } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { JobInline } from "../../components/ui";

type Cue = { sound: string; word?: string; at?: number; volume?: number };
type Scene = { id: string; start: number; durationSec: number; narration: string; picture: boolean; sfx: Cue[] };
type Sound = { id: string; loop: boolean; seconds: number; what: string; use: string; recorded: boolean; license: string; file: string; mtime: number | null };
type Candidate = { path: string; kind: string; seconds: number; title: string; author: string | null; page: string | null; licence: string };
export type SfxData = {
  auto: boolean; level: number; scenes: Scene[]; library: Sound[]; candidates: Record<string, Candidate[]>;
  split: boolean; stem: { path: string; mtime: number; ref: number } | null; stemCurrent: boolean;
};

const BED_DEFAULT = 0.35, SHOT_DEFAULT = 0.6;
const words = (s: string) => s.split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "")).filter(Boolean);
const base = (id: string) => id.replace(/-\d+$/, "");

/** One shared player for auditioning library sounds and candidates (one at a time). */
function usePlayer() {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(() => () => { ref.current?.pause(); }, []);
  const play = (src: string) => {
    if (!ref.current) { ref.current = new Audio(); ref.current.onended = () => setPlaying(null); }
    const a = ref.current;
    if (playing === src) { a.pause(); setPlaying(null); return; }
    a.src = src; a.currentTime = 0; a.play().catch(() => {}); setPlaying(src);
  };
  return { play, playing };
}

export function SoundsPanel({ sfx, slug, video, call, busy, approved }: {
  sfx: SfxData; slug: string; video: RefObject<HTMLVideoElement>;
  call: (gate: string, body: any, okText?: string) => Promise<boolean>; busy: string | null; approved: boolean;
}) {
  const { run } = useLive();
  const jobs = useJobsFor(slug);
  const player = usePlayer();
  const lib = useMemo(() => new Map(sfx.library.map((s) => [s.id, s])), [sfx.library]);
  const saved = useMemo(() => Object.fromEntries(sfx.scenes.map((s) => [s.id, s.sfx])), [sfx.scenes]);
  const [cues, setCues] = useState<Record<string, Cue[]>>(saved);
  useEffect(() => setCues(saved), [saved]);
  const dirtyIds = sfx.scenes.filter((s) => JSON.stringify(cues[s.id] ?? []) !== JSON.stringify(s.sfx)).map((s) => s.id);
  const [open, setOpen] = useState<string | null>(null); // "<scene>:<index>" whose other recordings are shown
  const [swap, setSwap] = useState<{ job: string; from: string; to: string } | null>(null);
  const lastStem = jobs.find((j) => j.command === "sfx-stem");
  const swapJob = swap ? jobs.find((j) => j.id === swap.job) : null;
  const total = sfx.scenes.reduce((n, s) => n + s.sfx.length, 0);

  const setScene = (id: string, list: Cue[]) => setCues((c) => ({ ...c, [id]: list }));
  const setCue = (id: string, i: number, patch: Partial<Cue>) =>
    setScene(id, (cues[id] ?? []).map((c, k) => { if (k !== i) return c; const n = { ...c, ...patch }; for (const key of Object.keys(n) as (keyof Cue)[]) if (n[key] === undefined || n[key] === "") delete n[key]; return n; }));
  const seek = (t: number) => { if (video.current) { video.current.currentTime = t; video.current.play().catch(() => {}); } };

  const save = async (list: Record<string, Cue[]>, ids: string[], text: string) => {
    const ok = await call("preview", { action: "sfx", scenes: Object.fromEntries(ids.map((id) => [id, list[id] ?? []])) }, text);
    if (ok && sfx.split) await run("sfx-stem", { slug }, { quiet: true });
    return ok;
  };

  // another recording for this video: when its adopt job is done, the cues of that sound use the new variant
  useEffect(() => {
    if (!swap || !swapJob || swapJob.state === "running" || swapJob.state === "queued") return;
    const s = swap;
    setSwap(null);
    if (swapJob.state !== "ok") return;
    const next = Object.fromEntries(Object.entries(cues).map(([id, l]) => [id, l.map((c) => (c.sound === s.from ? { ...c, sound: s.to } : c))]));
    const ids = Object.keys(next).filter((id) => next[id].some((c) => c.sound === s.to));
    save(next, ids, `This video now uses ${s.to} (another recording) in place of ${s.from}`);
  }, [swapJob?.state]); // eslint-disable-line react-hooks/exhaustive-deps

  const adoptOther = async (from: string, cand: Candidate) => {
    const b = base(from);
    let n = 2;
    while (lib.has(`${b}-${n}`)) n++;
    const job = await run("sfx-adopt", { slug, sound: from, candidate: cand.path, as: `${b}-${n}` });
    if (job) setSwap({ job, from, to: `${b}-${n}` });
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Sounds</h3>
        <span className="small muted">{total} sound{total === 1 ? "" : "s"} in {sfx.scenes.filter((s) => s.sfx.length).length} scenes · real CC0 recordings{sfx.auto ? " · added by Fill" : ""}</span>
      </div>
      {!sfx.split && total > 0 && (
        <div className="callout small">This preview has the sounds mixed in. Render the preview again to hear sound changes here within seconds; until then a change is saved and heard in the next preview.</div>
      )}
      {sfx.split && !sfx.stemCurrent && (
        <div className="callout small row" style={{ alignItems: "center" }}>
          <span style={{ flex: 1 }}>The preview's sound track is older than the saved sounds.</span>
          <button className="small" onClick={() => run("sfx-stem", { slug })}>Update sounds</button>
        </div>
      )}
      {lastStem && (lastStem.state === "running" || lastStem.state === "queued" || lastStem.state === "failed") && <JobInline id={lastStem.id} />}
      {swapJob && <JobInline id={swapJob.id} />}

      <div className="col" style={{ gap: 10, marginTop: 8 }}>
        {sfx.scenes.filter((s) => s.picture).map((s) => {
          const list = cues[s.id] ?? [];
          const w = words(s.narration);
          return (
            <div key={s.id} className="col" style={{ gap: 4, borderTop: "1px solid var(--line, #333)", paddingTop: 6 }}>
              <div className="row small" style={{ alignItems: "baseline" }}>
                <button className="small ghost" onClick={() => seek(s.start)} title="Play the preview from this scene">▶ {s.start.toFixed(1)} s</button>
                <strong>{s.id}</strong>
                <span className="faint" style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={s.narration}>{s.narration}</span>
                {dirtyIds.includes(s.id) && <span className="small muted">changed</span>}
              </div>
              {list.map((c, i) => {
                const e = lib.get(c.sound);
                const vol = c.volume ?? (e?.loop ? BED_DEFAULT : SHOT_DEFAULT);
                const key = `${s.id}:${i}`;
                const others = (sfx.candidates[base(c.sound)] ?? []).filter((x) => x.kind === (e?.loop ? "bed" : "shot"));
                return (
                  <div key={key} className="col" style={{ gap: 2, marginLeft: 12 }}>
                    <div className="row small" style={{ alignItems: "center", flexWrap: "wrap" }}>
                      <select value={c.sound} onChange={(ev) => setCue(s.id, i, { sound: ev.target.value })} aria-label="Sound">
                        {!e && <option value={c.sound}>{c.sound} (missing)</option>}
                        <optgroup label="Beds (loop under the scene)">
                          {sfx.library.filter((x) => x.loop).map((x) => <option key={x.id} value={x.id}>{x.id}{x.recorded ? "" : " (made in code)"}</option>)}
                        </optgroup>
                        <optgroup label="One-shots (once, on a word)">
                          {sfx.library.filter((x) => !x.loop).map((x) => <option key={x.id} value={x.id}>{x.id}{x.recorded ? "" : " (made in code)"}</option>)}
                        </optgroup>
                      </select>
                      {e && <button className="small ghost" onClick={() => player.play(media(e.file, e.mtime))} title={e.what}>{player.playing === media(e.file, e.mtime) ? "■" : "▶"}</button>}
                      <label className="row small" title="Level (beds about 0.2-0.45, one-shots 0.4-0.7)">vol
                        <input type="range" min={0} max={1.5} step={0.05} value={vol} onChange={(ev) => setCue(s.id, i, { volume: +ev.target.value })} style={{ width: 90 }} aria-label="Volume" />
                        <span className="faint" style={{ width: 30 }}>{vol.toFixed(2)}</span>
                      </label>
                      <label className="row small">on
                        <select value={c.word ?? ""} onChange={(ev) => setCue(s.id, i, { word: ev.target.value || undefined })} aria-label="Start on word">
                          <option value="">scene start</option>
                          {[...new Set(w)].map((x) => <option key={x} value={x}>“{x}”</option>)}
                        </select>
                      </label>
                      <label className="row small" title="Seconds after the word (or the scene start)">+
                        <input type="number" min={0} max={30} step={0.1} value={c.at ?? 0} onChange={(ev) => setCue(s.id, i, { at: +ev.target.value || undefined })} style={{ width: 56 }} aria-label="Offset seconds" /> s
                      </label>
                      {others.length > 0 && <button className="small ghost" onClick={() => setOpen(open === key ? null : key)}>{open === key ? "Hide" : "Other recordings"} ({others.length})</button>}
                      <button className="small ghost" onClick={() => setScene(s.id, list.filter((_, k) => k !== i))} aria-label="Remove sound">✕</button>
                    </div>
                    {e && <span className="small faint" style={{ marginLeft: 4 }}>{e.what}</span>}
                    {open === key && (
                      <div className="col small" style={{ gap: 2, marginLeft: 16 }}>
                        {others.map((o) => (
                          <div key={o.path} className="row" style={{ alignItems: "center" }}>
                            <button className="small ghost" onClick={() => player.play(media(o.path))}>{player.playing === media(o.path) ? "■" : "▶"}</button>
                            <span style={{ flex: 1 }}>{o.title} <span className="faint">· {o.seconds.toFixed(1)} s · {o.licence}{o.author ? ` · ${o.author}` : ""}</span>{o.page && <> · <a href={o.page} target="_blank" rel="noreferrer">source</a></>}</span>
                            <button className="small" disabled={!!swap || dirtyIds.length > 0} title={dirtyIds.length ? "Save or reset your other changes first" : "Adds it to the library as a variant for this video only; other videos keep theirs"}
                              onClick={() => adoptOther(c.sound, o)}>Use for this video</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {list.length < 4 && (
                <button className="small ghost" style={{ alignSelf: "flex-start", marginLeft: 12 }}
                  onClick={() => setScene(s.id, [...list, { sound: sfx.library.find((x) => x.recorded && !x.loop)?.id ?? sfx.library[0]?.id ?? "boom" }])}>+ Add sound</button>
              )}
            </div>
          );
        })}
      </div>

      <div className="row" style={{ marginTop: 10 }}>
        <button className="primary" disabled={!dirtyIds.length || !!busy}
          onClick={() => save(cues, dirtyIds, `Sounds saved${sfx.split ? "; updating the preview's sound track" : ""}${approved ? " (preview approval cleared)" : ""}`)}>
          Save sounds{dirtyIds.length ? ` (${dirtyIds.length} scene${dirtyIds.length === 1 ? "" : "s"})` : ""}
        </button>
        <button className="ghost" disabled={!dirtyIds.length} onClick={() => setCues(saved)}>Reset</button>
      </div>
      <p className="small faint" style={{ marginTop: 6 }}>
        Saved into the storyboard and the voiced storyboard (no new voice run); the final is rendered with them. Saving after approval clears the approval.
        "Other recordings" adds the pick as a variant for this video only.
      </p>
    </div>
  );
}

/** The overall sound-effects level, heard live over the preview's separate sound track. */
export function SfxLevel({ sfx, level, setLevel, call, busy }: {
  sfx: SfxData; level: number; setLevel: (n: number) => void;
  call: (gate: string, body: any, okText?: string) => Promise<boolean>; busy: string | null;
}) {
  const dirty = Math.abs(level - sfx.level) > 0.001;
  return (
    <div className="col" style={{ gap: 6, marginTop: 8 }}>
      <label className="field">Sound-effects level: {level.toFixed(2)}
        <input type="range" min={0} max={1} step={0.01} value={level} onChange={(e) => setLevel(+e.target.value)} aria-label="Sound-effects level" />
      </label>
      <div className="row">
        <button className="small" disabled={!dirty || !!busy} onClick={() => call("preview", { action: "sfx", level }, `Sound-effects level ${level.toFixed(2)} saved; the final uses it`)}>Save sound level</button>
        <button className="small ghost" disabled={!dirty} onClick={() => setLevel(sfx.level)}>Reset to {sfx.level}</button>
      </div>
    </div>
  );
}
