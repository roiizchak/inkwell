"use client";

import { toast } from "sonner";

import { useOrders } from "@/lib/data/store";
import { OrderForm } from "@/components/orders/order-form";

export function NewOrderForm() {
  const { createOrder, loading } = useOrders();
  return (
    <OrderForm
      // Block submission until the auth/session has resolved; createOrder throws
      // "Not authenticated" if the user id isn't ready yet.
      ready={!loading}
      onCreate={async (input) => {
        const order = await createOrder(input);
        toast.success("Order created", { description: order.title });
        return order.id;
      }}
    />
  );
}
