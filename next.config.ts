import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Supabase origins the browser must reach: REST/Auth/Storage (https) + Realtime (wss).
// Local dev talks to the Docker stack on 127.0.0.1:54321 over http/ws.
const supabaseConnect = isDev
  ? "http://127.0.0.1:54321 ws://127.0.0.1:54321 https://*.supabase.co wss://*.supabase.co"
  : "https://*.supabase.co wss://*.supabase.co";

// CSP ships as Report-Only first (see DEPLOY.md): observe violations before enforcing.
// 'unsafe-eval' is dev-only (Next HMR); 'unsafe-inline' stays for Next's inline runtime
// + Tailwind styles until a nonce flow is introduced.
const csp = [
  `default-src 'self'`,
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  `style-src 'self' 'unsafe-inline'`,
  `img-src 'self' blob: data:`,
  `font-src 'self'`,
  `connect-src 'self' ${supabaseConnect}`,
  `object-src 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `frame-ancestors 'none'`,
  // NOTE: when you flip this header to enforcing (see DEPLOY.md §3), add
  // `upgrade-insecure-requests` here — it is ignored (and warns) in a Report-Only policy.
]
  .join("; ")
  .concat(";");

const securityHeaders = [
  // Report-Only: does not block. Flip the key to "Content-Security-Policy" to enforce
  // once the browser console shows no app-breaking violations.
  { key: "Content-Security-Policy-Report-Only", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // HSTS only in production (would break http://localhost in dev).
  ...(isDev
    ? []
    : [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]),
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
