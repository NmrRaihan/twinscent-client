import Link from "next/link";
import { ArrowRight, BadgeCheck, Gift, Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Float, Rise } from "@/components/motion";
import { HeroBottle } from "./hero-bottle";

const chips = [
  { icon: BadgeCheck, label: "Verified boutiques" },
  { icon: Lock, label: "Secure checkout" },
  { icon: Gift, label: "Gift ready" },
];

export function Hero() {
  return (
    <section className="hero-bg border-b">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20 lg:px-8">
        <div>
          <Rise>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold-text">Authentic fragrances</p>
          </Rise>
          <Rise delay={0.08}>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Discover Your <span className="text-gold">Signature Scent</span>
            </h1>
          </Rise>
          <Rise delay={0.16}>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore perfumes from trusted boutiques, from soft florals to deep oud. Order with confidence and have
              your next favourite fragrance delivered to your door.
            </p>
          </Rise>
          <Rise delay={0.24}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/perfumes" className={buttonVariants({ size: "lg" })}>
                Explore Fragrances <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link href="/signup" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Become a Seller
              </Link>
            </div>
          </Rise>
          <Rise delay={0.32}>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {chips.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-gold" /> {label}
                </li>
              ))}
            </ul>
          </Rise>
        </div>

        <div className="mx-auto w-full max-w-sm">
          <Float className="aspect-[260/340]">
            <HeroBottle />
          </Float>
        </div>
      </div>
    </section>
  );
}
