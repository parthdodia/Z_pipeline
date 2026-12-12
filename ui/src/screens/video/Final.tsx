import { useState } from "react";
import { media, post, put, today } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { CopyButton, JobInline } from "../../components/ui";
import { ClaudeRun, RequestChanges } from "../../components/claude";
import { useGate, type TabProps } from "../Video";

/**
 * The vertical thumbnail as the phone grids show it, at about phone size: YouTube's channel grid crops a
 * Short to about 310:515 (top and bottom trimmed), Instagram shows the whole 9:16; both put a views
 * label at the bottom left.
 */
function GridPreview({ src }: { src: string }) {
  const tile = (w: number, h: number, label: string, name: string) => (
    <div className="col" style={{ gap: 4 }}>
      <span className="small faint">{name}</span>
      <div style={{ width: w, height: h, overflow: "hidden", position: "relative", borderRadius: 3, background: "#000" }}>
        <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <span style={{ position: "absolute", left: 6, bottom: 6, color: "#fff", fontSize: 11, textShadow: "0 0 3px #000, 0 0 2px #000" }}>{label}</span>
      </div>
    </div>
  );
  return (
    <div className="col" style={{ gap: 6, marginTop: 10 }}>
      <span className="small muted">In the phone grid (about real size): can you read the text?</span>
      <div className="row" style={{ alignItems: "flex-start" }}>
        {tile(124, 206, "24 views", "YouTube")}
        {tile(123, 218, "◉ 37", "Instagram")}
      </div>
    </div>
  );
}

// Character limits of the upload screens (YouTube title 100, description 5,000; Instagram caption 2,200).
const LIMITS: Record<string, number> = { title: 100, description: 5000, lore: 5000, caption: 2200 };
const SUB_LABEL: Record<string, string> = { lore: "", title: "Title", description: "Description", tags: "Tags (the separate Tags box under “Show more”)", caption: "Caption" };

