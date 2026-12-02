import { AuthForm } from "@/components/AuthForm";
// ?email= prefills the form (used by the home page call-to-action).
export default async function Register({ searchParams }: { searchParams: Promise<{ email?: string | string[] }> }) {
  const { email } = await searchParams;
  return <AuthForm mode="register" email={typeof email === "string" ? email.slice(0, 254) : ""} />;
}
