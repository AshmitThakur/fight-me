import type { Frame } from "./frame";

/**
 * Remembers which claim belongs to which topic. When a whole class types the same words at once, the AI is asked one
 * time and everybody gets that answer. It lives in memory only, so what people type is never saved.
 */
export type KnownTopics = { has(topic: string): boolean; get(topic: string): Promise<Frame> };

const MOST = 500;
const same = (topic: string) => topic.trim().toLowerCase().replace(/\s+/g, " ");

export function knownTopics(ask: (topic: string) => Promise<Frame>, most = MOST): KnownTopics {
  const known = new Map<string, Promise<Frame>>();
  return {
    has: (topic) => known.has(same(topic)),
    get(topic) {
      const key = same(topic);
      const old = known.get(key);
      if (old) return old;
      const answer = ask(topic);
      known.set(key, answer);
      answer.catch(() => known.delete(key)); // a mistake is not worth remembering
      if (known.size > most) known.delete(known.keys().next().value!); // the oldest one
      return answer;
    },
  };
}
