import { requireRole } from "@/lib/session";

// Only customers may open this section (checked on the server, URL tampering redirects away)
export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  await requireRole("customer");
  return <>{children}</>;
}
