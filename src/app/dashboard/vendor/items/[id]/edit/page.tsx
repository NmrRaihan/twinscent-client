import { EditPerfume } from "@/components/vendor/edit-perfume";

export const metadata = { title: "Edit Perfume | TwinScent" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditPerfume id={id} />;
}
