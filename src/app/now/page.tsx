import type { Metadata } from "next";
import { FightRow } from "@/components/FightRow";
import { TodayTabs } from "@/components/NavLinks";
import { NewsDesk } from "@/components/NewsDesk";
import { Photo } from "@/components/Photo";
import { getRightNow, timeAgo } from "@/lib/right-now";
import { getTodaysNews } from "@/lib/todays-news";

export const metadata: Metadata = { title: "Today's news", description: "Today's news with a dry line under it, and the threads people are arguing in." };
export const revalidate = 600; // looks again every ten minutes

export default async function NowPage() {
  const [{ fights, serious, missing }, news] = await Promise.all([getRightNow(), getTodaysNews(8)]);
  return (
    <>
    <TodayTabs />
    <NewsDesk news={news} />
    <div className="wrap pb-20 pt-14">
      {news.length > 0 ? <h2 className="display text-[clamp(2.1rem,4.4vw,3.6rem)]">Arguing right now</h2> : <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">Arguing right now</h1>}
      <p className="mt-4 max-w-2xl text-xl text-muted">When people like something, they tap once. When they disagree, they type. So these are today&apos;s threads with the most comments for their likes.</p>
      {missing.length > 0 && <p className="mt-4 font-semibold">{new Intl.ListFormat("en-GB").format(missing)} {missing.length > 1 ? "aren't" : "isn't"} answering, so {missing.length > 1 ? "they are" : "it is"} missing here.</p>}

      <div className="mt-12 grid items-start gap-x-16 gap-y-14 lg:grid-cols-[7fr_5fr]">
        <section>
          <h3 className="display mb-6 text-[clamp(1.6rem,3vw,2.2rem)]">Loudest threads</h3>
          {fights.length ? (
            <ul>{fights.map((f) => <FightRow key={f.id} fight={f} />)}</ul>
          ) : (
            <div className="flex flex-wrap items-center gap-6 border-t border-line pt-8"><Photo id="audience" decorative sizes="16rem" className="h-32 w-56" /><p className="max-w-xs text-lg">No fights to show. Come back in ten minutes.</p></div>
          )}
          <p className="mt-6 text-muted">The titles are written by the people who posted them, not by us.</p>
        </section>
        {serious.length > 0 && (
          <section>
            <h3 className="display mb-2 text-[clamp(1.6rem,3vw,2.2rem)]">Serious threads</h3>
            <p className="mb-6 text-lg text-muted">War, deaths and other dark news. No jokes in this part.</p>
            <ul>
              {serious.map((f) => (
                <li key={f.id} className="border-t border-line py-5 text-lg">
                  <a href={f.url} target="_blank" rel="noreferrer" className="link [overflow-wrap:anywhere]">{f.title}</a>
                  <p className="mt-1 text-base text-muted">{f.site}, {f.comments.toLocaleString("en-IN")} comments, {timeAgo(f.postedAt)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
    </>
  );
}
