import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DebateBar } from "@/components/DebateBar";
import { PickASide } from "@/components/PickASide";
import { ShareButton } from "@/components/ShareButton";
import { DEBATES, findDebate } from "@/lib/debates";

export const dynamicParams = false; // any other address is a 404
export const generateStaticParams = () => DEBATES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/debate/[slug]">): Promise<Metadata> {
  const debate = findDebate((await params).slug);
  return { title: debate?.claim, description: "Pick a side, then see how everybody else split." };
}

/** One debate with its own address, so it can be shared. opengraph-image.tsx draws the picture that comes with the link. */
export default async function DebatePage({ params }: PageProps<"/debate/[slug]">) {
  const debate = findDebate((await params).slug);
  if (!debate) notFound();
  const others = [1, 2, 3].map((n) => DEBATES[(DEBATES.indexOf(debate) + n) % DEBATES.length]);

  return (
    <>
      <PickASide
        key={debate.slug}
        debate={debate}
        top={<p className="mb-3 text-lg"><strong>Pick a side, then meet the other one.</strong></p>}
        next={<><Link href={`/debate/${others[0].slug}`} className="pill pill-solid min-h-14 px-7 text-lg">Next argument</Link><ShareButton text={`${debate.claim}. Yeah or nah? Fight me.`} path={`/debate/${debate.slug}`} /></>}
      />
      <section className="wrap pb-20 pt-10">
        <h2 className="display mb-6 text-[clamp(1.9rem,3.6vw,2.8rem)]">Not done arguing?</h2>
        <ul className="grid items-start gap-x-10 gap-y-8 md:grid-cols-3">
          {others.map((d) => (
            <li key={d.slug}>
              <Link href={`/debate/${d.slug}`} className="display mb-3 block text-2xl md:min-h-[2lh] decoration-2 underline-offset-[0.18em] hover:underline">{d.claim}</Link>
              <DebateBar debate={d} shape={6} className="h-14" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
