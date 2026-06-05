# Inkwell — Project Handoff & Runbook

A handoff document for anyone (human or AI) picking up this project. Read this top to bottom
before making changes. It captures what the product is, how it's built, what's done, the
non-obvious gotchas, and what remains.

> **Read order for a fresh model:** `AGENTS.md` → this file → `PRODUCT.md` → `DESIGN.md`, then
> the relevant source. `AGENTS.md` carries one hard rule: **this is Next.js 16 with breaking
> changes from older versions** — consult `node_modules/next/dist/docs/` before writing Next
> code, and don't assume training-data conventions.

---

## 1. What this is

**Inkwell** is a SaaS client dashboard for a **content-writing business**. Clients sign in to:

- track all their content **orders** and each order's progress,
- place new orders through a fast, low-friction form,
- manage account settings (profile, preferences, theme, notifications).

It replaces email/spreadsheet back-and-forth with one calm place to see "where is my content and
what's next."

**Important domain note:** the original UI inspiration came from screenshots of a *client/invoice*
app. Those were used for **visual style only**. The domain is **content orders**, not invoicing.
Do not reintroduce invoice/client-billing concepts.

**Account model:** single-client login. Each user sees only their own data, enforced by Postgres
**RLS** (`auth.uid() = user_id`). No org/multi-tenant/team sharing.

---

## 2. Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js 16.2.7**, App Router, Turbopack | `middleware` convention renamed to **`proxy.ts`** (exports `proxy`). `params` is **async** (a Promise). |
| UI runtime | **React 19.2.4** | |
| Language | TypeScript (strict) | |
| Styling | **Tailwind CSS v4** | Tokens via `@theme inline` + CSS vars in `app/globals.css`. **OKLCH** throughout. No `tailwind.config.js` — v4 is CSS-first. |
| Components | **shadcn/ui**, `radix-nova` preset | Unified `radix-ui` package: `import { Slot } from "radix-ui"` → `Slot.Root`. |
| Forms | react-hook-form + **zod** (`@hookform/resolvers`) | |
| Backend | **Supabase** (Postgres + Auth + Storage) | Local stack via Docker + Supabase CLI. `@supabase/ssr` for cookie-based sessions. |
| Icons | `lucide-react` | Don't add a second icon set. |
| Toasts | `sonner` | |
| Theme | `next-themes` | light default, `enableSystem`. |
| Deploy target | **Netlify** (`@netlify/plugin-nextjs`) | Not yet configured — Stage 5. |

**Scripts:** `npm run dev` · `npm run build` · `npm run start` · `npm run lint`.

---

## 3. Architecture & key conventions

### Swappable data layer (the most important pattern)
Pages/components **never import Supabase directly for order data**. They call a data layer:

- `lib/data/types.ts` — the domain contract: `Order`, `OrderInput`, `OrderStatus`, `ContentType`,
  `OrderTone`, `OrderPriority`, `Settings`, `OrdersRepository`, `OrderStats`, plus const tuples
  (`CONTENT_TYPES`, `ORDER_STATUSES`, `ORDER_PRIORITIES`, `ORDER_TONES`).
- `lib/data/store.tsx` — `OrdersProvider` + `useOrders()` hook. **Currently Supabase-backed.**
  In Stage 2 this was localStorage; Stage 3 swapped the implementation **without touching pages**.
  Exposes: `orders`, `loading`, `stats`, `getOrder`, `createOrder`, `updateOrder`, `setStatus`,
  `removeOrder`, `uploadAttachment`, `removeAttachment`, `getAttachmentUrl`, `refresh`.
- `lib/data/seed.ts` — `computeStats()` (real `new Date()` + `parseLocalDate`); seed fixtures.

If you change the persistence backend again, reimplement `store.tsx` against the same context
shape. That's the seam.

### snake_case ↔ camelCase
DB rows are snake_case; the domain model is camelCase. `store.tsx` has `rowToOrder()` /
`inputToRow()` converters. Keep all conversion there.

