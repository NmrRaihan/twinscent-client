import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata = { title: "Sign Up | TwinScent" };

export default async function SignUpPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="mb-1 text-3xl font-semibold" style={{ fontFamily: "var(--font-playfair)" }}>Create your account</h1>
      <p className="mb-6 text-sm text-muted-foreground">Join TwinScent as a customer or a perfume boutique.</p>
      <SignUpForm />
    </main>
  );
}
