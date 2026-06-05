import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { ORDER_STATUSES } from "@/lib/data/types";
import { STATUS_LABEL } from "@/lib/format";

// The Deno Edge Function (supabase/functions/notify-status-change/index.ts) keeps its own
// STATUS_LABEL map because it cannot import lib/format.ts. This test parses that source and
// asserts it stays in sync with the canonical STATUS_LABEL (both keys AND values), so neither a
// new status nor a relabel can silently drift the email copy from the app.
describe("edge function status map stays in sync with the app", () => {
  const fnPath = fileURLToPath(
    new URL("../../supabase/functions/notify-status-change/index.ts", import.meta.url)
  );
  const src = readFileSync(fnPath, "utf8");

  const block = src.match(/const STATUS_LABEL[^{]*\{([\s\S]*?)\}/);
  const parsed: Record<string, string> = {};
  for (const line of (block?.[1] ?? "").split("\n")) {
    const m = line.match(/^\s*([a-z_]+)\s*:\s*"([^"]*)"/);
    if (m) parsed[m[1]] = m[2];
  }

  it("found a STATUS_LABEL block in the function source", () => {
    expect(Object.keys(parsed).length).toBeGreaterThan(0);
  });

  it("covers exactly the ORDER_STATUSES keys", () => {
    expect(Object.keys(parsed).sort()).toEqual([...ORDER_STATUSES].sort());
  });

  it("matches the app's STATUS_LABEL values", () => {
    expect(parsed).toEqual({ ...STATUS_LABEL });
  });
});
