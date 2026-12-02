"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getToken, me, setToken, type User } from "@/lib/api";

const UserCtx = createContext<User | null>(null);
export const useUser = () => useContext(UserCtx)!;

export function Mark({ size = 24 }: { size?: number }) {
  // Green disc backing keeps the cream rows legible on light backgrounds.
  return <svg width={size} height={size} viewBox="353 358 900 900" aria-hidden="true"><circle cx="803" cy="808" r="450" fill="#3F6B4B" /><g fill="#F7E3CC"><rect x="503" y="630" width="598" height="41" /><rect x="777" y="671" width="53" height="70" /><rect x="636" y="740" width="334" height="41" /><rect x="675" y="847" width="255" height="41" /><rect x="675" y="953" width="208" height="41" /></g><path d="M905 945L925 985L993 905" fill="none" stroke="#F7E3CC" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export function Brand() { return <div className="brand"><Mark size={28} />Taskora</div>; }

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const out = () => router.replace("/login");
    window.addEventListener("taskora:unauthorized", out);
    if (!getToken()) { out(); return () => window.removeEventListener("taskora:unauthorized", out); }
    me().then((r) => { if (r.ok) setUser(r.data); else if (r.status !== 401) out(); });
    return () => window.removeEventListener("taskora:unauthorized", out);
  }, [router]);
  useEffect(() => setOpen(false), [path]);
  if (!user) return <p className="center" role="status">Loading…</p>;
  const nav = [["/dashboard", "Dashboard"], ["/projects", "Projects"]];
  return (
    <UserCtx.Provider value={user}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="shell">
        <aside className={`side${open ? " open" : ""}`} aria-label="Primary">
          <Brand />
          <nav>{nav.map(([href, label]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{label}</Link>)}</nav>
        </aside>
        <div className="main-col">
          <header className="top">
            <button className="ghost menu" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}>☰</button>
            <span className="grow" />
            <span className="who">{user.name}</span>
            <button className="ghost" onClick={() => { setToken(null); router.replace("/login"); }}>Log out</button>
          </header>
          <main id="main" className="content">{children}</main>
        </div>
      </div>
    </UserCtx.Provider>
  );
}

export const StatusBadge = ({ value }: { value: string }) => <span className={`badge s-${value.toLowerCase()}`}>{value.replace("_", " ")}</span>;
export const ErrorMsg = ({ children }: { children?: ReactNode }) => children ? <p className="err" role="alert">{children}</p> : null;
