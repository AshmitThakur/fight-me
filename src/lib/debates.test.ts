import { describe, expect, it } from "vitest";
import { DEBATES, findDebate, mehOf, pollLine, splitness } from "./debates";

describe("debates", () => {
  it.each(DEBATES)("$claim has a poll that adds up and can be checked", (d) => {
    expect(mehOf(d)).toBeGreaterThanOrEqual(0);
    expect(d.yeah + mehOf(d) + d.nah).toBe(100);
    expect(d.poll.url).toMatch(/^https:\/\//);
    expect(d.slug).toMatch(/^[a-z0-9-]+$/);
  });
  it("has a joke and a claim short enough for a phone", () => {
    for (const d of DEBATES) {
      expect(d.claim.length, d.claim).toBeLessThanOrEqual(48);
      expect(d.joke, d.claim).not.toBe("");
    }
  });
  it("uses each address once", () => {
    expect(new Set(DEBATES.map((d) => d.slug)).size).toBe(DEBATES.length);
  });
  it("calls an equal split 100, whichever side is bigger", () => {
    expect(splitness({ yeah: 45, nah: 45 })).toBe(100);
    expect(splitness({ yeah: 70, nah: 20 })).toBe(splitness({ yeah: 20, nah: 70 }));
  });
  it("says who was asked", () => {
    expect(pollLine(findDebate("voting-should-be-compulsory")!)).toBe("YouGov asked 4,691 British adults in July 2026");
    expect(pollLine(findDebate("ban-ai-tools-in-schools")!)).toBe("Ipsos asked online adults in India in summer 2026");
  });
});