### Formatting / display
`lib/format.ts` — `STATUS_LABEL`, `CONTENT_TYPE_LABEL`, `TONE_LABEL`, `PRIORITY_LABEL`,
`formatDate`, `formatWordCount`, `parseLocalDate`, `dueRelative` (timezone-safe), `initials`.
**Dates are timezone-sensitive** — always go through `parseLocalDate` / `dueRelative`, never `new
Date(isoDateString)` for date-only values (it parses as UTC midnight and shifts the day).

### Validation
`lib/validations/order.ts` — `orderFormSchema`, `orderFormDefaults`, `toOrderInput`. `wordCount` is
a string field in the form, coerced on submit. `dueDate` is an ISO date with a refine.

### Auth & route protection
- `lib/supabase/{client,server,middleware}.ts` — browser client, server client (cookie
  getAll/setAll), and `updateSession` helper.
- `proxy.ts` (repo root) — calls `updateSession` on every request (matcher excludes static assets).
- `lib/supabase/middleware.ts` — `updateSession` refreshes the session and guards routes:
  - Protected prefixes: `/dashboard`, `/orders`, `/settings` → unauthenticated users get redirected
    to `/login?redirect=<path>`.
  - Auth routes `/login`, `/sign-up` → authenticated users get bounced to `/dashboard`.
  - `redirectPreservingCookies()` copies refreshed auth cookies onto redirects (don't drop the
    session on redirect).
  - **Rule:** never run code between `createServerClient(...)` and `supabase.auth.getUser()`.
  - Always trust **`getUser()`** (not `getSession()`) for server-side auth decisions.
