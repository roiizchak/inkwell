"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  Order,
  OrderInput,
  OrderStats,
  OrderStatus,
} from "@/lib/data/types";
import { computeStats } from "@/lib/data/seed";
import { createClient } from "@/lib/supabase/client";

const ATTACHMENTS_BUCKET = "attachments";

// Client-side guard for fast feedback. The authoritative enforcement is the storage bucket's
// file_size_limit + allowed_mime_types (see migration 20260605000000) — keep these in sync.
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_ATTACHMENT_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

type OrdersContextValue = {
  orders: Order[];
  loading: boolean;
  stats: OrderStats;
  getOrder: (id: string) => Order | undefined;
  createOrder: (input: OrderInput) => Promise<Order>;
  updateOrder: (id: string, patch: Partial<OrderInput>) => Promise<void>;
  setStatus: (id: string, status: OrderStatus) => Promise<void>;
  removeOrder: (id: string) => Promise<void>;
  uploadAttachment: (orderId: string, file: File) => Promise<void>;
  removeAttachment: (attachmentId: string, filePath: string) => Promise<void>;
  getAttachmentUrl: (filePath: string) => Promise<string | null>;
  refresh: () => Promise<void>;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

// DB row (snake_case) -> domain Order (camelCase).
type OrderRow = {
  id: string;
  user_id: string;
  title: string;
  content_type: Order["contentType"];
  word_count: number | null;
  status: OrderStatus;
  priority: Order["priority"];
  due_date: string | null;
  brief: string | null;
  keywords: string[] | null;
  tone: Order["tone"];
  created_at: string;
  updated_at: string;
  order_attachments?: {
    id: string;
    order_id: string;
    file_path: string;
    file_name: string | null;
    created_at: string;
  }[];
};

function rowToOrder(r: OrderRow): Order {
  return {
    id: r.id,
    userId: r.user_id,
    title: r.title,
    contentType: r.content_type,
    wordCount: r.word_count,
    status: r.status,
    priority: r.priority,
    dueDate: r.due_date,
    brief: r.brief,
    keywords: r.keywords ?? [],
    tone: r.tone,
    attachments: (r.order_attachments ?? []).map((a) => ({
      id: a.id,
      orderId: a.order_id,
      filePath: a.file_path,
      fileName: a.file_name ?? "file",
      createdAt: a.created_at,
    })),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function inputToRow(input: OrderInput, userId: string) {
  return {
    user_id: userId,
    title: input.title,
    content_type: input.contentType,
    word_count: input.wordCount,
    status: input.status ?? "submitted",
    priority: input.priority,
    due_date: input.dueDate,
    brief: input.brief,
    keywords: input.keywords,
    tone: input.tone,
  };
}

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient());
  const [orders, setOrders] = useState<Order[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_attachments(*)")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Failed to load orders:", error.message);
      return;
    }
    setOrders((data as OrderRow[]).map(rowToOrder));
  }, [supabase]);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      setUserId(user?.id ?? null);
      await fetchOrders();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [supabase, fetchOrders]);

  const getOrder = useCallback(
    (id: string) => orders.find((o) => o.id === id),
    [orders]
  );

  const createOrder = useCallback(
    async (input: OrderInput) => {
      if (!userId) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("orders")
        .insert(inputToRow(input, userId))
        .select("*, order_attachments(*)")
        .single();
      if (error) throw new Error(error.message);
      const order = rowToOrder(data as OrderRow);
      setOrders((prev) => [order, ...prev]);
      return order;
    },
    [supabase, userId]
  );

  const updateOrder = useCallback(
    async (id: string, patch: Partial<OrderInput>) => {
      const row: Record<string, unknown> = {};
      if (patch.title !== undefined) row.title = patch.title;
      if (patch.contentType !== undefined) row.content_type = patch.contentType;
      if (patch.wordCount !== undefined) row.word_count = patch.wordCount;
      if (patch.priority !== undefined) row.priority = patch.priority;
      if (patch.dueDate !== undefined) row.due_date = patch.dueDate;
      if (patch.brief !== undefined) row.brief = patch.brief;
      if (patch.keywords !== undefined) row.keywords = patch.keywords;
      if (patch.tone !== undefined) row.tone = patch.tone;
      if (patch.status !== undefined) row.status = patch.status;

      const { data, error } = await supabase
        .from("orders")
        .update(row)
        .eq("id", id)
        .select("*, order_attachments(*)")
        .single();
      if (error) throw new Error(error.message);
      const updated = rowToOrder(data as OrderRow);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    },
    [supabase]
  );

  const setStatus = useCallback(
    async (id: string, status: OrderStatus) => {
      const { data, error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", id)
        .select("*, order_attachments(*)")
        .single();
      if (error) throw new Error(error.message);
      const updated = rowToOrder(data as OrderRow);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    },
    [supabase]
  );

  const removeOrder = useCallback(
    async (id: string) => {
      const { error } = await supabase.from("orders").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    },
    [supabase]
  );

  const uploadAttachment = useCallback(
    async (orderId: string, file: File) => {
      if (!userId) throw new Error("Not authenticated");
      // Reject oversized / disallowed files before hitting the network (the bucket enforces the
      // same rules server-side). These messages are intentionally user-facing.
      if (file.size > MAX_ATTACHMENT_BYTES) {
        throw new Error("File is too large (max 10 MB).");
      }
      if (!ALLOWED_ATTACHMENT_MIME.has(file.type)) {
        throw new Error("Unsupported file type.");
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${userId}/${orderId}/${crypto.randomUUID()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from(ATTACHMENTS_BUCKET)
        .upload(path, file);
      if (upErr) {
        console.error("Attachment upload failed:", upErr.message);
        throw new Error("Could not upload file. Please try again.");
      }

      const { data, error } = await supabase
        .from("order_attachments")
        .insert({
          order_id: orderId,
          user_id: userId,
          file_path: path,
          file_name: file.name,
        })
        .select("*")
        .single();
      if (error) {
        // Roll back the orphaned storage object.
        await supabase.storage.from(ATTACHMENTS_BUCKET).remove([path]);
        console.error("Attachment record insert failed:", error.message);
        throw new Error("Could not upload file. Please try again.");
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                attachments: [
                  ...o.attachments,
                  {
                    id: data.id,
                    orderId,
                    filePath: data.file_path,
                    fileName: data.file_name ?? file.name,
                    createdAt: data.created_at,
                  },
                ],
              }
            : o
        )
      );
    },
    [supabase, userId]
  );

  const removeAttachment = useCallback(
    async (attachmentId: string, filePath: string) => {
      await supabase.storage.from(ATTACHMENTS_BUCKET).remove([filePath]);
      const { error } = await supabase
        .from("order_attachments")
        .delete()
        .eq("id", attachmentId);
      if (error) throw new Error(error.message);
      setOrders((prev) =>
        prev.map((o) => ({
          ...o,
          attachments: o.attachments.filter((a) => a.id !== attachmentId),
        }))
      );
    },
    [supabase]
  );

  const getAttachmentUrl = useCallback(
    async (filePath: string) => {
      const { data, error } = await supabase.storage
        .from(ATTACHMENTS_BUCKET)
        .createSignedUrl(filePath, 60);
      if (error) return null;
      return data.signedUrl;
    },
    [supabase]
  );

  const stats = useMemo(() => computeStats(orders), [orders]);

  const value = useMemo<OrdersContextValue>(
    () => ({
      orders,
      loading,
      stats,
      getOrder,
      createOrder,
      updateOrder,
      setStatus,
      removeOrder,
      uploadAttachment,
      removeAttachment,
      getAttachmentUrl,
      refresh: fetchOrders,
    }),
    [
      orders,
      loading,
      stats,
      getOrder,
      createOrder,
      updateOrder,
      setStatus,
      removeOrder,
      uploadAttachment,
      removeAttachment,
      getAttachmentUrl,
      fetchOrders,
    ]
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}
