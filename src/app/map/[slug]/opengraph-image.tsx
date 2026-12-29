import { PICTURE, sharePicture } from "@/lib/share-picture";
import { getMap } from "./get-map";

export const size = PICTURE;
export const contentType = "image/png";
export const alt = "The claim, and YEAH, MEH and NAH stretched to how the posts split";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const map = await getMap((await params).slug);
  if (!map) return new Response("No such map", { status: 404 });
  const { yeah, meh, nah } = map.counts;
  return sharePicture(map.claim, map.counts, map.sample ? "a sample map" : `${yeah + meh + nah} public posts`);
}
