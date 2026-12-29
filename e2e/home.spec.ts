import type { Page } from "@playwright/test";
import { expect, test } from "./helpers";

const claim = (page: Page) => page.getByRole("heading", { level: 2 }).first();

test("five arguments: pick, meet the other side, and find out how normal you are", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pick a side, then meet the other one.");
  const seen: string[] = [];
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText(`${i + 1} of 5`)).toBeVisible();
    seen.push(await claim(page).innerText());
    await expect(page.getByText(/% are with you/)).toHaveCount(0); // no answer before you pick
    await page.getByRole("button", { name: i % 2 ? "Nah, I disagree" : "Yeah, I agree" }).click();
    await expect(page.getByText(/^\d+% are with you\.$/)).toBeInViewport();
    await expect(page.getByText(/^The best point against you/)).toBeInViewport();
    await page.getByRole("button", { name: i === 4 ? "How normal am I?" : "Next argument" }).click();
  }
  expect(new Set(seen).size).toBe(5);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^You were with most people (once|\d times) out of 5$/);
  await expect(page.getByRole("list", { name: "Your answers" }).getByRole("listitem")).toHaveCount(5);
  await page.getByRole("button", { name: "Five more" }).click();
  await expect(page.getByText("1 of 5")).toBeVisible();
  expect(seen).not.toContain(await claim(page).innerText());
});

test("changing your mind counts, and your sides are saved nowhere", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Yeah, I agree" }).click();
  await page.getByRole("button", { name: "OK, you changed my mind" }).click();
  await expect(page.getByText(/^The point that got you/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Nah, I disagree" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "OK, you changed my mind" })).toHaveCount(0);
  const saved = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(saved).not.toMatch(/yeah|nah/i);
});

test("a stranger sees what to do without scrolling, and the page stays short", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Yeah, I agree", "Nah, I disagree"]) await expect(page.getByRole("button", { name })).toBeInViewport({ ratio: 1 });
  await expect(page.getByText(/^Tap YEAH or NAH/)).toBeInViewport();
  expect(await page.locator("main section").count()).toBeLessThanOrEqual(2);
  await expect(page.getByRole("navigation", { name: "More to do" }).getByRole("link")).toHaveCount(3);
});

test("the menu has three places, and always says where you are", async ({ page }) => {
  for (const [path, place] of [["/debate/pineapple-belongs-on-pizza", "Debates"], ["/fight", "Games"], ["/facts", "Today"], ["/chats/pluto", "Today"]]) {
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Main" }).locator("[aria-current=page]:visible")).toHaveText(place);
  }
});
