// Settings > To do: future plans from docs/todo.json. Ticking an item is the only change made here;
// nothing on the list runs or spends credits by itself.
import { post } from "../api";
import { useData, useLive } from "../live";

interface Todo { id: string; title: string; due?: string; dueNote?: string; status?: string; done: boolean; doneAt?: string | null; added?: string; steps?: string[] }

const daysLeft = (due: string) => Math.ceil((new Date(`${due}T23:59:59`).getTime() - Date.now()) / 86400000);

export default function TodoList() {
  const { toast } = useLive();
  const { data, error, reload } = useData<{ items: Todo[] }>("/todo");
  if (error) return <div className="muted">{error}</div>;
  if (!data) return <div className="muted">Loading…</div>;
  const tick = async (t: Todo, done: boolean) => {
    try { await post(`/todo/${t.id}`, { done }); reload(); } catch (e: any) { toast(e.message, "err"); }
  };
  if (!data.items.length) return <div className="empty">Nothing on the list.</div>;
  return (
    <div className="col" style={{ maxWidth: 720 }}>
      <div className="small muted">Plans for later. Nothing here runs or spends credits by itself; ask in chat to start one. The list lives in docs/todo.json.</div>
      {data.items.map((t) => {
        const d = t.due ? daysLeft(t.due) : null;
        return (
          <div key={t.id} className={`panel col${t.done ? " faint" : ""}`}>
            <label className="row" style={{ alignItems: "flex-start" }}>
              <input type="checkbox" checked={t.done} onChange={(e) => tick(t, e.target.checked)} />
              <strong style={{ textDecoration: t.done ? "line-through" : undefined }}>{t.title}</strong>
            </label>
            <div className="row small" style={{ paddingLeft: 24, flexWrap: "wrap" }}>
              {t.due && <span className="muted" style={!t.done && d != null && d <= 7 ? { color: "var(--err)" } : undefined}>Due {t.due}{!t.done && d != null ? ` (${d > 0 ? `${d} days left` : "today or past"})` : ""}</span>}
              {t.status && !t.done && <span className="muted">· {t.status}</span>}
              {t.done && t.doneAt && <span className="muted">· done {t.doneAt.slice(0, 10)}</span>}
            </div>
            {t.dueNote && <div className="small muted" style={{ paddingLeft: 24 }}>{t.dueNote}</div>}
            {t.steps?.length ? <ul className="small" style={{ margin: "4px 0 0 24px" }}>{t.steps.map((s, i) => <li key={i}>{s}</li>)}</ul> : null}
          </div>
        );
      })}
    </div>
  );
}
