import type { Page } from "@playwright/test";
import { THREADS } from "../src/lib/mod";
import { expect, test } from "./helpers";

const bad = new Set(THREADS.flatMap((t) => t.comments.filter((c) => c.trick).map((c) => c.text)));
const card = (page: Page, isBad: boolean) =>
  page.getByRole("button", { name: /^Delete: / }).evaluateAll((all, [list, want]) => all.findIndex((b) => (list as string[]).includes(b.getAttribute("aria-label")!.slice(8)) === want), [[...bad], isBad] as const);
const waiting = (page: Page) => page.getByRole("button", { name: /^Delete: / });

test("deleting a bad argument pays, deleting a fair one costs a life", async ({ page }) => {
  await page.goto("/mod");
  await page.getByRole("button", { name: "Slower, please" }).click();
  await expect.poll(() => card(page, true)).toBeGreaterThanOrEqual(0);
  await waiting(page).nth(await card(page, true)).click();
  await expect(page.getByText("10 points")).toBeVisible();
  await expect(page.getByText("3 of 3 lives left")).toBeAttached();
  await expect.poll(() => card(page, false), { timeout: 15_000 }).toBeGreaterThanOrEqual(0);
  await waiting(page).nth(await card(page, false)).click();
  await expect(page.getByText("That one was fair!")).toBeVisible();
  await expect(page.getByText("2 of 3 lives left")).toBeAttached();
});

test("the pause button stops the clock", async ({ page }) => {
  await page.goto("/mod");
  await page.getByRole("button", { name: "Open the comments" }).click();
  await expect(waiting(page).first()).toBeVisible();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const before = await waiting(page).count();
  await page.waitForTimeout(2500); // long enough for the next comment
  expect(await waiting(page).count()).toBe(before);
  await page.getByRole("button", { name: "Carry on" }).click();
  await expect.poll(() => waiting(page).count()).toBeGreaterThan(before);
});

test("three mistakes and you're fired, with the reasons", async ({ page }) => {
  test.setTimeout(70_000); // the game itself can take most of a minute
  await page.goto("/mod");
  await page.getByRole("button", { name: "Open the comments" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "You're fired" })).toBeVisible({ timeout: 40_000 }); // nobody touches anything
  await expect(page.getByRole("heading", { name: "What got you" })).toBeVisible();
  await expect(page.getByText(/You let it through/).first()).toBeVisible();
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.getByText("3 of 3 lives left")).toBeAttached();
});
