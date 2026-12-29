import { afterEach, describe, expect, it, vi } from "vitest";
import { getWorkingStore, memoryStore, type Store } from "./store";

const kept = globalThis as { workedAt?: number; backupStore?: Store };
afterEach(() => {
  delete kept.workedAt;
  delete kept.backupStore;
  vi.restoreAllMocks();
});

describe("choosing where to keep maps", () => {
  it("uses the database when it answers, and doesn't ask again for a minute", async () => {
    const load = vi.fn(async () => null);
    const db: Store = { ...memoryStore(), load };
    expect(await getWorkingStore(db)).toBe(db);
    expect(await getWorkingStore(db)).toBe(db);
    expect(load).toHaveBeenCalledTimes(1);
  });
  it.each([
    ["refuses", async () => Promise.reject(new Error("paused"))],
    ["never answers", () => new Promise<null>(() => {})],
  ])("uses the memory when the database %s, and always the same memory", async (_, load) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const db: Store = { ...memoryStore(), load };
    const first = await getWorkingStore(db, 20);
    expect(first).not.toBe(db);
    expect(await getWorkingStore(db, 20)).toBe(first);
  });
});
