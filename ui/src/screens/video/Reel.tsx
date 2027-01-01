// The cards of a reel cut to music (niche cinematic; owner, 2026-12-26; docs/prd-cinematic-niche.md, section L for raps): shot sheet (gate 1),
// music and boards (gate 2), clips (gate 3), preview (gate 4). Data: v.reel from ui/server/cinematic.mjs.
import { useRef, useState, type ReactNode } from "react";
import { media, small, fmtSec, type Job } from "../../api";
import { useJobsFor, useLive } from "../../live";
import { JobInline, Lightbox, Modal, nextCls, type Zoom } from "../../components/ui";
import { ClaudeJobView, ClaudeRun, RequestChanges } from "../../components/claude";
import { BudgetBar } from "../../components/budget";
import { ForceApprove } from "../../components/force";
import { useGate, type TabProps } from "../Video";
import { post } from "../../api";

const CUT_LABEL: Record<string, string> = { hard: "cut", match: "match cut", flash: "flash", whip: "whip pan", wipe: "wipe", through: "one move into the next", black: "to black", bloom: "bloom of light" };
const SPEAKER: Record<string, string> = { lead: "lead", crowd: "crowd", both: "lead, crowd answers" };
const SECTION: Record<string, string> = { chorus: "chorus", verse1: "first verse", drop: "after the drop", verse2: "second verse", finale: "finale" };
const busyJob = (j: Job | null | undefined) => j?.state === "running" || j?.state === "queued";
const usePart = (slug: string, part: string) => useJobsFor(slug).find((j) => j.command === "claude" && j.args?.stage === "art" && j.args?.part === part) ?? null;
const useCmd = (slug: string, cmd: string) => useJobsFor(slug).find((j) => j.command === cmd) ?? null;

/** Confirm the credits, then start the run. */
function Spend({ v, title, unit, estimate, detail, onClose, onConfirm, children, firstNote = "" }: { children?: ReactNode; firstNote?: string; v: any; title: string; unit: "OpenArt" | "ElevenLabs"; estimate: number; detail: ReactNode; onClose: () => void; onConfirm: (note: string) => void }) {
  const [note, setNote] = useState(firstNote);
  const b = unit === "OpenArt" ? v.budget : v.reel?.eleven, cap = b?.cap ?? null, spent = b?.spent ?? 0;
  const over = cap != null && spent + estimate > cap;
  return (
    <Modal title={title} onClose={onClose}>
      <div className="col">
        <p className="small muted" style={{ margin: 0 }}>{detail}</p>
        {children}
        <div className="callout gold">Estimate: <strong>about {estimate.toLocaleString()} {unit} credits</strong>. Claude checks the real price and your balance first, and stops if it is more.</div>
        {cap != null && <BudgetBar spent={spent} cap={cap} adding={estimate} unit={unit} />}
        {b?.exempt && <p className="small muted" style={{ margin: 0 }}>{spent.toLocaleString()} {unit} credits spent so far. This video is older than the cap, so it has none.</p>}
        {over && <div className="callout err small">Over the {cap.toLocaleString()}-credit {unit} cap for this video: Studio refuses this run.</div>}
        <label className="field">A note for this run (optional)<textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. In C5 the bow is in the wrong hand." /></label>
        <div className="row">
          <button className="primary" disabled={over} onClick={() => { onConfirm(note.trim()); onClose(); }}>Confirm and start</button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  );
}

