import { expect, it } from "vitest";
import type { MapEvent } from "./make-map";
import { readEvents } from "./read-events";

const EVENTS: MapEvent[] = [{ type: "claim", claim: "Café 😀 owners should tip\nback", heavy: false }, { type: "writing" }, { type: "problem", text: "No." }];
const BYTES = new TextEncoder().encode(EVENTS.map((e) => JSON.stringify(e)).join("\n") + "\n");

async function read(size: number, bytes = BYTES) {
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += size) c.enqueue(bytes.slice(i, i + size));
      c.close();
    },
  });
  return Array.fromAsync(readEvents(body));
}

it.each([1, 2, 3, 7, 50, 10_000])("reads the same events when they arrive %i bytes at a time", async (size) => {
  expect(await read(size)).toEqual(EVENTS);
});
it("leaves out a line that was cut off", async () => {
  expect(await read(10, BYTES.slice(0, -5))).toEqual(EVENTS.slice(0, 2));
});
