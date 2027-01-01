import { FixBox, JoinsButtons } from "../../components/fix";
import { useState, type ReactNode } from "react";
import { media, small, put, post, fmtSec } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { CheckLines, JobInline, Modal, nextCls } from "../../components/ui";
import { ClaudeJobView, ClaudeRun, ElevenRun, RequestChanges, useClaudeJob } from "../../components/claude";
import { useGate, type TabProps } from "../Video";

/** A label's length against its one-row limit (owner, 2026-12-12); a Sanskrit verse has its own setting. */
function LabelCount({ text, max }: { text?: string; max: number }) {
  const t = String(text ?? "").trim();
  if (!t || /[\u0900-\u097F]/.test(t)) return null;
  const over = t.length > max;
  return <span className="small" style={{ color: over ? "var(--err)" : undefined, opacity: over ? 1 : 0.6 }}>{t.length}/{max}{over ? " · too long for one row" : ""} · a name, place, time or moment; never a source</span>;
}

/** Previous / next scene in the editor (owner, 2026-12-07): moves without closing; unsaved changes are saved first. */
type SceneNav = { prev: (() => void) | null; next: (() => void) | null; pos: string };
function VisualEditor({ v, scene, onClose, reload, nav }: { v: any; scene: any; onClose: () => void; reload: () => void; nav?: SceneNav }) {
  const { toast } = useLive();
  const sb = v.storyboard;
  const [vis, setVis] = useState<any>({ ...scene.visual });
  const [source, setSource] = useState<string>(scene.source ?? "");
  const [brief, setBrief] = useState<string>(scene.visual.plan?.brief ?? "");
  // one take (format.camera "one-take"; owner, 2026-12-12): the plan's transition, the snap and the punch-in
  const oneTake = v.nicheInfo?.camera === "one-take";
  const [transition, setTransition] = useState<string>(scene.visual.plan?.transition ?? "");
  const [busy, setBusy] = useState(false);
  const set = (k: string, val: any) => setVis((x: any) => ({ ...x, [k]: val }));
  const isPainting = vis.type === "painting";
  const isClip = vis.type === "clip";
  const clipAssets: { file: string; approved: boolean }[] = sb.clipAssets ?? [];
  /** The changes to save, or null when nothing changed. */
  const changes = () => {
    const patch: any = {};
    for (const k of ["type", "src", "motion", "focus", "parallax", "flicker", "sweep", "title", "caption", "textPosition", "text", "fit", "keep", "snap", "punch", "insert"]) {
      const a = JSON.stringify(scene.visual[k] ?? null), b = JSON.stringify(vis[k] ?? null);
      if (a !== b) patch[k] = vis[k] === undefined || vis[k] === "" || vis[k] === false && (k === "flicker" || k === "sweep") ? null : vis[k];
    }
    if (scene.visual.plan && brief.trim() !== scene.visual.plan.brief) patch.brief = brief.trim();
    if (oneTake && scene.visual.plan && transition !== (scene.visual.plan.transition ?? "")) patch.transition = transition || null;
    const body: any = { visual: patch };
    if ((scene.source ?? "") !== source) body.source = source || null;
    return !Object.keys(patch).length && !("source" in body) ? null : body;
  };
  const save = async (after: () => void = onClose) => {
    const body = changes();
    if (!body) { after(); return; }
    setBusy(true);
    try {
      await put("/file", { path: sb.path, scenes: { [scene.id]: body } });
      toast(`Saved scene ${scene.id}; validating`, "ok");
      reload(); after();
    } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  const dirty = !!changes();
  const navButtons = nav && (
    <>
      <button className="small" disabled={busy || !nav.prev} title={dirty ? "Saves this scene, then opens the previous one" : "Previous scene"} onClick={() => nav.prev && save(nav.prev)}>‹ {dirty ? "Save, previous" : "Previous"}</button>
      <span className="small faint nowrap">{nav.pos}</span>
      <button className="small" disabled={busy || !nav.next} title={dirty ? "Saves this scene, then opens the next one" : "Next scene"} onClick={() => nav.next && save(nav.next)}>{dirty ? "Save, next" : "Next"} ›</button>
    </>
  );
  return (
    <Modal title={`Scene “${scene.id}”`} onClose={onClose} nav={navButtons}>
      <div className="col">
        <div className="callout"><span className="small muted">Narration (read-only: it must match the approved script)</span><div>{scene.narration || <em className="faint">(silent)</em>}</div></div>
        {scene.visual.plan && (
          <label className="field">Planned painting {scene.visual.plan.id}: what it shows (every scene with this painting gets the change; {v.legacy ? "changing it needs the plan approved again" : "you see it at gate 2"})
            <textarea rows={3} value={brief} onChange={(e) => setBrief(e.target.value)} />
            {scene.visual.plan.figures?.length > 0 && <span className="small faint">Figures: {scene.visual.plan.figures.join(", ")}</span>}
          </label>
        )}
        <div className="grid2">
          <label className="field">Visual type
            <select value={vis.type} onChange={(e) => set("type", e.target.value)}>
              {[...new Set([vis.type, ...v.nicheInfo.visualTypes])].map((t: string) => <option key={t}>{t}</option>)}
            </select>
          </label>
          {isClip && (
            <label className="field">AI clip (renderer/public/assets/{v.slug}/)
              <select value={/\.mp4$/i.test(vis.src ?? "") ? String(vis.src).split("/").pop() : ""} onChange={(e) => set("src", e.target.value)}>
                <option value="" disabled>{clipAssets.length ? "Pick a clip" : "No clips yet (Art card)"}</option>
                {clipAssets.map((c) => <option key={c.file} value={c.file}>{c.file}{c.approved ? "" : " (not approved yet)"}</option>)}
              </select>
            </label>
          )}
          {isClip && (
            <label className="field">When the clip is shorter than the scenes
              <select value={vis.fit ?? "slow"} onChange={(e) => set("fit", e.target.value === "slow" ? null : e.target.value)}>
                <option value="slow">slow it down (to 0.6x), then hold</option>
                <option value="hold">normal speed, then hold the last frame</option>
                {(oneTake || vis.fit === "stretch") && <option value="stretch">stretch to fit (one take: 0.5x-1.2x, lands on the next painting)</option>}
              </select>
            </label>
          )}
          {isPainting && (
            <label className="field">Painting (renderer/public/assets/{v.slug}/)
              <select value={(vis.src ?? "").split("/").pop()} onChange={(e) => set("src", e.target.value)}>
                {!vis.src && <option value="">(planned, not painted yet)</option>}
                {sb.assets.map((f: string) => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
          )}
          {isPainting && (
            <label className="field">Camera motion
              <select value={vis.motion ?? "push-in"} onChange={(e) => set("motion", e.target.value)}>
                {sb.motions.map((m: string) => <option key={m}>{m}</option>)}
              </select>
            </label>
          )}
          {isPainting && (
            <div className="row">
              <label className="field">Focus x (0-1)<input type="number" min={0} max={1} step={0.01} value={vis.focus?.x ?? ""} onChange={(e) => set("focus", e.target.value === "" ? null : { x: +e.target.value, y: vis.focus?.y ?? 0.5 })} style={{ width: 90 }} /></label>
              <label className="field">Focus y (0-1)<input type="number" min={0} max={1} step={0.01} value={vis.focus?.y ?? ""} onChange={(e) => set("focus", e.target.value === "" ? null : { x: vis.focus?.x ?? 0.5, y: +e.target.value })} style={{ width: 90 }} /></label>
              <label className="field">Parallax (0-2)<input type="number" min={0} max={2} step={0.1} value={vis.parallax ?? ""} onChange={(e) => set("parallax", e.target.value === "" ? null : +e.target.value)} style={{ width: 90 }} /></label>
            </div>
          )}
          {isPainting && (
            <div className="row">
              <label className="row small"><input type="checkbox" checked={!!vis.flicker} onChange={(e) => set("flicker", e.target.checked)} /> Flicker</label>
              <label className="row small"><input type="checkbox" checked={!!vis.sweep} onChange={(e) => set("sweep", e.target.checked)} /> Sweep</label>
            </div>
          )}
          {/* the on-screen lines each visual type allows (schema/storyboard.schema.json): clips have both, like paintings */}
          {["painting", "clip", "scene", "bars"].includes(vis.type) && <label className="field">Title (first line)<input value={vis.title ?? ""} onChange={(e) => set("title", e.target.value)} /><LabelCount text={vis.title} max={sb.labels?.max?.title ?? 18} /></label>}
          {["painting", "clip", "scene", "image", "figure"].includes(vis.type) && <label className="field">Caption (second line)<input value={vis.caption ?? ""} onChange={(e) => set("caption", e.target.value)} /><LabelCount text={vis.caption} max={sb.labels?.max?.caption ?? 30} /></label>}
          {(isPainting || isClip) && (
            <label className="row small" title="Saving a new clip, painting or camera here ticks this by itself. Untick it to let Fill put the plan's own picture back.">
              <input type="checkbox" checked={!!vis.keep} onChange={(e) => set("keep", e.target.checked)} /> Keep my picture (Fill storyboard leaves this scene)
            </label>
          )}
          {(isPainting || isClip) && (
            <label className="field">Text position
              <select value={vis.textPosition ?? "top"} onChange={(e) => set("textPosition", e.target.value === "top" ? null : e.target.value)}>
                <option value="top">Top</option>
                <option value="middle">Middle</option>
              </select>
            </label>
          )}
          {oneTake && scene.visual.plan && (
            <label className="field">Hand-over to the next painting (every scene of painting {scene.visual.plan.id})
              <select value={transition} onChange={(e) => setTransition(e.target.value)}>
                <option value="">(none)</option>
                <option value="push-eye">push into an eye or detail</option>
                <option value="pull-out">pull out to reveal the scale</option>
                <option value="doorway">through a doorway or threshold</option>
                <option value="match-cut">match cut (same shape, new thing)</option>
                <option value="cut">plain cut</option>
                <option value="loop">loop back to the first painting (last painting only)</option>
              </select>
            </label>
          )}
          {oneTake && (isPainting || isClip) && (
            <div className="row">
              <label className="field">Snap on word<input value={vis.snap?.word ?? ""} placeholder="(1 s in)" onChange={(e) => set("snap", e.target.value === "" && !vis.snap?.motion ? null : { ...(vis.snap ?? {}), word: e.target.value || undefined })} style={{ width: 130 }} /></label>
              {isPainting && <label className="field">Snap move
                <select value={vis.snap?.motion ?? ""} onChange={(e) => set("snap", { ...(vis.snap ?? {}), motion: e.target.value || undefined })}>
                  <option value="">(camera motion)</option>
                  {sb.motions.map((m: string) => <option key={m}>{m}</option>)}
                </select></label>}
              {vis.snap && <button className="small" onClick={() => set("snap", null)}>No snap</button>}
            </div>
          )}
          {oneTake && isPainting && (
            <div className="row">
              <label className="field">Punch-in on word<input value={vis.punch?.word ?? ""} placeholder="(scene start)" onChange={(e) => set("punch", { focus: vis.punch?.focus ?? { x: 0.5, y: 0.4 }, ...(vis.punch ?? {}), word: e.target.value || undefined })} style={{ width: 120 }} /></label>
              {vis.punch && <>
                <label className="field">x<input type="number" min={0} max={1} step={0.01} value={vis.punch.focus.x} onChange={(e) => set("punch", { ...vis.punch, focus: { ...vis.punch.focus, x: +e.target.value } })} style={{ width: 70 }} /></label>
                <label className="field">y<input type="number" min={0} max={1} step={0.01} value={vis.punch.focus.y} onChange={(e) => set("punch", { ...vis.punch, focus: { ...vis.punch.focus, y: +e.target.value } })} style={{ width: 70 }} /></label>
                <label className="field">zoom<input type="number" min={1.2} max={2.5} step={0.1} value={vis.punch.zoom ?? 1.6} onChange={(e) => set("punch", { ...vis.punch, zoom: +e.target.value })} style={{ width: 70 }} /></label>
                <button className="small" onClick={() => set("punch", null)}>No punch-in</button>
              </>}
            </div>
          )}
          {isClip && v.nicheInfo?.inserts && (
            <div className="row">
              {/* insert crops (owner, 2026-12-19; niche format.inserts): a short close-up cut from a painting, on a word */}
              <label className="field">Insert on word<input value={vis.insert?.word ?? ""} placeholder="(none)" onChange={(e) => set("insert", e.target.value ? { focus: vis.insert?.focus ?? { x: 0.5, y: 0.4 }, ...(vis.insert ?? {}), word: e.target.value } : null)} style={{ width: 120 }} /></label>
              {vis.insert && <>
                <label className="field">x<input type="number" min={0} max={1} step={0.01} value={vis.insert.focus.x} onChange={(e) => set("insert", { ...vis.insert, focus: { ...vis.insert.focus, x: +e.target.value } })} style={{ width: 70 }} /></label>
                <label className="field">y<input type="number" min={0} max={1} step={0.01} value={vis.insert.focus.y} onChange={(e) => set("insert", { ...vis.insert, focus: { ...vis.insert.focus, y: +e.target.value } })} style={{ width: 70 }} /></label>
                <label className="field">zoom<input type="number" min={1.5} max={4} step={0.1} value={vis.insert.zoom ?? 2.2} onChange={(e) => set("insert", { ...vis.insert, zoom: +e.target.value })} style={{ width: 70 }} /></label>
                <label className="field">seconds<input type="number" min={0.6} max={1.5} step={0.1} value={vis.insert.sec ?? v.nicheInfo.inserts.sec ?? 1} onChange={(e) => set("insert", { ...vis.insert, sec: +e.target.value })} style={{ width: 70 }} /></label>
                <label className="field">from painting<input value={vis.insert.painting ?? ""} placeholder="(this scene's)" onChange={(e) => set("insert", { ...vis.insert, painting: e.target.value || undefined })} style={{ width: 130 }} /></label>
                <button className="small" onClick={() => set("insert", null)}>No insert</button>
              </>}
            </div>
          )}
          {vis.type === "text" && <label className="field">On-screen text<input value={vis.text ?? ""} onChange={(e) => set("text", e.target.value)} /></label>}
        </div>
        <label className="field">Source for this scene's claim<textarea rows={3} value={source} onChange={(e) => setSource(e.target.value)} /></label>
        {isPainting && vis.src && <img src={small(720, `renderer/public/assets/${v.slug}/${String(vis.src).split("/").pop()}`)} alt="" style={{ width: 160, borderRadius: 6 }} />}
        <div className="row">
          <button className="primary" disabled={busy} onClick={() => save()}>Save scene</button>
          <button onClick={onClose}>Cancel</button>
          <span className="small faint">The schema is checked before saving; validate-storyboard runs after.</span>
        </div>
      </div>
    </Modal>
  );
}

const ART_STATE = (i: any): [string, string] =>
  i.stale ? ["stale", "newer art: fill again"]
  : !i.files.length ? ["plain", "not painted"]
  : !i.approved ? ["needs", "painted, to review"]
  : i.placeholders ? ["ok", "approved, not filled in"]
  : ["ok", "in the storyboard"];

/**
 * Pipeline v3.1 (owner, 2026-12-16): the measured spoken length against the video's cap. Art is refused until it is
 * measured, fresh and within the cap; Suggest trims asks Claude for a shorter script (it comes back to gate 1).
 */
export function LengthLine({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload?: () => void }) {
  const { run, toast } = useLive();
  // Force approve (owner, 2026-12-24): the owner may let the video run past its cap; art, voice and render then go on
  const setOverride = async (on: boolean) => {
    if (on && !window.confirm(`Let this video run long?\n\nThe voice runs ${fmtSec(L.seconds)}, over the ${L.cap} s cap. Art, voice and render will stop refusing it for length (the history records it). Put the cap back here at any time.`)) return;
    try {
      await post(`/gate/${niche}/${slug}/length`, { action: on ? "force" : "clear" });
      toast(on ? "This video may run long" : "The length cap applies again", "ok");
      if (reload) reload(); else window.location.reload();
    } catch (e: any) { toast(e.message, "err"); }
  };
  const trimJob = useClaudeJob(slug, "draft");
  const L = v.length;
  if (!L) return null;
  const trimming = trimJob?.state === "running" || trimJob?.state === "queued";
  // the trims are written: the script now differs from the storyboard (gate 1, then Update the words, then measure)
  const trimmed = !!v.storyboard?.drift;
  const tone = L.missing || L.stale ? "plain" : L.over ? "needs" : "ok";
  // ElevenLabs niches (owner, 2026-12-21): the length is measured on the narration take, so it is recorded first
  const E = v.eleven;
  const needTake = !!E && !E.matches;
  const text = L.missing ? "Not measured yet"
    : `${fmtSec(L.seconds)} measured${L.stale ? " (out of date: the words or the voice speed changed)" : ""}`;
  return (
    <div className="row small" style={{ gap: 8, margin: "6px 0", flexWrap: "wrap" }}>
      <span className={`badge ${tone}`}>Length</span>
      <span>{text} · cap {L.cap} s{L.long ? " (long cut)" : ` (target ${L.target} s)`}</span>
      {L.over && !L.stale && !L.forced && <span className="small" style={{ color: "var(--bad, #e07a6a)" }}>about {L.trimWords} words too long: art waits until it fits</span>}
      {L.over && !L.stale && !L.forced && <button className="small danger" title="Your override: let this video run past its cap" onClick={() => setOverride(true)}>Force: let it run long</button>}
      {L.forced && <span className="badge needs" title="Force approve: art, voice and render do not refuse it for length">Running long by your choice</span>}
      {L.forced && <button className="small ghost" onClick={() => setOverride(false)}>Put the cap back</button>}
      {(L.missing || L.stale) && <span className="small muted">art waits for the measurement</span>}
      {!needTake && <button className={`small${nextCls(v, "measure")}`} onClick={() => run("measure", { slug })}>{L.missing ? "Measure length" : "Measure again"}</button>}
      {E && (
        <div className="col" style={{ gap: 4, flexBasis: "100%" }}>
          {E.take && <div className="row small" style={{ gap: 6 }}>
            <span className={`badge ${E.matches ? "ok" : "stale"}`}>Narration take</span>
            <span className="mono">{E.take.split("/").pop()}</span>{E.durationSec ? <span>{fmtSec(E.durationSec)}</span> : null}
            {!E.matches && <span className="muted">the words changed since it was recorded: record a new take</span>}
            <audio controls preload="none" src={media(E.take.replace(/\.json$/, ".mp3"))} style={{ height: 28 }} />
          </div>}
          {needTake && <ElevenRun v={v} niche={niche} slug={slug} stage="narration" label={E.take ? "Record a new take (ElevenLabs)" : "Record the narration (ElevenLabs)"}
            disabledReason={!v.ok?.scriptOk ? "Approve the script first (gate 1)" : v.storyboard?.drift ? "Update the words first" : null} />}
        </div>
      )}
      {L.over && !L.stale && !L.forced && L.trimMessage && !trimming && !trimmed && (
        <button className={`small primary${nextCls(v, "suggest-trims")}`} title="A Claude run shortens the script and measures it with the real voice until it fits; the shorter script comes back to you at gate 1 (Script card), then Update the words"
          onClick={() => run("claude", { stage: "draft", niche, slug, mode: "resume", message: L.trimMessage })}>Suggest trims (Claude)</button>
      )}
      {L.over && trimming && <span className="small muted">Claude is trimming the script and measuring it…</span>}
      {L.over && !trimming && trimmed && <span className="small muted">The script has changed since this measurement: {v.ok?.scriptOk ? "Update the words (above), then Measure again" : "approve the trims on the Script card (gate 1), then Update the words and Measure again"}.</span>}
    </div>
  );
}

/** The planned paintings (storyboard plan): what each shows, which scenes, how long, and how far the art is. */
export function PlanPanel({ v, slug, plan, action, pick, children }: {
  v: any; slug: string; plan: any; action?: ReactNode;
  /** Art card: tick paintings not painted yet, to generate only those (owner, 2026-11-30) */
  pick?: { ids: string[]; toggle: (id: string) => void };
  children?: ReactNode;
}) {
  const max = v.nicheInfo.limits?.maxPaintings;
  return (
    <div className="panel" style={{ overflowX: "auto" }}>
      <div className="panel-head">
        <h3>Planned paintings</h3>
        <span className="small muted">{plan.items.length}{max ? ` of at most ${max}` : ""} · {plan.made} painted · {plan.approved} approved</span>
        {action && <div className="right row">{action}</div>}
      </div>
      <p className="small muted">From the storyboard plan (no approval, v3.0): one painting per row, painted as <code>art/videos/{slug}/scene-&lt;id&gt;.png</code>. To change what a painting shows, edit it in the Scene plan view (you see the result at gate 2).</p>
      <LengthLine v={v} niche={v.nicheInfo.name} slug={slug} />
      {children}
      <table className="t">
        <thead><tr>{pick && <th></th>}<th>Painting</th><th>What it shows</th><th>Figures</th><th>Wears</th><th>Scenes</th><th>On screen</th><th>Art</th></tr></thead>
        <tbody>{plan.items.map((i: any) => {
          const [cls, label] = ART_STATE(i);
          return (
            <tr key={i.id}>
              {pick && <td>{!i.files.length
                ? <input type="checkbox" checked={pick.ids.includes(i.id)} onChange={() => pick.toggle(i.id)} aria-label={`Paint ${i.id}`} />
                : <span className="faint small" title="Already painted: use Edit on Scenes painted to change it">✓</span>}</td>}
              <td><code>{i.id}</code>
                {/* camera move and place (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md) */}
                {i.move && <div><span className={`badge small ${i.heroMove ? "needs" : "plain"}`} title={i.heroMove ? "The video's hero move" : "Camera move"} style={{ whiteSpace: "nowrap" }}>{i.heroMove ? "★ " : ""}{i.move}</span></div>}
                {i.location && <div><span className={`badge small ${(plan.videoLocations?.toMake ?? []).includes(i.location) ? "stale" : "ok"}`} title="Location sheet" style={{ whiteSpace: "nowrap" }}>{i.location}</span></div>}
              </td>
              <td className="small" style={{ minWidth: 420, width: "50%" }}>{i.brief}{i.setting && <div className="faint">{i.setting}</div>}</td>
              <td className="small">{(i.figures ?? []).join(", ")}</td>
              <td className="small" style={{ width: "1%" }}>{Object.entries(i.wear ?? {}).map(([f, items]: [string, any]) => (
                // one item per row (owner, 2026-12-19), so the column stays narrow and the brief gets the room
                <div key={f} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, marginBottom: 6 }}><strong>{f}:</strong>{(items as string[]).map((it) => <span key={it} title={it.includes("/") ? `from the ${it.split("/")[0]} wardrobe library (art/wardrobes/)` : `${f}'s own wardrobe item`}
                  className={`badge ${(plan.libraryMissing ?? []).some((t: string) => t.endsWith(` ${it}`)) || (plan.itemsToMake ?? []).some((t: string) => t.endsWith(`/${it}`) && !it.includes("/"))
                    || (plan.videoWardrobe?.items ?? []).some((m: any) => !m.filed && m.ref === it) ? "needs" : it.includes("/") ? "ok" : "plain"}`} style={{ whiteSpace: "nowrap" }}>{it}</span>)}</div>
              ))}</td>
              <td className="small mono">{i.scenes.join(", ")}</td>
              <td className="small nowrap">{fmtSec(i.seconds)}</td>
              <td className="small"><span className={`badge ${cls}`}>{label}</span>{i.approved && <div className="mono faint">{i.approved}</div>}</td>
            </tr>
          );
        })}</tbody>
      </table>
      {plan.sheetsNeeded.length > 0 && <p className="small muted">New character sheets the art run will need: {plan.sheetsNeeded.join(", ")}.</p>}
      {plan.itemsToMake?.length > 0 && <p className="small muted">Wardrobe items the art run will make (highlighted): {plan.itemsToMake.join(", ")}.</p>}
      {plan.videoLocations?.toMake?.length > 0 && <p className="small muted">New location sheets for this video (highlighted; they join the shared location library, marked new): {plan.videoLocations.toMake.join(", ")}.</p>}
      {plan.videoWardrobe?.toMake?.length > 0 && <p className="small muted">New wardrobe items for this video's one wardrobe sheet (highlighted; library items join the library, marked new): {plan.videoWardrobe.toMake.join(", ")}.</p>}
      {plan.libraryMissing?.length > 0 && <p className="small" style={{ color: "var(--bad, #e07a6a)" }}>Not in the wardrobe library (fix the plan's wear before art): {plan.libraryMissing.join("; ")}.</p>}
    </div>
  );
}

/**
 * Two views of the Art card share this. "plan" (Scene plan): the storyboard plan, built automatically after gate 1;
 * v3.0 has no plan approval (read it, ask for changes, update it from the script when the script changed).
 * "fill" (Storyboard): the filled-in storyboard; fill runs automatically after gate 3 (no Fill button), then
 * validate, depth maps, camera, Remotion Studio.
 */
/**
 * The script changed after this storyboard was built (owner, 2026-12-11): two ways to update it.
 * 1. Update the words: the new words go into the existing scenes at once (no Claude run); nothing else changes.
 * 2. Remake the scene plan: the storyboard moves to storyboards/old/ and a new plan is built from the script.
 */
function ScriptUpdate({ v, niche, slug, drift, reload }: { v: any; niche: string; slug: string; drift: any; reload: () => void }) {
  const { toast } = useLive();
  const [busy, setBusy] = useState<string | null>(null);
  const scriptOk = !!v.ok?.scriptOk;
  const w = drift.words ?? { ok: false, reason: "no word plan" };
  const go = async (mode: "words" | "remake") => {
    if (mode === "remake" && !window.confirm("Remake the scene plan from the new script?\n\nThe current storyboard moves to storyboards/old/ (kept, not deleted) and Claude builds a new plan. Paintings and clips that no longer fit the new plan will need to be made again (credits) and approved at gates 2 and 3.")) return;
    setBusy(mode);
    try {
      const r = await post(`/storyboard-from-script/${niche}/${slug}`, { mode });
      toast(mode === "words" ? `Words updated in ${r.changed.length} scene(s): ${r.changed.join(", ")}. Run voice again.` : "Old storyboard moved aside; the new scene plan is being built", "ok");
      reload();
    } catch (e: any) { toast(e.message, "err"); } finally { setBusy(null); }
  };
  return (
    <div className="callout gold" style={{ marginBottom: 10 }}>
      <div className="small"><strong>{drift.punctuation ? "The script's punctuation changed." : "The narration is from an older script."}</strong> First difference at word {drift.word}: storyboard “…{drift.storyboard}…” vs script “…{drift.script}…”.</div>
      {!scriptOk && <div className="small muted" style={{ marginTop: 4 }}>Approve the script first (gate 1), then pick how to update.</div>}
      <div className="row" style={{ marginTop: 8, gap: 8, alignItems: "flex-start" }}>
        <div className="col" style={{ flex: 1, gap: 4 }}>
          <button className={`primary${nextCls(v, "update-words")}`} disabled={!scriptOk || !w.ok || !!busy} title={!w.ok ? w.reason : ""} onClick={() => go("words")}>
            {busy === "words" ? "Updating…" : "1. Update the words"}
          </button>
          <span className="small muted">
            {w.ok ? `Instant, no Claude run: the new words go into the same scenes (${w.changed.length} scene${w.changed.length === 1 ? "" : "s"}: ${w.changed.join(", ")}). Pictures, clips, labels and sources stay. Then run voice again.`
              : `Not possible here: ${w.reason}.`}
          </span>
        </div>
        <div className="col" style={{ flex: 1, gap: 4 }}>
          <button disabled={!scriptOk || !!busy} onClick={() => go("remake")}>{busy === "remake" ? "Starting…" : "2. Remake the scene plan"}</button>
          <span className="small muted">A Claude run builds a new plan from the script. The old storyboard is kept in storyboards/old/. Pictures that no longer fit need new art and gates 2 and 3.</span>
        </div>
      </div>
    </div>
  );
}

export function StoryboardTab({ v, reload, niche, slug, mode = "plan" }: TabProps & { mode?: "plan" | "fill" }) {
  const { run } = useLive();
  const [edit, setEdit] = useState<string | null>(null); // the id of the scene open in the editor
  const fillJob = useClaudeJob(slug, "fill");
  // videos made before v3.0 keep the plan approval, the names gate before the plan and the Fill button (owner, 2026-12-08)
  const legacy = !!v.legacy;
  const { call, busy } = useGate(niche, slug, reload);
  const planBlocked = !v.ok.scriptOk ? (legacy ? "Approve the script first" : "Approve the script first (gate 1)") : legacy && !v.ok.namesOk ? "Approve every name first (Names)" : null;
  const jobs = useJobsFor(slug);
  const sb = v.storyboard;
  const scriptPath = v.script?.path ?? `ideas/${niche}/${slug}.script.md`;
  if (!sb && mode === "fill") return (
    <div className="panel"><div className="empty">No storyboard yet. It is built automatically after gate 1 (Scene plan).</div></div>
  );
  if (!sb) return (
    <div className="col">
      <div className="panel">
        <div className="empty">No storyboard yet.</div>
        {v.nicheInfo.painted && <p className="small muted">The storyboard plan comes before the art: one scene and one painting per beat (who, what happens, where), with a clip brief for every beat. It is built automatically after gate 1 and has no approval; the art run then paints exactly those paintings{v.nicheInfo.limits?.maxPaintings ? ` (at most ${v.nicheInfo.limits.maxPaintings})` : ""} and you see them at gate 2.</p>}
      </div>
      <div className="panel"><ClaudeRun v={v} niche={niche} slug={slug} stage="storyboard" chat={`/storyboard ${scriptPath}`} disabledReason={planBlocked} /></div>
    </div>
  );
  const stage = v.stages.find((s: any) => s.key === "storyboard");
  const fillStage = v.stages.find((s: any) => s.key === "fill");
  const lastValidate = jobs.find((j) => j.command === "validate");
  const lastDepth = jobs.find((j) => j.command === "depth");
  const lastStudio = jobs.find((j) => j.command === "studio");
  const total = sb.scenes.reduce((a: number, s: any) => a + (s.durationSec || 0), 0);
  const plan = sb.plan;
  // the camera column appears once the paintings are filled in (the Storyboard card)
  const filled = sb.scenes.some((s: any) => !s.clip && (s.visual?.type === "painting" || s.visual?.type === "clip") && s.visual.src);
  const planItem = (id: string) => plan?.items.find((i: any) => i.id === id);
  const fill = mode === "fill";
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head">
          <h3>{fill ? "Storyboard (filled)" : "Scene plan"}</h3>{!fill && !legacy && <span className="badge plain">no approval</span>}<code className="small faint">{sb.path}</code>
          <span className="small muted">{sb.scenes.length} scenes · {fmtSec(total)} planned</span>
        </div>
        <p className="small muted">{fill ? fillStage?.detail : stage.detail}</p>
        {sb.drift && <ScriptUpdate v={v} niche={niche} slug={slug} drift={sb.drift} reload={reload} />}
        {!fill && <LengthLine v={v} niche={niche} slug={slug} reload={reload} />}
        <div className="row">
          <button onClick={() => run("validate", { slug })}>Validate</button>
          {legacy && !fill && (stage.state === "done"
            ? <button disabled={!!busy} onClick={() => call("storyboard", { action: "clear" }, "Storyboard approval cleared")}>Clear approval</button>
            : <button className={`primary${nextCls(v, "approve-storyboard")}`} disabled={!!busy || (!!v.script && !v.ok.scriptOk)} onClick={() => call("storyboard", { action: "approve" }, plan?.placeholders ? "Storyboard plan approved" : "Storyboard approved")}>{busy ? "Validating…" : plan?.placeholders ? "Approve plan" : "Approve storyboard"}</button>)}
          {sb.depthMissing.length > 0 && <button onClick={() => run("depth", { slug, images: sb.depthMissing })}>Make {sb.depthMissing.length} depth map(s)</button>}
          <button onClick={() => run("studio", {})} title="Opens Remotion Studio in your browser">Open in Remotion Studio</button>
        </div>
        {fill && fillStage?.state !== "skipped" && (
          <div style={{ marginTop: 10 }}>
            {legacy ? <>
              <p className="small muted">Fill puts the approved paintings and clips into the storyboard: copies them to the video's assets, makes the depth maps and sets each scene's camera move. Then Sound is next.</p>
              <ClaudeRun v={v} niche={niche} slug={slug} stage="fill" label="Fill storyboard" chat={`/storyboard fill ${scriptPath}`}
                disabledReason={!v.ok.sbOk ? "Approve the storyboard plan first (Scene Planning)" : !v.ok.artOk ? "Approve the art set first (Art)" : null} />
            </> : <>
            <p className="small muted">Fill runs automatically after gate 3: it puts the approved paintings and clips into the storyboard, copies them to the video's assets, makes the depth maps and sets each scene's camera move. Then Sound is next.</p>
            {/* when the automatic start did not happen (or newer art is due), the owner can start it here (2026-12-21) */}
            {fillStage?.state !== "done"
              ? <ClaudeRun v={v} niche={niche} slug={slug} stage="fill" label="Fill storyboard" chat={`/storyboard fill ${scriptPath}`}
                  disabledReason={!v.ok.sbOk ? "The storyboard plan does not match the approved script" : !v.ok.artOk ? "Approve the scenes and the clips first (gates 2 and 3)" : null} />
              : fillJob && <ClaudeJobView j={fillJob} />}
            </>}
          </div>
        )}
        <div className="col" style={{ marginTop: 10 }}>
          {lastValidate ? <JobInline id={lastValidate.id} /> : v.lastRuns.validate && <CheckLines results={v.lastRuns.validate.results} />}
          {lastDepth && <JobInline id={lastDepth.id} />}
          {lastStudio && <JobInline id={lastStudio.id} />}
        </div>
      </div>
      {(sb.labels?.problems?.length ?? 0) > 0 && (() => {
        const probs: any[] = sb.labels.problems;
        const errs = probs.filter((p) => p.level === "error").length;
        return (
          <div className="panel">
            <div className="panel-head"><h3>On-screen labels</h3><span className={`badge ${errs ? "stale" : "plain"}`}>{errs ? `${errs} to fix before the voice` : `${probs.length} to look at`}</span></div>
            <p className="small muted">A label is a one-row tag: a name, place, time or moment (title up to {sb.labels.max.title} characters, caption up to {sb.labels.max.caption}). Never a source, at most two names in a row, no sentences.</p>
            <ul className="small" style={{ margin: "4px 0 10px" }}>
              {probs.map((p, i) => <li key={i}><button className="link" onClick={() => setEdit(p.scene)}>{p.scene}</button> <span className={p.level === "error" ? "" : "muted"}>{p.msg}</span></li>)}
            </ul>
            <ClaudeRun v={v} niche={niche} slug={slug} stage="labels" label="Shorten labels" chat={`shorten the on-screen labels of ${slug} (storyboard skill, label rules)`} />
            <p className="small faint">Claude rewrites only these titles and captions, from the fact sheet; nothing else in the storyboard can change. Or click a scene to edit it yourself.</p>
          </div>
        );
      })()}
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="t">
          <thead><tr><th></th><th>Scene</th><th>Narration (read-only)</th>{filled && <th>Motion / focus</th>}<th>On-screen text</th><th>Length</th><th></th></tr></thead>
          <tbody>
            {sb.scenes.map((s: any) => {
              // intro/outro scenes have no picture: the bookend video is their thumbnail (an old picture there is ignored)
              const bookend = s.clip ? v.nicheInfo.bookendVideos?.[s.clip] ?? null : null;
              if (s.clip) return (
                <tr key={s.id}>
                  <td>{bookend ? <video className="sb-thumb" src={`${media(bookend)}#t=0.5`} muted preload="metadata" style={{ objectFit: "cover", background: "#000" }}
                      onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0.5; }} /> : <div className="sb-thumb" />}</td>
                  <td><code>{s.id}</code><div><span className="badge plain">{s.clip} clip</span></div></td>
                  <td style={{ maxWidth: 360 }}>{s.narration}</td>
                  <td className="small muted" colSpan={filled ? 2 : 1}>{bookend ? `The ${s.clip} video plays here; no picture of its own.` : "No picture."}{s.visual && <div><span className="badge stale">has a picture ({s.visual.type}): ignored</span></div>}</td>
                  <td className="small nowrap">{fmtSec(s.durationSec)}</td>
                  <td></td>
                </tr>
              );
              const vis = s.visual ?? {};
              const img = (vis.type === "painting" || vis.type === "image") && vis.src ? `renderer/public/${vis.src}` : null;
              const clip = vis.type === "clip" && vis.src ? `renderer/public/${vis.src}` : null;
              const clipOk = clip ? (sb.clipAssets ?? []).some((c: any) => c.approved && c.file === String(vis.src).split("/").pop()) : true;
              const pi = vis.plan ? planItem(vis.plan.id) : null;
              // a planned picture not filled in yet: show its approved painting from art/ if there is one
              const planned = (vis.type === "painting" || vis.type === "clip") && !vis.src;
              const artImg = planned && pi?.approved ? `art/videos/${slug}/${pi.approved}` : null;
              return (
                <tr key={s.id}>
                  <td>{artImg ? <img className="sb-thumb" src={small(240, artImg)} alt="" loading="lazy" style={{ opacity: 0.7 }} title="Approved painting, not in the storyboard yet" />
                    : img ? <img className="sb-thumb" src={small(240, img)} alt="" loading="lazy" />
                    : clip ? <video className="sb-thumb" src={`${media(clip)}#t=1`} muted preload="metadata" style={{ objectFit: "cover", background: "#000" }}
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 1; }} />
                    : <div className="sb-thumb" />}</td>
                  <td><code>{s.id}</code>{s.clip && <div><span className="badge plain">{s.clip} clip</span></div>}{(planned || vis.keep || !clipOk) && <div>{planned && <span className="badge needs" title={vis.plan?.brief}>planned</span>}{vis.keep && <span className="badge ok" title="Your pick: Fill storyboard leaves this scene">kept</span>}{!clipOk && <span className="badge stale">clip not approved</span>}</div>}</td>
                  <td style={{ maxWidth: 360 }}>{s.narration || <em className="faint">(silent)</em>}{s.source && <div className="small faint" title={s.source}>source ✓</div>}</td>
                  {filled && <td className="small">{vis.type === "clip" ? <>{vis.fit ?? "slow"}{vis.clipSec != null && <div className="faint">{fmtSec(vis.clipSec)} clip</div>}</> : vis.motion ?? (vis.type === "painting" ? "push-in" : "")}{vis.focus && <div className="faint">({vis.focus.x}, {vis.focus.y})</div>}{vis.parallax != null && <div className="faint">parallax {vis.parallax}</div>}{vis.snap && <div className="faint">snap{vis.snap.word ? ` “${vis.snap.word}”` : ""}</div>}{vis.punch && <div className="faint">punch-in{vis.punch.word ? ` “${vis.punch.word}”` : ""}</div>}{vis.insert && <div className="faint">insert “{vis.insert.word}”</div>}{vis.endSrc && <div className="faint">→ {String(vis.endSrc).split("/").pop()}</div>}</td>}
                  <td className="small">{vis.title && <div><strong>{vis.title}</strong></div>}{vis.caption && <div className="muted">{vis.caption}</div>}{vis.text && <div>{vis.text}</div>}{vis.textPosition === "middle" && (vis.title || vis.caption) && <span className="badge plain">middle</span>}</td>
                  <td className="small nowrap">{fmtSec(s.durationSec)}</td>
                  <td><button className="small" onClick={() => setEdit(s.id)}>Edit</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <FixBox v={v} niche={niche} slug={slug} area={fill ? "storyboard" : "plan"} reload={reload}
          scenes={sb.scenes.filter((x: any) => !x.clip).map((x: any) => x.id)}
          hint={fill
            ? "Claude finds the cause and fixes the pictures' settings (camera, joins, labels, sounds) in the storyboard; never the words or timings. Undo puts it back."
            : "Claude fixes the paintings' plans (brief, figures, wear, transitions); never the words. Undo puts it back."}
          placeholder={fill ? "e.g. Scene dawn's camera pushes the wrong way; the label on peace covers her face." : "e.g. Paintings 3 and 5 both hand over with an eye push; Hathor should wear the library's broad collar."} />
        {fill && <><hr /><JoinsButtons v={v} slug={slug} /></>}
      </div>
      {!fill && (
        <div className="panel">
          <RequestChanges v={v} niche={niche} slug={slug} stage="storyboard" placeholder="e.g. Give the battle scene a pan-left and focus on Rama; drop the caption on the pause." />
          <hr />
          <ClaudeRun v={v} niche={niche} slug={slug} stage="storyboard" label="Rebuild storyboard plan" chat={`/storyboard ${scriptPath}`} disabledReason={planBlocked} />
          {plan && <p className="small faint">A rebuild plans the pictures again as placeholders; the approved paintings are filled back in afterwards.</p>}
        </div>
      )}
      {edit && (() => {
        // the scenes with an Edit button (not the intro and outro), in storyboard order; the open one is read fresh after each save
        const editable = sb.scenes.filter((x: any) => !x.clip);
        const i = editable.findIndex((x: any) => x.id === edit);
        if (i < 0) return null;
        const nav: SceneNav = {
          prev: i > 0 ? () => setEdit(editable[i - 1].id) : null,
          next: i < editable.length - 1 ? () => setEdit(editable[i + 1].id) : null,
          pos: `${i + 1} of ${editable.length}`,
        };
        return <VisualEditor key={edit} v={{ ...v, slug }} scene={editable[i]} nav={nav} reload={reload} onClose={() => setEdit(null)} />;
      })()}
    </div>
  );
}
