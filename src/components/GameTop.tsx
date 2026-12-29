import Link from "next/link";
import { GAMES } from "@/lib/arcade";
import type { GameId } from "@/lib/progress";

/** The line above every game: the way out, what you are playing, and how far you are. `marks` colours the steps. */
export function GameTop({ game, step, of, marks = [] }: { game: GameId; step?: number; of?: number; marks?: (boolean | null)[] }) {
  return (
    <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-2 sm:pt-4">
      <Link href="/play" className="pill gap-2">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="-ml-1.5 size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 5 L7 12 L14 19" /></svg>
        All games
      </Link>
      <span className="flex items-center gap-4">
        <span className="font-semibold max-[430px]:sr-only">{GAMES.find((g) => g.id === game)!.name}</span>
        {of !== undefined && step !== undefined && (
          <span className="flex gap-1.5">
            <span className="sr-only">{Math.min(step + 1, of)} of {of}</span>
            {Array.from({ length: of }, (_, i) => <span key={i} aria-hidden="true" className={`h-2.5 rounded-full transition-[width,background-color] duration-300 ${i === step ? "w-7" : "w-2.5"} ${marks[i] === true ? "bg-yeah" : marks[i] === false ? "bg-nah" : i <= step ? "bg-text" : "bg-meh"}`} />)}
          </span>
        )}
      </span>
    </div>
  );
}
