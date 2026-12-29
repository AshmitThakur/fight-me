import { ask, expect, test } from "./helpers";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const [path, text] of [
    ["/", "Got your own argument?"],
    ["/map/sample", "That is what elections are for"],
    ["/debates", "Pineapple belongs on pizza"],
    ["/posts?topic=tea", "posts made it"],
    ["/about", "We roast arguments, never sides"],
  ]) {
    test(`${path} can still be read`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("body").getByText(text).first()).toBeVisible(); // really visible, not only somewhere in the page
    });
  }
  test("the form still works, and says what is missing", async ({ page }) => {
    await page.goto("/");
    await page.locator("#topic").fill("tea");
    await page.getByRole("button", { name: "Show me both sides" }).click();
    await expect(page.locator("noscript p")).toBeVisible();
    await page.locator("noscript a").click();
    await expect(page.getByText("posts made it")).toBeVisible();
  });
});

test("a map can be made with the keyboard alone", async ({ page }, { project }) => {
  await page.goto("/map/new");
  const at = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent);
  for (let i = 0; i < 20 && (await at()) !== "topic"; i++) await page.keyboard.press("Tab");
  await page.keyboard.type(`chess clocks ${project.name}`);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "S tier" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused(); // so the next Tab starts at the map
  await page.keyboard.press("Tab");
  expect(await at()).toContain("Jokes");
});

test("nothing moves for people who asked for that", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/debate/pineapple-belongs-on-pizza");
  await page.getByRole("button", { name: "Yeah, I agree" }).click();
  await expect(page.getByText("48% are with you.")).toBeVisible();
  const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  expect(moving).toBe(0);
});

test("text at twice the size still fits", async ({ page }) => {
  for (const path of ["/", "/map/sample", "/play", "/guess"]) {
    await page.goto(path);
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test("leaving half way and coming back is fine", async ({ page }, { project }) => {
  await ask(page, `rain boots ${project.name}`);
  await expect(page.getByText("What will the internet say?")).toBeVisible();
  await page.goto("/debates");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "S tier" })).toBeVisible({ timeout: 15_000 });
});

test("a connection that drops is explained, and trying again works", async ({ page }, { project }) => {
  const maps = "**/api/maps";
  // The first half of an answer, and then nothing.
  await page.route(maps, (route) => route.fulfill({ contentType: "application/x-ndjson", body: '{"type":"claim","claim":"Everyone should try kites","heavy":false}\n{"type":"rea' }), { times: 1 });
  await ask(page, `kites ${project.name}`);
  await expect(page.getByText("The connection dropped before the map was done.")).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "S tier" })).toBeVisible();
});

test("every page in the sitemap exists and has its own title", async ({ request }, { project }) => {
  test.skip(project.name === "phone", "the same for both");
  const pages = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(pages.length).toBeGreaterThan(60);
  const titles = new Map<string, string>();
  for (const path of pages) {
    const answer = await request.get(path);
    expect(answer.status(), path).toBe(200);
    const title = (await answer.text()).match(/<title>([^<]+)/)![1];
    expect(titles.get(title), `${path} has the same title`).toBeUndefined();
    titles.set(title, path);
  }
});

test("the link preview has a picture", async ({ page, request }) => {
  await page.goto("/debate/pineapple-belongs-on-pizza");
  const picture = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  const answer = await request.get(new URL(picture!).pathname);
  expect([answer.status(), answer.headers()["content-type"]]).toEqual([200, "image/png"]);
  expect((await answer.body()).length).toBeGreaterThan(5_000);
});
