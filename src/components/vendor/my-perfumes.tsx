"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { useFetch } from "@/lib/use-fetch";
import type { Perfume } from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/dashboard/modal";
import { EmptyState, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

const STATUSES = ["", "pending", "approved", "rejected", "inactive"] as const;

export function MyPerfumes() {
  const [status, setStatus] = useState<string>("");
  const { data, loading, error, reload } = useFetch<Perfume[]>(`/api/vendor/items${status ? `?status=${status}` : ""}`);
  const [viewing, setViewing] = useState<Perfume | null>(null);
  const [deleting, setDeleting] = useState<Perfume | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggle(item: Perfume) {
    try {
      const res = await api<{ message: string }>(`/api/vendor/items/${item._id}/availability`, {
        method: "PATCH",
        body: { available: item.status !== "approved" },
      });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update availability");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/vendor/items/${deleting._id}`, { method: "DELETE" });
      toast.success(res.message);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete the perfume");
    } finally {
      setBusy(false);
    }
  }

  const canToggle = (i: Perfume) => i.status === "approved" || (i.status === "inactive" && i.deactivatedBy === "vendor");

  return (
    <>
      <PageHeader
        title="My perfumes"
        description="Manage your listings. Only approved perfumes are visible to customers."
        action={<Link href="/dashboard/vendor/items/new" className={buttonVariants()}><Plus className="mr-2 h-4 w-4" /> Add perfume</Link>}
      />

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
        <EmptyState title="No perfumes here yet" text="Add your first fragrance to start receiving orders." action={<Link href="/dashboard/vendor/items/new" className={buttonVariants()}>Add perfume</Link>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Perfume</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((item) => (
                <tr key={item._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.images?.[0]} alt="" className="h-12 w-12 rounded-md bg-muted object-cover" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.itemName}</p>
                        <p className="truncate text-xs text-muted-foreground">{item.brand} · {item.sizeMl}ml</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{item.category}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(item.price)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                    {item.status === "rejected" && <p className="mt-1 text-[11px] text-muted-foreground">Edit to resubmit</p>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setViewing(item)} aria-label="View details"><Eye className="h-4 w-4" /></Button>
                      <Link href={`/dashboard/vendor/items/${item._id}/edit`} className={buttonVariants({ size: "sm", variant: "outline" })} aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                      {canToggle(item) && (
                        <Button size="sm" variant="outline" onClick={() => toggle(item)} aria-label={item.status === "approved" ? "Make unavailable" : "Make available"} title={item.status === "approved" ? "Make unavailable" : "Make available"}>
                          <Power className="h-4 w-4" />
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setDeleting(item)} aria-label="Delete"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.itemName ?? ""} wide>
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {viewing.images.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="aspect-square rounded-md object-cover" />
              ))}
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div><dt className="text-xs text-muted-foreground">Brand</dt><dd>{viewing.brand}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Category</dt><dd>{viewing.category}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Price</dt><dd>{formatPrice(viewing.price)} / {viewing.sizeMl}ml</dd></div>
              <div><dt className="text-xs text-muted-foreground">Location</dt><dd>{viewing.location}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Status</dt><dd><StatusBadge status={viewing.status} /></dd></div>
              <div><dt className="text-xs text-muted-foreground">Created</dt><dd>{formatDate(viewing.createdAt)}</dd></div>
            </dl>
            <p className="whitespace-pre-line text-muted-foreground">{viewing.description}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete this perfume?"
        text={`"${deleting?.itemName}" will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
