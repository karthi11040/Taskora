"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { Mark } from "../Mark";

const NAV = [["Features", "/features"], ["Live demo", "/#demo"], ["How it works", "/#how"], ["Security", "/security"], ["About", "/about"], ["Contact", "/contact"]] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const close = () => setMenuOpen(false);
  return (
    <header className={`sticky top-0 z-50 border-b bg-surface/90 backdrop-blur-md transition-shadow ${scrolled ? "border-line shadow-[0_8px_30px_rgba(15,23,42,.08)]" : "border-transparent"}`}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Taskora home">
          <Mark size={36} />
          <span className="text-[22px] font-extrabold tracking-tight text-ink">Taskora</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-[14.5px] font-semibold text-muted lg:flex">
          {NAV.map(([l, h]) => <Link key={h} className="hover:text-primary" href={h}>{l}</Link>)}
        </nav>
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-bold text-ink hover:bg-soft">Log in</Link>
          <Link href="/register" className="inline-flex items-center gap-1.5 rounded-full bg-btn px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-btn-deep">Get started <ArrowRight size={16} /></Link>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink lg:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      {menuOpen && (
        <div id="mobile-menu" className="border-t border-line bg-surface px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile" className="grid gap-1 text-[15px] font-semibold text-muted">
            {NAV.map(([l, h]) => <Link key={h} href={h} onClick={close} className="rounded-xl px-3 py-3 hover:bg-bg">{l}</Link>)}
          </nav>
          <div className="mt-3 grid gap-2">
            <Link href="/login" onClick={close} className="rounded-full border border-line px-4 py-3 text-center font-bold text-ink">Log in</Link>
            <Link href="/register" onClick={close} className="rounded-full bg-btn px-4 py-3 text-center font-bold text-white">Get started</Link>
          </div>
        </div>
      )}
    </header>
  );
}
