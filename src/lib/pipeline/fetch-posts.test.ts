import { expect, it, vi } from "vitest";
import { fetchPosts } from "./fetch-posts";

vi.mock("../sources/bluesky", () => ({ searchBluesky: vi.fn().mockRejectedValue(new Error("answered with error 403")) }));
vi.mock("../sources/lemmy", () => ({ searchLemmy: vi.fn().mockResolvedValue({ posts: [] }) }));
vi.mock("../sources/hn", () => ({
  searchHn: vi.fn().mockResolvedValue({ note: "2023 missing", posts: [
    { id: "hn:1", source: "hn", url: "u", text: "A comment about nuclear that is long enough to say something.", postedAt: "2026-01-01T00:00:00Z", author: "a" },
  ] }),
}));

it("still returns posts when one source is down, and says which", async () => {
  const { posts, reports } = await fetchPosts("nuclear");
  expect(posts).toHaveLength(1);
  expect(reports).toMatchObject([
    { source: "bluesky", found: 0, problem: "answered with error 403" },
    { source: "hn", found: 1, problem: null, note: "2023 missing" },
    { source: "lemmy", found: 0, problem: null },
  ]);
});
