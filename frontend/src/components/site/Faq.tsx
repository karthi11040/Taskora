"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function Faq({ items }: { items: readonly (readonly [string, string])[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {items.map(([q, a], i) => {
        const open = openFaq === i;
        return (
          <div key={q}>
            <button onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`faq-${i}`} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"><span className="text-[15px] font-bold text-ink">{q}</span><ChevronDown size={19} className={`shrink-0 text-primary transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" /></button>
            {open && <p id={`faq-${i}`} className="px-5 pb-5 text-[14.5px] leading-6 text-muted [overflow-wrap:anywhere]">{a}</p>}
          </div>
        );
      })}
    </div>
  );
}
