import { afterEach, describe, expect, it, vi } from "vitest";
import { searchBluesky } from "./bluesky";
import { searchHn, searchUrl } from "./hn";
import { searchLemmy } from "./lemmy";

/** Stands in for the internet. `answer` gets the address and says what comes back. */
function mockWeb(answer: (url: string, init?: RequestInit) => { status?: number; body: unknown }) {
  const web = vi.fn(async (url: string, init?: RequestInit) => {
    const { status = 200, body } = answer(String(url), init);
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal("fetch", web);
  return web;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const blueskyPost = (over: object = {}) => ({
  uri: "at://did:plc:abc/app.bsky.feed.post/3xyz",
  author: { did: "did:plc:abc", handle: "someone.example", labels: [] },
  record: { text: "Build more reactors.", createdAt: "2026-12-01T10:00:00Z" },
  labels: [],
  ...over,
});

it("skips Bluesky accounts that say they are bots", async () => {
  mockWeb(() => ({ body: { posts: [blueskyPost({ author: { did: "did:plc:news", labels: [{ val: "bot" }] } }), blueskyPost()] } }));
  expect((await searchBluesky("reactors")).posts.map((p) => p.author)).toEqual(["did:plc:abc"]);
});

describe("Hacker News", () => {
  it("asks for one calendar year at a time", () => {
    const params = new URL(searchUrl("nuclear power", 2025, 20)).searchParams;
    expect(params.get("query")).toBe("nuclear power");
    expect(params.get("numericFilters")).toBe("created_at_i>=1735689600,created_at_i<1767225600");
  });

  it("asks once for each year and links to the real comment", async () => {
    const web = mockWeb(() => ({
      body: { hits: [{ objectID: "46448807", author: "someone", comment_text: "Maybe with nuclear power?", created_at_i: 1767218360 }] },
    }));
    const { posts } = await searchHn("nuclear", { years: 3, now: new Date("2026-06-01") });
    expect(web).toHaveBeenCalledTimes(3);
    expect(posts[0]).toMatchObject({
      id: "hn:46448807",
      url: "https://news.ycombinator.com/item?id=46448807",
      postedAt: "2025-12-31T21:59:20.000Z",
    });
  });

  it("keeps the other years when one fails, and says which is missing", async () => {
    mockWeb((url) =>
      new URL(url).searchParams.get("numericFilters")?.includes(">=1735689600")
        ? { status: 404, body: {} }
        : { body: { hits: [{ objectID: "1", author: "a", comment_text: "x", created_at_i: 1767218360 }] } },
    );
    const { posts, note } = await searchHn("nuclear", { years: 3, now: new Date("2026-06-01") });
    expect(posts).toHaveLength(2);
    expect(note).toBe("2025 missing");
  });

  it("tries once more after a temporary error, but not after a refusal", async () => {
    let calls = 0;
    mockWeb(() => (++calls === 1 ? { status: 503, body: {} } : { body: { hits: [] } }));
    await searchHn("nuclear", { years: 1 });
    expect(calls).toBe(2);

    const refused = mockWeb(() => ({ status: 403, body: {} }));
    await expect(searchHn("nuclear", { years: 1 })).rejects.toThrow("error 403");
    expect(refused).toHaveBeenCalledTimes(1);
  });

  it("says so when the data changes shape", async () => {
    mockWeb(() => ({ body: { results: [] } }));
    await expect(searchHn("nuclear", { years: 1 })).rejects.toThrow("shape we don't know");
  });
});

describe("Bluesky", () => {
  it("links with the account id, not the person's name", async () => {
    mockWeb(() => ({ body: { posts: [blueskyPost()] } }));
    const [post] = (await searchBluesky("nuclear")).posts;
    expect(post.url).toBe("https://bsky.app/profile/did:plc:abc/post/3xyz");
    expect(JSON.stringify(post)).not.toContain("someone.example");
  });

  it("skips people who hide their posts from signed-out visitors, and adult posts", async () => {
    mockWeb(() => ({
      body: {
        posts: [
          blueskyPost({ author: { did: "did:plc:private", labels: [{ val: "!no-unauthenticated" }] } }),
          blueskyPost({ labels: [{ val: "porn" }] }),
          blueskyPost(),
        ],
      },
    }));
    expect((await searchBluesky("nuclear")).posts).toHaveLength(1);
  });

  it("signs in and asks again when it is refused", async () => {
    vi.stubEnv("BLUESKY_HANDLE", "me.example");
    vi.stubEnv("BLUESKY_APP_PASSWORD", "test-only");
    const web = mockWeb((url) => {
      if (url.includes("createSession")) return { body: { accessJwt: "token" } };
      if (url.startsWith("https://api.bsky.app")) return { status: 403, body: {} };
      return { body: { posts: [blueskyPost()] } };
    });
    expect((await searchBluesky("nuclear")).posts).toHaveLength(1);
    expect(web.mock.calls[2][1]?.headers).toEqual({ Authorization: "Bearer token" });
  });

  it("gives up when it is refused and there is no app password", async () => {
    vi.stubEnv("BLUESKY_HANDLE", "");
    mockWeb(() => ({ status: 403, body: {} }));
    await expect(searchBluesky("nuclear")).rejects.toThrow("error 403");
  });
});

describe("Lemmy", () => {
  const comment = (over: { comment?: object; creator?: object; post?: object } = {}) => ({
    comment: { id: 7, content: "> old point\nI **disagree**, see [this](https://a.example).", published: "2026-01-02T03:04:05.678901Z", removed: false, deleted: false, ap_id: "javascript:alert(1)", ...over.comment },
    creator: { actor_id: "https://lemmy.world/u/someone", bot_account: false, ...over.creator },
    post: { nsfw: false, ...over.post },
  });

  it("makes its own link, and leaves out quotes and Markdown", async () => {
    mockWeb(() => ({ body: { comments: [comment()] } }));
    const [post] = (await searchLemmy("nuclear")).posts;
    expect(post).toMatchObject({ id: "lemmy:7", url: "https://lemmy.world/comment/7", text: "I disagree, see this." });
  });

  it("skips bots, removed comments and adult threads", async () => {
    mockWeb(() => ({
      body: { comments: [comment({ creator: { bot_account: true } }), comment({ comment: { removed: true } }), comment({ post: { nsfw: true } }), comment()] },
    }));
    expect((await searchLemmy("nuclear")).posts).toHaveLength(1);
  });
});
