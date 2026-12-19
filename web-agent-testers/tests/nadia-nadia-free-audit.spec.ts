// Compiled by web-agent-testers from an Explore-Compile-Replay trace.
// https://github.com/pierridotite/web-agent-testers
// Trace: nadia-nadia-free-audit
// Trace hash: sha256:5017e21c48869138ce6670d3f888a6be104e6eb9a26f3e47d0424efdb7fe9a46
// Do not edit by hand. Change the trace and compile again.
// Run: GRAVITYRANK_QA_EMAIL=... GRAVITYRANK_QA_CODE_COMMAND=... BASE_URL=https://your.site npx playwright test <this file>
import { execSync } from "node:child_process";
import { test, expect, devices, type Locator } from "@playwright/test";

test.use({
  ...devices["Desktop Chrome"],
  locale: "en-GB",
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

/** A bug written as a test: reported while it is there, without stopping the path; reported again once fixed. */
async function knownBug(id: string, check: () => Promise<void>): Promise<void> {
  try {
    await check();
  } catch {
    test.info().annotations.push({ type: "known bug", description: `${id} is still there` });
    return;
  }
  test.info().annotations.push({ type: "bug fixed", description: `${id} now holds: record it as held in the trace` });
}

/** The problems an accessibility measure finds on an element now: none when its check holds. */
async function problems(element: Locator, measure: (el: Element) => Measure): Promise<string[]> {
  // Said as a problem rather than waited for, so that expect.poll measures again until the element is there
  if ((await element.count()) === 0) return ["the element is not on the page"];
  return (await element.evaluate(measure)).problems;
}

test("nadia: Understand what the site offers and its price, then do the main action end to end.", async ({ page }) => {
  await test.step("s1: Open the site", async () => {
    await page.goto("/");
  });
  await test.step("s2: As a careful buyer, I want to compare the plans and prices before committing.", async () => {
    await page.getByRole("link", { name: "Pricing", exact: true }).nth(0).click();
  });
  await test.step("s3: I want to try the free audit before paying for anything.", async () => {
    await page.getByRole("link", { name: "Start Free Audit", exact: true }).click();
    // Known bug s3-accessibleName-1: this check was false when the path was recorded.
    await knownBug("s3-accessibleName-1", async () => {
      await expect.poll(() => problems(page.getByRole("textbox", { name: "Enter domain (e.g. stripe.com)", exact: true }), accessibleName), { timeout: 2000 }).toEqual([]);
    });
    // Known bug s3-targetSize-2: this check was false when the path was recorded.
    await knownBug("s3-targetSize-2", async () => {
      await expect.poll(() => problems(page.getByRole("textbox", { name: "Enter domain (e.g. stripe.com)", exact: true }), targetSize), { timeout: 2000 }).toEqual([]);
    });
  });
  await test.step("s4: I'll audit the GravityRank site itself as a sample domain.", async () => {
    await page.getByPlaceholder("Enter domain (e.g. stripe.com)", { exact: true }).fill("gravityrank.pages.dev");
  });
  await test.step("s5: Run the free audit.", async () => {
    await page.getByRole("button", { name: "Run Audit", exact: true }).click();
  });
  await test.step("s6: Sign up free to run the pending audit.", async () => {
    await page.getByRole("link", { name: "Sign up free to run this audit →", exact: true }).click();
    // Known bug s6-accessibleName-1: this check was false when the path was recorded.
    await knownBug("s6-accessibleName-1", async () => {
      await expect.poll(() => problems(page.getByRole("textbox", { name: "Enter your email address", exact: true }), accessibleName), { timeout: 2000 }).toEqual([]);
    });
  });
  await test.step("s7: I already have a test account, so I'll sign in instead of creating another.", async () => {
    await page.goto("/sign-in");
  });
  await test.step("s8: Sign in with my test account to run the audit.", async () => {
    await page.getByPlaceholder("Enter your email address", { exact: true }).fill(param("GRAVITYRANK_QA_EMAIL"));
  });
  await test.step("s9: Continue to the next sign-in step.", async () => {
    await page.getByRole("button", { name: "Continue ↗", exact: true }).click();
  });
  await test.step("s10: Use a one-time email code instead of typing my password.", async () => {
    await page.getByRole("button", { name: "Email me a login code", exact: true }).click();
  });
  await test.step("s11: Enter the one-time test verification code.", async () => {
    await typeCode(page.getByPlaceholder("Enter 6-digit code", { exact: true }), "GRAVITYRANK_QA_CODE_COMMAND");
  });
  await test.step("s12: Verify the code and sign in.", async () => {
    await page.getByRole("button", { name: "Verify & Continue ↗", exact: true }).click();
  });
  await test.step("s13: Audit this site as a sample domain from the dashboard.", async () => {
    await page.getByPlaceholder("Enter website domain or URL (e.g. dodopayments.com)", { exact: true }).fill("gravityrank.pages.dev");
  });
  await test.step("s14: Run the audit and see the dashboard report.", async () => {
    await page.getByRole("button").click();
    // Known bug s14-accessibleName-1: this check was false when the path was recorded.
    await knownBug("s14-accessibleName-1", async () => {
      await expect.poll(() => problems(page.getByRole("button").nth(0), accessibleName), { timeout: 2000 }).toEqual([]);
    });
    // Known bug s14-targetSize-2: this check was false when the path was recorded.
    await knownBug("s14-targetSize-2", async () => {
      await expect.poll(() => problems(page.getByRole("link").nth(7), targetSize), { timeout: 2000 }).toEqual([]);
    });
  });
  await test.step("s15: Read more of the audit results.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s16: Keep reading the AI readiness details.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s17: See the next section of the report.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s18: Keep reading the audit report.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s19: Reach the bottom of the audit report.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s20: Check the rest of the GEO results.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s21: Reach the end of the report.", async () => {
    await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
  });
  await test.step("s22: Try the first FIX NOW button to see what the free plan offers.", async () => {
    await page.getByRole("button").nth(4).click();
  });
  await test.step("s23: I'm not paying now; close the upgrade prompt.", async () => {
    await page.getByRole("button").nth(9).click();
  });
  await test.step("s24: Go back to check whether my audit was saved.", async () => {
    await page.goBack();
    // Known bug s24-accessibleName-1: this check was false when the path was recorded.
    await knownBug("s24-accessibleName-1", async () => {
      await expect.poll(() => problems(page.getByRole("button").nth(1), accessibleName), { timeout: 2000 }).toEqual([]);
    });
  });
  await test.step("s25: Check whether my audit appears in Audit History.", async () => {
    await page.getByRole("link").nth(3).click();
  });
});

// The measures of the accessibility checks above, run in the page. They are copied from
// web-agent-testers (scripts/a11y.ts), so that this test needs nothing but Playwright.

/** What a measure found: the values in words, and the problems (none when the check holds). */
interface Measure {
  /** What was measured, in words: sizes, colours, ratios. */
  measured: string;
  /** Why the check does not hold, one sentence each; empty when it holds. */
  problems: string[];
  /** Where the measured elements are, in CSS px in their document's viewport, to ring them on a screenshot. */
  boxes: { x: number; y: number; w: number; h: number }[];
  /** Why the measure cannot decide, such as a text on a photo: then a check is neither true nor false. */
  unmeasured?: string;
}

/**
 * The size of a target (WCAG 2.5.8): at least 24 by 24 CSS px, as drawn. A link inside a
 * sentence is left out, as the rule does. The rule's spacing exception (a smaller target with
 * nothing else within 24 px) is not applied: a small target is hard to hit wherever it is.
 */
function targetSize(el: Element): Measure {
  const r = el.getBoundingClientRect();
  const px = (n: number): string => String(Math.round(n * 10) / 10);
  const size = `${px(r.width)} x ${px(r.height)} px`;
  const boxes = [{ x: r.left, y: r.top, w: r.width, h: r.height }];
  const text = (e: Element): string => ((e as HTMLElement).innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim();
  const block = el.closest("p,li,dd,td,blockquote,figcaption");
  const inline = (el.ownerDocument.defaultView as Window).getComputedStyle(el).display === "inline";
  if (el.tagName === "A" && inline && block && text(block).length > text(el).length + 10) {
    return { measured: `${size}, a link inside a sentence: the 24 px rule leaves it out`, problems: [], boxes };
  }
  const short = [r.width < 24 ? "wide" : "", r.height < 24 ? "high" : ""].filter(Boolean).join(" and ");
  return { measured: `${size} (a target needs 24 x 24 px)`, problems: short ? [`the target is ${size}: under 24 px ${short}`] : [], boxes };
}

/**
 * The accessible name of a control (WCAG 4.1.2, and 3.3.2 for a field): what a screen reader
 * says for it. The check fails when it has no name, or when a field's only name is its
 * placeholder, which disappears as soon as the person types.
 */
function accessibleName(el: Element): Measure {
  const doc = el.ownerDocument;
  const view = doc.defaultView as Window;
  const clean = (s: string | null | undefined): string => (s ?? "").replace(/\s+/g, " ").trim();
  const r = el.getBoundingClientRect();
  const boxes = [{ x: r.left, y: r.top, w: r.width, h: r.height }];
  const hidden = (e: Element): boolean => {
    if (e.getAttribute("aria-hidden") === "true") return true;
    const s = view.getComputedStyle(e);
    return s.display === "none" || s.visibility === "hidden";
  };
  // The name a control takes from what is inside it: its texts, the alt of its images, the names of its parts
  const content = (node: Node): string => {
    if (node.nodeType === 3) return node.textContent ?? "";
    if (node.nodeType !== 1) return "";
    const e = node as Element;
    if (hidden(e)) return "";
    const label = clean(e.getAttribute("aria-label"));
    if (label) return ` ${label} `;
    if (e.tagName === "IMG") return ` ${clean(e.getAttribute("alt"))} `;
    if (e.localName === "svg") return ` ${clean(e.querySelector("title")?.textContent)} `;
    return Array.from(e.childNodes).map(content).join("");
  };
  const input = el as HTMLInputElement;
  const field = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || (el as HTMLElement).isContentEditable;
  const button = el.tagName === "INPUT" && /^(button|submit|reset|image)$/.test(input.type);
  const sources: [string, string][] = [];
  const by = clean(el.getAttribute("aria-labelledby"));
  if (by) sources.push(["aria-labelledby", by.split(" ").map((id) => clean(doc.getElementById(id)?.textContent)).join(" ")]);
  sources.push(["aria-label", el.getAttribute("aria-label") ?? ""]);
  if (el.tagName === "IMG" || (button && input.type === "image")) sources.push(["alt", el.getAttribute("alt") ?? ""]);
  if (button) sources.push(["value", input.value || ({ submit: "Submit", reset: "Reset", image: "Submit" } as Record<string, string>)[input.type] || ""]);
  if ("labels" in el && (el as HTMLInputElement).labels) {
    sources.push(["label", Array.from((el as HTMLInputElement).labels ?? []).map((l) => (l as HTMLElement).innerText).join(" ")]);
  }
  if (!field && !button) sources.push(["text", content(el)]);
  sources.push(["title", el.getAttribute("title") ?? ""]);
  const found = sources.map(([from, name]) => [from, clean(name)]).find(([, name]) => name);
  const placeholder = field ? clean(el.getAttribute("placeholder") ?? el.getAttribute("aria-placeholder")) : "";
  if (found) {
    // A title is a name, but a field with a placeholder and no label shows the person no name either
    if (field && placeholder && !["aria-labelledby", "aria-label", "label"].includes(found[0] as string)) {
      return {
        measured: `name "${found[1]}" from its ${found[0]}, and the placeholder "${placeholder}": no label`,
        problems: [`the field has no label, only the placeholder "${placeholder}", which disappears when the person types`],
        boxes,
      };
    }
    return { measured: `name "${found[1]}" (from its ${found[0]})`, problems: [], boxes };
  }
  if (placeholder) {
    return {
      measured: `no name but the placeholder "${placeholder}"`,
      problems: [`the field has no label, only the placeholder "${placeholder}", which disappears when the person types`],
      boxes,
    };
  }
  return { measured: "no name", problems: ["it has no name: no text, label, aria-label or title, so a screen reader says only what it is, not what it is for"], boxes };
}
