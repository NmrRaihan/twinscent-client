"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";

const areaCls =
  "w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

function localToday() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function OrderForm({ itemId, itemName, price, sizeMl }: { itemId: string; itemName: string; price: number; sizeMl: number }) {
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState<{ date: string; address: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const deliveryDate = String(fd.get("deliveryDate") || "");
    const deliveryAddress = String(fd.get("deliveryAddress") || "").trim();
    const message = String(fd.get("message") || "").trim();

    if (!deliveryDate) return toast.error("Please choose a delivery date");
    if (deliveryDate < localToday()) return toast.error("Delivery date cannot be in the past");
    if (deliveryAddress.length < 5) return toast.error("Please enter a full delivery address");

    setLoading(true);
    try {
      await api("/api/orders", { method: "POST", body: { itemId, deliveryDate, deliveryAddress, message } });
      toast.success("Order placed! The boutique will review it shortly.");
      setPlaced({ date: deliveryDate, address: deliveryAddress });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not place the order");
    } finally {
      setLoading(false);
    }
  }

  if (placed) {
    return (
      <div className="space-y-4 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
        <div>
          <p className="font-display text-xl font-semibold">Order placed</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {itemName} will be delivered on {placed.date} to {placed.address}. Status: Pending.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href="/dashboard/customer/orders" className={`${buttonVariants()} flex-1`}>View my orders</Link>
          <Button type="button" variant="outline" className="flex-1" onClick={() => toast.info("Online payment for orders is not enabled in this demo.")}>
            <CreditCard className="mr-2 h-4 w-4" /> Pay Now
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex items-baseline justify-between border-b pb-3">
        <span className="text-sm text-muted-foreground">{sizeMl}ml bottle</span>
        <span className="text-2xl font-semibold">{formatPrice(price)}</span>
      </div>
      <div className="space-y-2">
        <Label htmlFor="deliveryDate">Delivery date</Label>
        <Input id="deliveryDate" name="deliveryDate" type="date" min={localToday()} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="deliveryAddress">Delivery address</Label>
        <textarea id="deliveryAddress" name="deliveryAddress" rows={3} required minLength={5} placeholder="House, road, area, city" className={areaCls} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">Gift message or special instructions (optional)</Label>
        <textarea id="message" name="message" rows={3} maxLength={500} placeholder="e.g. Please gift wrap with a card" className={areaCls} />
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading ? "Placing order…" : "Place Order"}
      </Button>
    </form>
  );
}
