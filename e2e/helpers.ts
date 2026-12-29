import { test as base, expect, type Page } from "@playwright/test";

/** Every test also fails if the browser reports an error, or if something sticks out of the screen. */
export const test = base.extend<{ watch: void }>({
  // Every test is a different visitor. Otherwise they would run into the limit of a few new maps a day.
  extraHTTPHeaders: async ({}, give, { testId }) => {
    await give({ "x-forwarded-for": testId });
  },
  watch: [
    async ({ page }, use) => {
      const errors: string[] = []; // what went wrong while the test ran
      page.on("pageerror", (err) => errors.push(String(err)));
      page.on("request", (request) => {
        const { protocol, hostname } = new URL(request.url());
        if (protocol.startsWith("http") && hostname !== "localhost") errors.push(`asked another website: ${request.url()}`); // "we don't track anyone" has to stay true
      });
      page.on("console", (message) => {
        if (message.type() === "error" && !message.text().includes("404")) errors.push(message.text());
      });
      await use();
      expect(errors, "errors in the browser").toEqual([]);
      if (page.url().startsWith("http")) expect(await tooWide(page), "wider than the screen").toBeLessThanOrEqual(0);
    },
    { auto: true },
  ],
});
export { expect };

export const tooWide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/** Asks for a map the way a person does. */
export async function ask(page: Page, topic: string) {
  await page.goto("/map/new");
  await page.getByLabel("Topic").fill(topic);
  await page.getByRole("button", { name: "Show me both sides" }).click();
}
