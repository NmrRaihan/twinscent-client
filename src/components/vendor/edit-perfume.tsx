"use client";

import { useFetch } from "@/lib/use-fetch";
import type { Perfume } from "@/lib/types";
import { ErrorBox, PageHeader, TableSkeleton } from "@/components/dashboard/ui";
import { PerfumeForm } from "./perfume-form";

export function EditPerfume({ id }: { id: string }) {
  const { data, loading, error, reload } = useFetch<Perfume>(`/api/vendor/items/${encodeURIComponent(id)}`);
  return (
    <>
      <PageHeader title="Edit perfume" description="Update the details of your listing." />
      {loading ? <TableSkeleton rows={4} /> : error || !data ? <ErrorBox message={error ?? "Not found"} onRetry={reload} /> : <PerfumeForm initial={data} />}
    </>
  );
}