- `lib/safe-redirect.ts` — `safeInternalPath()` blocks open-redirects (rejects `//`, `/\`,
  non-`/` values). Use it for any `?redirect=` handling.
- `app/auth/confirm/route.ts` — OTP / magic-link verification GET handler.
- `app/(auth)/actions.ts` — `signOut` server action.

### Route groups
- `app/(auth)/` — login, sign-up (public). Login is Suspense-wrapped (uses `useSearchParams`).
- `app/(dashboard)/` — all signed-in pages; group `layout.tsx` renders the sidebar + mobile nav
  and wraps children in `OrdersProvider`.
- `app/page.tsx` — **public marketing landing** (Stage 4). `/` is intentionally NOT protected.

---

## 4. Design system (see `DESIGN.md` for the full spec)

- Light theme, **product** register for the app, **brand** register for the landing.
- Restrained palette + one committed **coral** accent: `--primary: oklch(0.63 0.2 27)`.
- Warm-tinted neutrals (hue ~40–60), never pure black/white. Dark sidebar rail
  `--sidebar: oklch(0.2 0.008 40)`.
- Font: **Geist Sans** (wired via `next/font` as `--font-sans`) + Geist Mono. This is committed
  brand identity — keep it even though generic font-pickers would "reflex-reject" Geist.
- Status tokens: `--status-{draft,submitted,progress,review,completed,cancelled}` rendered as soft
  tint bg + darker text.
- Radius: cards ~14px (`--radius: 0.875rem`), inputs/buttons ~10px, badges pill.
- Honored bans: no side-stripe borders, no gradient text, no decorative glassmorphism, no
  hero-metric cliché, no identical card grids, **no em dashes in UI copy**, no per-section eyebrows.

The `impeccable` skill (`$impeccable`) drives design work here; `PRODUCT.md` + `DESIGN.md` are its
context files. Use `$impeccable craft <feature>` for new surfaces.

---

## 5. Build stages — status

| Stage | Scope | Status |
|---|---|---|
| 0 | Scaffold, tokens, `PRODUCT.md`/`DESIGN.md`, domain types | ✅ Done |
| 1 | All signed-in pages, static (style from screenshots) | ✅ Done |
| 2 | Interactive with local data (localStorage) + routing | ✅ Done |
| 3 | Supabase auth + DB + RLS + Storage (data layer swapped) | ✅ Done |
| 4 | Public marketing landing page | ✅ Done |
| 5 | Security headers, tests (Vitest+Playwright), **email delivery**, deploy + retest | ✅ **Done — LIVE** |

Each stage ended with a Codex code review whose findings were applied (open-redirect guard,
cookie preservation on redirect, attachment order-ownership RLS, upload rollback, a11y fixes,
scroll-lock restore, reveal fallback, etc.).

### Stage 4 landing page (most recent work)
- `app/page.tsx` (server component) — hero, workflow trust band, 3 alternating feature rows,
  4-up secondary features, how-it-works (3 steps), pricing (3 tiers, Studio featured), FAQ
  (`<details>`), dark CTA band, footer.
- `components/marketing/` — `site-header.tsx` (client: sticky nav, mobile menu, scroll state,
  `z-50` fixed), `site-footer.tsx`, `brand.tsx` (`Mark`/`Wordmark`, coral Feather logo),
  `app-frame.tsx` (browser-chrome around `next/image`), `reveal.tsx` (client:
  IntersectionObserver scroll reveal that is **visible-by-default** with a 1s fallback so content
  never stays hidden).
- Imagery is **real product screenshots** at `public/marketing/*.png` (1440×772), captured from the
  live dashboard. To regenerate: run the app logged in, screenshot `/dashboard`, `/orders`,
  `/orders/new` at 1440px width via Playwright, save over the existing files.
- Motion utilities (`ink-rise`, `ink-reveal`) live at the bottom of `app/globals.css`, with
  `prefers-reduced-motion` fallbacks.
- **Pricing numbers are placeholders** ($290 / $690 / Custom). Replace with real pricing.

### Stage 5 — productionization & deploy (most recent work, LIVE)
Twice Codex-reviewed (plan + diff). Build green, **unit 52/52**, **e2e 2/2**.
- **Email on status change:** `supabase/functions/notify-status-change/index.ts` (Deno + Resend). Gated on a
  shared-secret header (`x-webhook-secret`, constant-time compare; deployed `--no-verify-jwt`). Diffs
  old/new status, respects `profiles.email_notifications`, fetches the recipient via
  `auth.admin.getUserById`, HTML-escapes the title + sanitizes the subject. The label map is kept in sync
  with `lib/format.ts` by a unit test. Fired in prod by a live `pg_net` trigger (created via `psql`, not a
  committed migration — secret stays out of git).
- **Security headers:** `next.config.ts` `headers()` — CSP as **Report-Only** (dev/prod split, Supabase
  `connect-src` incl `wss`) + hard headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy,
  Permissions-Policy, HSTS prod-only). Flip CSP to enforcing after observing zero violations (DEPLOY.md §3).
- **Real bug fixed:** `OrderForm` submit is gated on `ready={!loading}` (`new-order-form.tsx`) — a fast user
  could previously submit before the auth session resolved and hit a "Not authenticated" toast.
- **Tests:** Vitest (`vitest.config.ts`, `lib/__tests__/*`) + Playwright (`playwright.config.ts`, `e2e/`,
  `globalSetup` health-check + `supabase db reset`, `E2E_SKIP_RESET=1` to skip). `npm run test` / `npm run e2e`.
- **Deploy:** `netlify.toml` + `@netlify/plugin-nextjs`; full runbook in **`DEPLOY.md`**. See `CLAUDE.md`
  "Live deployment" for the live URLs, the Windows-edge-bundler / EXDEV gotchas, and the Docker-on-Linux
  build command. Deferred follow-ups (idempotency table, exact Edge dep pins) documented in DEPLOY.md §3b.

---

## 6. Local development setup

### Prerequisites
- Node (see `.nvmrc`), Docker Desktop running, Supabase CLI.

### Env
`.env.local` (local Supabase defaults):
```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   # the new sb_publishable key format
```
Never put service-role keys or secrets in `NEXT_PUBLIC_*`. Only `NEXT_PUBLIC_*` is exposed to the
browser bundle.

### Start the stack (Windows gotchas baked in)
```bash
supabase start --ignore-health-check
```
- **Why `--ignore-health-check`:** on Windows the Kong health check on :54321 returns a
  false-negative ("connection refused") even when all containers are healthy. Analytics is disabled
  in `supabase/config.toml` (`[analytics] enabled = false`) to avoid a related startup failure.
  Verify health manually: REST should return 200 at `http://127.0.0.1:54321/rest/v1/`.
- `docker` on PATH resolves to a system32 stub that prints nothing — call **`docker.exe`** for
  manual container commands.
- Local auth has `enable_confirmations = false`, so email/password sign-ups **auto-confirm**
  locally (no Mailpit click needed). Mailpit (local SMTP) is at `http://127.0.0.1:54324`.

```bash
npm run dev    # http://localhost:3000
```

### Database
- One migration: `supabase/migrations/20260603000000_init.sql` — enums (`content_type`,
  `order_status`), `profiles` (with `handle_new_user` trigger to create a profile row on signup),
  `orders` (with `set_updated_at` trigger), `order_attachments`, RLS policies on all tables, and a
  private `attachments` Storage bucket with matching storage policies
  (`(storage.foldername(name))[1] = auth.uid()::text`).
- RLS pattern: `(select auth.uid()) = user_id`. Attachment inserts also check order ownership via an
  `exists()` subquery.
- To reset local data: `supabase db reset` (re-runs the migration).

---

## 7. Known follow-ups / open items

- **Stage 5 is the whole remaining build.** In particular:
  - **Email notifications have no sender.** The Settings "Email notifications" toggle correctly
    persists `profiles.email_notifications` and loads it back, but **nothing consumes it** — no
    email is ever sent on status change. Building real delivery needs a provider (Resend or SMTP)
    + a trigger point (Postgres trigger → Edge Function, or app-side send on status change), gated
    on the preference. Local dev can send through Mailpit (:54324) with no external account.
  - Deferred security hardening for production: Supabase Auth rate-limit / CAPTCHA, require email
    confirmation in prod, cookie `Secure`/`SameSite` review.
  - Tests: data-layer + validation unit tests (Vitest), E2E happy path (Playwright):
    sign-up → create order → see on dashboard → sign out → blocked from `/dashboard` → verify
    cross-user RLS isolation.
  - Netlify deploy: `netlify.toml` + `@netlify/plugin-nextjs`, set Supabase env vars + Auth
    redirect URLs to the Netlify domain, then retest live.
- **Cosmetic, pre-existing:** the dashboard sidebar/mobile-nav avatar shows a hardcoded "RC" /
  "Riley Carter" rather than the real auth user; `order-detail` `generateMetadata` resolves titles
  from seed only (DB orders render a generic "Order" tab title). Wire both to the real user/order.
- Landing: logged-in users still see the marketing page at `/` (no auto-redirect to dashboard) —
  intentional, but trivially changeable if desired. No OG image asset yet (text metadata only).

---

## 8. File map (orientation)

```
app/
  (auth)/{login,sign-up}/page.tsx, actions.ts, layout.tsx
  (dashboard)/{dashboard,orders,orders/new,orders/[id],settings}/page.tsx, layout.tsx
  auth/confirm/route.ts          # OTP verification
  page.tsx                       # public landing (Stage 4)
  layout.tsx, globals.css        # root: fonts, ThemeProvider, Toaster; OKLCH tokens + motion
components/
  ui/                            # 22 shadcn primitives (radix-nova)
  dashboard/                     # sidebar, mobile-nav, stat-card, sparkline, orders-table, ...
  orders/                        # order-form, order-detail-content, success-dialog, orders-view
  settings/settings-form.tsx
  marketing/                     # site-header/footer, brand, app-frame, reveal  (Stage 4)
  theme-provider.tsx
lib/
  data/{types.ts, store.tsx, seed.ts}     # swappable data layer (the seam)
  supabase/{client,server,middleware}.ts
  validations/order.ts
  format.ts, safe-redirect.ts, utils.ts
proxy.ts                         # Next 16 middleware (was middleware.ts)
supabase/{config.toml, migrations/20260603000000_init.sql}
PRODUCT.md, DESIGN.md            # impeccable design context
AGENTS.md, CLAUDE.md             # agent instructions (Next 16 warning; CLAUDE imports this file)
```

---

## 9. Working agreements (how to proceed)

- Follow the **Next.js 16** rule in `AGENTS.md`: check `node_modules/next/dist/docs/` before writing
  Next code; `proxy.ts` not `middleware.ts`; `params` is async.
- Keep the **data-layer seam** intact — pages call `useOrders()`, not Supabase.
- Respect the design system and bans; use `$impeccable` for UI work.
- After each stage of work, a **Codex review** has been the norm — keep that loop.
- Update this file and the project memory when something non-obvious changes.
