// Shared domain contract. Every stage (local seed data -> Supabase) implements these types.
// Pages and components import from here, never from a specific data backend.

export const CONTENT_TYPES = [
  "blog",
  "article",
  "email",
  "landing",
  "other",
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const ORDER_STATUSES = [
  "draft",
  "submitted",
  "in_progress",
  "review",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_TONES = [
  "professional",
  "casual",
  "friendly",
  "authoritative",
  "playful",
  "technical",
] as const;
export type OrderTone = (typeof ORDER_TONES)[number];

export const ORDER_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export type OrderPriority = (typeof ORDER_PRIORITIES)[number];

export interface OrderAttachment {
  id: string;
  orderId: string;
  fileName: string;
  filePath: string;
  createdAt: string; // ISO
}

export interface Order {
  id: string;
  userId: string;
  title: string;
  contentType: ContentType;
  wordCount: number | null;
  status: OrderStatus;
  priority: OrderPriority;
  dueDate: string | null; // ISO date (yyyy-mm-dd)
  brief: string | null;
  keywords: string[];
  tone: OrderTone | null;
  attachments: OrderAttachment[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

// Fields a client supplies when creating/editing an order.
export interface OrderInput {
  title: string;
  contentType: ContentType;
  wordCount: number | null;
  priority: OrderPriority;
  dueDate: string | null;
  brief: string | null;
  keywords: string[];
  tone: OrderTone | null;
  status?: OrderStatus;
}

export interface Settings {
  fullName: string;
  company: string | null;
  defaultTone: OrderTone | null;
  emailNotifications: boolean;
  theme: "light" | "dark" | "system";
}

// Data-layer interface. The local store (Stage 2) and Supabase (Stage 3) both implement this.
export interface OrdersRepository {
  list(): Promise<Order[]>;
  get(id: string): Promise<Order | null>;
  create(input: OrderInput): Promise<Order>;
  update(id: string, patch: Partial<OrderInput>): Promise<Order>;
  remove(id: string): Promise<void>;
}

export interface OrderStats {
  total: number;
  inProgress: number;
  completed: number;
  dueSoon: number;
}
