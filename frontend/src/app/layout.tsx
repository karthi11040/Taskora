import "./globals.css";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/site";
const font = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font", display: "swap" });
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: { default: "Taskora", template: "%s | Taskora" }, description: "A focused project workspace" };
export default function Layout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en" className={font.variable}><body>{children}</body></html>; }
