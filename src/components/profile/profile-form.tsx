"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient, useSession } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";

export function ProfileForm() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [saving, setSaving] = useState(false);

  if (isPending || !user) return <div className="h-64 max-w-xl animate-pulse rounded-xl bg-muted" />;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const businessName = String(fd.get("businessName") || "").trim();
    const file = fd.get("image") as File | null;
    if (name.length < 2) return toast.error("Name must be at least 2 characters");
    if (user!.role === "vendor" && businessName.length < 2) return toast.error("Business name is required");

    setSaving(true);
    try {
      let image: string | undefined;
      if (file && file.size > 0) image = await uploadImage(file);
      // role / subscription fields are rejected by the server, so only these are ever sent
      const { error } = await authClient.updateUser({
        name,
        ...(image ? { image } : {}),
        ...(user!.role === "vendor" ? { businessName } : {}),
      });
      if (error) throw new Error(error.message || "Update failed");
      toast.success("Profile updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update your profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form key={user.id} onSubmit={onSubmit} className="max-w-xl space-y-5 rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-4">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-16 w-16 rounded-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground">{user.name.charAt(0).toUpperCase()}</span>
        )}
        <div>
          <p className="font-semibold">{user.name}</p>
          <p className="text-sm capitalize text-muted-foreground">{user.role}{user.role === "vendor" ? ` · ${user.subscriptionPlan} plan` : ""}</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" defaultValue={user.name} required />
      </div>
      {user.role === "vendor" && (
        <div className="space-y-2">
          <Label htmlFor="businessName">Boutique / business name</Label>
          <Input id="businessName" name="businessName" defaultValue={user.businessName ?? ""} required />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={user.email} disabled readOnly />
        <p className="text-xs text-muted-foreground">Email and role cannot be changed here.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="image">Profile image (optional)</Label>
        <Input id="image" name="image" type="file" accept="image/*" />
      </div>
      <Button type="submit" disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
