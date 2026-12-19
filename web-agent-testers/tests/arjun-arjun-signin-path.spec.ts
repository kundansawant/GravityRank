// Compiled by web-agent-testers from an Explore-Compile-Replay trace.
// https://github.com/pierridotite/web-agent-testers
// Trace: arjun-arjun-signin-path
// Trace hash: sha256:c1be58da73b2a712a2b38fda8ef2baa7bb37ad2d4120e98bbf0e1ea9888c0f2c
// Do not edit by hand. Change the trace and compile again.
// Run: GRAVITYRANK_QA_EMAIL=... GRAVITYRANK_QA_CODE_COMMAND=... BASE_URL=https://your.site npx playwright test <this file>
import { execSync } from "node:child_process";
import { test, expect, devices, type Locator } from "@playwright/test";

test.use({
  ...devices["Galaxy S24"],
  locale: "en-IN",
  contrast: "more",
  baseURL: process.env.BASE_URL ?? "https://gravityrank.pages.dev",
});

/** A value given at replay time, never stored in the test. */
function param(name: string): string {
  const value = process.env[name];
  if (value === undefined) throw new Error(`Set ${name} to replay this test`);
  return value;
}

/**
 * Types a one-time code. Once the site asks for it, the command in the variable `name` prints it
 * (from a test mailbox, say). It runs again every half second, for up to 15 s, until it prints one.
 */
async function typeCode(field: Locator, name: string): Promise<void> {
  await field.waitFor();
  const command = param(name);
  for (let tries = 0; tries < 30; tries++) {
    try {
      const code = execSync(command, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 10000 }).trim();
      if (code) return await field.fill(code);
    } catch {
      // no code yet: the site may still be sending it
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`The command in ${name} printed no code in 15 s: run it in a terminal to see why`);
}

test("arjun: Reach the main action of the site as fast as possible and report what slows him down.", async ({ page }) => {
  await test.step("s1: Open the site", async () => {
    await page.goto("/scan");
  });
  await test.step("s2: Type the site's own domain to run the audit fast.", async () => {
    await page.getByPlaceholder("Enter domain (e.g. stripe.com)", { exact: true }).fill("gravityrank.pages.dev");
  });
  await test.step("s3: Tap Run Audit straight away.", async () => {
    await page.getByRole("button", { name: "Run Audit", exact: true }).click();
  });
  await test.step("s4: Follow the prompt to sign up and get the audit running.", async () => {
    await page.getByRole("link", { name: "Sign up free to run this audit →", exact: true }).click();
  });
  await test.step("s5: He already has an account, so log in instead of signing up.", async () => {
    await page.getByRole("link", { name: "Log in", exact: true }).click();
  });
  await test.step("s6: Enter the test account email.", async () => {
    await page.getByPlaceholder("Enter your email address", { exact: true }).fill(param("GRAVITYRANK_QA_EMAIL"));
  });
  await test.step("s7: Continue to sign in.", async () => {
    await page.getByRole("button", { name: "Continue ↗", exact: true }).click();
  });
  await test.step("s8: Use the email code option instead of password.", async () => {
    await page.getByRole("button", { name: "Email me a login code", exact: true }).click();
  });
  await test.step("s9: Enter the test verification code.", async () => {
    await typeCode(page.getByPlaceholder("Enter 6-digit code", { exact: true }), "GRAVITYRANK_QA_CODE_COMMAND");
  });
  await test.step("s10: Verify and continue.", async () => {
    await page.getByRole("button", { name: "Verify & Continue ↗", exact: true }).click();
  });
});
