import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "fs";
import path from "path";

const REPORT_DIR = path.join(process.cwd(), "a11y-reports");

test.describe("Accessibility (axe)", () => {
  test.beforeAll(() => {
    if (!fs.existsSync(REPORT_DIR)) {
      fs.mkdirSync(REPORT_DIR, { recursive: true });
    }
  });

  test("preview page has no critical axe violations", async ({ page }) => {
    await page.goto("/preview/demo");
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();

    // Save report
    fs.writeFileSync(
      path.join(REPORT_DIR, "preview-a11y-report.json"),
      JSON.stringify(results, null, 2)
    );

    // Filter for critical and serious violations
    const critical = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );

    if (critical.length > 0) {
      console.log("Critical/Serious violations found:");
      critical.forEach((v) => {
        console.log(`  [${v.impact}] ${v.id}: ${v.description}`);
        v.nodes.forEach((n) => console.log(`    → ${n.html}`));
      });
    }

    expect(critical.length).toBe(0);
  });

  test("homepage has no critical axe violations", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();

    // Save report
    fs.writeFileSync(
      path.join(REPORT_DIR, "homepage-a11y-report.json"),
      JSON.stringify(results, null, 2)
    );

    const critical = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );

    expect(critical.length).toBe(0);
  });
});
