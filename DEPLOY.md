# Inkwell — Deploy & Production Runbook

Stage 5 deliverable. This is the ordered, copy-pasteable path from the local build to a live
Netlify + hosted-Supabase deployment, plus production hardening and how to run the test suites.

> Scope note: the config, code, Edge Function, migration, tests, and this runbook are committed.
> The **live** steps below (creating accounts, linking, pushing, deploying) are run by you — they
> need real Supabase / Netlify / Resend accounts.

---

## 0. Environment variables (reference)

**App (browser-exposed, set in Netlify):**

| Var | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | hosted project URL, e.g. `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the project's `sb_publishable_...` anon key |

**Edge Function secrets (server-only, set with `supabase secrets set` — NEVER `NEXT_PUBLIC_`):**

| Secret | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM` | verified sender, e.g. `Inkwell <orders@yourdomain.com>` |
| `WEBHOOK_SECRET` | shared secret; must equal the `x-webhook-secret` header on the DB webhook |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-injected into deployed functions — do not
set them. For local `functions serve`, put the three secrets in `supabase/functions/.env`
(gitignored via `.env*`).

---

## 1. Deploy steps (in order)

1. **Create the hosted Supabase project** (supabase.com). Note the project ref.
2. **Link & push the schema:**
   ```bash
   supabase link --project-ref <ref>
   supabase db push          # applies supabase/migrations/* (init schema, RLS, storage)
   ```
3. **Resend (prerequisite — do this BEFORE deploying the function):** create a Resend account, add
   your sending domain, and complete DNS verification. An unverified domain makes Resend reject
   sends. Note the verified `from` address.
4. **Deploy the Edge Function:**
   ```bash
   supabase functions deploy notify-status-change --no-verify-jwt
   ```
   `--no-verify-jwt` is required because the caller is a Database Webhook, not a logged-in user;
   the function gates on `WEBHOOK_SECRET` instead. (`config.toml` already sets
   `[functions.notify-status-change] verify_jwt = false` for local parity.)
5. **Set the secrets:**
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxx RESEND_FROM="Inkwell <orders@yourdomain.com>" WEBHOOK_SECRET=$(openssl rand -hex 32)
   ```
   Keep the generated `WEBHOOK_SECRET` value — you need it in step 6.
6. **Create the Database Webhook** (Dashboard -> Database -> Webhooks -> Create):
   - Table: `public.orders`  ·  Events: **UPDATE** only
   - Type: HTTP Request -> POST -> the function URL
     `https://<ref>.supabase.co/functions/v1/notify-status-change`
   - HTTP header: `x-webhook-secret: <the WEBHOOK_SECRET from step 5>`
   This is the **only** webhook wiring — there is intentionally no trigger in the migrations, so
   nothing double-fires. The function itself filters to genuine status changes.
7. **Apply production Auth hardening** (Dashboard -> Authentication, see §2).
8. **Netlify:** connect the repo (build settings come from `netlify.toml`). Set
   `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (hosted values) under
   Environment variables. Deploy.
9. **Point Supabase auth at the live domain:** Dashboard -> Authentication -> URL Configuration:
   - Site URL = `https://<your-site>.netlify.app`
   - Additional redirect URLs = `https://<your-site>.netlify.app/auth/confirm**`
     **The `**` wildcard suffix is required:** sign-up and magic-link generate
     `/auth/confirm?next=<path>`, and Supabase rejects a redirect whose query string is not
     covered by the allowlist. A bare `/auth/confirm` (no wildcard) breaks email confirmation /
     magic-link sign-in once confirmations are enabled.
10. **Live retest** (see §4).

---

## 2. Production Auth hardening (hosted-project settings)

Local `supabase/config.toml` is intentionally left dev-permissive (auto-confirm, 6-char passwords)
so local dev stays frictionless. Apply these in the **hosted** project's Dashboard:

