import { FixBox } from "../../components/fix";
import { ForceApprove } from "../../components/force";
import { ThumbEditor, type Place } from "../../components/thumbEditor";
import { useEffect, useState } from "react";
import { api, media, small, post, put, today } from "../../api";
import { useLive, useJobsFor } from "../../live";
import { CopyButton, JobInline, nextCls } from "../../components/ui";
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

// Thumbnail lettering and colours (owner, 2026-12-18): scripts/publish/make_thumbnail.py STYLES and PALETTES.
// "" = the niche config default for the video (thumbnail.byMythology / style / palette).
const THUMB_STYLES: [string, string][] = [
  ["", "Default for this video"],
  ["rune", "Norse rune"], ["rune-doom", "Norse rune, doom"], ["epic", "Indian epic"], ["carved", "Carved (Egyptian, Greek)"],
  ["doom", "Doom"], ["griffy-fire", "Griffy fire (Slavic)"], ["cinzel-gold", "Cinzel gold (Ramayan)"],
  ["yatra", "Yatra One (clearest at small size)"],
];
const THUMB_PALETTES: [string, string][] = [["", "Default for this niche"], ["gold-silver", "Gold and silver"], ["silver-bronze", "Silver and bronze"], ["cream-gold", "Cream and gold (flat)"]];
const FIXED_COLOURS = ["griffy-fire", "cinzel-gold"];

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

/**
 * The first comment (owner, 2026-12-17): the kit run writes 6-8 options in different shapes (comment-options.json);
 * the owner picks the ending style, then the line, before approving the kit. Picking writes the line into the kit
 * (Instagram line 3, the YouTube description's last line before its hashtags, PINNED COMMENT).
 */
