import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bingo } from "@/components/Bingo";
import { Photo } from "@/components/Photo";
import { TopicForm } from "@/components/TopicForm";
import { hasAi } from "@/lib/ai/has-ai";
import { isHeavy } from "@/lib/heavy";
import { newMapHref } from "@/lib/links";
import type { Dropped } from "@/lib/pipeline/clean";
import { fetchPosts } from "@/lib/pipeline/fetch-posts";
import { SOURCE_NAMES, type Post } from "@/lib/sources/types";
import { shorten } from "@/lib/text";

export const metadata: Metadata = { title: "Real posts", robots: { index: false } };

// In the same layer as Tailwind's own rule for `hidden`, because an important rule in a layer beats one outside.
const SHOW_ANYWAY = `@layer base { [hidden][id^="S:"] { display: block !important; padding: 0 1.25rem } } .reading { display: none }`;

/**
 * Steps 3 and 4 of the pipeline, out in the open: real posts, cleaned, not sorted.
 * Opening it on Vercel also answers the big Day 1 question: do all three sources talk to a cloud server?
 */
export default async function PostsPage({ searchParams }: PageProps<"/posts">) {
  const { topic: asked } = await searchParams;
  const topic = (typeof asked === "string" ? asked : "").trim().slice(0, 80);

  return (
    <div className="wrap pb-16 pt-8 sm:pt-12">
      <h1 className="display mb-7 text-[clamp(2.2rem,5.4vw,4.6rem)] break-words">{topic ? <>What people say about <span className="text-link">{topic}</span></> : "What do you want to argue about?"}</h1>
      <div className="max-w-3xl"><TopicForm topic={topic} key={topic} action="/posts" button="Read the posts" /></div>
      {topic.length >= 2 && (
        <>
          <Suspense key={topic} fallback={<Reading />}>
            <Posts topic={topic} />
          </Suspense>
          {/* The posts arrive hidden, and a script swaps them in. Without JavaScript, this shows them. */}
          <noscript><style dangerouslySetInnerHTML={{ __html: SHOW_ANYWAY }} /></noscript>
        </>
      )}
    </div>
  );
}

function Reading() {
  return (
    <div role="status" className="reading mt-16 flex flex-wrap items-center gap-6">
      <Photo id="newspaper" decorative sizes="16rem" className="h-36 w-56" />
      <p className="display text-3xl">Reading the replies so you don&apos;t have to</p>
    </div>
  );
}

async function Posts({ topic }: { topic: string }) {
  const { posts, reports, dropped } = await fetchPosts(topic);
  return (
    <>
      <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-2">
        {reports.map((r) => (
          <li key={r.source} className="flex items-center gap-2.5">
            <span aria-hidden="true" className={`size-3 rounded-full ${r.problem ? "border-2 border-text" : "bg-text"}`} />
            <strong>{SOURCE_NAMES[r.source]}</strong>
            <span className="text-muted">{r.problem ? `Not working: it ${r.problem}` : `${r.found} posts${r.note ? ` (${r.note})` : ""}`}</span>
          </li>
        ))}
      </ul>

      {posts.length === 0 ? (
        <div className="mt-14 flex flex-wrap items-center gap-8">
          <Photo id="goalposts" decorative sizes="16rem" className="h-40 w-60" />
          <p className="display max-w-lg text-3xl">
            {reports.every((r) => r.problem)
              ? "None of the sites is answering right now. Try again in a minute."
              : isHeavy(topic)
                ? "We found no posts about this. Try fewer words."
                : "Nobody is fighting about this. Try fewer words, or a spicier topic."}
          </p>
        </div>
      ) : (
        <>
          <p className="mb-9 mt-5 max-w-2xl text-lg text-muted">
            <strong className="text-text">{posts.length} posts made it.</strong> {whatWasDropped(dropped)}{" "}
            {hasAi() && <Link href={newMapHref(topic)} className="link text-text">Sort them into yeah and nah</Link>}
          </p>
          <div className="grid gap-x-12 gap-y-14 lg:grid-flow-col lg:auto-cols-fr">
            {reports.map((r) => (
              <Column key={r.source} posts={posts.filter((p) => p.source === r.source)} name={SOURCE_NAMES[r.source]} />
            ))}
          </div>
          {!isHeavy(topic) && <div className="pt-16"><Bingo posts={posts} /></div>}
        </>
      )}
    </>
  );
}

function whatWasDropped({ short, offTopic, copies, samePerson, adult }: Dropped): string {
  const reasons = [
    [short, "too short"],
    [offTopic, "off topic"],
    [adult, "not for this page"],
    [copies, "copy-paste"],
    [samePerson, "extra posts by the same person"],
  ].filter(([n]) => n);
  return reasons.length ? `We dropped the rest: ${reasons.map(([n, why]) => `${n} ${why}`).join(", ")}.` : "";
}

const FIRST = 5; // from each site, so on a phone you can still reach the next one
const SHOWN = 20;

function Column({ posts, name }: { posts: Post[]; name: string }) {
  if (!posts.length) return null;
  const item = (post: Post) => (
    <li key={post.id} className="border-t border-line py-5">
      <p className="whitespace-pre-line text-[17px] [overflow-wrap:anywhere]">{shorten(post.text, 420)}</p>
      <p className="mt-2 text-sm text-muted">
        {new Date(post.postedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
        <a href={post.url} target="_blank" rel="noreferrer" className="link ml-4 inline-block py-1 text-text">Read it on {name}</a>
      </p>
    </li>
  );
  const more = posts.slice(FIRST, SHOWN);
  return (
    <section className="min-w-0">
      <h2 className="display mb-4 text-3xl">{name}</h2>
      <ul>{posts.slice(0, FIRST).map(item)}</ul>
      {more.length > 0 && (
        <details className="group border-t border-line pt-4">
          <summary className="pill w-fit list-none group-open:hidden">Show {more.length} more</summary>
          <ul>{more.map(item)}</ul>
        </details>
      )}
    </section>
  );
}
