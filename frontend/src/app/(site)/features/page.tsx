import Link from "next/link";
import { meta, CONTACT_EMAIL } from "@/lib/site";
export const metadata = meta("Features", "What Taskora does: projects, tasks, roles, assignment emails and a dashboard.", "/features");
export default function Page() {
  return (
    <>
      <section className="page-head hero-mesh"><div className="wrap"><h1>Features</h1><p className="lead">What is in Taskora today.</p></div></section>
      <div className="wrap prose">
        <h2>Projects</h2><p>Create projects with a name, description and status. A project is visible only to its owner and members.</p>
        <h2>Tasks</h2><p>Add tasks to a project, assign them to a member and move them between To do, In progress and Completed.</p>
        <h2>Roles and permissions</h2><p>What each role may do is defined in a YAML policy that the server enforces on every request.</p>
        <h2>Assignment emails</h2><p>Assignees are emailed when a task is assigned to them.</p>
        <h2>Dashboard</h2><p>See open work and project progress in one view, built only from projects you can access.</p>
        <h2>Not included</h2><p>Taskora has no billing, no public sharing links and no third-party sign-in.</p>
        <p><Link href="/register" className="btn primary lg">Create an account</Link></p>
      </div>
    </>
  );
}
