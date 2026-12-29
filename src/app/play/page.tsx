import type { Metadata } from "next";
import { GameList } from "@/components/GameList";
import { LevelBar } from "@/components/LevelBar";
import { Quests } from "@/components/Quests";

export const metadata: Metadata = { title: "Play", description: "Seven quick games about opinions, bad arguments and strange history." };

export default function PlayPage() {
  return (
    <>
      <div className="wrap pb-10 pt-6 sm:pt-12">
        <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">Play</h1>
        <div className="mt-6 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
          <LevelBar />
          <div>
            <h2 className="display mb-3 text-[clamp(1.5rem,3vw,2.2rem)]">Today&apos;s quests</h2>
            <Quests />
          </div>
        </div>
      </div>
      <GameList />
    </>
  );
}
