import { OrderDetails } from "@/components/customer/order-details";

export const metadata = { title: "Order Details | TwinScent" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetails id={id} />;
}
