import type { Metadata } from "next";
import Link from "next/link";
import { TodayTabs } from "@/components/NavLinks";
import { CommonsPhoto, Photo } from "@/components/Photo";
import { dayName, isDay, shiftDay, today } from "@/lib/day";
import { postsHref } from "@/lib/links";
import { getOnThisDay } from "@/lib/on-this-day";

export const metadata: Metadata = { title: "On this day", description: "What happened on this day in history, and what people are saying about it now." };

/** /today shows today in India. /today?day=07-20 shows any other day. */
export default async function TodayPage({ searchParams }: PageProps<"/today">) {
  const { day: asked } = await searchParams;
  const day = typeof asked === "string" && isDay(asked) ? asked : today();
  const events = await getOnThisDay(day).catch(() => null);
  const light = events?.filter((e) => !e.heavy) ?? [];
  const heavy = events?.filter((e) => e.heavy) ?? [];

  return (
    <>
      <TodayTabs />
      <div className="wrap pb-16 pt-8 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">On this day, {dayName(day)}</h1>
          <nav aria-label="Other days" className="flex flex-wrap gap-3">
            {[shiftDay(day, -1), shiftDay(day, 1)].map((d) => <Link key={d} href={`/today?day=${d}`} className="pill">{dayName(d)}</Link>)}
          </nav>
        </div>

        {light.length > 0 && (
          <ul className="mt-10">
            {light.map((e) => (
              <li key={e.url + e.year} className="grid gap-x-10 gap-y-2 border-t border-line py-7 sm:grid-cols-[minmax(9rem,3fr)_9fr] lg:grid-cols-[minmax(9rem,3fr)_6fr_3fr]">
                <p className="display text-[clamp(2.6rem,6vw,4.6rem)] tabular-nums">{e.year < 0 ? `${-e.year} BC` : e.year}</p>
                <div className="max-w-2xl">
                  <p className="text-xl">{e.text}</p>
                  <p className="mt-2 flex flex-wrap gap-x-6">
                    <Link href={postsHref(e.about)} className="link py-1">What people say about {e.about}</Link>
                    <a href={e.url} target="_blank" rel="noreferrer" className="link py-1">Read about it</a>
                  </p>
                </div>
                {e.photo && <a href={e.photo.page} target="_blank" rel="noreferrer" aria-label={`The photo of ${e.about} on Wikimedia Commons, with its maker and licence`} className="block overflow-hidden max-lg:col-start-1 sm:max-lg:col-start-2"><CommonsPhoto src={e.photo.src} className="slide aspect-[4/3] w-full max-w-sm" /></a>}
              </li>
            ))}
          </ul>
        )}

        {events === null && (
          <div className="mt-14 flex flex-wrap items-center gap-8"><Photo id="clerks" decorative sizes="16rem" className="h-36 w-56" /><p className="display max-w-lg text-3xl">Wikipedia isn&apos;t answering, so history is on hold. Try again in a minute.</p></div>
        )}

        {heavy.length > 0 && (
          <section className="mt-12">
            <h2 className="display text-[clamp(1.9rem,3.6vw,2.8rem)]">Also on this day</h2>
            <p className="mb-6 mt-2 text-lg text-muted">Wars, deaths and other dark moments. No jokes in this part.</p>
            <ul className="grid gap-x-14 md:grid-cols-2">
              {heavy.map((e) => (
                <li key={e.url + e.year} className="border-t border-line py-5">
                  <p><strong className="tabular-nums">{e.year < 0 ? `${-e.year} BC` : e.year}</strong> {e.text}</p>
                  <a href={e.url} target="_blank" rel="noreferrer" className="link mt-1 inline-block py-1">Read about it</a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {events && <p className="mt-10 text-muted">Events picked by Wikipedia&apos;s editors.</p>}
      </div>

      <section className="bg-yeah text-ink">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-10">
          <h2 className="display max-w-2xl text-[clamp(1.9rem,4vw,3.2rem)]">Prefer your history as a group chat?</h2>
          <Link href="/chats" className="pill border-ink bg-ink text-lg text-white hover:bg-transparent hover:text-ink">Open the chats</Link>
        </div>
      </section>
    </>
  );
}
