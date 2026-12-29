import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PickASide } from "@/components/PickASide";
import { Numbers, YeahNah } from "@/components/YeahNah";
import { DEBATES, findDebate, mehOf } from "@/lib/debates";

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
      <PickASide debates={[debate]} />
      <section className="wrap pb-20 pt-10">
        <h2 className="display mb-6 text-[clamp(1.9rem,3.6vw,2.8rem)]">Not done arguing?</h2>
        <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          {others.map((d) => (
            <li key={d.slug}>
              <Link href={`/debate/${d.slug}`} className="group block">
                <YeahNah yeah={d.yeah} meh={mehOf(d)} nah={d.nah} shape={6} className="mb-1.5 h-14" />
                <Numbers yeah={d.yeah} meh={mehOf(d)} nah={d.nah} />
                <span className="display mt-3 block text-2xl decoration-2 underline-offset-[0.18em] group-hover:underline">{d.claim}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
