import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, FolderKanban, KanbanSquare, Layers, Lock, Mail, Play, ShieldCheck, Sparkles, Users, Zap, type LucideIcon } from "lucide-react";
import AuthRedirect from "@/components/AuthRedirect";
import { BoardDemo } from "@/components/site/BoardDemo";
import { CtaForm } from "@/components/site/CtaForm";
import { Faq } from "@/components/site/Faq";
import { meta } from "@/lib/site";

export const metadata = meta("Projects and tasks with access control built in", "Plan projects, assign tasks and track progress. Every project is visible only to its members, and every action is checked against a permission policy.", "/");

const features: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: FolderKanban, title: "Projects with real boundaries", desc: "Every project has its own members and tasks. Nothing leaks across projects, and nothing is visible by accident." },
  { icon: KanbanSquare, title: "Tasks with a clear status", desc: "To Do, In Progress and Completed. One shared source of truth for what is open, who owns it, and what happens next." },
  { icon: Users, title: "Roles that mean something", desc: "What a person can do is decided by a written permission policy enforced on the server — not by hiding buttons and hoping for the best." },
  { icon: Mail, title: "Email on assignment", desc: "When a task is assigned to you, you get an email. No one has to chase updates or wonder what changed." },
  { icon: Layers, title: "A dashboard for what is open", desc: "See open and completed work across your projects at a glance, then dive into the project that needs attention today." },
  { icon: Zap, title: "Quick to start", desc: "Create an account, start a project, add the people you work with and assign the first task. No setup ceremony required." },
];
const faqs = [
  ["Who can see a project?", "Only its members. Membership is checked on the server before any project, task or assignment is returned."],
  ["What can each role do?", "Project owners manage the project and its members; members create tasks and update the ones they created or are assigned. The permission policy defines each action and the server enforces it."],
  ["How do assignment emails work?", "When a task is assigned to you, Taskora emails you so it does not sit unseen."],
] as const;
const inside = [["Projects", "Named, described and member-only."], ["Tasks", "TODO, IN_PROGRESS or COMPLETED, with an assignee."], ["Permissions", "A policy file the server checks on every request."]] as const;
const steps = [["01", "Create a project", "Give the work a name and a purpose. Your project starts private — membership is the boundary."], ["02", "Add members and tasks", "Add the right people, assign work, and let Taskora send an email when a task has an owner."], ["03", "Follow it through", "Move tasks from To Do to Completed and see open work clearly, without chasing updates."]];
const h2 = "mt-3 text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold leading-tight tracking-tight text-ink";
const eyebrow = "text-sm font-extrabold uppercase tracking-[0.16em] text-primary";

