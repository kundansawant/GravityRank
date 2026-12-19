// Compiled by web-agent-testers from an Explore-Compile-Replay trace.
// https://github.com/pierridotite/web-agent-testers
// Trace: tom-tom-quick-look
// Trace hash: sha256:16fe95162a242b53b1cff0277b754bc34d77c2bfb1a1c1d7f1c60f1d5e016863
// Do not edit by hand. Change the trace and compile again.
// Run: BASE_URL=https://your.site npx playwright test <this file>
import { test, expect, devices } from "@playwright/test";

test.use({
  ...devices["iPhone SE"],
  locale: "en-GB",
  baseURL: process.env.BASE_URL ?? "https://gravityrank.pages.dev",
});

test("tom: Find out what the site offers and how to get in touch, in under two minutes.", async ({ page }) => {
  await test.step("s1: Open the site", async () => {
    await page.goto("/");
  });
  await test.step("s2: Open the menu to find pricing and how to get in touch.", async () => {
    await page.getByRole("button", { name: "Toggle menu", exact: true }).click();
  });
  await test.step("s3: Check the pricing to see what the site offers.", async () => {
    await page.getByRole("link", { name: "Pricing", exact: true }).nth(1).click();
  });
  await test.step("s4: Read the pricing plans on mobile.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s5: Look for contact details and the rest of the plans.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s6: Reach the bottom of the pricing page.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s7: Go back to the homepage to look for contact information.", async () => {
    await page.goto("/");
  });
  await test.step("s8: Jump to the bottom of the homepage to find the footer.", async () => {
    await page.keyboard.press("End");
  });
  await test.step("s9: Go back to the top to start the free audit.", async () => {
    await page.keyboard.press("Home");
  });
  await test.step("s10: Start the free audit he came for.", async () => {
    await page.getByRole("link", { name: "Get Started", exact: true }).click();
  });
  await test.step("s11: Type the domain to audit.", async () => {
    await page.getByPlaceholder("Enter domain (e.g. stripe.com)", { exact: true }).fill("gravityrank.pages.dev");
  });
  await test.step("s12: Run the audit.", async () => {
    await page.getByRole("button", { name: "Run Audit", exact: true }).click();
  });
  await test.step("s13: See what signing up requires before running the free audit.", async () => {
    await page.getByRole("link", { name: "Sign up free to run this audit →", exact: true }).click();
  });
});
