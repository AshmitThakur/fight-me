import type { Metadata } from "next";
import { MapMaker } from "@/components/MapMaker";
import { redirect } from "next/navigation";
import { TopicForm } from "@/components/TopicForm";
import { hasAi } from "@/lib/ai/has-ai";
import { findDebate } from "@/lib/debates";
import { postsHref } from "@/lib/links";

export const metadata: Metadata = { title: "Making a map", robots: { index: false } };

const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim().slice(0, 80) : "");

/** Only the browser asks for the map (MapMaker does). Opening the page costs nothing, so link previews can't start one. */
export default async function NewMapPage({ searchParams }: PageProps<"/map/new">) {
  const params = await searchParams;
  const debate = findDebate(text(params.debate));
  const topic = text(params.topic);

  if (!hasAi() && (debate || topic.length >= 2)) redirect(postsHref(debate?.topic ?? topic));
  if (debate) return <MapMaker key={debate.slug} request={{ debate: debate.slug }} title={debate.claim} />;
  if (topic.length >= 2) {
    return (
      <>
        <MapMaker key={topic} request={{ topic }} title={topic} />
        <noscript><p className="wrap pb-16 text-lg">Making a map needs JavaScript. <a href={postsHref(topic)} className="link">Read the posts instead</a></p></noscript>
      </>
    );
  }
  return (
    <div className="wrap pb-24 pt-8 sm:pt-12">
      <h1 className="display mb-4 text-[clamp(2.6rem,7vw,6rem)]">What are we arguing about?</h1>
      <p className="mb-7 max-w-2xl text-lg text-muted">Type any topic. {hasAi() ? "We read what people post about it and show the best points on both sides." : "We show you what people really post about it."}</p>
      <div className="max-w-3xl"><TopicForm /></div>
    </div>
  );
}
