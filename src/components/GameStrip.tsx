import Link from "next/link";
import { GAMES } from "@/lib/arcade";
import type { ReactNode } from "react";
import type { GameId } from "@/lib/progress";
import { Photo } from "./Photo";

/** A game gets the whole screen. The other games only start below it, so nothing pulls at you while you play. */
export function GamePage({ game, children }: { game: GameId; children: ReactNode }) {
  return (
    <>
      <div className="min-h-[calc(100svh-5rem)]">{children}</div>
      <GameStrip current={game} />
    </>
  );
}

/** The other games, under every game, so you can jump straight to one without going back first. */
function GameStrip({ current }: { current: GameId }) {
  return (
    <nav aria-label="Other games" className="mt-6 border-t border-line">
      <div className="wrap py-10">
        <h2 className="display mb-5 text-2xl">Or play something else</h2>
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-6">
          {GAMES.filter((g) => g.id !== current).map((g) => (
            <li key={g.id}>
              <Link href={g.href} className="group relative block overflow-hidden text-white">
                <Photo id={g.photo} decorative sizes="(min-width: 1024px) 20rem, 50vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
                <span className="display absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,#17141ce6_70%)] px-4 pb-3 pt-12 text-[clamp(1.05rem,1.8vw,1.4rem)] underline-offset-4 group-hover:underline">{g.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
