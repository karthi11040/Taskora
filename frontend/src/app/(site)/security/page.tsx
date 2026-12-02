import { meta, CONTACT_EMAIL } from "@/lib/site";
export const metadata = meta("Security", "How Taskora protects accounts and data: hashed passwords, JWT sessions, member-only projects, permission policies, rate limiting and security headers.", "/security");
export default function Page() {
  return (
    <>
      <section className="page-head hero-mesh"><div className="wrap"><h1>Security</h1><p className="lead">The controls that exist in Taskora today, and nothing more.</p></div></section>
      <div className="wrap prose">
        <h2>Password hashing</h2><p>Passwords are stored as salted hashes. They cannot be read back.</p>
        <h2>JWT sessions</h2><p>After login the API issues a signed JSON Web Token with an expiry. Requests without a valid token are rejected.</p>
        <h2>Member-only visibility</h2><p>Project and task queries are limited to projects you belong to. Other projects do not appear in lists, and direct requests for them are refused.</p>
        <h2>Permission policies</h2><p>A YAML policy maps roles to actions. The server checks it on each request, so hiding a button is never the only control.</p>
        <h2>Rate limiting</h2><p>The API limits repeated requests to slow down password guessing and abuse.</p>
        <h2>Security headers</h2><p>Responses include standard browser security headers.</p>
        <h2>What this is not</h2><p>Taskora has not been through a third-party audit or certification. Report a problem to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </div>
    </>
  );
}
