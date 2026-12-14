import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn } from "@/components/motion";

export function VendorCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="rounded-2xl border bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Own a perfume boutique?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed opacity-85 sm:text-base">
            List up to 3 fragrances for free, or go Premium for unlimited listings, a Premium badge and featured
            placement on our home page.
          </p>
          <Link href="/signup" className={`${buttonVariants({ size: "lg", variant: "secondary" })} mt-7`}>
            Start selling on TwinScent
          </Link>
        </div>
      </FadeIn>
    </section>
  );
}
