import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { media, fmtTime } from "../api";
import { useData, useLive } from "../live";
import { FileEditor, Lightbox, Markdown } from "../components/ui";

const TABS = [
  { key: "characters", label: "Characters" }, { key: "niches", label: "Niches" }, { key: "music", label: "Music" },
  { key: "sources", label: "Sources" }, { key: "finalcut", label: "FinalCut index" }, { key: "pronunciations", label: "Pronunciations" }, { key: "tests", label: "Test renders" },
];

export default function Library() {
  const { tab = "characters" } = useParams();
  const nav = useNavigate();
  const { niche, archive, run } = useLive();
  const { data, error } = useData<any>(`/library/${niche}`);
  const [zoom, setZoom] = useState<string | null>(null);
  if (error) return <div className="callout err">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  return (
    <div>
      <h2>Library</h2>
      <div className="tabs" role="tablist">
        {TABS.filter((t) => t.key !== "tests" || archive).map((t) => <button key={t.key} role="tab" className={tab === t.key ? "on" : ""} onClick={() => nav(`/library/${t.key}`)}>{t.label}</button>)}
      </div>
      {tab === "characters" && (
        <div className="paintings" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {data.characters.map((c: any) => (
            <div key={c.name} className="painting">
              {c.preview && <img src={media(c.preview)} alt={c.name} style={{ aspectRatio: "16 / 9" }} onClick={() => setZoom(media(c.sheet ?? c.preview))} />}
              <div className="meta"><strong>{c.name}</strong><span className="muted">{c.status}</span><span className="mono faint">{c.sheet}</span>
                {c.wardrobe?.items?.length > 0 && (
                  <div className="col" style={{ gap: 4 }}>
                    <span className="small">Wardrobe: {c.wardrobe.items.length} items{c.wardrobe.file ? ` (${c.wardrobe.file})` : ""}</span>
                    <div className="row" style={{ flexWrap: "wrap", gap: 4 }}>
                      {c.wardrobe.items.map((it: any) => (
                        <img key={it.id} src={media(it.path, it.mtime)} alt={it.id} title={`${it.id}${it.description ? `: ${it.description}` : ""}`}
                          style={{ width: 44, height: 44, objectFit: "contain", background: "#d8d0c4", borderRadius: 4, cursor: "zoom-in" }} onClick={() => setZoom(media(it.path, it.mtime))} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "niches" && <Niches data={data} />}
      {tab === "music" && (
        <div className="col">
          <div className="panel">
            <h3>Niche tracks</h3>
            {data.music.map((m: any) => {
              const cfg = data.niches.find((n: any) => n.name === m.niche)?.music;
              return (
                <div key={m.path} className="row" style={{ marginBottom: 8 }}>
                  <span className="mono" style={{ width: 340 }}>{m.path}</span>
                  <audio controls preload="none" src={media(m.path)} />
                  {cfg?.file === m.path && <span className="small muted">niche default, volume {cfg.volume} · licence: {cfg.license}</span>}
                </div>
              );
            })}
          </div>
          <div className="panel">
            <h3>Video tunes</h3>
            <p className="small muted">Each video's own tune, made in code by make_theme.py (ours). They live in the video's assets folder, or in archive/renderer-assets/ once the video is archived.</p>
            {data.videoMusic.length === 0 && <div className="empty">No video has its own tune yet.</div>}
            {data.videoMusic.map((m: any) => (
              <div key={m.path} className="row" style={{ marginBottom: 8 }}>
                <span style={{ width: 340 }}><strong>{m.title}</strong><br /><span className="mono small faint">{m.file}</span></span>
                <audio controls preload="none" src={media(m.path, m.mtime)} />
                <span className="small muted">
                  {m.used ? <span className="badge ok">used in the video</span> : "other take"}
                  {m.archived && " · archived"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === "finalcut" && (
        <div className="panel">
          {data.finalCut.index ? (
            <table className="t">
              <thead><tr>{data.finalCut.index.headers.map((h: string) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{data.finalCut.index.rows.map((r: string[], i: number) => <tr key={i}>{r.map((c, k) => <td key={k}><Markdown text={c} /></td>)}</tr>)}</tbody>
            </table>
          ) : <div className="empty">No index table in FinalCut/README.md.</div>}
          <hr />
          {data.finalCut.folders.map((f: any) => (
            <div key={f.folder} className="small"><code>{f.folder}</code> · {f.meta.title} · {f.versions.map((v: any) => v.file).join(", ") || "no final yet"}</div>
          ))}
        </div>
      )}
      {tab === "pronunciations" && (
        <div className="panel">
          <p className="small muted">niches/{niche}/pronunciations.json. Changed only through pronounce.py (Names card of a video).</p>
          <table className="t">
            <thead><tr><th>Word</th><th>Says</th><th>Status</th></tr></thead>
            <tbody>{Object.entries(data.pronunciations).sort(([a], [b]) => a.localeCompare(b)).map(([w, e]: [string, any]) => (
              <tr key={w}><td>{w}</td><td className="mono">{e.say ?? ""}</td><td><span className={`badge ${e.status === "testing" ? "needs" : "ok"}`}>{e.status}</span></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {tab === "sources" && (
        <div className="col">
          <div className="panel" style={{ overflowX: "auto" }}>
            <p className="small muted">Public-domain primary texts on this PC, searched by the lore research before the web (<code>scripts/sources/search.mjs</code>, <code>show.mjs</code>); quotes from them are checked word for word. Catalog: <code>sources/catalog.json</code>.</p>
            <table className="t">
              <thead><tr><th>Work</th><th>Translation</th><th>Myth</th><th>References</th><th>Passages</th><th>Downloaded</th><th>Rights</th></tr></thead>
              <tbody>{data.sources.works.map((w: any) => (
                <tr key={w.id}>
                  <td><strong>{w.author}</strong>, <em>{w.work}</em><div className="mono small faint">{w.id}</div></td>
                  <td className="small">{w.translator} ({w.year})<div><a href={w.link} target="_blank" rel="noreferrer">read online ↗</a></div></td>
                  <td className="small">{w.myth}</td>
                  <td className="small" style={{ maxWidth: 220 }}>{w.refs}</td>
                  <td className="small nowrap">{w.meta ? <>{w.meta.passages.toLocaleString()}<div className="faint">{w.meta.firstRef} – {w.meta.lastRef}</div></> : "–"}</td>
                  <td className="small nowrap">{w.meta ? fmtTime(w.meta.downloaded) : <button className="small primary" onClick={() => run("sources-fetch", { id: w.id })}>Download</button>}</td>
                  <td className="small faint" style={{ maxWidth: 260 }}>{w.rights}{w.meta?.licence ? <div>File: {w.meta.licence}</div> : null}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {data.sources.next?.length > 0 && (
            <div className="panel">
              <h3>Next to add</h3>
              <ul className="md">{data.sources.next.map((x: string) => <li key={x} className="small">{x}</li>)}</ul>
            </div>
          )}
        </div>
      )}
      {tab === "tests" && (
        <div className="paintings" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {data.testRenders.map((t: any) => (
            <div key={t.path} className="painting"><video controls preload="none" src={media(t.path, t.mtime)} style={{ width: "100%", background: "#000" }} /><div className="meta mono">{t.path.split("/").pop()}<span className="faint">{fmtTime(new Date(t.mtime).toISOString())}</span></div></div>
          ))}
        </div>
      )}
      {zoom && <Lightbox src={zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

function Niches({ data }: { data: any }) {
  const [open, setOpen] = useState<string | null>(null);
  const [edit, setEdit] = useState(false);
  const { data: file } = useData<{ path: string; text: string }>(open ? `/file?path=${encodeURIComponent(open)}` : null);
  return (
    <div className="grid2" style={{ gridTemplateColumns: "280px 1fr" }}>
      <div className="panel">
        {data.niches.map((n: any) => (
          <div key={n.name} style={{ marginBottom: 12 }}>
            <div className="row"><span className="dot" style={{ background: n.color }} /><strong>{n.name}</strong>{n.error && <span className="badge fail">config error</span>}</div>
            {n.files.map((f: string) => (
              <div key={f}><button className={`small ghost ${open === f ? "primary" : ""}`} onClick={() => { setOpen(f); setEdit(false); }}>{f.split("/").pop()}</button></div>
            ))}
          </div>
        ))}
      </div>
      <div className="panel">
        {!open && <div className="empty">Pick a file. config.json is checked against the schema and check-niche before it is saved; a failing save is refused.</div>}
        {open && file && file.path === open && (
          <div className="col">
            <div className="row"><code>{open}</code>{!edit && <button className="right" onClick={() => setEdit(true)}>Edit</button>}</div>
            {edit ? <FileEditor key={open} path={open} initial={file.text} rows={30} onCancel={() => setEdit(false)} onSaved={() => setEdit(false)} />
              : open.endsWith(".md") ? <Markdown text={file.text} /> : <pre>{file.text}</pre>}
          </div>
        )}
      </div>
    </div>
  );
}
