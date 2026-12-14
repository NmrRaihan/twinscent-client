import { requireRole } from "@/lib/session";

// Only vendors may open this section (checked on the server, URL tampering redirects away)
export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("vendor");
  return <>{children}</>;
}
