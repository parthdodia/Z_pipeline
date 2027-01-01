import { FixBox, useStartFix } from "../../components/fix";
import { ForceApprove } from "../../components/force";
import { useState } from "react";
import { put, fmtSec } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { CheckLines, JobInline, nextCls } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";
import { NamesSection } from "./Names";
import { HookTypeWarning } from "../../components/runResults";
import { ScriptTabLegacy } from "./ScriptLegacy";

const SECTIONS: { key: string; label: string; raw: (s: any) => string }[] = [
  { key: "title", label: "Title", raw: (s) => s.title },
  { key: "titles", label: "Titles", raw: (s) => s.raw.titles },
  { key: "narration", label: "Narration", raw: (s) => s.raw.narration },
  { key: "quote", label: "Quote", raw: (s) => s.raw.quote },
  { key: "sources", label: "Sources", raw: (s) => s.raw.sources },
  { key: "notes", label: "Notes", raw: (s) => s.raw.notes },
];

// the 10 beats and what each does (niches/<niche>/script-guide.md section 3)
const BEAT_ROLES = ["Hook", "Place", "Rule", "Stakes", "First reversal", "Evidence", "Quote / second reversal", "Consequence", "You", "Last line"];

function SectionEditor({ path, section, initial, onDone }: { path: string; section: string; initial: string; onDone: () => void }) {
  const { toast } = useLive();
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <div className="col">
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={section === "title" || section === "quote" ? 2 : section === "narration" ? 22 : 8} />
      <div className="row">
        <button className="primary" disabled={busy || text === initial} onClick={async () => {
          setBusy(true);
          try {
            const r = await put("/file", { path, section, body: text });
            toast(r.backToDraft ? "Saved. The script went back to draft; later stages are out of date." : `Saved ${section}`, r.backToDraft ? "info" : "ok");
            onDone();
          } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
        }}>Save {section}</button>
        <button onClick={onDone}>Cancel</button>
        <span className="small faint">Checks run after saving. Editing the beats, the quote or the sources of an approved script sends it back to draft. Narration: one paragraph per beat (story format: per scene), a blank line between them.</span>
      </div>
    </div>
  );
}

/**
 * The beats view (v3.0): the narration as its 10 blank-line paragraphs, each with its role and word count. A beat
 * over the sentence limit or a count other than the niche's beats is flagged here; check-script decides.
 */
function Beats({ s }: { s: any }) {
  const story = s.format?.style === "story";
  const want = story ? (s.format?.maxPaintings ?? s.format?.beats ?? 10) : (s.format?.beats ?? 10);
  const maxW = s.format?.maxSentenceWords ?? 22;
  const beats: { n: number; text: string; words: number }[] = s.beats ?? [];
  return (
    <div className="col" style={{ gap: 4 }}>
      {story
        ? beats.length > want && <div className="callout stale small">{beats.length} paragraphs, more than {want}: each paragraph is one scene and one painting.</div>
        : beats.length !== want && <div className="callout stale small">{beats.length} beat{beats.length === 1 ? "" : "s"}, not {want}: one beat per paragraph, a blank line between beats.</div>}
      {beats.map((b) => {
        const long = b.text.split(/(?<=[.!?…])\s+/).some((x) => x.split(/\s+/).filter(Boolean).length > maxW);
        return (
          <div key={b.n} className="row" style={{ gap: 8, alignItems: "baseline", padding: "4px 6px", borderRadius: 4, background: b.n === 1 || b.n === beats.length ? "var(--gold-soft)" : "var(--panel-2)" }}>
            <strong className="small" style={{ minWidth: 18, textAlign: "right" }}>{b.n}</strong>
            <span className="badge plain" style={{ minWidth: 96, justifyContent: "center" }}>{story ? (b.n === 1 ? "Hook" : b.n === beats.length ? "Ending" : `Scene ${b.n}`) : BEAT_ROLES[b.n - 1] ?? "extra"}</span>
            <span style={{ flex: 1 }}>{b.text}</span>
            <span className={`small ${long ? "" : "faint"}`} style={long ? { color: "var(--err)" } : undefined} title={long ? `a sentence over ${maxW} words` : undefined}>{b.words}w</span>
          </div>
        );
      })}
    </div>
  );
}

