// Names in the narration, shown on the Script card as a non-blocking review line (v3.0, 2026-12-08: no names
// gate). After gate 1 Claude looks each name up on the web; Studio approves every name (owner, 2026-12-21: the web
// check's respelling, or as written when it has none) and records them. The owner can change any respelling by hand here, or add a name the scanner missed. Nothing waits.
// Owner, 2026-11-27: names the scanner missed can be added by hand, and no sample clips are made; the
// owner tests a name by hand (Change) only when it looks wrong.
import { useState } from "react";
import { media, post } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { JobInline } from "../../components/ui";
import { ClaudeRun } from "../../components/claude";

const DONE = ["approved", "as-written"];
const isDone = (n: any) => DONE.includes(n.entry?.status);
type Pick = { keep: true } | { say: string };

/** What the voice would say if approved now: the owner's own respelling, the web check's, else one saved as testing. */
function suggestion(n: any): Pick | null {
  if (n.mine) return { say: n.mine };
  if (n.web?.asWritten) return { keep: true };
  if (n.web?.say) return { say: n.web.say };
  if (n.entry?.status === "testing" && n.entry.say) return { say: n.entry.say };
  return null;
}
const describe = (s: Pick) => ("keep" in s ? "keep as written" : `“${s.say}”`);

function WebFinding({ w }: { w: any }) {
  return (
    <div className="callout small" style={{ marginBottom: 8 }}>
      <div className="row">
        <strong>From the web:</strong>
        <span>{w.asWritten ? "fine as written" : <>says “{w.say}”</>}</span>
        {w.ipa && <span className="mono muted">{w.ipa}</span>}
        {w.confidence && <span className={`badge ${w.confidence === "low" ? "needs" : "plain"}`}>{w.confidence} confidence</span>}
      </div>
      {w.note && <div className="muted" style={{ marginTop: 4 }}>{w.note}</div>}
      {Array.isArray(w.sources) && w.sources.length > 0 && (
        <div className="row" style={{ marginTop: 4, flexWrap: "wrap" }}>
          <span className="faint">Sources:</span>
          {w.sources.map((s: any, i: number) => <a key={i} href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a>)}
        </div>
      )}
    </div>
  );
}

