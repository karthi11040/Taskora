import { meta, CONTACT_EMAIL } from "@/lib/site";
export const metadata = meta("About", "Why Taskora exists and what it is built to do.", "/about");
export default function Page() {
  return (
    <>
      <section className="page-head hero-mesh"><div className="wrap"><h1>About</h1><p className="lead">A focused tool for tracking work, built with access control from the start.</p></div></section>
      <div className="wrap prose">
        <p>Taskora is a project and task manager for small teams. It was built backend first, with authentication and permissions designed before the interface, and it keeps that order.</p>
        <p>The aim is modest: let a team plan projects, assign tasks and see progress, without exposing any of it to people who should not see it.</p>
        <p>It is under active development, so the feature set is small on purpose.</p>
      </div>
    </>
  );
}
