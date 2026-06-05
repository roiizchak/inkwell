import type { Order, OrderStats } from "@/lib/data/types";
import { parseLocalDate } from "@/lib/format";

// Static fixtures for Stage 1 (presentational) and the Stage 2 local store seed.
export const DEMO_USER_ID = "demo-user";

export const seedOrders: Order[] = [
  {
    id: "ord_1042",
    userId: DEMO_USER_ID,
    title: "Q3 SEO blog: 'How to choose a CRM'",
    contentType: "blog",
    wordCount: 1800,
    status: "in_progress",
    priority: "high",
    dueDate: "2026-06-12",
    brief:
      "Comparison-style post targeting mid-market buyers. Include a decision checklist and 3 internal links.",
    keywords: ["crm comparison", "best crm", "sales software"],
    tone: "professional",
    attachments: [],
    createdAt: "2026-05-28T09:12:00.000Z",
    updatedAt: "2026-06-01T14:30:00.000Z",
  },
  {
    id: "ord_1041",
    userId: DEMO_USER_ID,
    title: "Welcome email sequence (5 parts)",
    contentType: "email",
    wordCount: 1200,
    status: "review",
    priority: "normal",
    dueDate: "2026-06-08",
    brief: "Onboarding drip for new trial users. Friendly, benefit-led.",
    keywords: ["onboarding", "activation"],
    tone: "friendly",
    attachments: [],
    createdAt: "2026-05-25T11:00:00.000Z",
    updatedAt: "2026-05-31T16:45:00.000Z",
  },
  {
    id: "ord_1040",
    userId: DEMO_USER_ID,
    title: "Landing page: Spring product launch",
    contentType: "landing",
    wordCount: 700,
    status: "submitted",
    priority: "urgent",
    dueDate: "2026-06-06",
    brief: "Hero, 3 feature blocks, social proof, FAQ, CTA. Punchy.",
    keywords: ["launch", "product"],
    tone: "playful",
    attachments: [],
    createdAt: "2026-05-30T08:20:00.000Z",
    updatedAt: "2026-05-30T08:20:00.000Z",
  },
  {
    id: "ord_1039",
    userId: DEMO_USER_ID,
    title: "Thought-leadership article on AI in support",
    contentType: "article",
    wordCount: 2200,
    status: "completed",
    priority: "normal",
    dueDate: "2026-05-22",
    brief: "Byline piece for the CEO. Original POV, 2 expert quotes.",
    keywords: ["ai", "customer support", "automation"],
    tone: "authoritative",
    attachments: [],
    createdAt: "2026-05-10T10:00:00.000Z",
    updatedAt: "2026-05-21T09:15:00.000Z",
  },
  {
    id: "ord_1038",
    userId: DEMO_USER_ID,
    title: "Help-center rewrite: Billing & invoices",
    contentType: "article",
    wordCount: 1500,
    status: "in_progress",
    priority: "low",
    dueDate: "2026-06-18",
    brief: "Plain-language rewrite of 6 billing articles.",
    keywords: ["billing", "docs"],
    tone: "technical",
    attachments: [],
    createdAt: "2026-05-27T13:40:00.000Z",
    updatedAt: "2026-05-29T12:00:00.000Z",
  },
  {
    id: "ord_1037",
    userId: DEMO_USER_ID,
    title: "Case study: Wavespace agency",
    contentType: "article",
    wordCount: 1400,
    status: "completed",
    priority: "normal",
    dueDate: "2026-05-15",
    brief: "Problem / solution / results. Pull 3 metrics from the client.",
    keywords: ["case study", "results"],
    tone: "professional",
    attachments: [],
    createdAt: "2026-04-30T09:00:00.000Z",
    updatedAt: "2026-05-14T17:20:00.000Z",
  },
  {
    id: "ord_1036",
    userId: DEMO_USER_ID,
    title: "Cold outreach email pack",
    contentType: "email",
    wordCount: 600,
    status: "draft",
    priority: "low",
    dueDate: null,
    brief: "Three short cold emails plus two follow-ups.",
    keywords: ["outbound", "sales"],
    tone: "casual",
    attachments: [],
    createdAt: "2026-06-01T15:30:00.000Z",
    updatedAt: "2026-06-01T15:30:00.000Z",
  },
  {
    id: "ord_1035",
    userId: DEMO_USER_ID,
    title: "Pillar page: Content marketing guide",
    contentType: "blog",
    wordCount: 3200,
    status: "review",
    priority: "high",
    dueDate: "2026-06-10",
    brief: "Comprehensive guide with a table of contents and 6 sections.",
    keywords: ["content marketing", "guide", "strategy"],
    tone: "authoritative",
    attachments: [],
    createdAt: "2026-05-20T08:00:00.000Z",
    updatedAt: "2026-05-30T19:05:00.000Z",
  },
];

export function computeStats(orders: Order[]): OrderStats {
  const today = new Date();
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const soon = new Date(now);
  soon.setDate(soon.getDate() + 7);

  const active = (o: Order) =>
    o.status === "submitted" ||
    o.status === "in_progress" ||
    o.status === "review";

  return {
    total: orders.filter((o) => o.status !== "cancelled").length,
    inProgress: orders.filter(active).length,
    completed: orders.filter((o) => o.status === "completed").length,
    dueSoon: orders.filter(
      (o) =>
        o.dueDate !== null &&
        active(o) &&
        parseLocalDate(o.dueDate) >= now &&
        parseLocalDate(o.dueDate) <= soon
    ).length,
  };
}
