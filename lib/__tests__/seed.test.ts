import { describe, expect, it } from "vitest";

import { computeStats, seedOrders } from "@/lib/data/seed";
import type { Order, OrderStatus } from "@/lib/data/types";

// computeStats reads the real clock internally, so build dueDates relative to *today*
// (same clock) rather than hardcoding, keeping the dueSoon assertion deterministic.
function ymd(offsetDays: number): string {
  const t = new Date();
  const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + offsetDays);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function order(status: OrderStatus, dueDate: string | null): Order {
  return {
    id: Math.random().toString(36).slice(2),
    userId: "u",
    title: "t",
    contentType: "blog",
    wordCount: null,
    status,
    priority: "normal",
    dueDate,
    brief: null,
    keywords: [],
    tone: null,
    attachments: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("computeStats — status counts (date-independent)", () => {
  const stats = computeStats(seedOrders);

  it("counts total as all non-cancelled orders", () => {
    const nonCancelled = seedOrders.filter((o) => o.status !== "cancelled").length;
    expect(stats.total).toBe(nonCancelled);
  });

  it("counts active orders as inProgress", () => {
    const active = seedOrders.filter(
      (o) =>
        o.status === "submitted" ||
        o.status === "in_progress" ||
        o.status === "review"
    ).length;
    expect(stats.inProgress).toBe(active);
  });

  it("counts completed orders", () => {
    const completed = seedOrders.filter((o) => o.status === "completed").length;
    expect(stats.completed).toBe(completed);
  });

  it("excludes cancelled orders from total", () => {
    const withCancelled = [...seedOrders, order("cancelled", null)];
    expect(computeStats(withCancelled).total).toBe(computeStats(seedOrders).total);
  });
});

describe("computeStats — dueSoon (within 7 days, active only)", () => {
  it("counts an active order due in 3 days", () => {
    expect(computeStats([order("in_progress", ymd(3))]).dueSoon).toBe(1);
  });

  it("ignores an active order due in 30 days", () => {
    expect(computeStats([order("in_progress", ymd(30))]).dueSoon).toBe(0);
  });

  it("ignores an overdue order (before today)", () => {
    expect(computeStats([order("in_progress", ymd(-3))]).dueSoon).toBe(0);
  });

  it("ignores a completed order due soon (not active)", () => {
    expect(computeStats([order("completed", ymd(2))]).dueSoon).toBe(0);
  });

  it("ignores an order with no due date", () => {
    expect(computeStats([order("in_progress", null)]).dueSoon).toBe(0);
  });

  it("counts an order due exactly today", () => {
    expect(computeStats([order("submitted", ymd(0))]).dueSoon).toBe(1);
  });

  it("counts an order due exactly 7 days out (boundary)", () => {
    expect(computeStats([order("review", ymd(7))]).dueSoon).toBe(1);
  });
});
