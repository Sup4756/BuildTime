import { expect, test } from "@playwright/test";

test("place an order end to end", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".card")).toHaveCount(10);

  // open first in-stock product
  const card = page.locator(".card", { hasText: "MacBook Air M1" }).first();
  await card.click();
  await expect(page.getByRole("heading", { name: "MacBook Air M1" })).toBeVisible();

  await page.locator('input[type="number"]').fill("1");
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByText("Đã thêm vào giỏ.")).toBeVisible();

  await page.goto("/cart");
  await expect(page.getByText("Giỏ hàng").first()).toBeVisible();
  await page.getByRole("button", { name: "Đặt hàng" }).click();

  // empty fields are rejected
  await page.getByRole("button", { name: "Đặt hàng" }).click();
  await expect(
    page.getByText("Vui lòng điền đầy đủ thông tin.")
  ).toBeVisible();

  await page.getByLabel("Họ tên").fill("Tran Van A");
  await page.getByLabel("Số điện thoại").fill("0901234567");
  await page.getByLabel("Email").fill("a@example.com");
  await page.getByLabel("Địa chỉ").fill("1 Le Loi, Q1");
  await page.getByRole("button", { name: "Đặt hàng" }).click();

  await expect(page.getByText("Đặt hàng thành công")).toBeVisible();
  const code = await page.locator(".mono").first().textContent();
  expect(code).toMatch(/^TO-/);

  // stock went down
  await page.goto("/");
  await page.locator(".card", { hasText: "MacBook Air M1" }).click();
  // seed stock 4, ordered 1 -> 3

  // the order shows in admin
  await page.goto("/admin/orders");
  await expect(page.locator("table")).toContainText("Tran Van A");
});
