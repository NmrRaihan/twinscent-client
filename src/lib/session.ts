import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "admin" | "vendor" | "customer";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Server-side guard: unauthenticated -> /signin, blocked -> /blocked, wrong role -> own dashboard */
export async function requireRole(role?: Role) {
  const session = await getSession();
  if (!session) redirect("/signin");
  if (session.user.isBlocked) redirect("/blocked");
  if (role && session.user.role !== role) redirect("/dashboard");
  return session;
}
