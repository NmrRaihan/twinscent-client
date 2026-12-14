"use client";

import { DollarSign, Package, Receipt, Store, Timer, UserRound, Users } from "lucide-react";
import { useFetch } from "@/lib/use-fetch";
import { formatPrice } from "@/lib/format";
import type { AdminStats } from "@/lib/types";
import { OrdersChart } from "@/components/dashboard/orders-chart";
import { CardsSkeleton, ErrorBox, PageHeader, StatCard } from "@/components/dashboard/ui";

export function AdminOverview() {
  const { data, loading, error, reload } = useFetch<AdminStats>("/api/admin/stats");
  return (
    <>
      <PageHeader title="Admin overview" description="Platform activity at a glance." />
      {loading ? (
        <CardsSkeleton count={8} />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Users} label="Registered users" value={data.totalUsers} />
            <StatCard icon={Store} label="Vendors" value={data.totalVendors} />
            <StatCard icon={UserRound} label="Customers" value={data.totalCustomers} />
            <StatCard icon={Package} label="Total perfumes" value={data.totalItems} />
            <StatCard icon={Timer} label="Pending perfumes" value={data.pendingItems} hint="Waiting for review" />
            <StatCard icon={Receipt} label="Transactions" value={data.totalTransactions} />
            <StatCard icon={DollarSign} label="Revenue" value={formatPrice(data.revenue)} hint="Paid subscriptions" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border bg-card p-5">
              <h2 className="font-display mb-4 text-lg font-semibold">Perfumes by status</h2>
              <OrdersChart
                data={{
                  pending: data.itemsByStatus.pending ?? 0,
                  approved: data.itemsByStatus.approved ?? 0,
                  rejected: data.itemsByStatus.rejected ?? 0,
                  inactive: data.itemsByStatus.inactive ?? 0,
                }}
              />
            </div>
            <div className="rounded-xl border bg-card p-5">
              <h2 className="font-display mb-4 text-lg font-semibold">Users by role</h2>
              <OrdersChart data={{ vendors: data.totalVendors, customers: data.totalCustomers }} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
