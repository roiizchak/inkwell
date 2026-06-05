import type { Metadata } from "next";

import { seedOrders } from "@/lib/data/seed";
import { OrderDetailContent } from "@/components/orders/order-detail-content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = seedOrders.find((o) => o.id === id);
  return { title: order ? order.title : "Order" };
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailContent id={id} />;
}
