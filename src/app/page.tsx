import Link from "next/link";
import { FactCard } from "@/components/FactCard";
import { HomeFight } from "@/components/HomeFight";
import { NewsDesk } from "@/components/NewsDesk";
import { Photo } from "@/components/Photo";
import { TopicForm } from "@/components/TopicForm";
import { dayNumber } from "@/lib/day";
import type { PhotoId } from "@/lib/photos";
import { getTodaysNews } from "@/lib/todays-news";

export const revalidate = 1800; // the news gets old quickly

const DOORS: [href: string, name: string, line: string, photo: PhotoId][] = [
  ["/play", "Games", "Seven of them. None are educational. Fine, all are.", "dog"],
  ["/debates", "Debates", "Pick a side, find out how alone you are.", "argue"],
  ["/chats", "Group chats", "History, if it had left people on read.", "wall"],
];

/** Four things and no more: a fight, a fact, the news, and the way to everything else. */
export default async function Home() {
  const news = await getTodaysNews(4);
  const day = dayNumber();
  return (
    <>
      <HomeFight seed={day} />
      <FactCard day={day} />
      <NewsDesk news={news} />
      <section className="wrap py-14 sm:py-20">
        <h2 className="display text-[clamp(2.1rem,4.4vw,3.6rem)]">Or start your own fight</h2>
        <p className="mb-5 mt-3 max-w-2xl text-lg text-muted">Type anything. We read what people post about it, so you don&apos;t have to feel things.</p>
        <div className="max-w-3xl"><TopicForm /></div>
        <ul className="mt-14 grid gap-x-6 gap-y-8 sm:grid-cols-3">
          {DOORS.map(([href, name, line, photo]) => (
            <li key={href}>
              <Link href={href} className="group block">
                <span className="block overflow-hidden"><Photo id={photo} decorative sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[16/9] w-full transition-transform duration-500 group-hover:scale-[1.05]" /></span>
                <span className="display mt-3 block text-3xl underline-offset-4 group-hover:underline">{name}</span>
                <span className="mt-1 block text-lg leading-snug text-muted">{line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
