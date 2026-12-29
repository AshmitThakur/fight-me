import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatPlayer } from "@/components/ChatPlayer";
import { Photo } from "@/components/Photo";
import { CHATS, findChat } from "@/lib/chats";

export const dynamicParams = false;
export const generateStaticParams = () => CHATS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/chats/[slug]">): Promise<Metadata> {
  const chat = findChat((await params).slug);
  return { title: chat && `${chat.title}, but it's a group chat`, description: "Real events, fake messages. Every fact is linked at the end." };
}

export default async function ChatPage({ params }: PageProps<"/chats/[slug]">) {
  const chat = findChat((await params).slug);
  if (!chat) notFound();
  const next = CHATS[(CHATS.indexOf(chat) + 1) % CHATS.length];
  const members = [...new Set(chat.lines.flatMap((l) => ("from" in l ? [l.from] : [])))];

  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl items-center gap-4 border-b border-line px-[clamp(1.25rem,4vw,3rem)] pb-5 pt-4">
        <Link href="/chats" aria-label="Back to all chats" className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-raised"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M14 5 L7 12 L14 19" /></svg></Link>
        <Photo id={chat.photo} decorative eager sizes="5rem" className="size-16 shrink-0 rounded-full sm:size-20" />
        <div className="min-w-0">
          <h1 className="display text-[clamp(1.6rem,4vw,2.5rem)]">{chat.group}</h1>
          <p className="mt-1 text-muted">{members.join(", ")}</p>
        </div>
      </div>
      <ChatPlayer key={chat.slug} chat={chat} next={next} />
    </>
  );
}
