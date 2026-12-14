import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";

// Sends each user to the dashboard of their own role
export default async function DashboardIndex() {
  const session = await requireRole();
  redirect(`/dashboard/${session.user.role}`);
}
