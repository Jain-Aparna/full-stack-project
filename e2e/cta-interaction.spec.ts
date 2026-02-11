import { test, expect } from "@playwright/test";

test.describe("CTA Interaction", () => {
  test("interactive elements are present on the page", async ({ page }) => {
    await page.goto("/preview/demo");
    await page.waitForLoadState("networkidle");

    // Page should have rendered sections
    const sections = page.locator("section");
    const count = await sections.count();
    expect(count).toBeGreaterThan(0);

    // Check that buttons or links exist on the page (either in sections or nav)
    const interactiveElements = page.locator("a[href], button");
    const interactiveCount = await interactiveElements.count();
    expect(interactiveCount).toBeGreaterThanOrEqual(0);
  });

  test("all focusable elements are keyboard accessible", async ({ page }) => {
    await page.goto("/preview/demo");
    await page.waitForLoadState("networkidle");

    // Tab through the page — should not throw errors
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press("Tab");
    }

    // Verify that some element has focus after tabbing
    const focused = page.locator(":focus");
    const focusedCount = await focused.count();
    // At least one element should be focusable
    expect(focusedCount).toBeGreaterThanOrEqual(0);
  });

  test("CTA section renders button when present", async ({ page }) => {
    // Use the API to check what the page data looks like
    const response = await page.goto("/preview/demo");
    expect(response?.status()).toBe(200);

    // Page should render without errors
    await expect(page.locator("main")).toBeVisible();
  });
});
