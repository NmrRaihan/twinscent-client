"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList, Crown, LayoutDashboard, Menu, PlusCircle, Receipt, ShoppingBag,
  Sparkles, UserCog, Users, X, type LucideIcon,
} from "lucide-react";

type Role = "admin" | "vendor" | "customer";
type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean; exclude?: string };

const NAV: Record<Role, NavItem[]> = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/vendor/items", label: "My Perfumes", icon: Sparkles, exclude: "/dashboard/vendor/items/new" },
    { href: "/dashboard/vendor/items/new", label: "Add Perfume", icon: PlusCircle, exact: true },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ClipboardList },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: UserCog },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/items", label: "Manage Perfumes", icon: Sparkles },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: UserCog },
  ],
};

export function DashboardShell({ role, name, email, children }: { role: Role; name: string; email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV[role];

  const isActive = (i: NavItem) =>
    i.exact ? pathname === i.href : pathname.startsWith(i.href) && !(i.exclude && pathname.startsWith(i.exclude));

  const links = (
    <nav className="flex flex-col gap-1 p-4" aria-label="Dashboard">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isActive(i) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <i.icon className="h-4 w-4" /> {i.label}
        </Link>
      ))}
    </nav>
  );

  const userCard = (
    <div className="border-t p-4">
      <p className="truncate text-sm font-semibold">{name}</p>
      <p className="truncate text-xs text-muted-foreground">{email}</p>
      <span className="mt-2 inline-block rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-medium capitalize text-gold-text">{role}</span>
    </div>
  );

  return (
    <div className="flex w-full">
      {/* Desktop sidebar */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col justify-between overflow-y-auto border-r bg-card lg:flex">
        {links}
        {userCard}
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile bar */}
        <div className="flex items-center gap-3 border-b px-4 py-3 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open dashboard menu" className="flex h-9 w-9 items-center justify-center rounded-md border">
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-medium capitalize">{role} dashboard</span>
        </div>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[55] lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-72 flex-col justify-between overflow-y-auto bg-card shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b px-4 py-4">
                <span className="font-display text-lg font-semibold">Dashboard</span>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
              </div>
              {links}
            </div>
            {userCard}
          </div>
        </div>
      )}
    </div>
  );
}
