"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ChevronLeft, ChevronRight, Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { CATEGORY_META } from "@/lib/categories";
import type { Perfume } from "@/lib/types";
import { PerfumeCard } from "./perfume-card";

type Resp = { data: Perfume[]; total: number; page: number; pages: number };

const selectCls =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="aspect-[4/5] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function BrowseClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const q = sp.get("q") ?? "";
  const category = sp.get("category") ?? "";
  const location = sp.get("location") ?? "";
  const sort = sp.get("sort") ?? "newest";
  const minPrice = sp.get("minPrice") ?? "";
  const maxPrice = sp.get("maxPrice") ?? "";
  const page = Math.max(parseInt(sp.get("page") ?? "1") || 1, 1);

  // text inputs are debounced into the URL so results are shareable
  const [search, setSearch] = useState(q);
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);
  const [locations, setLocations] = useState<string[]>([]);
  const [state, setState] = useState<{ loading: boolean; error: string | null; res: Resp | null }>({
    loading: true,
    error: null,
    res: null,
  });

  function setParams(updates: Record<string, string>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== q || min !== minPrice || max !== maxPrice)
        setParams({ q: search.trim(), minPrice: min, maxPrice: max, page: "" });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, min, max]);

  useEffect(() => {
    api<{ locations: string[] }>("/api/perfumes/meta", { auth: false })
      .then((m) => setLocations(m.locations))
      .catch(() => {});
  }, []);

  const key = sp.toString();
  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (category) qs.set("category", category);
    if (location) qs.set("location", location);
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    qs.set("sort", sort);
    qs.set("page", String(page));
    qs.set("limit", "9");
    api<Resp>(`/api/perfumes?${qs}`, { auth: false })
      .then((res) => !cancelled && setState({ loading: false, error: null, res }))
      .catch((e: Error) => !cancelled && setState({ loading: false, error: e.message, res: null }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const hasFilters = !!(q || category || location || minPrice || maxPrice || sort !== "newest");
  function reset() {
    setSearch("");
    setMin("");
    setMax("");
    router.replace(pathname, { scroll: false });
  }

  const { loading, error, res } = state;

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* Filters */}
      <aside className="h-fit space-y-5 rounded-xl border bg-card p-5 lg:sticky lg:top-24">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, brand, notes…" className="pl-9" aria-label="Search perfumes" />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="category">Scent family</label>
          <select id="category" className={selectCls} value={category} onChange={(e) => setParams({ category: e.target.value, page: "" })}>
            <option value="">All families</option>
            {CATEGORY_META.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="location">Location</label>
          <select id="location" className={selectCls} value={location} onChange={(e) => setParams({ location: e.target.value, page: "" })}>
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-medium">Price range (USD)</span>
          <div className="flex items-center gap-2">
            <Input type="number" min={0} inputMode="numeric" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price" />
            <span className="text-muted-foreground">–</span>
            <Input type="number" min={0} inputMode="numeric" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="sort">Sort by</label>
          <select id="sort" className={selectCls} value={sort} onChange={(e) => setParams({ sort: e.target.value === "newest" ? "" : e.target.value, page: "" })}>
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>

        {hasFilters && (
          <Button type="button" variant="outline" className="w-full" onClick={reset}>
            <X className="mr-2 h-4 w-4" /> Clear filters
          </Button>
        )}
      </aside>

      {/* Results */}
      <section aria-live="polite">
        {!loading && res && !error && (
          <p className="mb-4 text-sm text-muted-foreground">
            {res.total} {res.total === 1 ? "perfume" : "perfumes"} found
          </p>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-dashed p-12 text-center">
            <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-destructive" />
            <p className="font-display text-lg font-semibold">We couldn&apos;t load the perfumes</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <Button className="mt-5" onClick={() => setParams({ _r: String(Date.now()) })}>Try again</Button>
          </div>
        ) : res && res.data.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12 text-center">
            <SearchX className="mx-auto mb-3 h-8 w-8 text-gold" />
            <p className="font-display text-lg font-semibold">No perfumes match your search</p>
            <p className="mt-1 text-sm text-muted-foreground">Try different keywords or clear some filters.</p>
            {hasFilters && <Button className="mt-5" onClick={reset}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {res?.data.map((item) => <PerfumeCard key={item._id} item={item} />)}
            </div>
            {res && res.pages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) })}>
                  <ChevronLeft className="mr-1 h-4 w-4" /> Prev
                </Button>
                <span className="text-sm text-muted-foreground">Page {page} of {res.pages}</span>
                <Button variant="outline" size="sm" disabled={page >= res.pages} onClick={() => setParams({ page: String(page + 1) })}>
                  Next <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
