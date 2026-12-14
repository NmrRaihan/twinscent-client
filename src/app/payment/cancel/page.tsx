import Link from "next/link";
import { requireRole } from "@/lib/session";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Payment Cancelled | TwinScent" };

export default async function Page() {
  await requireRole("vendor");
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl font-semibold">Payment cancelled</h1>
      <p className="mt-2 text-sm text-muted-foreground">No charge was made. You can upgrade to Premium whenever you are ready.</p>
      <Link href="/dashboard/vendor/subscription" className={`${buttonVariants()} mt-6`}>Back to subscription</Link>
    </main>
  );
}
