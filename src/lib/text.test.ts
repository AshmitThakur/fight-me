import { describe, expect, it } from "vitest";
import { commentToText, isRealDate, markdownToText, safeText, shorten } from "./text";

describe("commentToText", () => {
  it("removes tags and decodes characters", () => {
    expect(commentToText("It&#x27;s <i>fine</i> &amp; safe.<p>See <a href=\"https:&#x2F;&#x2F;x.org\">x.org</a>")).toBe(
      "It's fine & safe.\nSee x.org",
    );
  });

  it("drops lines that quote someone else", () => {
    expect(commentToText("&gt; Nuclear is too slow.<p>France built 56 reactors.")).toBe("France built 56 reactors.");
  });

  it("keeps an escaped tag as words", () => {
    expect(commentToText("use &lt;b&gt; here")).toBe("use <b> here");
  });
});

describe("shorten", () => {
  it("leaves short text alone and cuts long text at a word", () => {
    expect(shorten("short", 10)).toBe("short");
    expect(shorten("one two three four", 12)).toBe("one two…");
  });
});

describe("text from strangers", () => {
  it("loses what would break the page or the database, and keeps every language", () => {
    expect(safeText("a\u0000b\u202Ecod.exe\u202C\ud83d")).toBe("abcod.exe\ufffd");
    expect(safeText("Z\u0300\u0301\u0302\u0303\u0304\u0305\u0306\u0307!")).toBe("Z\u0300\u0301\u0302\u0303!");
    for (const fine of ["line one\nline two", "नमस्ते, क्या हाल है?", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "مرحبا بالعالم", "ที่นี่", "👨‍👩‍👧 café"]) expect(safeText(fine)).toBe(fine);
  });
  it("is never cut through the middle of an emoji", () => {
    expect(shorten("😀😀😀😀😀", 6)).toBe("😀😀…");
  });
});

it("knows a date that can't be true", () => {
  const now = Date.parse("2026-12-28T00:00:00Z");
  expect(["2026-12-27", "2006-02-19T00:00:00Z", "2026-12-28T10:00:00+05:30"].every((d) => isRealDate(d, now))).toBe(true);
  expect(["", "yesterday", "1970-01-01", "2031-01-01", "+010000-01-01T00:00:00Z"].some((d) => isRealDate(d, now))).toBe(false);
});

it("turns Markdown and HTML into what a person would read", () => {
  expect(markdownToText("## Title\n**bold** ~~gone~~ `code`\n![a cat](https://x/cat.png)\n[a link](https://x) and C# is fine\n> somebody else")).toBe("Title\nbold gone code\na link and C# is fine");
  expect(commentToText("one<br>two<br />three<p>four &#x2F; five &#0; &#x110000; &copy;")).toBe("one\ntwo\nthree\nfour / five &#0; &#x110000; &copy;");
});
