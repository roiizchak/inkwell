import { describe, expect, it } from "vitest";

import {
  orderFormSchema,
  orderFormDefaults,
  toOrderInput,
} from "@/lib/validations/order";

function valid(overrides: Record<string, unknown> = {}) {
  return {
    title: "A clear order title",
    contentType: "blog",
    wordCount: "1500",
    priority: "normal",
    tone: "professional",
    dueDate: "2026-06-12",
    brief: "Some brief.",
    keywordsText: "seo, content",
    ...overrides,
  };
}

describe("orderFormSchema", () => {
  it("accepts a well-formed order", () => {
    expect(orderFormSchema.safeParse(valid()).success).toBe(true);
  });

  it("rejects a too-short title", () => {
    expect(orderFormSchema.safeParse(valid({ title: "ab" })).success).toBe(false);
  });

  it("rejects a title over 120 chars", () => {
    expect(
      orderFormSchema.safeParse(valid({ title: "x".repeat(121) })).success
    ).toBe(false);
  });

  it("rejects a non-integer word count", () => {
    expect(orderFormSchema.safeParse(valid({ wordCount: "12.5" })).success).toBe(
      false
    );
  });

  it("rejects a word count below 50", () => {
    expect(orderFormSchema.safeParse(valid({ wordCount: "10" })).success).toBe(
      false
    );
  });

  it("rejects a word count above 20000", () => {
    expect(
      orderFormSchema.safeParse(valid({ wordCount: "20001" })).success
    ).toBe(false);
  });

  it("allows an empty word count (optional)", () => {
    expect(orderFormSchema.safeParse(valid({ wordCount: "" })).success).toBe(
      true
    );
  });

  it("rejects a malformed due date", () => {
    expect(
      orderFormSchema.safeParse(valid({ dueDate: "06/12/2026" })).success
    ).toBe(false);
  });

  it("rejects an unknown content type", () => {
    expect(
      orderFormSchema.safeParse(valid({ contentType: "tweet" })).success
    ).toBe(false);
  });

  it("rejects keywords text over 300 chars", () => {
    expect(
      orderFormSchema.safeParse(valid({ keywordsText: "x".repeat(301) })).success
    ).toBe(false);
  });

  it("defaults parse cleanly except the required title", () => {
    // Defaults intentionally leave title empty -> should fail until filled.
    expect(orderFormSchema.safeParse(orderFormDefaults).success).toBe(false);
    expect(
      orderFormSchema.safeParse({ ...orderFormDefaults, title: "Filled in" })
        .success
    ).toBe(true);
  });
});

describe("toOrderInput", () => {
  it("splits comma-separated keywords and trims", () => {
    const parsed = orderFormSchema.parse(
      valid({ keywordsText: " seo ,  content marketing , " })
    );
    const input = toOrderInput(parsed);
    expect(input.keywords).toEqual(["seo", "content marketing"]);
  });

  it("coerces wordCount to a number, or null when empty", () => {
    expect(toOrderInput(orderFormSchema.parse(valid({ wordCount: "1800" }))).wordCount).toBe(
      1800
    );
    expect(
      toOrderInput(orderFormSchema.parse(valid({ wordCount: "" }))).wordCount
    ).toBeNull();
  });

  it("maps empty optional strings to null", () => {
    const input = toOrderInput(
      orderFormSchema.parse(valid({ dueDate: "", brief: "" }))
    );
    expect(input.dueDate).toBeNull();
    expect(input.brief).toBeNull();
  });
});
