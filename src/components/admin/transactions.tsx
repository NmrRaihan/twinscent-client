"use client";

import { useFetch } from "@/lib/use-fetch";
import { formatDate } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { EmptyState, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

/** Read-only on purpose: there are no edit or delete controls (and no such API routes) for payment records. */
export function Transactions() {
  const { data, loading, error, reload } = useFetch<Transaction[]>("/api/admin/transactions");
  return (
    <>
      <PageHeader title="Transactions" description="Vendor subscription payments. Records are read-only." />
      {loading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No transactions yet" text="Premium subscription payments will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((t) => (
                <tr key={t._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{t.vendor?.businessName || t.vendor?.name || "Unknown vendor"}</p>
                    <p className="text-xs text-muted-foreground">{t.vendor?.email}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{t.plan}</td>
                  <td className="px-4 py-3 font-medium">{t.amount.toFixed(2)} {t.currency.toUpperCase()}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
