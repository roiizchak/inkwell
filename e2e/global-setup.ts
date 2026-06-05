import { execSync } from "node:child_process";

const SUPABASE_REST = "http://127.0.0.1:54321/rest/v1/";

// Verifies the local Supabase stack is reachable and (unless skipped) resets the DB so the
// suite starts from a known-clean state. Set E2E_SKIP_RESET=1 to skip the (slow) reset.
export default async function globalSetup() {
  try {
    // Any HTTP response (even 401 without an apikey) proves Kong/PostgREST is up.
    await fetch(SUPABASE_REST);
  } catch {
    throw new Error(
      `Local Supabase is not reachable at ${SUPABASE_REST}.\n` +
        "Start it first:  supabase start --ignore-health-check"
    );
  }

  if (process.env.E2E_SKIP_RESET === "1") return;

  try {
    execSync("supabase db reset --no-seed", { stdio: "inherit" });
  } catch {
    throw new Error(
      "`supabase db reset` failed. Ensure the Supabase CLI is installed and the local stack is running.\n" +
        "To skip the reset (and test against current DB state), set E2E_SKIP_RESET=1."
    );
  }
}
