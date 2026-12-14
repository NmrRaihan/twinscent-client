"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";

type Me = { subscriptionPlan: string };

/**
 * The redirect from Stripe is NOT trusted. Premium is switched on only by the verified webhook,
 * so this page polls the API until the plan is really "premium".
 */
export function PaymentSuccess() {
  const [state, setState] = useState<"checking" | "active" | "slow">("checking");

  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    async function poll() {
      tries++;
      try {
        const me = await api<Me>("/api/me");
        if (!cancelled && me.subscriptionPlan === "premium") return setState("active");
      } catch {}
      if (cancelled) return;
      if (tries >= 12) return setState("slow");
      setTimeout(poll, 2000);
    }
    poll();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      {state === "checking" && (
        <>
          <Loader2 className="mb-4 h-10 w-10 animate-spin text-gold" />
          <h1 className="font-display text-2xl font-semibold">Confirming your payment…</h1>
          <p className="mt-2 text-sm text-muted-foreground">We are waiting for Stripe to verify the payment. This takes a few seconds.</p>
        </>
      )}
      {state === "active" && (
        <>
          <CheckCircle2 className="mb-4 h-12 w-12 text-gold" />
          <h1 className="font-display text-2xl font-semibold">Welcome to Premium!</h1>
          <p className="mt-2 text-sm text-muted-foreground">Payment confirmed. You now have unlimited listings, the Premium badge and featured placement.</p>
        </>
      )}
      {state === "slow" && (
        <>
          <h1 className="font-display text-2xl font-semibold">Payment received</h1>
          <p className="mt-2 text-sm text-muted-foreground">Verification is taking longer than usual. Your plan will switch to Premium as soon as Stripe confirms it. Check your subscription page in a minute.</p>
        </>
      )}
      <Link href="/dashboard/vendor/subscription" className={`${buttonVariants()} mt-6`}>Go to subscription</Link>
    </main>
  );
}
