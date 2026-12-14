"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Crown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useFetch } from "@/lib/use-fetch";
import type { Transaction, VendorStats } from "@/lib/types";
import { ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

const PREMIUM_PRICE = "$19.99";

const FREE = ["Up to 3 active perfumes", "Basic vendor dashboard", "Order management"];
const PREMIUM = ["Unlimited active perfumes", "Premium boutique badge", "Featured placement on the home page", "Everything in Free"];

export function Subscription() {
  const stats = useFetch<VendorStats>("/api/vendor/stats");
  const history = useFetch<Transaction[]>("/api/payments/mine");
  const [loading, setLoading] = useState(false);

  async function upgrade() {
    setLoading(true);
    try {
      const { url } = await api<{ url: string }>("/api/payments/create-checkout-session", { method: "POST" });
      window.location.href = url; // Stripe Checkout
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not start checkout");
      setLoading(false);
    }
  }

  const premium = stats.data?.plan === "premium";

  return (
    <>
      <PageHeader title="Subscription" description="Choose the plan that fits your boutique." />
      {stats.loading ? (
        <TableSkeleton rows={3} />
      ) : stats.error || !stats.data ? (
        <ErrorBox message={stats.error ?? "No data"} onRetry={stats.reload} />
      ) : (
        <div className="space-y-8">
          <div className="grid max-w-4xl gap-6 md:grid-cols-2">
            <div className={`rounded-xl border bg-card p-6 ${!premium ? "border-gold" : ""}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Free</h2>
                {!premium && <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold-text">Current plan</span>}
              </div>
              <p className="mt-3 text-3xl font-semibold">$0</p>
              <ul className="mt-5 space-y-2 text-sm">
                {FREE.map((f) => <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" /> {f}</li>)}
              </ul>
              {!premium && <p className="mt-5 text-xs text-muted-foreground">{stats.data.activeSlotsUsed} of {stats.data.freeLimit} active slots used</p>}
            </div>

            <div className={`rounded-xl border bg-card p-6 ${premium ? "border-gold" : ""}`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display flex items-center gap-2 text-xl font-semibold"><Crown className="h-5 w-5 text-gold" /> Premium</h2>
                {premium && <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold-text">Current plan</span>}
              </div>
              <p className="mt-3 text-3xl font-semibold">{PREMIUM_PRICE}<span className="text-base font-normal text-muted-foreground"> / month</span></p>
              <ul className="mt-5 space-y-2 text-sm">
                {PREMIUM.map((f) => <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" /> {f}</li>)}
              </ul>
              {premium ? (
                <p className="mt-5 text-sm text-muted-foreground">
                  Active{stats.data.subscriptionExpiresAt ? ` until ${formatDate(stats.data.subscriptionExpiresAt)}` : ""}.
                </p>
              ) : (
                <Button className="mt-6 w-full" size="lg" onClick={upgrade} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loading ? "Redirecting to Stripe…" : "Upgrade to Premium"}
                </Button>
              )}
            </div>
          </div>

          <div>
            <h2 className="font-display mb-3 text-lg font-semibold">Billing history</h2>
            {history.loading ? <TableSkeleton rows={2} /> : history.error ? (
              <ErrorBox message={history.error} onRetry={history.reload} />
            ) : !history.data?.length ? (
              <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No payments yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border bg-card">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {history.data.map((t) => (
                      <tr key={t._id}>
                        <td className="px-4 py-3">{formatDate(t.createdAt)}</td>
                        <td className="px-4 py-3 capitalize">{t.plan}</td>
                        <td className="px-4 py-3">{t.amount.toFixed(2)} {t.currency.toUpperCase()}</td>
                        <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
