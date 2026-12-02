import { meta, CONTACT_EMAIL } from "@/lib/site";
export const metadata = meta("Contact", "Contact the Taskora team by email.", "/contact");
export default function Page() {
  return (
    <>
      <section className="page-head hero-mesh"><div className="wrap"><h1>Contact</h1><p className="lead">Questions, feedback or a security report: write to us.</p></div></section>
      <div className="wrap prose">
        <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. For security reports, put &ldquo;Security&rdquo; in the subject line.</p>
        <p><a className="btn primary lg" href={`mailto:${CONTACT_EMAIL}`}>Email us</a></p>
      </div>
    </>
  );
}
