import { describe, expect, it } from "vitest";
import { findQuote } from "./quote";

const POST = "Honestly, I don\u2019t get it.\nNuclear is  the only thing \u201cclean\u201d enough \u2014 and it works at night.";

const FIRST = "Honestly, I don\u2019t get it.";
const SECOND = "Nuclear is the only thing \u201cclean\u201d enough \u2014 and it works at night.";

describe("finding a quote in a post", () => {
  it.each([
    ["exact words", "it works at night", SECOND],
    ["different capitals", "NUCLEAR is the only thing", SECOND],
    ["straight quotes for curly ones", 'the only thing "clean" enough', SECOND],
    ["a short dash for a long one", "enough - and it works", SECOND],
    ["quote marks and dots around it", '"...it works at night..."', SECOND],
    ["a line break in the middle", "I don't get it. Nuclear is", `${FIRST} ${SECOND}`],
  ])("allows %s, and shows the post's own whole sentence", (_, quote, found) => {
    expect(findQuote(POST, quote)).toBe(found);
  });
  it.each([
    ["one changed word", "it works at day"],
    ["two parts joined", "Honestly, it works at night"],
    ["something invented", "Nuclear is the future of our planet"],
    ["too short to mean anything", "Nuclear"],
    ["nothing", ""],
  ])("refuses %s", (_, quote) => expect(findQuote(POST, quote)).toBeNull());

  it("doesn't let a quote drop the word that turns it around", () => {
    const post = "I have two kids. I don't think phones should be banned in schools. Ask me anything.";
    expect(findQuote(post, "phones should be banned in schools")).toBe("I don't think phones should be banned in schools.");
  });
  it("says with dots when a sentence is too long to show whole", () => {
    const post = `Nobody ${"really ".repeat(50)}thinks that phones should be banned in schools ${"at all ".repeat(10)}today.`;
    expect(findQuote(post, "phones should be banned in schools")).toBe("…phones should be banned in schools…");
  });
  it("never starts or stops inside a word", () => {
    const post = `${"long ".repeat(60)} microphones are fine in classrooms ${"long ".repeat(60)}`;
    expect(findQuote(post, "phones are fine in class")).toBe("…microphones are fine in classrooms…");
  });
  it("cuts a very long quote at a word", () => {
    const long = "word ".repeat(200).trim();
    const found = findQuote(long, long)!;
    expect(found.length).toBeLessThanOrEqual(260);
    expect(found).toMatch(/word…$/);
  });
  it("always gives back something that is really in the post", () => {
    const tricky = "İstanbul ﬁnally banned the ßcooters, and I think it's a relief 😀 for everyone walking there.";
    expect(findQuote(tricky, "I think it's a relief 😀 for everyone")).toBe(tricky);
    expect(findQuote(tricky, "banned the ßcooters, and I")).toBe(tricky);
  });
});
