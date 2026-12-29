import type { MapEvent } from "./make-map";

/** Turns the answer of /api/maps back into events. A line can arrive in pieces, so we wait for the line break. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<MapEvent> {
  const reader = body.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
  let rest = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = (rest + value).split("\n");
    rest = lines.pop()!;
    for (const line of lines) if (line) yield JSON.parse(line) as MapEvent;
  }
}
