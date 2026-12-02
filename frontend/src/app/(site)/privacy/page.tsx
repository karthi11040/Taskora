import { meta, CONTACT_EMAIL } from "@/lib/site";
export const metadata = meta("Privacy", "How Taskora handles personal information.", "/privacy");
export default function Page() {
  return (
    <>
      <section className="page-head hero-mesh"><div className="wrap"><h1>Privacy</h1><p className="lead">What we collect and why, in plain terms.</p></div></section>
      <div className="wrap prose">
        <h2>What we collect</h2><ul><li>Account details: name, email address and a hashed password.</li><li>Content you create: projects, tasks and membership.</li></ul>
        <h2>How we use it</h2><p>To run the service, authenticate you and send task assignment emails. We do not sell personal information.</p>
        <h2>Retention and deletion</h2><p>Data is kept while your account is active. Contact us to request deletion.</p>
        <h2>Questions</h2><p>Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </div>
    </>
  );
}
