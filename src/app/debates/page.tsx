import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "@/components/Compass";
import { DebateList } from "@/components/DebateList";
import { DEBATES, ON_COMPASS } from "@/lib/debates";
import { getLoudness } from "@/lib/loudness";

export const metadata: Metadata = { title: "All debates", description: "Every debate has a real poll of the public behind it, with a link." };

export const revalidate = 1800;

export default async function DebatesPage() {
  const { counts, live } = await getLoudness();
  const loudest = [...ON_COMPASS].sort((a, b) => counts[b.slug] - counts[a.slug]);
  return (
    <div className="wrap pb-20 pt-8 sm:pt-12">
      <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">{DEBATES.length} things people can&apos;t agree on</h1>
      <p className="mb-9 mt-4 max-w-2xl text-xl text-muted">Pick a side, and the real poll shows up. They asked actual people, which is honestly the worrying part. Think you can guess the numbers? <Link href="/guess" className="link whitespace-nowrap text-text">Prove it</Link></p>
      <DebateList debates={DEBATES} />

      <section className="grid items-start gap-x-16 gap-y-8 pt-20 sm:pt-28 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 className="display text-[clamp(2.1rem,4.2vw,3.4rem)]">The debate compass</h2>
          <p className="mt-4 max-w-md text-lg text-muted">You know the meme. This one rates the debates, not the people in them. Up means more comments on Hacker News, right means closer to a tie.</p>
          <table className="mt-8 w-full max-w-md">
            <caption className="pb-2 text-left text-muted">Hacker News comments that mention it, in a year{live ? "" : ", counted 28 December 2026"}</caption>
            <tbody>
              {loudest.map((d) => (
                <tr key={d.slug} className="border-t border-line">
                  <th scope="row" className="py-2 text-left font-medium">{d.claim}</th>
                  <td className="py-2 pl-4 text-right">{counts[d.slug].toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Compass counts={counts} />
      </section>
    </div>
  );
}
