import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Waits until React has taken over this element. The server's HTML is visible first, and anything typed or clicked
 * before then is lost.
 */
export async function ready(element: Locator): Promise<void> {
  await expect.poll(() => element.evaluate((node) => Object.keys(node).some((key) => key.startsWith("__reactProps")))).toBe(true);
}

/** Puts the demo champagne (one size, in stock) in the cart. */
export async function addChampagneToCart(page: Page): Promise<void> {
  await page.goto("/products/demo-brut-champagne");
  const add = page.getByRole("button", { name: "Add to Cart" });
  await ready(add);
  await add.click();
  // The cart slides open over the page.
  await page.getByRole("button", { name: "Close cart" }).click();
  await expect(page.getByRole("button", { name: /Open cart, 1 item/ }).first()).toBeAttached();
}

export async function chooseDeliveryState(page: Page, state: string): Promise<void> {
  const picker = page.getByRole("button", { name: /delivery state|Deliver to/ });
  await ready(picker);
  await picker.click();
  const dialog = page.getByRole("dialog", { name: "Where should we deliver?" });
  await dialog.getByRole("combobox", { name: "State" }).selectOption(state);
  await dialog.getByRole("button", { name: "Done" }).click();
}
