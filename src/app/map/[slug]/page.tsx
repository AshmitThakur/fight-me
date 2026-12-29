import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { StanceMap } from "@/components/StanceMap";
import { findDebate } from "@/lib/debates";
import { debateMapHref, newMapHref } from "@/lib/links";
import { getMap } from "./get-map";

export const dynamic = "force-dynamic"; // maps get replaced by newer ones

export async function generateMetadata({ params }: PageProps<"/map/[slug]">): Promise<Metadata> {
  const map = await getMap((await params).slug);
  if (!map) return {};
  return { title: map.claim, description: `The best arguments on both sides, from ${map.counts.yeah + map.counts.meh + map.counts.nah} public posts.`, robots: map.sample && { index: false } };
}

/** A saved map. Our own debates that have no map yet go to the page that makes one. */
export default async function MapPage({ params }: PageProps<"/map/[slug]">) {
  const { slug } = await params;
  const map = await getMap(slug);
  const debate = findDebate(slug);
  if (!map) {
    if (debate) redirect(debateMapHref(slug));
    notFound();
  }
  const made = map.madeAt && new Date(map.madeAt);
  return (
    <>
      <StanceMap map={map} />
      {made && (
        <p className="wrap pb-16 text-muted">
          Made on {made.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}. After a week you can{" "}
          <Link href={debate ? debateMapHref(slug) : newMapHref(map.claim)} className="link text-text">make a fresh one</Link>.
        </p>
      )}
    </>
  );
}
