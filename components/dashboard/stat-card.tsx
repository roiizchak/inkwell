"use client";

import { ArrowDownRight, ArrowUpRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/dashboard/sparkline";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export type StatTrend = "up" | "down" | "neutral";

export function StatCard({
  label,
  value,
  delta,
  trend = "neutral",
  data,
  color = "var(--chart-1)",
}: {
  label: string;
  value: string | number;
  delta?: string;
  trend?: StatTrend;
  data: number[];
  color?: string;
}) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  const trendColor =
    trend === "up"
      ? "text-positive"
      : trend === "down"
        ? "text-negative"
        : "text-muted-foreground";

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="-mr-1 -mt-1 text-muted-foreground"
            >
              <MoreHorizontal />
              <span className="sr-only">Options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View details</DropdownMenuItem>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 flex items-end justify-between gap-4">
        <div>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          {delta ? (
            <p className="mt-2 flex items-center gap-1 text-sm">
              <span className={cn("flex items-center gap-0.5", trendColor)}>
                <TrendIcon className="size-3.5" />
                {delta}
              </span>
              <span className="text-muted-foreground">vs last month</span>
            </p>
          ) : null}
        </div>
        <Sparkline data={data} color={color} className="shrink-0" />
      </div>
    </div>
  );
}
