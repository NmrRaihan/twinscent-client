"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Eye, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_META } from "@/lib/categories";
import { formatDate, formatPrice } from "@/lib/format";
import { useDebounce } from "@/lib/use-debounce";
import { useFetch } from "@/lib/use-fetch";
import type { Perfume } from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/dashboard/modal";
import { Pills } from "@/components/dashboard/pills";
import { EmptyState, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

const STATUSES = ["", "pending", "approved", "rejected", "inactive"] as const;
const selectCls = "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ManageItems() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const dq = useDebounce(q.trim());
  const params = new URLSearchParams();
  if (dq) params.set("q", dq);
  if (status) params.set("status", status);
  if (category) params.set("category", category);
  const qs = params.toString();
  const { data, loading, error, reload } = useFetch<Perfume[]>(`/api/admin/items${qs ? `?${qs}` : ""}`);

  const [viewing, setViewing] = useState<Perfume | null>(null);
  const [deleting, setDeleting] = useState<Perfume | null>(null);
  const [busy, setBusy] = useState(false);

  async function setItemStatus(item: Perfume, next: string) {
    try {
      const res = await api<{ message: string }>(`/api/admin/items/${item._id}/status`, { method: "PATCH", body: { status: next } });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update the status");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/admin/items/${deleting._id}`, { method: "DELETE" });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete the perfume");
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  return (
    <>
      <PageHeader title="Manage perfumes" description="Review submissions, change the status of published perfumes, or remove inappropriate ones." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, brand or location" className="pl-9" aria-label="Search perfumes" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORY_META.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>
      <Pills options={STATUSES} value={status} onChange={setStatus} />

      {loading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No perfumes found" text="Try a different search or filter." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Perfume</th>
                <th className="px-4 py-3">Vendor</th>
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
                        <p className="truncate text-xs text-muted-foreground">{item.brand} · {item.location}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{item.vendor?.businessName || item.vendor?.name || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{item.category}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(item.price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {item.status === "pending" ? (
                        <>
                          <Button size="sm" onClick={() => setItemStatus(item, "approved")}><Check className="mr-1 h-4 w-4" /> Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => setItemStatus(item, "rejected")}><X className="mr-1 h-4 w-4" /> Reject</Button>
                        </>
                      ) : (
                        <select
                          aria-label="Change status"
                          value={item.status}
                          onChange={(e) => setItemStatus(item, e.target.value)}
                          className={`${selectCls} h-8 capitalize`}
                        >
                          {["pending", "approved", "rejected", "inactive"].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setViewing(item)} aria-label="View details"><Eye className="h-4 w-4" /></Button>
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
              <div><dt className="text-xs text-muted-foreground">Vendor</dt><dd>{viewing.vendor?.businessName || viewing.vendor?.name}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Submitted</dt><dd>{formatDate(viewing.createdAt)}</dd></div>
            </dl>
            <p className="whitespace-pre-line text-muted-foreground">{viewing.description}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete this perfume?"
        text={`"${deleting?.itemName}" will be permanently removed from the platform.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
