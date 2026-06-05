import { z } from "zod";

import {
  CONTENT_TYPES,
  ORDER_PRIORITIES,
  ORDER_TONES,
  type OrderInput,
} from "@/lib/data/types";

export const orderFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Give your order a clear title.")
    .max(120, "Keep the title under 120 characters."),
  contentType: z.enum(CONTENT_TYPES, {
    message: "Choose a content type.",
  }),
  wordCount: z
    .string()
    .optional()
    .refine((v) => !v || /^\d+$/.test(v.trim()), "Use a whole number.")
    .refine(
      (v) => !v || (Number(v) >= 50 && Number(v) <= 20000),
      "Between 50 and 20,000 words."
    ),
  priority: z.enum(ORDER_PRIORITIES),
  tone: z.enum(ORDER_TONES).nullable().optional(),
  dueDate: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "Use a valid date (YYYY-MM-DD)."
    ),
  brief: z
    .string()
    .max(2000, "Keep the brief under 2000 characters.")
    .optional(),
  keywordsText: z
    .string()
    .max(300)
    .optional()
    // Cap the post-split keyword count to match the DB constraint
    // (orders_keywords_count: cardinality(keywords) <= 30) so the UI never accepts input the
    // database will reject. Mirrors the split/trim/filter in toOrderInput below.
    .refine(
      (v) =>
        !v ||
        v.split(",").map((k) => k.trim()).filter(Boolean).length <= 30,
      "Use 30 keywords or fewer."
    ),
});

export type OrderFormValues = z.input<typeof orderFormSchema>;
export type OrderFormParsed = z.output<typeof orderFormSchema>;

export const orderFormDefaults: OrderFormValues = {
  title: "",
  contentType: "blog",
  wordCount: "",
  priority: "normal",
  tone: "professional",
  dueDate: "",
  brief: "",
  keywordsText: "",
};

// Convert validated form output into the data-layer OrderInput shape.
export function toOrderInput(values: OrderFormParsed): OrderInput {
  const keywords = (values.keywordsText ?? "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    title: values.title,
    contentType: values.contentType,
    wordCount: values.wordCount ? Number(values.wordCount) : null,
    priority: values.priority,
    tone: values.tone ?? null,
    dueDate: values.dueDate ? values.dueDate : null,
    brief: values.brief ? values.brief : null,
    keywords,
  };
}
