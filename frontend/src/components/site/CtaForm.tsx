"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

// No signup list: the email only prefills the real register form.
export function CtaForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const v = email.trim();
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError("Enter a valid email address to continue.");
    router.push(v ? `/register?email=${encodeURIComponent(v)}` : "/register");
  }
  return (
    <>
      <form onSubmit={submit} className="mx-auto mt-7 flex max-w-lg flex-col gap-2 sm:flex-row" noValidate>
        <label className="sr" htmlFor="cta-email">Email address</label>
        <input id="cta-email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "cta-err" : undefined} placeholder="you@company.com" className="h-12 flex-1 rounded-full border border-white/20 bg-white px-5 text-[15px] font-medium text-[#0F172A] outline-none placeholder:text-[#64748B] focus:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
        <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-btn px-6 text-[15px] font-bold text-white hover:bg-[#6366F1]">Get started <ArrowRight size={17} /></button>
      </form>
      {error && <p id="cta-err" role="alert" className="mx-auto mt-4 max-w-lg rounded-xl bg-[#7F1D1D] px-4 py-3 text-sm font-semibold text-[#FEE2E2]">{error}</p>}
    </>
  );
}
