"use client";

import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { nextGame } from "@/lib/arcade";
import type { GameId } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";
import { GameTop } from "./GameTop";
import { LevelBar } from "./LevelBar";
import { Photo } from "./Photo";
import { Quests } from "./Quests";
import { ShareButton } from "./ShareButton";

type Props = { game: GameId; top: Ref<HTMLHeadingElement>; headline: string; verdict: string; again: () => void; againLabel?: string; brag: string; bragLabel?: string; path: string; children?: ReactNode };

/** The end of every game: how you did, the next game, one more round, and something to send to the group chat. */
export function EndScreen({ game, top, headline, verdict, again, againLabel = "Play again", brag, bragLabel = "Brag about it", path, children }: Props) {
  const next = nextGame(game, useProgress()?.best ?? {});
  return (
    <>
      <GameTop game={game} />
      <div className="wrap grid grid-cols-1 items-start gap-x-14 gap-y-10 pb-14 pt-8 sm:pt-12 lg:grid-cols-[7fr_5fr]">
        <div>
          <h1 ref={top} tabIndex={-1} className="display page-in text-[clamp(3rem,9vw,7.5rem)]">{headline}</h1>
          <p className="mt-4 text-[clamp(1.3rem,2.4vw,1.9rem)] text-muted">{verdict}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="pill pill-solid min-h-14 px-7 text-lg" onClick={again}>{againLabel}</button>
            <ShareButton label={bragLabel} text={brag} path={path} />
            <Link href="/play" className="pill text-lg">All games</Link>
          </div>
        </div>
        <Link href={next.href} className="group relative block overflow-hidden text-white">
          <Photo id={next.photo} decorative sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.05]" />
          <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,#17141cf0_55%)] px-6 pb-6 pt-24">
            <span className="block text-lg">Up next</span>
            <span className="display block text-[clamp(1.8rem,3.4vw,2.8rem)]">{next.name}</span>
            <span className="mt-1 block text-lg">{next.line}</span>
            <span className="pill pointer-events-none mt-4 border-yeah bg-yeah text-lg text-ink">Play it</span>
          </span>
        </Link>
      </div>
      <div className="wrap">
        {children}
        <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
          <LevelBar />
          <div>
            <h2 className="display mb-3 text-[clamp(1.5rem,3vw,2.2rem)]">Today&apos;s quests</h2>
            <Quests />
          </div>
        </div>
      </div>
    </>
  );
}
