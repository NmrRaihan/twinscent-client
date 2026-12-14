import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";
import { PerfumeCard } from "@/components/perfume/perfume-card";
import type { Perfume } from "@/lib/types";

export function Featured({ items }: { items: Perfume[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Featured"
        title="Featured Perfumes"
        subtitle="Hand-picked fragrances from our approved boutiques, with Premium boutiques shown first."
      />
      {items.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <FadeIn key={item._id} delay={Math.min(i, 5) * 0.06} className="h-full">
                <PerfumeCard item={item} />
              </FadeIn>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/perfumes" className={buttonVariants({ variant: "outline", size: "lg" })}>
              View all perfumes <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </>
      ) : (
        <div className="mx-auto max-w-md rounded-xl border border-dashed p-10 text-center">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold" />
          <p className="font-display text-lg font-semibold">New fragrances are on their way</p>
          <p className="mt-1 text-sm text-muted-foreground">Our boutiques are preparing their collections. Check back soon.</p>
          <Link href="/perfumes" className={`${buttonVariants()} mt-5`}>Browse perfumes</Link>
        </div>
      )}
    </section>
  );
}
