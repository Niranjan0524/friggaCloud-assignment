import { test, expect } from "@playwright/test";

test("capture demo screens", async ({ page }) => {
  test.skip(
    !process.env.CAPTURE_DEMO,
    "Run separately on a fresh demo database",
  );
  await page.goto("/");
  await expect(page.locator("tbody tr")).toHaveCount(12);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "docs/inventory.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "docs/mobile.png" });
  await page.getByRole("link", { name: /Reorder list/ }).click();
  await page.getByText("Receive").first().click();
  await page.getByLabel("Amount").fill("12");
  await page.getByLabel("Note").fill("Morning delivery");
  await page.screenshot({ path: "docs/receive.png" });
});
