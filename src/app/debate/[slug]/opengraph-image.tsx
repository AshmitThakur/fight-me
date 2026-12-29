import { DEBATES, findDebate } from "@/lib/debates";
import { PICTURE, sharePicture } from "@/lib/share-picture";

export const size = PICTURE;
export const contentType = "image/png";
export const alt = "The claim, with YEAH and NAH half the picture each";

export const generateStaticParams = () => DEBATES.map(({ slug }) => ({ slug })); // drawn once, when the site is built

/** Never the result: whoever gets the link should pick a side first. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const debate = findDebate((await params).slug) ?? DEBATES[0];
  return sharePicture(debate.claim, { yeah: 50, meh: 0, nah: 50 }, "Pick a side, then see the real poll");
}
