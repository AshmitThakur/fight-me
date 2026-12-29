import { isHeavy } from "./heavy";

/** Sections of Wikipedia's news page where a joke is never right. */
const SERIOUS_SECTIONS = /armed conflict|attack|disaster|accident|health/i;

/** On top of the words in heavy.ts: news that isn't about a death, but still hurts somebody. */
const TOUCHY =
  /\b(arrest\w*|police|court|convict\w*|sentenc\w*|guilty|charged with|trial|prison\w*|jail\w*|detain\w*|custody|refugees?|asylum|evacuat\w*|displac\w*|coup|milit\w*|army|armed|soldiers?|commander|general officer|sanction\w*|nuclear|outbreak|virus|ebola|cholera|hunger|drought|protest\w*|clash\w*|crackdown|censor\w*|journalists?|exile\w*|racis\w*|discriminat\w*|harass\w*|abduct\w*|missing|rescu\w*|crisis|crush\w*|drones?|hamas|hezbollah|houthi\w*|taliban|separatist\w*|extremis\w*|died|funeral)\b/i;

/** "Law and crime" also holds rules about holidays and names. Those can be light, if no other word in them is serious. */
const LIGHT_LAW = /\b(holidays?|christmas|new year|tourist|tourism|festival|names?|flags?|anthem)\b/i;

/** In doubt it is serious. Then the reader only misses a joke. */
export function isSerious(section: string, ...texts: string[]): boolean {
  if (isHeavy(...texts) || texts.some((t) => TOUCHY.test(t))) return true;
  if (/law and crime/i.test(section)) return !texts.some((t) => LIGHT_LAW.test(t));
  return SERIOUS_SECTIONS.test(section);
}
