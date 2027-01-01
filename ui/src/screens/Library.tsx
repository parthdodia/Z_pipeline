import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { media, small, fmtTime, post } from "../api";
import { useData, useLive } from "../live";
import { FileEditor, JobInline, Lightbox, Markdown, type Zoom } from "../components/ui";

/** The newest job of a command family for one niche (and word), e.g. a pronunciation test or a series tune. */
function useNicheJob(match: (j: any) => boolean) {
  const { jobs } = useLive();
  return Object.values(jobs).filter(match).sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
}

/**
 * One pronunciation in Library > Pronunciations (owner, 2026-11-28): Edit tests a respelling in the niche's
 * voice and approves it (or keeps the word as written); Delete removes the word (two clicks).
 */
/** Library > Pronunciations: approve every word still "testing" as its saved respelling, after a look at the list (owner, 2026-12-07). */
function PronApproveAll({ niche, entries }: { niche: string; entries: Record<string, any> }) {
  const { run, toast } = useLive();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const picks = Object.entries(entries).filter(([, e]) => e.status === "testing" && e.say).sort(([a], [b]) => a.localeCompare(b));
  const go = async () => {
    setBusy(true);
    let n = 0;
    for (const [word, e] of picks) if (await run("pron-approve", { niche, word, say: e.say }, { quiet: true })) n++;
    toast(`Approving ${n} pronunciation${n === 1 ? "" : "s"}`, "ok");
    setBusy(false); setAsk(false);
  };
  return (
    <div className="row" style={{ flexWrap: "wrap", marginBottom: 8 }}>
      <button className="primary" disabled={!picks.length || busy} onClick={() => setAsk(true)}
        title={picks.length ? "" : "Nothing waiting: every word is approved or kept as written"}>Approve all{picks.length ? ` (${picks.length})` : ""}</button>
      {ask && (
        <div className="callout gold small" style={{ flexBasis: "100%" }}>
          <strong>Approve these pronunciations?</strong> The voice uses them from the next voice run.
          <ul className="md" style={{ margin: "6px 0" }}>{picks.map(([w, e]) => <li key={w}>{w}: “{e.say}”</li>)}</ul>
          <div className="row">
            <button className="primary" disabled={busy} onClick={go}>{busy ? "Approving…" : `Approve ${picks.length}`}</button>
            <button onClick={() => setAsk(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

function PronRow({ niche, word, entry, clips, shared = false }: { niche: string; word: string; entry: any; clips: any[]; shared?: boolean }) {
  const { run } = useLive();
  const [open, setOpen] = useState(false);
  const [say, setSay] = useState<string>(entry.say ?? "");
  const [ask, setAsk] = useState(false);
  const job = useNicheJob((j) => j.command?.startsWith("pron-") && j.args?.niche === niche && String(j.args?.word).toLowerCase() === word.toLowerCase());
  const sorted = [...clips].sort((a, b) => (a.version ?? 99) - (b.version ?? 99));
  const badge = entry.status === "testing" ? "needs" : "ok";
  return (
    <>
      <tr>
        <td><strong>{word}</strong></td>
        <td className="mono">{entry.status === "as-written" ? <span className="muted">as written</span> : entry.say ?? ""}</td>
        <td><span className={`badge ${badge}`}>{entry.status}</span>
          {entry.from && <span className="badge plain" style={{ marginLeft: 4 }}>from {entry.from}</span>}
          {entry.differs?.length > 0 && <span className="badge needs" style={{ marginLeft: 4 }} title={entry.differs.map((d: any) => `${d.niche}: ${d.status === "as-written" ? "as written" : d.say}`).join("; ")}>
            older formats differ</span>}</td>
        <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
          <button className="small" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : "Edit"}</button>{" "}
          {shared ? null : !ask
            ? <button className="small ghost" onClick={() => setAsk(true)}>Delete</button>
            : <><span className="small muted">Delete {word}?</span> <button className="small danger" onClick={() => { run("pron-remove", { niche, word }); setAsk(false); }}>Yes</button> <button className="small" onClick={() => setAsk(false)}>No</button></>}
        </td>
      </tr>
      {(open || (job && (job.state === "running" || job.state === "queued"))) && (
        <tr>
          <td colSpan={4}>
            <div className="col" style={{ gap: 6 }}>
              {open && (
                <div className="row" style={{ flexWrap: "wrap" }}>
                  <input value={say} onChange={(e) => setSay(e.target.value)} placeholder="e.g. vaal-MEE-kee" style={{ width: 240 }} aria-label={`Respelling for ${word}`} />
                  <button disabled={!say.trim()} onClick={() => run("pron-test", { niche, word, says: [say.trim()] })}>Test</button>
                  <button className="primary" disabled={!say.trim()} onClick={() => run("pron-approve", { niche, word, say: say.trim() })}>Approve this</button>
                  <button disabled={entry.status === "as-written"} onClick={() => run("pron-keep", { niche, word })}>Keep as written</button>
                  <span className="small faint">Hyphens split syllables, CAPITALS mark the stress. Test plays 0 = as written, then yours, in the niche's voice.</span>
                </div>
              )}
              {job && <JobInline id={job.id} />}
              {open && sorted.map((c) => (
                <div key={c.file} className="row small">
                  <span style={{ width: 160 }}>{c.file === "compare.wav" ? <strong>Compare all</strong> : c.version === 0 ? "0 · as written" : `${c.version} · ${c.say}`}</span>
                  <audio controls preload="none" src={media(c.path, c.mtime)} />
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/**
 * The niche's one series tune (owner, 2026-11-28): every video plays it unless it has a tune of its own.
 * Listen to the options, pick one, or generate a new one in a chosen raga.
 */
function SeriesTune({ niche, s }: { niche: string; s: any }) {
  const { run, toast } = useLive();
  const modes = Object.entries(s.modes ?? {}) as [string, string][];
  const [mode, setMode] = useState(modes[0]?.[0] ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const job = useNicheJob((j) => j.command === "series-tune" && j.args?.niche === niche);
  const running = job && (job.state === "running" || job.state === "queued");
  const use = async (file: string) => {
    setBusy(file);
    try { await post(`/music/${niche}/series`, { file }); toast("Series tune set; the next Voice run uses it", "ok"); }
    catch (e: any) { toast(e.message, "err"); } finally { setBusy(null); }
  };
  return (
    <div className="panel">
      <div className="panel-head"><h3>Series tune: {niche}</h3><span className="small muted">{s.label} style · {s.perVideo ? "videos can also get their own tune" : "every video plays this tune (no automatic tune per video)"}</span></div>
      <p className="small muted">One tune for the whole series, composed in code (ours). Each option is 80 s, longer than any video. "Use as series tune" makes it the niche's music; a video picks it up at its next Voice run (a video that has its own tune keeps it; reset it on its Music card).</p>
      {s.tracks.length === 0 && <div className="empty">No tunes yet: generate one below.</div>}
      {s.tracks.map((t: any) => (
        <div key={t.path} className="row" style={{ marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{ width: 300 }}><strong>{t.mode ? (s.modes?.[t.mode] ?? t.mode) : t.file}</strong><br /><span className="small faint">{[t.niche !== niche && `from ${t.niche}`, t.niche !== niche && t.style && `${t.style} style`, t.key && `${t.key}`, t.bpm && `${t.bpm} bpm`, t.seed && `variation ${t.seed}`, !t.licensed && "no licence note: can't be used"].filter(Boolean).join(" · ")}</span></span>
          <audio controls preload="none" src={media(t.path, t.mtime)} />
          {s.current === t.path
            ? <span className="badge ok">series tune</span>
            : <button className="small" disabled={!!busy} onClick={() => use(t.path)}>{busy === t.path ? "Saving…" : "Use as series tune"}</button>}
        </div>
      ))}
      <hr />
      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="field" style={{ minWidth: 260 }}>Raga
          <select value={mode} onChange={(e) => setMode(e.target.value)} disabled={!!running}>
            {modes.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
        <button className="primary" disabled={!mode || !!running} onClick={() => run("series-tune", { niche, mode, seed: 1 + Math.floor(Math.random() * 9999) })}>{running ? "Composing…" : "Generate a new tune"}</button>
        <span className="small faint">Each new tune is a new variation in that raga (about half a minute to make). Nothing is replaced.</span>
      </div>
      {job && <div style={{ marginTop: 6 }}><JobInline id={job.id} /></div>}
    </div>
  );
}

const WARDROBE_FOLDERS = ["clothing", "armour", "weapons", "jewellery", "headwear", "footwear", "props", "tack"];
/** The shared wardrobe library (owner, 2026-12-17): items by mythology and folder; a plan names one as "<mythology>/<id>". */
function WardrobeLibrary({ data, setZoom }: { data: any; setZoom: (z: Zoom) => void }) {
  const libs: any[] = data.wardrobes ?? [];
  const [myth, setMyth] = useState<string>(libs[0]?.mythology ?? "");
  const [q, setQ] = useState("");
  if (!libs.length) return <div className="empty">No wardrobe library yet (art/wardrobes/).</div>;
  const lib = libs.find((l) => l.mythology === myth) ?? libs[0];
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = lib.items.filter((it: any) => words.every((w) => `${it.id} ${it.folder} ${it.outfit ?? ""} ${it.description}`.toLowerCase().includes(w)));
  return (
    <div className="col">
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {libs.map((l) => <button key={l.mythology} className={`small ${l.mythology === lib.mythology ? "primary" : ""}`} onClick={() => setMyth(l.mythology)}>{l.mythology} ({l.items.length})</button>)}
        <input placeholder="search (kilt, gold, bow…)" value={q} onChange={(e) => setQ(e.target.value)} style={{ minWidth: 220 }} />
      </div>
      <p className="small muted">Shared by every video. A plan dresses a figure with <code>"{lib.mythology}/&lt;id&gt;"</code> in <code>wear</code>; no wardrobe sheet or credits needed. Signature items stay in each character's own wardrobe (Characters tab).</p>
      {WARDROBE_FOLDERS.map((f) => {
        const items = shown.filter((it: any) => it.folder === f);
        if (!items.length) return null;
        const list = items.flatMap((it: any) => it.paths.map((p: string) => media(p)));
        return (
          <div key={f} className="panel">
            <div className="panel-head"><h3>{f}</h3><span className="small muted">{items.length}</span></div>
            <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
              {items.map((it: any) => (
                <div key={it.id} className="col" style={{ width: 120, gap: 2 }} title={`${it.description}${it.basis ? `\n${it.basis}` : ""}\nfrom ${(it.from ?? []).join(", ")}`}>
                  <div className="row" style={{ gap: 2 }}>
                    {it.paths.map((p: string) => <img key={p} src={small(240, p)} alt={it.id} onClick={() => setZoom({ src: media(p), list })}
                      style={{ width: it.paths.length > 1 ? 58 : 120, height: 100, objectFit: "contain", background: "#d8d0c4", borderRadius: 4, cursor: "zoom-in" }} />)}
                  </div>
                  <code className="small" style={{ wordBreak: "break-all" }}>{it.id}</code>
                  {it.outfit && <span className="small faint">{it.outfit}</span>}
                  {it.review === "new" && <span className="badge needs small" title={`Added by ${it.madeFor}'s wardrobe sheet; reviewed when that video's scenes are approved (gate 2)`}>new</span>}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The shared location library (owner, 2026-12-21; docs/prd-camera-moves-and-locations.md): one sheet per recurring place. */
function LocationLibrary({ data, setZoom }: { data: any; setZoom: (z: Zoom) => void }) {
  const libs: any[] = data.locations ?? [];
  if (!libs.length) return <div className="empty">No location sheets yet (art/locations/). A plan in a niche with location sheets lists the recurring places it needs; the art run paints them before the paintings.</div>;
  const list = libs.flatMap((l) => l.places.map((p: any) => media(p.path)));
  return (
    <div className="col">
      <p className="small muted">Shared by every video. A plan sets a painting at a place with <code>location: "&lt;mythology&gt;/&lt;id&gt;"</code>; the painting prompt reuses its description, and up to 3 paintings a video take the sheet itself as a reference.</p>
      {libs.map((l) => (
        <div key={l.mythology} className="panel">
          <div className="panel-head"><h3>{l.mythology}</h3><span className="small muted">{l.places.length}</span></div>
          <div className="grid3">
            {l.places.map((p: any) => (
              <div key={p.id} className="mini-card col" style={{ gap: 4 }}>
                <img src={small(720, p.preview)} alt={p.name} onClick={() => setZoom({ src: media(p.path), list })} style={{ width: "100%", borderRadius: 4, cursor: "zoom-in" }} />
                <div className="row"><strong>{p.name}</strong>{p.review === "new" && <span className="badge needs small right" title={`Made for ${p.madeFor}; reviewed when that video's scenes are approved (gate 2)`}>new</span>}</div>
                <code className="small">{p.ref}</code>
                <div className="small">{p.description}</div>
                {p.basis && <div className="small faint">Basis: {p.basis}</div>}
                <div className="small faint">Made for {p.madeFor ?? "?"}{p.usedBy?.length ? `; used by ${p.usedBy.join(", ")}` : ""}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const TABS = [
  { key: "characters", label: "Characters" }, { key: "wardrobes", label: "Wardrobe library" }, { key: "locations", label: "Locations" }, { key: "niches", label: "Channel files" }, { key: "music", label: "Music" },
  { key: "sources", label: "Sources" }, { key: "finalcut", label: "FinalCut index" }, { key: "pronunciations", label: "Pronunciations" }, { key: "tests", label: "Test renders" },
];

export default function Library() {
  const { tab = "characters" } = useParams();
  const nav = useNavigate();
  const { niche, archive, run } = useLive();
  const { data, error } = useData<any>(`/library/${niche}`);
  const [zoom, setZoom] = useState<Zoom>(null);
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
              {c.preview && <img src={small(720, c.preview)} alt={c.name} style={{ aspectRatio: "16 / 9" }} onClick={() => setZoom({ src: media(c.sheet ?? c.preview), list: data.characters.filter((x: any) => x.preview).map((x: any) => media(x.sheet ?? x.preview)) })} />}
              <div className="meta"><strong>{c.name}</strong><span className="muted">{c.status}</span><span className="mono faint">{c.sheet}</span>
                {c.wardrobe?.items?.length > 0 && (
                  <div className="col" style={{ gap: 4 }}>
                    <span className="small">Wardrobe: {c.wardrobe.items.length} items{c.wardrobe.file ? ` (${c.wardrobe.file})` : ""}</span>
                    <div className="row" style={{ flexWrap: "wrap", gap: 4 }}>
                      {c.wardrobe.items.map((it: any) => (
                        <img key={it.id} src={small(240, it.path, it.mtime)} alt={it.id} title={`${it.id}${it.description ? `: ${it.description}` : ""}`}
                          style={{ width: 44, height: 44, objectFit: "contain", background: "#d8d0c4", borderRadius: 4, cursor: "zoom-in" }} onClick={() => setZoom({ src: media(it.path, it.mtime), list: c.wardrobe.items.map((x: any) => media(x.path, x.mtime)) })} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "wardrobes" && <WardrobeLibrary data={data} setZoom={setZoom} />}
      {tab === "locations" && <LocationLibrary data={data} setZoom={setZoom} />}
      {tab === "niches" && <Niches data={data} />}
      {tab === "music" && (
        <div className="col">
          {/* series tunes were code-made scores: retired (owner, 2026-12-23); every video's music comes from ElevenLabs */}
          {data.seriesTune && <div className="panel"><div className="panel-head"><h3>Series tune: {niche}</h3></div>
            <p className="small muted">Retired: music now comes from ElevenLabs for every video (Sound card, Make the music). The old series tunes stay below for the videos that already use them.</p></div>}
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
          <PronApproveAll niche={niche} entries={data.pronunciations} />
          <p className="small muted">niches/{niche}/pronunciations.json: how the voice says each name. Edit tests a new respelling and approves it; Delete takes the word off the list (the voice then reads it the English way, and the names check asks about it again).</p>
          <table className="t">
            <thead><tr><th>Word</th><th>Says</th><th>Status</th><th></th></tr></thead>
            <tbody>{Object.entries(data.pronunciations).sort(([a], [b]) => a.localeCompare(b)).map(([w, e]: [string, any]) => (
              <PronRow key={w} niche={niche} word={w} entry={{ ...e, differs: data.pronShared?.[w]?.differs }} clips={data.pronClips?.[w] ?? []} />
            ))}</tbody>
          </table>
          {(() => {
            // pronunciations are shared by every niche (owner, 2026-12-19): names checked in another niche are used as
            // they are; Edit approves this niche's own respelling, which then wins for this niche
            const shared = Object.entries(data.pronShared ?? {}).filter(([, e]: [string, any]) => e.from).sort(([a], [b]) => a.localeCompare(b));
            if (!shared.length) return null;
            return (
              <>
                <h4 style={{ marginTop: 16 }}>From the older formats ({shared.length})</h4>
                <p className="small muted">Checked for an older video and used by the voice as they are, so they are never looked up again. This niche's own entry always wins; otherwise an approved respelling beats "as written". Edit approves a respelling for this niche only.</p>
                <table className="t">
                  <thead><tr><th>Word</th><th>Says</th><th>Status</th><th></th></tr></thead>
                  <tbody>{shared.map(([w, e]: [string, any]) => <PronRow key={w} niche={niche} word={w} entry={e} clips={[]} shared />)}</tbody>
                </table>
              </>
            );
          })()}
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
      {zoom && <Lightbox key={zoom.src} src={zoom.src} list={zoom.list} onClose={() => setZoom(null)} />}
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
        {[...data.niches].sort((a: any, b: any) => Number(a.archived) - Number(b.archived)).map((n: any) => (
          <div key={n.name} style={{ marginBottom: 12, opacity: n.archived ? 0.6 : 1 }}>
            <div className="row"><span className="dot" style={{ background: n.color }} /><strong>{n.name}</strong>{n.archived && <span className="badge plain">older format</span>}{n.error && <span className="badge fail">config error</span>}</div>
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
