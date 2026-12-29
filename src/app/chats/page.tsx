import type { Metadata } from "next";
import Link from "next/link";
import { TodayTabs } from "@/components/NavLinks";
import { Photo } from "@/components/Photo";
import { CHATS, preview, unread } from "@/lib/chats";

export const metadata: Metadata = {
  title: "History, but it's a group chat",
  description: "The Space Race, the Emu War and the end of the Soviet Union, one message at a time. Real events, fake messages, every fact linked.",
};

/** The inbox. */
export default function ChatsPage() {
  return (
    <>
    <TodayTabs />
    <div className="wrap pb-20 pt-8 sm:pt-10">
      <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">History, but it&apos;s a group chat</h1>
      <p className="mb-10 mt-4 max-w-2xl text-xl text-muted">Real events, fake messages. The facts and their sources are at the end of every chat.</p>
      <ul>
        {CHATS.map((chat, i) => (
          <li key={chat.slug} className="border-t border-line">
            <Link href={`/chats/${chat.slug}`} className="group flex items-center gap-[clamp(1rem,3vw,2rem)] py-5">
              <Photo id={chat.photo} decorative eager={i < 4} sizes="7rem" className="size-[clamp(4.5rem,9vw,6.5rem)] shrink-0 rounded-full transition-transform duration-300 group-hover:scale-110" />
              <span className="min-w-0 flex-1">
                <span className="display block text-[clamp(1.35rem,2.6vw,2.1rem)] decoration-2 underline-offset-[0.18em] group-hover:underline">{chat.group}</span>
                <span className="mt-1 block truncate text-lg text-muted">{preview(chat)}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-2">
                <span className="text-muted">{chat.year}</span>
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-text px-2 text-sm font-semibold text-bg">{unread(chat)}<span className="sr-only"> messages</span></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
    </>
  );
}
