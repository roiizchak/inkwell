import { z } from "zod";

// Fail-fast validation of the public Supabase env vars. Parsed at module load, so a missing or
// malformed value throws immediately at startup instead of surfacing as a cryptic runtime error
// (or, worse, an `undefined` passed into the Supabase client).
//
// IMPORTANT: read each NEXT_PUBLIC_* var as the literal `process.env.NEXT_PUBLIC_X`. Next only
// inlines public env vars into the browser bundle when referenced by their literal name — do NOT
// iterate `process.env` or build the key dynamically, or the value disappears client-side.
const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20),
});

export const env = schema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});
