import { expect, it, vi } from "vitest";
import type { Frame } from "./frame";
import { knownTopics } from "./known-topics";

const answer = (topic: string): Promise<Frame> => Promise.resolve({ slug: topic, claim: topic, search: topic, heavy: false });

it("asks once for the same topic, however it is typed", async () => {
  const ask = vi.fn(answer);
  const topics = knownTopics(ask);
  await Promise.all([topics.get("Cold coffee"), topics.get(" cold   COFFEE ")]);
  expect(ask).toHaveBeenCalledTimes(1);
  await topics.get("C");
  await topics.get("C++"); // not the same thing
  expect(ask).toHaveBeenCalledTimes(3);
});
it("forgets mistakes, and the oldest topic when it is full", async () => {
  const ask = vi.fn(answer).mockRejectedValueOnce(new Error("busy"));
  const topics = knownTopics(ask, 2);
  await expect(topics.get("a")).rejects.toThrow("busy");
  await topics.get("a");
  await topics.get("b");
  await topics.get("c");
  expect([topics.has("a"), topics.has("b"), topics.has("c")]).toEqual([false, true, true]);
});
