import type {
  ContentType,
  OrderPriority,
  OrderStatus,
  OrderTone,
} from "@/lib/data/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  in_progress: "In progress",
  review: "In review",
  completed: "Completed",
  cancelled: "Cancelled",
};

// maps to the --status-* tokens via tailwind text/bg color utilities
export const STATUS_TOKEN: Record<OrderStatus, string> = {
  draft: "status-draft",
  submitted: "status-submitted",
  in_progress: "status-progress",
  review: "status-review",
  completed: "status-completed",
  cancelled: "status-cancelled",
};

export const CONTENT_TYPE_LABEL: Record<ContentType, string> = {
  blog: "Blog post",
  article: "Article",
  email: "Email",
  landing: "Landing page",
  other: "Other",
};

export const TONE_LABEL: Record<OrderTone, string> = {
  professional: "Professional",
  casual: "Casual",
  friendly: "Friendly",
  authoritative: "Authoritative",
  playful: "Playful",
  technical: "Technical",
};

export const PRIORITY_LABEL: Record<OrderPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatWordCount(n: number | null): string {
  if (n === null) return "—";
  return `${n.toLocaleString("en-US")} words`;
}

// Parse a yyyy-mm-dd string as a LOCAL date (avoids the UTC-midnight off-by-one
// that `new Date("2026-06-12")` causes in negative-offset timezones).
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Days until due, relative to the real current date (normalized to local midnight).
export function dueRelative(
  iso: string | null,
  today: Date = new Date()
): { label: string; overdue: boolean } | null {
  if (!iso) return null;
  const due = parseLocalDate(iso);
  const ms = due.getTime() - startOfDay(today).getTime();
  const days = Math.round(ms / 86_400_000);
  if (days < 0) return { label: `${Math.abs(days)}d overdue`, overdue: true };
  if (days === 0) return { label: "Due today", overdue: false };
  if (days === 1) return { label: "Due tomorrow", overdue: false };
  return { label: `Due in ${days}d`, overdue: false };
}

export function initials(title: string): string {
  return title
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
