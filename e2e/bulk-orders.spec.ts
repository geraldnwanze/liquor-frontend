import { expect, test } from "@playwright/test";
import { ready } from "./shop";

test("a bulk enquiry keeps what was typed when refused, then goes through", async ({ page }) => {
  await page.goto("/bulk-orders");
  await ready(page.getByLabel("Your name"));
  await page.getByLabel("Your name").fill("Browser Test");
  await page.getByLabel("Mobile number").fill("12345");
  await page.getByLabel("What is it for?").selectOption("wedding");
  await page.getByRole("textbox", { name: "State", exact: true }).or(page.getByRole("combobox", { name: "State", exact: true })).fill("Anambra");
  await page.getByLabel("What drinks do you need?").fill("Champagne for 200 guests");
  await page.getByRole("button", { name: "Ask for a quote" }).click();

  await expect(page.getByText("Enter a Nigerian mobile number")).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveValue("Browser Test");

  await page.getByLabel("Mobile number").fill("0803 123 4567");
  await page.getByRole("button", { name: "Ask for a quote" }).click();

  await expect(page.getByText("We've received your request")).toBeInViewport();
});
