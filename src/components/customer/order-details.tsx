"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { useFetch } from "@/lib/use-fetch";
import type { Order } from "@/lib/types";
import { ConfirmDialog } from "@/components/dashboard/modal";
import { ErrorBox, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";
import { OrderTimeline } from "./order-timeline";

export function OrderDetails({ id }: { id: string }) {
  const { data: o, loading, error, reload } = useFetch<Order>(`/api/orders/${encodeURIComponent(id)}`);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function cancel() {
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/orders/${id}/cancel`, { method: "PATCH" });
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel the order");
    } finally {
      setBusy(false);
      setConfirm(false);
      reload();
    }
  }

  return (
    <>
      <Link href="/dashboard/customer/orders" className="mb-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to my orders
      </Link>
      {loading ? (
        <TableSkeleton rows={4} />
      ) : error || !o ? (
        <ErrorBox message={error ?? "Order not found"} onRetry={reload} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <h1 className="font-display text-2xl font-semibold">Order details</h1>
                <StatusBadge status={o.status} />
              </div>
              <div className="mt-5 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {o.item?.images?.[0] && <img src={o.item.images[0]} alt="" className="h-20 w-20 rounded-lg object-cover" />}
                <div>
                  <p className="font-display text-lg font-semibold">{o.item?.itemName ?? "Removed perfume"}</p>
                  <p className="text-sm text-muted-foreground">{o.item?.brand} · {o.item?.sizeMl}ml</p>
                  {o.item && <p className="mt-1 font-semibold">{formatPrice(o.item.price)}</p>}
                </div>
              </div>
              <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-muted-foreground">Boutique</dt><dd className="font-medium">{o.vendor?.businessName || o.vendor?.name}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Requested on</dt><dd className="font-medium">{formatDate(o.createdAt)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Delivery date</dt><dd className="font-medium">{o.deliveryDate}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Delivery address</dt><dd className="font-medium">{o.deliveryAddress}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Your message</dt><dd className="font-medium">{o.message || "No message"}</dd></div>
              </dl>
              {o.status === "pending" && (
                <Button variant="outline" className="mt-6" onClick={() => setConfirm(true)}>Cancel order</Button>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5 lg:col-span-2">
            <h2 className="font-display mb-5 text-lg font-semibold">Order status</h2>
            <OrderTimeline order={o} />
          </div>
        </div>
      )}
      <ConfirmDialog open={confirm} title="Cancel this order?" text="Only pending orders can be cancelled. This cannot be undone." confirmLabel="Cancel order" loading={busy} onConfirm={cancel} onCancel={() => setConfirm(false)} />
    </>
  );
}
