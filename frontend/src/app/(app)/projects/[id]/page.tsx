"use client";
import { FormEvent, use, useEffect, useState } from "react";
import Link from "next/link";
import { createTask, deleteTask, getProject, isOverdue, listTasks, updateTask, type Meta, type Priority, type Project, type Task, type TaskStatus } from "@/lib/api";
import { ErrorMsg, StatusBadge, useUser } from "@/components/Shell";

const LIMIT = 20;
const STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "COMPLETED"];

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = useUser();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [meta, setMeta] = useState<Meta>();
  const [filter, setFilter] = useState<TaskStatus | "">("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { getProject(id).then((r) => r.ok ? setProject(r.data) : setError(r.message)); }, [id]);
  const load = () => listTasks(id, { page, limit: LIMIT, status: filter || undefined }).then((r) => { if (r.ok) { setTasks(r.data); setMeta(r.meta); } else setError(r.message); });
  useEffect(() => { load(); }, [id, page, filter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const title = String(f.get("title")).trim();
    if (!title) return setFormError("Enter a task title.");
    setBusy(true); setFormError("");
    const r = await createTask(id, {
      title, description: String(f.get("description")).trim() || null, priority: f.get("priority") as Priority,
      due_date: String(f.get("due_date")) || null, assignee_id: f.get("mine") ? user.id : null });
    setBusy(false);
    if (!r.ok) return setFormError(r.message);
    form.reset(); setPage(1); load();
  }
  async function setStatus(t: Task, status: TaskStatus) {
    setError("");
    const r = await updateTask(t.id, { status });
    if (r.ok) setTasks((ts) => ts!.map((x) => x.id === t.id ? r.data : x)); else setError(r.message);
  }
  async function remove(t: Task) {
    if (!confirm(`Delete task "${t.title}"? This cannot be undone.`)) return;
    setError("");
    const r = await deleteTask(t.id);
    if (r.ok) load(); else setError(r.message);
  }
  const pages = meta ? Math.max(1, Math.ceil(meta.total / LIMIT)) : 1;
  if (!project) return <><ErrorMsg>{error}</ErrorMsg>{!error && <p role="status">Loading project…</p>}<Link href="/projects">Back to projects</Link></>;
  return <>
    <p className="crumb"><Link href="/projects">Projects</Link> / {project.name}</p>
    <h1>{project.name} <StatusBadge value={project.status} /></h1>
    {project.description && <p>{project.description}</p>}
    <form className="card inline" onSubmit={submit} noValidate>
      <div className="field grow"><label htmlFor="tt">Task title</label><input id="tt" name="title" maxLength={180} /></div>
      <div className="field grow"><label htmlFor="td">Description</label><input id="td" name="description" /></div>
      <div className="field"><label htmlFor="tp">Priority</label><select id="tp" name="priority" defaultValue="MEDIUM"><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></div>
      <div className="field"><label htmlFor="tdd">Due date</label><input id="tdd" name="due_date" type="date" /></div>
      <label className="check"><input type="checkbox" name="mine" /> Assign to me</label>
      <button className="primary" disabled={busy}>{busy ? "Adding…" : "Add task"}</button>
      <ErrorMsg>{formError}</ErrorMsg>
    </form>
    <div className="toolbar"><label htmlFor="flt">Filter by status</label>
      <select id="flt" value={filter} onChange={(e) => { setFilter(e.target.value as TaskStatus | ""); setPage(1); }}>
        <option value="">All</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></div>
    <ErrorMsg>{error}</ErrorMsg>
    {!tasks && !error && <p role="status">Loading tasks…</p>}
    {tasks?.length === 0 && <p>{filter ? "No tasks match this filter." : "No tasks yet. Add the first one above."}</p>}
    <ul className="plain">{tasks?.map((t) => <li className="card task" key={t.id}>
      <div className="grow"><strong>{t.title}</strong>{t.description && <p>{t.description}</p>}
        <span className="meta">Priority {t.priority.toLowerCase()}{t.due_date && <> · Due {t.due_date}{isOverdue(t) && <b className="late"> (overdue)</b>}</>}{t.assignee_id === user.id && " · Assigned to you"}</span></div>
      <label className="sr" htmlFor={`s-${t.id}`}>Status of {t.title}</label>
      <select id={`s-${t.id}`} value={t.status} onChange={(e) => setStatus(t, e.target.value as TaskStatus)}>{STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
      <button className="danger" aria-label={`Delete ${t.title}`} onClick={() => remove(t)}>Delete</button>
    </li>)}</ul>
    {meta && pages > 1 && <nav className="pager" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></nav>}
  </>;
}
