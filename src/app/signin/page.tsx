import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = { title: "Sign In | TwinScent" };

export default async function SignInPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="mb-1 text-3xl font-semibold" style={{ fontFamily: "var(--font-playfair)" }}>Welcome back</h1>
      <p className="mb-6 text-sm text-muted-foreground">Sign in to your TwinScent account.</p>
      <Suspense>
        <SignInForm />
      </Suspense>
    </main>
  );
}
