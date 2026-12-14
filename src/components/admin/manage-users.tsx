"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Ban, CheckCircle2, Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useDebounce } from "@/lib/use-debounce";
import { useFetch } from "@/lib/use-fetch";
import type { AdminUser } from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/dashboard/modal";
import { EmptyState, ErrorBox, PageHeader, TableSkeleton } from "@/components/dashboard/ui";

const selectCls = "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Avatar({ u }: { u: AdminUser }) {
  return u.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={u.image} alt="" className="h-9 w-9 rounded-full object-cover" referrerPolicy="no-referrer" />
  ) : (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{u.name.charAt(0).toUpperCase()}</span>
  );
}

export function ManageUsers() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const dq = useDebounce(q.trim());
  const params = new URLSearchParams();
  if (dq) params.set("q", dq);
  if (role) params.set("role", role);
  const qs = params.toString();
  const { data, loading, error, reload } = useFetch<AdminUser[]>(`/api/admin/users${qs ? `?${qs}` : ""}`);

  const [viewing, setViewing] = useState<AdminUser | null>(null);
  const [target, setTarget] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmBlock() {
    if (!target) return;
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/admin/users/${target._id}/block`, { method: "PATCH", body: { blocked: !target.isBlocked } });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update the user");
    } finally {
      setBusy(false);
      setTarget(null);
    }
  }

  return (
    <>
      <PageHeader title="Manage users" description="Search, filter, block or unblock accounts. Blocked users cannot use protected features." />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className="pl-9" aria-label="Search users" />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className={selectCls} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="vendor">Vendors</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorBox message={error ?? "No data"} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No users found" text="Try a different search or role filter." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar u={u} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{u.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.createdAt ? formatDate(u.createdAt) : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${u.isBlocked ? "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"}`}>
                      {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => setViewing(u)} aria-label="View details"><Eye className="h-4 w-4" /></Button>
                      {u.role !== "admin" && (
                        <Button size="sm" variant="outline" onClick={() => setTarget(u)}>
                          {u.isBlocked ? <><CheckCircle2 className="mr-1 h-4 w-4" /> Unblock</> : <><Ban className="mr-1 h-4 w-4" /> Block</>}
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

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="User details">
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-3"><Avatar u={viewing} /><div><p className="font-semibold">{viewing.name}</p><p className="text-sm text-muted-foreground">{viewing.email}</p></div></div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-muted-foreground">Role</dt><dd className="capitalize">{viewing.role}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Status</dt><dd>{viewing.isBlocked ? "Blocked" : "Active"}</dd></div>
              {viewing.role === "vendor" && (
                <>
                  <div><dt className="text-xs text-muted-foreground">Business</dt><dd>{viewing.businessName || "—"}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Plan</dt><dd className="capitalize">{viewing.subscriptionPlan || "free"}</dd></div>
                  {viewing.subscriptionExpiresAt && <div><dt className="text-xs text-muted-foreground">Plan renews/ends</dt><dd>{formatDate(viewing.subscriptionExpiresAt)}</dd></div>}
                </>
              )}
              <div><dt className="text-xs text-muted-foreground">Joined</dt><dd>{viewing.createdAt ? formatDate(viewing.createdAt) : "—"}</dd></div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!target}
        title={target?.isBlocked ? "Unblock this user?" : "Block this user?"}
        text={target?.isBlocked ? `${target?.name} will be able to sign in and use the platform again.` : `${target?.name} will be signed out of protected features and cannot sign in until unblocked.`}
        confirmLabel={target?.isBlocked ? "Unblock" : "Block"}
        loading={busy}
        onConfirm={confirmBlock}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
