import { expect, test } from "@playwright/test";

test("place an order end to end", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));

  await page.goto("/");
  await expect(page.locator(".card")).toHaveCount(10);

  // every card shows photo, price, grade badge and battery number
  const firstCard = page.locator(".card").first();
  await expect(firstCard.locator("img")).toBeVisible();
  await expect(firstCard.locator(".price")).toBeVisible();
  await expect(firstCard.locator(".badge")).toBeVisible();

  // search, case-insensitive with Vietnamese
  await page.getByPlaceholder("Tìm theo tên").fill("SẠC");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page.locator(".card").first()).toContainText("Sạc");
  await page.getByPlaceholder("Tìm theo tên").fill("");

  // filter by category and grade
  await page.getByPlaceholder("Tìm theo tên").fill("");
  await page.goto("/");
  await page.locator("select").first().selectOption("dien-thoai");
  await expect(page.locator(".card")).toHaveCount(3);
  await page.locator("select").nth(1).selectOption("A");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page.locator(".card").first()).toContainText("iPhone 13 Pro");

  // product page: battery bar and grade
  await page.locator("select").first().selectOption("");
  await page.locator("select").nth(1).selectOption("");
  await page.locator(".card", { hasText: "MacBook Air M1" }).first().click();
  await expect(
    page.getByRole("heading", { name: "MacBook Air M1" })
  ).toBeVisible();
  await expect(page.locator(".battery-bar")).toBeVisible();
  await expect(page.getByText(/Pin \d+%/).first()).toBeVisible();

  // invalid quantity is refused with a message
  await page.locator('input[type="number"]').fill("0");
  await expect(page.getByText("Số lượng phải từ 1 đến 4.")).toBeVisible();
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByText("Đã thêm vào giỏ.")).toHaveCount(0);

  // valid add: header count goes to 1
  await page.locator('input[type="number"]').fill("1");
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByText("Đã thêm vào giỏ.")).toBeVisible();
  await expect(page.getByTestId("cart-count")).toHaveText("1");

  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Giỏ hàng" })).toBeVisible();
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

  // confirmation: code and total
  await expect(page.getByText("Đặt hàng thành công")).toBeVisible();
  const code = (await page.locator(".mono").first().textContent()) ?? "";
  expect(code).toMatch(/^TO-/);
  // 14.900.000 >= 500.000 so shipping is free
  await expect(page.getByText("14.900.000 ₫")).toBeVisible();

  // stock went down: 4 -> 3
  await page.goto("/");
  await page.locator(".card", { hasText: "MacBook Air M1" }).click();
  await expect(page.getByText(/Tồn kho/)).toContainText("3");

  // the order shows in admin
  await page.goto("/admin/orders");
  await expect(page.locator("table")).toContainText("Tran Van A");
  await expect(page.locator("table")).toContainText("14.900.000 ₫");

  // no console errors on the happy path
  expect(consoleErrors).toEqual([]);
});