function NameRow({ n, niche, slug, reload }: { n: any; niche: string; slug: string; reload: () => void }) {
  const { run, toast } = useLive();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState("");
  const [says, setSays] = useState("");
  const jobs = useJobsFor(slug).filter((j) => j.command.startsWith("pron-") && String(j.args?.word).toLowerCase() === n.word.toLowerCase());
  const status = n.entry?.status ?? "not checked";
  const done = isDone(n);
  const pick = suggestion(n);
  // what the line shows: the approved respelling once decided, else the suggestion waiting for approval
  const shown = status === "as-written" ? "as written" : done ? `“${n.entry.say}”` : pick ? ("keep" in pick ? "as written" : `“${pick.say}”`) : null;
  const pickDiffers = pick && done && ("keep" in pick ? status !== "as-written" : !(status === "approved" && n.entry.say === pick.say));
  const clips = [...n.clips].sort((a: any, b: any) => (a.version ?? 99) - (b.version ?? 99));
  const candidates: string[] = [...new Set([...(n.mine ? [n.mine] : []), ...(n.web?.say ? [n.web.say] : []), ...(n.tested ?? []), ...(n.entry?.say ? [n.entry.say] : [])])];
  const approve = (say: string) => run("pron-approve", { niche, slug, word: n.word, say });
  const keep = () => run("pron-keep", { niche, slug, word: n.word });
  const remove = async () => {
    try { await post(`/names/${niche}/${slug}`, { action: "remove", word: n.word }); toast(`${n.word} removed from the list`, "ok"); reload(); }
    catch (e: any) { toast(e.message, "err"); }
  };
  return (
    <div className="name-row">
      <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
        <strong style={{ fontSize: 15 }}>{n.word}</strong>
        {shown ? <span>says {shown}</span> : <span className="muted small">no respelling yet</span>}
        <span className={`badge ${done ? "ok" : "needs"}`}>{status}</span>
        {n.added && <span className="badge plain" title="You added this name by hand (the scanner missed it)">added by you</span>}
        {n.entry?.from && <span className="badge plain" title={`Checked in the ${n.entry.from} niche; pronunciations are shared by every niche. Approving another respelling here sets this niche's own.`}>from {n.entry.from}</span>}
        {n.entry?.differs?.length > 0 && <span className="badge needs" title={n.entry.differs.map((d: any) => `${d.niche}: ${d.status === "as-written" ? "as written" : d.say}`).join("; ")}>other niches differ</span>}
        {done && !n.added && n.web?.confidence === "high" && (n.web.asWritten ? status === "as-written" : n.entry?.say === n.web.say) &&
          <span className="badge plain" title="Studio approves the web check's suggestion by default; change it here or in the Library any time">from the web check</span>}
        <span className="right" />
        {!done && pick && ("keep" in pick
          ? <button className="primary" onClick={keep}>Approve (as written)</button>
          : <button className="primary" onClick={() => approve(pick.say)}>Approve</button>)}
        {!done && !pick && <button onClick={() => setOpen(true)}>Type a respelling</button>}
        <button className="ghost" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : "Change"}</button>
      </div>
      {/* a settled name keeps its finished job out of the way (it is in Jobs and the video's history) */}
      {jobs[0] && (!done || jobs[0].state !== "ok") && <div style={{ marginTop: 6 }}><JobInline id={jobs[0].id} /></div>}
      {open && (
        <div className="col" style={{ marginTop: 8 }}>
          {n.web && <WebFinding w={n.web} />}
          {pickDiffers && <div className="small muted">Suggested now: {describe(pick!)} (approved: {status === "as-written" ? "as written" : `“${n.entry.say}”`}).</div>}
          <div className="row" style={{ flexWrap: "wrap" }}>
            {candidates.map((s) => (
              <button key={s} disabled={n.entry?.say === s && status === "approved"} onClick={() => approve(s)}>Approve “{s}”</button>
            ))}
            <button disabled={status === "as-written"} onClick={keep}>Keep as written</button>
            {n.added && <button className="ghost" onClick={remove} title="Take this hand-added name off the list">Remove from list</button>}
          </div>
          <div className="row">
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Type a respelling, e.g. vaal-MEE-kee" style={{ flex: 1 }} aria-label={`Respelling for ${n.word}`}
              onKeyDown={(e) => { if (e.key === "Enter" && custom.trim()) approve(custom.trim()); }} />
            <button className="primary" disabled={!custom.trim()} onClick={() => approve(custom.trim())}>Approve this</button>
          </div>
          <span className="small faint">Hyphens split syllables, CAPITALS mark the stress. The script keeps the real spelling; only the voice uses the respelling.</span>
          <details>
            <summary className="small">Test how it sounds (optional)</summary>
            <div className="col" style={{ marginTop: 6 }}>
              <div className="row">
                <input value={says} onChange={(e) => setSays(e.target.value)} placeholder="RAA-vun, raa-VUH-naa" style={{ flex: 1 }} aria-label={`Respellings to test for ${n.word}`} />
                <button disabled={!says.trim()} onClick={() => run("pron-test", { niche, slug, word: n.word, says: says.split(",").map((s) => s.trim()).filter(Boolean) })}>Test</button>
              </div>
              <span className="small faint">Comma between options. Makes short clips here; nothing is saved until you approve.</span>
              {clips.map((c: any) => (
                <div key={c.file} className="row small">
                  <span style={{ width: 150 }}>{c.file === "compare.wav" ? <strong>Compare all</strong> : c.version === 0 ? "0 · as written" : `${c.version} · ${c.say}`}</span>
                  <audio controls preload="none" src={media(c.path, c.mtime)} />
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

/** Add a name the scanner missed, with an optional respelling (Add and approve saves it as approved). */
function AddName({ niche, slug, reload }: { niche: string; slug: string; reload: () => void }) {
  const { run, toast } = useLive();
  const [word, setWord] = useState("");
  const [say, setSay] = useState("");
  const [busy, setBusy] = useState(false);
  const add = async (andApprove: boolean) => {
    setBusy(true);
    try {
      const r = await post(`/names/${niche}/${slug}`, { action: "add", word: word.trim(), say: say.trim() || undefined });
      if (andApprove && say.trim()) await run("pron-approve", { niche, slug, word: r.word, say: say.trim() }, { quiet: true });
      toast(andApprove ? `${r.word} added and approved as “${say.trim()}”` : `${r.word} added`, "ok");
      setWord(""); setSay(""); reload();
    } catch (e: any) { toast(e.message, "err"); } finally { setBusy(false); }
  };
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row" style={{ flexWrap: "wrap" }}>
        <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Name as in the script, e.g. Valmiki" style={{ flex: "1 1 180px" }} aria-label="Name to add" />
        <input value={say} onChange={(e) => setSay(e.target.value)} placeholder="Respelling (optional), e.g. vaal-MEE-kee" style={{ flex: "1 1 220px" }} aria-label="Respelling for the added name"
          onKeyDown={(e) => { if (e.key === "Enter" && word.trim() && !busy) add(false); }} />
        <button disabled={!word.trim() || busy} onClick={() => add(false)}>Add</button>
        <button className="primary" disabled={!word.trim() || !say.trim() || busy} onClick={() => add(true)}>Add and approve</button>
      </div>
      <span className="small faint">For names the scanner missed (lower-case words, a name only at the start of sentences). It must appear in the narration. Without a respelling, type one in its row or run the web check.</span>
    </div>
  );
}

/** Approve every open name's suggestion at once, after the owner sees the list. */
function ApproveAll({ open, niche, slug }: { open: any[]; niche: string; slug: string }) {
  const { run, toast } = useLive();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const picks = open.map((n) => ({ n, s: suggestion(n) })).filter((x) => x.s) as { n: any; s: Pick }[];
  const without = open.filter((n) => !suggestion(n)).map((n) => n.word);
  const go = async () => {
    setBusy(true);
    let started = 0;
    for (const { n, s } of picks) {
      const id = "keep" in s
        ? await run("pron-keep", { niche, slug, word: n.word }, { quiet: true })
        : await run("pron-approve", { niche, slug, word: n.word, say: s.say }, { quiet: true });
      if (id) started++;
    }
    toast(`Approving ${started} name${started === 1 ? "" : "s"}`, "ok");
    setBusy(false); setConfirm(false);
  };
  return (
    <>
      <button className="primary" disabled={!picks.length || busy} onClick={() => setConfirm(true)}
        title={picks.length ? "" : "No suggestions yet: check the names on the web or type a respelling first"}>
        Approve all{picks.length ? ` (${picks.length})` : ""}
      </button>
      {confirm && (
        <div className="callout gold small" style={{ flexBasis: "100%" }}>
          <strong>Approve these pronunciations?</strong> The voice uses them from the next voice run.
          <ul className="md" style={{ margin: "6px 0" }}>{picks.map(({ n, s }) => <li key={n.word}>{n.word}: {describe(s)}</li>)}</ul>
          {without.length > 0 && <div className="muted">No suggestion yet, left open: {without.join(", ")}</div>}
          <div className="row" style={{ marginTop: 6 }}>
            <button className="primary" disabled={busy} onClick={go}>{busy ? "Approving…" : `Approve ${picks.length}`}</button>
            <button onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}

export function NamesSection({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload: () => void }) {
  const { run } = useLive();
  const jobs = useJobsFor(slug).filter((j) => j.command === "pron-scan");
  const open = v.names.filter((n: any) => !isDone(n));
  const webBlocked = !v.ok?.scriptOk ? "Approve the script first (gate 1); the names are looked up on the web then." : !open.length ? "Every name is set." : null;
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head" style={{ flexWrap: "wrap" }}>
          <h3>Names</h3><span className="badge plain">review line · nothing waits</span>
          <span className="small muted">{v.names.length - open.length} of {v.names.length} checked</span>
          <span className="right" />
          <ApproveAll open={open} niche={niche} slug={slug} />
          <button onClick={() => run("pron-scan", { niche, slug })}>Scan with pronounce.py</button>
        </div>
        {v.legacy ? <>
        {/* a video made before v3.0 keeps its names gate (owner, 2026-12-08: old videos keep their old rules) */}
        <p className="small muted">This video was made before v3.0: every name must end up <strong>approved</strong> or <strong>as-written</strong> before the storyboard plan (the names gate). When you approve the script, Claude looks up each unchecked name on the web and suggests a respelling with its sources. {v.nicheInfo?.namesAutoApprove === false
          ? <>In this niche <strong>every name waits for you</strong>.</>
          : <>Studio approves the <strong>high-confidence</strong> ones; medium and low ones wait for you.</>}{" "}
          If one reads wrong, use Change to type your own respelling (or test it).</p>
        {open.length > 0 && v.ok?.scriptOk && <div className="callout gold small">Names gate: {open.length} name{open.length === 1 ? "" : "s"} still to approve ({open.map((n: any) => n.word).join(", ")}). The storyboard plan waits for them.</div>}
        </> :
        <p className="small muted">A review line, not a gate: nothing waits on names. After you approve the script, Claude looks up each name
          on the web and Studio <strong>approves every name</strong>: its respelling, or as written when the check has none (in the video's history).
          If one sounds wrong, change it here or in Library &gt; Pronunciations (or test it).
          {open.length > 0 && v.ok?.scriptOk && <> Not set yet: {open.map((n: any) => n.word).join(", ")}.</>}</p>}
        {jobs[0] && <JobInline id={jobs[0].id} />}
        <details>
          <summary className="small">Add a name the scanner missed</summary>
          <AddName niche={niche} slug={slug} reload={reload} />
        </details>
        <hr />
        <ClaudeRun v={v} niche={niche} slug={slug} stage="names" chat={`/pronounce ${niche}`} disabledReason={webBlocked} />
      </div>
      {!v.names.length && <div className="panel"><div className="empty">No names found in the narration.</div></div>}
      {v.names.length > 0 && (
        <details className="panel names-list" open>
          <summary className="small">Review the {v.names.length} name{v.names.length === 1 ? "" : "s"} ({v.names.length - open.length} set{open.length ? `, ${open.length} said as written for now` : ""})</summary>
          {[...open, ...v.names.filter((n: any) => !open.includes(n))].map((n: any) => <NameRow key={n.word} n={n} niche={niche} slug={slug} reload={reload} />)}
        </details>
      )}
    </div>
  );
}
