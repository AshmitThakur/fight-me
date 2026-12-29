import type { z } from "zod";
import { SITE } from "../site";

const TIMEOUT_MS = 8_000;
const LONGEST_WAIT_MS = 2_000;

/** Ten people looking up the same topic should be one question to Hacker News, not ten. Next.js keeps the answer. */
export const FOR_TEN_MINUTES: RequestInit = { next: { revalidate: 600 } };

/** Wikipedia asks every program to say what it is and where to complain. */
export const POLITE: RequestInit = { headers: { "User-Agent": `${SITE.name.replaceAll(" ", "")}/1.0 (${SITE.contact})` } };

/** Something went wrong at a source. `status` is the HTTP code, or null if there was no answer at all. */
export class SourceError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
  }
}

/** Worth asking again: too many requests, or the server had a bad moment. A 403 or 404 will only say the same thing twice. */
const isTemporary = (status: number | null) => status === 429 || (status !== null && status >= 500);

/** How long to wait. The server can say so itself. If not, a random time, so many visitors don't all come back at once. */
function waitFor(res: Response): number {
  const seconds = Number(res.headers.get("retry-after"));
  return seconds > 0 ? Math.min(seconds * 1000, LONGEST_WAIT_MS) : 200 + Math.random() * 400;
}

/**
 * Fetches JSON and checks its shape. A temporary error gets one more try. An API can change without telling us, and this way we find out
 * here, with a clear message, instead of three files later.
 */
export async function getJson<T>(url: string, schema: z.ZodType<T>, init: RequestInit = {}): Promise<T> {
  const signal = AbortSignal.timeout(TIMEOUT_MS); // for both tries together, so nobody waits longer than this
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal });
    if (isTemporary(res.status)) {
      await new Promise((done) => setTimeout(done, waitFor(res)));
      res = await fetch(url, { ...init, signal });
    }
  } catch (err) {
    const why = err instanceof Error && err.name === "TimeoutError" ? "took too long to answer" : "couldn't be reached";
    throw new SourceError(why, null);
  }
  if (!res.ok) throw new SourceError(`answered with error ${res.status}`, res.status);

  const parsed = schema.safeParse(await res.json().catch(() => null));
  if (!parsed.success) throw new SourceError("sent data in a shape we don't know", res.status);
  return parsed.data;
}
