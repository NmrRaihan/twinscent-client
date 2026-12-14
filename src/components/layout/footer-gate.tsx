"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./footer";

// Dashboards have their own layout, so no marketing footer there
export function FooterGate() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;
  return <Footer />;
}
