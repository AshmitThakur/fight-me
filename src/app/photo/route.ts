import { POLITE } from "@/lib/sources/get-json";

const HOSTS = ["upload.wikimedia.org", "thumb.wikimedia.org"];
const BIGGEST = 6_000_000; // bytes
const WEEK = 604_800;

/** Only free pictures from Wikimedia Commons. Without this check, anybody could make our server fetch any address. */
export function isCommonsPhoto(address: string): boolean {
  const url = URL.parse(address);
  return url !== null && url.protocol === "https:" && HOSTS.includes(url.host) && url.pathname.startsWith("/wikipedia/commons/") && !url.username;
}

/** Passes a photo on, so a visitor's browser never contacts Wikipedia itself, and nobody learns what they read here. */
export async function GET(request: Request) {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin" && from !== "none") return new Response("Only this site can use this.", { status: 403 });
  const src = new URL(request.url).searchParams.get("src") ?? "";
  if (!isCommonsPhoto(src)) return new Response("Not a photo we can show.", { status: 400 });

  const answer = await fetch(src, { ...POLITE, signal: AbortSignal.timeout(8_000), redirect: "error" }).catch(() => null);
  const type = answer?.headers.get("content-type") ?? "";
  const size = Number(answer?.headers.get("content-length") ?? 0);
  if (!answer?.ok || !/^image\/(jpeg|png|webp)$/.test(type) || size > BIGGEST) return new Response("The photo isn't there.", { status: 502 });
  return new Response(answer.body, { headers: { "Content-Type": type, "Cache-Control": `public, max-age=${WEEK}, s-maxage=${WEEK}, immutable` } });
}
