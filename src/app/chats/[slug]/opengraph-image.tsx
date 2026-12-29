import { CHATS, findChat } from "@/lib/chats";
import { chatPicture, PICTURE } from "@/lib/share-picture";

export const size = PICTURE;
export const contentType = "image/png";
export const alt = "The first messages of the group chat";
export const generateStaticParams = () => CHATS.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return chatPicture(findChat((await params).slug) ?? CHATS[0]);
}
