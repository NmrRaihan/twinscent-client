"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { authClient, useSession } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/api";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type Role = "admin" | "vendor" | "customer";

const roleLink: Record<Role, { href: string; label: string }> = {
  vendor: { href: "/dashboard/vendor/items", label: "My Perfumes" },
  customer: { href: "/dashboard/customer/orders", label: "My Orders" },
  admin: { href: "/dashboard/admin/users", label: "Manage Users" },
};

function Avatar({ name, image }: { name: string; image?: string | null }) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt="" className="h-8 w-8 rounded-full object-cover" referrerPolicy="no-referrer" />;
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
      {name.trim().charAt(0).toUpperCase() || "U"}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession(); // reactive: updates right after sign in/out
  const user = session?.user;
  const role = (user?.role as Role | undefined) ?? undefined;

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDropOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const links = [
    { href: "/", label: "Home" },
    { href: "/perfumes", label: "Browse Perfumes" },
    ...(user && role && roleLink[role] ? [roleLink[role]] : []),
  ];

  async function logout() {
    setDropOpen(false);
    setMenuOpen(false);
    await authClient.signOut();
    clearApiToken();
    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-foreground ${
                isActive(l.href) ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {l.label}
              {isActive(l.href) && <span className="mt-0.5 block h-0.5 rounded bg-gold" />}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isPending ? (
            <span className="hidden h-9 w-24 animate-pulse rounded-md bg-muted sm:block" />
          ) : user ? (
            <div className="relative" ref={dropRef}>
              <button
                type="button"
                onClick={() => setDropOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border py-1 pl-1 pr-2 transition-colors hover:bg-muted"
                aria-haspopup="menu"
                aria-expanded={dropOpen}
              >
                <Avatar name={user.name} image={user.image} />
                <span className="hidden max-w-[110px] truncate text-sm font-medium sm:block">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              {dropOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-lg border bg-popover shadow-lg">
                  <div className="border-b px-4 py-3">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-medium capitalize text-gold-text">
                      {role}
                    </span>
                  </div>
                  <Link role="menuitem" href="/dashboard" onClick={() => setDropOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link role="menuitem" href={`/dashboard/${role}/profile`} onClick={() => setDropOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted">
                    <Settings className="h-4 w-4" /> Profile Settings
                  </Link>
                  <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2 border-t px-4 py-2.5 text-sm text-destructive hover:bg-muted">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/signin" className={buttonVariants({ variant: "ghost" })}>Sign In</Link>
              <Link href="/signup" className={buttonVariants()}>Sign Up</Link>
            </div>
          )}

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-md border md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t bg-background px-4 pb-4 md:hidden">
          <nav className="flex flex-col py-2" aria-label="Mobile">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
                className={`rounded-md px-3 py-3 text-sm font-medium ${isActive(l.href) ? "bg-muted text-foreground" : "text-muted-foreground"}`}>
                {l.label}
              </Link>
            ))}
          </nav>
          {!isPending && !user && (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link href="/signin" onClick={() => setMenuOpen(false)} className={buttonVariants({ variant: "outline" })}>Sign In</Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className={buttonVariants()}>Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
