/**
 * How many new maps fit into Google's free plan. What we go by (check yours: aistudio.google.com/rate-limit):
 * about 500 requests a day for the small model, and 20 for the better one that writes the arguments.
 * A map needs up to 8: one for the claim, six to sort 120 posts, one to write. The small model takes over the
 * writing when the better one is used up. The limit is for the whole Google project, not for one key.
 */
export const FREE_REQUESTS = 500;
export const REQUESTS_PER_MAP = 8;
/** Google asks some of these twice, and the news lines need a few as well, so a part stays unused. */
export const LIMITS = {
  maps: 5, // new maps for one visitor
  mapsAll: 40, // new maps for everybody
  topics: 15, // topics one visitor can type. Each new one costs a request, even if no map comes of it
  topicsAll: 100,
};

/** Google starts a new day at midnight in California. If ours started at another time, two of our days could fall into one of theirs. */
const california = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
export const quotaDay = (now: number = Date.now()) => california.format(now);

/** One home has a huge number of IPv6 addresses, and all of them start with the same four groups. So only those count. */
export function networkOf(ip: string): string {
  if (!ip.includes(":") || /^::ffff:\d+\./i.test(ip)) return ip.replace(/^::ffff:/i, "");
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const front = head ? head.split(":") : [];
  const back = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...front, ...Array<string>(Math.max(0, 8 - front.length - back.length)).fill("0"), ...back] : front;
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}
