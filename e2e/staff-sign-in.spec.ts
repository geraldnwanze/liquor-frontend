import { createHmac } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { ready } from "./shop";

// Matches the backend's E2eSeeder, which only ever fills the throwaway test database.
const STAFF = { email: "e2e-staff@example.test", password: "e2e-Staff-Password-1" };

/** The code an authenticator app would show for this setup key, `stepsAhead` half-minutes from now (RFC 6238). */
function authenticatorCode(secret: string, stepsAhead = 0): string {
  const bits = [...secret].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + stepsAhead));
  const hash = createHmac("sha1", key).update(counter).digest();
  const offset = hash[19] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

async function enterPassword(page: Page): Promise<void> {
  await page.goto("/staff/login");
  await ready(page.getByLabel("Work email"));
  await page.getByLabel("Work email").fill(STAFF.email);
  await page.getByLabel("Password").fill(STAFF.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("staff must set up two-step sign-in, then need a code to get back in", async ({ page }) => {
  await enterPassword(page);
  await page.waitForURL(/\/admin\/security/);
  await page.goto("/admin/orders");
  await page.waitForURL(/\/admin\/security/);

  await ready(page.getByLabel("Your password"));
  await page.getByLabel("Your password").fill(STAFF.password);
  await page.getByRole("button", { name: "Set up two-step sign-in" }).click();
  const secret = (await page.locator("main code").innerText()).replace(/\s/g, "");
  await page.getByLabel("Code from the app").fill(authenticatorCode(secret));
  await page.getByRole("button", { name: "Turn on" }).click();
  await page.getByRole("button", { name: "I have saved them" }).click();
  await expect(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Orders" })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/staff\/login/);
  await enterPassword(page);
  // The next code, because the one used during setup cannot be used again.
  await page.getByLabel("Authentication code").fill(authenticatorCode(secret, 1));
  await page.getByRole("button", { name: "Verify and sign in" }).click();

  await page.waitForURL(/\/admin$/);
});
