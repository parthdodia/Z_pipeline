import { FixBox, useStartFix, useFixJob } from "../../components/fix";
import { ForceApprove } from "../../components/force";
import { Fragment, useState } from "react";
import { media, small, post, put, upload } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { Confirm, CopyButton, Lightbox, Markdown, Modal, type Zoom, nextCls } from "../../components/ui";
import { COST, ClaudeJobView, ClaudeRun, EditImage, GenerateArt, MakeClips, useClaudeJob } from "../../components/claude";
import { useGate, type TabProps } from "../Video";
import { PlanPanel, LengthLine } from "./Storyboard";
import { BudgetBar } from "../../components/budget";

// v3.0 (2026-12-08): no per-item approvals and no art-set approval. Gate 2 approves every painting in one grid
// (sheets are a pre-step inside it), gate 3 every clip; a regenerated clip is approved on its own. Set aside,
// Repaint note and Edit stay. Every Generate shows the credits against the video's cap (1,200) first.
// The Art card: the Art box (run status, the two gates, the budget) above a ribbon of four
// tabs: Characters (character sheet table, character assets), Scenes (planned paintings, scenes
// painted), Clips (planned clips, scenes generated) and Resources (contact sheets, set aside, notes).
// Each box has its own Generate button (credit dialog, then a focused art run that does only that part
// and stops for review); the Storyboard card then fills the storyboard.
type ArtRibbon = "characters" | "scenes" | "clips" | "resources";
/**
 * The combined wardrobe sheet, made by hand (owner, 2026-12-22): one prompt for every item still to make, in a numbered
 * grid; the owner generates it and uploads the one image. Studio cuts it, matches each piece to its item by its place in
 * the grid and files them all; anything it can't place stays "to make" and the next prompt lists only those.
 */
function WardrobeSheetBar({ sheet, niche, slug, reload }: { sheet: any; niche: string; slug: string; reload: () => void }) {
  const { toast } = useLive();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<any>(null);
  const key = sheet.items.map((m: any) => m.label).join("|");
  const send = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const r = await upload(`/wardrobe-sheet-upload/${niche}/${slug}?key=${encodeURIComponent(key)}`, file);
      setLast(r);
      toast(`Filed ${r.filed.length} item${r.filed.length === 1 ? "" : "s"}${r.missing.length ? `; ${r.missing.length} still to make` : ""}`, r.missing.length ? "info" : "ok");
      reload();
    } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row" style={{ gap: 6, alignItems: "center" }}>
        <button className="small" onClick={() => setOpen(!open)}>{open ? "Hide prompt" : "Prompt"}</button>
        <CopyButton text={sheet.prompt} label="Copy prompt" />
        <label className="btn small" title="Upload the one sheet you generated: Studio cuts out every item and files it" style={{ cursor: busy ? "wait" : "pointer" }}>
          {busy ? "Uploading…" : "Upload sheet"}
          <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void send(f); }} />
        </label>
        <span className="faint small">{sheet.items.length} item{sheet.items.length === 1 ? "" : "s"} in a {sheet.rows} × {sheet.cols} grid, {sheet.aspect}, text to image</span>
      </div>
      {open && <pre className="small" style={{ whiteSpace: "pre-wrap", maxHeight: 320, overflow: "auto", margin: 0 }}>{sheet.prompt}</pre>}
      {last && (
        <div className="small">
          {last.filed.length > 0 && <div>Filed: {last.filed.map((f: any) => f.label).join(", ")} <a href={media(last.contact)} target="_blank" rel="noreferrer">see the cut pieces</a></div>}
          {last.notes?.map((t: string) => <div key={t} className="faint">{t}</div>)}
          {last.missing.length > 0 && <div className="faint">Not placed (still to make; the prompt now lists only these): {last.missing.map((m: any) => `${m.label} (${m.why})`).join("; ")}</div>}
        </div>
      )}
    </div>
  );
}

