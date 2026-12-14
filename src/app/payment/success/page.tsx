import { requireRole } from "@/lib/session";
import { PaymentSuccess } from "@/components/vendor/payment-success";

export const metadata = { title: "Payment Success | TwinScent" };

export default async function Page() {
  await requireRole("vendor");
  return <PaymentSuccess />;
}