function DetailSection({ path, sec, onSaved }: { path: string; sec: any; onSaved: () => void }) {
  const { toast } = useLive();
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState(sec.text);
  const len = [...sec.text.trim()].length;
  const limit = LIMITS[sec.key];
  const tags = (sec.text.match(/#[\p{L}\p{N}_]+/gu) ?? []).length;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row small">
        {SUB_LABEL[sec.key] && <strong>{SUB_LABEL[sec.key]}</strong>}
        {sec.key === "tags"
          ? <span className="muted" style={len > 500 ? { color: "var(--err)" } : undefined}>{len} / 500 characters</span>
          : limit && <span className="muted" style={len > limit ? { color: "var(--err)" } : undefined}>{len.toLocaleString()} / {limit.toLocaleString()} characters</span>}
        {tags > 0 && sec.key !== "title" && <span className="muted">· {tags} hashtags</span>}
        <span className="right row">
          <CopyButton text={sec.text.trim()} />
          {!edit && <button className="small" onClick={() => { setText(sec.text); setEdit(true); }}>Edit</button>}
        </span>
      </div>
      {edit ? (
        <div className="col">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={sec.key === "lore" ? 20 : sec.key === "description" || sec.key === "caption" ? 12 : 4} />
          <div className="row">
            <button className="primary" onClick={async () => {
              try { await put("/file", { path, section: sec.key, body: text }); toast("Saved; kit approval cleared", "ok"); setEdit(false); onSaved(); }
              catch (e: any) { toast(e.message, "err"); }
            }}>Save</button>
            <button onClick={() => setEdit(false)}>Cancel</button>
          </div>
        </div>
      ) : <pre className="small" style={{ whiteSpace: "pre-wrap" }}>{sec.text}</pre>}
    </div>
  );
}

// The three kit boxes. "Rewrite" asks the publish run to redo only that box (the other boxes, the
// thumbnails and the rest of the file stay as they are).
const GROUPS: { key: string; title: string; hint: string; rewrite: string }[] = [
  { key: "lore", title: "Lore description", hint: "the whole story with its title and hashtags, for the long-form video's description or a pinned comment",
    rewrite: "Rewrite only the LORE DESCRIPTION section of upload-details.txt (skill step 3), from the fact sheet (older videos: the lore dossier). Change nothing else in the file and make no thumbnails." },
  { key: "youtube", title: "YouTube", hint: "the Short's title, a brief description from the script in fresh words, hashtags and tags",
    rewrite: "Rewrite only the YouTube DESCRIPTION section of upload-details.txt (skill step 4): a brief description based on the approved script, in fresh words (never the script's sentences or phrasing), in the format of FinalCut/12-pandora. Keep the title, tags and everything else; make no thumbnails." },
  { key: "instagram", title: "Instagram", hint: "a brief caption from the script with hashtags, under 2,200 characters",
    rewrite: "Rewrite only the Instagram CAPTION section of upload-details.txt (skill step 6): brief, based on the approved script in fresh words, with hashtags, under 2,200 characters. Change nothing else in the file and make no thumbnails." },
];

function KitGroup({ g, secs, v, niche, slug, path, onSaved }: { g: typeof GROUPS[number]; secs: any[]; v: any; niche: string; slug: string; path: string; onSaved: () => void }) {
  const { run } = useLive();
  const job = useJobsFor(slug).find((j) => j.command === "claude" && (j.state === "running" || j.state === "queued"));
  const enabled = v.claude?.enabled !== false;
  return (
    <div className="panel">
      <div className="panel-head">
        <h3>{g.title}</h3>
        <span className="small muted">{g.hint}</span>
        <span className="right row">
          <button className="small" disabled={!enabled || !!job} title={!enabled ? "Claude runs are off (Settings)" : job ? "A Claude run is in progress" : undefined}
            onClick={() => run("claude", { stage: "publish", niche, slug, mode: "resume", message: g.rewrite })}>Rewrite (Claude)</button>
        </span>
      </div>
      <div className="col" style={{ gap: 14 }}>
        {secs.map((sec) => <DetailSection key={sec.key} path={path} sec={sec} onSaved={onSaved} />)}
      </div>
    </div>
  );
}

export function FinalTab({ v, reload, niche, slug }: TabProps) {
  const { run, toast } = useLive();
  const { call, busy } = useGate(niche, slug, reload);
  const jobs = useJobsFor(slug);
  const f = v.final;
  const [ver, setVer] = useState<string | null>(null);
  // starts from the current thumbnails: the last Make thumbnails run, else the kit's THUMBNAIL note
  const lastThumbArgs = useJobsFor(slug).find((j) => j.command === "thumbs")?.args;
  const [th, setTh] = useState({
    painting: lastThumbArgs?.painting ?? v.final?.thumbNow?.painting ?? v.paintingChoices[0] ?? "",
    lines: lastThumbArgs?.lines ?? v.final?.thumbNow?.lines ?? "",
    name: lastThumbArgs?.name ?? "",
  });
  const [up, setUp] = useState({ date: today(), youtube: "", instagram: "" });
  const kitStage = v.stages.find((s: any) => s.key === "kit");
  const lastThumbs = jobs.find((j) => j.command === "thumbs");
  const lastFinal = jobs.find((j) => j.command === "final");
  const versions = f?.versions ?? [];
  const current = versions.find((x: any) => x.file === ver) ?? versions[versions.length - 1];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(300px, 420px) 1fr" }}>
      <div className="col">
        <div className="panel">
          <div className="panel-head"><h3>Final</h3>{f && <code className="small faint">{f.folder}</code>}</div>
          {!versions.length && <div className="empty">No final yet. Approve the preview, then Render final on the Preview card.</div>}
          {current && <video className="player" controls preload="metadata" src={media(current.path, current.mtime)} />}
          {versions.length > 0 && (
            <div className="row" style={{ marginTop: 8 }}>
              {versions.map((x: any) => <button key={x.file} className={`small ${x === current ? "primary" : ""}`} onClick={() => setVer(x.file)}>v{x.n}</button>)}
              <span className="small faint">{current?.file}</span>
            </div>
          )}
          {lastFinal && <div style={{ marginTop: 8 }}><JobInline id={lastFinal.id} /></div>}
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Thumbnails</h3></div>
          {!f?.thumbs?.length && <div className="empty">No thumbnails yet.</div>}
          <div className="row thumbs" style={{ alignItems: "flex-start" }}>
            {f?.thumbs.map((t: any) => <a key={t.path} href={media(t.path, t.mtime)} target="_blank" rel="noopener noreferrer"><img src={media(t.path, t.mtime)} alt={t.path} /></a>)}
          </div>
          {(() => {
            const vert = f?.thumbs?.find((t: any) => /vertical/.test(t.path));
            return vert ? <GridPreview src={media(vert.path, vert.mtime)} /> : null;
          })()}
          <details style={{ marginTop: 10 }} open={!f?.thumbs?.length || undefined}>
            <summary><strong>Remake thumbnails</strong> <span className="small faint">(another painting or other words)</span></summary>
            <div className="col" style={{ marginTop: 8 }}>
              <label className="field">Painting
                <select value={th.painting} onChange={(e) => setTh({ ...th, painting: e.target.value })}>
                  {v.paintingChoices.map((p: string) => <option key={p} value={p}>{p.split("/").pop()}</option>)}
                </select>
              </label>
              <label className="field">Lines (| between lines, *stars* for the big word): 2-4 famous words people know and search for<input value={th.lines} onChange={(e) => setTh({ ...th, lines: e.target.value })} placeholder="PANDORA'S|*BOX*" /></label>
              <label className="field">Name label (optional)<input value={th.name} onChange={(e) => setTh({ ...th, name: e.target.value })} placeholder="only if the name is not in the text" /></label>
              {th.painting && <img src={media(th.painting)} alt="" style={{ width: 120, borderRadius: 6 }} />}
              <button className="primary" disabled={!f || !th.painting || !th.lines.trim()} onClick={() => run("thumbs", { slug, ...th })}>Make thumbnails</button>
              {!th.lines.trim() && <span className="small" style={{ color: "var(--gold)" }}>Type the thumbnail text in Lines to make them.</span>}
              <span className="small faint">Makes new thumbnails in the FinalCut folder (the current ones move to its old/ folder); the kit approval is cleared because the files change.</span>
              {lastThumbs && <JobInline id={lastThumbs.id} />}
            </div>
          </details>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Uploaded</h3></div>
          {v.status.uploaded ? (
            <div className="kv" style={{ overflowWrap: "anywhere" }}>
              <div>Date</div><div>{v.status.uploaded.date}</div>
              <div>YouTube</div><div>{v.status.uploaded.youtube ? <a href={v.status.uploaded.youtube} target="_blank" rel="noopener noreferrer">{v.status.uploaded.youtube}</a> : "–"}</div>
              <div>Instagram</div><div>{v.status.uploaded.instagram ? <a href={v.status.uploaded.instagram} target="_blank" rel="noopener noreferrer">{v.status.uploaded.instagram}</a> : "–"}</div>
            </div>
          ) : (
            <div className="col">
              <p className="small muted">You upload by hand; Studio never posts. Afterwards, record it here (also fills the FinalCut index row).</p>
              <div className="row" style={{ flexWrap: "wrap" }}>
                <label className="field">Date<input type="date" value={up.date} onChange={(e) => setUp({ ...up, date: e.target.value })} /></label>
                <label className="field" style={{ flex: 1, minWidth: 220 }}>YouTube URL<input value={up.youtube} onChange={(e) => setUp({ ...up, youtube: e.target.value })} placeholder="https://youtube.com/shorts/..." /></label>
                <label className="field" style={{ flex: 1, minWidth: 220 }}>Instagram URL<input value={up.instagram} onChange={(e) => setUp({ ...up, instagram: e.target.value })} placeholder="https://instagram.com/reel/..." /></label>
              </div>
              <div><button className="primary" disabled={!v.ok.kitOk} onClick={async () => {
                try { const r = await post(`/uploaded/${niche}/${slug}`, up); toast(r.indexUpdated ? "Marked uploaded; FinalCut index updated" : "Marked uploaded", "ok"); reload(); }
                catch (e: any) { toast(e.message, "err"); }
              }}>Mark uploaded</button>{!v.ok.kitOk && <span className="small faint"> Approve the kit first.</span>}</div>
            </div>
          )}
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <div className="panel-head">
            <h3>Upload kit</h3>
            <span className="small muted">{kitStage.detail}</span>
            <span className="right row">
              {v.ok.kitOk
                ? <button disabled={!!busy} onClick={() => call("kit", { action: "clear" }, "Kit approval cleared")}>Clear approval</button>
                : <button className="primary" disabled={!!busy || !f?.details || (f?.thumbs?.length ?? 0) < 2} onClick={() => call("kit", { action: "approve" }, "Kit approved")}>Approve kit</button>}
            </span>
          </div>
          <ClaudeRun v={v} niche={niche} slug={slug} stage="publish" label={f?.details ? "Remake kit" : "Make kit"} chat={`/publish storyboards/${slug}.voiced.storyboard.json`} disabledReason={versions.length ? null : "Render the final first"} />
          {f?.details && <><hr /><RequestChanges v={v} niche={niche} slug={slug} stage="publish" placeholder="e.g. Shorter title; thumbnail text THE BROTHER|*AWAKE*|ALL ALONG." /></>}
        </div>
        {f?.details?.sections && !f.details.sections.some((s: any) => s.group === "lore") && (
          <div className="callout small">This kit has no lore description box yet (kits made before 2026-11-26). Remake the kit, or use Request changes, to add one.</div>
        )}
        {f?.details?.sections && GROUPS.map((g) => {
          const secs = f.details.sections.filter((s: any) => s.group === g.key);
          return secs.length ? <KitGroup key={g.key} g={g} secs={secs} v={v} niche={niche} slug={slug} path={f.details.path} onSaved={reload} /> : null;
        })}
        {f?.details && !f.details.sections && <div className="panel"><pre className="small">{f.details.text}</pre></div>}
        {v.status.uploaded && <Results v={v} niche={niche} slug={slug} reload={reload} />}
      </div>
    </div>
  );
}