export default function Home() {
  return (
    <>
      <AuthRedirect />
      {/* HERO */}
      <section className="hero-mesh overflow-x-clip border-b border-line">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-10 text-center sm:px-6 sm:pt-14 lg:px-8 lg:pb-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C7D2FE] bg-surface px-3.5 py-1.5 text-[12px] font-bold tracking-wide text-deep shadow-sm"><Sparkles size={14} aria-hidden="true" /> NEW <span className="h-1 w-1 rounded-full bg-[#94A3B8]" /> ROLE-BASED ACCESS BUILT IN</span>
          <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.35rem,6vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink">Project and task tracking where <span className="text-primary">access</span> is part of the design.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-7 text-muted sm:text-lg">Taskora keeps your projects, tasks and assignments in one place, visible only to the people who belong to them.</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-btn px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(79,70,229,.25)] hover:bg-btn-deep sm:w-auto">Create an account <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/features" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-[15px] font-bold text-ink hover:border-[#94A3B8] sm:w-auto"><Play size={16} className="fill-primary text-primary" aria-hidden="true" /> See features</Link>
          </div>
          <p className="mt-4 text-[13px] font-semibold text-muted">Member-only projects <span className="mx-1 text-[#94A3B8]">•</span> Email on assignment <span className="mx-1 text-[#94A3B8]">•</span> Quick to set up</p>

          <div className="relative mx-auto mt-12 max-w-5xl lg:mt-16">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_32px_70px_rgba(15,23,42,.18)]">
              <div className="flex items-center gap-2 border-b border-line bg-bg px-4 py-3"><span className="h-2.5 w-2.5 rounded-full bg-[#F87171]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" /><span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" /><span className="ml-2 hidden items-center gap-1.5 rounded-md bg-surface px-3 py-1 text-[11px] font-semibold text-muted ring-1 ring-line sm:flex"><Lock size={11} aria-hidden="true" /> Taskora</span></div>
              <Image src="/hero.webp" width={1920} height={1280} priority sizes="(min-width:1024px) 1024px, 100vw" alt="Taskora dashboard showing project tasks, statuses and team activity" className="block h-auto w-full object-cover" />
            </div>
            <div className="float-card absolute -left-2 top-8 hidden items-center gap-3 rounded-2xl border border-line bg-surface/95 p-3 pr-4 text-left shadow-xl md:flex lg:-left-10"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#DCFCE7] text-[#15803D]"><Check size={18} aria-hidden="true" /></span><div><p className="text-[13px] font-bold text-ink">Invite members — Done</p><p className="text-[11px] font-medium text-muted">Everyone sees only their projects</p></div></div>
            <div className="float-card-2 absolute -right-2 top-1/3 hidden items-center gap-3 rounded-2xl border border-line bg-surface/95 p-3 pr-4 text-left shadow-xl md:flex lg:-right-8"><span className="grid h-9 w-9 place-items-center rounded-full bg-soft text-primary"><Mail size={18} aria-hidden="true" /></span><div><p className="text-[13px] font-bold text-ink">Task assigned to you</p><p className="text-[11px] font-medium text-muted">Email sent on assignment</p></div></div>
            <div className="float-card absolute -bottom-5 left-6 hidden items-center gap-3 rounded-2xl border border-line bg-[#0F172A] p-3 pr-5 text-left shadow-xl md:flex"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white"><FolderKanban size={18} aria-hidden="true" /></span><div><p className="text-[13px] font-bold text-white">Sample project</p><p className="text-[11px] font-medium text-[#CBD5E1]">Illustration with sample data</p></div></div>
          </div>

          <div className="mx-auto mt-14 flex max-w-4xl flex-col items-center justify-between gap-6 sm:flex-row sm:text-left">
            <div className="flex items-center gap-3"><div className="flex -space-x-2.5" aria-hidden="true">{[["O", "#4F46E5"], ["M", "#6D28D9"], ["T", "#0369A1"]].map(([n, c]) => <span key={n} className="grid h-9 w-9 place-items-center rounded-full border-2 border-surface text-[11px] font-bold text-white shadow-sm" style={{ background: c }}>{n}</span>)}</div><div><p className="text-sm font-bold text-ink">Built for small teams</p><p className="text-xs font-medium text-muted">Focused work, without the noise</p></div></div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
              {[["3", "task statuses"], ["Member-only", "projects"], ["Email", "on assignment"], ["Policy", "enforced on server"]].map(([n, l]) => <div key={l} className="text-center sm:text-left"><p className="text-[22px] font-extrabold leading-none text-ink">{n}</p><p className="mt-1 text-xs font-semibold text-muted">{l}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      {/* STRIP */}
      <section className="border-b border-line bg-surface py-8" aria-label="What is inside">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 sm:px-6 lg:flex-row lg:justify-between lg:px-8"><p className="text-[12px] font-bold uppercase tracking-[0.18em] text-muted">Built for focused teams</p><div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[15px] font-extrabold tracking-[0.14em] text-muted"><span>PROJECTS</span><span>TASKS</span><span>MEMBERS</span><span>PERMISSIONS</span><span>DASHBOARD</span></div></div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl"><p className={eyebrow}>What you get</p><h2 className={h2}>Everything a small team needs. Nothing it doesn’t.</h2><p className="mt-3 text-[16px] leading-7 text-muted">Clear projects, clear tasks, and access rules your whole team can understand.</p></div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => <article key={f.title} className="card-lift rounded-2xl border border-line bg-surface p-6 shadow-[0_2px_10px_rgba(15,23,42,.03)]"><span className="grid h-12 w-12 place-items-center rounded-xl bg-soft text-primary"><f.icon size={24} aria-hidden="true" /></span><h3 className="mt-5 text-[18px] font-bold leading-snug text-ink">{f.title}</h3><p className="mt-2 text-[14.5px] leading-6 text-muted [overflow-wrap:anywhere]">{f.desc}</p></article>)}
          </div>
        </div>
      </section>

      {/* LIVE DEMO */}
      <section id="demo" className="border-y border-line bg-surface py-16 sm:py-20"><BoardDemo /></section>

      {/* HOW IT WORKS */}
      <section id="how" className="bg-bg py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:px-8">
          <div>
            <p className={eyebrow}>How it works</p>
            <h2 className={h2}>From idea to shared progress, in three steps.</h2>
            <div className="relative mt-9 space-y-7 border-l-2 border-[#C7D2FE] pl-7 sm:pl-8">
              {steps.map(([num, title, desc]) => <div key={num} className="relative"><span className="absolute -left-[43px] grid h-8 w-8 place-items-center rounded-full bg-btn text-[12px] font-extrabold text-white shadow sm:-left-[47px]">{num}</span><h3 className="text-[18px] font-bold text-ink">{title}</h3><p className="mt-1.5 text-[14.5px] leading-6 text-muted [overflow-wrap:anywhere]">{desc}</p></div>)}
            </div>
            <Link href="/register" className="mt-8 inline-flex items-center gap-2 font-bold text-primary hover:text-deep">Start your first project <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className="relative">
            <Image src="/team.webp" width={1920} height={1280} sizes="(min-width:1024px) 600px, 100vw" alt="Small team collaborating around a table while planning project work" className="aspect-[4/3] w-full rounded-2xl border border-line object-cover shadow-[0_24px_50px_rgba(15,23,42,.14)]" />
            <div className="absolute -bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 pr-5 shadow-xl sm:left-6"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#DCFCE7] text-[#15803D]"><CheckCircle2 size={22} aria-hidden="true" /></span><div><p className="text-sm font-bold text-ink">For small teams</p><p className="text-xs leading-4 text-muted">Everyone sees their work. Nothing more, nothing less.</p></div></div>
          </div>
        </div>
      </section>

      {/* SECURITY + FAQ */}
      <section id="security" className="border-y border-line bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div><p className={eyebrow}>Security</p><h2 className={h2}>Security is not a settings page.</h2><p className="mt-3 text-[16px] leading-7 text-muted">Access is checked where it matters — on the server, for every request — so the rules hold even when the interface changes.</p><ul className="mt-6 space-y-3.5">{["Passwords are hashed", "Sessions use signed tokens", "Projects are member-only", "Every request is checked against a permission policy on the server"].map((item) => <li key={item} className="flex items-start gap-3 text-[15px] font-semibold text-muted"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#DCFCE7] text-[#15803D]"><Check size={14} strokeWidth={3} aria-hidden="true" /></span><span className="[overflow-wrap:anywhere]">{item}</span></li>)}</ul><Link href="/security" className="mt-6 inline-flex items-center gap-1.5 font-bold text-primary hover:text-deep">Read how it works <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
            <Image src="/security.webp" width={1920} height={1280} sizes="(min-width:1024px) 600px, 100vw" alt="Security illustration showing a shield protecting project members" className="h-auto w-full rounded-2xl border border-line bg-bg object-cover shadow-[0_20px_45px_rgba(15,23,42,.10)]" />
          </div>
          <div className="mt-10 flex flex-wrap gap-2">{["Member-only by default", "Policy not guesswork", "Roles in a policy file reviewed like code"].map((pill) => <span key={pill} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 py-2 text-[13px] font-bold text-muted"><ShieldCheck size={15} className="text-primary" aria-hidden="true" />{pill}</span>)}</div>

          <div id="faq" className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <div><h3 className="text-[22px] font-extrabold text-ink">Questions, answered</h3><p className="mt-2 text-[14.5px] leading-6 text-muted">The access model is simple on purpose. If a question is missing, <Link href="/contact" className="font-bold text-primary underline">contact the team</Link> and we will explain the policy.</p></div>
            <Faq items={faqs} />
          </div>
        </div>
      </section>

      {/* WHY IT WORKS (replaces testimonials with factual statements) */}
      <section className="bg-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="max-w-2xl"><p className={eyebrow}>What is inside</p><h2 className={h2}>Less chasing. More shipping.</h2></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">{inside.map(([t, d], i) => <figure key={t} className="card-lift flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm"><blockquote className="flex-1 text-[15.5px] font-medium leading-7 text-muted [overflow-wrap:anywhere]">{d}</blockquote><figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5"><span className="grid h-11 w-11 place-items-center rounded-full text-[13px] font-extrabold text-white" style={{ background: ["#4F46E5", "#6D28D9", "#0369A1"][i] }}>{t[0]}</span><span className="block text-sm font-bold text-ink">{t}</span></figcaption></figure>)}</div></div>
      </section>

      {/* CTA */}
      <section id="get-started" className="bg-bg px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#0F172A] px-5 py-12 text-center shadow-2xl sm:px-10 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-[#C7D2FE]"><Sparkles size={13} aria-hidden="true" /> START WITH ONE PROJECT</span>
          <h2 className="mx-auto mt-5 max-w-2xl text-[clamp(1.9rem,4vw,3rem)] font-extrabold leading-tight tracking-tight text-white">Start with one project</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15.5px] leading-7 text-[#CBD5E1]">Taskora is in development. Create an account to try it.</p>
          <CtaForm />
          <p className="mt-4 text-xs font-medium text-[#CBD5E1]">Your email only prefills the sign-up form. Questions? <Link href="/contact" className="underline">Contact us</Link>.</p>
        </div>
      </section>
    </>
  );
}
