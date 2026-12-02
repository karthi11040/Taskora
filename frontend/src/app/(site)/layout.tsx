import type { ReactNode } from "react";
import Link from "next/link";
import { Mark } from "@/components/Shell";
import { PAGES } from "@/lib/site";
import "./site.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-head">
        <div className="wrap site-bar">
          <Link href="/" className="site-brand" aria-label="Taskora home"><Mark size={28} />Taskora</Link>
          <nav aria-label="Main" className="site-nav">
            {PAGES.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}
          </nav>
          <div className="site-cta">
            <Link href="/login" className="btn ghost">Log in</Link>
            <Link href="/register" className="btn primary">Get started</Link>
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-foot">
        <div className="wrap foot-grid">
          <div><Link href="/" className="site-brand"><Mark size={24} />Taskora</Link><p>Projects and tasks for small teams, with access control built in.</p></div>
          <nav aria-label="Product"><h2>Product</h2><Link href="/features">Features</Link><Link href="/security">Security</Link><Link href="/register">Get started</Link></nav>
          <nav aria-label="Company"><h2>Company</h2><Link href="/about">About</Link><Link href="/contact">Contact</Link></nav>
          <nav aria-label="Legal"><h2>Legal</h2><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
        </div>
        <div className="wrap foot-base">&copy; 2026 Taskora</div>
      </footer>
    </div>
  );
}