- **Email confirmations: ON.** (`Authentication -> Providers -> Email -> Confirm email`.)
- **Secure password change: ON** (requires recent re-auth to change password).
- **Minimum password length: 12**, and require lower/upper/digits/symbols
  (`Authentication -> Policies / Password`).
- **CAPTCHA: ON** (hCaptcha or Cloudflare Turnstile). Add the secret in the Dashboard. Note: a
  captcha also needs a client widget on `/login` and `/sign-up` — wire it when you have keys
  (tracked as the one remaining app-code hardening task; the app works without it until then).
- **Session timebox** (e.g. 24h) and keep refresh-token rotation on (already on locally).
- **Auth email SMTP:** configure a real sender (Resend SMTP, SendGrid, SES) so confirmation /
  magic-link emails actually deliver in prod.
- **URLs:** Site URL + redirect URLs = the Netlify HTTPS domain (step 9).

**Transport / cookies:** `@supabase/ssr` sets `HttpOnly` + `SameSite=Lax` and adds `Secure`
automatically over HTTPS, so the Netlify domain gets secure cookies with no code change. HSTS and
the other security headers come from `next.config.ts` (§3).

---

## 3. Security headers (already committed)

`next.config.ts` adds, for all routes: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
`Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` (prod only). The CSP
ships as **`Content-Security-Policy-Report-Only`** so it observes without breaking the app.

**To enforce the CSP:** load the deployed site, open DevTools, exercise the app (auth, orders,
realtime), and confirm there are no CSP violation reports that would break functionality. Then in
`next.config.ts` rename the header key from `Content-Security-Policy-Report-Only` to
`Content-Security-Policy`. Consider tightening `script-src` with a nonce flow via `proxy.ts` before
enforcing, to drop `'unsafe-inline'`.

---

## 3b. Deferred hardening (known follow-ups)

Not blocking a first deploy, but worth doing before high volume:

- **Email idempotency.** A duplicate webhook delivery or a retry after a 5xx can send the same
  status-change email twice. The function already filters to genuine status changes, but there is
  no dedupe store. To make it exactly-once, add a `notification_events` table keyed on
  `(order_id, old_status, new_status, updated_at)` with a unique constraint, insert-or-ignore
  before sending, and 200-skip when the row already exists.
- **Pin Edge Function deps.** `index.ts` imports `npm:@supabase/supabase-js@2` and `npm:resend@4`
  (major-only, matching Supabase's own examples). For reproducible deploys, pin exact versions and
  commit a `deno.lock` for `supabase/functions`.
- **Captcha widget.** Enabling captcha in the Dashboard (§2) also needs the client widget wired on
  `/login` and `/sign-up`.

## 4. Verify the deploy (live)

1. Sign up on the deployed site -> confirm you reach the dashboard.
2. Create an order -> it appears on `/dashboard` and `/orders`.
3. With **email notifications ON** (Settings), change the order's status -> a Resend email arrives.
4. Turn notifications **OFF**, change status again -> no email (the function no-ops; check its logs
   in the Supabase Dashboard -> Edge Functions -> Logs: `"skipped":"notifications disabled"`).
5. Sign up a second user -> confirm they cannot see the first user's order (RLS isolation).

---

## 5. Running the test suites locally

**Unit (Vitest)** — no infra needed:
```bash
npm run test
```

**E2E (Playwright)** — needs the local Supabase stack + a clean DB:
```bash
supabase start --ignore-health-check     # if not already up
npx playwright install chromium          # one-time
npm run e2e                              # global-setup runs `supabase db reset` automatically
```
`e2e/global-setup.ts` checks Supabase health and resets the DB. To test against the current DB
without resetting, set `E2E_SKIP_RESET=1`. The dev server is started automatically by Playwright's
`webServer` config.

**Email function locally:**
```bash
supabase functions serve notify-status-change   # reads supabase/functions/.env
```
Resend does not deliver to Inbucket/Mailpit (that only catches Supabase Auth SMTP). Use a Resend
test key (sends show in the Resend dashboard) or watch the `functions serve` logs for the payload.