function Problems({ p }: { p: any }) {
  if (!p) return null;
  return (
    <div className="col" style={{ gap: 6 }}>
      {p.errors.length > 0 && <div className="callout err small"><strong>{p.errors.length} problem{p.errors.length === 1 ? "" : "s"} to fix</strong><ul className="md">{p.errors.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>}
      {p.warnings.length > 0 && <div className="callout stale small"><strong>Worth a look</strong><ul className="md">{p.warnings.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>}
      {!p.errors.length && !p.warnings.length && <div className="callout small">Every check passes: verses, quotes, lengths, cuts and the credit cap.</div>}
    </div>
  );
}

/** The spoken prologue of a rap reel (owner, 2026-12-28): its words, verses and picture live in the shot sheet. */
function PrologueEditor({ v, reload, niche, slug }: TabProps) {
  const { toast } = useLive();
  const r = v.reel, p = r.prologue;
  const [f, setF] = useState<null | { text: string; facts: string; clip: string }>(null);
  const [saving, setSaving] = useState(false);
  const words = (x: string) => x.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const save = async (body: { text: string; facts?: string; clip?: string }) => {
    setSaving(true);
    try { await post(`/prologue/${niche}/${slug}`, body); toast(body.text ? "Prologue saved" : "Prologue removed", "ok"); setF(null); reload(); } catch (e: any) { toast(e.message, "err"); }
    setSaving(false);
  };
  const open = () => setF({ text: p.text ?? "", facts: (p.facts ?? []).join(", "), clip: p.clip ?? r.doc.clips[0]?.id ?? "" });
  return (
    <div className="panel">
      <div className="panel-head"><h3>Prologue</h3><span className="small muted">spoken before the rap; the rap comes in under its last words</span></div>
      {!f && (p.text
        ? <><p style={{ fontSize: 15, margin: "4px 0 8px" }}>{p.text}</p><p className="small muted">{(p.facts ?? []).join(", ")}, over the picture of {p.clip}</p></>
        : <p className="small muted">None. This reel starts with the rap.</p>)}
      {!f && <div className="row"><button onClick={open}>{p.text ? "Change it" : "Add a prologue"}</button>{p.text && <button disabled={saving} onClick={() => save({ text: "" })}>Remove it</button>}</div>}
      {f && <div className="col">
        <label className="field">What the narrator says ({words(f.text)} words; {p.words[0]} to {p.words[1]})<textarea rows={3} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
        <label className="field">Verses it comes from<input value={f.facts} onChange={(e) => setF({ ...f, facts: e.target.value })} placeholder="S1 2.64.30, S1 2.66.10" /></label>
        <label className="field">Picture under it<select value={f.clip} onChange={(e) => setF({ ...f, clip: e.target.value })}>{r.doc.clips.map((c: any) => <option key={c.id} value={c.id}>{c.id}: {String(c.action ?? "").slice(0, 80)}</option>)}</select></label>
        <p className="small muted" style={{ margin: 0 }}>Saving changes the shot sheet, so it needs your approval again. The rap and the pictures stay as they are.</p>
        <div className="row"><button className="primary" disabled={saving || words(f.text) < p.words[0] || words(f.text) > p.words[1] || !f.facts.trim()} onClick={() => save(f)}>Save</button><button onClick={() => setF(null)}>Cancel</button></div>
      </div>}
    </div>
  );
}

// ---------- gate 1: the shot sheet ----------
export function ShotsTab({ v, reload, niche, slug }: TabProps) {
  const { run } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const r = v.reel, d = r?.doc;
  const chat = `Write the shot sheet for ideas/${niche}/${slug}.md (niches/${niche}/script-guide.md)`;
  const check = useCmd(slug, "cine-check");
  const stage = v.stages.find((s: any) => s.key === "script");
  if (!d) return (
    <div className="panel col">
      <div className="empty">No shot sheet yet.</div>
      <p className="small muted">This niche has no script. Claude turns the fact sheet into a shot sheet: the lyrics of a rap that tells the story, each line with its verse, and the pictures shown on each line. For a quiet story, ask for an instrumental in the note: then it has text cards instead.</p>
      <ClaudeRun v={v} niche={niche} slug={slug} stage="draft" label="Write the shot sheet" chat={chat} disabledReason={v.dossier ? null : "Write the fact sheet first"} />
    </div>
  );
  const rap = r.rap;
  const card = (n: number) => d.cards?.find((c: any) => c.shot === n);
  const lines = (x: string | string[] | undefined) => (Array.isArray(x) ? x : x ? [x] : []);
  const lists: [string, string[]][] = [["Moved in time or place", lines(d.changed)], ["Left out", lines(d.leftOut)], ["Good to know", lines(d.captionMustSay)], ["Keep the same from shot to shot", lines(d.continuity)]];
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head"><h3>Shot sheet</h3><code className="small faint">{r.path}</code></div>
        <p style={{ fontSize: 15, margin: "4px 0 8px" }}>{d.storyLine}</p>
        {d.screenHook && <p className="small">Screen hook: <strong style={{ color: "var(--gold)" }}>{d.screenHook}</strong></p>}
        <div className="row small muted">
          <span>{fmtSec(v.lengthSec)}</span><span>{d.shots.length} shots</span><span>{d.clips.length} clips</span><span>{rap ? `${d.lyrics?.length ?? 0} lines of rap` : `${d.cards.length} text cards`}</span><span>a beat every {60 / d.bpm} s</span>
          {r.costs && <span>about {r.costs.total} OpenArt credits and {r.costs.music.toLocaleString()} ElevenLabs credits for the whole video</span>}
        </div>
        <p className="small muted">{stage.detail}</p>
        <div className="row">
          {v.ok.scriptOk
            ? <button disabled={!!busy} onClick={() => call("script", { action: "clear" }, "Approval cleared")}>Clear approval</button>
            : <button className={`primary${nextCls(v, "approve-script")}`} disabled={!!busy || r.problems.errors.length > 0 || r.problems.hook?.length > 0} title={r.problems.hook?.length ? "The hook gate has flags: fix line 1 or 2 or the screen hook, or use Force approve" : undefined} onClick={() => call("script", { action: "approve" }, "Shot sheet approved")}>Approve the shot sheet (gate 1)</button>}
          {!v.ok.scriptOk && <ForceApprove gate="script" what="the shot sheet (gate 1)" call={call} busy={busy} />}
          <button onClick={() => run("cine-check", { niche, slug })}>Run checks</button>
        </div>
        {check && <div style={{ marginTop: 8 }}><JobInline id={check.id} /></div>}
      </div>
      <Problems p={r.problems} />
      {r.prologue && <PrologueEditor v={v} reload={reload} niche={niche} slug={slug} />}
      {rap && Array.isArray(d.lyrics) && <div className="panel">
        <div className="panel-head"><h3>Lyrics</h3><span className="small muted">the whole story, in rhyming pairs; approved with the shots</span></div>
        <table className="t"><tbody>
          {d.lyrics.map((l: any, i: number) => (
            <tr key={l.n} style={i % 2 === 0 && i ? { borderTop: "8px solid transparent" } : undefined}>
              <td className="faint">{l.n}</td>
              <td style={{ fontSize: 15 }}>{l.text}{l.design && <div className="small faint">Design choice: {l.design}</div>}</td>
              <td className="small muted">{SECTION[l.section] ?? l.section}{l.speaker && <div className="faint">{SPEAKER[l.speaker] ?? l.speaker}</div>}</td>
              <td className="small muted">{(l.facts ?? []).join(", ") || "design choice"}</td>
            </tr>
          ))}
        </tbody></table>
        {d.outcome && <p className="small"><strong>How it ends on screen:</strong> {d.outcome.what} <span className="faint">({d.outcome.clip})</span></p>}
        {d.changes?.length > 0 && <div className="small"><strong>Changes shown on screen</strong><ul className="md">{d.changes.map((c: any, i: number) => <li key={i}>{c.who}: {c.what} <span className="faint">({c.clip})</span></li>)}</ul></div>}
      </div>}
      <div className="panel" style={{ overflowX: "auto" }}>
        <div className="panel-head"><h3>Shots in order</h3></div>
        <table className="t">
          <thead><tr><th>Shot</th><th>{rap ? "Line" : "Time"}</th><th>What we see</th><th>{rap ? "Rapped" : "Text card"}</th><th>From the text</th><th>Clip</th><th>Leaves with</th></tr></thead>
          <tbody>
            {rap && d.shots.filter((s: any) => s.line === 0).map((s: any) => <tr key={`o${s.n}`}><td>{s.n}</td><td className="faint">build-up</td><td className="muted">{r.clips.find((c: any) => c.id === s.clip)?.action}</td><td /><td /><td>{s.clip}</td><td className="small muted">{CUT_LABEL[s.cut] ?? s.cut}</td></tr>)}
            {d.scenes.map((sc: any) => {
              const shots = d.shots.filter((s: any) => s.scene === sc.id && s.line !== 0);
              return [
                <tr key={`s${sc.id}`}><td colSpan={7} style={{ paddingTop: 14 }}><strong>{sc.id}. {sc.title}</strong></td></tr>,
                ...shots.map((s: any) => (
                  <tr key={s.n}>
                    <td>{s.n}</td><td className="nowrap">{rap ? s.line : `${s.from}–${s.to} s`}</td>
                    <td><span className="faint small">{s.size}</span> {s.see}{s.design && <div className="small faint">Design choice: {s.design}</div>}</td>
                    <td>{rap && <span className="small" style={{ color: "var(--gold)" }}>{d.lyrics?.[s.line - 1]?.text}</span>}{card(s.n) && <strong style={{ color: "var(--gold)" }}>{card(s.n).text}</strong>}{card(s.n) && <div className="small faint">{card(s.n).ref}</div>}</td>
                    <td className="small muted">{(s.facts ?? []).join(", ") || "design choice"}</td>
                    <td>{s.clip}</td><td className="small muted">{CUT_LABEL[s.cut] ?? s.cut}</td>
                  </tr>
                )),
              ];
            })}
          </tbody>
        </table>
      </div>
      <div className="grid2">
        {lists.filter(([, l]) => l?.length).map(([t, l]) => <div key={t} className="panel"><div className="panel-head"><h3>{t}</h3></div><ul className="md small">{l.map((x, i) => <li key={i}>{x}</li>)}</ul></div>)}
      </div>
      <div className="panel"><RequestChanges v={v} niche={niche} slug={slug} stage="draft" placeholder={rap ? "e.g. Line 7 sounds flat; rhyme it with \"sky\". And show the wheel sinking earlier." : "e.g. Shot 9 is too close to shot 8; and I want the wheel to sink earlier."} /></div>
    </div>
  );
}

/** Change one picture of the boards (owner, 2026-12-29; PRD L22): in code for free, or painted again on OpenArt. */
const REMAKE = 30;
function EditScene({ c, off, onClose, onCode, onRemake }: { c: any; off: string | null; onClose: () => void; onCode: (text: string) => void; onRemake: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <Modal title={`Edit ${c.id}`} onClose={onClose}>
      <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <img src={small(720, c.panelFile.path, c.panelFile.mtime)} alt={c.id} style={{ width: 180, aspectRatio: "9/16", objectFit: "cover", borderRadius: 6 }} />
        <div className="col" style={{ flex: 1, minWidth: 260 }}>
          <p className="small muted" style={{ margin: 0 }}><b>The scene now:</b> {c.action}</p>
          <label className="field">Describe what should change<textarea rows={4} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Make the small white flecks look like grey ash, not flowers." /></label>
          <p className="small muted" style={{ margin: 0 }}><b>Edit in code (free)</b>: remove, cover, move or recolour what is there. It can't paint anything new; then it stops and says so.</p>
          <p className="small muted" style={{ margin: 0 }}><b>Remake the scene</b>: painted again from this picture on OpenArt, about {REMAKE} credits. Without a description it paints the same scene better.</p>
          <p className="small muted" style={{ margin: 0 }}>Either way the old picture is kept, and gate 2 needs your approval again.{c.clipFile && !c.still ? " This scene is a clip: its video does not change until you remake the clip." : ""}</p>
          {off && <div className="callout stale small">{off}</div>}
          <div className="row">
            <button className="primary" disabled={!!off || !text.trim()} onClick={() => onCode(text.trim())}>Edit in code (free)</button>
            <button disabled={!!off} onClick={() => onRemake(text.trim())}>Remake the scene (credits)</button>
            <button onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ---------- gate 2: the music, the boards, the slideshow ----------
export function BoardsTab({ v, reload, niche, slug }: TabProps) {
  const { run, toast } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const [spend, setSpend] = useState<null | { kind: "music" } | { kind: "prologue" } | { kind: "ending"; tag: string; missing: number[] } | { kind: "boards"; boards: number[] } | { kind: "panel"; id: string; note: string }>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const [zoom, setZoom] = useState<Zoom>(null);
  const [styleId, setStyleId] = useState<string | null>(null);
  const r = v.reel, d = r?.doc, rap = r?.rap;
  const chant = d?.style === "chant", firstStyle = chant ? "chant" : rap?.style;
  const music = useJobsFor(slug).find((j) => j.command === "claude" && j.args?.stage === "music" && !j.args?.prologue) ?? null;
  const speech = useJobsFor(slug).find((j) => j.command === "claude" && j.args?.stage === "music" && j.args?.prologue) ?? null;
  const boardsJob = usePart(slug, "boards"), panelJob = usePart(slug, "panel"), clipsJob = usePart(slug, "clips");
  const editJob = useCmd(slug, "cine-music"), show = useCmd(slug, "cine-animatic");
  if (!d) return <div className="panel"><div className="empty">The shot sheet comes first.</div></div>;
  const off = v.claude?.enabled === false ? "Claude runs are off (Settings)" : !v.ok.scriptOk ? "Approve the shot sheet first" : null;
  const songFirst = rap && !r.edits.some((e: any) => e.current) ? "Make the rap first: the song comes before the pictures" : null;
  const missing = r.clips.filter((c: any) => !c.panelFile);
  const missingBoards: number[] = r.boards.filter((b: any) => b.clips.some((id: string) => missing.some((c: any) => c.id === id))).map((b: any) => b.n);
  const list = r.clips.filter((c: any) => c.panelFile).map((c: any) => media(c.panelFile.path, c.panelFile.mtime));
  const pick = async (file: string) => { try { await post(`/cut/${niche}/${slug}`, { music: file }); toast("Music picked", "ok"); reload(); } catch (e: any) { toast(e.message, "err"); } };
  const pickPrologue = async (file: string) => { try { await post(`/cut/${niche}/${slug}`, { prologue: file }); toast("Prologue picked", "ok"); reload(); } catch (e: any) { toast(e.message, "err"); } };
  const pro = r.prologue?.text ? r.prologue : null, makingSound = busyJob(music) || busyJob(speech);
  const picked = r.edits.find((e: any) => e.file === r.cut.music && e.current);
  const reel = r.animatics.find((a: any) => a.edit === r.cut.music) ?? r.animatics[r.animatics.length - 1];
  const startBoards = (boards: number[], estimate: number, note: string) => run("claude", { stage: "art", part: "boards", niche, slug, mode: "fresh", targets: boards.map(String), confirmCredits: true, estimate, ...(note ? { message: note } : {}) });
  const stage = v.stages.find((s: any) => s.key === "art"), mStage = v.stages.find((s: any) => s.key === "storyboard");
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(280px, 380px) 1fr", alignItems: "start" }}>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Slideshow</h3></div>
          {reel ? <video className="player" controls preload="metadata" src={media(reel.path, reel.mtime)} /> : <div className="empty">The panels cut to the music. It is made by itself after the music and after the boards.</div>}
          <div className="row" style={{ marginTop: 8 }}>
            <button className="small" disabled={busyJob(show) || (!list.length && !r.cut.music)} onClick={() => run("cine-animatic", { niche, slug, ...(picked ? { music: picked.file } : {}) })}>Make it again</button>
            {reel && <span className="small faint">{reel.path}</span>}
          </div>
          {show && <JobInline id={show.id} />}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Gate 2</h3></div>
          <p className="small muted">{stage.detail}</p>
          <div className="row">
            {v.ok.scenesOk
              ? <button disabled={!!busy} onClick={() => call("scenes", { action: "clear" }, "Approval cleared")}>Clear approval</button>
              : <button className={`primary${nextCls(v, "approve-scenes")}`} disabled={!!busy || missing.length > 0 || !picked} onClick={() => call("scenes", { action: "approve" }, "Boards and music approved")}>Approve the boards and the music</button>}
            {!v.ok.scenesOk && !missing.length && picked && <ForceApprove gate="scenes" what="the boards and the music (gate 2)" call={call} busy={busy} />}
          </div>
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>{rap ? "Rap" : "Music"}</h3><span className="small muted">the picture is cut to it</span></div>
          <p className="small muted">{mStage.detail}</p>
          <div className="row">
            <button className={`${r.edits.length ? "" : "primary"}${nextCls(v, "make-music")}`} disabled={!!off || makingSound} title={off ?? undefined} onClick={() => setSpend({ kind: "music" })}>{r.edits.length ? r.costs?.musicTakes === 1 ? "Make another take" : "Make more takes" : rap ? "Make the rap" : "Make the music"}</button>
            {(rap ? r.edits.some((e: any) => e.rap && !e.current && !e.otherLyrics) : r.edits.some((e: any) => !e.current && !e.rap)) && <button disabled={busyJob(editJob)} onClick={() => run("cine-music", { niche, slug })}>{rap ? "Time the shots to it again (free)" : "Edit to the new shot times (free)"}</button>}
            {off && <span className="small muted">{off}</span>}
          </div>
          {music && <ClaudeJobView j={music} />}
          {editJob && <JobInline id={editJob.id} />}
          {r.edits.map((e: any, i: number) => (<div key={e.file}>
            {e.rap && !rap && !r.edits[i - 1]?.rap && <h4 style={{ margin: "16px 0 0" }}>Rap versions <span className="small muted">with their own scene timing and the lyrics as captions</span></h4>}
            <div className="row" style={{ marginTop: 8, opacity: e.current ? 1 : 0.55 }}>
              <strong>{e.file.replace(".wav", "")}</strong>
              <audio controls preload="none" src={media(e.path, e.mtime)} style={{ height: 32, flex: 1, minWidth: 200 }} />
              {!e.rap && <span className={`badge ${e.clearDrop ? "ok" : "stale"}`}>{e.clearDrop ? "clear drop" : "weak drop"}</span>}
              {e.rap ? <span className="badge">{fmtSec(e.seconds)}</span> : <span className={`badge ${e.clearBreath ? "ok" : "stale"}`}>{e.clearBreath ? "quiet breath" : "no quiet part"}</span>}
              {!e.current ? <span className="small faint">{e.otherLyrics ? "older lyrics" : "old shot times"}</span> : e.file === r.cut.music ? <span className="badge ok">picked</span> : <button className="small" onClick={() => pick(e.file)}>Pick this</button>}
            </div>
            {e.rap && e.note && <div className="small faint">{e.note}</div>}
            {e.current && e.missing?.length > 0 && <div className="callout stale small" style={{ marginTop: 6 }}>
              This take skips {e.missing.length === 1 ? "a line" : `${e.missing.length} lines`}: {e.missing.map((k: number) => `“${d.lyrics[k - 1]?.text}”`).join(" ")}
              {!e.unheard && e.missing[0] > 2 && e.missing.length === d.lyrics.length - e.missing[0] + 1
                ? <div style={{ marginTop: 6 }}><button className="small" disabled={!!off || makingSound} onClick={() => setSpend({ kind: "ending", tag: e.tag, missing: e.missing })}>Make the ending and join it</button></div>
                : <div>{e.unheard ? "It is too short for them, so make another take." : "They are not at its end, so make another take."}</div>}
            </div>}
            {rap && e.current && e.unheard && <div className="callout stale small">Studio can't hear Hinglish: the captions sit on the beat. Listen that every line is there, in order and on time.</div>}
            {rap && e.current && !e.unheard && !e.missing?.length && <div className="small faint">Every line of the lyrics is rapped.{e.warnings?.length ? ` ${e.warnings.join("; ")}.` : ""}</div>}
          </div>))}
          {r.beats?.length > 0 && <h4 style={{ margin: "16px 0 0" }}>Beats <span className="small muted">the music alone, made first; the rap is made on it</span></h4>}
          {r.beats?.map((b: any) => (
            <div key={b.file} className="row" style={{ marginTop: 8 }}>
              <strong>{b.file.replace(".mp3", "")}</strong>
              <audio controls preload="none" src={media(b.path, b.mtime)} style={{ height: 32, flex: 1, minWidth: 200 }} />
              {b.seconds && <span className="badge">{fmtSec(b.seconds)}</span>}
              <span className="small faint">{b.raps.length ? `used for ${b.raps.join(", ")}` : "no rap was made on it"}</span>
            </div>))}
        </div>
        {pro && <div className="panel">
          <div className="panel-head"><h3>Prologue</h3><span className="small muted">spoken by {pro.voice ?? "the narrator"}</span></div>
          <p style={{ fontSize: 15, margin: "4px 0 8px" }}>{pro.text}</p>
          <div className="row">
            <button className={`${pro.inUse ? "" : "primary"}${nextCls(v, "record-prologue")}`} disabled={!!off || makingSound} title={off ?? undefined} onClick={() => setSpend({ kind: "prologue" })}>{pro.inUse ? "Record another take" : "Record the prologue"}</button>
            {off && <span className="small muted">{off}</span>}
          </div>
          {speech && <ClaudeJobView j={speech} />}
          {pro.takes.map((t: any) => (<div key={t.file}>
            <div className="row" style={{ marginTop: 8, opacity: t.current ? 1 : 0.55 }}>
              <strong>{t.file.replace(".wav", "")}</strong>
              <audio controls preload="none" src={media(t.path, t.mtime)} style={{ height: 32, flex: 1, minWidth: 200 }} />
              {t.current && <span className="badge">rap starts at {t.seconds} s</span>}
              {!t.current ? <span className="small faint">older words</span> : t.file === pro.inUse ? <span className="badge ok">in use</span> : <button className="small" onClick={() => pickPrologue(t.file)}>Pick this</button>}
            </div>
            {t.warnings.length > 0 && <div className="small faint">{t.warnings.join("; ")}</div>}
          </div>))}
          {pro.inUse && <p className="small muted">Watch the slideshow to hear it run into the rap.</p>}
        </div>}
        <div className="panel">
          <div className="panel-head"><h3>Boards</h3><span className="small muted">one panel for each clip, in clip order</span></div>
          <div className="row">
            <button className={`${missing.length ? "primary" : ""}${nextCls(v, "paint")}`} disabled={!!off || !!songFirst || busyJob(boardsJob) || !missingBoards.length} title={off ?? songFirst ?? undefined} onClick={() => setSpend({ kind: "boards", boards: missingBoards })}>
              {missingBoards.length ? `Paint ${missingBoards.length === r.boards.length ? `the ${r.boards.length} boards` : `board ${missingBoards.join(", ")}`}` : "All boards painted"}</button>
            {!missingBoards.length && r.boards.map((b: any) => <button key={b.n} className="small" disabled={!!off || busyJob(boardsJob)} onClick={() => setSpend({ kind: "boards", boards: [b.n] })}>Repaint board {b.n}</button>)}
          </div>
          {songFirst && missingBoards.length > 0 && <p className="small muted">{songFirst}.</p>}
          {boardsJob && <ClaudeJobView j={boardsJob} />}
          {panelJob && <ClaudeJobView j={panelJob} />}
          {r.clips.some((c: any) => c.panelFile) && <p className="small muted">Before you approve, open each picture and look at the hands: five fingers, holding what is written under it. A clip copies every mistake and costs more to remake.</p>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10, marginTop: 10 }}>
            {r.clips.map((c: any) => (
              <div key={c.id} className="col" style={{ gap: 4 }}>
                {c.panelFile
                  ? <div style={{ position: "relative" }}><img src={small(720, c.panelFile.path, c.panelFile.mtime)} alt={`${c.id}: ${c.action}`} title={c.action} loading="lazy" style={{ display: "block", width: "100%", aspectRatio: "9/16", objectFit: "cover", borderRadius: 6, cursor: "zoom-in" }} onClick={() => setZoom({ src: media(c.panelFile.path, c.panelFile.mtime), list })} />
                      <button className="small" aria-label={`Edit ${c.id}`} title={`Edit ${c.id}`} onClick={() => setEdit(c.id)} style={{ position: "absolute", top: 6, right: 6, padding: 6, lineHeight: 0, background: "rgba(0,0,0,.65)", color: "#fff", borderColor: "rgba(255,255,255,.35)" }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                      </button></div>
                  : <div className="empty" style={{ aspectRatio: "9/16", display: "grid", placeItems: "center" }}>not painted</div>}
                <span className="small"><strong>{c.id}</strong> <span className="faint">shot {c.shots.join(", ")}</span></span>
                {c.holds?.length > 0 && <span className="small faint">{c.holds.join("; ")}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
      {zoom && <Lightbox src={zoom.src} list={zoom.list} onClose={() => setZoom(null)} />}
      {edit && (() => {
        const c = r.clips.find((x: any) => x.id === edit);
        return c?.panelFile && <EditScene c={c} off={off ?? ([boardsJob, panelJob, clipsJob].some(busyJob) ? "A picture or clip run is going for this video; edit when it is done." : null)} onClose={() => setEdit(null)}
          onCode={(message) => { run("claude", { stage: "art", part: "panel", niche, slug, mode: "edit", method: "code", message, targets: [`panel:${c.id}`] }); setEdit(null); }}
          onRemake={(note) => { setEdit(null); setSpend({ kind: "panel", id: c.id, note }); }} />;
      })()}
      {spend?.kind === "panel" && <Spend v={v} unit="OpenArt" title={`Remake ${spend.id}`} estimate={REMAKE} firstNote={spend.note} onClose={() => setSpend(null)}
        detail="One new picture, painted from the current one with your note. The old one is kept; the newest is used."
        onConfirm={(note) => run("claude", { stage: "art", part: "panel", niche, slug, mode: "fresh", targets: [spend.id], confirmCredits: true, estimate: REMAKE, ...(note ? { message: note } : {}) })} />}
      {spend?.kind === "music" && rap && <Spend v={v} unit="ElevenLabs" title={r.edits.length ? "Make another rap take" : "Make the rap"} estimate={r.costs.music} onClose={() => setSpend(null)}
        detail="The beat first, then one rap of the approved lyrics on that beat. Studio checks the beat before the rap is paid for, then that every line is rapped, puts four beats of build-up in front, and times every shot to its line."
        onConfirm={(note) => run("claude", { stage: "music", niche, slug, mode: "fresh", style: styleId ?? firstStyle, confirmCredits: true, estimate: r.costs.music, ...(note ? { message: note } : {}) })}>
        <label className="field">Style<select value={styleId ?? firstStyle} onChange={(e) => setStyleId(e.target.value)}>{rap.styles.filter((s: any) => (s.id === "chant") === chant).map((s: any) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      </Spend>}
      {spend?.kind === "prologue" && <Spend v={v} unit="ElevenLabs" title={pro?.inUse ? "Record another take of the prologue" : "Record the prologue"} estimate={r.prologue.credits} onClose={() => setSpend(null)}
        detail="One take of the approved words. Studio puts the drone and the drums under it and starts the rap's build-up under the last words."
        onConfirm={(note) => run("claude", { stage: "music", niche, slug, mode: "fresh", prologue: true, confirmCredits: true, estimate: r.prologue.credits, ...(note ? { message: note } : {}) })} />}
      {spend?.kind === "ending" && <Spend v={v} unit="ElevenLabs" title={`Make the ending of ${spend.tag}`} estimate={r.costs.ending} onClose={() => setSpend(null)}
        detail={`A short take of the last lines, in the same style. Studio joins it to ${spend.tag} on the beat and levels it; the voice can differ a little, so listen to the join.`}
        onConfirm={(note) => run("claude", { stage: "music", niche, slug, mode: "fresh", ending: spend.tag, confirmCredits: true, estimate: r.costs.ending, ...(note ? { message: note } : {}) })} />}
      {spend?.kind === "music" && !rap && <Spend v={v} unit="ElevenLabs" title="Make the music" estimate={r.costs.music} onClose={() => setSpend(null)}
        detail={`${r.costs.musicTakes === 1 ? "One take" : `${r.costs.musicTakes} takes`} of drums. Studio measures it, edits it to the shot sheet and says whether it has a real drop and a real quiet part.`}
        onConfirm={(note) => run("claude", { stage: "music", niche, slug, mode: "fresh", confirmCredits: true, estimate: r.costs.music, ...(note ? { message: note } : {}) })} />}
      {spend?.kind === "boards" && (() => {
        const estimate = spend.boards.length * r.cfg.credits.board;
        return <Spend v={v} unit="OpenArt" title={`Paint board ${spend.boards.join(", ")}`} estimate={estimate} onClose={() => setSpend(null)}
          detail="Each board is one picture with six panels, cut apart by Studio. Older panels are kept; the newest is used." onConfirm={(note) => startBoards(spend.boards, estimate, note)} />;
      })()}
    </div>
  );
}

// ---------- gate 3: the clips ----------
export function ReelClipsTab({ v, reload, niche, slug }: TabProps) {
  const { run, toast } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const [ids, setIds] = useState<string[] | null>(null);
  const r = v.reel, job = usePart(slug, "clips"), rev = useCmd(slug, "cine-reverse");
  if (!r?.doc) return <div className="panel"><div className="empty">The shot sheet comes first.</div></div>;
  const missing: string[] = r.clips.filter((c: any) => !c.clipFile && !c.still).map((c: any) => c.id);
  const kept = r.clips.filter((c: any) => c.still).length;
  const keep = async (c: any) => { try { await post(`/cut/${niche}/${slug}`, { clip: c.id, still: !c.still }); toast(c.still ? `${c.id} is a clip` : `${c.id} stays a painting`, "ok"); reload(); } catch (e: any) { toast(e.message, "err"); } };
  const off = v.claude?.enabled === false ? "Claude runs are off (Settings)" : !v.ok.scenesOk ? "Approve the boards and the music first" : null;
  const cost = (l: string[]) => r.clips.filter((c: any) => l.includes(c.id)).reduce((a: number, c: any) => a + c.credits, 0);
  const stage = v.stages.find((s: any) => s.key === "clips");
  const start = (l: string[], note: string) => run("claude", { stage: "art", part: "clips", niche, slug, mode: "fresh", targets: l, confirmCredits: true, estimate: cost(l), ...(note ? { message: note } : {}) });
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head"><h3>Clips</h3><span className="small muted">{r.rap ? `5 seconds each; most of each clip is played, at up to ${r.rap.maxSpeed}x` : "5 seconds each; the cut uses the moving middle"}</span></div>
        <p className="small muted">{stage.detail}</p>
        <div className="row">
          {missing.length > 0 && <button className={`primary${nextCls(v, "make-clips")}`} disabled={!!off || busyJob(job)} title={off ?? undefined} onClick={() => setIds(missing)}>Make {missing.length === r.clips.length - kept ? `the ${missing.length}` : `the missing ${missing.length}`} clip{missing.length === 1 ? "" : "s"}</button>}
          {kept > 0 && <span className="small muted">{kept} stay paintings, with a slow camera push</span>}
          {off && <span className="small muted">{off}</span>}
          {v.ok.clipsOk
            ? <button disabled={!!busy} onClick={() => call("clips", { action: "clear" }, "Approval cleared")}>Clear approval</button>
            : !missing.length && <button className={`primary${nextCls(v, "approve-clips")}`} disabled={!!busy || !v.ok.scenesOk} onClick={() => call("clips", { action: "approve" }, "Clips approved; the preview is rendering")}>Approve the clips (gate 3)</button>}
          {!v.ok.clipsOk && !missing.length && v.ok.scenesOk && <ForceApprove gate="clips" what="the clips (gate 3)" call={call} busy={busy} />}
        </div>
        {job && <ClaudeJobView j={job} />}
        {rev && <JobInline id={rev.id} />}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 14 }}>
        {r.clips.map((c: any) => (
          <div key={c.id} className="panel col" style={{ gap: 6, marginTop: 0 }}>
            {c.clipFile && !c.still
              ? <video controls loop muted preload="metadata" poster={c.panelFile ? media(c.panelFile.path, c.panelFile.mtime) : undefined} src={media(c.clipFile.path, c.clipFile.mtime)} style={{ width: "100%", aspectRatio: "9/16", borderRadius: 6, background: "#000" }} />
              : c.panelFile ? <img src={small(720, c.panelFile.path, c.panelFile.mtime)} alt={c.id} loading="lazy" style={{ width: "100%", aspectRatio: "9/16", objectFit: "cover", borderRadius: 6, opacity: c.still ? 1 : 0.45 }} /> : <div className="empty" style={{ aspectRatio: "9/16" }}>no panel</div>}
            <div className="row small"><strong>{c.id}</strong><span className="faint">shot {c.shots.join(", ")}</span>
              {c.still && <span className="badge">painting</span>}
              {c.oldClip && !c.still && <span className="badge" title="Its picture was changed after this clip was made: remake the clip to use the new picture.">older picture</span>}
              {c.clipFile && !c.still && <button className="small ghost right" title="Play it backwards, for free: when an arrow or a wheel seems to go the wrong way. The old version is kept; press again to undo." disabled={busyJob(job) || busyJob(rev)} onClick={() => run("cine-reverse", { niche, slug, clip: c.id })}>Reverse</button>}
              {c.clipFile && !c.still && <button className="small ghost" disabled={!!off || busyJob(job)} onClick={() => setIds([c.id])}>Remake</button>}</div>
            {c.panelFile && <button className="small ghost" style={{ alignSelf: "flex-start" }} title={c.still ? "Use a video for this one: it has to be made, for credits, unless it is there already" : "Show the painting with a slow camera push instead of a video. No credits."} disabled={busyJob(job)} onClick={() => keep(c)}>{c.still ? "Make it a clip" : "Keep as painting"}</button>}
            <span className="small muted">{c.action}</span>
            {(c.holds?.length > 0 || (c.direction && c.direction !== "none")) && <span className="small faint">Check: {[...(c.holds ?? []), ...(c.direction && c.direction !== "none" ? [`moves ${c.direction.replace(/-/g, " ")}`] : [])].join("; ")}</span>}
            {c.prompt && <details className="small"><summary>Prompt</summary><div className="faint">{c.prompt}</div></details>}
          </div>
        ))}
      </div>
      {ids && <Spend v={v} unit="OpenArt" title={ids.length === 1 ? `Make ${ids[0]}` : `Make ${ids.length} clips`} estimate={cost(ids)} onClose={() => setIds(null)}
        detail="One 5 second clip from each panel. A remade clip is saved next to the old one; the newest is used. A clip with a start and an end picture that times out twice is made from references instead, for 15 credits more." onConfirm={(note) => start(ids, note)} />}
    </div>
  );
}

// ---------- gate 4: the preview ----------
export function ReelPreviewTab({ v, reload, niche, slug }: TabProps) {
  const { run, toast } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const ref = useRef<HTMLVideoElement>(null);
  const [note, setNote] = useState("");
  const [shot, setShot] = useState(1);
  const pv = useCmd(slug, "cine-preview"), fin = useCmd(slug, "cine-final");
  const r = v.reel;
  if (!r?.doc) return <div className="panel"><div className="empty">The shot sheet comes first.</div></div>;
  const rap = r.edits.find((e: any) => e.file === r.cut.music)?.rap;
  const file = r.preview; // full screen only (owner, 2026-12-28)
  const stage = v.stages.find((s: any) => s.key === "preview");
  const cut = async (body: any, ok: string) => { try { await post(`/cut/${niche}/${slug}`, body); toast(ok, "ok"); reload(); } catch (e: any) { toast(e.message, "err"); } };
  const s = r.doc.shots.find((x: any) => x.n === shot), start = r.cut.starts?.[shot];
  const here = () => { const t = ref.current?.currentTime ?? 0; const x = r.doc.shots.find((q: any) => t >= q.from && t < q.to); if (x) setShot(x.n); };
  const addNote = () => { if (!note.trim()) return; call("preview", { action: "note", t: ref.current?.currentTime ?? 0, text: note }); setNote(""); };
  const notes = v.preview.notes ?? [];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(300px, 420px) 1fr", alignItems: "start" }}>
      <div className="panel">
        {file ? <video key={file.path} ref={ref} className="player" controls preload="metadata" src={media(file.path, file.mtime)} /> : <div className="empty">No preview rendered yet.</div>}
        <p className="small faint">{file?.path}</p>
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Gate 4</h3></div>
          <p className="small muted">{stage.detail}</p>
          <div className="row">
            <button className={nextCls(v, "render-preview").trim()} disabled={busyJob(pv)} onClick={() => run("cine-preview", { niche, slug })}>Render preview</button>
            {v.ok.previewOk
              ? <button disabled={!!busy} onClick={() => call("preview", { action: "clear" }, "Preview approval cleared")}>Clear approval</button>
              : <button className={`primary${nextCls(v, "approve-preview")}`} disabled={!!busy || stage.state !== "needs-you"} onClick={() => call("preview", { action: "approve" }, "Preview approved")}>Approve preview</button>}
            {!v.ok.previewOk && r.preview && <ForceApprove gate="preview" what="the preview (gate 4)" call={call} busy={busy} />}
            <button className={`${v.ok.previewOk ? "primary" : ""}${nextCls(v, "render-final")}`} disabled={!v.ok.previewOk || busyJob(fin)} onClick={() => run("cine-final", { niche, slug })}>Render final</button>
          </div>
          {pv && <JobInline id={pv.id} />}
          {fin && <JobInline id={fin.id} />}
        </div>
        {rap && <div className="panel small muted">The rap you picked has its own scene timing, set to its lines, so shots can't be moved here.</div>}
        {!rap && <div className="panel">
          <div className="panel-head"><h3>Move a shot inside its clip</h3></div>
          <p className="small muted">Studio uses the middle of each clip. If a shot misses the action, start it earlier or later, then render the preview again. The cuts stay on the beat.</p>
          <div className="row">
            <label className="field">Shot<select value={shot} onChange={(e) => setShot(+e.target.value)}>{r.doc.shots.map((x: any) => <option key={x.n} value={x.n}>{x.n} · {x.from} s · {x.clip}</option>)}</select></label>
            <label className="field">Starts at (seconds into the clip)<input key={`${shot}-${start}`} type="number" min={0} max={5} step={0.1} defaultValue={start ?? ""} placeholder="automatic" onBlur={(e) => { const x = e.target.value; if (String(start ?? "") !== x) cut({ shot, start: x === "" ? null : +x }, `Shot ${shot} saved`); }} /></label>
            <button className="small" onClick={here}>Shot at the current time</button>
          </div>
          {s && <p className="small faint">{s.see}</p>}
        </div>}
        <div className="panel">
          <div className="panel-head"><h3>Notes</h3></div>
          <div className="row">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should change here?" style={{ flex: 1 }} aria-label="Note" onKeyDown={(e) => { if (e.key === "Enter") addNote(); }} />
            <button disabled={!note.trim() || !file} onClick={addNote}>Note at current time</button>
          </div>
          {notes.map((n: any, i: number) => (
            <div key={i} className="row small" style={{ marginTop: 6 }}>
              <button className="small" onClick={() => { if (ref.current) { ref.current.currentTime = n.t; ref.current.play().catch(() => {}); } }}>{n.t.toFixed(1)} s</button>
              <span style={{ flex: 1 }}>{n.text}</span>
              <button className="small ghost" onClick={() => call("preview", { action: "note-remove", index: i })} aria-label="Remove note">✕</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
