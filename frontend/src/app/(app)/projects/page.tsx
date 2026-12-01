"use client";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createProject, listProjects, type Meta, type Project } from "@/lib/api";
import { ErrorMsg, StatusBadge } from "@/components/Shell";

const LIMIT = 10;
export default function Projects() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Project[] | null>(null);
  const [meta, setMeta] = useState<Meta>();
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = (p = page) => { setError(""); listProjects(p, LIMIT).then((r) => { if (r.ok) { setItems(r.data); setMeta(r.meta); } else setError(r.message); }); };
  useEffect(() => load(page), [page]); // eslint-disable-line react-hooks/exhaustive-deps
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const name = String(f.get("name")).trim();
    if (!name) return setFormError("Enter a project name.");
    setBusy(true); setFormError("");
    const r = await createProject(name, String(f.get("description")).trim());
    setBusy(false);
    if (!r.ok) return setFormError(r.message);
    form.reset(); if (page === 1) load(1); else setPage(1);
  }
  const pages = meta ? Math.max(1, Math.ceil(meta.total / LIMIT)) : 1;
  return <>
    <h1>Projects</h1>
    <form className="card inline" onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="pn">Name</label><input id="pn" name="name" maxLength={120} /></div>
      <div className="field grow"><label htmlFor="pd">Description (optional)</label><input id="pd" name="description" maxLength={5000} /></div>
      <button className="primary" disabled={busy}>{busy ? "Creating…" : "Create project"}</button>
      <ErrorMsg>{formError}</ErrorMsg>
    </form>
    <ErrorMsg>{error}</ErrorMsg>
    {!items && !error && <p role="status">Loading projects…</p>}
    {items?.length === 0 && <p>No projects yet. Create one above.</p>}
    <ul className="plain cards">{items?.map((p) => <li className="card" key={p.id}><Link href={`/projects/${p.id}`}><strong>{p.name}</strong></Link> <StatusBadge value={p.status} /><p>{p.description || "No description"}</p></li>)}</ul>
    {meta && pages > 1 && <nav className="pager" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></nav>}
  </>;
}
