"use client";
import { useState } from "react";
import { Eye, Lock } from "lucide-react";

type Role = "Owner" | "Member" | "Non-member";
type Status = "todo" | "progress" | "done";
type CardItem = { id: string; title: string; tag: string; owner: string; initials: string; status: Status; access: "members" | "owner" };

const initialCards: CardItem[] = [
  { id: "c1", title: "Design the onboarding flow", tag: "Design", owner: "Maya", initials: "MR", status: "todo", access: "members" },
  { id: "c2", title: "Review launch copy", tag: "Marketing", owner: "Jonas", initials: "JK", status: "todo", access: "members" },
  { id: "c3", title: "Build task assignment emails", tag: "Product", owner: "Priya", initials: "PS", status: "progress", access: "members" },
  { id: "c4", title: "Set up member permissions", tag: "Access", owner: "Alex", initials: "AR", status: "progress", access: "owner" },
  { id: "c5", title: "Invite members", tag: "Team", owner: "Maya", initials: "MR", status: "done", access: "members" },
  { id: "c6", title: "Publish project dashboard", tag: "Product", owner: "Priya", initials: "PS", status: "done", access: "owner" },
];
const columns: { id: Status; label: string; hint: string }[] = [
  { id: "todo", label: "To Do", hint: "Ready to start" },
  { id: "progress", label: "In Progress", hint: "Actively moving" },
  { id: "done", label: "Completed", hint: "Shipped & closed" },
];
const order: Status[] = ["todo", "progress", "done"];

export function BoardDemo() {
  const [role, setRole] = useState<Role>("Owner");
  const [cards, setCards] = useState<CardItem[]>(initialCards);
  const visibleCards = cards.filter((c) => role === "Owner" || (role === "Member" && c.access === "members"));
  const hiddenCount = cards.length - visibleCards.length;
  const moveCard = (id: string, dir: -1 | 1) =>
    setCards((prev) => prev.map((c) => (c.id !== id ? c : { ...c, status: order[Math.min(2, Math.max(0, order.indexOf(c.status) + dir))] })));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl"><p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">Live demo</p><h2 className="mt-3 text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold leading-tight tracking-tight text-ink">Try the board. Then change who’s looking.</h2><p className="mt-3 text-[16px] leading-7 text-muted">Move a card to see work flow. Switch the preview role to see how membership changes what is visible.</p></div>
        <div className="rounded-full border border-line bg-bg p-1.5" role="group" aria-label="Preview as role">
          {(["Owner", "Member", "Non-member"] as Role[]).map((r) => <button key={r} onClick={() => setRole(r)} aria-pressed={role === r} className={`rounded-full px-4 py-2 text-sm font-bold transition ${role === r ? "bg-ink text-bg shadow" : "text-muted hover:text-ink"}`}>{r}</button>)}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-[13px] font-semibold"><span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-deep"><Eye size={14} /> Previewing as <b>{role}</b></span><span className="inline-flex items-center gap-1.5 rounded-full bg-bg px-3 py-1.5 text-muted"><Lock size={13} /> {hiddenCount === 0 ? "All cards visible to this role" : `${hiddenCount} ${hiddenCount === 1 ? "card" : "cards"} hidden`}</span><span className="text-[#94A3B8]">Sample project</span></div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {columns.map((col) => {
          const list = visibleCards.filter((c) => c.status === col.id);
          return (
            <section key={col.id} aria-label={col.label} className="rounded-2xl border border-line bg-bg p-3.5">
              <div className="flex items-center justify-between px-1 pb-3"><div><h3 className="text-[15px] font-extrabold text-ink">{col.label} <span className="ml-1 rounded-full bg-surface px-2 py-0.5 text-xs text-muted ring-1 ring-line">{list.length}</span></h3><p className="text-xs font-medium text-muted">{col.hint}</p></div><span className={`h-2 w-2 rounded-full ${col.id === "todo" ? "bg-[#94A3B8]" : col.id === "progress" ? "bg-btn" : "bg-[#16A34A]"}`} /></div>
              <div className="grid gap-3">
                {list.map((card) => (
                  <article key={card.id} className="rounded-xl border border-line bg-surface p-3.5 shadow-sm">
                    <div className="flex items-start justify-between gap-2"><span className="rounded-full bg-soft px-2.5 py-1 text-[11px] font-bold text-deep">{card.tag}</span>{card.access === "owner" && <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted"><Lock size={11} /> Owner only</span>}</div>
                    <h4 className="mt-3 text-[14.5px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">{card.title}</h4>
                    <div className="mt-4 flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-semibold text-muted"><span className="grid h-6 w-6 place-items-center rounded-full bg-soft text-[9px] font-extrabold text-deep">{card.initials}</span>{card.owner}</span><span className="flex gap-1"><button onClick={() => moveCard(card.id, -1)} disabled={card.status === "todo"} className="rounded-md border border-line px-2 py-1 text-xs font-bold text-ink hover:bg-bg disabled:opacity-30" aria-label={`Move ${card.title} left`}>←</button><button onClick={() => moveCard(card.id, 1)} disabled={card.status === "done"} className="rounded-md border border-line px-2 py-1 text-xs font-bold text-ink hover:bg-bg disabled:opacity-30" aria-label={`Move ${card.title} right`}>→</button></span></div>
                  </article>
                ))}
                {col.id === "todo" && hiddenCount > 0 && <div className="grid place-items-center rounded-xl border border-dashed border-line bg-surface/60 p-4 text-center"><Lock size={18} className="text-[#94A3B8]" /><p className="mt-2 text-[13px] font-bold text-muted">{hiddenCount} {hiddenCount === 1 ? "card" : "cards"} hidden</p><p className="text-xs text-muted">{role === "Non-member" ? "Only project members can see its tasks." : "Switch to Owner to reveal this work."}</p></div>}
                {list.length === 0 && <p className="rounded-xl bg-surface/60 p-4 text-center text-[13px] font-medium text-muted">No visible cards in this column.</p>}
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-4 text-center text-[13px] font-medium text-muted">Illustration with sample data. Use the arrows on a card to move it between columns.</p>
    </div>
  );
}
