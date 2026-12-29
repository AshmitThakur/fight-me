import { z } from "zod";
import type { Ask } from "./ai/ask";
import { isHeavy } from "./heavy";
import { safeText } from "./text";

/**
 * The dry line under a light headline. It makes fun of the situation, never of a person, a country or a side.
 * With an AI key the lines are written for today's news. Without one, or if the AI breaks a rule, we use our own.
 */
const OURS: [when: RegExp, lines: string[]][] = [
  [/\b(revers\w+|withdraw\w*|scraps?|drops? plan|u-turn|backs? down|lifts?)\b/i, ["A very firm decision, until somebody looked at it.", "Please forget last week. They already have."]],
  [/\b(remain in|coalition|cabinet|rejoin\w*|alliance)\b/i, ["They're giving it another try, for the furniture.", "They're staying together for the ministries."]],
  [/\b(candidates?|applicants?|shortlist|nominat\w+)\b/i, ["The guest list is out, and somebody is reading it twice.", "Everybody wants the job until the job starts."]],
  [/\b(wins?|won|landslide|elected|victory)\b/i, ["Somewhere, an uncle predicted this and won't let it go.", "Congratulations to everybody who now says they always knew."]],
  [/\b(vote[srd]?|votes|election|referendum|polls)\b/i, ["Democracy: like a group project, but with a queue.", "The ink on the finger is still the best part."]],
  [/\b(summit|meeting|talks|leaders|conference|forum)\b/i, ["A meeting that could have been an email, but with flags.", "They agreed to meet again. That's how meetings breed."]],
  [/\b(record|largest|longest|highest|first ever)\b/i, ["A new record, and one very tired person with a clipboard."]],
  [/\b(launch\w*|spacecraft|moon|mars|orbit|satellite|telescope|rocket)\b/i, ["Space: still mostly empty, still over budget.", "One small step for a very large budget."]],
  [/\b(shares?|stocks?|market|inflation|economy|bank|tariffs?|trade|currency)\b/i, ["A line moved. Experts will now explain why they expected it.", "Your savings have asked not to be told."]],
  [/\b(ai|artificial intelligence|software|chip|phone|app|social media)\b/i, ["It will change everything, starting with a pop-up you can't close."]],
  [/\b(champion\w*|cup|final|match|tournament|medal|league|test)\b/i, ["Half the group chat is unbearable today.", "The other half has discovered the mute button."]],
  [/\b(award|prize|film|album|box office|festival)\b/i, ["Someone is still thanking their agent.", "The critics loved it, so you'll pretend to."]],
  [/\b(ban|bans|banned|restrict\w*)\b/i, ["Banned, so everybody will have one by Friday."]],
];
const FALLBACK = ["We read it three times. It keeps saying that.", "And you thought your Monday was odd.", "Somebody had a meeting about this, and this was the good idea.", "A sentence nobody had on their list for this year."];

/** The same headline always gets the same line, or it would change every time you look. `said` holds the lines already on the page: a joke only works once. */
export function ourLine(headline: string, section = "", said = new Set<string>()): string {
  const about = OURS.find(([when]) => when.test(headline))?.[1] ?? OURS.find(([when]) => when.test(section))?.[1] ?? FALLBACK;
  const sum = [...headline].reduce((n, c) => (n * 31 + c.codePointAt(0)!) % 9973, 7);
  const fresh = [about, FALLBACK].map((list) => list.filter((line) => !said.has(line))).find((list) => list.length) ?? about;
  const line = fresh[sum % fresh.length];
  said.add(line);
  return line;
}

const SYSTEM = `You write one dry, funny line under each news headline, for a site read by students in India.

Each line:
- is one sentence of at most 12 words
- makes fun of the situation: the paperwork, the meetings, the timing, the rest of us
- never makes fun of a person, a country, a religion or a group, and never says who is right
- adds no facts, names, numbers or quotes. A reader must not be able to mistake it for news.
- has no emoji, no hashtag and no question to the reader
If a headline is about suffering in any way, write an empty line for it.

Give the lines in the order of the headlines, one for each.`;
const Answer = z.object({ lines: z.array(z.string()) });

const capitals = (text: string) => text.match(/(?<=\S\s+["“']?)\p{Lu}[\p{L}'’]+/gu) ?? []; // not the first word of the line

/** Names and numbers that aren't in the headline could be made up, so such a line is thrown away. */
export function isGoodLine(line: string, headline: string): boolean {
  if (line.length < 8 || line.length > 110 || /["“”#@]|https?:|\p{Extended_Pictographic}/u.test(line) || isHeavy(line)) return false;
  if ((line.match(/\d+/g) ?? []).some((n) => !headline.includes(n))) return false;
  return capitals(line).every((name) => name === "I" || headline.includes(name.replace(/['’]s$/, "")));
}

/** null means: use one of our own. */
export async function writeLines(headlines: string[], ask: Ask): Promise<(string | null)[]> {
  if (!headlines.length) return [];
  const { lines } = await ask({ step: "news", system: SYSTEM, input: { headlines }, schema: Answer, check: (a) => (a.lines.length === headlines.length ? null : "wrong number of lines") });
  return lines.map((line, i) => {
    const clean = safeText(line).trim();
    return isGoodLine(clean, headlines[i]) ? clean : null;
  });
}
