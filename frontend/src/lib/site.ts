import type { Metadata } from "next";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://taskora.example";
export const CONTACT_EMAIL = "hello@taskora.example";
export const PAGES = [["/features", "Features"], ["/security", "Security"], ["/about", "About"], ["/contact", "Contact"]] as const;
export const ROUTES = ["/", "/features", "/security", "/about", "/contact", "/privacy", "/terms"];
export function meta(title: string, description: string, path: string): Metadata {
  return { title, description, alternates: { canonical: path }, openGraph: { title: `${title} | Taskora`, description, url: path, siteName: "Taskora", type: "website" } };
}
