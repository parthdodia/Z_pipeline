// Claude stages from Studio: start a run, request changes (same session), credit confirm for art.
import { useEffect, useState } from "react";
import { type Job } from "../api";
import { checkCredits, checkedWhen } from "./credits";
import { useJobsFor, useLive } from "../live";
import { CopyButton, JobLog, JobState, Modal, Progress, nextCls } from "./ui";
import { BudgetBar } from "./budget";

export type ClaudeStage = "research" | "draft" | "names" | "art" | "storyboard" | "sbsync" | "labels" | "fill" | "briefs" | "publish" | "narration" | "music";
/** The board stage each Claude run belongs to. */
const BOARD_STAGE: Record<ClaudeStage, string> = { research: "sources", draft: "script", names: "names", art: "art", storyboard: "storyboard", sbsync: "storyboard", labels: "fill", fill: "fill", briefs: "art", publish: "kit", narration: "storyboard", music: "voice" };
const STAGE_LABEL: Record<ClaudeStage, string> = { research: "Write the fact sheet", draft: "Draft script", names: "Check names on the web", art: "Run art", storyboard: "Build storyboard plan", sbsync: "Update scene plan from script", labels: "Shorten labels", fill: "Fill storyboard", briefs: "Write clip briefs", publish: "Make kit", narration: "Record the narration", music: "Make the music" };

/** Latest Claude job for this video and stage. */
export function useClaudeJob(slug: string, stage: ClaudeStage) {
  return useJobsFor(slug).find((j) => j.command === "claude" && j.args?.stage === stage) ?? null;
}

