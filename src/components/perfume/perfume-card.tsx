import Link from "next/link";
import { Crown, MapPin, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Perfume } from "@/lib/types";

/** Equal-height card: fixed image ratio, clamped text, button pinned to the bottom */
export function PerfumeCard({ item }: { item: Perfume }) {
  const image = item.images?.[0];
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Boutique";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={item.itemName} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground"><Sparkles className="h-10 w-10" /></div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
          {item.category}
        </span>
        {item.vendor?.isPremium && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
            <Crown className="h-3 w-3" /> Premium
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">{item.brand}</p>
        <h3 className="font-display line-clamp-1 text-lg font-semibold">{item.itemName}</h3>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="line-clamp-1">{item.location}</span>
        </p>
        <p className="line-clamp-1 text-sm text-muted-foreground">by {vendorName}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <p>
            <span className="text-lg font-semibold">{formatPrice(item.price)}</span>
            <span className="text-xs text-muted-foreground"> / {item.sizeMl}ml</span>
          </p>
          <Link href={`/perfumes/${item._id}`} className={buttonVariants({ size: "sm" })}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
