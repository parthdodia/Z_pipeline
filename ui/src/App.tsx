import { useState } from "react";
import { NavLink, Link, Route, Routes, useNavigate } from "react-router-dom";
import { useLive } from "./live";
import { CreditLine } from "./components/credits";
import Board from "./screens/Board";
import VideoPage from "./screens/Video";
import Ideas from "./screens/Ideas";
import Library from "./screens/Library";
import Jobs from "./screens/Jobs";
import Proposals from "./screens/Proposals";
import Uploaded from "./screens/Uploaded";
import SettingsScreen from "./screens/Settings";

function NeedsYouMenu() {
  const { needsYou, meta } = useLive();
  // stage keys shown by the names used everywhere else in Studio; v3.0: grouped by gate, gates batched by type
  const label = (k: string) => meta?.stages.find((s) => s.key === k)?.label ?? k;
  const many = (meta?.niches.length ?? 0) > 1;
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const n = needsYou?.total ?? 0;
  return (
    <div style={{ position: "relative" }}>
      <button className={`needs-pill ${n ? "on" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open}>
        Needs you <strong>{n}</strong>
      </button>
      {open && (
        <div className="panel" style={{ position: "absolute", right: 0, top: 38, width: 380, zIndex: 30, maxHeight: 420, overflow: "auto" }}>
          {!needsYou?.items.length && n === 0 && <div className="empty">Nothing waiting for you.</div>}
          {(needsYou?.groups ?? [{ key: "all", label: "", items: needsYou?.items ?? [] }]).map((g) => (
            <div key={g.key}>
              {g.label && <div className="small faint" style={{ padding: "6px 8px 2px", textTransform: "uppercase", letterSpacing: ".04em" }}>{g.label} ({g.items.length})</div>}
              {g.items.map((i) => (
                <div key={`${i.slug}/${i.stage}`} className="job-row" onClick={() => { setOpen(false); nav(`/video/${i.niche}/${i.slug}/${tabFor(i.stage)}`); }}>
                  <div className="col" style={{ gap: 2 }}>
                    <strong className="small">{i.title} · {label(i.stage)}{many && <span className="faint" style={{ fontWeight: 400 }}> · {i.niche}</span>}</strong>
                    <span className="small muted">{i.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
          {n > (needsYou?.items.length ?? 0) && (
            <div className="job-row" onClick={() => { setOpen(false); nav("/jobs"); }}>
              <span className="small">{n - (needsYou?.items.length ?? 0)} failed job(s): see Jobs</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
// a stage opens its card (and sub-view): kit/uploaded -> Final Kit, names -> Script, clips -> the scenes & clips grid
export const tabFor = (stage: string) => (stage === "kit" || stage === "uploaded" || stage === "final" ? "final" : stage === "names" ? "script" : stage); // "clips" opens the Art card, or a reel's own Clips card (groupOf in Video.tsx)

function TopBar() {
  const { meta, niche, setNiche, archive, setArchive, jobs } = useLive();
  const running = Object.values(jobs).filter((j) => j.state === "running" || j.state === "queued");
  const c = meta?.credits;
  return (
    <header className="topbar">
      <Link to="/" className="brand"><img src="/brand/logo-small.svg?v=3" alt="" width={28} height={28} />LoreScroll Studios</Link>
      <nav className="nav">
        <NavLink to="/" end>Board</NavLink>
        <NavLink to="/ideas">Ideas</NavLink>
        <NavLink to="/library">Library</NavLink>
        <NavLink to="/jobs">Jobs</NavLink>
        <NavLink to="/proposals">Proposals</NavLink>
        <NavLink to="/uploaded">Uploaded</NavLink>
      </nav>
      <label className="row small muted" style={{ gap: 6 }}>
        Niche
        <select value={niche} onChange={(e) => setNiche(e.target.value)} aria-label="Niche">
          {(meta?.niches ?? [{ name: niche }]).map((n) => <option key={n.name} value={n.name}>{n.name}</option>)}
        </select>
      </label>
      <div className="spacer" />
      <Link to="/jobs" className="row small" style={{ gap: 6, color: running.length ? "var(--run)" : "var(--muted)" }} title={running.map((j) => j.label).join("\n")}>
        <span className="dot" style={{ background: running.length ? "var(--run)" : "var(--panel-3)" }} />
        {running.length ? `${running.length} running` : "No jobs running"}
      </Link>
      <span className="row small muted" style={{ gap: 4 }}>
        <Link to="/settings/credits" className="muted" title="Credit usage">OpenArt:</Link>
        <CreditLine c={c} compact />
      </span>
      <label className="row small muted" style={{ gap: 6 }} title="Show archived videos and test renders">
        <input type="checkbox" checked={archive} onChange={(e) => setArchive(e.target.checked)} /> Archive
      </label>
      <NeedsYouMenu />
      <NavLink to="/settings" className="small muted" aria-label="Settings">Settings</NavLink>
    </header>
  );
}

function Toasts() {
  const { toasts } = useLive();
  return <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.text}</div>)}</div>;
}

export default function App() {
  return (
    <div className="app">
      <TopBar />
      <main className="main">
        <Routes>
          {/* the board is the home screen (owner, 2026-12-20: the week view was removed; it is in git history if wanted again) */}
          <Route path="/" element={<Board />} />
          <Route path="/board" element={<Board />} />
          <Route path="/video/:niche/:slug" element={<VideoPage />} />
          <Route path="/video/:niche/:slug/:tab" element={<VideoPage />} />
          <Route path="/ideas" element={<Ideas />} />
          <Route path="/library" element={<Library />} />
          <Route path="/library/:tab" element={<Library />} />
          <Route path="/uploaded" element={<Uploaded />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<Jobs />} />
          <Route path="/proposals" element={<Proposals />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/settings/:tab" element={<SettingsScreen />} />
          <Route path="*" element={<div className="empty">Not found. <Link to="/">Back to the board</Link></div>} />
        </Routes>
      </main>
      <Toasts />
    </div>
  );
}
