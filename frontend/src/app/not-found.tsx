import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return <div className="nf"><h1>Page not found</h1><p>That address does not exist.</p><Link href="/" className="btn primary lg">Back to home</Link></div>;
}
