import { test, expect } from "@playwright/test";

test.describe("Preview Page", () => {
  test("renders the preview page with sections", async ({ page }) => {
    await page.goto("/preview/demo");
    await expect(page.locator("main")).toBeVisible();
    // Should have at least one section rendered
    await expect(page.locator("section").first()).toBeVisible();
  });

  test("renders hero section with heading", async ({ page }) => {
    await page.goto("/preview/demo");
    const heading = page.locator("h1").first();
    await expect(heading).toBeVisible();
    await expect(heading).not.toBeEmpty();
  });

  test("does not crash on unknown slug (falls back to demo)", async ({ page }) => {
    await page.goto("/preview/nonexistent-slug-xyz");
    await expect(page.locator("main")).toBeVisible();
    // Should still render something (demo fallback)
    await expect(page.locator("section").first()).toBeVisible();
  });
});
