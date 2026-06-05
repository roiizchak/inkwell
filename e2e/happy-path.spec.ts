import { expect, test, type Page } from "@playwright/test";

// Unique per run so reruns against a non-reset DB don't collide.
const runId = Date.now();
const userA = {
  name: "Ada Author",
  email: `e2e-${runId}-a@example.com`,
  password: "test-password-123",
};
const userB = {
  name: "Ben Writer",
  email: `e2e-${runId}-b@example.com`,
  password: "test-password-123",
};
// Distinctive title so the RLS assertion can't match incidental text.
const orderTitle = `RLS probe order ${runId}`;

async function signUp(
  page: Page,
  user: { name: string; email: string; password: string }
) {
  await page.goto("/sign-up");
  await page.locator("#fullName").fill(user.name);
  await page.locator("#email").fill(user.email);
  await page.locator("#password").fill(user.password);
  await page.getByRole("button", { name: "Create account" }).click();
  // Local Supabase auto-confirms (enable_confirmations=false) -> lands on the dashboard.
  await page.waitForURL("**/dashboard");
}

test.describe.serial("Inkwell auth + RLS happy path", () => {
  test("user A signs up, creates an order, sees it, signs out, is then blocked", async ({
    page,
  }) => {
    await signUp(page, userA);
    await expect(
      page.getByRole("heading", { name: "Overview" })
    ).toBeVisible();

    // Create an order (defaults cover every field except the required title).
    await page.goto("/orders/new");
    await page.locator('input[name="title"]').fill(orderTitle);
    // The submit button stays disabled until the store resolves the auth session (NewOrderForm
    // passes ready={!loading}), so Playwright's actionability auto-wait handles the race — no
    // manual retry needed. A single click is enough.
    await page.getByRole("button", { name: "Create order" }).click();

    // The success dialog proves the insert committed. Target its unique "Create another" button
    // ("Order created" also appears in a transient toast, an ambiguous match).
    await expect(
      page.getByRole("button", { name: "Create another" })
    ).toBeVisible({ timeout: 15_000 });

    // A sees the order on the orders list (provider fetches async -> allow for the skeleton).
    await page.goto("/orders");
    await expect(page.getByText(orderTitle)).toBeVisible({ timeout: 15_000 });

    // Sign out (Settings -> Account tab -> Sign out). The settings page is tabbed (Radix Tabs
    // unmounts inactive panels), so select the Account tab before the button exists.
    await page.goto("/settings");
    await page.getByRole("tab", { name: "Account" }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL("**/login");

    // Now blocked from protected routes.
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/);
    await expect(page).toHaveURL(/\/login/);
  });

  test("user B cannot see user A's order (RLS isolation)", async ({
    browser,
  }) => {
    // Fresh context = no shared cookies/session with user A.
    const context = await browser.newContext();
    const page = await context.newPage();

    await signUp(page, userB);

    // Non-vacuous: prove B's dashboard actually rendered (not a 401/empty shell)...
    await expect(
      page.getByRole("heading", { name: "Overview" })
    ).toBeVisible();

    // ...then confirm A's order is absent for B, on both surfaces.
    await page.goto("/orders");
    await expect(page.getByText(orderTitle)).toHaveCount(0);
    await page.goto("/dashboard");
    await expect(page.getByText(orderTitle)).toHaveCount(0);

    await context.close();
  });
});
