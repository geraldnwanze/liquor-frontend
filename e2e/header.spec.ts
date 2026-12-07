import { expect, test } from "@playwright/test";

// A menu item once pushed the cart off the screen at laptop width.
for (const width of [375, 1024, 1280]) {
  test(`the cart stays on screen at ${width}px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");

    await expect(page.getByRole("banner").getByRole("button", { name: /Open cart/ })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
