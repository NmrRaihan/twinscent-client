import { requireRole } from "@/lib/session";

// Any signed-in, non-blocked user. Role layouts below narrow it further.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireRole();
  return <>{children}</>;
}
