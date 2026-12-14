import { requireRole } from "@/lib/session";

export default async function AdminOverview() {
  const { user } = await requireRole("admin");
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Admin dashboard</h1>
      <p className="mt-2 text-muted-foreground">Signed in as {user.name} ({user.email}). Full dashboard coming next.</p>
    </main>
  );
}
