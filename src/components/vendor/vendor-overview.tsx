"use client";

import Link from "next/link";
import { ClipboardList, Crown, Sparkles, Timer, Package } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useFetch } from "@/lib/use-fetch";
import type { VendorStats } from "@/lib/types";
import { OrdersChart } from "@/components/dashboard/orders-chart";
import { CardsSkeleton, ErrorBox, PageHeader, StatCard } from "@/components/dashboard/ui";

export function VendorOverview() {
  const { data, loading, error, reload } = useFetch<VendorStats>("/api/vendor/stats");

  return (
    <>
      <PageHeader title="Vendor overview" description="A quick look at your boutique." />
      {loading ? (
        <CardsSkeleton count={5} />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard icon={Package} label="Total perfumes" value={data.totalItems} />
            <StatCard icon={Sparkles} label="Active perfumes" value={data.activeItems} hint="Approved and visible" />
            <StatCard icon={Timer} label="Pending orders" value={data.pendingOrders} />
            <StatCard icon={ClipboardList} label="Accepted orders" value={data.acceptedOrders} />
            <StatCard
              icon={Crown}
              label="Current plan"
              value={<span className="capitalize">{data.plan}</span>}
              hint={data.plan === "free" ? `${data.activeSlotsUsed}/${data.freeLimit} active slots used` : "Unlimited listings"}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border bg-card p-5 lg:col-span-2">
              <h2 className="font-display mb-4 text-lg font-semibold">Orders by status</h2>
              <OrdersChart data={data.ordersByStatus} />
            </div>
            <div className="rounded-xl border bg-card p-5">
              <h2 className="font-display mb-2 text-lg font-semibold">Quick actions</h2>
              <div className="mt-4 flex flex-col gap-2">
                <Link href="/dashboard/vendor/items/new" className={buttonVariants()}>Add a perfume</Link>
                <Link href="/dashboard/vendor/orders" className={buttonVariants({ variant: "outline" })}>Review orders</Link>
                {data.plan === "free" && (
                  <Link href="/dashboard/vendor/subscription" className={buttonVariants({ variant: "secondary" })}>
                    <Crown className="mr-2 h-4 w-4" /> Upgrade to Premium
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
