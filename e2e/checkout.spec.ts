import { expect, test } from "@playwright/test";
import { addChampagneToCart, ready } from "./shop";

test("a guest can order and pay", async ({ page }) => {
  await addChampagneToCart(page);
  await page.goto("/checkout");
  await ready(page.getByLabel("Full name"));

  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email").first().fill("guest@example.test");
  await page.getByLabel("Mobile number").fill("0803 123 4567");
  await page.getByRole("combobox", { name: "State" }).selectOption("Anambra");
  await page.getByLabel("City or area").fill("Awka");
  await page.getByLabel(/Street address|Address/).first().fill("1 Test Street");
  await page.getByRole("checkbox", { name: /years old/ }).check();
  await page.getByRole("button", { name: "Place order" }).click();

  await page.waitForURL(/\/orders\//);
  // ₦58,000 plus the Awka fee of ₦1,000.
  await page.getByRole("button", { name: "Pay ₦59,000" }).click();
  await page.getByRole("button", { name: "Pay successfully" }).click();

  await expect(page.getByText(/payment (received|successful|confirmed)/i).first()).toBeVisible();
});