function CommentPicker({ c, niche, slug, onSaved }: { c: any; niche: string; slug: string; onSaved: () => void }) {
  const { toast } = useLive();
  const styles: string[] = [...new Set<string>(c.options.map((o: any) => String(o.style ?? "other")))];
  const curOpt = c.options.find((o: any) => String(o.id) === String(c.chosen?.id ?? "")) ?? c.options.find((o: any) => o.text === c.current) ?? c.options[0];
  const [style, setStyle] = useState<string>(String(curOpt?.style ?? styles[0]));
  const inStyle = c.options.filter((o: any) => String(o.style ?? "other") === style);
  const [id, setId] = useState<string>(String(inStyle.includes(curOpt) ? curOpt.id : inStyle[0]?.id ?? ""));
  const opt = c.options.find((o: any) => String(o.id) === id);
  const [saving, setSaving] = useState(false);
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row small">
        <strong>First comment</strong>
        {c.chosen ? <span className="muted">picked {String(c.chosen.at).slice(0, 10)}</span> : <span style={{ color: "var(--gold)" }}>pick one before approving the kit</span>}
      </div>
      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="field">Ending style
          <select value={style} onChange={(e) => { const s = e.target.value; setStyle(s); setId(String(c.options.find((o: any) => String(o.style ?? "other") === s)?.id ?? "")); }}>
            {styles.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="field" style={{ flex: 1, minWidth: 260 }}>Comment
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {inStyle.map((o: any) => <option key={o.id} value={String(o.id)}>{o.text}</option>)}
          </select>
        </label>
      </div>
      {opt && <div className="small"><span>{opt.text}</span>{opt.from && <span className="faint"> · from {opt.from}</span>}</div>}
      <div className="row">
        <button className="primary" disabled={!opt || saving || (!!c.chosen && opt.text === c.current)} onClick={async () => {
          setSaving(true);
          try { await post(`/kit-comment/${niche}/${slug}`, { id: opt.id }); toast("Comment set in the kit", "ok"); onSaved(); }
          catch (e: any) { toast(e.message, "err"); }
          finally { setSaving(false); }
        }}>{c.chosen ? "Use this comment instead" : "Use this comment"}</button>
        <CopyButton text={c.current} />
        <span className="small faint">Goes into Instagram line 3, the end of the YouTube description and the pinned comment. You post and pin it yourself.</span>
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
    // the last run's choices, else what the pipeline picks (owner, 2026-12-18: start with something, change it later)
    painting: lastThumbArgs?.painting || v.final?.thumbNow?.painting || v.paintingChoices[0] || "",
    lines: lastThumbArgs?.lines || v.final?.thumbNow?.lines || "",
    name: lastThumbArgs?.name ?? "",
    style: lastThumbArgs?.style || v.final?.thumbNow?.style || "",
    palette: lastThumbArgs?.palette || v.final?.thumbNow?.palette || "",
    v: (lastThumbArgs?.v ?? null) as Place | null,
    w: (lastThumbArgs?.w ?? null) as Place | null,
  });
  const [up, setUp] = useState({ date: today(), youtube: "", instagram: "" });
  const kitStage = v.stages.find((s: any) => s.key === "kit");
  const lastThumbs = jobs.find((j) => j.command === "thumbs");
  const lastFinal = jobs.find((j) => j.command === "final" || j.command === "cine-final");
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
            {f?.thumbs.map((t: any) => <a key={t.path} href={media(t.path, t.mtime)} target="_blank" rel="noopener noreferrer"><img src={small(720, t.path, t.mtime)} alt={t.path} /></a>)}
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
              <div className="row" style={{ flexWrap: "wrap" }}>
                <label className="field">Lettering style
                  <select value={th.style} onChange={(e) => setTh({ ...th, style: e.target.value })}>
                    {THUMB_STYLES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                  </select>
                </label>
                <label className="field">Colours
                  <select value={th.palette} disabled={FIXED_COLOURS.includes(th.style)} onChange={(e) => setTh({ ...th, palette: e.target.value })}>
                    {THUMB_PALETTES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                  </select>
                </label>
              </div>
              {FIXED_COLOURS.includes(th.style) && <span className="small faint">This style has its own colours.</span>}
              <label className="field">Name label (optional)<input value={th.name} onChange={(e) => setTh({ ...th, name: e.target.value })} placeholder="only if the name is not in the text" /></label>
              {f && <ThumbEditor inputs={{ slug, painting: th.painting, lines: th.lines, name: th.name, style: th.style, palette: FIXED_COLOURS.includes(th.style) ? "" : th.palette }}
                v={th.v} w={th.w} onChange={(which, p) => setTh((s) => ({ ...s, [which]: p }))} />}
              <button className="primary" disabled={!f || !th.painting || !th.lines.trim()} onClick={() => run("thumbs", { slug, ...th, palette: FIXED_COLOURS.includes(th.style) ? "" : th.palette })}>Make thumbnails</button>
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
              <YoutubePublish v={v} niche={niche} slug={slug} onResult={(url) => setUp((u) => (u.youtube ? u : { ...u, youtube: url }))} />
              <InstagramPublish v={v} niche={niche} slug={slug} onResult={(url) => setUp((u) => (u.instagram ? u : { ...u, instagram: url }))} />
              <p className="small muted">Studio posts only when you press Publish. When the video is live everywhere, record it here (also fills the FinalCut index row and cleans up the preview files).</p>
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
                : <button className={`primary${nextCls(v, "approve-kit")}`} disabled={!!busy || !f?.details || (f?.thumbs?.length ?? 0) < 2 || (!!f?.comment && !f.comment.chosen)}
                    title={f?.comment && !f.comment.chosen ? "Pick the first comment first" : undefined}
                    onClick={() => call("kit", { action: "approve" }, "Kit approved")}>Approve kit</button>}
              {!v.ok.kitOk && f?.details && <ForceApprove gate="kit" what="the upload kit (gate 5)" call={call} busy={busy}
                extra="It approves the kit even without both thumbnails, a picked first comment or a current final. Publishing still waits for your own Publish click." />}
            </span>
          </div>
          <ClaudeRun v={v} niche={niche} slug={slug} stage="publish" label={f?.details ? "Remake kit" : "Make kit"} chat={`/publish storyboards/${slug}.voiced.storyboard.json`} disabledReason={versions.length ? null : "Render the final first"} />
          {f?.details && <><hr /><RequestChanges v={v} niche={niche} slug={slug} stage="publish" placeholder="e.g. Shorter title; thumbnail text THE BROTHER|*AWAKE*|ALL ALONG." /></>}
        </div>
        {f?.details && (
          <div className="panel">
            <FixBox v={v} niche={niche} slug={slug} area="kit" reload={reload}
              check={{ label: "Check kit", message: "Check the upload kit: every fact in the descriptions against the fact sheet, the title as the hook question, 5-8 hashtags, the Instagram binary comment choice, the pinned comment, the credits line, and nothing copied from the script's wording." }}
              hint="Claude fixes the upload texts from the fact sheet and runs the kit check; thumbnails are remade with Remake thumbnails. Undo puts the old text back."
              placeholder="e.g. The description says 'seven days' but the fact sheet says seven thousand jars; too many hashtags." />
          </div>
        )}
        {f?.details?.sections && !f.details.sections.some((s: any) => s.group === "lore") && (
          <div className="callout small">This kit has no lore description box yet (kits made before 2026-11-26). Remake the kit, or use Request changes, to add one.</div>
        )}
        {f?.details?.sections && GROUPS.map((g) => {
          const secs = f.details.sections.filter((s: any) => s.group === g.key);
          return secs.length ? <KitGroup key={g.key} g={g} secs={secs} v={v} niche={niche} slug={slug} path={f.details.path} onSaved={reload} /> : null;
        })}
        {f?.details && !f.details.sections && <div className="panel"><pre className="small">{f.details.text}</pre></div>}
        {f?.comment && !v.status.uploaded && <div className="panel"><CommentPicker key={`${f.comment.current}|${f.comment.chosen?.at ?? ""}`} c={f.comment} niche={niche} slug={slug} onSaved={reload} /></div>}
        {v.status.uploaded && <Results v={v} niche={niche} slug={slug} reload={reload} />}
      </div>
    </div>
  );
}

