import { requireRole } from "@/lib/session";

// Only admins may open this section (checked on the server, URL tampering redirects away)
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  return <>{children}</>;
}
