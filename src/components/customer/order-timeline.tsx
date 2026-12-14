import { Check, Clock, X } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";

type Step = { label: string; note?: string; date?: string; state: "done" | "current" | "upcoming" | "error" };

function buildSteps(o: Order): Step[] {
  const steps: Step[] = [{ label: "Order placed", note: `Delivery requested for ${o.deliveryDate}`, date: o.createdAt, state: "done" }];
  if (o.status === "pending") {
    steps.push({ label: "Awaiting boutique review", note: "The boutique will accept or reject your order.", state: "current" });
    steps.push({ label: "Delivery", state: "upcoming" });
  } else if (o.status === "accepted") {
    steps.push({ label: "Accepted by boutique", date: o.updatedAt, state: "done" });
    steps.push({ label: `Delivery on ${o.deliveryDate}`, state: "current" });
  } else if (o.status === "rejected") {
    steps.push({ label: "Rejected by boutique", date: o.updatedAt, note: "You can browse and order another fragrance.", state: "error" });
  } else {
    steps.push({ label: "Cancelled by you", date: o.updatedAt, state: "error" });
  }
  return steps;
}

export function OrderTimeline({ order }: { order: Order }) {
  const steps = buildSteps(order);
  return (
    <ol className="relative space-y-6" aria-label="Order status timeline">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-4">
          {i < steps.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%+0.5rem)] w-px bg-border" aria-hidden />}
          <span
            className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
              s.state === "done" ? "border-gold bg-gold text-white"
              : s.state === "current" ? "border-gold bg-background text-gold"
              : s.state === "error" ? "border-destructive bg-destructive text-white"
              : "border-border bg-background text-muted-foreground"
            }`}
          >
            {s.state === "done" ? <Check className="h-4 w-4" /> : s.state === "error" ? <X className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
          </span>
          <div className="pt-1">
            <p className={`text-sm font-medium ${s.state === "upcoming" ? "text-muted-foreground" : ""}`}>{s.label}</p>
            {s.date && <p className="text-xs text-muted-foreground">{formatDate(s.date)}</p>}
            {s.note && <p className="mt-0.5 text-sm text-muted-foreground">{s.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
