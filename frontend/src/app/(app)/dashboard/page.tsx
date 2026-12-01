"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { loadSummary, type Summary } from "@/lib/api";
import { ErrorMsg, StatusBadge, useUser } from "@/components/Shell";

export default function Dashboard() {
  const user = useUser();
  const [s, setS] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const load = () => { setError(""); setS(null); loadSummary().then((r) => r.ok ? setS(r.data) : setError(r.message)); };
  useEffect(load, []);
  const total = s ? s.byStatus.TODO + s.byStatus.IN_PROGRESS + s.byStatus.COMPLETED : 0;
  const cards: [string, number][] = s ? [["Projects", s.projects], ["To do", s.byStatus.TODO], ["In progress", s.byStatus.IN_PROGRESS], ["Completed", s.byStatus.COMPLETED], ["Overdue", s.overdue]] : [];
  return <>
    <h1>Welcome, {user.name}</h1>
    <ErrorMsg>{error}</ErrorMsg>
    {error && <button onClick={load}>Retry</button>}
    {!s && !error && <p role="status">Loading summary…</p>}
    {s && s.projects === 0 && <div className="card empty"><p>You have no projects yet.</p><Link className="btn primary" href="/projects">Create your first project</Link></div>}
    {s && s.projects > 0 && <>
      <div className="stats">{cards.map(([l, n]) => <div className="card stat" key={l}><span>{l}</span><strong>{n}</strong></div>)}</div>
      {s.truncated && <p>Counts cover the first 100 projects and first 100 tasks per project.</p>}
      <div className="two">
        <section className="card"><h2>Task breakdown</h2>
          {total === 0 ? <p>No tasks yet.</p> : (["TODO", "IN_PROGRESS", "COMPLETED"] as const).map((k) => <div className="bar-row" key={k}>
            <StatusBadge value={k} /><div className="bar" aria-hidden="true"><i className={`s-${k.toLowerCase()}`} style={{ width: `${(s.byStatus[k] / total) * 100}%` }} /></div>
            <span>{s.byStatus[k]} of {total} ({Math.round((s.byStatus[k] / total) * 100)}%)</span></div>)}
        </section>
        <section className="card"><h2>Recent projects</h2><ul className="plain">{s.recent.map((p) => <li key={p.id}><Link href={`/projects/${p.id}`}>{p.name}</Link> <StatusBadge value={p.status} /></li>)}</ul></section>
      </div>
    </>}
  </>;
}
