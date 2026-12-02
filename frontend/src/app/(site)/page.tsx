import Link from "next/link";
import Image from "next/image";
import AuthRedirect from "@/components/AuthRedirect";
import { meta } from "@/lib/site";

export const metadata = meta("Projects and tasks with access control built in", "Plan projects, assign tasks and track progress. Every project is visible only to its members, and every action is checked against a permission policy.", "/");

const I = (d: string) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const features = [
  ["Projects with real boundaries", "Each project belongs to its members. People outside it cannot see it or its tasks.", "M4 7h16v12H4zM8 7V5h8v2"],
  ["Tasks with a clear status", "Move work through To do, In progress and Completed, with an assignee on each task.", "M5 6h14M5 12h14M5 18h8"],
  ["Roles that mean something", "What a person can do is decided by a written permission policy, not by which buttons the page shows.", "M12 3l8 3v6c0 4.5-3.4 7.7-8 9-4.6-1.3-8-4.5-8-9V6z"],
  ["Email on assignment", "When a task is assigned to you, you get an email so it does not sit unseen.", "M4 6h16v12H4zM4 7l8 6 8-6"],
  ["A dashboard for what is open", "See open and completed work across the projects you belong to.", "M5 20V10M12 20V4M19 20v-7"],
  ["Quick to start", "Create an account, start a project, add the people you work with.", "M13 3L5 14h6l-1 7 8-11h-6z"],
];
const steps = [["Create a project", "Name it, add a description and set its status."], ["Add members and tasks", "Bring in the people who need access, then break the work into tasks and assign them."], ["Follow it through", "Update statuses as work moves and check the dashboard for what is still open."]];
const faqs = [["Who can see a project?", "Only its members. Membership is checked on the server before any project, task or assignment is returned."], ["What can each role do?", "What each role may do is defined in a permission policy that the server enforces on every request."], ["How do assignment emails work?", "When a task is assigned to you, Taskora emails you so it does not sit unseen."]];
const cols: [string, string, string[]][] = [["TODO", "#6B7266", ["Draft onboarding notes", "Review access list"]], ["IN PROGRESS", "#3F6B4B", ["Prepare release checklist"]], ["COMPLETED", "#B8863F", ["Set up project", "Invite members"]]];

function Board() {
  return (
    <svg className="board" viewBox="0 0 540 360" role="img" aria-label="Illustration of a task board with three columns, TODO, IN PROGRESS and COMPLETED, holding sample task cards">
      <rect x="1" y="1" width="538" height="358" rx="16" fill="#fff" stroke="#E7DCC8" />
      <path d="M1 41V17a16 16 0 0 1 16-16h506a16 16 0 0 1 16 16v24z" fill="#F7E3CC" />
      <circle cx="22" cy="21" r="5" fill="#D9C9AC" /><circle cx="40" cy="21" r="5" fill="#D9C9AC" /><circle cx="58" cy="21" r="5" fill="#D9C9AC" />
      <text x="270" y="25" textAnchor="middle" fontSize="12" fill="#4F5B52">Sample project (illustration)</text>
      {cols.map(([h, c, cs], i) => (
        <g key={h} transform={`translate(${16 + i * 172} 58)`}>
          <rect width="164" height="286" rx="10" fill="#FBF6EE" />
          <rect x="12" y="14" width="8" height="8" rx="2" fill={c} />
          <text x="28" y="22" fontSize="11" fontWeight="700" letterSpacing=".6" fill="#1C2B21">{h}</text>
          {cs.map((s, j) => (
            <g key={s} transform={`translate(10 ${38 + j * 74})`}>
              <rect width="144" height="62" rx="8" fill="#fff" stroke="#E7DCC8" />
              <rect x="1" y="8" width="4" height="46" rx="2" fill={c} />
              <text x="16" y="25" fontSize="12" fontWeight="600" fill="#1C2B21">{s}</text>
              <rect x="16" y="38" width={h === "COMPLETED" ? 60 : 84} height="6" rx="3" fill="#E7DCC8" />
              <circle cx="124" cy="43" r="8" fill={c} opacity=".2" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <AuthRedirect />
      <section className="hero">
        <div className="wrap">
          <div className="hero-copy">
            <p className="pill">Role-based access built in</p>
            <h1>Project and task tracking where access is part of the design.</h1>
            <p className="lead">Taskora keeps your projects, tasks and assignments in one place, visible only to the people who belong to them.</p>
            <div className="actions"><Link href="/register" className="btn primary">Create an account</Link><Link href="/features" className="btn">See features</Link></div>
          </div>
          <figure className="board-fig"><Board /><figcaption>Illustration with sample tasks.</figcaption></figure>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="intro"><p className="eyebrow">What you get</p><h2 className="t">A small set of things, done properly</h2></div>
          <div className="grid3">{features.map(([t, d, ic]) => <div className="fcard" key={t}><span className="ico">{I(ic)}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div>
      </section>
      <section className="sec alt">
        <div className="wrap">
          <div className="intro"><p className="eyebrow">How it works</p><h2 className="t">Three steps from empty to tracked</h2></div>
          <div className="split">
            <ol className="steps">{steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
            <Image className="photo" src="/team.webp" width={1200} height={800} sizes="(max-width:820px) 100vw, 520px" alt="Four colleagues around a laptop planning project work" />
          </div>
        </div>
      </section>
      <section className="secband">
        <div className="wrap grid2">
          <div><p className="eyebrow">Security</p><h2 className="t">Security is not a settings page</h2><p>Passwords are hashed, sessions use signed tokens, projects are member-only and every request is checked against a permission policy on the server.</p><Link href="/security" className="lnk">Read how it works</Link></div>
          <div className="pts"><div><h3>Member-only by default</h3><p>A project you were not added to does not appear in lists and cannot be opened by guessing its address.</p></div><div><h3>Policy, not guesswork</h3><p>Roles and permissions live in a policy file that is reviewed like code.</p></div></div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap faq-wrap">
          <div><p className="eyebrow">Questions</p><h2 className="t">Questions, answered</h2><p>The access model is simple on purpose. If something is missing, <Link href="/contact" className="lnk">contact us</Link>.</p></div>
          <div className="faq">{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>
      <section className="cta"><div className="wrap"><div><h2>Start with one project</h2><p>Taskora is in development. Create an account to try it.</p></div><Link href="/register" className="btn primary">Get started</Link></div></section>
    </>
  );
}
