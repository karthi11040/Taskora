"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";
// Signed-in visitors skip the landing page; signed-out visitors see it unchanged.
export default function AuthRedirect() {
  const router = useRouter();
  useEffect(() => { if (getToken()) router.replace("/dashboard"); }, [router]);
  return null;
}
