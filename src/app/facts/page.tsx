import type { Metadata } from "next";
import { TodayTabs } from "@/components/NavLinks";
import { Photo } from "@/components/Photo";
import { FACTS } from "@/lib/facts";

export const metadata: Metadata = { title: "Fun facts", description: "Things you can say when nobody has talked for ten seconds. Every one has a source." };

export default function FactsPage() {
  return (
    <>
    <TodayTabs />
    <div className="wrap pb-20 pt-8 sm:pt-10">
      <h1 className="display max-w-5xl text-[clamp(2.6rem,7vw,6rem)]">Things to say when it goes quiet</h1>
      <p className="mb-10 mt-4 max-w-2xl text-xl text-muted">{FACTS.length} facts, all true, all with a source. You&apos;ll be invited to fewer parties, but better ones.</p>
      <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {FACTS.map((f) => (
          <li key={f.url}>
            <Photo id={f.photo} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10] w-full" />
            <h2 className="display mt-4 text-[clamp(1.4rem,2vw,1.8rem)]">{f.says}</h2>
            <p className="mt-2 text-lg leading-snug">{f.more}</p>
            <a href={f.url} target="_blank" rel="noreferrer" className="link mt-1 inline-block py-1 text-muted">{f.source}</a>
          </li>
        ))}
      </ul>
    </div>
    </>
  );
}
