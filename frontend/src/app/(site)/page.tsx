import Link from "next/link";
import AuthRedirect from "@/components/AuthRedirect";
import { meta } from "@/lib/site";

export const metadata = meta("Projects and tasks with access control built in", "Plan projects, assign tasks and track progress. Every project is visible only to its members, and every action is checked against a permission policy.", "/");

const features = [
  ["Projects with real boundaries", "Each project belongs to its members. People outside it cannot see it or its tasks."],
  ["Tasks with a clear status", "Move work through To do, In progress and Completed, with an assignee on each task."],
  ["Roles that mean something", "What a person can do is decided by a written permission policy, not by which buttons the page shows."],
  ["Email on assignment", "When a task is assigned to you, you get an email so it does not sit unseen."],
  ["A dashboard for what is open", "See open and completed work across the projects you belong to."],
  ["Quick to start", "Create an account, start a project, add the people you work with."],
];
const steps = [["Create a project", "Name it, add a description and set its status."], ["Add members and tasks", "Bring in the people who need access, then break the work into tasks and assign them."], ["Follow it through", "Update statuses as work moves and check the dashboard for what is still open."]];
const cols: [string, string[]][] = [["To do", ["Draft onboarding notes", "Review access list"]], ["In progress", ["Prepare release checklist"]], ["Completed", ["Set up project", "Invite members"]]];

export default function Home() {
  return (
    <>
      <AuthRedirect />
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Project and task tracking where access is part of the design.</h1>
            <p className="lead">Taskora keeps your projects, tasks and assignments in one place, visible only to the people who belong to them.</p>
            <div className="actions"><Link href="/register" className="btn primary">Create an account</Link><Link href="/features" className="btn">See features</Link></div>
          </div>
          <div className="board" role="img" aria-label="Illustration of a task board with three columns: To do, In progress and Completed">
            {cols.map(([h, cs]) => (
              <div key={h}><h4>{h}</h4>{cs.map((c) => <div className="c" key={c}>{c}</div>)}</div>
            ))}
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="intro"><h2 className="t">What you get</h2><p>A small set of things, done properly</p></div>
          <div className="grid3">{features.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div>
      </section>
      <section className="sec alt">
        <div className="wrap">
          <div className="intro"><h2 className="t">How it works</h2></div>
          <ol className="steps">{steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>
      <section className="sec">
        <div className="wrap grid2">
          <div><h2 className="t">Security is not a settings page</h2><p>Passwords are hashed, sessions use signed tokens, projects are member-only and every request is checked against a permission policy on the server.</p><Link href="/security">Read how it works</Link></div>
          <div><h3>Member-only by default</h3><p>A project you were not added to does not appear in lists and cannot be opened by guessing its address.</p><h3 style={{ marginTop: 20 }}>Policy, not guesswork</h3><p>Roles and permissions live in a policy file that is reviewed like code.</p></div>
        </div>
      </section>
      <section className="cta"><div className="wrap"><div><h2>Start with one project</h2><p>Taskora is in development. Create an account to try it.</p></div><Link href="/register" className="btn primary">Get started</Link></div></section>
    </>
  );
}
