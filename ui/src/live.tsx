// Live state: SSE (files / job / alert / needs), jobs, niche + archive choice, toasts, chime.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, post, lsGet, lsSet, type Job, type Meta, type NeedsYou } from "./api";

interface Toast { id: number; text: string; kind: "info" | "ok" | "err" }
interface Live {
  meta: Meta | null;
  reloadMeta: () => void;
  niche: string; setNiche: (n: string) => void;
  archive: boolean; setArchive: (b: boolean) => void;
  filesVersion: number;
  jobs: Record<string, Job>;
  /** false until the job list has loaded once (an empty list before that means "not loaded yet", not "none") */
  jobsReady: boolean;
  jobLines: Record<string, string[]>;
  needsYou: NeedsYou | null;
  run: (command: string, args?: any, opts?: { quiet?: boolean }) => Promise<string | null>;
  toast: (text: string, kind?: Toast["kind"]) => void;
  toasts: Toast[];
}
const Ctx = createContext<Live | null>(null);
export const useLive = () => useContext(Ctx)!;

let audioCtx: AudioContext | null = null;
function chime(ok = true) {
  try {
    audioCtx ??= new AudioContext();
    const t = audioCtx.currentTime;
    const notes = ok ? [659.25, 987.77] : [440, 349.23];
    notes.forEach((f, i) => {
      const o = audioCtx!.createOscillator(), g = audioCtx!.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.14);
      g.gain.linearRampToValueAtTime(0.12, t + i * 0.14 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.6);
      o.connect(g).connect(audioCtx!.destination);
      o.start(t + i * 0.14); o.stop(t + i * 0.14 + 0.65);
    });
  } catch { /* no audio */ }
}

export function LiveProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [niche, setNicheState] = useState(() => lsGet("studio.niche", "lore"));
  const [archive, setArchiveState] = useState(() => lsGet("studio.archive", "0") === "1");
  const [filesVersion, setFilesVersion] = useState(0);
  const [jobs, setJobs] = useState<Record<string, Job>>({});
  const [jobsReady, setJobsReady] = useState(false);
  const [jobLines, setJobLines] = useState<Record<string, string[]>>({});
  const [needsYou, setNeedsYou] = useState<NeedsYou | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const settingsRef = useRef<Meta["settings"] | null>(null);
  const tid = useRef(0);

  const toast = useCallback((text: string, kind: Toast["kind"] = "info") => {
    const id = ++tid.current;
    setToasts((t) => [...t.slice(-4), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "err" ? 9000 : 5000);
  }, []);

  const reloadMeta = useCallback(() => {
    api<Meta>("/meta").then((m) => { setMeta(m); setNeedsYou(m.needsYou); settingsRef.current = m.settings; }).catch(() => {});
  }, []);

  useEffect(() => {
    reloadMeta();
    // the full job list, on load and again on every (re)connect: jobs that started or finished while the page was
    // disconnected (e.g. Studio restarted) would otherwise be missing, and Jobs would open on an older one
    const reloadJobs = () => api<{ jobs: Job[] }>("/jobs").then((r) => { setJobs(Object.fromEntries(r.jobs.map((j) => [j.id, j]))); setJobsReady(true); }).catch(() => {});
    reloadJobs();
    const es = new EventSource("/api/events");
    let bump: number | undefined;
    es.addEventListener("files", () => {
      clearTimeout(bump);
      bump = window.setTimeout(() => setFilesVersion((v) => v + 1), 150);
    });
    es.addEventListener("needs", (e) => setNeedsYou(JSON.parse((e as MessageEvent).data).needsYou));
    es.addEventListener("credits", (e) => {
      const { credits } = JSON.parse((e as MessageEvent).data);
      setMeta((m) => (m ? { ...m, credits } : m));
    });
    es.addEventListener("job", (e) => {
      const d = JSON.parse((e as MessageEvent).data);
      if (d.job) setJobs((j) => ({ ...j, [d.job.id]: d.job }));
      if (d.line) {
        setJobLines((l) => ({ ...l, [d.id]: [...(l[d.id] ?? []).slice(-800), d.line] }));
        if (d.progress) setJobs((j) => (j[d.id] ? { ...j, [d.id]: { ...j[d.id], progress: d.progress } } : j));
      }
    });
    es.addEventListener("alert", (e) => {
      const d = JSON.parse((e as MessageEvent).data);
      const s = settingsRef.current;
      const bad = /^Failed/.test(d.text);
      toast(d.text, bad ? "err" : d.kind === "gate" ? "info" : "ok");
      if (s?.sound !== false) chime(!bad);
      if (s?.notifications !== false && "Notification" in window && Notification.permission === "granted" && document.hidden) {
        try { new Notification("LoreScroll Studios", { body: d.text }); } catch { /* ignore */ }
      }
    });
    // (Re)connected, e.g. after Studio restarted: refresh everything, the credit balance included.
    es.onopen = () => { setFilesVersion((v) => v + 1); reloadMeta(); reloadJobs(); };
    return () => es.close();
  }, [reloadMeta, toast]);

  useEffect(() => {
    const n = needsYou?.total ?? 0;
    document.title = n ? `(${n}) LoreScroll Studios` : "LoreScroll Studios";
  }, [needsYou]);

  const run = useCallback(async (command: string, args: any = {}, opts: { quiet?: boolean } = {}) => {
    try {
      const r = await post<{ id: string; job: Job }>("/jobs", { command, args });
      if (r.job) setJobs((j) => ({ ...j, [r.id]: r.job }));
      if (!opts.quiet) toast(`Started: ${r.job?.label ?? command}`);
      return r.id;
    } catch (e: any) {
      toast(e.message, "err");
      return null;
    }
  }, [toast]);

  const value = useMemo<Live>(() => ({
    meta, reloadMeta, niche,
    setNiche: (n) => { lsSet("studio.niche", n); setNicheState(n); },
    archive, setArchive: (b) => { lsSet("studio.archive", b ? "1" : "0"); setArchiveState(b); },
    filesVersion, jobs, jobsReady, jobLines, needsYou, run, toast, toasts,
  }), [meta, reloadMeta, niche, archive, filesVersion, jobs, jobsReady, jobLines, needsYou, run, toast, toasts]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Fetch JSON and refetch when files change or a job finishes. */
export function useData<T>(path: string | null, extraDeps: unknown[] = []) {
  const { filesVersion } = useLive();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path).then((d) => { if (live) { setData(d); setError(null); } }).catch((e) => live && setError(e.message));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, filesVersion, tick, ...extraDeps]);
  return { data, error, reload: () => setTick((t) => t + 1) };
}

/** Jobs for a slug (newest first). */
export function useJobsFor(slug: string | null) {
  const { jobs } = useLive();
  return useMemo(() => Object.values(jobs).filter((j) => j.slug === slug).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [jobs, slug]);
}