/** Videos made before v3.0 keep their old Script card (hook and ending options); new videos get the 10 beats. */
export function ScriptTab(props: TabProps) {
  return props.v.legacy ? <ScriptTabLegacy {...props} /> : <ScriptTabV3 {...props} />;
}

function ScriptTabV3({ v, reload, niche, slug }: TabProps) {
  const { run } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const [editing, setEditing] = useState<string | null>(null);
  const jobs = useJobsFor(slug);
  const s = v.script;
  const draftBlocked = !v.idea ? "No idea file" : !v.dossier && !v.script ? "Write the fact sheet first (Fact sheet card)" : null;
  if (!s) return <div className="col"><div className="panel"><div className="empty">No script yet.</div>{v.dossier && <p className="small muted" style={{ marginTop: 8 }}>The script is written only from the fact sheet; its Sources lines cite the fact sheet's [S#] ids.</p>}</div><div className="panel"><ClaudeRun v={v} niche={niche} slug={slug} stage="draft" chat={`/draft ${niche} ideas/${niche}/${slug}.md`} disabledReason={draftBlocked} /></div></div>;
  const stage = v.stages.find((x: any) => x.key === "script");
  const lastCheck = jobs.find((j) => j.command === "check-script");
  const savedCheck = v.lastRuns["check-script"];
  const startFix = useStartFix(niche, slug);
  // the latest check's errors, for "Fix these failures" (a fix run on the script; it goes back to gate 1)
  const checkErrors: string[] = (lastCheck?.results ?? savedCheck?.results)?.error ?? [];
  const lim = v.nicheInfo.limits;
  const tooLong = lim && (s.estimateSec > lim.maxSec || s.estimateSec < lim.minSec);
  const editBtn = (k: string) => editing !== k && <button className="small right" onClick={() => setEditing(k)}>Edit</button>;
  const ed = (k: string) => editing === k && <SectionEditor path={s.path} section={k} initial={SECTIONS.find((x) => x.key === k)!.raw(s)} onDone={() => { setEditing(null); reload(); }} />;
  return (
    <div className="col">
    {v.facts?.run && <div className="row small" style={{ gap: 6 }}>
      <span className="badge plain">Video {v.facts.run} of the run</span>
      {[v.facts.epic, v.facts.hookType && `${v.facts.hookType} hook`, v.facts.sendMode && (v.facts.sendMode === "spoken" ? "send line spoken" : "send line in the caption only"), v.facts.sendTo && `for ${v.facts.sendTo}`].filter(Boolean).map((x: string) => <span key={x} className="badge plain">{x}</span>)}
    </div>}
    {v.facts?.hookType && !v.status?.uploaded && <HookTypeWarning type={v.facts.hookType} />}
    {v.dossier?.factSheet && <FactFlags text={v.dossier.text ?? ""} />}
    <div className="grid2" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Title</h3>{editBtn("title")}</div>
          {ed("title") || <div style={{ fontSize: 17 }}>{s.title}</div>}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Titles</h3><span className="small muted">three options for the kit</span>{editBtn("titles")}</div>
          {ed("titles") || (s.titles?.length
            ? <ul className="md">{s.titles.map((t: { kind: string; text: string }, i: number) => <li key={i} className="small">{t.kind && <span className="badge plain">{t.kind}</span>} {t.text}</li>)}</ul>
            : <div className="empty">none</div>)}
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>{s.format?.style === "story" ? "Story" : "Beats"}</h3>
            <span className="small muted">{s.words} words{s.format?.wordsMin ? ` (${s.format.wordsMin}-${s.format.wordsMax})` : ""} · ~{fmtSec(s.estimateSec)}{s.bookendSec ? ` incl. ${s.bookendSec.toFixed(1)} s intro/outro` : ""}{lim ? ` · limit ${lim.minSec}-${lim.maxSec} s` : ""}</span>
            {tooLong && <span className="badge fail">outside the limit</span>}
            {editBtn("narration")}
          </div>
          {ed("narration") || <Beats s={s} />}
          {!editing && s.hooks?.length > 0 && (
            <details style={{ marginTop: 8 }}><summary className="small faint">Older format: {s.hooks.length} hook options (kept as written)</summary>
              <ol className="small">{s.hooks.map((h: string, i: number) => <li key={i}>{h}{i + 1 === s.chosen ? " (chosen)" : ""}</li>)}</ol>
            </details>
          )}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Quote</h3><span className="small muted">{s.format?.style === "story" ? "optional: a line quoted in the story, word for word from the fact sheet" : "the one direct quote, word for word from the fact sheet"}</span>{editBtn("quote")}</div>
          {ed("quote") || (s.quote ? <div className="callout gold">{s.quote}</div> : <div className="empty">none (or no-quote-survives)</div>)}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Sources</h3>{editBtn("sources")}</div>
          {ed("sources") || (s.sources.length ? <ul className="md">{s.sources.map((x: string, i: number) => <li key={i} className="small">{x}</li>)}</ul> : <div className="empty">none</div>)}
          {v.dossier && !editing && <p className="small faint">[S#] refers to the fact sheet's sources (Fact sheet card).</p>}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Notes</h3>{editBtn("notes")}</div>
          {ed("notes") || (s.raw.notes ? <pre className="small">{s.raw.notes}</pre> : <div className="empty">none</div>)}
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Gate 1: Script</h3><span className={`badge ${s.status === "approved" ? "ok" : "needs"}`}>Status: {s.status || "?"}</span></div>
          <p className="small muted">{stage.detail}</p>
          <div className="row">
            <button onClick={() => run("check-script", { niche, slug })}>Run checks</button>
            {stage.state === "done"
              ? <button disabled={!!busy} onClick={() => call("script", { action: "clear" }, "Script back to draft")}>Back to draft</button>
              : <button className={`primary${nextCls(v, "approve-script")}`} disabled={!!busy} onClick={() => call("script", { action: "approve" }, "Script approved")}>{busy ? "Checking…" : "Approve script"}</button>}
            {stage.state !== "done" && <ForceApprove gate="script" what="the script" call={call} busy={busy}
              extra="It skips check-script's errors, and lets this video run past its length caps (art, voice and render stop refusing it for length)." />}
          </div>
          <p className="small faint" style={{ marginTop: 8 }}>"This story, in this order, is right." Approve runs check-script first and refuses on errors. Then, without asking: Claude looks up the names on the web (Studio approves every name: the web check's respelling, or as written; change any in Library &gt; Pronunciations) and builds the storyboard plan. The next gate is the scenes.</p>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Checks</h3></div>
          {lastCheck ? <JobInline id={lastCheck.id} /> : savedCheck ? <CheckLines results={savedCheck.results} /> : <div className="empty">Not run from Studio yet.</div>}
          {checkErrors.length > 0 && (
            <div className="row" style={{ marginTop: 8 }}>
              <button className="primary" disabled={v.claude?.enabled === false} onClick={() => startFix("script", { message: `Fix these check-script failures, changing as little as possible:\n${checkErrors.map((e) => `- ${e}`).join("\n")}` })}>Fix these failures (Claude)</button>
              <span className="small faint">Claude changes only what the checks flag, from the fact sheet; the script comes back to you at gate 1.</span>
            </div>
          )}
        </div>
        <div className="panel">
          <FixBox v={v} niche={niche} slug={slug} area="script" reload={reload}
            hint="Claude fixes the script from the fact sheet (no new facts) and runs the checks; it comes back to you at gate 1. Undo puts the old script back."
            placeholder="e.g. Paragraph 4 says 'night' but the fact sheet says dawn; the send line repeats the hook." />
        </div>
        <div className="panel">
          <RequestChanges v={v} niche={niche} slug={slug} stage="draft" placeholder="e.g. Make the hook sharper; beat 6 needs the evidence line from [S2]; the last line should answer the hook." />
          <hr />
          <ClaudeRun v={v} niche={niche} slug={slug} stage="draft" label="Redraft script" chat={`/draft ${niche} ideas/${niche}/${slug}.md`} disabledReason={draftBlocked} />
        </div>
      </div>
    </div>
    <NamesSection v={v} niche={niche} slug={slug} reload={reload} />
    </div>
  );
}

/**
 * What in the fact sheet needs a human eye, shown at gate 1 (owner, 2026-12-21: the owner reads the script, not the
 * fact sheet): anything that is not plainly attested, a missing quote, and what the text never says (design choices).
 */
function factFlagsOf(text: string) {
  const sections: Record<string, string[]> = {};
  let cur = "";
  for (const line of text.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.*)$/);
    if (h) { cur = h[1].trim().toLowerCase(); sections[cur] = []; continue; }
    if (cur && line.trim()) sections[cur].push(line.trim());
  }
  const bullets = (k: string) => (sections[k] ?? []).filter((l) => /^[-*]\s|^\d+\.\s/.test(l)).map((l) => l.replace(/^[-*]\s+|^\d+\.\s+/, ""));
  const doubt = /disput|disagree|differ|uncertain|unclear|not checked|later (telling|tradition|addition)|folk|reconstruct|interpol|varies|conflict/i;
  const survive = bullets("what survives vs reconstruction");
  // "None: ..." lines say what was left out (no reconstruction used): a note, not a doubt
  const leftOut = survive.filter((l) => /^none\b/i.test(l));
  const notPlain = survive.filter((l) => !/^none\b/i.test(l) && (!/^attested\b/i.test(l) || doubt.test(l)));
  const elsewhere = Object.entries(sections).filter(([k]) => k !== "what survives vs reconstruction" && k !== "sources")
    .flatMap(([, ls]) => ls).filter((l) => /\b(disput|disagree|conflict|flag)/i.test(l));
  const quoteText = (sections["the quote"] ?? []).join(" ");
  const noQuote = /no quotable line/i.test(quoteText) || (!quoteText && "the quote" in sections);
  const unstated = bullets("characters").map((l) => {
    const m = l.match(/^([^:]+):.*?not stated:\s*(.+)$/i);
    return m ? { who: m[1].replace(/\*\*/g, "").trim(), what: m[2].trim() } : null;
  }).filter(Boolean) as { who: string; what: string }[];
  return { notPlain: [...new Set([...notPlain, ...elsewhere])], noQuote, unstated, leftOut };
}

function FactFlags({ text }: { text: string }) {
  const f = factFlagsOf(text);
  const n = f.notPlain.length + (f.noQuote ? 1 : 0);
  return (
    <div className={`callout small ${n ? "stale" : ""}`}>
      <div className="row" style={{ gap: 8 }}>
        <b>From the fact sheet:</b>
        <span>{n ? `${n} point${n === 1 ? "" : "s"} to weigh before you approve` : "every story point is attested in the sources; nothing disputed or reconstructed"}</span>
      </div>
      {f.notPlain.length > 0 && <ul className="md" style={{ margin: "4px 0" }}>{f.notPlain.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      {f.noQuote && <div>No quotable line survives in any source: the script has no quote.</div>}
      {f.leftOut.length > 0 && <div className="faint" style={{ marginTop: 4 }}>{f.leftOut.map((l, i) => <div key={i}>Left out: {l.replace(/^none:\s*/i, "")}</div>)}</div>}
      {f.unstated.length > 0 && (
        <details style={{ marginTop: 4 }}>
          <summary className="faint">The text never says ({f.unstated.length}): the art fills these as design choices</summary>
          <ul className="md" style={{ margin: "4px 0" }}>{f.unstated.map((u, i) => <li key={i}><b>{u.who}</b>: {u.what}</li>)}</ul>
        </details>
      )}
    </div>
  );
}
