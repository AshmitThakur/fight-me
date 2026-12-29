import type { Page } from "@playwright/test";
import { OPPONENTS, type Kind } from "../src/lib/fight";
import { expect, test, tooWide } from "./helpers";

/** Plays one whole fight on the page with only one kind of comeback. */
async function play(page: Page, id: string, kind: Kind) {
  const right = new Set(OPPONENTS.find((o) => o.id === id)!.moves.map((m) => m[kind][0]));
  const comebacks = page.locator("section[aria-label^='You against'] ul button");
  const next = page.getByRole("button", { name: /^(Keep going|See who won)$/ });
  for (let i = 0; i < 6; i++) {
    await expect(comebacks).toHaveCount(3);
    const texts = await comebacks.allInnerTexts();
    await comebacks.nth(texts.findIndex((t) => right.has(t))).click();
    const last = (await next.innerText()) === "See who won";
    await expect(next).toBeFocused(); // so the keyboard can simply go on
    await next.click();
    if (last) return;
  }
}

test("the home page is a fight: win it, and the next animal is waiting", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Out-argue a duck");
  await play(page, "duck", "good");
  await expect(page.getByRole("heading", { name: "You won" })).toBeVisible();
  await expect(page.getByText("The duck has blocked you.")).toBeVisible();
  await page.getByRole("button", { name: "Next: the family group chat" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Out-argue the family group chat");
  await page.reload(); // it remembers
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Out-argue the family group chat");
});

test("bad comebacks lose, and nothing opens", async ({ page }) => {
  await page.goto("/fight");
  const animals = page.locator("ol button");
  await expect(animals).toHaveCount(OPPONENTS.length);
  await expect(animals.nth(1)).toBeDisabled();
  await animals.first().click();
  await play(page, "duck", "bad");
  await page.getByRole("button", { name: "What now?" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You lost");
  await page.getByRole("button", { name: "All eight opponents" }).click();
  await expect(animals.nth(1)).toBeDisabled();
});

test("a friend's link starts that fight, and says who did better", async ({ page }) => {
  await page.goto("/fight?vs=cat&beat=51");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Out-argue a cat in management");
  await expect(page.getByText("Your friend got 51%")).toBeVisible();
  await play(page, "cat", "good");
  await page.getByRole("button", { name: "What now?" }).click();
  await expect(page.getByText(/^\d+% against 51%\./)).toBeVisible();
  await page.getByRole("button", { name: "All eight opponents" }).click();
  await expect(page.locator("ol button").nth(1)).toBeDisabled(); // it opens nothing
});

test("a strange link is just the normal page", async ({ page }) => {
  for (const q of ["vs=goose&beat=90", "vs=duck&beat=<script>", "vs=duck&vs=cat&beat=90", "beat=90"]) {
    await page.goto(`/fight?${q}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pick a fight");
  }
});

test("a broken save never breaks the page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("progress", '{"xp":"x","best":{"fight":-3,"mod":1.5,"lore":null}}'));
  for (const path of ["/", "/fight", "/play", "/me"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.locator("main").innerText()).not.toMatch(/NaN|undefined|-3|1\.5/);
  }
});

test("very large text doesn't push the page sideways", async ({ page, context }) => {
  test.skip(test.info().project.name !== "laptop", "only one browser can change this");
  await page.setViewportSize({ width: 390, height: 844 });
  const chrome = await context.newCDPSession(page);
  await chrome.send("Page.enable");
  await chrome.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  for (const path of ["/", "/fight", "/mod", "/play", "/today", "/timeline"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await tooWide(page), path).toBeLessThanOrEqual(0);
  }
});

test("asking for a source works once", async ({ page }) => {
  await page.goto("/");
  const source = page.getByRole("button", { name: /Source\?/ });
  const bar = page.getByRole("img", { name: /of the bar/ });
  await expect(bar).toHaveAttribute("aria-label", /You have 50%/);
  await source.click();
  await expect(bar).toHaveAttribute("aria-label", /You have (65|36)%/);
  await page.getByRole("button", { name: "Keep going" }).click();
  await expect(source).toHaveCount(0);
});

test("the home page stays short", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("main section").count()).toBeLessThanOrEqual(4);
  await expect(page.locator("#news li")).toHaveCount(await page.locator("#news article").count());
});

test("one fact at a time, each with its source", async ({ page }) => {
  await page.goto("/");
  const card = page.getByRole("region", { name: "A fun fact" });
  const first = await card.getByRole("heading").innerText();
  await card.getByRole("button", { name: "Another one" }).click();
  await expect(card.getByRole("heading")).not.toHaveText(first);
  await expect(card.getByRole("link", { name: /^Yes, really/ })).toHaveAttribute("href", /^https:\/\//);
});
