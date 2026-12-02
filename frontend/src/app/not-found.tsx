import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return <div className="nf"><h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Page not found</h1><p>That address does not exist.</p><Link href="/" className="btn primary">Back to home</Link></div>;
}