// ---------- credits (art) ----------
// clip = PixVerse V6 image-to-video, 720p, 5 s, no audio (checked 2026-11-24)
// edit = a new version of an existing image made from it (image2image); Claude checks the exact price first
// wardrobe = a sheet of a character's items, no person (text2image 16:9 4k); scenes with kit cards cost about the same as with sheets
// location = a sheet of one recurring place, no people (text2image 16:9 4k); locRef = a location sheet added to a
// painting as one more reference (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md)
export const COST = { sheet: 20, scene1: 24, scene2: 38, clip: 70, edit: 30, wardrobe: 20, location: 20, locRef: 14 };
type Counts = { sheets: number; scene1: number; scene2: number; clips: number; edits: number; wardrobes?: number; locations?: number; locRefs?: number; transitions?: number };
function CreditConfirm({ v, onConfirm, onClose, title, initial }: { v: any; onConfirm: (estimate: number) => void; onClose: () => void; title: string; initial?: Partial<Counts> }) {
  const { meta } = useLive();
  const paintings = v.art?.paintings?.length ?? 0;
  // With a storyboard plan, the counts come from it: paintings not made yet (2+ figures = 2 references)
  // and the character sheets it needs that art/characters/ lacks. Older videos keep the old guess.
  const plan = v.storyboard?.plan;
  // camera-led takes (owner, 2026-12-16): one take (about 90 credits) per take.paintings paintings, not a clip each
  const clipCost: number = v.nicheInfo?.takes?.credits ?? COST.clip;
  const todo = plan ? plan.items.filter((i: any) => !i.files.length) : [];
  const two = todo.filter((i: any) => (i.figures?.length ?? 0) >= 2).length;
  const guess: Counts = plan
    ? { sheets: plan.sheetsNeeded.length, scene1: todo.length - two, scene2: two, clips: 0, edits: 0, wardrobes: (plan.wardrobeSheets?.length ?? 0) + (plan.videoWardrobe?.sheetsNeeded ?? 0),
        locations: plan.videoLocations?.sheetsNeeded ?? 0, locRefs: plan.videoLocations?.refsPlanned ?? 0 }
    : { sheets: v.art?.characters?.length ? 0 : 1, scene1: paintings ? 0 : 10, scene2: 0, clips: 0, edits: 0, wardrobes: 0, locations: 0, locRefs: 0 };
  // v3.0 budget (2026-12-08): the whole video is estimated before any art spend (sheets + wardrobes + paintings +
  // clips, one per beat). Over the cap it trims without asking: (1) cheaper paintings (fewer references, 38 -> 24),
  // (2) then 9 clips; (3) only then it stops and asks the owner. A run that would pass the cap is refused.
  const cap: number | null = v.budget?.cap ?? null;
  const spent: number = v.budget?.spent ?? 0;
  const clipsLeft = plan ? plan.items.filter((i: any) => i.clip && !(i.clips ?? []).length).length : 0;
  // quick transitions (PRD part J): made with the takes; a sheet plus one clip each
  const TR = v.transitions?.cfg ?? null;
  // PRD part K: once the transitions storyboard is made, its sheet is paid for: only the clips are left
  const trEach: number = Number(TR?.clipCredits ?? 25), trSheet: number = v.transitions?.board?.boardMade ? 0 : Number(TR?.sheetCredits ?? 22);
  const trDefault = TR && (initial?.clips ?? 0) > 0 ? Number(v.transitions?.planned ?? 0) : 0;
  // A button that says what it makes (initial) prices only that: counts it does not name start at 0. Before this,
  // the plan's guess filled them in, so e.g. a character-sheet run also priced 3 location sheet references (owner,
  // 2026-12-21). The whole-video guess is only for a run that names nothing (the full art run).
  const ZERO: Required<Counts> = { sheets: 0, scene1: 0, scene2: 0, clips: 0, edits: 0, wardrobes: 0, locations: 0, locRefs: 0, transitions: 0 };
  const start0: Required<Counts> = initial
    ? { ...ZERO, transitions: trDefault, ...initial } as Required<Counts>
    : { ...ZERO, transitions: trDefault, ...guess } as Required<Counts>;
  const trims: string[] = [];
  const wholeOf = (x: Required<Counts>, clipsN: number) => spent + x.sheets * COST.sheet + x.wardrobes * COST.wardrobe + x.scene1 * COST.scene1 + x.scene2 * COST.scene2 + x.edits * COST.edit
    + x.locations * COST.location + x.locRefs * COST.locRef + Math.max(x.clips, clipsN) * clipCost;
  let clipsPlanned = initial?.clips != null ? 0 : clipsLeft;
  if (cap != null && plan) {
    // location sheet references go first (owner, 2026-12-21): the place stays in the prompt in words
    if (wholeOf(start0, clipsPlanned) > cap && start0.locRefs > 0) { trims.push(`${start0.locRefs} location sheet reference${start0.locRefs === 1 ? "" : "s"} (the places stay in words)`); start0.locRefs = 0; }
    if (wholeOf(start0, clipsPlanned) > cap && start0.scene2 > 0) { trims.push(`${start0.scene2} painting${start0.scene2 === 1 ? "" : "s"} with fewer references (38 -> 24 credits)`); start0.scene1 += start0.scene2; start0.scene2 = 0; }
    if (wholeOf(start0, clipsPlanned) > cap) {
      if (start0.clips >= 10) { start0.clips = 9; trims.push("9 clips instead of 10"); }
      else if (clipsPlanned >= 10) { clipsPlanned = 9; trims.push("9 clips instead of 10 (when the clips are made)"); }
    }
  }
  const [n, setN] = useState<Required<Counts>>(start0);
  const estimate = n.sheets * COST.sheet + n.scene1 * COST.scene1 + n.scene2 * COST.scene2 + n.clips * clipCost + n.edits * COST.edit + n.wardrobes * COST.wardrobe
    + n.locations * COST.location + n.locRefs * COST.locRef + (n.transitions > 0 ? trSheet + n.transitions * trEach : 0);
  const c = meta?.credits;
  // Read a fresh balance while the owner fills in the counts (the dialog updates when it lands).
  useEffect(() => { void checkCredits("art estimate"); }, []);
  const threshold = meta?.settings.creditConfirmAbove ?? 0;
  const [ack, setAck] = useState(false);
  const over = threshold > 0 && estimate > threshold;
  // the lines, grouped (owner, 2026-12-21: the dialog was cramped). Lines this run makes are shown; the rest fold away.
  type Line = { k: keyof typeof n; label: string; each: number; note?: string; extra?: number };
  const groups: { title: string; lines: Line[] }[] = [
    { title: "Characters and places", lines: [
      { k: "sheets", label: "Character sheets", each: COST.sheet },
      { k: "wardrobes", label: "Wardrobe sheets", each: COST.wardrobe },
      ...(plan?.videoLocations ? [
        { k: "locations" as const, label: "Location sheets", each: COST.location },
        { k: "locRefs" as const, label: "Location sheet references", each: COST.locRef, note: `at most ${plan.videoLocations.maxRefs}` }] : []),
    ] },
    { title: "Paintings", lines: [
      { k: "scene1", label: "Scene paintings, 1 reference", each: COST.scene1 },
      { k: "scene2", label: "Scene paintings, 2+ references", each: COST.scene2 },
    ] },
    { title: "Motion", lines: [
      { k: "clips", label: v.nicheInfo?.takes ? "Camera-led takes" : "AI clips", each: clipCost, note: v.nicheInfo?.takes ? `${v.nicheInfo.takes.resolution}, up to ${v.nicheInfo.takes.seconds} s` : "720p, 5 s" },
      ...(TR ? [{ k: "transitions" as const, label: "Quick transitions", each: trEach, note: trSheet ? `5 s at 2x, plus one ${trSheet}-credit sheet` : "5 s at 2x (the storyboard sheet is made)", extra: trSheet }] : []),
    ] },
    { title: "Changes", lines: [{ k: "edits", label: "Edits of existing images", each: COST.edit, note: "about" }] },
  ];
  const [showAll, setShowAll] = useState(false);
  const lineCost = (l: Line) => (n[l.k] > 0 ? n[l.k] * l.each + (l.extra ?? 0) : 0);
  const set = (k: keyof typeof n, val: number) => setN({ ...n, [k]: Math.max(0, Math.min(40, Math.round(val) || 0)) });
  const row = (l: Line) => (
    <tr key={l.k}>
      <td style={{ padding: "6px 8px 6px 0" }}>{l.label}{l.note && <div className="small faint">{l.note}</div>}</td>
      <td className="small muted" style={{ padding: "6px 8px", whiteSpace: "nowrap", textAlign: "right" }}>{l.each} each</td>
      <td style={{ padding: "6px 8px", whiteSpace: "nowrap" }}>
        <button className="small ghost" aria-label={`fewer ${l.label}`} onClick={() => set(l.k, n[l.k] - 1)} disabled={n[l.k] <= 0}>−</button>
        <input type="number" min={0} max={40} value={n[l.k]} onChange={(e) => set(l.k, +e.target.value)} style={{ width: 52, textAlign: "center", margin: "0 4px" }} />
        <button className="small ghost" aria-label={`more ${l.label}`} onClick={() => set(l.k, n[l.k] + 1)}>+</button>
      </td>
      <td style={{ padding: "6px 0 6px 8px", textAlign: "right", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{lineCost(l) ? <strong>{lineCost(l)}</strong> : <span className="faint">0</span>}</td>
    </tr>
  );
  const shown = (l: Line) => showAll || n[l.k] > 0 || start0[l.k] > 0;
  const hidden = groups.flatMap((g) => g.lines).filter((l) => !shown(l)).length;
  return (
    <Modal title={title} onClose={onClose}>
      <div className="col">
        <p className="small muted" style={{ margin: 0 }}>Art runs spend OpenArt credits. Set how many of each this run makes; Claude stops before going past the estimate.</p>
        {plan && !initial && <p className="small muted">From the storyboard plan: {todo.length} of {plan.items.length} paintings still to paint{plan.sheetsNeeded.length ? `, new character sheets for ${plan.sheetsNeeded.join(", ")}` : ""}{plan.itemsToMake?.length ? `, wardrobe items to make: ${plan.itemsToMake.join(", ")}` : ""}{plan.videoWardrobe?.toMake?.length ? `, one wardrobe sheet for this video: ${plan.videoWardrobe.toMake.join(", ")}` : ""}{plan.videoLocations?.toMake?.length ? `, location sheets: ${plan.videoLocations.toMake.join(", ")}` : ""}.</p>}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {groups.map((g) => {
              const ls = g.lines.filter(shown);
              if (!ls.length) return null;
              return [
                <tr key={`h-${g.title}`}><td colSpan={4} className="small muted" style={{ padding: "10px 0 2px", textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: "1px solid var(--border)" }}>{g.title}</td></tr>,
                ...ls.map(row),
              ];
            })}
          </tbody>
        </table>
        {hidden > 0 && <button className="small ghost" style={{ alignSelf: "flex-start" }} onClick={() => setShowAll(true)}>+ Add something else ({hidden} more kind{hidden === 1 ? "" : "s"})</button>}
        <div className="callout gold" style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span>Estimate <strong style={{ fontSize: 20 }}>{estimate}</strong> credits</span>
          <span className="small muted" style={{ marginLeft: "auto" }}>
            {c?.balance != null
              ? <>balance {c.balance.toLocaleString()} → about <strong>{(c.balance - estimate).toLocaleString()}</strong> left · checked {checkedWhen(c)}{c.checking ? ", checking again…" : ""}</>
              : c?.checking ? "reading the balance from OpenArt…" : "balance unknown (the run reads it from OpenArt)"}
          </span>
        </div>
        {c?.balance != null && estimate > c.balance && <div className="callout err">The estimate is more than the last known balance.</div>}
        {cap != null && (
          <div className="col" style={{ gap: 4 }}>
            <BudgetBar spent={spent} cap={cap} adding={estimate} />
            {plan && <span className="small muted">Whole video: about {Math.round(wholeOf(n, clipsPlanned))} of {cap} credits (spent so far, this run{clipsPlanned ? `, ${clipsPlanned} clips still to make` : ""}).</span>}
            {trims.length > 0 && <div className="callout stale small">Over the cap, so trimmed: {trims.join("; ")}.</div>}
            {plan && wholeOf(n, clipsPlanned) > cap && spent + estimate <= cap && <div className="callout stale small">The whole video would still pass the cap after the trims; this run fits, but the owner decides what to drop before the rest.</div>}
            {spent + estimate > cap && <div className="callout err small">Over the {cap}-credit cap for this video: Studio refuses this run. Trim the counts, or ask the owner what to drop.</div>}
          </div>
        )}
        {over && <label className="row small"><input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} /> This is above your {threshold}-credit warning level; start anyway.</label>}
        <div className="row" style={{ justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
          <button onClick={onClose}>Cancel</button>
          <button className="primary" disabled={estimate <= 0 || (over && !ack) || (cap != null && spent + estimate > cap)} onClick={() => { onConfirm(estimate); onClose(); }}>Confirm and start · {estimate} credits</button>
        </div>
      </div>
    </Modal>
  );
}

// ---------- the run panel ----------
export function ClaudeJobView({ j }: { j: Job }) {
  const [open, setOpen] = useState(false);
  const running = j.state === "running" || j.state === "queued";
  const c = j.claude;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row">
        <JobState j={j} />
        <span className="small">{j.label}</span>
        {c?.costUsd != null && <span className="small muted">· ${c.costUsd.toFixed(2)}{c.turns ? `, ${c.turns} turns` : ""}</span>}
        {c?.creditsSpent != null && <span className="small muted">· {c.creditsSpent} credits</span>}
        <button className="small ghost right" onClick={() => setOpen(!open)}>{open ? "Hide log" : "Log"}</button>
      </div>
      {running && <Progress j={j} />}
      {!running && j.summary && <div className="callout small">{j.summary}</div>}
      {c?.denials?.length ? <details className="small muted"><summary>{c.denials.length} command{c.denials.length === 1 ? "" : "s"} blocked (not allowed in this stage; Claude carried on another way)</summary><div className="mono faint" style={{ marginTop: 4 }}>{c.denials.join("; ")}</div></details> : null}
      {(open || running) && <JobLog id={j.id} height={360} />}
    </div>
  );
}

/**
 * Start a Claude run of a stage's skill. `chat` is the matching chat command (shown when Claude
 * runs are off). Art runs open the credit dialog first.
 */
/** Which board next-action each Claude run button performs (owner, 2026-12-23: the next button is highlighted). */
const RUN_NEXT: Partial<Record<string, string>> = { research: "research", draft: "draft", storyboard: "build-plan", fill: "fill", publish: "make-kit", names: "names" };

export function ClaudeRun({ v, niche, slug, stage, label, chat, disabledReason }: { v: any; niche: string; slug: string; stage: ClaudeStage; label?: string; chat: string; disabledReason?: string | null }) {
  const { run, jobs } = useLive();
  const job = useClaudeJob(slug, stage);
  const [confirm, setConfirm] = useState(false);
  const anyClaude = Object.values(jobs).find((j) => j.command === "claude" && (j.state === "running" || j.state === "queued"));
  const enabled = v.claude?.enabled !== false;
  const hasSession = !!v.claude?.sessions?.[stage];
  const start = (extra: any = {}) => run("claude", { stage, niche, slug, mode: "start", ...extra });
  const text = label ?? STAGE_LABEL[stage];
  // gold only when its stage is waiting for this run ("To do"); when it waits for the owner's review, or is done,
  // running Claude again is a choice, not the next step
  const stageDone = v.stages?.find((s: any) => s.key === BOARD_STAGE[stage])?.state !== "todo";
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="row">
        <button className={`${stageDone ? "" : "primary"}${nextCls(v, RUN_NEXT[stage])}`} disabled={!enabled || !!disabledReason || job?.state === "running" || job?.state === "queued"}
          title={disabledReason ?? (anyClaude ? "Another Claude run is going; this one will wait its turn" : "")}
          onClick={() => (stage === "art" ? setConfirm(true) : start())}>
          {text} (Claude)
        </button>
        {disabledReason && <span className="small muted">{disabledReason}</span>}
        {!enabled && <span className="small muted">Claude runs are off (Settings).</span>}
        {hasSession && <span className="badge plain" title={v.claude.sessions[stage]}>session saved</span>}
        <span className="small faint right">or in chat: <code>{chat}</code></span>
        <CopyButton text={chat} />
      </div>
      {job && <ClaudeJobView j={job} />}
      {confirm && <CreditConfirm v={v} title="Run art: confirm credits" onClose={() => setConfirm(false)} onConfirm={(estimate) => start({ confirmCredits: true, estimate })} />}
    </div>
  );
}

/** Feedback to Claude: continues the saved session for the stage (or starts one with the request). */
export function RequestChanges({ v, niche, slug, stage, notes, placeholder, title = "Request changes" }: { v: any; niche: string; slug: string; stage: ClaudeStage; notes?: string; placeholder?: string; title?: string }) {
  const { run } = useLive();
  const [text, setText] = useState("");
  const [withNotes, setWithNotes] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const job = useClaudeJob(slug, stage);
  const hasSession = !!v.claude?.sessions?.[stage];
  const enabled = v.claude?.enabled !== false;
  const message = [text.trim(), withNotes && notes ? `Notes:\n${notes}` : ""].filter(Boolean).join("\n\n");
  // Art change requests are edits: only the images the request names change (new versions), nothing is redone.
  const send = (extra: any = {}) => { run("claude", { stage, niche, slug, mode: stage === "art" ? "edit" : "resume", message, ...extra }); setText(""); };
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="panel-head" style={{ marginBottom: 0 }}>
        <h3>{title}</h3>
        <span className="small muted">{stage === "art" ? "small changes to existing images: each named image gets a new version, nothing else is redone" : hasSession ? "continues the last Claude session for this stage" : "no saved session yet: starts a new run with your request"}</span>
      </div>
      <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder ?? "What should change?"} />
      {notes && <label className="row small"><input type="checkbox" checked={withNotes} onChange={(e) => setWithNotes(e.target.checked)} /> Include the notes ({notes.split("\n").length})</label>}
      <div className="row">
        <button disabled={!enabled || !message || job?.state === "running" || job?.state === "queued"} onClick={() => (stage === "art" ? setConfirm(true) : send())}>Send to Claude</button>
        {!enabled && <span className="small muted">Claude runs are off (Settings).</span>}
      </div>
      {confirm && <CreditConfirm v={v} title="Art changes: confirm credits" initial={{ sheets: 0, scene1: 0, scene2: 0, clips: 0, edits: 1 }} onClose={() => setConfirm(false)} onConfirm={(estimate) => send({ confirmCredits: true, estimate })} />}
    </div>
  );
}

