import { describe, expect, it } from "vitest";
import { CHATS, preview, unread } from "./chats";

describe.each(CHATS)("$slug", (chat) => {
  it("starts with a date, and has facts with secure links", () => {
    expect(chat.lines[0]).toHaveProperty("date");
    expect(chat.facts.length).toBeGreaterThan(60);
    for (const { url } of chat.sources) expect(url).toMatch(/^https:\/\//);
  });
  it("has someone on the right who really talks", () => {
    expect(chat.lines.some((l) => "from" in l && l.from === chat.right)).toBe(true);
  });
  it("has polls that fit in 100%", () => {
    for (const l of chat.lines) if ("poll" in l) expect(l.poll.yeah + l.poll.nah).toBeLessThanOrEqual(100);
  });
  it("fits in an inbox", () => {
    expect(preview(chat)).not.toBe("");
    expect(unread(chat)).toBeGreaterThan(8);
  });
});

it("gives each chat its own address", () => {
  expect(new Set(CHATS.map((c) => c.slug)).size).toBe(CHATS.length);
});
