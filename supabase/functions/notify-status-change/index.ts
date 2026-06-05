// Inkwell — status-change email notifier.
//
// Invoked by a Supabase Database Webhook on `public.orders` UPDATE (created via the
// Dashboard, see DEPLOY.md). Sends the order owner an email when an order's status
// changes, gated on `profiles.email_notifications`.
//
// Deployed with `--no-verify-jwt`; the endpoint is instead gated on a shared secret
// header (`x-webhook-secret`). Secrets (set via `supabase secrets set`):
//   WEBHOOK_SECRET  — must match the header the webhook sends
//   RESEND_API_KEY  — Resend API key
//   RESEND_FROM     — verified sender address, e.g. "Inkwell <orders@yourdomain.com>"
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are auto-injected into deployed functions.
//
// NOTE: this map mirrors STATUS_LABEL in lib/format.ts. Deno can't import that file, so a
// unit test (lib/__tests__/status-label-map.test.ts) asserts the keys stay in sync with
// ORDER_STATUSES in lib/data/types.ts. Keep them aligned.

import { createClient } from "npm:@supabase/supabase-js@2";
import { Resend } from "npm:resend@4";

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  submitted: "Submitted",
  in_progress: "In progress",
  review: "In review",
  completed: "Completed",
  cancelled: "Cancelled",
};

interface OrderRecord {
  id: string;
  user_id: string;
  title: string;
  status: string;
}

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  record: OrderRecord | null;
  old_record: OrderRecord | null;
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// Escape user-controlled text before interpolating into the email HTML (the order title is
// arbitrary user input — prevents HTML/markup injection in the rendered email).
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Strip CR/LF and control chars from the subject line (header-injection defense).
function sanitizeSubject(s: string): string {
  return s.replace(/[\r\n\x00-\x1f\x7f]/g, " ").trim();
}

// Constant-time comparison of the shared secret (this is the only auth gate on a public,
// --no-verify-jwt function; plain === would leak length/prefix via timing).
async function secureEquals(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(a),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const macA = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(a)));
  const macB = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(b)));
  let diff = 0;
  for (let i = 0; i < macA.length; i++) diff |= macA[i] ^ macB[i];
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return json({ error: "method not allowed" }, 405);
  }

  // Gate: shared-secret header (the function is deployed --no-verify-jwt).
  const expected = Deno.env.get("WEBHOOK_SECRET");
  const provided = req.headers.get("x-webhook-secret");
  if (!expected || !provided || !(await secureEquals(expected, provided))) {
    return json({ error: "unauthorized" }, 401);
  }

  let payload: WebhookPayload;
  try {
    payload = (await req.json()) as WebhookPayload;
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }

  const { type, record, old_record } = payload;

  // Only react to a genuine status change on an UPDATE.
  if (
    type !== "UPDATE" ||
    !record ||
    !old_record ||
    record.status === old_record.status
  ) {
    return json({ skipped: "no status change" }, 200);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: "service role not configured" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Respect the user's preference.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("email_notifications, full_name")
    .eq("id", record.user_id)
    .maybeSingle();

  if (profileError) {
    return json({ error: profileError.message }, 500);
  }
  // Distinguish a missing profile (data problem -> 500 so the webhook retries) from a present
  // profile that has opted out (-> 200 no-op). Folding them together would silently drop mail.
  if (!profile) {
    console.error("notify-status-change: no profile row for", record.user_id);
    return json({ error: "profile not found" }, 500);
  }
  if (!profile.email_notifications) {
    console.log("notify-status-change: notifications disabled for", record.user_id);
    return json({ skipped: "notifications disabled" }, 200);
  }

  // profiles does not store email; pull it from auth.users via the admin API.
  const { data: userData, error: userError } =
    await supabase.auth.admin.getUserById(record.user_id);
  if (userError || !userData?.user?.email) {
    return json({ error: userError?.message ?? "no recipient email" }, 500);
  }

  const recipient = userData.user.email;
  const statusLabel = STATUS_LABEL[record.status] ?? record.status;
  // Escape all user-controlled text interpolated into the email.
  const safeTitle = escapeHtml(record.title);
  const greeting = profile.full_name
    ? `Hi ${escapeHtml(profile.full_name)},`
    : "Hi,";

  const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
  const from = Deno.env.get("RESEND_FROM");
  if (!from) {
    return json({ error: "RESEND_FROM not configured" }, 500);
  }

  const { data: sent, error: sendError } = await resend.emails.send({
    from,
    to: [recipient],
    subject: sanitizeSubject(`Your order "${record.title}" is now ${statusLabel}`),
    html: `<p>${greeting}</p>
<p>The status of your content order <strong>${safeTitle}</strong> just changed to
<strong>${escapeHtml(statusLabel)}</strong>.</p>
<p>Sign in to your Inkwell dashboard to see the details.</p>
<p style="color:#888;font-size:12px">You're receiving this because email notifications are on in
your Inkwell settings. You can turn them off any time under Settings.</p>`,
  });

  if (sendError) {
    console.error("notify-status-change: Resend error", sendError.message);
    return json({ error: sendError.message }, 502);
  }

  console.log(
    `notify-status-change: sent ${sent?.id ?? "?"} to ${recipient} (${record.status})`
  );
  return json({ sent: true, id: sent?.id, status: record.status }, 200);
});
