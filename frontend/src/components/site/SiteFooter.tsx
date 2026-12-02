import Link from "next/link";
import { Mark } from "../Mark";

const COLS: [string, [string, string][]][] = [
  ["Product", [["Features", "/features"], ["Live demo", "/#demo"], ["Security", "/security"], ["Get started", "/register"]]],
  ["Company", [["About", "/about"], ["How it works", "/#how"], ["Contact", "/contact"]]],
  ["Legal", [["Privacy", "/privacy"], ["Terms", "/terms"], ["Security", "/security"]]],
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5" aria-label="Taskora home"><Mark size={36} /><span className="text-[20px] font-extrabold tracking-tight text-ink">Taskora</span></Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">Project and task tracking where access is part of the design. Keep the right work visible to the right people.</p>
        </div>
        {COLS.map(([h, links]) => (
          <nav key={h} aria-label={h}>
            <h2 className="text-sm font-extrabold text-ink">{h}</h2>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">{links.map(([l, href]) => <li key={l}><Link className="hover:text-primary" href={href}>{l}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line py-5 text-center text-[13px] font-medium text-muted">&copy; 2026 Taskora. All rights reserved.</div>
    </footer>
  );
}
