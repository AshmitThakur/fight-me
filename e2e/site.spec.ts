import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test, tooWide } from "./helpers";

const axe = readFileSync(createRequire(__filename).resolve("axe-core/axe.min.js"), "utf8");
const PAGES = ["/", "/debates", "/debate/pineapple-belongs-on-pizza", "/map/sample", "/map/new", "/map/not-made-yet", "/posts?topic=tea", "/now", "/today", "/play", "/fight", "/mod", "/facts", "/me", "/guess", "/higher", "/lineup", "/timeline", "/lore", "/chats", "/chats/pluto", "/about", "/credits", "/no-such-page"];

for (const path of PAGES) {
  test(`${path} works for everybody`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(axe);
    const problems = await page.evaluate(() => (window as unknown as { axe: { run(options: object): Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run({ rules: { "target-size": { enabled: true } } }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 120)}`)));
    expect(problems, "accessibility").toEqual([]);
    await page.setViewportSize({ width: 320, height: 568 }); // the smallest phone still in use
    expect(await tooWide(page), "wider than a small phone").toBeLessThanOrEqual(0);
  });
}

test("picking a side shows the poll, and nobody finds out which side", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => r.method() !== "GET" && sent.push(r.url()));
  await page.goto("/debate/pineapple-belongs-on-pizza");
  await page.getByRole("button", { name: "Yeah, I agree" }).click();
  await expect(page.getByText("48% are with you.")).toBeVisible();
  expect(sent).toEqual([]);
  const saved = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(saved).toContain("pineapple-belongs-on-pizza");
  expect(saved).not.toMatch(/yeah|nah/i);
});

test("the list doesn't give the answer away before you pick", async ({ page }) => {
  await page.goto("/debates");
  const row = page.getByRole("listitem").filter({ hasText: "Pineapple belongs on pizza" });
  await expect(page.getByText(/\d+% (yeah|nah)/)).toHaveCount(0);
  await row.getByRole("button", { name: /^Yeah/ }).click();
  await expect(row.getByText("48% are with you.")).toBeVisible();
  await expect(page.getByText(/\d+% yeah/)).toHaveCount(1); // the others still wait for you
  await page.reload();
  await expect(row.getByText("44% nah")).toBeVisible(); // it remembers that you picked
  await expect(row.getByText(/are with you/)).toHaveCount(0); // but not what
});

test("a debate without a map goes to the map maker", async ({ page }) => {
  await page.goto("/map/ketchup-belongs-on-eggs");
  await expect(page).toHaveURL(/\/map\/(new\?debate=)?ketchup-belongs-on-eggs$/);
});

test("the theme stays after a reload", async ({ page }) => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.goto("/about");
  const before = await theme();
  await page.getByRole("button", { name: /Lights/ }).click();
  await expect.poll(theme).not.toBe(before);
  const after = await theme();
  await page.reload();
  expect(await theme()).toBe(after);
});

test("a group chat can be read with the keyboard alone", async ({ page }) => {
  await page.goto("/chats/pluto");
  await page.getByRole("button", { name: "Next message" }).focus();
  for (let i = 0; i < 80 && (await page.getByRole("button", { name: "Next message" }).count()); i++) await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "What really happened" })).toBeFocused();
});
