import { Suspense } from "react";
import { BrowseClient } from "@/components/perfume/browse-client";

export const metadata = { title: "Browse Perfumes | TwinScent" };

export default function BrowsePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-text">The collection</p>
        <h1 className="section-title">Browse Perfumes</h1>
        <p className="mt-2 text-muted-foreground">Search, filter and sort fragrances from verified boutiques.</p>
      </div>
      <Suspense>
        <BrowseClient />
      </Suspense>
    </main>
  );
}
