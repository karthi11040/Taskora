"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login, register, setToken } from "@/lib/api";
import { Brand, ErrorMsg } from "./Shell";

export function AuthForm({ mode, email: presetEmail = "" }: { mode: "login" | "register"; email?: string }) {
  const router = useRouter();
  const reg = mode === "register";
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim(), email = String(f.get("email")).trim(), password = String(f.get("password"));
    const bad: Record<string, string> = {};
    if (reg && !name) bad.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) bad.email = "Enter a valid email address.";
    if (reg ? password.length < 12 : !password) bad.password = reg ? "Use at least 12 characters." : "Enter your password.";
    setFields(bad); setError("");
    if (Object.keys(bad).length) return;
    setBusy(true);
    if (reg) {
      const r = await register(name, email, password);
      if (!r.ok) { setBusy(false); return setError(r.message); }
    }
    const r = await login(email, password);
    setBusy(false);
    if (!r.ok) return setError(r.message);
    setToken(r.data.access_token);
    router.replace("/dashboard");
  }
  const field = (id: string, label: string, type: string, auto: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} defaultValue={id === "email" ? presetEmail : undefined} type={type} autoComplete={auto} aria-invalid={!!fields[id]} aria-describedby={fields[id] ? `${id}-e` : undefined} />
      {fields[id] && <span id={`${id}-e`} className="err">{fields[id]}</span>}
    </div>
  );
  return (
    <main className="auth ui hero-mesh"><section className="auth-card">
      <Brand />
      <h1>{reg ? "Create your account" : "Sign in to your workspace"}</h1>
      <p>{reg ? "Start with a secure account, then create your first project." : "Use your account to see your projects and tasks."}</p>
      <form onSubmit={submit} noValidate>
        {reg && field("name", "Name", "text", "name")}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", reg ? "new-password" : "current-password")}
        <ErrorMsg>{error}</ErrorMsg>
        <button className="primary" disabled={busy}>{busy ? (reg ? "Creating account…" : "Signing in…") : (reg ? "Create account" : "Sign in")}</button>
      </form>
      <p className="muted">{reg ? <>Already have an account? <Link href="/login">Sign in</Link></> : <>New to Taskora? <Link href="/register">Create an account</Link></>}</p>
    </section></main>
  );
}
