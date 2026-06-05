import { afterEach, describe, expect, it, vi } from "vitest";

// lib/env.ts validates at module load, so each case sets process.env then re-imports fresh.
const URL_OK = "http://127.0.0.1:54321";
const KEY_OK = "sb_publishable_aaaaaaaaaaaaaaaaaaaa";

describe("env", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
    vi.resetModules();
  });

  it("parses a valid environment", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = URL_OK;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = KEY_OK;
    vi.resetModules();
    const { env } = await import("@/lib/env");
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe(URL_OK);
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe(KEY_OK);
  });

  it("throws when the URL is missing", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = KEY_OK;
    vi.resetModules();
    await expect(import("@/lib/env")).rejects.toThrow();
  });

  it("throws when the URL is malformed", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "not-a-url";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = KEY_OK;
    vi.resetModules();
    await expect(import("@/lib/env")).rejects.toThrow();
  });

  it("throws when the anon key is too short", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = URL_OK;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "short";
    vi.resetModules();
    await expect(import("@/lib/env")).rejects.toThrow();
  });
});
