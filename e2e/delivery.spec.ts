import { expect, test } from "@playwright/test";
import { addChampagneToCart, chooseDeliveryState } from "./shop";

test("the state chosen in the header shows its fee and fills in checkout", async ({ page }) => {
  await addChampagneToCart(page);

  await chooseDeliveryState(page, "Lagos");
  await expect(page.getByRole("button", { name: /Deliver to Lagos · ₦1,500/ })).toBeVisible();

  await page.goto("/checkout");
  await expect(page.getByRole("combobox", { name: "State" })).toHaveValue("Lagos");
});
