"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Store, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";
import { GoogleButton } from "./google-button";

type Role = "customer" | "vendor";

const ROLES: { value: Role; title: string; hint: string; icon: typeof Store }[] = [
  { value: "customer", title: "Customer", hint: "Discover and order fragrances", icon: ShoppingBag },
  { value: "vendor", title: "Vendor", hint: "Sell as a perfume boutique", icon: Store },
];

export function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("customer");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const password = String(fd.get("password") || "");
    const businessName = String(fd.get("businessName") || "").trim();
    const file = fd.get("image") as File | null;

    if (name.length < 2) return toast.error("Please enter your full name");
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password))
      return toast.error("Password needs 6+ characters with an uppercase and a lowercase letter");
    if (role === "vendor" && businessName.length < 2) return toast.error("Business name is required for vendors");
    if (file && file.size > 0 && !file.type.startsWith("image/")) return toast.error("Profile image must be an image file");

    setLoading(true);
    document.cookie = "ts_role=; path=/; max-age=0"; // email sign-up must not reuse a Google role cookie
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      role,
      ...(role === "vendor" ? { businessName } : {}),
    });
    if (error) {
      setLoading(false);
      return toast.error(error.message || "Could not create your account");
    }

    // Optional profile image: the user is signed in now, so upload and attach it
    if (file && file.size > 0) {
      try {
        const url = await uploadImage(file);
        await authClient.updateUser({ image: url });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Profile image upload failed (you can add it later)");
      }
    }
    setLoading(false);
    toast.success("Account created. Welcome to TwinScent!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
        {ROLES.map(({ value, title, hint, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={role === value}
            onClick={() => setRole(value)}
            className={`rounded-lg border p-3 text-left transition-colors ${
              role === value ? "border-primary bg-primary/10" : "border-border hover:bg-muted"
            }`}
          >
            <Icon className="mb-1 h-5 w-5" />
            <div className="text-sm font-medium">{title}</div>
            <div className="text-xs text-muted-foreground">{hint}</div>
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" placeholder="Your full name" required />
        </div>
        {role === "vendor" && (
          <div className="space-y-2">
            <Label htmlFor="businessName">Boutique / business name</Label>
            <Input id="businessName" name="businessName" placeholder="e.g. Oud House Dhaka" required />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="Min 6 chars, Aa" required />
          <p className="text-xs text-muted-foreground">At least 6 characters, one uppercase and one lowercase letter.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">Profile image (optional)</Label>
          <Input id="image" name="image" type="file" accept="image/*" />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Creating account…" : `Sign Up as ${role === "vendor" ? "Vendor" : "Customer"}`}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton role={role} />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/signin" className="font-medium text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
