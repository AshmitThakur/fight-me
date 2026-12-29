import Link from "next/link";
import { DailyFive } from "@/components/DailyFive";
import { Photo } from "@/components/Photo";
import { TopicForm } from "@/components/TopicForm";
import { dayNumber } from "@/lib/day";
import { DEBATES } from "@/lib/debates";
import type { PhotoId } from "@/lib/photos";
import { getTodaysNews } from "@/lib/todays-news";

export const revalidate = 1800; // the news gets old quickly

/** One thing to do, one thing to type, and three ways on. Nothing else belongs on this page: a stranger has to get it in five seconds. */
export default async function Home() {
  const story = (await getTodaysNews(4)).find((n) => !n.serious);
  const doors: [href: string, name: string, line: string, photo: PhotoId][] = [
    ["/play", "Games", "Out-argue a duck. Then try being the moderator.", "duck"],
    ["/debates", `All ${DEBATES.length} debates`, "Rats, pizza, ghosts, and some that matter.", "argue"],
    ["/now", "Today's news", story ? `“${story.text}”` : "Real headlines, with a dry line under the harmless ones.", "newspaper"],
  ];
  return (
    <>
      <DailyFive day={dayNumber()} />
      <section className="border-t border-line">
        <div className="wrap grid grid-cols-1 items-center gap-x-14 gap-y-5 py-12 sm:py-16 lg:grid-cols-[5fr_7fr]">
          <div>
            <h2 className="display text-[clamp(1.9rem,3.6vw,2.9rem)]">Got your own argument?</h2>
            <p className="mt-2 text-lg text-muted">Type any topic and see what people really post about it.</p>
          </div>
          <TopicForm />
        </div>
      </section>
      <nav aria-label="More to do" className="wrap pb-12 sm:pb-16">
        <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-3">
          {doors.map(([href, name, line, photo]) => (
            <li key={href}>
              <Link href={href} className="group flex items-center gap-4 sm:block">
                <span className="block w-[34%] shrink-0 overflow-hidden sm:w-full"><Photo id={photo} decorative sizes="(min-width: 640px) 33vw, 34vw" className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.05] sm:aspect-[16/9]" /></span>
                <span className="min-w-0">
                  <span className="display block text-2xl underline-offset-4 group-hover:underline sm:mt-3 sm:text-3xl">{name}</span>
                  <span className="mt-1 line-clamp-3 text-lg leading-snug text-muted">{line}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