/** Numbers the owner copies from YouTube Studio / Instagram Insights, about 7 days after upload. */
function Results({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload: () => void }) {
  const { toast } = useLive();
  const blank = { date: today(), platform: "youtube", views: "", avgViewPct: "", likes: "", comments: "", subsGained: "", notes: "" };
  const [r, setR] = useState<Record<string, string>>(blank);
  const rows: any[] = v.status.results ?? [];
  const days = Math.max(0, Math.round((Date.parse(today()) - Date.parse(v.status.uploaded.date)) / 864e5));
  const num = (k: string, label: string, w = 90) => (
    <label className="field">{label}<input type="number" value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} style={{ width: w }} /></label>
  );
  return (
    <div className="panel">
      <div className="panel-head"><h3>Results</h3><span className="small muted">uploaded {days} day{days === 1 ? "" : "s"} ago</span></div>
      {rows.length ? (
        <table className="small" style={{ width: "100%", marginBottom: 10 }}>
          <thead><tr><th>Date</th><th>Platform</th><th>Views</th><th>Avg viewed</th><th>Likes</th><th>Comments</th><th>Subs</th><th>Notes</th></tr></thead>
          <tbody>{rows.map((x, i) => (
            <tr key={i}><td>{x.date}</td><td>{x.platform}</td><td>{x.views}</td><td>{x.avgViewPct != null ? `${x.avgViewPct}%` : "–"}</td>
              <td>{x.likes ?? "–"}</td><td>{x.comments ?? "–"}</td><td>{x.subsGained ?? "–"}</td><td>{x.notes ?? ""}</td></tr>
          ))}</tbody>
        </table>
      ) : <p className="small muted">{days >= 7 ? "Worth recording now: " : "Record about 7 days after upload: "}views and average % viewed from YouTube Studio (and Instagram Insights). Over a few videos this shows which hooks and topics hold people.</p>}
      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="field">Date<input type="date" value={r.date} onChange={(e) => setR({ ...r, date: e.target.value })} /></label>
        <label className="field">Platform<select value={r.platform} onChange={(e) => setR({ ...r, platform: e.target.value })}><option value="youtube">YouTube</option><option value="instagram">Instagram</option></select></label>
        {num("views", "Views", 100)}{num("avgViewPct", "Avg viewed %")}{num("likes", "Likes")}{num("comments", "Comments")}{num("subsGained", "Subs gained")}
        <label className="field" style={{ flex: 1, minWidth: 180 }}>Notes<input value={r.notes} onChange={(e) => setR({ ...r, notes: e.target.value })} placeholder="e.g. most viewers left at 0:08" /></label>
      </div>
      <div style={{ marginTop: 8 }}><button className="primary keep" disabled={r.views === ""} onClick={async () => {
        try { await post(`/results/${niche}/${slug}`, r); toast("Results recorded", "ok"); setR(blank); reload(); }
        catch (e: any) { toast(e.message, "err"); }
      }}>Record results</button></div>
    </div>
  );
}
