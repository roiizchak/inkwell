"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { useOrders } from "@/lib/data/store";
import { dueRelative } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrdersTable } from "@/components/dashboard/orders-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_PROGRESS: Record<string, number> = {
  draft: 8,
  submitted: 25,
  in_progress: 60,
  review: 85,
  completed: 100,
  cancelled: 0,
};

export function OverviewContent() {
  const { orders, stats, loading } = useOrders();

  const attention = orders
    .filter((o) => o.status === "review" || o.status === "in_progress")
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))
    .slice(0, 4);

  return (
    <div>
      <PageHeader
        title="Overview"
        crumbs={[{ label: "Dashboard" }]}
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
        <OverviewSkeleton />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total orders"
              value={stats.total}
              delta="2.3%"
              trend="up"
              color="var(--chart-3)"
              data={[8, 9, 8, 10, 11, 10, 12, 13]}
            />
            <StatCard
              label="In progress"
              value={stats.inProgress}
              delta="1.8%"
              trend="up"
              color="var(--chart-4)"
              data={[3, 4, 3, 5, 4, 5, 4, 5]}
            />
            <StatCard
              label="Completed"
              value={stats.completed}
              delta="4.1%"
              trend="up"
              color="var(--chart-1)"
              data={[1, 2, 2, 3, 4, 5, 6, 8]}
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <OrdersTable
                orders={orders}
                compact
                title="Recent orders"
                limit={6}
              />
            </div>

            <section className="bg-card rounded-xl border p-5 shadow-sm">
              <h2 className="font-heading text-base font-semibold">
                Needs attention
              </h2>
              <p className="text-muted-foreground mt-0.5 text-sm">
                Active work, soonest due first.
              </p>
              {attention.length === 0 ? (
                <p className="text-muted-foreground mt-6 text-sm">
                  Nothing in flight. Enjoy the calm.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {attention.map((o) => {
                    const due = dueRelative(o.dueDate);
                    return (
                      <li key={o.id}>
                        <Link
                          href={`/orders/${o.id}`}
                          className="hover:text-primary block truncate text-sm font-medium transition-colors"
                        >
                          {o.title}
                        </Link>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <StatusBadge status={o.status} />
                          {due ? (
                            <span
                              className={
                                due.overdue
                                  ? "text-negative text-xs"
                                  : "text-muted-foreground text-xs"
                              }
                            >
                              {due.label}
                            </span>
                          ) : null}
                        </div>
                        <div className="bg-muted mt-2 h-1.5 overflow-hidden rounded-full">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{
                              width: `${STATUS_PROGRESS[o.status] ?? 0}%`,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-card rounded-xl border p-5 shadow-sm">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-16" />
            <Skeleton className="mt-3 h-4 w-32" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="bg-card lg:col-span-2 rounded-xl border p-5 shadow-sm">
          <Skeleton className="h-5 w-32" />
          <div className="mt-4 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="bg-card rounded-xl border p-5 shadow-sm">
          <Skeleton className="h-5 w-28" />
          <div className="mt-4 space-y-4">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
