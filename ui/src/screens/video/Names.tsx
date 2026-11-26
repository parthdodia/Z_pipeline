import { useState } from "react";
import { media } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { JobInline } from "../../components/ui";
import type { TabProps } from "../Video";

function NameRow({ n, niche, slug }: { n: any; niche: string; slug: string }) {
  const { run } = useLive();
  const [says, setSays] = useState("");
  const [custom, setCustom] = useState("");
  const jobs = useJobsFor(slug).filter((j) => j.command.startsWith("pron-") && String(j.args?.word).toLowerCase() === n.word.toLowerCase());
  const status = n.entry?.status ?? "not checked";
  const done = status === "approved" || status === "as-written";
  const clips = [...n.clips].sort((a: any, b: any) => (a.version ?? 99) - (b.version ?? 99));
  const candidates: string[] = [...new Set([...(n.tested ?? []), ...(n.entry?.say ? [n.entry.say] : [])])];
  return (
    <div className="panel">
      <div className="panel-head">
        <h3 style={{ fontSize: 17 }}>{n.word}</h3>
        <span className={`badge ${done ? "ok" : "needs"}`}>{status}</span>
        {n.entry?.say && <span className="small muted">says “{n.entry.say}”</span>}
      </div>
      <div className="grid2">
        <div className="col">
          <h4>Listen</h4>
          {!clips.length && <div className="empty">No test clips yet. Test a respelling below (version 0 is the word as written).</div>}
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

export function NamesTab({ v, niche, slug }: TabProps) {
  const { run } = useLive();
  const jobs = useJobsFor(slug).filter((j) => j.command === "pron-scan");
  if (!v.script) return <div className="panel"><div className="empty">No script yet.</div></div>;
  const open = v.names.filter((n: any) => !["approved", "as-written"].includes(n.entry?.status));
  return (
    <div className="col">
      <div className="panel">
        <div className="panel-head">
          <h3>Names in the narration</h3>
          <span className="small muted">{v.names.length - open.length} of {v.names.length} checked</span>
          <button className="right" onClick={() => run("pron-scan", { niche, slug })}>Scan with pronounce.py</button>
        </div>
        <p className="small muted">Every name must end up <strong>approved</strong> or <strong>as-written</strong> before the voice step. The script keeps the real spelling; only the voice uses the respelling.</p>
        {jobs[0] && <JobInline id={jobs[0].id} />}
      </div>
      {[...open, ...v.names.filter((n: any) => !open.includes(n))].map((n: any) => <NameRow key={n.word} n={n} niche={niche} slug={slug} />)}
    </div>
  );
}
