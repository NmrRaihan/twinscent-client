import { requireRole } from "@/lib/session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// Any signed-in, non-blocked user. Each role folder then narrows access on the server.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole();
  return (
    <DashboardShell role={session.user.role as "admin" | "vendor" | "customer"} name={session.user.name} email={session.user.email}>
      {children}
    </DashboardShell>
  );
}
