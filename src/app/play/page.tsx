import type { Metadata } from "next";
import Link from "next/link";
import { GameList } from "@/components/GameList";
import { LevelBar } from "@/components/LevelBar";
import { Quests } from "@/components/Quests";

export const metadata: Metadata = { title: "Games", description: "Seven quick games about opinions, bad arguments and strange history." };

export default function PlayPage() {
  return (
    <>
      <div className="wrap pb-8 pt-6 sm:pt-12">
        <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">Games</h1>
        <p className="mt-3 max-w-2xl text-xl text-muted">All of them take a minute or two. New here? Start with the duck.</p>
      </div>
      <GameList />
      <div className="wrap grid items-start gap-x-16 gap-y-10 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <h2 className="display mb-5 text-[clamp(1.5rem,3vw,2.2rem)]">Your league</h2>
          <LevelBar />
          <p className="mt-4 text-muted">Everything you do here earns points. <Link href="/me" className="link text-text">See your badges</Link></p>
        </div>
        <div>
          <h2 className="display mb-3 text-[clamp(1.5rem,3vw,2.2rem)]">Today&apos;s quests</h2>
          <Quests />
        </div>
      </div>
    </>
  );
}