/** Art: after the paintings are approved, animate the ones the owner picked (skill step 8). */
export function MakeClips({ v, niche, slug, files, disabledReason }: { v: any; niche: string; slug: string; files: string[]; disabledReason?: string | null }) {
  const { run } = useLive();
  const [confirm, setConfirm] = useState(false);
  const msg = `Approved by the owner in Studio: all the scene paintings. Make AI clips (step 8 of the skill) for these paintings only, one clip each: ${files.join(", ")}. Then stop at the clip review gate.`;
  return (
    <>
      <button className={`primary${nextCls(v, "make-clips")}`} disabled={!files.length || !!disabledReason} title={disabledReason ?? undefined} onClick={() => setConfirm(true)}>
        Make {files.length || ""} AI clip{files.length === 1 ? "" : "s"} (Claude)
      </button>
      {confirm && <CreditConfirm v={v} title="AI clips: confirm credits" initial={{ sheets: 0, scene1: 0, scene2: 0, clips: files.length, edits: 0 }} onClose={() => setConfirm(false)}
        onConfirm={(estimate) => run("claude", { stage: "art", niche, slug, mode: "resume", message: msg, confirmCredits: true, estimate })} />}
    </>
  );
}

/**
 * Edit one image (a character sheet or a scene painting): the owner says what should change, Claude
 * makes one new version from the current image (image2image) and stops; nothing else is redone.
 */