/** Numbers the owner copies from YouTube Studio / Instagram Insights, about 7 days after upload. */
/**
 * Publish to YouTube (docs/publishing-automation.md): only after the kit is approved, and only on the owner's click
 * and confirmation. The title, description, tags and file come from the approved kit on disk.
 */
/**
 * Post to Instagram as a Reel (docs/publishing-automation.md): only after the kit is approved, and only on the owner's
 * click and confirmation. Posts at once (the API has no scheduling); the caption and file come from the kit on disk.
 */
function InstagramPublish({ v, niche, slug, onResult }: { v: any; niche: string; slug: string; onResult: (url: string) => void }) {
  const { run, filesVersion } = useLive();
  const jobs = useJobsFor(slug);
  const last = jobs.find((j) => j.command === "instagram-upload");
  const [plan, setPlan] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    api(`/instagram/${niche}/${slug}`).then((p) => { setPlan(p); setErr(null); if (p.result?.url) onResult(p.result.url); }, (e) => setErr(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niche, slug, filesVersion, last?.state, v.ok.kitOk]);
  if (err) return <div className="callout small">Instagram: {err}</div>;
  if (!plan) return null;
  const r = plan.result;
  const running = last && (last.state === "queued" || last.state === "running");
  const publish = () => {
    const lines = [
      `Post this Reel to Instagram @${plan.account.username ?? "?"} now?`, "",
      `File: ${plan.file}`, `Caption: ${[...plan.caption].length} characters, ${plan.hashtags} hashtags`,
      "Cover: the video's first frame", "", "This posts to your account straight away (Instagram has no scheduling here).",
    ];
    if (!window.confirm(lines.join("\n"))) return;
    run("instagram-upload", { niche, slug, confirm: true });
  };
  return (
    <div className="col" style={{ gap: 8, borderBottom: "1px solid var(--line, #333)", paddingBottom: 10 }}>
      <strong>Instagram</strong>
      {r ? (
        <div className="small">
          Posted {r.postedAt?.slice(0, 10)} to @{r.account ?? "?"}: {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.url}</a> : `media ${r.mediaId}`}
        </div>
      ) : (
        <>
          <div className="small muted">{plan.account.connected ? <>Account: <strong>@{plan.account.username ?? "?"}</strong>{plan.account.expiresAt && <span className="faint"> · token good until {plan.account.expiresAt.slice(0, 10)}</span>}</> : "Not connected"}</div>
          {plan.blockers.map((b: string) => <div key={b} className="small" style={{ color: "var(--gold)" }}>{b}</div>)}
          {!plan.blockers.length && (
            <>
              <div className="small faint">{[...plan.caption].length} characters · {plan.hashtags} hashtags · {plan.file?.split("/").pop()} · posts now</div>
              <div><button className={`primary${nextCls(v, "publish")}`} disabled={!!running} onClick={publish}>Post to Instagram</button></div>
            </>
          )}
        </>
      )}
      {last && <JobInline id={last.id} />}
    </div>
  );
}

