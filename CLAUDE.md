@AGENTS.md
@HANDOFF.md

## Live deployment (2026-06-05) — Stage 5 DONE

Inkwell is deployed and functional.

- **App:** https://inkwell-roi-dashboard.netlify.app (Netlify site `inkwell-roi-dashboard`, team `claude`,
  site id `d4799621-1fa8-4ba2-a8b1-9b7505b5ddb7`).
- **Supabase (prod):** project `inkwell`, ref `qzunexckzmazkxslupxn`, region `eu-central-1`. Migration
  pushed; Edge Function `notify-status-change` deployed; secrets set (`WEBHOOK_SECRET`, `RESEND_API_KEY`,
  `RESEND_FROM`). Auth Site URL + redirect allowlist point at the Netlify domain.
- **Email pipeline:** live `pg_net` trigger `inkwell_notify_status_change` on `public.orders`
  (status change → function → Resend). Verified: bad secret 401, good secret runs.

### Deploy gotchas (read before redeploying)
- `netlify deploy --build` **fails on local Windows** (edge-bundler can't load the `proxy.ts` middleware
  handler). Build on **Linux**: a Docker `node:22-bookworm` container, source bind-mounted **read-only**,
  tarred into the container's own FS (single filesystem — separate Docker volumes for `.next`/`.netlify`
  cause an `EXDEV` rename failure in the plugin's publish step), then `npm ci` + `npx netlify-cli@26 deploy
  --build --prod` with `NETLIFY_AUTH_TOKEN` + `NETLIFY_SITE_ID`. Exact command + values in `.env` (gitignored)
  and project memory (`build-progress.md`).
- Secrets (DB password, webhook secret, API keys, Netlify token) live only in **`.env`** (gitignored) — never
  committed. The webhook trigger was created live via `psql` (not a migration) so the secret stays out of git.

### Still open (not blockers)
- **Resend = sandbox sender** (`onboarding@resend.dev`) — only delivers to the Resend account owner. Verify a
  domain for real multi-user mail.
- **Prod auth auto-confirms** sign-ups (the dev `enable_confirmations=false` rode along on `config push`).
  Harden per `DEPLOY.md` §2 (confirmations on + Auth SMTP + password rules + captcha).
- Pre-existing lint error in `components/marketing/reveal.tsx` (`react-hooks/set-state-in-effect`), untouched.
