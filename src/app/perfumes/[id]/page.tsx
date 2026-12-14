import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Crown, MapPin, SearchX, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Gallery } from "@/components/perfume/gallery";
import { OrderForm } from "@/components/perfume/order-form";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/format";
import type { Perfume } from "@/lib/types";

export const metadata = { title: "Perfume Details | TwinScent" };

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

function Problem({ title, text }: { title: string; text: string }) {
  return (
    <main className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <SearchX className="mb-3 h-10 w-10 text-gold" />
      <h1 className="font-display text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      <Link href="/perfumes" className={`${buttonVariants()} mt-6`}>Browse perfumes</Link>
    </main>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">{children}</p>;
}

export default async function PerfumeDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Private page: logged-out visitors go to Sign In and come back here afterwards
  const session = await getSession();
  if (!session) redirect(`/signin?next=${encodeURIComponent(`/perfumes/${id}`)}`);
  if (session.user.isBlocked) redirect("/blocked");

  const res = await fetch(`${API_URL}/api/perfumes/${encodeURIComponent(id)}`, { cache: "no-store" }).catch(() => null);
  if (!res) return <Problem title="Couldn't load this perfume" text="The server is not reachable right now. Please try again in a moment." />;
  if (res.status === 400) return <Problem title="Invalid perfume link" text="This perfume ID is not valid. Please check the link or browse our collection." />;
  if (res.status === 404) return <Problem title="Perfume not available" text="This perfume does not exist or is no longer available." />;
  if (!res.ok) return <Problem title="Something went wrong" text="We couldn't load this perfume. Please try again." />;

  const item = (await res.json()) as Perfume;
  const role = session.user.role;
  const isOwner = String(item.vendor?._id) === session.user.id;
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Boutique";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/perfumes" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to perfumes
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery images={item.images} alt={item.itemName} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-medium text-gold-text">{item.category}</span>
            {item.vendor?.isPremium && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                <Crown className="h-3 w-3" /> Premium boutique
              </span>
            )}
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold-text">{item.brand}</p>
          <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">{item.itemName}</h1>
          <p className="mt-3 text-3xl font-semibold">
            {formatPrice(item.price)} <span className="text-base font-normal text-muted-foreground">/ {item.sizeMl}ml</span>
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" /> {item.location}
          </p>

          <h2 className="font-display mt-8 text-lg font-semibold">About this fragrance</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">{item.description}</p>

          {/* Vendor info */}
          <div className="mt-8 flex items-center gap-4 rounded-xl border bg-card p-4">
            {item.vendor?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.vendor.image} alt="" className="h-12 w-12 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold-text"><Store className="h-5 w-5" /></span>
            )}
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Sold by</p>
              <p className="truncate font-semibold">{vendorName}</p>
              <p className="truncate text-sm text-muted-foreground">{item.location}</p>
            </div>
          </div>

          {/* Order */}
          <div className="mt-8 rounded-xl border bg-card p-5 sm:p-6">
            <h2 className="font-display mb-4 text-xl font-semibold">Order this perfume</h2>
            {role === "customer" ? (
              <OrderForm itemId={item._id} itemName={item.itemName} price={item.price} sizeMl={item.sizeMl} />
            ) : role === "vendor" ? (
              <Notice>{isOwner ? "This is your own listing, so you cannot order it." : "Vendor accounts cannot place orders. Please use a customer account to order."}</Notice>
            ) : (
              <Notice>Admin accounts cannot place customer orders.</Notice>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
