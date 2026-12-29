import { DEBATES, findDebate, mehOf } from "@/lib/debates";
import { PICTURE, sharePicture } from "@/lib/share-picture";

export const size = PICTURE;
export const contentType = "image/png";
export const alt = "The claim, and YEAH, MEH and NAH stretched to how people split";

export const generateStaticParams = () => DEBATES.map(({ slug }) => ({ slug })); // drawn once, when the site is built

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const debate = findDebate((await params).slug) ?? DEBATES[0];
  return sharePicture(debate.claim, { yeah: debate.yeah, meh: mehOf(debate), nah: debate.nah }, `${debate.poll.by}, ${debate.poll.who}, ${debate.poll.when}`);
}