export function ArtTab({ v, reload, niche, slug }: TabProps) {
  const { toast } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  // "Check" on a painting or clip (owner, 2026-12-17): Claude compares it with its brief, the sheets and the lore, and
  // lists what to ask for in an Edit before any credits are spent
  const startFix = useStartFix(niche, slug);
  const artFix = useFixJob(slug, "art");
  const checking = !!artFix && (artFix.state === "running" || artFix.state === "queued");
  const checkImage = (target: string) => startFix("art", { kind: "check", target, message: `Check ${target.split(":")[1]} against its plan's brief, the character sheets, the fact sheet and the art rules (art/README.md): wrong or extra figures, a supporting character that looks like the main one, props the story doesn't have there, a still scene instead of action, objects floating, style drift. For each problem, the change to ask for in an Edit.` });
  const [zoom, setZoom] = useState<Zoom>(null);
  const [aside, setAside] = useState<string | null>(null);
  const [note, setNote] = useState<{ file: string; text: string } | null>(null);
  const [brief, setBrief] = useState<{ id: string; scene: string; text: string } | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [castPick, setCastPick] = useState<string[]>([]);
  const [paintPick, setPaintPick] = useState<string[]>([]);
  const [paintNote, setPaintNote] = useState("");
  // the Art card always opens on Characters, the character sheet (owner, 2026-11-30); the last tab is not remembered
  const [ribbon, setRibbon] = useState<ArtRibbon>("characters");
  const artJob = useClaudeJob(slug, "art");
  const briefsJob = useClaudeJob(slug, "briefs");
  const writingBriefs = briefsJob?.state === "running" || briefsJob?.state === "queued";
  const a = v.art;
  if (!a) return <div className="panel"><div className="empty">This niche has no paintings; the art stage is skipped.</div></div>;
  const pending = a.paintings.filter((p: any) => !p.approved).length;
  const clips: any[] = a.clips ?? [];
  const clipsPending = clips.filter((c) => !c.approved).length;
  const sheetList: string[] = a.characters.flatMap((c: any) => [c.preview ? media(c.sheet ?? c.preview) : null, c.wardrobe?.preview ? media(c.wardrobe.sheet) : null]).filter(Boolean);
  const base = (f: string) => f.replace(/\.(png|jpe?g|webp)$/i, "");
  const toggle = (f: string) => setPick((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f]));
  const stage = v.stages.find((s: any) => s.key === "art");
  const fillStage = v.stages.find((s: any) => s.key === "fill");
  const scriptPath = v.script?.path ?? `ideas/${niche}/${slug}.script.md`;
  const plan = v.storyboard?.plan;
  const r = a.ready; // null for older videos without a storyboard plan
  // videos made before v3.0 keep their old approvals here (owner, 2026-12-08): the plan approval, each character,
  // painting and clip approved, then the art set. New videos: the two gates.
  const legacy = !!v.legacy;
  // one take (format.camera "one-take"; owner, 2026-12-12): clips are transitions between two paintings
  const oneTake = v.nicheInfo?.camera === "one-take";
  // v3.0: no plan approval; the plan only has to exist and match the approved script
  const planNotApproved = legacy
    ? (!v.ok.scriptOk ? "Approve the script first" : !v.storyboard ? "Build the storyboard plan first (Scene Planning)" : plan && !v.ok.sbOk ? "Approve the storyboard plan first (Scene Planning)" : null)
    : !v.ok.scriptOk ? "Approve the script first (gate 1)" : !v.storyboard ? "The storyboard plan is not built yet (Scene plan)" : plan && !v.ok.sbOk ? "The plan does not match the approved script yet (Scene plan)" : null;
  const clipsStage = v.stages.find((s: any) => s.key === "clips");
  const gate3Done = !!(v.status?.gates?.clips?.approvedAt);

  // ---- what each Generate button would do
  const sheetCount = r ? r.sheetsToMake.length : 0;
  // one combined wardrobe sheet per video (owner, 2026-12-19; docs/prd-combined-wardrobe.md)
  const vw = r?.videoWardrobe ?? null;
  // location sheets (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md)
  const vl = r?.videoLocations ?? null;
  const wardrobeCount = r ? r.wardrobeSheets.length + (vw?.sheetsNeeded ?? 0) : 0;
  // picks are "sheet:<folder>" and "wardrobe:<folder>"; only ones that can still be made count
  const makeable = [...(r?.figures ? r.figures.flatMap((f: any) => [f.canSheet ? `sheet:${f.folder}` : null, f.canWardrobe ? `wardrobe:${f.folder}` : null].filter(Boolean)) : []),
    ...(vw?.toMake?.length ? ["wardrobe:video"] : []), ...(vl?.toMake?.length ? ["locations:video"] : [])];
  const castSel = castPick.filter((t) => makeable.includes(t));
  const toggleCast = (t: string) => setCastPick((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
  const selSheets = castSel.filter((t) => t.startsWith("sheet:")).length;
  const selWardrobes = castSel.filter((t) => t.startsWith("wardrobe:") && t !== "wardrobe:video").length + (castSel.includes("wardrobe:video") ? vw?.sheetsNeeded ?? 1 : 0);
  const selLocations = castSel.includes("locations:video") ? vl?.sheetsNeeded ?? 0 : 0;
  const selNames = [...new Set(castSel.map((t) => (t === "wardrobe:video" ? "this video's wardrobe" : t === "locations:video" ? "the location sheets" : r?.figures?.find((f: any) => f.folder === t.split(":")[1])?.figure ?? t)))];
  const sheetsReason = planNotApproved ?? (!r ? "No storyboard plan" : sheetCount + wardrobeCount + (r.itemsToMake.length ? 1 : 0) + (vl?.sheetsNeeded ?? 0) === 0 ? "Nothing to generate: every sheet exists" : null);
  const toPaint = plan ? plan.items.filter((i: any) => !i.files.length) : [];
  const twoRef = toPaint.filter((i: any) => (i.figures?.length ?? 0) >= 2).length;
  // pick single paintings to make (owner, 2026-11-30), like the clips; only ones not painted yet count
  const paintSel = paintPick.filter((id) => toPaint.some((i: any) => i.id === id));
  const twoRefSel = toPaint.filter((i: any) => paintSel.includes(i.id) && (i.figures?.length ?? 0) >= 2).length;
  const togglePaint = (id: string) => setPaintPick((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const paintReason = planNotApproved ?? (!r ? "No storyboard plan" : !toPaint.length ? "Every planned painting is painted"
    : legacy ? (!r.sheetsReady ? `Approve the character sheets first${r.sheetsUnapproved.length ? ` (${r.sheetsUnapproved.join(", ")})` : ""}${r.wardrobesUnapproved.length ? `; wardrobes: ${r.wardrobesUnapproved.join(", ")}` : ""}${sheetCount + wardrobeCount ? "; some are not made yet" : ""}` : null)
    : sheetCount + wardrobeCount + (vl?.sheetsNeeded ?? 0) > 0 ? "Make the character sheets first (Characters tab); they are a pre-step of gate 2, not a gate" : null);
  // paintings at a known place: at most maxRefs of them take its sheet as one more reference (14 credits each)
  const locRefsFor = (items: any[]) => Math.min(vl?.maxRefs ?? 0, items.filter((i: any) => i.location).length);
  // AI clips: one row per planned painting that has an approved painting
  // camera-led takes (owner, 2026-12-16): one row per take (its first painting); paintings inside a take have no row
  const takes = v.nicheInfo?.takes ?? null;
  const itemOf = (id: string) => (plan?.items ?? []).find((i: any) => i.id === id);
  const clipRows = plan ? plan.items.filter((i: any) => i.approved && !i.inTake).map((i: any) => ({ ...i, painting: i.approved, made: clips.filter((c) => c.file.startsWith(`clip-${base(i.approved)}`) || c.file.startsWith(`clip-scene-${i.id}`)) })) : [];
  const clipPick = pick.filter((f) => clipRows.some((row: any) => row.painting === f));
  // the transition storyboard comes first where the niche has quick transitions (PRD part K); the server refuses clips
  // until it covers every planned transition (needsBoard), so the buttons say so instead of failing
  const boardStep = !legacy && !!plan && !!v.transitions?.board && !v.transitions.board.error;
  const needsBoard = !!v.transitions?.needsBoard;
  const clipReason = legacy ? planNotApproved ?? (!clipRows.length ? "Approve paintings first" : null) : planNotApproved ?? (!v.ok.scenesOk ? "Approve the scenes first (gate 2)" : !clipRows.length ? "No approved paintings" : needsBoard ? "Make the transition storyboard first (step 1)" : null);
  const missingBriefs = plan ? plan.items.filter((i: any) => !i.animate).length : 0;
  const saveBrief = async () => {
    if (!brief) return;
    try { await put("/file", { path: v.storyboard.path, scenes: { [brief.scene]: { visual: { animate: brief.text } } } }); toast("Clip brief saved", "ok"); setBrief(null); reload(); }
    catch (e: any) { toast(e.message, "err"); }
  };
  const castWaiting = r?.figures ? r.figures.filter((f: any) => !f.approved).length : 0;
  const assetNames: string[] = a.characters.filter((c: any) => c.file && (!c.approvedHere || (c.wardrobe?.file && !c.wardrobeApprovedHere))).map((c: any) => c.name);
  const ribbonTabs: [ArtRibbon, string, number][] = [
    ["characters", "Characters", castWaiting], ["scenes", "Scenes", pending], ["clips", "Clips", clipsPending],
    ["resources", "Resources", 0],
  ];
  const check = (ok: boolean, label: string) => <div className="row small"><span className={`badge ${ok ? "ok" : "plain"}`}>{ok ? "✓" : "…"}</span>{label}</div>;

  // the narration and its length come before any art (v3.1; owner, 2026-12-21): when art is held for them, say so
  // here with the same controls as the Scene Planning card, instead of only an error on Generate
  const lenHeld = !legacy && !!v.length && (!v.length.ok || (!!v.eleven && !v.eleven.matches));
  return (
    <div className="col">
      {lenHeld && (
        <div className="callout gold">
          <b>Art waits for the narration.</b>{" "}
          <span className="small">{v.eleven && !v.eleven.matches ? "Record it first: its length is measured on the take, so no credits go on paintings that would not fit." : v.length.over ? "It runs over this video's cap: trim the script first." : "Its length is measured first, so no credits go on paintings that would not fit."}</span>
          <LengthLine v={v} niche={niche} slug={slug} reload={reload} />
        </div>
      )}
      <div className="panel">
        <div className="panel-head"><h3>Art</h3><span className="small muted">{stage.detail}</span></div>
        {artJob ? <ClaudeJobView j={artJob} /> : <p className="small faint">Each box in the tabs below has its own Generate button: it shows the credits first, then makes only that part and stops for your review.</p>}
        {v.budget && <div style={{ margin: "8px 0" }}><BudgetBar spent={v.budget.spent} cap={v.budget.cap} /></div>}
        {legacy ? <>
        {/* made before v3.0: the art-set checklist and its approval (filling the storyboard is on the Storyboard card) */}
        <div className="col" style={{ gap: 4, margin: "10px 0 8px" }}>
          {r && check(r.sheetsReady, "Characters made and approved")}
          {check(!!a.paintings.length && pending === 0 && (!r || r.paintingsReady), "Scene paintings painted and approved")}
          {check(clipsPending === 0, clips.length ? "Scene videos approved (or set aside)" : "Scene videos (optional, none made)")}
          {check(!!a.approvedAt, "Art set approved")}
        </div>
        <div className="row">
          {a.approvedAt
            ? <button disabled={!!busy} onClick={() => call("art", { action: "clear" }, "Art approval cleared")}>Clear art approval</button>
            : <button className={`primary${nextCls(v, "approve-scenes")}`} disabled={!!busy || pending > 0 || clipsPending > 0 || !a.paintings.length} onClick={() => call("art", { action: "approve" }, "Art approved")}>Approve art set</button>}
          {fillStage?.state !== "skipped" && <span className="small muted">Next: the <strong>Storyboard</strong> card puts the approved paintings and clips into the storyboard. <span className="faint">({fillStage?.detail})</span></span>}
        </div>
        </> :
        <div className="col" style={{ gap: 8, margin: "10px 0 8px" }}>
          <div className="row">
            <strong className="small">Gate 2: Scenes</strong>
            <span className="small muted">{stage.detail}</span>
            <span className="right" />
            {stage.state === "done"
              ? <button disabled={!!busy} onClick={() => call("scenes", { action: "clear" }, "Gate 2 approval cleared")}>Clear</button>
              : <button className={`primary${nextCls(v, "approve-scenes")}`} disabled={!!busy || stage.state !== "needs-you"} title={stage.state !== "needs-you" ? stage.detail : "Approve every painting on screen (set aside, repaint-note or edit any first)"}
                  onClick={() => call("scenes", { action: "approve" }, "Gate 2: scenes approved")}>Make clips from these</button>}
            {stage.state !== "done" && a.paintings?.length > 0 && <ForceApprove gate="scenes" what="the scenes (gate 2)" call={call} busy={busy}
              extra="Every painting on screen is approved, even if the plan still wants paintings or no longer matches the script." />}
          </div>
          {clipsStage && clipsStage.state !== "skipped" && (
            <div className="row">
              <strong className="small">Gate 3: Clips</strong>
              <span className="small muted">{clipsStage.detail}</span>
              <span className="right" />
              {clipsStage.state === "done"
                ? <button disabled={!!busy} onClick={() => call("clips", { action: "clear" }, "Gate 3 approval cleared")}>Clear</button>
                : <button className={`primary${nextCls(v, "approve-clips")}`} disabled={!!busy || clipsStage.state !== "needs-you"} title={clipsStage.state !== "needs-you" ? clipsStage.detail : "Approve every clip on screen; fill then runs automatically"}
                    onClick={() => call("clips", { action: "approve" }, "Gate 3: clips approved; filling the storyboard")}>Approve the clips</button>}
              {clipsStage.state !== "done" && <ForceApprove gate="clips" what="the clips (gate 3)" call={call} busy={busy}
                extra="Every clip on screen is approved, even if some beats have no clip; fill then runs by itself." />}
            </div>
          )}
          {fillStage?.state !== "skipped" && <span className="small faint">After gate 3 the storyboard is filled automatically ({fillStage?.detail}).</span>}
        </div>}
      </div>

      <div className="tabs" role="tablist" style={{ marginBottom: 0 }}>
        {ribbonTabs.map(([k, label, n]) => (
          <button key={k} role="tab" aria-selected={ribbon === k} className={`${ribbon === k ? "on" : ""}${k === "clips" && ribbon !== k ? nextCls(v, "transition-board", "make-clips", "approve-clips") : ""}`} onClick={() => setRibbon(k)}>
            {label}{n > 0 && <span className="badge plain" style={{ marginLeft: 6 }} title={`${n} waiting for approval`}>{n}</span>}
          </button>
        ))}
      </div>

      {ribbon === "characters" && <>
      {/* Characters: the character sheet table (what to generate, approve each character) */}
      <div className="panel">
        <div className="panel-head">
          <h3>Character sheet</h3>
          <span className="small muted">who each character is (face and body) and, for characters who change outfit, their wardrobe</span>
          {r && <div className="right row">
            <GenerateArt v={v} niche={niche} slug={slug} mode="sheets" label={`Generate selected${castSel.length ? ` (${castSel.length})` : ""}`} title={`Sheets and wardrobes for ${selNames.join(", ")}: confirm credits`}
              initial={{ sheets: selSheets, wardrobes: selWardrobes, locations: selLocations }} targets={castSel} disabledReason={planNotApproved ?? (!castSel.length ? "Tick the characters to generate" : null)} />
            <GenerateArt v={v} niche={niche} slug={slug} mode="sheets" label="Generate all" title="Character sheets: confirm credits" primary={false} nextId="paint"
              initial={{ sheets: sheetCount, wardrobes: wardrobeCount || (r.itemsToMake.length ? 1 : 0), locations: vl?.sheetsNeeded ?? 0 }} disabledReason={sheetsReason} />
          </div>}
        </div>
        {r?.figures?.length > 0 && (
          <table className="t" style={{ marginBottom: 10 }}>
            <thead><tr><th>Character</th><th>Paintings</th><th>Sheet</th><th>Wardrobe</th><th>{legacy ? "Approve" : "Status"}</th></tr></thead>
            <tbody>
              {r.figures.map((f: any) => (
                <tr key={f.folder}>
                  <td>
                    <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                      {f.preview && <img src={small(240, f.preview)} alt="" style={{ width: 64, height: 36, objectFit: "cover", borderRadius: 4, cursor: "zoom-in" }} onClick={() => setZoom({ src: media(f.sheet ?? f.preview), list: r.figures.filter((x: any) => x.preview).map((x: any) => media(x.sheet ?? x.preview)) })} />}
                      <span><strong>{f.figure}</strong>{f.main && <span className="small muted"> · main</span>}</span>
                    </div>
                  </td>
                  <td className="small">{f.paintings.length} <span className="faint mono">({f.paintings.join(", ")})</span></td>
                  <td className="small">
                    {f.hasSheet
                      ? <><span className={`badge ${f.sheetOk ? "ok" : "plain"}`}>{f.sheetOk ? "reused, approved" : "exists: reuse"}</span></>
                      : <label className="row" style={{ gap: 6, flexWrap: "nowrap", cursor: "pointer" }}>
                          <input type="checkbox" checked={castSel.includes(`sheet:${f.folder}`)} onChange={() => toggleCast(`sheet:${f.folder}`)} />
                          <span>{f.needsSheet ? "new sheet needed" : <span className="faint">one painting: described in its prompt; tick to make a sheet anyway</span>} <span className="faint">({COST.sheet} credits)</span></span>
                        </label>}
                  </td>
                  <td className="small">
                    {vw ? (() => {
                      // combined sheet: what this figure wears that the video's sheet makes; the rest is the library or theirs
                      const mine = vw.items.filter((m: any) => (m.for && m.for.toLowerCase() === f.figure.toLowerCase()));
                      return mine.length ? <span>{mine.map((m: any) => <span key={m.label} className={`badge ${m.filed ? "ok" : "needs"}`} style={{ marginRight: 3 }}>{m.ref}</span>)} <span className="faint">(on this video's sheet)</span></span>
                        : <span className="faint">{f.wears || plan?.items?.some((i: any) => (i.wear?.[f.figure] ?? []).length) ? "library / own items" : "none"}</span>;
                    })() : f.canWardrobe
                      ? <label className="row" style={{ gap: 6, flexWrap: "nowrap", cursor: "pointer" }}>
                          <input type="checkbox" checked={castSel.includes(`wardrobe:${f.folder}`)} onChange={() => toggleCast(`wardrobe:${f.folder}`)} />
                          <span>{f.itemsToMake.length ? <>{f.hasWardrobe ? "add-on" : "new"}, the plan needs: {f.itemsToMake.join(", ")}{f.hasWardrobe && f.wardrobeSets.length < 2 ? ", plus a second attire set" : ""}</>
                            : f.hasWardrobe ? <>add-on: has {f.wardrobeSets.length || 1} attire set, needs 2+</>
                            : <span className="faint">make a wardrobe (2+ attire sets)</span>} <span className="faint">({COST.wardrobe} credits)</span></span>
                        </label>
                      : <span className={`badge ${f.wardrobeOk ? "ok" : "plain"}`}>{f.wardrobeOk ? "exists: reuse" : legacy ? "exists: approve below" : "exists"}</span>}
                  </td>
                  <td className="small">
                    {legacy ? (f.approved
                      ? <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                          <span className="badge ok" title={f.waived ? "Approved as it is: the paintings describe what is missing" : undefined}>{f.waived ? (f.hasSheet ? "approved, without missing items" : "approved without sheet") : "approved"}</span>
                          <button className="small" disabled={!!busy} onClick={() => call("art", { action: "character", name: f.folder, value: null }, `${f.figure} approval removed`)}>Unapprove</button>
                        </div>
                      : <button className="small primary" disabled={!!busy}
                          title={!f.hasSheet ? "No sheet: the paintings will describe this character in the prompt instead" : "Approves the sheet and wardrobe for this video"}
                          onClick={() => call("art", { action: "character", name: f.folder }, `${f.figure} approved for this video`)}>
                          {f.hasSheet ? "Approve" : "Approve without sheet"}
                        </button>) :
                    <span className={`badge ${f.hasSheet ? "ok" : "plain"}`} title="v3.0: sheets are a pre-step of gate 2, not approved on their own">{f.hasSheet ? "sheet made" : "no sheet (described in the prompt)"}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {vl && vl.items.length > 0 && (
          <div className="col" style={{ gap: 6, marginBottom: 10 }}>
            <strong className="small">Location sheets for this video</strong>
            <span className="small muted">One sheet per recurring place, no people (owner, 2026-12-21). New sheets join the shared location library at once, marked new, and are reviewed when you approve the scenes (gate 2). Every painting at a place reuses its description; at most {vl.maxRefs} also take the sheet as a reference.</span>
            {vl.toMake.length > 0 && (
              <label className="row small" style={{ gap: 6, flexWrap: "nowrap", cursor: "pointer" }}>
                <input type="checkbox" checked={castSel.includes("locations:video")} onChange={() => toggleCast("locations:video")} />
                <span>make {vl.toMake.length === 1 ? "it" : "them"}: {vl.toMake.join(", ")} <span className="faint">({COST.location * vl.sheetsNeeded} credits)</span></span>
              </label>
            )}
            <table className="t">
              <thead><tr><th>Place</th><th>Paintings</th><th>What it is</th><th>Status</th></tr></thead>
              <tbody>{vl.items.map((x: any) => (
                <tr key={x.ref}>
                  <td><strong className="small">{x.name}</strong><div><code className="small">{x.ref}</code></div>
                    {x.preview && <img src={small(720, x.preview)} alt={x.ref} style={{ width: 160, marginTop: 4, borderRadius: 4, cursor: "zoom-in" }} onClick={() => setZoom({ src: media(x.preview), list: vl.items.filter((y: any) => y.preview).map((y: any) => media(y.preview)) })} />}</td>
                  <td className="small">{x.usedBy.join(", ") || <span className="faint">none</span>}</td>
                  <td className="small" style={{ maxWidth: 420 }}>{x.description}</td>
                  <td className="small"><span className={`badge ${x.filed ? (x.review === "new" ? "needs" : "ok") : x.toMake ? "stale" : "fail"}`}>{x.filed ? (x.review === "new" ? "in the library (new)" : "in the library") : x.toMake ? "to make" : "not listed"}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {vw && (vw.items.length > 0 || vw.sheets.length > 0) && (
          <div className="col" style={{ gap: 6, marginBottom: 10 }}>
            <strong className="small">Wardrobe sheet for this video</strong>
            <span className="small muted">Every new item on one sheet (owner, 2026-12-19). Library items join the library at once, marked new, and are reviewed when you approve the scenes (gate 2); signature items go to their character.</span>
            {vw.toMake.length > 0 && (
              <label className="row small" style={{ gap: 6, flexWrap: "nowrap", cursor: "pointer" }}>
                <input type="checkbox" checked={castSel.includes("wardrobe:video")} onChange={() => toggleCast("wardrobe:video")} />
                <span>make it: {vw.toMake.length} item{vw.toMake.length === 1 ? "" : "s"}{vw.sheetsNeeded > 1 ? `, ${vw.sheetsNeeded} sheets` : ""} <span className="faint">({COST.wardrobe * vw.sheetsNeeded} credits)</span></span>
              </label>
            )}
            {vw.sheet && <WardrobeSheetBar sheet={vw.sheet} niche={niche} slug={slug} reload={reload} />}
            <table className="t">
              <thead><tr><th>Item</th><th>For</th><th>Folder</th><th>What it is</th><th>Status</th></tr></thead>
              <tbody>{vw.items.map((m: any) => (
                <tr key={m.label}>
                  <td><code>{m.ref}</code>{m.pair && <span className="faint small"> (pair)</span>}</td>
                  <td className="small">{m.for ?? <span className="faint">library</span>}</td>
                  <td className="small">{m.folder}</td>
                  <td className="small" style={{ maxWidth: 480 }}>{m.description}{m.basis && <div className="faint">{m.basis}</div>}</td>
                  <td className="small"><span className={`badge ${m.filed ? "ok" : "needs"}`}>{m.filed ? (m.ref.includes("/") ? "in the library" : "in their wardrobe") : "to make"}</span></td>
                </tr>
              ))}</tbody>
            </table>
            {vw.sheets.length > 0 && (
              <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                {vw.sheets.map((s: any) => (
                  <div key={s.file} className="col" style={{ width: 220, gap: 2 }}>
                    <img src={small(720, s.preview)} alt={s.file} style={{ aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 4, cursor: "zoom-in" }}
                      onClick={() => setZoom({ src: media(s.path), list: vw.sheets.map((x: any) => media(x.path)) })} />
                    <span className="mono small faint">{s.file}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {r && sheetsReason && <p className="small muted">{sheetsReason}.</p>}
        {!r && <div className="empty">{planNotApproved ?? "This video has no storyboard plan (made before plans existed)."}</div>}
      </div>

      {/* Characters: the generated sheets and wardrobes */}
      <div className="panel">
        <div className="panel-head">
          <h3>Character assets</h3>
          <span className="small muted">the generated sheets and wardrobes for this video</span>
          {legacy && a.characters.length > 0 && <div className="right row">
            <button className="primary" disabled={!!busy || !assetNames.length} title={!assetNames.length ? "Every character asset is approved" : undefined}
              onClick={() => call("art", { action: "characters-all", names: assetNames }, `Character assets approved: ${assetNames.join(", ")}`)}>Approve all{assetNames.length ? ` (${assetNames.length})` : ""}</button>
          </div>}
        </div>
        {!a.characters.length && <div className="empty">No characters with sheets yet.</div>}
        <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap" }}>
          {a.characters.map((c: any) => (
            <div key={c.name} className="painting" style={{ width: 260 }}>
              {c.preview && <img src={small(720, c.preview)} alt={c.name} style={{ aspectRatio: "16 / 9" }} onClick={() => setZoom({ src: media(c.sheet ?? c.preview), list: sheetList })} />}
              <div className="meta">
                <strong>{c.name}</strong>
                <span className="mono small faint">{c.file}{c.older?.length ? ` · ${c.older.length} earlier in old/` : ""}</span>
                <div className="row">
                  {legacy && (c.approvedHere
                    ? <><span className="badge ok">approved for this video</span><button className="small" onClick={() => call("art", { action: "sheet", name: c.name, value: null }, `${c.name} sheet approval removed`)}>Unapprove</button></>
                    : <button className="small primary" onClick={() => call("art", { action: "sheet", name: c.name }, `${c.name} sheet approved for this video`)}>Approve for this video</button>)}
                  <EditImage v={v} niche={niche} slug={slug} target={`sheet:${c.name}`} label={`${c.name}'s character sheet`} />
                </div>
                {c.older?.length > 0 && (
                  <div className="row small faint">earlier: {c.older.map((p: string) => <a key={p} href="#" onClick={(e) => { e.preventDefault(); setZoom({ src: media(p), list: c.older.map((x: string) => media(x)) }); }}>{p.split("/").pop()?.replace(/^.*-sheet-/, "").replace(/\.png$/, "")}</a>)}</div>
                )}
                {c.wardrobe?.file && (
                  <div className="col" style={{ gap: 4, marginTop: 6, borderTop: "1px solid var(--line, #333)", paddingTop: 6 }}>
                    <strong className="small">Wardrobe</strong>
                    {c.wardrobe.preview && <img src={small(720, c.wardrobe.preview)} alt={`${c.name} wardrobe`} style={{ aspectRatio: "16 / 9" }} onClick={() => setZoom({ src: media(c.wardrobe.sheet), list: sheetList })} />}
                    <span className="mono small faint">{c.wardrobe.file} · {c.wardrobe.items.length} items</span>
                    <div className="row" style={{ flexWrap: "wrap", gap: 4 }}>
                      {c.wardrobe.items.map((it: any) => (
                        <img key={it.id} src={small(240, it.path, it.mtime)} alt={it.id} title={`${it.id}${it.description ? `: ${it.description}` : ""}${it.basis ? ` (${it.basis})` : ""}`}
                          style={{ width: 40, height: 40, objectFit: "contain", background: "#d8d0c4", borderRadius: 4, cursor: "zoom-in" }} onClick={() => setZoom({ src: media(it.path, it.mtime), list: c.wardrobe.items.map((x: any) => media(x.path, x.mtime)) })} />
                      ))}
                    </div>
                    <div className="row">
                      {legacy && (c.wardrobeApprovedHere
                        ? <><span className="badge ok">wardrobe approved</span><button className="small" onClick={() => call("art", { action: "wardrobe", name: c.name, value: null }, `${c.name} wardrobe approval removed`)}>Unapprove</button></>
                        : <button className="small primary" onClick={() => call("art", { action: "wardrobe", name: c.name }, `${c.name} wardrobe approved for this video`)}>Approve wardrobe</button>)}
                      <EditImage v={v} niche={niche} slug={slug} target={`wardrobe:${c.name}`} label={`${c.name}'s wardrobe sheet`} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      </>}

      {ribbon === "scenes" && <>
      {/* Scenes: the planned paintings */}
      {plan ? (
        <PlanPanel v={v} slug={slug} plan={plan} pick={{ ids: paintSel, toggle: togglePaint }} action={<>
          {paintReason && <span className="small muted">{paintReason}</span>}
          <GenerateArt v={v} niche={niche} slug={slug} mode="paintings" label={`Generate selected${paintSel.length ? ` (${paintSel.length})` : ""}`} title={`Paintings ${paintSel.join(", ")}: confirm credits`} primary={false}
            initial={{ scene1: paintSel.length - twoRefSel, scene2: twoRefSel, locRefs: locRefsFor(toPaint.filter((i: any) => paintSel.includes(i.id))) }} targets={paintSel} message={paintNote.trim() || undefined}
            disabledReason={paintReason ?? (!paintSel.length ? "Tick the paintings to make" : null)} />
          <GenerateArt v={v} niche={niche} slug={slug} mode="paintings" label="Generate all" title="Scene paintings: confirm credits" nextId="paint"
            initial={{ scene1: toPaint.length - twoRef, scene2: twoRef, locRefs: locRefsFor(toPaint) }} message={paintNote.trim() || undefined} disabledReason={paintReason} />
        </>}>
          {toPaint.length > 0 && (
            <label className="field small" style={{ marginBottom: 8 }}>Note for this run (optional): your decision on anything a run held back, e.g. "7-curse and 8-verse: keep the hermitage on purpose"
              <input value={paintNote} onChange={(e) => setPaintNote(e.target.value)} placeholder="Leave empty to paint the plan as it is" />
            </label>
          )}
        </PlanPanel>
      ) : (
        <div className="panel">
          <div className="panel-head"><h3>Planned paintings</h3></div>
          <div className="empty">{planNotApproved ?? "This video has no storyboard plan (made before plans existed)."}</div>
          {!planNotApproved && <ClaudeRun v={v} niche={niche} slug={slug} stage="art" chat={`/art ${scriptPath}`} />}
        </div>
      )}

      {/* Scenes: the paintings made */}
      <div className="panel">
        {legacy
          ? <div className="panel-head"><h3>Scenes painted</h3><span className="small muted">{a.paintings.length - pending} of {a.paintings.length} approved</span>
              {a.paintings.length > 0 && <div className="right row">
                <button className="primary" disabled={!!busy || pending === 0} title={pending === 0 ? "Every scene painting is approved" : undefined}
                  onClick={() => call("art", { action: "paintings-all" }, `${pending} painting${pending === 1 ? "" : "s"} approved`)}>Approve all{pending ? ` (${pending})` : ""}</button>
              </div>}
            </div>
          : <div className="panel-head"><h3>Scenes painted</h3><span className="small muted">{a.paintings.length - pending} of {a.paintings.length} approved · gate 2 approves them all together (top of this card)</span></div>}
        {!a.paintings.length && <div className="empty">No scene paintings in art/videos/{slug}/ yet.</div>}
        <div className="paintings">
          {a.paintings.map((p: any) => (
            <div key={p.file} className={`painting card ${p.approved ? "approved" : ""}`}>
              <div className="media">
                <img src={small(720, p.path, p.mtime)} alt={p.file} loading="lazy" onClick={() => setZoom({ src: media(p.path, p.mtime), list: a.paintings.map((x: any) => media(x.path, x.mtime)) })} />
                {p.approved && <span className="badge ok">approved</span>}
              </div>
              <div className="meta">
                <div className="mono file-name">{p.file}</div>
                {p.repaint && <div className="callout stale small">Repaint: {p.repaint}</div>}
                <div className="row actions">
                  {legacy && (p.approved
                    ? <button className="small" onClick={() => call("art", { action: "painting", file: p.file, value: null })}>Unapprove</button>
                    : <button className="small primary" onClick={() => call("art", { action: "painting", file: p.file, value: "approved" })}>Approve</button>)}
                  <EditImage v={v} niche={niche} slug={slug} target={`painting:${p.file}`} label={p.file} />
                  <button className="small" disabled={checking || v.claude?.enabled === false} title="Claude checks it against its brief, the sheets and the lore before you pay for a repaint (no credits)" onClick={() => checkImage(`painting:${p.file}`)}>Check</button>
                  <button className="small" onClick={() => setNote({ file: p.file, text: p.repaint ?? "" })}>Repaint note</button>
                  <button className="small" onClick={() => setAside(p.file)}>Set aside</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      </>}

      {ribbon === "clips" && <>
      {/* The Clips tab in three steps (owner, 2026-12-23: cleaner and clearer): 1 the transition storyboard (niches with
          quick transitions), 2 make the clips (the clip plan folded away), 3 review them at gate 3 */}
      {(() => {
        const st = (done: boolean, now: boolean) => <span className={`badge ${done ? "ok" : now ? "needs" : "plain"}`}>{done ? "✓" : now ? "now" : "later"}</span>;
        const steps: [string, boolean, boolean][] = [
          ...(boardStep ? [["Transition storyboard", !needsBoard && !!v.transitions.board.boardMade, needsBoard || !v.transitions.board.boardMade] as [string, boolean, boolean]] : []),
          ["Make the clips", clips.length > 0, !needsBoard && !clips.length],
          ["Review the clips (gate 3)", gate3Done, clips.length > 0 && !gate3Done],
        ];
        return (
          <div className="row small" style={{ gap: 10, flexWrap: "wrap", margin: "4px 0 2px" }}>
            {steps.map(([label, done, now], i) => <span key={label} className="row" style={{ gap: 4 }}>{i > 0 && <span className="faint">→</span>}{st(done, now && !done)}<b>{i + 1}.</b> {label}</span>)}
          </div>
        );
      })()}

      {boardStep && (
        <div className="panel">
          <details open={!clips.length}>
            <summary><b>1. Transition storyboard</b> <span className="small muted">{needsBoard ? "make it first: each clip before a transition lands on its opening frame" : v.transitions.board.boardMade ? `${v.transitions.board.joins.filter((j: any) => j.kind === "quick").length} quick transitions on the board` : "where the quick transitions go, before any clip is made"}</span></summary>
            <div style={{ marginTop: 8 }}><TransitionsBoard v={v} niche={niche} slug={slug} plan={plan} /></div>
          </details>
        </div>
      )}

      {/* Clips: one row per approved painting, with its brief */}
      <div className="panel" style={{ overflowX: "auto" }}>
        <div className="panel-head">
          <h3>{boardStep ? "2. " : ""}Make the clips</h3>
          <span className="small muted">{legacy ? "optional" : "one per beat"} · {takes ? `about ${takes.credits} credits a clip (${takes.resolution}, up to ${takes.seconds} s)` : `${COST.clip} credits each (720p, 5 s)`}</span>
          {plan && <div className="right row">
            <GenerateArt v={v} niche={niche} slug={slug} mode="clips" label="Generate all" title="AI clips for every scene: confirm credits" nextId="make-clips"
              initial={{ clips: clipRows.length }} targets={clipRows.map((x: any) => x.painting)} disabledReason={clipReason} />
          </div>}
        </div>
        {needsBoard && <div className="callout stale small" style={{ marginBottom: 8 }}>Make the transition storyboard first (step 1). Generate all unlocks when every transition has its opening frame.</div>}
        {plan && (missingBriefs > 0 || briefsJob) && (
          <div className="col" style={{ gap: 6, marginBottom: 8 }}>
            {missingBriefs > 0 && !writingBriefs && <p className="small muted">{missingBriefs} painting{missingBriefs === 1 ? " has" : "s have"} no clip brief yet. Briefs are written on their own when the plan is built and at gate 2; or write them now (a short Claude run, a few cents, no credits).</p>}
            {(missingBriefs > 0 || writingBriefs) && <ClaudeRun v={v} niche={niche} slug={slug} stage="briefs" label="Write briefs" chat="(Studio only)" />}
          </div>
        )}
        {plan ? (
          clipRows.length ? (
            <details open={missingBriefs > 0}>
            <summary className="small"><b>The clip plan</b> <span className="muted">({clipRows.length} clip{clipRows.length === 1 ? "" : "s"}: what each shows, where it lands, its prompt; edit a brief or make only some)</span></summary>
            <div className="row" style={{ margin: "8px 0" }}>
              <GenerateArt v={v} niche={niche} slug={slug} mode="clips" label={`Generate ticked (${clipPick.length})`} title="AI clips: confirm credits" primary={false}
                initial={{ clips: clipPick.length }} targets={clipPick} disabledReason={clipReason ?? (!clipPick.length ? "Tick the clips to make" : null)} />
            </div>
            <table className="t">
              <thead><tr><th></th><th>Painting</th>{oneTake && <th>Lands on</th>}<th>Scene</th><th>What the clip shows</th><th>Clips</th></tr></thead>
              <tbody>{clipRows.map((row: any) => (
                <tr key={row.id}>
                  <td><input type="checkbox" checked={pick.includes(row.painting)} onChange={() => toggle(row.painting)} aria-label={`Animate ${row.id}`} /></td>
                  <td><img className="sb-thumb" src={small(240, `art/videos/${slug}/${row.painting}`)} alt="" loading="lazy" onClick={() => setZoom({ src: media(`art/videos/${slug}/${row.painting}`), list: clipRows.map((x: any) => media(`art/videos/${slug}/${x.painting}`)) })} />
                    {row.take && row.take.ids.slice(1).map((id: string) => itemOf(id)?.approved
                      ? <img key={id} className="sb-thumb" src={small(240, `art/videos/${slug}/${itemOf(id).approved}`)} alt={id} title={`Also in this take: painting ${id}`} loading="lazy" />
                      : <div key={id} className="faint small">{id} (not approved)</div>)}</td>
                  {oneTake && <td className="small">{row.take?.quick
                    ? <div className="col" style={{ gap: 4 }} title="This take ends on its own last painting; a quick transition clip plays before the next take">
                        <span className="badge needs">⇢ quick transition</span>
                        <span className="faint">{row.take.quickAfter?.motion ?? `before ${row.next}`}</span>
                        {row.nextApproved && <span className="faint">then <img className="sb-thumb" src={small(240, `art/videos/${slug}/${row.nextApproved}`)} alt={row.next} style={{ verticalAlign: "middle", width: 32 }} loading="lazy" /> takes over</span>}
                      </div>
                    : row.nextApproved
                    ? <img className="sb-thumb" src={small(240, `art/videos/${slug}/${row.nextApproved}`)} alt={`ends on ${row.next}`} title={`The clip ends on painting ${row.next}`} loading="lazy" />
                    : <span className="faint">{row.next ? `${row.next} (not approved)` : "no transition"}</span>}
                    {row.transition && <div><span className="badge plain">{row.transition}</span></div>}</td>}
                  <td><code>{row.take ? row.take.ids.join(" + ") : row.id}</code></td>
                  <td className="small" style={{ maxWidth: 420 }}>
                    {row.animate ?? <em className="faint">{writingBriefs ? "Writing the brief…" : "No brief yet: use Write briefs above, or Edit brief."}</em>}
                    <div><button className="small" onClick={() => setBrief({ id: row.id, scene: row.scenes[0], text: row.animate ?? "" })}>Edit brief</button></div>
                    <TakePrompt p={row.take ? v.takePrompts?.[row.take.name] : null} />
                  </td>
                  <td className="small">{row.made.length ? row.made.map((c: any) => <div key={c.file} className="mono">{c.file}{c.approved ? " ✓" : ""}</div>) : row.animated ? <span className="badge ok" title="Your pick: no AI clip; the painting is animated in the renderer (camera, depth, ripple). 0 credits.">Animated painting</span> : <span className="faint">none</span>}</td>
                </tr>
              ))}</tbody>
            </table>
            </details>
          ) : <div className="empty">{clipReason}.</div>
        ) : (
          // older videos without a plan: tick approved paintings
          <div className="col">
            <div className="row" style={{ flexWrap: "wrap", gap: 12 }}>
              {a.paintings.map((p: any) => (
                <label key={p.file} className={`row small ${p.approved ? "" : "faint"}`}>
                  <input type="checkbox" disabled={!p.approved} checked={pick.includes(p.file)} onChange={() => toggle(p.file)} />
                  <span className="mono">{base(p.file)}</span>
                </label>
              ))}
            </div>
            <div><MakeClips v={v} niche={niche} slug={slug} files={pick} disabledReason={legacy ? (pending > 0 ? "Approve all the paintings first" : null) : !v.ok.scenesOk ? "Approve the scenes first (gate 2)" : null} /></div>
          </div>
        )}
      </div>

      {/* Clips: the clips made */}
      <div className="panel">
        {legacy
          ? <div className="panel-head"><h3>Scenes generated</h3><span className="small muted">{clips.length ? `${clips.length - clipsPending} of ${clips.length} approved` : "none yet"}</span>
              {clips.length > 0 && <div className="right row">
                <button className="primary" disabled={!!busy || clipsPending === 0} title={clipsPending === 0 ? "Every scene video is approved" : undefined}
                  onClick={() => call("art", { action: "clips-all" }, `${clipsPending} scene video${clipsPending === 1 ? "" : "s"} approved`)}>Approve all{clipsPending ? ` (${clipsPending})` : ""}</button>
              </div>}
            </div>
          : <div className="panel-head"><h3>{boardStep ? "3" : "2"}. Review the clips</h3><span className="small muted">{clips.length ? `${clips.length - clipsPending} of ${clips.length} approved` : "none yet"} · Approve the clips (top of this card) is gate 3</span></div>}
        {!clips.length && <div className="empty">The clips appear here for review once they are made.</div>}
        {clips.length > 0 && <TakeChecks v={v} slug={slug} />}
        {/* the older transitions flow (plan, pick, make, add) only where there is no transition storyboard */}
        {!legacy && v.transitions && !boardStep && clips.length > 0 && <QuickTransitions v={v} niche={niche} slug={slug} />}
        <div className="paintings">
          {clips.map((c: any) => (
            <div key={c.file} className={`painting card ${c.approved ? "approved" : ""}`}>
              <div className="media">
                <video controls muted loop preload="metadata" src={media(c.path, c.mtime)} style={{ width: "100%", aspectRatio: "9 / 16", background: "#000", display: "block" }} />
                {c.approved && <span className="badge ok">approved</span>}
              </div>
              <div className="meta">
                <div className="row"><span className="mono file-name">{c.file}</span>
                  <button className="small right" title="Open full screen; ‹ › step through the clips" onClick={() => setZoom({ src: media(c.path, c.mtime), list: clips.map((x) => media(x.path, x.mtime)) })}>⤢ Open</button></div>
                {oneTake && (() => {
                  // one take: each clip is a transition between two paintings; show the pair it must join
                  const it = (plan?.items ?? []).find((i: any) => !i.inTake && new RegExp(`^clip-scene-${i.id}(?:-v\\d+)*\\.mp4$`, "i") /* plan ids are [0-9a-z-] only (schema) */.test(c.file));
                  return it?.approved ? (
                    <div className="row small" style={{ gap: 6 }} title="One take: this clip starts on the first painting and must land on the second">
                      <img className="sb-thumb" src={small(240, `art/videos/${slug}/${it.approved}`)} alt={`from ${it.id}`} loading="lazy" />
                      {it.take && it.take.ids.slice(1).map((id: string) => itemOf(id)?.approved ? <Fragment key={id}><span>→</span><img className="sb-thumb" src={small(240, `art/videos/${slug}/${itemOf(id).approved}`)} alt={id} loading="lazy" /></Fragment> : null)}
                      <span>{it.take?.quick ? "⇢" : "→"}</span>
                      {it.take?.quick ? <span className="badge needs" title={it.take.quickAfter?.motion ?? ""}>quick transition</span> : it.nextApproved ? <img className="sb-thumb" src={small(240, `art/videos/${slug}/${it.nextApproved}`)} alt={`to ${it.next}`} loading="lazy" /> : <span className="faint">{it.next ?? "?"}</span>}
                      {it.transition && <span className="badge plain">{it.transition}</span>}
                    </div>
                  ) : null;
                })()}
                <TakeCheckBadge v={v} file={c.file} />
                <TakePrompt p={v.takePrompts?.[c.file.replace(/(-v\d+)*\.mp4$/i, "")]} />
                {c.frames && <img src={small(720, c.frames, c.mtime)} alt={`${c.file} frames`} loading="lazy" style={{ aspectRatio: "auto", cursor: "zoom-in" }} onClick={() => setZoom({ src: media(c.frames, c.mtime), list: clips.filter((x) => x.frames).map((x) => media(x.frames, x.mtime)) })} />}
                {!c.inAssets && <div className="callout stale small">Not in renderer/public/assets/{slug}/; fetch it with scripts/art/fetch_clip.mjs.</div>}
                <div className="row actions">
                  {/* a clip regenerated after gate 3 is approved on its own; the others keep their approval */}
                  {legacy && (c.approved
                    ? <button className="small" onClick={() => call("art", { action: "clip", file: c.file, value: null })}>Unapprove</button>
                    : <button className="small primary" onClick={() => call("art", { action: "clip", file: c.file, value: "approved" }, `${c.file} approved`)}>Approve</button>)}
                  {!legacy && !c.approved && gate3Done && <button className="small primary" onClick={() => call("clips", { action: "clip", file: c.file }, `${c.file} approved`)}>Approve this clip</button>}
                  <EditImage v={v} niche={niche} slug={slug} target={`clip:${c.file}`} label={c.file} initial={{ clips: 1 }} />
                  <button className="small" disabled={checking || v.claude?.enabled === false} title="Claude checks its frames against the briefs and the lore (no credits)" onClick={() => checkImage(`clip:${c.file}`)}>Check</button>
                  <button className="small" onClick={() => setAside(c.file)}>Set aside</button>
                </div>
              </div>
            </div>
          ))}
          {/* planned clips the owner replaced with an animated painting (owner, 2026-12-12): their preview, beside the clips */}
          {(plan?.items ?? []).filter((i: any) => i.animated).map((i: any) => (
            <div key={i.animated} className="painting card approved">
              <div className="media">
                <video controls muted loop preload="metadata" src={media(i.animated)} style={{ width: "100%", aspectRatio: "9 / 16", background: "#000", display: "block" }} />
                <span className="badge ok">animated painting</span>
              </div>
              <div className="meta">
                <div className="row"><span className="mono file-name">scene-{i.id}</span>
                  <button className="small right" title="Open full screen" onClick={() => setZoom({ src: media(i.animated), list: [media(i.animated)] })}>⤢ Open</button></div>
                <div className="small muted">Your pick instead of an AI clip: the approved painting with a camera push-in, depth and moving sky, made in the renderer (0 credits). It is in the storyboard as a kept scene; the preview fades in and out only because it was rendered on its own.</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      </>}

      {ribbon === "resources" && <>
      {!(a.backgrounds.length > 0 || a.contacts.length > 0) && !a.notesText && !a.old.length && <div className="panel"><div className="empty">No contact sheets, set-aside files or art notes yet.</div></div>}
      {(a.backgrounds.length > 0 || a.contacts.length > 0) && (
        <div className="panel">
          <details>
            <summary><strong>Backgrounds and contact sheets</strong> <span className="small muted">({a.backgrounds.length + a.contacts.length})</span></summary>
            <div className="paintings" style={{ marginTop: 10 }}>
              {[...a.contacts, ...a.backgrounds].map((p: string) => (
                <div key={p} className="painting"><img src={small(720, p)} alt={p} loading="lazy" style={{ aspectRatio: "auto" }} onClick={() => setZoom({ src: media(p), list: [...a.contacts, ...a.backgrounds].map((x: string) => media(x)) })} /><div className="meta mono">{p.split("/").pop()}</div></div>
              ))}
            </div>
          </details>
        </div>
      )}
      <div className="panel">
        <details>
          <summary><strong>Set aside (old/)</strong> <span className="small muted">({a.old.length}) never deleted</span></summary>
          <div className="paintings" style={{ marginTop: 10 }}>
            {a.old.map((p: string) => <div key={p} className="painting"><img src={small(720, p)} alt={p} loading="lazy" onClick={() => setZoom({ src: media(p), list: a.old.map((x: string) => media(x)) })} /><div className="meta mono">{p.split("/").pop()}</div></div>)}
          </div>
        </details>
      </div>
      {a.notesText && (
        <div className="panel">
          <details>
            <summary><strong>art-notes.md</strong></summary>
            <div style={{ marginTop: 10 }}><Markdown text={a.notesText} /></div>
          </details>
        </div>
      )}

      </>}

      {zoom && <Lightbox key={zoom.src} src={zoom.src} list={zoom.list} onClose={() => setZoom(null)} />}
      {aside && (
        <Confirm text={<>Move <code>{aside}</code> to <code>art/videos/{slug}/{/\.mp4$/i.test(aside) ? "clips/old" : "old"}/</code>? It is not deleted and can be moved back by hand.</>} yes="Set aside"
          onClose={() => setAside(null)}
          onYes={async () => { try { await post(`/art/${slug}/aside`, { file: aside }); toast(`Set aside: ${aside}`, "ok"); reload(); } catch (e: any) { toast(e.message, "err"); } }} />
      )}
      <div className="panel">
        <FixBox v={v} niche={niche} slug={slug} area="art" reload={reload}
          hint="Claude looks at the art against its plan, the sheets and the lore, says what is wrong and writes the Edit to ask for (it can't paint: new pictures need credits, so it hands you the Edit). If a painting shows a different scene from its plan, it updates the plan."
          placeholder="e.g. In painting 4 Hathor looks like Ra; or: take 3 cuts hard into the festival." />
      </div>
      {note && (
        <Modal title={`Repaint note: ${note.file}`} onClose={() => setNote(null)}>
          <div className="col">
            <textarea value={note.text} onChange={(e) => setNote({ ...note, text: e.target.value })} rows={5} placeholder="What should change? e.g. Ravana's crown should be smaller; keep the throne." />
            <p className="small faint">Saved on the video and added to art-notes.md under “Repaint requests”, so the next art run sees it. To change it right away, use Edit.</p>
            <div className="row">
              <button className="primary" onClick={async () => { if (await call("art", { action: "repaint", file: note.file, note: note.text }, "Repaint note saved")) setNote(null); }}>Save note</button>
              <button onClick={() => setNote(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
      {brief && (
        <Modal title={`What the clip of ${brief.id} shows`} onClose={() => setBrief(null)}>
          <div className="col">
            <textarea rows={4} autoFocus value={brief.text} onChange={(e) => setBrief({ ...brief, text: e.target.value })}
              placeholder="e.g. Athena rips the tapestry apart, threads whipping through the air; Arachne flinches back. Slow push in." />
            <p className="small faint">One or two sentences, only what the story has at that moment. Saved in the storyboard plan{legacy ? "; editing it does not undo the plan approval" : ""}.</p>
            <div className="row">
              <button className="primary" onClick={saveBrief}>Save brief</button>
              <button onClick={() => setBrief(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/**
 * The full prompt a camera-led take was (or will be) made from (owner, 2026-12-21): written by the take write step
 * into art/videos/<slug>/prompts/takes.json and submitted exactly as written.
 */
/** Seamless joins (owner, 2026-12-21; docs/seamless-joins.md): the take check over the Clips grid. Studio runs it after
 * every take run; the owner can run it any time (free). A take that fails is remade only by the owner. */
function TakeChecks({ v, slug }: { v: any; slug: string }) {
  const { run } = useLive();
  const tc = v.joins?.takeCheck;
  if (!v.takePrompts) return null;
  const bad = (tc?.takes ?? []).filter((t: any) => t.ok === false);
  return (
    <div className={`callout small ${tc ? (tc.ok ? "" : "stale") : ""}`} style={{ marginBottom: 8 }}>
      <div className="row" style={{ gap: 8 }}>
        <b>Take check:</b>
        <span>{!tc ? "not run yet" : tc.ok ? "every take opens on its painting and lands on the next take" : `${bad.length} take${bad.length === 1 ? "" : "s"} need a remake before gate 3 (see the red notes on the clips)`}</span>
        {tc && <span className="faint">{new Date(tc.at).toLocaleString()}</span>}
        <button className="small right" title="Compare every take with its paintings and the next take (opening, landing, bridge, brightness). Free." onClick={() => run("take-check", { slug })}>Check takes</button>
      </div>
    </div>
  );
}

/**
 * Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): short background-only clips between two takes,
 * played at 2x in a pause of the narration. Plan (sheet of 6 panels) -> the owner picks a panel each -> make the clips ->
 * approve them at gate 3 with the takes -> Add the transitions (re-times the voice and the joins).
 */
function QuickTransitions({ v, niche, slug }: { v: any; niche: string; slug: string }) {
  const { run } = useLive();
  const [ask, setAsk] = useState<null | "plan" | "clips" | "apply">(null);
  const T = v.transitions;
  const items: any[] = T.items ?? [];
  const busy = useJobsForArt(slug);
  const picked = items.filter((t) => t.panel && t.prompt);
  const withClip = items.filter((t) => t.clip);
  const planCost = Number(T.cfg?.sheetCredits ?? 22);
  const clipCost = Number(T.cfg?.clipCredits ?? 25) * picked.filter((t) => !t.clip).length || Number(T.cfg?.clipCredits ?? 25) * picked.length;
  return (
    <div className="callout small" style={{ marginBottom: 8 }}>
      <div className="row" style={{ gap: 8 }}>
        <b>Quick transitions:</b>
        <span>{!items.length ? "none planned" : `${items.length} planned · ${picked.length} picked · ${withClip.length} made · ${T.appliedCount} in the video`}</span>
        <span className="faint">{T.cfg?.sec ?? 2.5} s each at {T.cfg?.rate ?? 2}x, at most {T.cfg?.max ?? 4}</span>
        <div className="right row" style={{ gap: 6 }}>
          <button className="small" disabled={busy} title={`Claude picks where a breath helps, writes the prompts and paints one 6-panel sheet (about ${planCost} credits)`} onClick={() => setAsk("plan")}>{items.length ? "Plan again" : "Plan the transitions"}</button>
          <button className="small" disabled={busy || !picked.length} title={picked.length ? `Make ${picked.length} clip(s), about ${clipCost} credits` : "Pick a panel for each transition first"} onClick={() => setAsk("clips")}>Make the clips</button>
          <button className="small primary" disabled={busy || !withClip.length} title="Put the made clips in the video; the voice and the joins are re-timed by themselves. Free." onClick={() => setAsk("apply")}>Add the transitions</button>
        </div>
      </div>
      {T.sheet && <div className="row" style={{ gap: 6, marginTop: 6, flexWrap: "wrap" }}>
        {T.panels.map((p: any) => <figure key={p.path} style={{ margin: 0, textAlign: "center" }}>
          <img src={small(240, p.path, p.mtime)} alt={`panel ${p.n}`} style={{ width: 90, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4 }} />
          <figcaption className="faint">{p.n}</figcaption>
        </figure>)}
      </div>}
      {items.map((t) => (
        <div key={t.name} style={{ marginTop: 6 }}>
          <div className="row" style={{ gap: 6 }}>
            <b>after {t.after}</b><span>→ {t.next}</span><span className="faint">{t.motion}</span>
            {t.applied && <span className="badge ok">in the video</span>}
          </div>
          {t.reason && <div className="faint">{t.reason}</div>}
          <div className="row" style={{ gap: 4, marginTop: 2 }}>
            <span>Panel:</span>
            {[1, 2, 3, 4, 5, 6].filter((k) => T.panels.some((p: any) => p.n === k)).map((k) => {
              const on = t.panel && new RegExp(`-panel-${k}\\.png$`).test(t.panel);
              return <button key={k} className={`small ${on ? "primary" : ""}`} disabled={busy} title={t.options.includes(k) ? "One of the two options painted for this transition" : undefined}
                onClick={() => run("transitions-pick", { slug, after: t.after, panel: k })}>{k}{t.options.includes(k) ? "*" : ""}</button>;
            })}
            {t.clip && <video controls muted loop preload="metadata" src={media(t.clip)} style={{ width: 90, aspectRatio: "9 / 16", background: "#000", marginLeft: 8 }} />}
          </div>
          {t.prompt && <details><summary className="faint">Clip prompt</summary><div style={{ whiteSpace: "pre-wrap" }}>{t.prompt}</div></details>}
        </div>
      ))}
      {ask === "plan" && <Confirm text={<>Plan the quick transitions and paint one 6-panel sheet: about <b>{planCost}</b> credits (GPT Image 2.5 Flare).</>} yes="Plan"
        onYes={() => run("claude", { stage: "art", niche, slug, mode: "transitions", confirmCredits: true, estimate: planCost })} onClose={() => setAsk(null)} />}
      {ask === "clips" && <Confirm text={<>Make {picked.length} transition clip{picked.length === 1 ? "" : "s"} (Vivix W1, 5 s, 720p): about <b>{clipCost}</b> credits.</>} yes="Make"
        onYes={() => run("claude", { stage: "art", niche, slug, mode: "transitions-submit", targets: picked.map((t) => t.name), confirmCredits: true, estimate: clipCost })} onClose={() => setAsk(null)} />}
      {ask === "apply" && <Confirm text={<>Add {withClip.length} transition{withClip.length === 1 ? "" : "s"} to the video? The narration gets a {T.cfg?.sec ?? 2.5} s pause after each scene; the voice and the joins are re-timed by themselves. Approve the clips at gate 3 with the takes.</>} yes="Add"
        onYes={() => run("transitions-apply", { slug })} onClose={() => setAsk(null)} />}
    </div>
  );
}

/**
 * The transitions storyboard (owner, 2026-12-22; docs/prd-quick-transitions.md part K): after gate 2 and before Make
 * the clips, the video as a strip in playing order: each take's approved paintings, and at every join between two takes
 * either a continuous hand-over or a quick transition. The owner switches joins (the length is measured again, free),
 * then makes the storyboard sheet (one 6-panel picture, about 22 credits) to see each transition's opening frame, and
 * re-picks panels. Make the clips then makes the takes and these transitions together. Not a gate.
 */
function TransitionsBoard({ v, niche, slug, plan }: { v: any; niche: string; slug: string; plan: any }) {
  const { run } = useLive();
  const [ask, setAsk] = useState(false);
  const B = v.transitions.board;
  const busy = useJobsForArt(slug);
  const itemOf = (id: string) => (plan?.items ?? []).find((i: any) => i.id === id);
  const quick = B.joins.filter((j: any) => j.kind === "quick");
  // part L (owner, 2026-12-22): only pauses add time; transitions "over" the words add none
  const pauses = quick.filter((j: any) => j.mode !== "over").length;
  const total = B.narrationSec != null ? B.narrationSec + pauses * B.sec : null;
  const room = (n: number, p: number) => n > B.max ? `at most ${B.max} quick transitions`
    : B.transitionsMaxSec != null && p * B.sec > B.transitionsMaxSec + 0.01 ? `${p} pauses would add ${p * B.sec} s; the limit is ${B.transitionsMaxSec} s`
    : B.maxTotalSec != null && B.narrationSec != null && B.narrationSec + p * B.sec > B.maxTotalSec + 0.01 ? `the video would run ${(B.narrationSec + p * B.sec).toFixed(1)} s; the cap is ${B.maxTotalSec} s`
    : null;
  const addWhy = room(quick.length + 1, pauses + (B.defaultMode === "pause" ? 1 : 0));
  const pauseWhy = room(quick.length, pauses + 1);
  const sheetCost = Number(v.transitions.cfg?.sheetCredits ?? 22);
  const needsSheet = quick.length > 0 && quick.some((j: any) => !j.panel);
  const thumbs = (ids: string[]) => ids.map((id) => {
    const it = itemOf(id);
    return it?.approved
      ? <img key={id} src={small(240, `art/videos/${slug}/${it.approved}`)} alt={id} title={`painting ${id}`} style={{ width: 64, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4 }} loading="lazy" />
      : <div key={id} className="faint small" style={{ width: 64 }}>{id}</div>;
  });
  // one column per painting (takes first, 2026-12-24: a join may sit inside a take too), labelled with its clip or take
  const takes = [...B.joins.map((j: any) => [j.planId ?? j.ids[0]]), B.joins.length ? [B.joins.at(-1).nextPlanId ?? B.joins.at(-1).nextIds[0]] : []].filter((x: any) => x.length && x[0]);
  const takeNames: string[] = [...new Set<string>([...B.joins.map((j: any) => j.take), B.joins.at(-1)?.nextTake].filter(Boolean))];
  const takeOf = (k: number) => (k < B.joins.length ? B.joins[k].take : B.joins.at(-1)?.nextTake);
  const colLabel = (k: number) => B.anywhere ? `Clip ${k + 1}` : (k > 0 && takeOf(k) === takeOf(k - 1) ? `Take ${takeNames.indexOf(takeOf(k)) + 1}, cont.` : `Take ${takeNames.indexOf(takeOf(k)) + 1}`);
  return (
    <div className="callout small" style={{ marginBottom: 10 }}>
      <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <b>Transitions storyboard</b>
        <span className="faint">{quick.length} of {B.max} quick transition{quick.length === 1 ? "" : "s"}{quick.length ? ` (${quick.length - pauses} over the words, ${pauses} pause${pauses === 1 ? "" : "s"})` : ""} · {B.sec} s each at {B.rate}x</span>
        {total != null && <span>{B.narrationSec.toFixed(1)} s narration + {(pauses * B.sec).toFixed(1)} s of pauses = <b>{total.toFixed(1)} s</b>{B.maxTotalSec != null ? ` of ${B.maxTotalSec} s` : ""}</span>}
        <div className="right row" style={{ gap: 6 }}>
          <button className={`small ${needsSheet || (B.anywhere && !B.boardMade) ? "primary" : ""}${nextCls(v, "transition-board")}`} disabled={busy || (!quick.length && !B.anywhere) || !v.ok.scenesOk || B.joins.every((j: any) => j.locked)}
            title={!v.ok.scenesOk ? "Approve the scenes first (gate 2)" : !quick.length && !B.anywhere ? "No quick transition to draw" : B.anywhere ? `Claude proposes where the transitions go (up to ${B.max}), writes their prompts and paints one 6-panel sheet of their opening frames (about ${sheetCost} credits); no clip is made` : `Claude writes the transition prompts and paints one 6-panel sheet of their opening frames (about ${sheetCost} credits); no clip is made`}
            onClick={() => setAsk(true)}>{B.boardMade ? "Make the storyboard again" : "Make the transition storyboard"}</button>
        </div>
      </div>
      <div className="faint" style={{ marginTop: 2 }}>{B.anywhere
        ? "Transitions go between any two paintings (part L): each painting gets its own clip, landing on the next painting or on a transition's opening frame. Over the words adds no time; a pause stops the narration for a breath. Then press Make the clips."
        : "Takes first: two paintings a take, carried on by the camera. A quick transition goes only where the story jumps in time or place; it ends the take there and plays over the words (no time added) unless you make it a pause. See each transition's opening frame, then press Make the clips: the takes and these transitions are made together."}</div>
      {B.boardMade && needsSheet && <div className="callout stale" style={{ marginTop: 6 }}>A transition has no frame on the board yet: make the storyboard again (one new board with all of them).</div>}
      <div className="row" style={{ gap: 8, marginTop: 8, alignItems: "stretch", flexWrap: "wrap" }}>
        {takes.map((ids: string[], k: number) => {
          const j = B.joins[k];
          return (
            <Fragment key={ids.join("+")}>
              <div className="col" style={{ gap: 2 }}>
                <span className="faint">{colLabel(k)}</span>
                <div className="row" style={{ gap: 3 }}>{thumbs(ids)}</div>
              </div>
              {j ? (
                <div className="col" style={{ gap: 4, width: j.kind === "quick" ? 190 : 120, borderLeft: "1px dashed var(--border)", borderRight: "1px dashed var(--border)", padding: "0 6px" }}>
                  {j.kind === "quick" ? <>
                    <span className="badge needs">⇢ {j.look ?? "quick transition"}</span>
                    {<div className="row" style={{ gap: 3 }}>
                      <button className={`small ${j.mode === "over" ? "primary" : ""}`} disabled={busy || j.locked || j.mode === "over"} title="Plays over the narration, ending on the next painting's first word (no time added)" onClick={() => run("transitions-handover", { slug, after: j.after, kind: "over" })}>over the words</button>
                      <button className={`small ${j.mode === "pause" ? "primary" : ""}`} disabled={busy || j.locked || j.mode === "pause" || !!pauseWhy} title={pauseWhy ?? `The narration stops for ${B.sec} s: a breath`} onClick={() => run("transitions-handover", { slug, after: j.after, kind: "pause" })}>pause</button>
                    </div>}
                    <div className="row" style={{ gap: 4, alignItems: "center" }}>
                      {j.panel ? <img src={small(240, j.panel)} alt="opening frame" title="its opening frame (sheet panel)" style={{ width: 54, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4 }} />
                        : <div className="faint" style={{ width: 54 }}>panel after the storyboard</div>}
                      <span>→</span>
                      {j.endFrame ? <img src={small(240, j.endFrame)} alt="lands on" title="where it lands: the next take's first frame" style={{ width: 54, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4 }} />
                        : itemOf(j.nextIds[0])?.approved ? <img src={small(240, `art/videos/${slug}/${itemOf(j.nextIds[0]).approved}`)} alt="lands on" title="where it lands: the next take's first painting" style={{ width: 54, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4, opacity: 0.8 }} /> : null}
                    </div>
                    {j.motion && <span>{j.motion}</span>}
                    {j.reason && <span className="faint">{j.reason}</span>}
                    {/* the picker offers the newest sheet's panels: only to a transition painted on that sheet (part L: older ones keep theirs) */}
                    {j.options.length > 0 && B.panels.length > 0 && !j.locked && (!j.panel || !B.sheet || j.panel.startsWith(String(B.sheet.path).replace(/\.(png|jpe?g|webp)$/i, "-panel-"))) && <div className="row" style={{ gap: 3, flexWrap: "wrap" }}>
                      <span className="faint">Panel:</span>
                      {B.panels.map((p: any) => {
                        const on = j.panel && new RegExp(`-panel-${p.n}\\.png$`).test(j.panel);
                        return <button key={p.n} className={`small ${on ? "primary" : ""}`} disabled={busy} title={j.options.includes(p.n) ? "painted for this transition" : "another transition's panel"}
                          onClick={() => run("transitions-pick", { slug, after: j.after, panel: p.n })}>{p.n}{j.options.includes(p.n) ? "*" : ""}</button>;
                      })}
                    </div>}
                    {!j.locked ? <button className="small" disabled={busy} title="The take carries on into the next painting (a continuous morph); the length is measured again" onClick={() => run("transitions-handover", { slug, after: j.after, kind: "continuous" })}>Make continuous</button>
                      : <span className="faint">its takes are made</span>}
                  </> : <>
                    <span className="badge plain">→ continuous</span>
                    <span className="faint">{B.anywhere ? "the clip morphs into the next painting" : "the take carries on into the next painting"}</span>
                    {!j.locked ? <button className="small" disabled={busy || !!addWhy} title={addWhy ?? (B.anywhere ? `A ${B.sec} s transition here, over the words: a camera move, a swoosh, a push through, an object's flight` : `A ${B.sec} s transition here ${B.defaultMode === "over" ? "over the words" : "in a pause"}: the take ends on this painting, a camera move carries us to the next place or time, the next take starts. Only where the story jumps`)} onClick={() => run("transitions-handover", { slug, after: j.after, kind: "quick" })}>Add a transition</button>
                      : <span className="faint">its takes are made</span>}
                  </>}
                </div>
              ) : (
                <div className="col" style={{ gap: 2, justifyContent: "center" }}><span className="badge plain">↺ loop</span><span className="faint">lands on take 1</span></div>
              )}
            </Fragment>
          );
        })}
      </div>
      {B.boardMade && <TransitionFrames B={B} slug={slug} itemOf={itemOf} />}
      {ask && <Confirm text={<>Make the transition storyboard: Claude writes the {quick.length} transition prompt{quick.length === 1 ? "" : "s"} and paints one 6-panel sheet of their opening frames, about <b>{sheetCost}</b> credits (GPT Image). No clip is made.</>} yes="Make it"
        onYes={() => run("claude", { stage: "art", niche, slug, mode: "transitions", confirmCredits: true, estimate: sheetCost })} onClose={() => setAsk(false)} />}
    </div>
  );
}

/**
 * What each transition shows (owner, 2026-12-22): in playing order, the painting it leaves, its opening frame (the
 * sheet panel), its move and where it lands; then every sheet painted for the video, each panel marked with the
 * transition that uses it.
 */
function TransitionFrames({ B, slug, itemOf }: { B: any; slug: string; itemOf: (id: string) => any }) {
  const quick = B.joins.filter((j: any) => j.kind === "quick");
  const [big, setBig] = useState<string | null>(null);
  const frame = (src: string | null, label: string, title: string, faded = false) => (
    <div className="col" style={{ gap: 2, alignItems: "center" }}>
      {src ? <img src={small(720, src)} alt={label} title={title} onClick={() => setBig(src)} loading="lazy"
        style={{ width: 104, aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4, cursor: "zoom-in", opacity: faded ? 0.85 : 1 }} />
        : <div className="faint" style={{ width: 104, aspectRatio: "9 / 16", border: "1px dashed var(--border)", borderRadius: 4, display: "grid", placeItems: "center", textAlign: "center" }}>{title}</div>}
      <span className="faint">{label}</span>
    </div>
  );
  const painting = (id: string | undefined) => { const it = id ? itemOf(id) : null; return it?.approved ? `art/videos/${slug}/${it.approved}` : null; };
  return (
    <>
    {(B.sheets ?? []).map((sh: any, i: number) => (
      <details key={sh.path} style={{ marginTop: 10 }}>
        <summary><b>Transition board {sh.v}</b> <span className="faint">{i === 0 ? "(newest) " : ""}the 6 frames painted for the transitions; {sh.panels.filter((p: any) => p.usedBy.length).length} in use · <a href={media(sh.path, sh.mtime)} target="_blank" rel="noreferrer">whole sheet</a></span></summary>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginTop: 8, maxWidth: 760 }}>
          {sh.panels.map((p: any) => (
            <div key={p.n} className="row" style={{ gap: 8, alignItems: "flex-start", opacity: p.usedBy.length ? 1 : 0.6 }}>
              <img src={small(720, p.path, p.mtime)} alt={`frame ${p.n}`} onClick={() => setBig(p.path)} loading="lazy"
                style={{ width: 92, flex: "none", aspectRatio: "9 / 16", objectFit: "cover", borderRadius: 4, cursor: "zoom-in" }} />
              <div className="col" style={{ gap: 3, minWidth: 0 }}>
                <span><b>Frame {p.n}</b> {p.usedBy.length ? <span className="badge ok">{p.usedBy.map((a: string) => `after ${a}`).join(", ")}</span> : <span className="badge plain">spare</span>}</span>
                {p.desc && <span className="faint" style={{ fontSize: "0.92em" }}>{p.desc}</span>}
              </div>
            </div>
          ))}
        </div>
      </details>
    ))}
    <details open style={{ marginTop: 10 }}>
      <summary><b>What the transitions show</b> <span className="faint">({quick.length}, in playing order; click a frame to enlarge)</span></summary>
      <div className="col" style={{ gap: 10, marginTop: 8 }}>
        {quick.map((j: any, k: number) => (
          <div key={j.after} className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "wrap", borderTop: k ? "1px solid var(--border)" : undefined, paddingTop: k ? 10 : 0 }}>
            <div className="row" style={{ gap: 6, alignItems: "center" }}>
              {frame(painting(j.ids.at(-1)), `leaves ${j.ids.at(-1)}`, `painting ${j.ids.at(-1)}`, true)}
              <span className="faint">→</span>
              {frame(j.panel, "opening frame", "no panel yet")}
              <span className="faint">⇢</span>
              {frame(j.endFrame ?? painting(j.nextIds[0]), `lands on ${j.nextIds[0]}`, `painting ${j.nextIds[0]}`)}
            </div>
            <div className="col" style={{ gap: 4, flex: "1 1 260px", minWidth: 220 }}>
              <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                <b>Transition {k + 1}</b>
                <span className="faint">after “{j.after}”</span>
                {j.look && <span className="badge plain">{j.look}</span>}
                <span className={`badge ${j.mode === "over" ? "plain" : "stale"}`}>{j.mode === "over" ? "over the words" : `${B.sec} s pause`}</span>
                {j.sfx && <span className="faint">♪ {j.sfx}</span>}
                {j.clip && <span className="badge ok">clip made</span>}
              </div>
              {j.motion && <div>{j.motion}</div>}
              {j.why && <div className="faint">Why here: {j.why}</div>}
              {j.prompt && <details><summary className="faint">The clip prompt</summary><div style={{ whiteSpace: "pre-wrap", maxWidth: 640 }}>{j.prompt}</div></details>}
            </div>
          </div>
        ))}
      </div>
      {big && <div onClick={() => setBig(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "grid", placeItems: "center", zIndex: 1000, cursor: "zoom-out" }}>
        <img src={media(big)} alt="enlarged frame" style={{ maxHeight: "92vh", maxWidth: "92vw", borderRadius: 6 }} />
      </div>}
    </details>
    </>
  );
}

function useJobsForArt(slug: string): boolean {
  return useJobsFor(slug).some((j: any) => (j.state === "running" || j.state === "queued") && ((j.command === "claude" && j.args?.stage === "art") || j.command === "transitions-apply" || j.command === "voice" || j.command === "transitions-handover" || j.command === "measure"));
}

function TakeCheckBadge({ v, file }: { v: any; file: string }) {
  const t = (v.joins?.takeCheck?.takes ?? []).find((x: any) => x.file && String(x.file).endsWith(`/${file}`));
  if (!t) return null;
  return (
    <div className={`callout small ${t.ok ? "" : "stale"}`} title={`opening ${t.opening?.score ?? "?"} · landing ${t.landing?.score ?? "?"} · bridge ${t.bridge?.score ?? "?"} · brightness step ${t.brightness?.step ?? "?"}`}>
      <b>{t.ok ? "Take check: OK" : "Take check: needs a remake"}</b>
      {(t.problems ?? []).map((p: string, i: number) => <div key={`p${i}`}>{p}</div>)}
      {(t.warnings ?? []).map((p: string, i: number) => <div key={`w${i}`} className="faint">{p}</div>)}
    </div>
  );
}

function TakePrompt({ p }: { p: { prompt: string | null; seconds: number | null; references: any[]; hold: string | null; made: string | null } | null | undefined }) {
  if (!p) return null;
  const refs = p.references.map((r: any) => r.firstFrameOf ? `take 1's first frame (${r.firstFrameOf})` : String(r.image ?? r.resource ?? "?").split("/").pop()).join(", ");
  return (
    <details className="small" style={{ marginTop: 4 }}>
      <summary>{p.hold ? `Held: ${p.hold}` : `Full prompt sent to OpenArt${p.seconds ? ` (${p.seconds} s)` : ""}`}</summary>
      {refs && <div className="faint">References, in order: {refs}</div>}
      {p.prompt && <div style={{ whiteSpace: "pre-wrap", maxHeight: 260, overflow: "auto" }}>{p.prompt}</div>}
      {p.made && <div className="faint">Written {new Date(p.made).toLocaleString()}</div>}
    </details>
  );
}
