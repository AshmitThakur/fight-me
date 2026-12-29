import { ask, expect, test } from "./helpers";

test("a topic becomes a map that can be shared", async ({ page }, { project }) => {
  const requests: string[] = [];
  page.on("request", (r) => r.method() === "POST" && requests.push(r.url()));
  const topic = `standing desks ${project.name}`;
  await ask(page, topic);

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Everyone should try ${topic}`);
  await page.getByRole("button", { name: "Too close" }).click();
  await expect(page.getByText("Locked in. Now watch.")).toBeVisible();

  await expect(page.getByRole("heading", { name: "S tier" })).toBeVisible();
  await expect(page.getByText("You called it: too close.")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/map/everyone-should-try-standing-desks-${project.name}$`));
  expect(requests).toHaveLength(1);

  // The same number of arguments for both sides, and every one links to its post.
  await expect(page.getByRole("article").filter({ hasText: "Yeah:" })).toHaveCount(await page.getByRole("article").filter({ hasText: "Nah:" }).count());
  for (const href of await page.getByRole("article").getByRole("link").evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href))) {
    expect(href).toMatch(/^https:\/\/(bsky\.app\/profile|news\.ycombinator\.com\/item|lemmy\.world\/comment)/);
  }

  await page.reload(); // now it comes from the store
  await expect(page.getByRole("heading", { name: "S tier" })).toBeVisible();
  await page.getByRole("button", { name: "Jokes on" }).click();
  await expect(page.getByRole("heading", { name: "Strongest", exact: true })).toBeVisible();
});

test("five people asking for the same map get the same map", async ({ request }, { project }) => {
  const answers = await Promise.all(Array.from({ length: 5 }, () => request.post("/api/maps", { data: { topic: `night trains ${project.name}` } }).then((r) => r.text())));
  const maps = answers.map((a) => JSON.parse(a.trim().split("\n").at(-1)!));
  expect(maps.map((m) => m.type)).toEqual(Array(5).fill("map"));
  expect(new Set(maps.map((m) => m.map.madeAt)).size).toBe(1);
});

test("a serious topic gets no games and no jokes", async ({ page }, { project }) => {
  await ask(page, `that war ${project.name}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Everyone should try that war ${project.name}`);
  await expect(page.getByText("Making the map now.")).toBeVisible(); // this is when the guessing game would be there
  expect(await page.getByText("What will the internet say?").count()).toBe(0); // `toHaveCount` would keep looking until the game is over
  await expect(page.getByRole("heading", { name: "Strongest", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Jokes/ })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("progress"))).toBeNull();
});

for (const [what, topic, message] of [
  ["nobody posts about it", "quiet topic", /We only found 0 posts/],
  ["there is no debate in it", "nonsense", /couldn't find a debate/],
  ["the AI invents its quotes", "liar liar", /threw it away/],
] as const) {
  test(`it says so when ${what}`, async ({ page }) => {
    await ask(page, topic);
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(page.getByRole("link", { name: "Read the posts instead" })).toBeVisible();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
  });
}

test("posts that attack the page do nothing", async ({ page }) => {
  for (const go of [() => page.goto("/posts?topic=hostile+topic"), () => ask(page, "hostile topic")]) {
    await go();
    await expect(page.getByText(/S tier|posts made it/).first()).toBeVisible();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => "hacked" in window)).toBe(false);
    expect(await page.locator('main script, main img:not([src^="/photo"])').count()).toBe(0); // only our own pictures
    expect(await page.locator('main a[href^="javascript"]').count()).toBe(0);
    expect(await page.locator("main").innerText()).not.toMatch(/[\u202a-\u202e]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("only our own page can ask for maps", async ({ request }) => {
  expect((await request.post("/api/maps", { data: { topic: "x" } })).status()).toBe(400);
  expect((await request.post("/api/maps", { data: { topic: "tea" }, headers: { "Sec-Fetch-Site": "cross-site" } })).status()).toBe(403);
});
