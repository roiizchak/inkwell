"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/data/types";
import {
  CONTENT_TYPE_LABEL,
  STATUS_LABEL,
  dueRelative,
  formatDate,
  initials,
} from "@/lib/format";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function OrdersTable({
  orders,
  compact = false,
  title,
  limit,
}: {
  orders: Order[];
  compact?: boolean;
  title?: string;
  limit?: number;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<Set<OrderStatus>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = orders.filter((o) => {
      const matchesStatus =
        statusFilter.size === 0 || statusFilter.has(o.status);
      const matchesQuery =
        !q ||
        o.title.toLowerCase().includes(q) ||
        o.keywords.some((k) => k.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
    return limit ? base.slice(0, limit) : base;
  }, [orders, query, statusFilter, limit]);

  function toggleStatusFilter(status: OrderStatus) {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  }

  const allChecked =
    filtered.length > 0 && filtered.every((o) => selected.has(o.id));

  function toggleAll() {
    setSelected((prev) => {
      if (filtered.every((o) => prev.has(o.id))) return new Set();
      return new Set(filtered.map((o) => o.id));
    });
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="bg-card overflow-hidden rounded-xl border shadow-sm">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-heading text-base font-semibold">
          {title ?? "Orders"}
        </h2>
        {!compact ? (
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders"
                className="h-9 w-full pl-8 sm:w-64"
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9">
                  <SlidersHorizontal />
                  Filters
                  {statusFilter.size > 0 ? (
                    <span className="bg-primary text-primary-foreground ml-1 rounded-full px-1.5 text-xs">
                      {statusFilter.size}
                    </span>
                  ) : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel>Status</DropdownMenuLabel>
                {ORDER_STATUSES.map((s) => (
                  <DropdownMenuCheckboxItem
                    key={s}
                    checked={statusFilter.has(s)}
                    onCheckedChange={() => toggleStatusFilter(s)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    {STATUS_LABEL[s]}
                  </DropdownMenuCheckboxItem>
                ))}
                {statusFilter.size > 0 ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setStatusFilter(new Set())}>
                      Clear filters
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>

      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            {!compact ? (
              <TableHead className="w-10 pl-4">
                <Checkbox
                  checked={allChecked}
                  onCheckedChange={toggleAll}
                  aria-label="Select all"
                />
              </TableHead>
            ) : null}
            <TableHead>Title</TableHead>
            {!compact ? (
              <TableHead className="hidden md:table-cell">Type</TableHead>
            ) : null}
            <TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Due</TableHead>
            {!compact ? (
              <TableHead className="hidden lg:table-cell text-right pr-4">
                Words
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((o) => {
            const due = dueRelative(o.dueDate);
            return (
              <TableRow key={o.id} className="group">
                {!compact ? (
                  <TableCell className="pl-4">
                    <Checkbox
                      checked={selected.has(o.id)}
                      onCheckedChange={() => toggleOne(o.id)}
                      aria-label={`Select ${o.title}`}
                    />
                  </TableCell>
                ) : null}
                <TableCell>
                  <Link
                    href={`/orders/${o.id}`}
                    className="flex items-center gap-3"
                  >
                    <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold">
                      {initials(o.title)}
                    </span>
                    <span className="min-w-0">
                      <span className="group-hover:text-primary block truncate font-medium transition-colors">
                        {o.title}
                      </span>
                      <span className="text-muted-foreground block text-xs md:hidden">
                        {CONTENT_TYPE_LABEL[o.contentType]}
                      </span>
                    </span>
                  </Link>
                </TableCell>
                {!compact ? (
                  <TableCell className="text-muted-foreground hidden md:table-cell">
                    {CONTENT_TYPE_LABEL[o.contentType]}
                  </TableCell>
                ) : null}
                <TableCell>
                  <StatusBadge status={o.status} />
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <div className="flex flex-col">
                    <span className="text-sm">{formatDate(o.dueDate)}</span>
                    {due ? (
                      <span
                        className={cn(
                          "text-xs",
                          due.overdue
                            ? "text-negative"
                            : "text-muted-foreground"
                        )}
                      >
                        {due.label}
                      </span>
                    ) : null}
                  </div>
                </TableCell>
                {!compact ? (
                  <TableCell className="hidden lg:table-cell text-right pr-4 tabular-nums">
                    {o.wordCount?.toLocaleString("en-US") ?? "—"}
                  </TableCell>
                ) : null}
              </TableRow>
            );
          })}
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={compact ? 3 : 6}
                className="text-muted-foreground py-10 text-center text-sm"
              >
                No orders match your search.
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>

      {!compact ? (
        <div className="text-muted-foreground flex items-center justify-between border-t px-4 py-3 text-sm">
          <span>
            {filtered.length} {filtered.length === 1 ? "order" : "orders"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
