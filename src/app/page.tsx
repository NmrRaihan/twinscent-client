import { Hero } from "@/components/home/hero";
import { Featured } from "@/components/home/featured";
import { Categories } from "@/components/home/categories";
import { WhyChoose } from "@/components/home/why-choose";
import { HowItWorks } from "@/components/home/how-it-works";
import { VendorCta } from "@/components/home/vendor-cta";
import { publicGet } from "@/lib/public-api";
import type { CategoryCount, Perfume } from "@/lib/types";

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    publicGet<Perfume[]>("/api/perfumes/featured", []),
    publicGet<CategoryCount[]>("/api/perfumes/categories", []),
  ]);
  return (
    <main>
      <Hero />
      <Featured items={featured} />
      <Categories counts={categories} />
      <WhyChoose />
      <HowItWorks />
      <VendorCta />
    </main>
  );
}
