"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useFetch } from "@/lib/use-fetch";
import type { Order } from "@/lib/types";
import { ConfirmDialog } from "@/components/dashboard/modal";
import { EmptyState, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

const STATUSES = ["", "pending", "accepted", "rejected", "cancelled"] as const;

export function VendorOrders() {
  const [status, setStatus] = useState<string>("");
  const { data, loading, error, reload } = useFetch<Order[]>(`/api/vendor/orders${status ? `?status=${status}` : ""}`);
  const [rejecting, setRejecting] = useState<Order | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function act(order: Order, next: "accepted" | "rejected") {
    setBusyId(order._id);
    try {
      const res = await api<{ message: string }>(`/api/vendor/orders/${order._id}/status`, { method: "PATCH", body: { status: next } });
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update the order");
    } finally {
      setBusyId(null);
      setRejecting(null);
      reload(); // always refresh: a 409 means the order changed (e.g. customer cancelled)
    }
  }

  return (
    <>
      <PageHeader title="Customer orders" description="Accept or reject incoming orders. Only pending orders can be changed, once." />

      <div className="mb-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button key={s || "all"} type="button" onClick={() => setStatus(s)}
            className={`rounded-full border px-3.5 py-1.5 text-sm capitalize transition-colors ${status === s ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            {s || "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No orders yet" text="Orders from customers will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Perfume</th>
                <th className="px-4 py-3">Delivery</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((o) => (
                <tr key={o._id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.customer?.name ?? "Customer"}</p>
                    <p className="text-xs text-muted-foreground">{o.customer?.email}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Ordered {formatDate(o.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {o.item?.images?.[0] && <img src={o.item.images[0]} alt="" className="h-10 w-10 rounded-md object-cover" />}
                      <div>
                        <p className="font-medium">{o.item?.itemName ?? "Removed perfume"}</p>
                        <p className="text-xs text-muted-foreground">{o.item?.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.deliveryDate}</p>
                    <p className="max-w-[220px] text-xs text-muted-foreground">{o.deliveryAddress}</p>
                  </td>
                  <td className="max-w-[200px] px-4 py-3 text-muted-foreground">{o.message || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3">
                    {o.status === "pending" ? (
                      <div className="flex justify-end gap-2">
                        <Button size="sm" disabled={busyId === o._id} onClick={() => act(o, "accepted")}><Check className="mr-1 h-4 w-4" /> Accept</Button>
                        <Button size="sm" variant="outline" disabled={busyId === o._id} onClick={() => setRejecting(o)}><X className="mr-1 h-4 w-4" /> Reject</Button>
                      </div>
                    ) : (
                      <p className="text-right text-xs text-muted-foreground">No actions</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!rejecting}
        title="Reject this order?"
        text="The customer will see the order as rejected. This cannot be undone."
        confirmLabel="Reject order"
        loading={!!busyId}
        onConfirm={() => rejecting && act(rejecting, "rejected")}
        onCancel={() => setRejecting(null)}
      />
    </>
  );
}
