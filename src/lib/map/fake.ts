import type { Ask, Job } from "../ai/ask";
import type { Post } from "../sources/types";

/** Only for tests: posts, and an AI that follows simple rules. */
export const post = (n: number, text: string, extra: Partial<Post> = {}): Post => ({ id: `hn:${n}`, source: "hn", url: `https://news.ycombinator.com/item?id=${n}`, text, postedAt: `${2021 + (n % 6)}-05-01T00:00:00.000Z`, ...extra });

const YES = "Phones should go, because nobody can listen while a screen is buzzing.";
const NO = "Phones should stay, because students need them to reach home safely.";
const MEH = "Phones are fine in the break but not in the lesson, so it depends.";
const NONE = "Which schools ban phones already? I am looking for a list.";

/** `n` posts: out of every ten, four are for, three against, one mixed, two take no side. */
export const manyPosts = (n: number): Post[] =>
  Array.from({ length: n }, (_, i) => {
    const text = [YES, YES, NO, YES, MEH, NO, NONE, YES, NO, NONE][i % 10];
    const source = (["hn", "bluesky", "lemmy"] as const)[i % 3];
    return post(i + 1, `${text} Number ${i + 1}.`, { source, id: `${source}:${i + 1}` });
  });

type Input = { topic?: string; claim?: string; posts?: { n: number; text: string }[]; for?: { n: number }[]; against?: { n: number }[] };

/** Answers like a good AI would. Pass `change` to make it lie. */
export function fakeAsk(change: Partial<Record<string, (answer: never, input: Input) => unknown>> = {}): Ask & { jobs: Job<unknown>[] } {
  const jobs: Job<unknown>[] = [];
  const ask = async <T,>(job: Job<T>): Promise<T> => {
    jobs.push(job as Job<unknown>);
    const input = job.input as Input;
    let answer: unknown;
    if (job.step === "frame") answer = { verdict: "ok", claim: "Schools should ban phones", search: "school phones", serious: false };
    if (job.step === "sort") {
      answer = {
        posts: input.posts!.map(({ n, text }) => {
          const stance = text.startsWith(YES) ? "for" : text.startsWith(NO) ? "against" : text.startsWith(MEH) ? "mixed" : "none";
          return { n, stance, quote: stance === "none" ? "" : text.split(".")[0], trick: n % 5 === 1 && stance !== "none" ? "receipt" : "nothing", trickWhy: "It gives no source." };
        }),
      };
    }
    if (job.step === "write") {
      const group = (list: { n: number }[], title: string) => ({ title, summary: `${title}, say these posts`, posts: list.map((p) => p.n), best: list[0]?.n ?? 0 });
      const half = (list: { n: number }[]) => [list.slice(0, Math.ceil(list.length / 2)), list.slice(Math.ceil(list.length / 2))];
      const [f1, f2] = half(input.for!);
      const [a1, a2] = half(input.against!);
      answer = { for: [group(f1, "Screens distract"), group(f2, "Nobody listens")], against: [group(a1, "Safety first"), group(a2, "Parents worry")], middle: [{ title: "Breaks are fine", text: "Both accept phones in the break", posts: [f1[0].n, a1[0].n] }] };
    }
    answer = change[job.step] ? change[job.step]!(answer as never, input) : answer;
    if (answer instanceof Error) throw answer;
    const parsed = job.schema.parse(answer);
    const problem = job.check?.(parsed);
    if (problem) throw new Error(problem);
    return parsed;
  };
  return Object.assign(ask, { jobs });
}
