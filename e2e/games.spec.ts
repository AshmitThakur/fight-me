import type { Page } from "@playwright/test";
import { expect, test } from "./helpers";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
type Saved = { xp: number; best: Record<string, number>; badges: string[] };
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("progress") ?? "null")) as Promise<Saved | null>;

/** Plays one round of each game, the way somebody would who just presses things. */
const GAMES: Record<string, (page: Page) => Promise<void>> = {
  guess: async (page) => {
    for (let i = 0; i < 5; i++) {
      await button(page, "Lock it in").click();
      await button(page, i === 4 ? "See my score" : "Next one").click();
    }
  },
  lore: async (page) => {
    for (let i = 0; i < 6; i++) {
      await button(page, /^Real/).click();
      await button(page, i === 5 ? "See my score" : "Next one").click();
    }
  },
  lineup: async (page) => {
    for (let i = 0; i < 5; i++) {
      await button(page, /straw man/).click();
      await button(page, i === 4 ? "See my score" : "Next case").click();
    }
  },
  timeline: async (page) => {
    for (let i = 0; i < 5; i++) {
      const what = await page.getByRole("heading", { level: 1 }).innerText();
      await page.getByRole("list").getByRole("button").first().click();
      // The answer gets the screen to itself: the same event, its year, and nothing to choose yet.
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^(Right|Wrong)\d{4}$/);
      await expect(page.getByText(what, { exact: true })).toBeInViewport();
      await expect(page.getByText(/^(Before|After|Between) \d/)).toHaveCount(0);
      await button(page, i === 4 ? "See my score" : "Next one").click();
    }
  },
  higher: async (page) => {
    while (true) {
      await button(page, "More").click();
      const next = button(page, /Keep going|See my score/);
      const over = (await next.textContent())?.includes("score");
      await next.click();
      if (over) return;
    }
  },
};

for (const [name, play] of Object.entries(GAMES)) {
  test(`${name} can be played to the end, and the points stay`, async ({ page }) => {
    await page.goto(`/${name}`);
    await play(page);
    await expect(page.getByRole("button", { name: "Brag about it" })).toBeVisible();
    const first = (await saved(page))!;
    expect(first.xp).toBeGreaterThan(0);
    expect(Object.keys(first.best)).toEqual([name]);

    await page.goto("/me");
    await expect(page.getByText(new RegExp(`^${first.xp} XP, `))).toBeVisible();
    await page.reload();
    expect(await saved(page)).toEqual(first);
  });
}

test("everybody gets the same first round on the same day", async ({ browser }) => {
  const claims = [];
  for (let i = 0; i < 2; i++) {
    const page = await (await browser.newContext()).newPage();
    await page.goto("/guess");
    claims.push(await page.getByRole("heading", { level: 1 }).textContent());
  }
  expect(claims[0]).toBe(claims[1]);
});

test("a broken save doesn't break the site", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("progress", '{"xp":"lots","picks":7,"quests":null'));
  for (const path of ["/", "/me", "/play"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("starting again deletes everything, but asks first", async ({ page }) => {
  await page.goto("/debate/pineapple-belongs-on-pizza");
  await button(page, "Nah, I disagree").click();
  await page.goto("/me");
  await button(page, "Start again from zero").click();
  expect((await saved(page))!.xp).toBeGreaterThan(0);
  await button(page, /^Yes, delete/).click();
  await expect.poll(async () => (await saved(page))!.xp).toBe(0);
});

test("the answer and the way on are on the screen, without scrolling", async ({ page }) => {
  const rounds: [path: string, press: string | RegExp, verdict: RegExp, next: string | RegExp][] = [
    ["/timeline", /^(Before|After)/, /^(Right|Wrong)$/, "Next one"],
    ["/lineup", /straw man/, /^(Got them|Nobody, actually|It was .+)$/, "Next case"],
    ["/higher", "More", /^(Yep|Nope)$/, /Keep going|See my score/],
    ["/guess", "Lock it in", /^(Exactly right|\d+ off)$/, "Next one"],
    ["/lore", /^Real/, /^(You got it|It really happened|It got you)$/, "Next one"],
  ];
  if ((page.viewportSize()?.width ?? 0) > 1000) await page.setViewportSize({ width: 1366, height: 680 }); // an ordinary laptop, minus the browser's own bars
  for (const [path, press, verdict, next] of rounds) {
    await page.goto(path);
    await button(page, press).first().click();
    await expect(page.locator("main").getByText(verdict).first(), path).toBeInViewport({ ratio: 0.95 });
    await expect(button(page, next), path).toBeInViewport({ ratio: 0.95 });
  }
});
