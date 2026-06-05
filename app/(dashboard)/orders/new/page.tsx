import type { Metadata } from "next";

import { PageHeader } from "@/components/dashboard/page-header";
import { NewOrderForm } from "@/components/orders/new-order-form";

export const metadata: Metadata = { title: "New order" };

export default function NewOrderPage() {
  return (
    <div>
      <PageHeader
        title="New order"
        crumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Orders", href: "/orders" },
          { label: "New order" },
        ]}
      />
      <NewOrderForm />
    </div>
  );
}
