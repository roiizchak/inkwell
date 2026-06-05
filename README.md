# Inkwell

A calm client dashboard for a content-writing business. Clients sign in to track every
content order and its progress, place new orders through a fast, low-friction form, and
manage their account, replacing the email-and-spreadsheet back-and-forth with one place
that answers "where is my content and what's next."

**Live demo:** https://inkwell-roi-dashboard.netlify.app

![Dashboard](public/marketing/marketing-dashboard.png)

---

## Features

- **Order tracking** with per-order status, due dates, and progress at a glance.
- **Fast order intake** form (content type, tone, priority, word count, brief, attachments)
  with client- and server-side validation.
- **Status-change email notifications** (Supabase Edge Function + Resend), gated on a
  per-user preference and a shared-secret webhook.
- **Account settings** including profile, preferences, theme, and notification toggles.
- **Strict per-user data isolation** enforced in Postgres with Row Level Security
  (`auth.uid() = user_id`) on every table, plus a private, owner-scoped Storage bucket.
- **Public marketing landing page** with real product screenshots.

|  |  |
|---|---|
| ![Orders](public/marketing/marketing-orders.png) | ![New order](public/marketing/marketing-neworder.png) |

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI runtime | React 19, TypeScript (strict) |
| Styling | Tailwind CSS v4 (CSS-first, OKLCH tokens) |
| Components | shadcn/ui on a unified `radix-ui` |
| Forms | react-hook-form + zod |
| Backend | Supabase (Postgres + Auth + Storage, RLS) |
| Email | Supabase Edge Function (Deno) + Resend |
| Hosting | Netlify (`@netlify/plugin-nextjs`) |
| Testing | Vitest (unit) + Playwright (e2e) |

---

## Architecture highlights

- **Swappable data layer.** Pages never import Supabase directly for order data, they call
  a repository seam in [`lib/data/`](lib/data) (`OrdersProvider` / `useOrders()`). The
  backend started as `localStorage` and was swapped to Supabase without touching a single
  page, isolating persistence behind one contract.
- **Auth at the edge.** Session refresh and route protection run in
  [`proxy.ts`](proxy.ts) (Next.js 16's renamed middleware) via `@supabase/ssr`, trusting
  `getUser()` for every server-side decision and guarding protected route prefixes with a
  default-deny redirect to login.
- **Security-minded.** Open-redirect guard on `?redirect=`, server-side input validation,
  RLS + ownership checks on attachment inserts, env-var validation at module load, and
  hardened response headers (CSP, HSTS, frame and content-type protections); see
  [`DEPLOY.md`](DEPLOY.md).

More detail on the product and design thinking lives in
[`PRODUCT.md`](PRODUCT.md) and [`DESIGN.md`](DESIGN.md).

---

## Running locally

Prerequisites: Node (see [`.nvmrc`](.nvmrc)), Docker Desktop, and the Supabase CLI.

```bash
# 1. Start the local Supabase stack (Postgres + Auth + Storage)
supabase start --ignore-health-check

# 2. Configure env — copy the public local-dev values
#    NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
#    NEXT_PUBLIC_SUPABASE_ANON_KEY=<your local anon/publishable key>
#    (only NEXT_PUBLIC_* is exposed to the browser; never put secrets here)

# 3. Run the app
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run test         # Vitest unit tests
npm run e2e          # Playwright end-to-end tests
npm run lint
```

The database schema (enums, `profiles`, `orders`, `order_attachments`, RLS policies, and a
private Storage bucket) lives in [`supabase/migrations/`](supabase/migrations).
`supabase db reset` re-applies it.

---

## License

[MIT](LICENSE) © Roi Izchak

<sub>Built with Next.js 16 and Supabase.</sub>
