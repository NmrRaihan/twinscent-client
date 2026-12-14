import { PageHeader } from "@/components/dashboard/ui";
import { PerfumeForm } from "@/components/vendor/perfume-form";

export const metadata = { title: "Add Perfume | TwinScent" };

export default function Page() {
  return (
    <>
      <PageHeader title="Add a perfume" description="Submit a new fragrance for admin approval." />
      <PerfumeForm />
    </>
  );
}
