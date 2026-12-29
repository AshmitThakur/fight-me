import { createHmac } from "node:crypto";
import { z } from "zod";
import { createAsk, modelsFor, type Call } from "@/lib/ai/ask";
import { embedClaim } from "@/lib/ai/embed";
import { frame } from "@/lib/map/frame";
import { knownTopics } from "@/lib/map/known-topics";
import { makeMap, type MapEvent } from "@/lib/map/make-map";
import { getWorkingStore } from "@/lib/map/store";
import { networkOf, quotaDay } from "@/lib/quota";
import { fetchPosts } from "@/lib/pipeline/fetch-posts";

export const maxDuration = 180; // seconds. A map usually takes much less.

// Its own `ask`: when the first visitor leaves, the others still want the answer.
const topics = knownTopics((topic) => frame(topic, createAsk()));

const Body = z.union([z.object({ debate: z.string().max(100) }), z.object({ topic: z.string().trim().min(2).max(80) })]);

/** A visitor as a scrambled code that changes every day. We can count with it, but not find out who it was. */
function visitorOf(request: Request): string {
  const ip = networkOf(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local");
  return createHmac("sha256", `${process.env.SUPABASE_SECRET_KEY ?? "local"} ${quotaDay()}`).update(ip).digest("base64url");
}

/** Makes a map and sends each step as one line of JSON, so the page can show it live. */
export async function POST(request: Request) {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return Response.json({ error: "Only this site can ask for maps." }, { status: 403 }); // other sites would use up our free plan
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Send a topic of 2 to 80 letters." }, { status: 400 });

  const stop = new AbortController();
  request.signal.addEventListener("abort", () => stop.abort());
  const calls: Call[] = [];

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const emit = (event: MapEvent) => {
        if (!stop.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      await makeMap(body.data, { ask: createAsk({ onCall: (call) => calls.push(call), signal: stop.signal }), calls, store: await getWorkingStore(), fetchPosts, embed: embedClaim, visitor: visitorOf(request), topics, emit, signal: stop.signal, hasKey: modelsFor(process.env, false).length > 0, online: Boolean(process.env.VERCEL) });
      if (!stop.signal.aborted) controller.close();
    },
    cancel: () => stop.abort(), // the visitor left, so stop asking the AI
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
