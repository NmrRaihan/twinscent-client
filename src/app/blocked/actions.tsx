"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/api";

export function BlockedActions() {
  const router = useRouter();
  return (
    <Button
      onClick={async () => {
        await authClient.signOut();
        clearApiToken();
        router.push("/");
        router.refresh();
      }}
    >
      Sign out
    </Button>
  );
}
