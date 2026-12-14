"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useFetch } from "@/lib/use-fetch";
import type { Order } from "@/lib/types";
import { ConfirmDialog } from "@/components/dashboard/modal";
import { Pills } from "@/components/dashboard/pills";
import { EmptyState, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

const STATUSES = ["", "pending", "accepted", "rejected", "cancelled"] as const;

export function MyOrders() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch<Order[]>(`/api/orders/mine${status ? `?status=${status}` : ""}`);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmCancel() {
    if (!cancelling) return;
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/orders/${cancelling._id}/cancel`, { method: "PATCH" });
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel the order");
    } finally {
      setBusy(false);
      setCancelling(null);
      reload();
    }
  }

  return (
    <>
      <PageHeader title="My orders" description="Only pending orders can be cancelled." />
      <Pills options={STATUSES} value={status} onChange={setStatus} />

      {loading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No orders yet" text="Find a fragrance you love and place your first order." action={<Link href="/perfumes" className={buttonVariants()}>Browse perfumes</Link>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Perfume</th>
                <th className="px-4 py-3">Boutique</th>
                <th className="px-4 py-3">Delivery</th>
                <th className="px-4 py-3">Requested</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((o) => (
                <tr key={o._id} className="align-top">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {o.item?.images?.[0] && <img src={o.item.images[0]} alt="" className="h-12 w-12 rounded-md object-cover" />}
                      <div>
                        <p className="font-medium">{o.item?.itemName ?? "Removed perfume"}</p>
                        <p className="text-xs text-muted-foreground">{o.item?.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{o.vendor?.businessName || o.vendor?.name || "Boutique"}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.deliveryDate}</p>
                    <p className="max-w-[220px] text-xs text-muted-foreground">{o.deliveryAddress}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/dashboard/customer/orders/${o._id}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
                        <Eye className="mr-1 h-4 w-4" /> Details
                      </Link>
                      {o.status === "pending" && (
                        <Button size="sm" variant="outline" onClick={() => setCancelling(o)}>
                          <X className="mr-1 h-4 w-4" /> Cancel
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!cancelling}
        title="Cancel this order?"
        text="Only pending orders can be cancelled. This cannot be undone."
        confirmLabel="Cancel order"
        loading={busy}
        onConfirm={confirmCancel}
        onCancel={() => setCancelling(null)}
      />
    </>
  );
}
