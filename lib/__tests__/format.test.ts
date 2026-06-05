import { describe, expect, it } from "vitest";

import {
  CONTENT_TYPE_LABEL,
  PRIORITY_LABEL,
  STATUS_LABEL,
  TONE_LABEL,
  dueRelative,
  formatDate,
  formatWordCount,
  initials,
  parseLocalDate,
} from "@/lib/format";
import {
  CONTENT_TYPES,
  ORDER_PRIORITIES,
  ORDER_STATUSES,
  ORDER_TONES,
} from "@/lib/data/types";

describe("parseLocalDate", () => {
  it("parses yyyy-mm-dd as local midnight (no UTC off-by-one)", () => {
    const d = parseLocalDate("2026-06-12");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(5); // June, 0-indexed
    expect(d.getDate()).toBe(12);
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
  });
});

describe("dueRelative", () => {
  // Fixed reference date keeps these deterministic and timezone-safe.
  const today = new Date(2026, 5, 10); // 2026-06-10 local

  it("returns null when no date", () => {
    expect(dueRelative(null, today)).toBeNull();
  });

  it("labels today", () => {
    expect(dueRelative("2026-06-10", today)).toEqual({
      label: "Due today",
      overdue: false,
    });
  });

  it("labels tomorrow", () => {
    expect(dueRelative("2026-06-11", today)).toEqual({
      label: "Due tomorrow",
      overdue: false,
    });
  });

  it("labels future days", () => {
    expect(dueRelative("2026-06-15", today)).toEqual({
      label: "Due in 5d",
      overdue: false,
    });
  });

  it("flags overdue", () => {
    expect(dueRelative("2026-06-07", today)).toEqual({
      label: "3d overdue",
      overdue: true,
    });
  });
});

describe("formatWordCount", () => {
  it("formats a number with thousands separators", () => {
    expect(formatWordCount(1500)).toBe("1,500 words");
  });
  it("renders an em dash for null", () => {
    expect(formatWordCount(null)).toBe("—");
  });
});

describe("formatDate", () => {
  it("renders an em dash for null", () => {
    expect(formatDate(null)).toBe("—");
  });
  it("formats an ISO timestamp", () => {
    // Use a timestamp (not a date-only string) to avoid TZ ambiguity in formatDate.
    expect(formatDate("2026-06-12T12:00:00.000Z")).toMatch(/Jun 12, 2026/);
  });
});

describe("initials", () => {
  it("takes the first two word initials, uppercased", () => {
    expect(initials("Quarterly Review")).toBe("QR");
  });
  it("strips punctuation and caps at two", () => {
    expect(initials("Q3 SEO blog: 'How to'")).toBe("QS");
  });
  it("handles a single word", () => {
    expect(initials("Inkwell")).toBe("I");
  });
});

describe("label maps cover every enum member", () => {
  it("STATUS_LABEL", () => {
    for (const s of ORDER_STATUSES) expect(STATUS_LABEL[s]).toBeTruthy();
  });
  it("CONTENT_TYPE_LABEL", () => {
    for (const c of CONTENT_TYPES) expect(CONTENT_TYPE_LABEL[c]).toBeTruthy();
  });
  it("TONE_LABEL", () => {
    for (const t of ORDER_TONES) expect(TONE_LABEL[t]).toBeTruthy();
  });
  it("PRIORITY_LABEL", () => {
    for (const p of ORDER_PRIORITIES) expect(PRIORITY_LABEL[p]).toBeTruthy();
  });
});