function YoutubePublish({ v, niche, slug, onResult }: { v: any; niche: string; slug: string; onResult: (url: string) => void }) {
  const { run, filesVersion } = useLive();
  const jobs = useJobsFor(slug);
  const last = jobs.find((j) => j.command === "youtube-upload");
  const [plan, setPlan] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [opt, setOpt] = useState({ privacy: "public", schedule: "", synthetic: true });
  // the niche's default publish time (owner, 2026-12-19; config publish.defaultTime): pre-filled once, as local time for
  // the datetime box; the owner can change or clear it, and a cleared box stays clear
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    api(`/youtube/${niche}/${slug}`).then((p) => {
      setPlan(p); setErr(null); if (p.result?.url) onResult(p.result.url);
      if (p.suggestedAt && !prefilled) {
        const d = new Date(p.suggestedAt), pad = (x: number) => String(x).padStart(2, "0");
        setOpt((o) => (o.schedule ? o : { ...o, schedule: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` }));
        setPrefilled(true);
      }
    }, (e) => setErr(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niche, slug, filesVersion, last?.state, v.ok.kitOk]);
  if (err) return <div className="callout small">YouTube: {err}</div>;
  if (!plan) return null;
  const r = plan.result;
  const running = last && (last.state === "queued" || last.state === "running");
  const privacy = opt.schedule ? "private" : opt.privacy;
  const publish = () => {
    const when = opt.schedule ? new Date(opt.schedule) : null;
    const lines = [
      `Upload to YouTube channel "${plan.account.channel?.title ?? "?"}"?`, "",
      `File: ${plan.file}`, `Title: ${plan.title}`, `Tags: ${plan.tags.length}`,
      when ? `Scheduled: ${when.toLocaleString()} (private until then)` : `Visibility: ${privacy}`,
      `Altered or synthetic content: ${opt.synthetic ? "yes" : "no"}`, "", "This posts to your channel.",
    ];
    if (!window.confirm(lines.join("\n"))) return;
    run("youtube-upload", { niche, slug, privacy, publishAt: when ? when.toISOString() : null, synthetic: opt.synthetic, confirm: true });
  };
  return (
    <div className="col" style={{ gap: 8, borderBottom: "1px solid var(--line, #333)", paddingBottom: 10 }}>
      <strong>YouTube</strong>
      {r ? (
        <div className="small">
          Uploaded {r.uploadedAt?.slice(0, 10)} to {r.channel?.title ?? "the channel"}: <a href={r.url} target="_blank" rel="noopener noreferrer">{r.url}</a>
          {r.privacyReported && r.privacyReported !== r.privacyRequested && <div style={{ color: "var(--gold)" }}>YouTube set it to {r.privacyReported}, not {r.privacyRequested}: change it in YouTube Studio (the API project is not audited yet).</div>}
          <div className="faint">Pin the kit's comment yourself in YouTube Studio.</div>
        </div>
      ) : (
        <>
          <div className="small muted">{plan.account.connected ? <>Channel: <strong>{plan.account.channel?.title ?? "?"}</strong></> : "Not connected"}</div>
          {plan.blockers.map((b: string) => <div key={b} className="small" style={{ color: "var(--gold)" }}>{b}</div>)}
          {!plan.blockers.length && (
            <>
              <div className="small"><strong>{plan.title}</strong> <span className="faint">· {plan.tags.length} tags · {plan.file?.split("/").pop()}</span></div>
              {plan.droppedTags?.length > 0 && <div className="small faint">Over YouTube's 500-character tag limit, left out: {plan.droppedTags.join(", ")}</div>}
              <div className="row" style={{ flexWrap: "wrap", alignItems: "flex-end" }}>
                <label className="field">Visibility
                  <select value={privacy} disabled={!!opt.schedule} onChange={(e) => setOpt({ ...opt, privacy: e.target.value })}>
                    <option value="public">Public</option><option value="unlisted">Unlisted</option><option value="private">Private</option>
                  </select>
                </label>
                <label className="field">Schedule (optional{plan.suggestedLabel ? `; the niche's default is ${plan.suggestedLabel}` : ""})<input type="datetime-local" value={opt.schedule} onChange={(e) => setOpt({ ...opt, schedule: e.target.value })} /></label>
                {opt.schedule && <button className="small" onClick={() => setOpt({ ...opt, schedule: "" })}>No schedule</button>}
                <label className="small"><input type="checkbox" checked={opt.synthetic} onChange={(e) => setOpt({ ...opt, synthetic: e.target.checked })} /> Altered or synthetic content</label>
              </div>
              <div><button className={`primary${nextCls(v, "publish")}`} disabled={!!running} onClick={publish}>Publish to YouTube</button></div>
            </>
          )}
        </>
      )}
      {last && <JobInline id={last.id} />}
    </div>
  );
}

function Results({ v, niche, slug, reload }: { v: any; niche: string; slug: string; reload: () => void }) {
  const { toast } = useLive();
  const days = Math.max(0, Math.round((Date.parse(today()) - Date.parse(v.status.uploaded.date)) / 864e5));
  const blank = { date: today(), platform: "youtube", window: days >= 5 ? "7d" : "48h", views: "", avgWatchSec: "", skipRatePct: "", shares: "", saves: "", follows: "", avgViewPct: "", likes: "", comments: "", subsGained: "", notes: "" };
  const [r, setR] = useState<Record<string, string>>(blank);
  const rows: any[] = v.status.results ?? [];
  const num = (k: string, label: string, w = 90) => (
    <label className="field">{label}<input type="number" value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} style={{ width: w }} /></label>
  );
  return (
    <div className="panel">
      <div className="panel-head"><h3>Results</h3><span className="small muted">uploaded {days} day{days === 1 ? "" : "s"} ago</span></div>
      {rows.length ? (
        <table className="small" style={{ width: "100%", marginBottom: 10 }}>
          <thead><tr><th>Date</th><th>Platform</th><th>Views</th><th>Avg viewed</th><th>Likes</th><th>Comments</th><th>Shares</th><th>Saves</th><th>Follows</th><th>Notes</th></tr></thead>
          <tbody>{rows.map((x, i) => (
            <tr key={i}><td>{x.date}{x.window ? ` (${x.window})` : ""}</td><td>{x.platform}</td><td>{x.views}</td><td>{x.avgViewPct != null ? `${x.avgViewPct}%` : "–"}</td>
              <td>{x.likes ?? "–"}</td><td>{x.comments ?? "–"}</td><td>{x.shares ?? "–"}</td><td>{x.saves ?? "–"}</td><td>{x.follows ?? x.subsGained ?? "–"}</td><td>{x.notes ?? ""}</td></tr>
          ))}</tbody>
        </table>
      ) : <p className="small muted">{days >= 7 ? "Worth recording now: " : "Record 48 hours and 7 days after upload: "}views and average % viewed from YouTube Studio (and Instagram Insights). Over a few videos this shows which hooks and topics hold people.</p>}
      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="field">Date<input type="date" value={r.date} onChange={(e) => setR({ ...r, date: e.target.value })} /></label>
        <label className="field">Platform<select value={r.platform} onChange={(e) => setR({ ...r, platform: e.target.value })}><option value="youtube">YouTube</option><option value="instagram">Instagram</option></select></label>
        <label className="field">Reading<select value={r.window} onChange={(e) => setR({ ...r, window: e.target.value })}><option value="48h">48 hours</option><option value="7d">7 days</option>{/^(ramayan|mahabharata)$/.test(niche) && <option value="baseline">Baseline (numbers today)</option>}</select></label>
        {num("views", "Views", 100)}{num("avgWatchSec", "Avg watch, s")}{num("skipRatePct", "Skip rate %")}{num("shares", "Shares")}{num("saves", "Saves")}{num("avgViewPct", "Avg viewed %")}{num("likes", "Likes")}{num("comments", "Comments")}{num("follows", "Follows gained")}
        <label className="field" style={{ flex: 1, minWidth: 180 }}>Notes<input value={r.notes} onChange={(e) => setR({ ...r, notes: e.target.value })} placeholder="e.g. most viewers left at 0:08" /></label>
      </div>
      <div style={{ marginTop: 8 }}><button className="primary keep" disabled={r.views === ""} onClick={async () => {
        try { await post(`/results/${niche}/${slug}`, r); toast("Results recorded", "ok"); setR(blank); reload(); }
        catch (e: any) { toast(e.message, "err"); }
      }}>Record results</button></div>
    </div>
  );
}
