"use client";

import Link from "next/link";
import { CheckCircle2, ShoppingBag, Timer, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useFetch } from "@/lib/use-fetch";
import type { CustomerStats } from "@/lib/types";
import { OrdersChart } from "@/components/dashboard/orders-chart";
import { CardsSkeleton, ErrorBox, PageHeader, StatCard } from "@/components/dashboard/ui";

export function CustomerOverview() {
  const { data, loading, error, reload } = useFetch<CustomerStats>("/api/orders/stats");
  return (
    <>
      <PageHeader title="My overview" description="Track your fragrance orders at a glance." />
      {loading ? (
        <CardsSkeleton />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={ShoppingBag} label="Total orders" value={data.total} />
            <StatCard icon={Timer} label="Pending" value={data.pending} />
            <StatCard icon={CheckCircle2} label="Accepted" value={data.accepted} />
            <StatCard icon={XCircle} label="Rejected" value={data.rejected} />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border bg-card p-5 lg:col-span-2">
              <h2 className="font-display mb-4 text-lg font-semibold">Orders by status</h2>
              <OrdersChart data={{ pending: data.pending, accepted: data.accepted, rejected: data.rejected, cancelled: data.cancelled }} />
            </div>
            <div className="rounded-xl border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Quick actions</h2>
              <div className="mt-4 flex flex-col gap-2">
                <Link href="/perfumes" className={buttonVariants()}>Browse perfumes</Link>
                <Link href="/dashboard/customer/orders" className={buttonVariants({ variant: "outline" })}>View my orders</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
