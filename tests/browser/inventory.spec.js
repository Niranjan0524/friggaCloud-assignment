import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Total items/ })).toBeVisible();
});

test("an unconfirmed write keeps the form open without retrying", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/movements", (route) => {
    attempts++;
    return route.fulfill({
      status: 502,
      contentType: "text/html",
      body: "<h1>Bad gateway</h1>",
    });
  });
  await page.getByText("Adjust", { exact: true }).first().click();
  await page.getByLabel("Amount").fill("7");
  await page.getByText("Save changes").click();
  await expect(page.getByRole("alert")).toContainText(
    "Refresh inventory before retrying",
  );
  await expect(page.getByLabel("Amount")).toHaveValue("7");
  expect(attempts).toBe(1);
});

test("filter, search by SKU, sort and clear a missed search", async ({
  page,
}) => {
  await page.getByRole("button", { name: /Low stock/ }).click();
  await expect(page.locator("tbody tr")).toHaveCount(3);
  await page.getByLabel("Category filter").selectOption("Dairy");
  await page.getByLabel("Sort items").selectOption("Lowest stock");
  await expect(page.locator("tbody tr").first()).toContainText("Almond Milk");
  await page.getByLabel("Search items").fill("mlk-002");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByLabel("Search items").fill("missing");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(12);
});

test("phone layout supports stock adjustments and reorder tracking", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByRole("link", { name: /Reorder list/ }).click();
  const matcha = page.locator("tr").filter({ hasText: "Ceremonial Matcha" });
  await matcha.getByText("Receive").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Amount").fill("8");
  await dialog.getByLabel("Note").fill("Tuesday delivery");
  await dialog.getByText("Save changes").click();
  await expect(dialog).toBeHidden();
  await expect(matcha).toHaveCount(0);
  await page.getByRole("link", { name: "Activity" }).click();
  await expect(page.locator(".activity li").first()).toContainText(
    "Tuesday delivery",
  );
  await page.reload();
  await expect(page.locator(".activity li").first()).toContainText("+8 tins");
});

test("create, reject duplicate, edit, withdraw, archive and restore", async ({
  page,
}) => {
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Add item" }).click();
  await dialog.getByLabel("Item name").fill("Filter coffee");
  await dialog.getByLabel("SKU").fill("cof-001");
  await dialog.getByLabel("Opening stock").fill("2");
  await dialog.getByText("Add item", { exact: true }).last().click();
  await expect(dialog.getByRole("alert")).toContainText("SKU already exists");
  await dialog.getByLabel("SKU").fill("test-001");
  await dialog.getByRole("button", { name: "Add item" }).click();
  const row = page.locator("tr").filter({ hasText: "TEST-001" });
  await row.getByText("Filter coffee").click();
  await dialog.getByText("Edit item").click();
  await dialog.getByLabel("Item name").fill("Filter roast");
  await dialog.getByText("Save changes").click();
  await expect(row).toContainText("Filter roast");
  await row.getByText("Adjust").click();
  await dialog.getByLabel("Movement").selectOption("used");
  await dialog.getByLabel("Amount").fill("3");
  await dialog.getByText("Save changes").click();
  await expect(dialog.getByRole("alert")).toContainText("Insufficient stock");
  await dialog.getByLabel("Amount").fill("2");
  await dialog.getByText("Save changes").click();
  await expect(row).toContainText("Out of stock");
  await row.getByLabel("Details for Filter roast").click();
  await dialog.getByText("Archive", { exact: true }).click();
  await dialog.getByRole("button", { name: "Archive item" }).click();
  await expect(row).toHaveCount(0);
  await page.getByRole("link", { name: "Archive" }).click();
  await row.getByText("Restore").click();
  await dialog.getByRole("button", { name: "Restore item" }).click();
  await expect(row).toHaveCount(0);
  await page.getByRole("link", { name: "Inventory" }).click();
  await page.reload();
  await expect(row).toContainText("Out of stock");
});
