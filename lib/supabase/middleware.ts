import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { env } from "@/lib/env";

// Default-deny: everything is protected unless it matches the public allowlist. Adding a new
// signed-in route therefore protects it automatically — the failure mode is "locked out", not
// "silently exposed". `/auth` covers the magic-link / OTP callback (app/auth/confirm) and must
// stay public. The exact landing route `/` is handled separately (a prefix would match everything).
const PUBLIC_PREFIXES = ["/login", "/sign-up", "/auth"];
// Auth routes that a signed-in user should be bounced away from. Intentionally excludes `/auth`:
// a logged-in user completing a magic link must be allowed to finish the callback.
const AUTH_ROUTES = ["/login", "/sign-up"];

// Refresh the session on every request and guard protected/auth routes.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: do not run code between createServerClient and getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic =
    path === "/" || PUBLIC_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
  const isAuthRoute = AUTH_ROUTES.some((p) => path === p || path.startsWith(`${p}/`));

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", path);
    return redirectPreservingCookies(url, supabaseResponse);
  }

  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return redirectPreservingCookies(url, supabaseResponse);
  }

  return supabaseResponse;
}

// Carry any refreshed Supabase auth cookies onto the redirect response so the
// session isn't dropped when the proxy redirects.
function redirectPreservingCookies(url: URL, from: NextResponse) {
  const res = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => res.cookies.set(cookie));
  return res;
}
