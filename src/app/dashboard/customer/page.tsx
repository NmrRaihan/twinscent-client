import { requireRole } from "@/lib/session";

export default async function CustomerOverview() {
  const { user } = await requireRole("customer");
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Customer dashboard</h1>
      <p className="mt-2 text-muted-foreground">Signed in as {user.name} ({user.email}). Full dashboard coming next.</p>
    </main>
  );
}
