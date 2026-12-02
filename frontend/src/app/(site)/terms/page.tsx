import { meta, CONTACT_EMAIL } from "@/lib/site";
export const metadata = meta("Terms", "Terms of use for Taskora.", "/terms");
export default function Page() {
  return (
    <>
      <section className="page-head hero-mesh"><div className="wrap"><h1>Terms</h1><p className="lead">The basic rules for using the service.</p></div></section>
      <div className="wrap prose">
        <h2>Use of the service</h2><p>Use Taskora lawfully and do not attempt to access data you are not permitted to see.</p>
        <h2>Your content</h2><p>You keep ownership of what you add. You allow us to store and process it to provide the service.</p>
        <h2>Availability</h2><p>The service is provided as is, without warranty, and may change or be unavailable.</p>
        <h2>Contact</h2><p>Questions about these terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </div>
    </>
  );
}
