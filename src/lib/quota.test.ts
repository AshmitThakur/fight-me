import { describe, expect, it } from "vitest";
import { FREE_REQUESTS, LIMITS, networkOf, quotaDay, REQUESTS_PER_MAP } from "./quota";

describe("the free plan", () => {
  it("can't be used up in a day, even if every limit is reached", () => {
    expect(LIMITS.mapsAll * REQUESTS_PER_MAP + LIMITS.topicsAll).toBeLessThan(FREE_REQUESTS * 0.9);
  });
  it("can't be used up by one visitor", () => {
    expect(LIMITS.maps * REQUESTS_PER_MAP + LIMITS.topics).toBeLessThan(FREE_REQUESTS / 5);
    expect(LIMITS.maps).toBeLessThanOrEqual(LIMITS.mapsAll / 5);
  });
  it("starts a new day when Google does", () => {
    expect(quotaDay(Date.parse("2026-12-30T07:59:00Z"))).toBe("2026-12-29");
    expect(quotaDay(Date.parse("2026-12-30T08:01:00Z"))).toBe("2026-12-30");
    expect(quotaDay(Date.parse("2026-07-01T07:01:00Z"))).toBe("2026-07-01"); // summer time
  });
});

it.each([
  ["203.0.113.7", "203.0.113.7"],
  ["::ffff:203.0.113.7", "203.0.113.7"],
  ["2001:db8:1:2:aaaa:bbbb:cccc:dddd", "2001:db8:1:2"],
  ["2001:DB8:1:2::9", "2001:db8:1:2"],
  ["2001:0db8:0001:0002::", "2001:db8:1:2"],
  ["2001:db8::1", "2001:db8:0:0"],
  ["local", "local"],
])("counts %s as %s", (ip, network) => expect(networkOf(ip)).toBe(network));
