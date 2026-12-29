import { describe, expect, it } from "vitest";
import { dayName, dayNumber, isDay, shiftDay, today } from "./day";

describe("days", () => {
  it("changes at midnight in India, not in London", () => {
    const before = new Date("2026-12-28T18:29:00Z");
    const after = new Date("2026-12-28T18:31:00Z");
    expect([today(before), today(after)]).toEqual(["12-28", "12-29"]);
    expect(dayNumber(after)).toBe(dayNumber(before) + 1);
  });
  it("goes round the year and knows 29 February", () => {
    expect(shiftDay("12-31", 1)).toBe("01-01");
    expect(shiftDay("03-01", -1)).toBe("02-29");
    expect(dayName("02-29")).toBe("29 February");
  });
  it.each(["02-31", "13-01", "1-1", "", "12-28/../..", "ab-cd"])("refuses %j", (text) => {
    expect(isDay(text)).toBe(false);
  });
});
