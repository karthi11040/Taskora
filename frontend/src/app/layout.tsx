import "./globals.css";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: { default: "Taskora", template: "%s | Taskora" }, description: "A focused project workspace" };
export default function Layout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
