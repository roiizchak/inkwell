import { describe, expect, it } from "vitest";

import { safeInternalPath } from "@/lib/safe-redirect";

describe("safeInternalPath", () => {
  it("returns the fallback for null/undefined/empty", () => {
    expect(safeInternalPath(null)).toBe("/dashboard");
    expect(safeInternalPath(undefined)).toBe("/dashboard");
    expect(safeInternalPath("")).toBe("/dashboard");
  });

  it("honors a custom fallback", () => {
    expect(safeInternalPath(null, "/login")).toBe("/login");
  });

  it("allows a normal internal path", () => {
    expect(safeInternalPath("/orders/new")).toBe("/orders/new");
  });

  it("rejects external URLs", () => {
    expect(safeInternalPath("https://evil.com")).toBe("/dashboard");
    expect(safeInternalPath("http://evil.com")).toBe("/dashboard");
  });

  it("rejects protocol-relative URLs", () => {
    expect(safeInternalPath("//evil.com")).toBe("/dashboard");
  });

  it("rejects backslash tricks", () => {
    expect(safeInternalPath("/\\evil.com")).toBe("/dashboard");
  });

  it("rejects values that do not start with a slash", () => {
    expect(safeInternalPath("dashboard")).toBe("/dashboard");
  });
});
