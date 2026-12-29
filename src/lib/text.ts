const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? whole;
    const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/**
 * Turns a Hacker News comment (HTML) into plain text.
 * Lines that start with ">" are dropped: that is how people there quote someone they are replying to,
 * so keeping them would give the writer the other person's opinion.
 */
export function commentToText(html: string): string {
  const text = html
    .replace(/<p>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "");
  return withoutQuotes(decodeEntities(text)); // after the tags, so an escaped "&lt;b&gt;" isn't taken for a real tag
}

/** Turns a Lemmy comment (Markdown) into plain text. */
export function markdownToText(markdown: string): string {
  return withoutQuotes(
    markdown
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // pictures
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links keep their words
      .replace(/^\s*#{1,6}\s+/gm, "")
      .replace(/(\*\*|__|~~|`)/g, ""),
  );
}

const withoutQuotes = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith(">"))
    .join("\n");

/** Lower case words only: no links, no punctuation. */
export const toWords = (text: string): string[] =>
  text.toLowerCase().replace(/https?:\S+/g, " ").match(/[\p{L}\p{N}]+/gu) ?? [];

/** Cuts long text at the end of a word. */
export function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > max / 2 ? space : cut.length).replace(HALF_AT_END, "").trimEnd()}…`;
}

/** An emoji is stored as two halves, and a cut can land between them. */
const HALF_AT_END = /[\ud800-\udbff]$/;

/**
 * Takes out what a stranger's text can break things with: characters the database refuses, invisible ones that turn
 * the rest of the page around, and piles of accents that climb over the lines above. The words stay as they are.
 */
export const safeText = (text: string): string =>
  text
    .toWellFormed()
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replace(/(\p{M}{4})\p{M}+/gu, "$1");

const FIRST_DAY = Date.UTC(2005, 0, 1); // none of the sites is older
const DAY = 86_400_000;

/** Some apps write the date themselves, and it can say anything. The database can't store the year 10000, for example. */
export function isRealDate(date: string, now = Date.now()): boolean {
  const time = Date.parse(date);
  return time > FIRST_DAY && time < now + DAY;
}
