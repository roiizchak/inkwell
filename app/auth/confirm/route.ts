import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/safe-redirect";

const OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

// Auth callbacks set session cookies; make sure no CDN/proxy caches the response.
// Use a RELATIVE Location so the browser resolves it against the host the user is actually on.
// On Netlify, `request.url` carries the deploy-permalink host, and an absolute redirect there
// would land on a different host than where the session cookie was set (silent login failure).
function authRedirect(path: string): NextResponse {
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: path,
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

// Verifies magic-link / email tokens, then redirects into the app.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const type =
    rawType && OTP_TYPES.has(rawType as EmailOtpType)
      ? (rawType as EmailOtpType)
      : null;
  const next = safeInternalPath(searchParams.get("next"));

  const supabase = await createClient();

  // PKCE flow (the default Supabase magic-link / email templates). Once a `code` is present this
  // is the only valid flow — a failed exchange must NOT fall through to the token_hash branch.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error
      ? authRedirect("/login?error=Invalid or expired login link")
      : authRedirect(next);
  }

  // token_hash flow (used when the email templates are customized to {{ .TokenHash }}).
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      return authRedirect(next);
    }
  }

  return authRedirect("/login?error=Could not verify link");
}
