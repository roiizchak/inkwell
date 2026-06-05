"use client";

import Link from "next/link";
import { FileText, Plus } from "lucide-react";

import { useOrders } from "@/lib/data/store";
import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersTable } from "@/components/dashboard/orders-table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function OrdersView() {
  const { orders, loading } = useOrders();

  return (
    <div>
      <PageHeader
        title="Orders"
        crumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Orders" },
        ]}
        actions={
          <Button asChild>
            <Link href="/orders/new">
              <Plus />
              New order
            </Link>
          </Button>
        }
      />

      {loading ? (
        <div className="bg-card rounded-xl border p-5 shadow-sm">
          <Skeleton className="h-5 w-32" />
          <div className="mt-4 space-y-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-card flex flex-col items-center gap-3 rounded-xl border py-16 text-center shadow-sm">
          <div className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-xl">
            <FileText className="size-6" />
          </div>
          <div>
            <p className="font-medium">No orders yet</p>
            <p className="text-muted-foreground text-sm">
              Create your first content order to get started.
            </p>
          </div>
          <Button asChild className="mt-1">
            <Link href="/orders/new">
              <Plus />
              New order
            </Link>
          </Button>
        </div>
      ) : (
        <OrdersTable orders={orders} title="All orders" />
      )}
    </div>
  );
}