export function EditImage({ v, niche, slug, target, label, initial }: { v: any; niche: string; slug: string; target: string; label: string; initial?: Partial<Counts> }) {
  const { run } = useLive();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(false);
  const enabled = v.claude?.enabled !== false;
  const busy = useJobsFor(slug).some((j) => j.command === "claude" && j.args?.stage === "art" && (j.state === "running" || j.state === "queued"));
  // paintings and character sheets can also be edited in code (local image tool, no credits)
  const canCode = /^(painting|sheet):/.test(target);
  const editInCode = () => { run("claude", { stage: "art", niche, slug, mode: "edit", method: "code", message: text.trim(), targets: [target] }); setOpen(false); setText(""); };
  return (
    <>
      <button className="small" disabled={!enabled || busy} title={busy ? "An art run is going for this video" : !enabled ? "Claude runs are off (Settings)" : `Change something in ${label}`} onClick={() => setOpen(true)}>Edit</button>
      {open && (
        <Modal title={`Edit ${label}`} onClose={() => setOpen(false)}>
          <div className="col">
            <p className="small muted">Say what should change. Either way Claude saves a new version as the next -vN and keeps the current one; then you compare and approve.</p>
            {canCode && <p className="small muted"><b>Edit in code (free)</b>: Claude changes the pixels itself with a local image tool: remove or cover something (extra heads, a stray object, a figure), fill it from the background around it, copy a part, or change colours. No OpenArt credits. It can't paint anything new (a new pose, face, figure or object): for that it stops and says so.</p>}
            <p className="small muted"><b>Edit with OpenArt</b>: the image is regenerated from itself (image-to-image) with only the change asked for. It can paint new things, but costs credits and may shift small details.</p>
            <textarea rows={4} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Remove the outermost head on each side; or: make her skin a lighter olive tone and the helmet crest dark blue." />
            <div className="row">
              {canCode && <button className="primary" disabled={!text.trim()} onClick={editInCode}>Edit in code (free)</button>}
              <button className={canCode ? "" : "primary"} disabled={!text.trim()} onClick={() => setConfirm(true)}>Edit with OpenArt (credits)</button>
              <button onClick={() => setOpen(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
      {confirm && <CreditConfirm v={v} title={`Edit ${label}: confirm credits`} initial={initial ?? { sheets: 0, scene1: 0, scene2: 0, clips: 0, edits: 1, wardrobes: 0 }} onClose={() => setConfirm(false)}
        onConfirm={(estimate) => { run("claude", { stage: "art", niche, slug, mode: "edit", message: text.trim(), targets: [target], confirmCredits: true, estimate }); setOpen(false); setText(""); }} />}
    </>
  );
}

/**
 * A Generate button on the Art tab: the credit dialog (filled for that box), then a focused art run
 * (mode sheets | paintings | clips) that does only that part and stops at its gate.
 */
export function GenerateArt({ v, niche, slug, mode, label, title, initial, targets, disabledReason, primary = true, message, nextId }: {
  v: any; niche: string; slug: string; mode: "sheets" | "paintings" | "clips"; label: string; title: string;
  initial: Partial<Counts>; targets?: string[]; disabledReason?: string | null; primary?: boolean;
  /** the board's next action this button performs (highlighted when it is the next step) */
  nextId?: string;
  /** the owner's note for this run (e.g. a decision on a painting an earlier run held back) */
  message?: string;
}) {
  const { run } = useLive();
  const [confirm, setConfirm] = useState(false);
  const busy = useJobsFor(slug).some((j) => j.command === "claude" && j.args?.stage === "art" && (j.state === "running" || j.state === "queued"));
  const reason = v.claude?.enabled === false ? "Claude runs are off (Settings)" : busy ? "An art run is going for this video" : disabledReason ?? null;
  return (
    <>
      <button className={`${primary ? "primary" : ""}${nextCls(v, nextId)}`} disabled={!!reason} title={reason ?? undefined} onClick={() => setConfirm(true)}>{label}</button>
      {confirm && <CreditConfirm v={v} title={title} initial={{ sheets: 0, scene1: 0, scene2: 0, clips: 0, edits: 0, wardrobes: 0, ...initial }} onClose={() => setConfirm(false)}
        onConfirm={(estimate) => run("claude", { stage: "art", niche, slug, mode, targets, confirmCredits: true, estimate, ...(message ? { message } : {}) })} />}
    </>
  );
}

/** Art: after the owner approves sheets, continue the same session into the scene paintings. */
export function ContinueArt({ v, niche, slug }: { v: any; niche: string; slug: string }) {
  const { run } = useLive();
  const [confirm, setConfirm] = useState(false);
  const approved = (v.art?.characters ?? []).filter((c: any) => c.approvedHere).map((c: any) => c.name);
  const hasSession = !!v.claude?.sessions?.art;
  if (!hasSession || !approved.length) return null;
  const msg = `Approved by the owner in Studio: the character sheets for ${approved.join(", ")}. Continue with the scene paintings, then stop at the review gate.`;
  return (
    <>
      <button onClick={() => setConfirm(true)}>Continue: paint the scenes (Claude)</button>
      {confirm && <CreditConfirm v={v} title="Paint scenes: confirm credits" onClose={() => setConfirm(false)} onConfirm={(estimate) => run("claude", { stage: "art", niche, slug, mode: "resume", message: msg, confirmCredits: true, estimate })} />}
    </>
  );
}

/**
 * ElevenLabs audio (owner, 2026-12-21; docs/prd-elevenlabs.md): Record the narration (one take of the whole narration)
 * or Make the music (two 70 s takes, each looped at the video's length). Like the art Generate buttons: the owner
 * confirms the ElevenLabs credits, then a Claude run uses the ElevenLabs MCP; Studio saves and checks the result.
 */
export function ElevenRun({ v, niche, slug, stage, label, primary = true, disabledReason }: {
  v: any; niche: string; slug: string; stage: "narration" | "music"; label: string; primary?: boolean; disabledReason?: string | null;
}) {
  const { run } = useLive();
  const [open, setOpen] = useState(false);
  const job = useClaudeJob(slug, stage);
  // narration: ElevenLabs-voice niches only; music: every niche (owner, 2026-12-23: the code-made score is retired)
  const e = v.eleven ?? {};
  if (stage === "narration" && !v.eleven) return null;
  const estimate: number = stage === "narration" ? e.narrationEstimate : (e.musicEstimate ?? v.music?.eleven?.estimate ?? 1050);
  const busy = job?.state === "running" || job?.state === "queued";
  const reason = v.claude?.enabled === false ? "Claude runs are off (Settings)" : busy ? "This run is going" : disabledReason ?? null;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row">
        <button className={`${primary ? "primary" : ""}${nextCls(v, stage === "narration" ? "record-narration" : "make-music")}`} disabled={!!reason} title={reason ?? undefined} onClick={() => setOpen(true)}>{label}</button>
        {disabledReason && <span className="small muted">{disabledReason}</span>}
      </div>
      {job && <ClaudeJobView j={job} />}
      {open && (
        <Modal title={`${label}: confirm ElevenLabs credits`} onClose={() => setOpen(false)}>
          <div className="col">
            <p className="small muted">{stage === "narration"
              ? `One take of the whole narration${e.voiceName ? ` in ${e.voiceName}` : ""} (${e.chars} characters). Studio checks every word against the script, sets it as this video's narration and measures the length. A take cannot be fixed afterwards: a changed word or name needs a new take.`
              : "Two 70-second instrumental takes from one prompt Claude writes from the script; each is looped at the video's exact length and listed on the Music card, where you pick one."}</p>
            <div className="callout gold">Estimate: <strong>about {estimate.toLocaleString()} ElevenLabs credits</strong>. Claude checks the account first and stops if it has fewer.</div>
            <div className="row">
              <button className="primary" onClick={() => { run("claude", { stage, niche, slug, mode: "start", confirmCredits: true, estimate }); setOpen(false); }}>Confirm and start</button>
              <button onClick={() => setOpen(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
