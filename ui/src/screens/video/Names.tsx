// Names in the narration, shown on the Script card (owner, 2026-11-26): the web check's suggestion for
// each name (respelling, IPA, sources), test clips, and approval: high-confidence suggestions by default
// (Studio, after the web check), the rest by the owner (one by one or Approve all).
import { useState } from "react";
import { media } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { JobInline } from "../../components/ui";
import { ClaudeRun } from "../../components/claude";

const DONE = ["approved", "as-written"];
const isDone = (n: any) => DONE.includes(n.entry?.status);

/** What Approve all would save for a name: the web check's suggestion, else a respelling saved as testing. */
function suggestion(n: any): { keep: true } | { say: string } | null {
  if (n.web?.asWritten) return { keep: true };
  if (n.web?.say) return { say: n.web.say };
  if (n.entry?.status === "testing" && n.entry.say) return { say: n.entry.say };
  return null;
}
const describe = (s: { keep: true } | { say: string }) => ("keep" in s ? "keep as written" : `“${s.say}”`);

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

function NameRow({ n, niche, slug }: { n: any; niche: string; slug: string }) {
  const { run } = useLive();
  const [says, setSays] = useState("");
  const [custom, setCustom] = useState("");
  const jobs = useJobsFor(slug).filter((j) => j.command.startsWith("pron-") && String(j.args?.word).toLowerCase() === n.word.toLowerCase());
  const status = n.entry?.status ?? "not checked";
  const done = isDone(n);
  const clips = [...n.clips].sort((a: any, b: any) => (a.version ?? 99) - (b.version ?? 99));
  const candidates: string[] = [...new Set([...(n.web?.say ? [n.web.say] : []), ...(n.tested ?? []), ...(n.entry?.say ? [n.entry.say] : [])])];
  return (
    <div className="panel">
      <div className="panel-head">
        <h3 style={{ fontSize: 17 }}>{n.word}</h3>
        <span className={`badge ${done ? "ok" : "needs"}`}>{status}</span>
        {n.entry?.say && <span className="small muted">says “{n.entry.say}”</span>}
        {done && n.web?.confidence === "high" && (n.web.asWritten ? status === "as-written" : n.entry?.say === n.web.say) &&
          <span className="badge plain" title="Studio approves high-confidence web suggestions by default; change it here any time">from the web check</span>}
      </div>
      {n.web && <WebFinding w={n.web} />}
      <div className="grid2">
        <div className="col">
          <h4>Listen</h4>
          {!clips.length && <div className="empty">No test clips yet. Test a respelling (version 0 is the word as written).</div>}
          {clips.map((c: any) => (
            <div key={c.file} className="row small">
              <span style={{ width: 150 }}>{c.file === "compare.wav" ? <strong>Compare all</strong> : c.version === 0 ? "0 · as written" : `${c.version} · ${c.say}`}</span>
              <audio controls preload="none" src={media(c.path, c.mtime)} />
            </div>
          ))}
        </div>
        <div className="col">
          <h4>Test respellings</h4>
          <div className="row">
            <input value={says} onChange={(e) => setSays(e.target.value)} placeholder="RAA-vun, raa-VUH-naa" style={{ flex: 1 }} aria-label={`Respellings for ${n.word}`} />
            <button disabled={!says.trim()} onClick={() => { run("pron-test", { niche, slug, word: n.word, says: says.split(",").map((s) => s.trim()).filter(Boolean) }); }}>Test</button>
          </div>
          <span className="small faint">Comma between options. Hyphens split syllables, CAPITALS mark the stress. Clips play here; nothing is saved until you approve.</span>
          <h4 style={{ marginTop: 8 }}>Decide (you only)</h4>
          <div className="row">
            {candidates.map((s) => (
              <button key={s} className={n.entry?.say === s && status === "approved" ? "" : "primary"} disabled={n.entry?.say === s && status === "approved"} onClick={() => run("pron-approve", { niche, slug, word: n.word, say: s })}>Approve “{s}”</button>
            ))}
            <button disabled={status === "as-written"} onClick={() => run("pron-keep", { niche, slug, word: n.word })}>Keep as written</button>
          </div>
          <div className="row">
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="or type the respelling you heard" style={{ flex: 1 }} aria-label="Respelling to approve" />
            <button disabled={!custom.trim()} onClick={() => run("pron-approve", { niche, slug, word: n.word, say: custom.trim() })}>Approve this</button>
          </div>
          {jobs[0] && <JobInline id={jobs[0].id} />}
        </div>
      </div>
    </div>
  );
}

/** Approve every open name's suggestion at once, after the owner sees the list. */
function ApproveAll({ open, niche, slug }: { open: any[]; niche: string; slug: string }) {
  const { run, toast } = useLive();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const picks = open.map((n) => ({ n, s: suggestion(n) })).filter((x) => x.s) as { n: any; s: { keep: true } | { say: string } }[];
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
        title={picks.length ? "" : "No suggestions yet: check the names on the web or test respellings first"}>
        Approve all{picks.length ? ` (${picks.length})` : ""}
      </button>
      {confirm && (
        <div className="callout gold small" style={{ flexBasis: "100%" }}>
          <strong>Approve these pronunciations?</strong> Listen to the clips first; the voice uses them from the next voice run.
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

export function NamesSection({ v, niche, slug }: { v: any; niche: string; slug: string }) {
  const { run } = useLive();
  const jobs = useJobsFor(slug).filter((j) => j.command === "pron-scan");
  const open = v.names.filter((n: any) => !isDone(n));
  const webBlocked = !v.ok?.scriptOk ? "Approve the script first; the names are checked on the web then." : !open.length ? "Every name is checked." : null;
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head" style={{ flexWrap: "wrap" }}>
          <h3>Names in the narration</h3>
          <span className="small muted">{v.names.length - open.length} of {v.names.length} checked</span>
          <span className="right" />
          <ApproveAll open={open} niche={niche} slug={slug} />
          <button onClick={() => run("pron-scan", { niche, slug })}>Scan with pronounce.py</button>
        </div>
        <p className="small muted">Every name must end up <strong>approved</strong> or <strong>as-written</strong> before the voice step. When you approve the script, Claude looks up each unchecked name on the web and suggests a respelling with its sources and test clips. Studio then approves the <strong>high-confidence</strong> ones by default (two sources agree, or the word is fine as written); medium and low ones wait for you here. Any name can be changed later. The script keeps the real spelling; only the voice uses the respelling.</p>
        {jobs[0] && <JobInline id={jobs[0].id} />}
        <hr />
        <ClaudeRun v={v} niche={niche} slug={slug} stage="names" chat={`/pronounce ${niche}`} disabledReason={webBlocked} />
      </div>
      {!v.names.length && <div className="panel"><div className="empty">No names found in the narration.</div></div>}
      {[...open, ...v.names.filter((n: any) => !open.includes(n))].map((n: any) => <NameRow key={n.word} n={n} niche={niche} slug={slug} />)}
    </div>
  );
}
