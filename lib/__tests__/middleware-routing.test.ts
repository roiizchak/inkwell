import { beforeEach, describe, expect, it, vi } from "vitest";

// updateSession imports @/lib/env (validated at load). ESM hoists the imports above ordinary
// top-level statements, so the env vars must be set inside vi.hoisted() to run first. The same
// hoisted block creates the getUser mock referenced by the @supabase/ssr factory below.
const { getUser } = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "sb_publishable_aaaaaaaaaaaaaaaaaaaa";
  return { getUser: vi.fn() };
});
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getUser } }),
}));

import { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

function request(path: string) {
  return new NextRequest(new URL(`http://localhost${path}`));
}
function signedIn() {
  getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
}
function signedOut() {
  getUser.mockResolvedValue({ data: { user: null } });
}
function redirectTarget(res: Response): string | null {
  return res.headers.get("location");
}

describe("updateSession routing (default-deny)", () => {
  beforeEach(() => getUser.mockReset());

  describe("unauthenticated", () => {
    beforeEach(signedOut);

    it("passes the public landing route", async () => {
      const res = await updateSession(request("/"));
      expect(res.status).toBe(200);
      expect(redirectTarget(res)).toBeNull();
    });

    it.each(["/login", "/sign-up", "/auth/confirm"])(
      "passes public route %s",
      async (path) => {
        const res = await updateSession(request(path));
        expect(res.status).toBe(200);
        expect(redirectTarget(res)).toBeNull();
      }
    );

    it.each(["/dashboard", "/orders", "/settings", "/whatever"])(
      "redirects protected route %s to /login with a redirect param",
      async (path) => {
        const res = await updateSession(request(path));
        expect(res.status).toBe(307);
        const loc = redirectTarget(res)!;
        expect(loc).toContain("/login");
        expect(loc).toContain(`redirect=${encodeURIComponent(path)}`);
      }
    );
  });

  describe("authenticated", () => {
    beforeEach(signedIn);

    it.each(["/login", "/sign-up"])(
      "bounces %s to /dashboard",
      async (path) => {
        const res = await updateSession(request(path));
        expect(res.status).toBe(307);
        expect(redirectTarget(res)).toContain("/dashboard");
      }
    );

    it("does NOT bounce the /auth/confirm callback", async () => {
      const res = await updateSession(request("/auth/confirm"));
      expect(res.status).toBe(200);
      expect(redirectTarget(res)).toBeNull();
    });

    it("allows a protected route", async () => {
      const res = await updateSession(request("/dashboard"));
      expect(res.status).toBe(200);
      expect(redirectTarget(res)).toBeNull();
    });
  });
});
