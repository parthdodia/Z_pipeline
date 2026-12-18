import { Fragment, useState } from "react";
import { media, post, put } from "../../api";
import { useLive } from "../../live";
import { Confirm, Lightbox, Markdown, Modal, type Zoom } from "../../components/ui";
import { COST, ClaudeJobView, ClaudeRun, EditImage, GenerateArt, MakeClips, useClaudeJob } from "../../components/claude";
import { useGate, type TabProps } from "../Video";
import { PlanPanel } from "./Storyboard";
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
export function ArtTab({ v, reload, niche, slug }: TabProps) {
  const { toast } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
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
  const wardrobeCount = r ? r.wardrobeSheets.length : 0;
  // picks are "sheet:<folder>" and "wardrobe:<folder>"; only ones that can still be made count
  const makeable = r?.figures ? r.figures.flatMap((f: any) => [f.canSheet ? `sheet:${f.folder}` : null, f.canWardrobe ? `wardrobe:${f.folder}` : null].filter(Boolean)) : [];
  const castSel = castPick.filter((t) => makeable.includes(t));
  const toggleCast = (t: string) => setCastPick((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
  const selSheets = castSel.filter((t) => t.startsWith("sheet:")).length;
  const selWardrobes = castSel.filter((t) => t.startsWith("wardrobe:")).length;
  const selNames = [...new Set(castSel.map((t) => r?.figures?.find((f: any) => f.folder === t.split(":")[1])?.figure ?? t))];
  const sheetsReason = planNotApproved ?? (!r ? "No storyboard plan" : sheetCount + wardrobeCount + (r.itemsToMake.length ? 1 : 0) === 0 ? "Nothing to generate: every sheet exists" : null);
  const toPaint = plan ? plan.items.filter((i: any) => !i.files.length) : [];
  const twoRef = toPaint.filter((i: any) => (i.figures?.length ?? 0) >= 2).length;
  // pick single paintings to make (owner, 2026-11-30), like the clips; only ones not painted yet count
  const paintSel = paintPick.filter((id) => toPaint.some((i: any) => i.id === id));
  const twoRefSel = toPaint.filter((i: any) => paintSel.includes(i.id) && (i.figures?.length ?? 0) >= 2).length;
  const togglePaint = (id: string) => setPaintPick((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const paintReason = planNotApproved ?? (!r ? "No storyboard plan" : !toPaint.length ? "Every planned painting is painted"
    : legacy ? (!r.sheetsReady ? `Approve the character sheets first${r.sheetsUnapproved.length ? ` (${r.sheetsUnapproved.join(", ")})` : ""}${r.wardrobesUnapproved.length ? `; wardrobes: ${r.wardrobesUnapproved.join(", ")}` : ""}${sheetCount + wardrobeCount ? "; some are not made yet" : ""}` : null)
    : sheetCount + wardrobeCount > 0 ? "Make the character sheets first (Characters tab); they are a pre-step of gate 2, not a gate" : null);
  // AI clips: one row per planned painting that has an approved painting
  // camera-led takes (owner, 2026-12-16): one row per take (its first painting); paintings inside a take have no row
  const takes = v.nicheInfo?.takes ?? null;
  const itemOf = (id: string) => (plan?.items ?? []).find((i: any) => i.id === id);
  const clipRows = plan ? plan.items.filter((i: any) => i.approved && !i.inTake).map((i: any) => ({ ...i, painting: i.approved, made: clips.filter((c) => c.file.startsWith(`clip-${base(i.approved)}`) || c.file.startsWith(`clip-scene-${i.id}`)) })) : [];
  const clipPick = pick.filter((f) => clipRows.some((row: any) => row.painting === f));
  const clipReason = legacy ? planNotApproved ?? (!clipRows.length ? "Approve paintings first" : null) : planNotApproved ?? (!v.ok.scenesOk ? "Approve the scenes first (gate 2)" : !clipRows.length ? "No approved paintings" : null);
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

  return (
    <div className="col">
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
            : <button className="primary" disabled={!!busy || pending > 0 || clipsPending > 0 || !a.paintings.length} onClick={() => call("art", { action: "approve" }, "Art approved")}>Approve art set</button>}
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
              : <button className="primary" disabled={!!busy || stage.state !== "needs-you"} title={stage.state !== "needs-you" ? stage.detail : "Approve every painting on screen (set aside, repaint-note or edit any first)"}
                  onClick={() => call("scenes", { action: "approve" }, "Gate 2: scenes approved")}>Make clips from these</button>}
          </div>
          {clipsStage && clipsStage.state !== "skipped" && (
            <div className="row">
              <strong className="small">Gate 3: Clips</strong>
              <span className="small muted">{clipsStage.detail}</span>
              <span className="right" />
              {clipsStage.state === "done"
                ? <button disabled={!!busy} onClick={() => call("clips", { action: "clear" }, "Gate 3 approval cleared")}>Clear</button>
                : <button className="primary" disabled={!!busy || clipsStage.state !== "needs-you"} title={clipsStage.state !== "needs-you" ? clipsStage.detail : "Approve every clip on screen; fill then runs automatically"}
                    onClick={() => call("clips", { action: "approve" }, "Gate 3: clips approved; filling the storyboard")}>Approve the clips</button>}
            </div>
          )}
          {fillStage?.state !== "skipped" && <span className="small faint">After gate 3 the storyboard is filled automatically ({fillStage?.detail}).</span>}
        </div>}
      </div>

      <div className="tabs" role="tablist" style={{ marginBottom: 0 }}>
        {ribbonTabs.map(([k, label, n]) => (
          <button key={k} role="tab" aria-selected={ribbon === k} className={ribbon === k ? "on" : ""} onClick={() => setRibbon(k)}>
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
              initial={{ sheets: selSheets, wardrobes: selWardrobes }} targets={castSel} disabledReason={planNotApproved ?? (!castSel.length ? "Tick the characters to generate" : null)} />
            <GenerateArt v={v} niche={niche} slug={slug} mode="sheets" label="Generate all" title="Character sheets: confirm credits" primary={false}
              initial={{ sheets: sheetCount, wardrobes: wardrobeCount || (r.itemsToMake.length ? 1 : 0) }} disabledReason={sheetsReason} />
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
                      {f.preview && <img src={media(f.preview)} alt="" style={{ width: 64, height: 36, objectFit: "cover", borderRadius: 4, cursor: "zoom-in" }} onClick={() => setZoom({ src: media(f.sheet ?? f.preview), list: r.figures.filter((x: any) => x.preview).map((x: any) => media(x.sheet ?? x.preview)) })} />}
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
                    {f.canWardrobe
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
              {c.preview && <img src={media(c.preview)} alt={c.name} style={{ aspectRatio: "16 / 9" }} onClick={() => setZoom({ src: media(c.sheet ?? c.preview), list: sheetList })} />}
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
                    {c.wardrobe.preview && <img src={media(c.wardrobe.preview)} alt={`${c.name} wardrobe`} style={{ aspectRatio: "16 / 9" }} onClick={() => setZoom({ src: media(c.wardrobe.sheet), list: sheetList })} />}
                    <span className="mono small faint">{c.wardrobe.file} · {c.wardrobe.items.length} items</span>
                    <div className="row" style={{ flexWrap: "wrap", gap: 4 }}>
                      {c.wardrobe.items.map((it: any) => (
                        <img key={it.id} src={media(it.path, it.mtime)} alt={it.id} title={`${it.id}${it.description ? `: ${it.description}` : ""}${it.basis ? ` (${it.basis})` : ""}`}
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
            initial={{ scene1: paintSel.length - twoRefSel, scene2: twoRefSel }} targets={paintSel} message={paintNote.trim() || undefined}
            disabledReason={paintReason ?? (!paintSel.length ? "Tick the paintings to make" : null)} />
          <GenerateArt v={v} niche={niche} slug={slug} mode="paintings" label="Generate all" title="Scene paintings: confirm credits"
            initial={{ scene1: toPaint.length - twoRef, scene2: twoRef }} message={paintNote.trim() || undefined} disabledReason={paintReason} />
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
                <img src={media(p.path, p.mtime)} alt={p.file} loading="lazy" onClick={() => setZoom({ src: media(p.path, p.mtime), list: a.paintings.map((x: any) => media(x.path, x.mtime)) })} />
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
      {/* Clips: one row per approved painting, with its brief */}
      <div className="panel" style={{ overflowX: "auto" }}>
        <div className="panel-head">
          <h3>Planned clips</h3>
          <span className="small muted">{legacy ? "optional" : "one per beat (v3.0)"} · {takes ? `camera-led takes: ${takes.paintings} paintings each, the camera does the moving, about ${takes.credits} credits a take (${takes.resolution}, up to ${takes.seconds} s)` : `image-to-video from an approved painting, ${COST.clip} credits each (720p, 5 s)`}{legacy ? "" : "; after gate 2"}</span>
          {plan && <div className="right row">
            <GenerateArt v={v} niche={niche} slug={slug} mode="clips" label={`Generate selected (${clipPick.length})`} title="AI clips: confirm credits" primary={false}
              initial={{ clips: clipPick.length }} targets={clipPick} disabledReason={clipReason ?? (!clipPick.length ? "Tick the scenes to animate" : null)} />
            <GenerateArt v={v} niche={niche} slug={slug} mode="clips" label="Generate all" title="AI clips for every scene: confirm credits"
              initial={{ clips: clipRows.length }} targets={clipRows.map((x: any) => x.painting)} disabledReason={clipReason} />
          </div>}
        </div>
        {plan && (missingBriefs > 0 || briefsJob) && (
          <div className="col" style={{ gap: 6, marginBottom: 8 }}>
            {missingBriefs > 0 && !writingBriefs && <p className="small muted">{missingBriefs} painting{missingBriefs === 1 ? " has" : "s have"} no clip brief yet. Briefs are written on their own when the plan is built and at gate 2; or write them now (a short Claude run, a few cents, no credits).</p>}
            {(missingBriefs > 0 || writingBriefs) && <ClaudeRun v={v} niche={niche} slug={slug} stage="briefs" label="Write briefs" chat="(Studio only)" />}
          </div>
        )}
        {plan ? (
          clipRows.length ? (
            <table className="t">
              <thead><tr><th></th><th>Painting</th>{oneTake && <th>Lands on</th>}<th>Scene</th><th>What the clip shows</th><th>Clips</th></tr></thead>
              <tbody>{clipRows.map((row: any) => (
                <tr key={row.id}>
                  <td><input type="checkbox" checked={pick.includes(row.painting)} onChange={() => toggle(row.painting)} aria-label={`Animate ${row.id}`} /></td>
                  <td><img className="sb-thumb" src={media(`art/videos/${slug}/${row.painting}`)} alt="" loading="lazy" onClick={() => setZoom({ src: media(`art/videos/${slug}/${row.painting}`), list: clipRows.map((x: any) => media(`art/videos/${slug}/${x.painting}`)) })} />
                    {row.take && row.take.ids.slice(1).map((id: string) => itemOf(id)?.approved
                      ? <img key={id} className="sb-thumb" src={media(`art/videos/${slug}/${itemOf(id).approved}`)} alt={id} title={`Also in this take: painting ${id}`} loading="lazy" />
                      : <div key={id} className="faint small">{id} (not approved)</div>)}</td>
                  {oneTake && <td className="small">{row.nextApproved
                    ? <img className="sb-thumb" src={media(`art/videos/${slug}/${row.nextApproved}`)} alt={`ends on ${row.next}`} title={`The clip ends on painting ${row.next}`} loading="lazy" />
                    : <span className="faint">{row.next ? `${row.next} (not approved)` : "no transition"}</span>}
                    {row.transition && <div><span className="badge plain">{row.transition}</span></div>}</td>}
                  <td><code>{row.take ? row.take.ids.join(" + ") : row.id}</code></td>
                  <td className="small" style={{ maxWidth: 420 }}>
                    {row.animate ?? <em className="faint">{writingBriefs ? "Writing the brief…" : "No brief yet: use Write briefs above, or Edit brief."}</em>}
                    <div><button className="small" onClick={() => setBrief({ id: row.id, scene: row.scenes[0], text: row.animate ?? "" })}>Edit brief</button></div>
                  </td>
                  <td className="small">{row.made.length ? row.made.map((c: any) => <div key={c.file} className="mono">{c.file}{c.approved ? " ✓" : ""}</div>) : row.animated ? <span className="badge ok" title="Your pick: no AI clip; the painting is animated in the renderer (camera, depth, ripple). 0 credits.">Animated painting</span> : <span className="faint">none</span>}</td>
                </tr>
              ))}</tbody>
            </table>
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
          : <div className="panel-head"><h3>Scenes generated</h3><span className="small muted">{clips.length ? `${clips.length - clipsPending} of ${clips.length} approved` : "none yet"} · gate 3 approves them all together (top of this card)</span></div>}
        {!clips.length && <div className="empty">The AI clips appear here for review.</div>}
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
                      <img className="sb-thumb" src={media(`art/videos/${slug}/${it.approved}`)} alt={`from ${it.id}`} loading="lazy" />
                      {it.take && it.take.ids.slice(1).map((id: string) => itemOf(id)?.approved ? <Fragment key={id}><span>→</span><img className="sb-thumb" src={media(`art/videos/${slug}/${itemOf(id).approved}`)} alt={id} loading="lazy" /></Fragment> : null)}
                      <span>→</span>
                      {it.nextApproved ? <img className="sb-thumb" src={media(`art/videos/${slug}/${it.nextApproved}`)} alt={`to ${it.next}`} loading="lazy" /> : <span className="faint">{it.next ?? "?"}</span>}
                      {it.transition && <span className="badge plain">{it.transition}</span>}
                    </div>
                  ) : null;
                })()}
                {c.frames && <img src={media(c.frames, c.mtime)} alt={`${c.file} frames`} loading="lazy" style={{ aspectRatio: "auto", cursor: "zoom-in" }} onClick={() => setZoom({ src: media(c.frames, c.mtime), list: clips.filter((x) => x.frames).map((x) => media(x.frames, x.mtime)) })} />}
                {!c.inAssets && <div className="callout stale small">Not in renderer/public/assets/{slug}/; fetch it with scripts/art/fetch_clip.mjs.</div>}
                <div className="row actions">
                  {/* a clip regenerated after gate 3 is approved on its own; the others keep their approval */}
                  {legacy && (c.approved
                    ? <button className="small" onClick={() => call("art", { action: "clip", file: c.file, value: null })}>Unapprove</button>
                    : <button className="small primary" onClick={() => call("art", { action: "clip", file: c.file, value: "approved" }, `${c.file} approved`)}>Approve</button>)}
                  {!legacy && !c.approved && gate3Done && <button className="small primary" onClick={() => call("clips", { action: "clip", file: c.file }, `${c.file} approved`)}>Approve this clip</button>}
                  <EditImage v={v} niche={niche} slug={slug} target={`clip:${c.file}`} label={c.file} initial={{ clips: 1 }} />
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
                <div key={p} className="painting"><img src={media(p)} alt={p} loading="lazy" style={{ aspectRatio: "auto" }} onClick={() => setZoom({ src: media(p), list: [...a.contacts, ...a.backgrounds].map((x: string) => media(x)) })} /><div className="meta mono">{p.split("/").pop()}</div></div>
              ))}
            </div>
          </details>
        </div>
      )}
      <div className="panel">
        <details>
          <summary><strong>Set aside (old/)</strong> <span className="small muted">({a.old.length}) never deleted</span></summary>
          <div className="paintings" style={{ marginTop: 10 }}>
            {a.old.map((p: string) => <div key={p} className="painting"><img src={media(p)} alt={p} loading="lazy" onClick={() => setZoom({ src: media(p), list: a.old.map((x: string) => media(x)) })} /><div className="meta mono">{p.split("/").pop()}</div></div>)}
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
