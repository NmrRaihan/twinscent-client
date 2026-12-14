import Link from "next/link";
import { FadeIn } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";
import { CATEGORY_META } from "@/lib/categories";
import type { CategoryCount } from "@/lib/types";

export function Categories({ counts }: { counts: CategoryCount[] }) {
  const map = Object.fromEntries(counts.map((c) => [c.name, c.count]));
  return (
    <section className="border-y bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Scent families" title="Explore by Scent Family" subtitle="Find your mood, from fresh citrus mornings to deep oud evenings." />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {CATEGORY_META.map(({ name, icon: Icon, blurb }, i) => (
            <FadeIn key={name} delay={i * 0.05} className="h-full">
              <Link
                href={`/perfumes?category=${encodeURIComponent(name)}`}
                className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
              >
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-gold-soft text-gold-text">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-semibold">{name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{blurb}</p>
                <p className="mt-auto pt-4 text-xs font-medium text-gold-text">
                  {map[name] ?? 0} {(map[name] ?? 0) === 1 ? "perfume" : "perfumes"}
                </p>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
