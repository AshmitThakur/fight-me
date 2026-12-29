import { expect, test } from "./helpers";

test.describe("after a game", () => {
  test("there is a way back, and a different game to play next", async ({ page }) => {
    await page.goto("/lineup");
    await expect(page.getByRole("link", { name: "All games" })).toHaveAttribute("href", "/play");
    for (let i = 0; i < 5; i++) {
      await page.getByRole("button", { name: /straw man/ }).click();
      await page.getByRole("button", { name: i === 4 ? "See my score" : "Next case" }).click();
    }
    await page.getByRole("link", { name: /^Up next/ }).click();
    await expect(page).toHaveURL(/\/timeline$/); // the next one this visitor has never played
    await page.getByRole("link", { name: "All games" }).click();
    await expect(page).toHaveURL(/\/play$/);
  });

  test("every game links to the others", async ({ page }) => {
    const games = ["/fight", "/mod", "/guess", "/higher", "/lineup", "/timeline", "/lore"];
    for (const path of games) {
      await page.goto(path);
      const links = await page.getByRole("navigation", { name: "Other games" }).getByRole("link").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
      expect(links).toEqual(games.filter((g) => g !== path));
    }
  });

  test("a new league gets its emblem", async ({ page }) => {
    await page.addInitScript(() => localStorage.getItem("progress") ?? localStorage.setItem("progress", JSON.stringify({ xp: 38 })));
    await page.goto("/debate/pineapple-belongs-on-pizza");
    await page.getByRole("button", { name: "Yeah, I agree" }).click();
    await expect(page.getByText("You made it to the next league")).toBeVisible();
    await page.goto("/me");
    await expect(page.getByRole("listitem").filter({ hasText: "You are here" })).toContainText("First-time poster");
  });
});

test.describe("the news", () => {
  test("jokes about light stories only, and always names the paper", async ({ page }) => {
    await page.goto("/now");
    const news = page.locator("#news");
    const story = news.locator("article:not([inert])");
    await expect(story).toContainText("Serious");
    await expect(story).toContainText("A town far away is attacked");
    await expect(story.locator(".bg-yeah")).toHaveCount(0);

    await news.getByRole("button", { name: /colour of doors/ }).click();
    await expect(story).toContainText("Less serious");
    await expect(story.locator(".bg-yeah")).toHaveText(/A very firm decision|Please forget last week/);
    await expect(story.getByRole("link", { name: "Read it at Example Times" })).toHaveAttribute("href", "https://example.org/doors");
    await expect(story.getByRole("link", { name: "A. Photographer" })).toHaveAttribute("href", /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  });

  test("stops moving with one button, on every page and after a reload", async ({ page }) => {
    await page.goto("/");
    const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).length);
    await expect.poll(running).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Pause everything that moves" }).first().click();
    await expect.poll(running).toBe(0);
    await page.reload();
    await expect.poll(running).toBe(0);
    await page.getByRole("button", { name: "Let things move again" }).first().click();
    await expect.poll(running).toBeGreaterThan(0);
  });
});

test("a photo can be thrown to answer", async ({ page }) => {
  await page.goto("/lore");
  const box = (await page.locator("main img").first().boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y, { steps: 4 });
  await page.mouse.up(); // too short, so nothing happens
  await expect(page.getByRole("button", { name: /^Real/ })).toBeEnabled();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 160, y, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Next one" })).toBeVisible();
});

test("a group chat can play by itself", async ({ page }) => {
  await page.goto("/chats/pluto");
  const messages = page.getByRole("log").locator("p");
  const before = await messages.count();
  await page.getByRole("button", { name: "Let it run" }).click();
  await expect.poll(() => messages.count(), { timeout: 10_000 }).toBeGreaterThan(before + 2);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const paused = await messages.count();
  await page.waitForTimeout(2500);
  expect(await messages.count()).toBe(paused);
});

test("only photos from Wikimedia Commons go through our server", async ({ request }) => {
  const get = (src: string, headers = {}) => request.get(`/photo?${new URLSearchParams({ src })}`, { headers }).then((r) => r.status());
  const good = "https://upload.wikimedia.org/wikipedia/commons/a/ab/X.jpg";
  expect(await get(good)).toBe(200);
  expect(await get("https://example.org/x.jpg")).toBe(400);
  expect(await get("http://localhost:3100/about")).toBe(400);
  expect(await get(good, { "Sec-Fetch-Site": "cross-site" })).toBe(403);
});

test("on a phone, tapping a headline brings its photo back into view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/now");
  const last = page.locator("#news li button").last();
  await last.scrollIntoViewIfNeeded();
  await last.click();
  await expect(page.locator("#news figure:visible, #news img:visible").first()).toBeInViewport();
});
